import { appendFile, lstat, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, stepCountIs, tool } from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { RunAudit } from '@/types';
import { isAgentRequestAllowed } from '@/lib/agent-request-access';

export const maxDuration = 120;

const workspaceIds = ['import-operations', 'supplier-review', 'agent-development'] as const;
const allowedExtensions = new Set(['.md', '.txt', '.csv', '.json', '.pdf']);
const readableExtensions = new Set(['.md', '.txt', '.csv', '.json']);
const maxFileBytes = 24_000;
const maxRunSteps = 8;
const hostedReadOnly = process.env.NODE_ENV === 'production';
const workspaceDescription = hostedReadOnly ? 'Hosted Vercel demonstration · read-only fixture workspace' : 'Local Next.js server · scoped fixture workspace';

type RunInput = {
  apiKey?: string;
  model?: string;
  prompt?: string;
  instructions?: string;
  automatedTask?: string;
  workspaceId?: string;
  selectedFiles?: string[];
  selectedMemoryFiles?: string[];
  enabledTools?: string[];
  allowWrite?: boolean;
  allowMemoryWrite?: boolean;
};

type ToolTrace = RunAudit['toolCalls'][number];
type WorkspaceChange = RunAudit['changes'][number];

function safeError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  return message.replace(/sk-[A-Za-z0-9_-]+/g, '[redacted API key]').slice(0, 700);
}

function csvRows(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += char;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((values) => values.some((value) => value.length > 0));
}

function csvChanges(before: string, after: string) {
  const oldRows = csvRows(before);
  const newRows = csvRows(after);
  const oldHeader = oldRows[0] ?? [];
  const keyIndex = Math.max(0, oldHeader.findIndex((cell) => ['row_id', 'id'].includes(cell.trim().toLowerCase())));
  const oldMap = new Map(oldRows.slice(1).map((row, index) => [row[keyIndex] || `row-${index + 1}`, row.join(' | ')]));
  const newMap = new Map(newRows.slice(1).map((row, index) => [row[keyIndex] || `row-${index + 1}`, row.join(' | ')]));
  const keys = new Set([...oldMap.keys(), ...newMap.keys()]);
  return [...keys].filter((key) => oldMap.get(key) !== newMap.get(key)).map((rowId) => ({ rowId, before: oldMap.get(rowId) ?? '(row did not exist)', after: newMap.get(rowId) ?? '(row removed)' }));
}

function safeFilename(filename: string) {
  const normalized = filename.trim();
  if (!normalized || normalized.length > 120 || normalized !== path.basename(normalized) || normalized.startsWith('.') || !allowedExtensions.has(path.extname(normalized).toLowerCase())) {
    throw new Error('Use a top-level .md, .txt, .csv, .json, or .pdf filename in the selected workspace.');
  }
  return normalized;
}

function formatContent(value: string) {
  if (value.length > maxFileBytes) throw new Error(`File content exceeds the ${maxFileBytes} character lab limit.`);
  return value;
}

function buildTextPdf(content: string) {
  const normalized = content.normalize('NFKD').replace(/[^\x20-\x7E\n\r\t]/g, '?');
  const wrapped = normalized.split(/\r?\n/).flatMap((line) => {
    if (!line) return [''];
    const words = line.split(/\s+/);
    const output: string[] = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length > 88 && current) { output.push(current); current = word.slice(0, 88); }
      else current = next;
    }
    if (current) output.push(current);
    return output;
  }).slice(0, 48);
  const escape = (line: string) => line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const textCommands = wrapped.map((line) => `(${escape(line)}) Tj T*`).join('\n');
  const stream = `BT\n/F1 10 Tf\n50 748 Td\n14 TL\n${textCommands}\nET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

export async function POST(request: Request) {
  if (!isAgentRequestAllowed(request)) return NextResponse.json({ error: 'Agent runs are available only in the configured live-lab deployment or on localhost.' }, { status: 403 });
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 128_000) return NextResponse.json({ error: 'Request exceeds the local lab size limit.' }, { status: 413 });

  let body: RunInput;
  try {
    body = await request.json() as RunInput;
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const hostedReadOnly = process.env.NODE_ENV === 'production';
  if (hostedReadOnly && (body.allowWrite || body.allowMemoryWrite || (body.enabledTools ?? []).some((name) => ['create_file', 'update_file', 'create_pdf_report', 'append_memory'].includes(name)))) {
    return NextResponse.json({ error: 'The hosted live lab is read-only. Use the local lab to demonstrate saved workspace and memory writes.' }, { status: 400 });
  }
  const apiKey = hostedReadOnly ? body.apiKey?.trim() : body.apiKey?.trim() || process.env.OPENAI_API_KEY?.trim();
  const prompt = body.prompt?.trim();
  const workspaceId = typeof body.workspaceId === 'string' && workspaceIds.includes(body.workspaceId as typeof workspaceIds[number])
    ? body.workspaceId
    : undefined;
  const selectedFiles = [...new Set((body.selectedFiles ?? []).filter((item) => typeof item === 'string'))];
  const selectedMemoryFiles = [...new Set((body.selectedMemoryFiles ?? []).filter((item) => typeof item === 'string'))];
  const enabledTools = new Set(body.enabledTools ?? []);
  const modelId = body.model?.trim() || 'gpt-5.5';

  if (!apiKey || apiKey.length > 500 || !apiKey.startsWith('sk-')) return NextResponse.json({ error: 'Enter a valid OpenAI API key for this run.' }, { status: 400 });
  if (!prompt || prompt.length > 6000) return NextResponse.json({ error: 'Enter a task between 1 and 6,000 characters.' }, { status: 400 });
  if (!workspaceId) return NextResponse.json({ error: 'Choose a known workspace.' }, { status: 400 });
  if (!selectedFiles.length || selectedFiles.length > 20) return NextResponse.json({ error: 'Select at least one context file (up to 20).' }, { status: 400 });
  if (selectedMemoryFiles.length > 20) return NextResponse.json({ error: 'Select no more than 20 memory files.' }, { status: 400 });
  if (body.allowMemoryWrite && !selectedMemoryFiles.length) return NextResponse.json({ error: 'Select a memory file before enabling persistent memory append.' }, { status: 400 });
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(modelId)) return NextResponse.json({ error: 'Model name contains unsupported characters.' }, { status: 400 });

  const workspaceRoot = path.resolve(process.cwd(), 'workspaces', workspaceId);
  const memoryRoot = path.resolve(process.cwd(), 'workspaces', '_memory');
  const selected = new Set<string>();
  const selectedMemory = new Set<string>();
  const inspected = new Map<string, string>();
  const changes: WorkspaceChange[] = [];
  const toolCalls: ToolTrace[] = [];
  const availableTools = [
    'list_workspace_files', 'read_file',
    'list_memory_files', 'read_memory_file',
    ...(body.allowWrite ? ['create_file', 'update_file'] : []),
    ...(body.allowMemoryWrite ? ['append_memory'] : []),
    ...(body.allowWrite && enabledTools.has('create_pdf_report') ? ['create_pdf_report'] : []),
    ...(enabledTools.has('web_search') ? ['web_search'] : []),
  ]
    .filter((name) => enabledTools.has(name));
  const permissions = ['read', ...(body.allowWrite ? ['workspace-write'] : []), ...(body.allowMemoryWrite ? ['memory-append'] : [])];
  const provider = createOpenAI({ apiKey });
  const automatedTask = body.automatedTask?.trim() || 'Complete the requested task using only the configured workspace, memory, and tools.';
  let sentSystemPrompt = '';

  const recordCall = async <T>(name: string, input: unknown, fn: () => Promise<T>): Promise<T> => {
    const trace: ToolTrace = {
      tool: name,
      method: hostedReadOnly ? 'Hosted read-only server tool · scoped fixture filesystem' : 'Local server tool · scoped workspace filesystem',
      input: JSON.stringify(input),
      result: '',
      status: 'succeeded',
      attempts: 1,
    };
    try {
      const result = await fn();
      trace.result = JSON.stringify(result).slice(0, 1800);
      toolCalls.push(trace);
      return result;
    } catch (error) {
      trace.status = 'failed';
      trace.result = safeError(error);
      toolCalls.push(trace);
      throw error;
    }
  };

  const listFiles = async () => {
    const entries = await readdir(workspaceRoot, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && !entry.isSymbolicLink() && !entry.name.startsWith('.') && allowedExtensions.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort();
  };

  const readSelectedFile = async (filename: string) => {
    const safeName = safeFilename(filename);
    if (!readableExtensions.has(path.extname(safeName).toLowerCase())) throw new Error('PDF artifacts are downloadable but are not readable as text context.');
    if (!selected.has(safeName)) throw new Error(`Context file ${safeName} was not selected by the operator.`);
    const filePath = path.join(workspaceRoot, safeName);
    const details = await lstat(filePath);
    if (details.isSymbolicLink() || !details.isFile() || details.size > maxFileBytes) throw new Error('File is not a regular file within the lab size limit.');
    const contents = await readFile(filePath, 'utf8');
    inspected.set(safeName, contents);
    return { filename: safeName, content: contents };
  };

  const listMemoryFiles = async () => (await readdir(memoryRoot, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.isSymbolicLink() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  const readMemoryFile = async (filename: string) => {
    const safeName = safeFilename(filename);
    if (!selectedMemory.has(safeName)) throw new Error(`Memory file ${safeName} was not selected by the operator.`);
    const filePath = path.join(memoryRoot, safeName);
    const details = await lstat(filePath);
    if (details.isSymbolicLink() || !details.isFile() || details.size > maxFileBytes) throw new Error('Memory file is not a regular file within the lab size limit.');
    const contents = await readFile(filePath, 'utf8');
    inspected.set(`memory/${safeName}`, contents);
    return { filename: safeName, content: contents };
  };

  const tools = {
    ...(availableTools.includes('list_workspace_files') ? {
      list_workspace_files: tool({
        description: 'List available top-level learning-fixture files in the current workspace. This does not read their contents.',
        inputSchema: z.object({}),
        execute: () => recordCall('list_workspace_files', {}, listFiles),
      }),
    } : {}),
    ...(availableTools.includes('read_file') ? {
      read_file: tool({
        description: 'Read a selected context file by its top-level filename. You cannot read unselected files.',
        inputSchema: z.object({ filename: z.string().min(1).max(120) }),
        execute: ({ filename }) => recordCall('read_file', { filename }, () => readSelectedFile(filename)),
      }),
    } : {}),
    ...(availableTools.includes('list_memory_files') ? {
      list_memory_files: tool({
        description: 'List the explicit local text files used as durable memory. Listing names does not read their contents.',
        inputSchema: z.object({}),
        execute: () => recordCall('list_memory_files', {}, listMemoryFiles),
      }),
    } : {}),
    ...(availableTools.includes('read_memory_file') ? {
      read_memory_file: tool({
        description: 'Read one operator-selected durable memory file. Cite it when using remembered information.',
        inputSchema: z.object({ filename: z.string().min(1).max(120) }),
        execute: ({ filename }) => recordCall('read_memory_file', { filename }, () => readMemoryFile(filename)),
      }),
    } : {}),
    ...(body.allowWrite && availableTools.includes('create_file') ? {
      create_file: tool({
        description: 'Create a new top-level .md, .txt, .csv, or .json artifact in this workspace. Does not overwrite existing files.',
        inputSchema: z.object({ filename: z.string().min(1).max(120), content: z.string() }),
        execute: ({ filename, content }) => recordCall('create_file', { filename, contentLength: content.length }, async () => {
          const safeName = safeFilename(filename);
          const safeContent = formatContent(content);
          const filePath = path.join(workspaceRoot, safeName);
          try {
            await writeFile(filePath, safeContent, { encoding: 'utf8', flag: 'wx' });
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`File ${safeName} already exists; use update_file only if the task authorizes it.`);
            throw error;
          }
          changes.push({ target: `${workspaceId}/${safeName}`, operation: 'Created workspace file', count: 1, before: 'File did not exist', after: `${safeContent.length} characters saved`, rows: [] });
          return { filename: safeName, charactersWritten: safeContent.length };
        }),
      }),
    } : {}),
    ...(body.allowWrite && availableTools.includes('create_pdf_report') ? {
      create_pdf_report: tool({
        description: 'Create a real, downloadable PDF report in the selected workspace. Use only facts from sources you actually inspected and identify unresolved owners as unknown.',
        inputSchema: z.object({ filename: z.string().min(1).max(120), title: z.string().min(1).max(160), content: z.string().min(1).max(18000) }),
        execute: ({ filename, title, content }) => recordCall('create_pdf_report', { filename, title, contentLength: content.length }, async () => {
          const safeName = safeFilename(filename);
          if (path.extname(safeName).toLowerCase() !== '.pdf') throw new Error('PDF report filename must end in .pdf.');
          const filePath = path.join(workspaceRoot, safeName);
          const details = await lstat(workspaceRoot);
          if (!details.isDirectory()) throw new Error('Workspace path is not a directory.');
          const bytes = buildTextPdf(`${title}\n\n${content}`);
          try { await writeFile(filePath, bytes, { flag: 'wx' }); }
          catch (error) { if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`File ${safeName} already exists; choose another filename.`); throw error; }
          changes.push({ target: `${workspaceId}/${safeName}`, operation: 'Created PDF report', count: 1, before: 'File did not exist', after: `application/pdf · ${bytes.length} bytes`, rows: [] });
          return { filename: safeName, contentType: 'application/pdf', bytes: bytes.length, download: `/api/agent/artifact?workspace=${workspaceId}&filename=${encodeURIComponent(safeName)}` };
        }),
      }),
    } : {}),
    ...(availableTools.includes('web_search') ? { web_search: provider.tools.webSearch({ searchContextSize: 'low' }) } : {}),
    ...(body.allowWrite && availableTools.includes('update_file') ? {
      update_file: tool({
        description: 'Replace the full contents of an existing top-level .md, .txt, .csv, or .json file. Only do this when the user explicitly asked for that change.',
        inputSchema: z.object({ filename: z.string().min(1).max(120), content: z.string() }),
        execute: ({ filename, content }) => recordCall('update_file', { filename, contentLength: content.length }, async () => {
          const safeName = safeFilename(filename);
          const safeContent = formatContent(content);
          const filePath = path.join(workspaceRoot, safeName);
          const details = await lstat(filePath);
          if (details.isSymbolicLink() || !details.isFile() || details.size > maxFileBytes) throw new Error('Target must be an existing regular file within the lab size limit.');
          const before = await readFile(filePath, 'utf8');
          await writeFile(filePath, safeContent, { encoding: 'utf8', flag: 'w' });
          const rows = path.extname(safeName).toLowerCase() === '.csv' ? csvChanges(before, safeContent) : [];
          changes.push({ target: `${workspaceId}/${safeName}`, operation: path.extname(safeName).toLowerCase() === '.csv' ? `Updated ${rows.length} CSV row(s)` : 'Replaced workspace file contents', count: path.extname(safeName).toLowerCase() === '.csv' ? rows.length : 1, before: `${before.length} characters${path.extname(safeName).toLowerCase() === '.csv' ? '' : `: ${before.slice(0, 500)}`}`, after: `${safeContent.length} characters${path.extname(safeName).toLowerCase() === '.csv' ? '' : `: ${safeContent.slice(0, 500)}`}`, rows });
          return { filename: safeName, charactersWritten: safeContent.length, rowsChanged: rows.length };
        }),
      }),
    } : {}),
    ...(body.allowMemoryWrite && availableTools.includes('append_memory') ? {
      append_memory: tool({
        description: 'Append a concise, dated learning to an operator-selected durable memory file. Only call when the operator explicitly asks to remember or save a learning. Never rewrite existing memory.',
        inputSchema: z.object({ filename: z.string().min(1).max(120), learning: z.string().min(1).max(3000) }),
        execute: ({ filename, learning }) => recordCall('append_memory', { filename, learning }, async () => {
          const safeName = safeFilename(filename);
          if (!selectedMemory.has(safeName)) throw new Error(`Memory file ${safeName} was not selected by the operator.`);
          const filePath = path.join(memoryRoot, safeName);
          const details = await lstat(filePath);
          if (details.isSymbolicLink() || !details.isFile() || details.size + learning.length > maxFileBytes) throw new Error('Memory target must be an existing regular file within the lab size limit.');
          const beforeLength = details.size;
          if (!learning.trim()) throw new Error('Memory learning cannot be blank.');
          const datedLearning = `\n\n## ${new Date().toISOString()} · Agent learning\n${learning.trim()}\n`;
          await appendFile(filePath, datedLearning, { encoding: 'utf8' });
          changes.push({ target: `_memory/${safeName}`, operation: 'Appended local agent memory', count: 1, before: `${beforeLength} bytes (existing content retained)`, after: `${beforeLength + Buffer.byteLength(datedLearning)} bytes; appended: ${learning.trim()}`, rows: [] });
          return { filename: safeName, appendedCharacters: datedLearning.length };
        }),
      }),
    } : {}),
  };

  if (!availableTools.includes('read_file')) return NextResponse.json({ error: 'Enable the read_file tool to give the agent selected context.' }, { status: 400 });
  if (body.allowWrite && !availableTools.some((name) => name === 'create_file' || name === 'update_file' || name === 'create_pdf_report')) return NextResponse.json({ error: 'Write permission requires enabling a workspace writer.' }, { status: 400 });

  for (const filename of selectedFiles) {
    try {
      selected.add(safeFilename(filename));
    } catch (error) {
      return NextResponse.json({ error: safeError(error) }, { status: 400 });
    }
  }
  for (const filename of selectedMemoryFiles) {
    try {
      selectedMemory.add(safeFilename(filename));
    } catch (error) {
      return NextResponse.json({ error: `Invalid memory filename: ${safeError(error)}` }, { status: 400 });
    }
  }
  const knownMemoryFiles = new Set(await listMemoryFiles());
  const unknownMemoryFiles = [...selectedMemory].filter((filename) => !knownMemoryFiles.has(filename));
  if (unknownMemoryFiles.length) return NextResponse.json({ error: `Unknown memory file(s): ${unknownMemoryFiles.join(', ')}` }, { status: 400 });
  const existingFiles = new Set(await listFiles());
  const unknownFiles = [...selected].filter((filename) => !existingFiles.has(filename));
  if (unknownFiles.length) return NextResponse.json({ error: `Unknown workspace context file(s): ${unknownFiles.join(', ')}` }, { status: 400 });

  try {
    const systemPrompt = [
      'You are the MashiImports local learning agent. Work only through the tools provided for the selected workspace.',
      `Selected context files (and the only files you may read): ${[...selected].join(', ')}.`,
      `Selected explicit memory files (and the only memory files you may read): ${[...selectedMemory].join(', ') || 'none'}.`,
      'Use list_workspace_files to establish what is available, then read the relevant selected files before deciding.',
      'Use read_memory_file to retrieve selected local memory before claiming to remember a prior run. Memory is plain text in workspaces/_memory, not hidden model memory.',
      'When no memory file is selected, do not call memory tools. They remain available so memory-on and memory-off comparisons keep the same workspace tool set.',
      'Do not claim that you inspected a file unless read_file succeeded. Do not guess who owns an unresolved client or record.',
      'You may create or update workspace files only when workspace write tools are available. Append to memory only when append_memory is available and the operator explicitly asks to remember or save a learning. Do not delete files, execute shell commands, edit application code, or access other workspaces.',
      'Start with Outcome: completed, partial, or blocked. Then answer with these sections: Inspected (exact files and evidence); Changed (exact files/rows and before/after); Decision (choice, reason, evidence); Created (artifact path); Uncertain (question and impact, owner unknown when unresolved).',
      'State when a section has no entries. Distinguish facts in fixture files from assumptions and external facts you did not verify.',
      'Keep explanations concise. Do not reveal private chain-of-thought; give a brief decision summary and supporting evidence instead.',
      body.instructions?.trim() ? `Operator system prompt:\n${body.instructions.trim().slice(0, 4000)}` : 'No additional operator system prompt.',
      `Automated task:\n${automatedTask.slice(0, 4000)}`,
    ].join('\n\n');
    sentSystemPrompt = systemPrompt;
    const result = await generateText({
      model: provider.responses(modelId),
      system: systemPrompt,
      prompt,
      tools,
      stopWhen: stepCountIs(maxRunSteps),
    });

    const providerToolCalls: ToolTrace[] = [];
    result.steps.forEach((step, stepIndex) => step.toolCalls.forEach((call) => {
      if (!call || call.toolName !== 'web_search') return;
      const response = step.toolResults.find((item) => item?.toolCallId === call.toolCallId);
      providerToolCalls.push({ tool: call.toolName, method: 'OpenAI Responses API · provider-executed public web search', input: JSON.stringify({ step: stepIndex + 1, ...(typeof call.input === 'object' && call.input ? call.input : { input: call.input }) }), result: JSON.stringify(response?.output ?? 'No provider result returned').slice(0, 4000), status: response ? 'succeeded' : 'failed', attempts: 1 });
    }));
    toolCalls.push(...providerToolCalls);
    const webSources = result.steps.flatMap((step) => step.sources ?? []).filter((source) => source?.sourceType === 'url');
    for (const source of webSources) inspected.set(source.url, `${source.title ?? 'Public web source'}\n${source.url}\nReturned by provider web search; page text not separately read by a local tool.`);
    const output = result.text || 'The model completed without a final text response.';
    const reportedOutcome = output.match(/(?:^|\n)\s*outcome\s*:\s*(completed|partial|blocked)\b/i)?.[1]?.toLowerCase();
    const goalMet = reportedOutcome === 'completed';
    const uncertaintySection = output.match(/uncertain\s*:?([\s\S]*?)(?=\n\s*(?:inspected|changed|decision|created)\s*:|$)/i)?.[1]?.trim() ?? '';
    const uncertaintyItems = uncertaintySection
      .split('\n')
      .map((line) => line.replace(/^[-*\d.)\s]+/, '').trim())
      .filter((line) => line && !/^none\.?$/i.test(line))
      .map((question) => ({ question, impact: 'Reported by the agent as unresolved; confirm before acting.', responsibleOwner: null }));
    if (body.instructions?.toLowerCase().includes('do not call public web search') && toolCalls.some((call) => call.tool === 'web_search')) {
      uncertaintyItems.unshift({ question: 'The agent called public web search despite the company-only system prompt.', impact: `External sources were available to the response: ${webSources.map((source) => source.url).join(', ') || 'the provider returned no source URLs'}. Review the cited claims before using this report.`, responsibleOwner: null });
    }
    const audit: RunAudit = {
      executionMode: 'live',
      levers: {
        instructions: { version: 'operator-supplied-v1', prompt: `SYSTEM PROMPT SENT:\n${systemPrompt}\n\nIMAGINED USER INTERACTION SENT:\n${prompt}\n\nAUTOMATED TASK:\n${automatedTask}` },
        context: { selected: [...selected, ...[...selectedMemory].map((filename) => `memory/${filename}`)], consulted: [...inspected.keys()] },
        workspace: { environment: workspaceDescription, permissions, availableTools, invokedTools: [...new Set(toolCalls.map((call) => call.tool))], connectedApps: ['OpenAI API', ...(availableTools.includes('web_search') ? ['OpenAI Responses web search'] : [])] },
      },
      selectedContext: [...selected, ...[...selectedMemory].map((filename) => `memory/${filename}`)],
      blockers: [],
      inspectedSources: [...inspected.entries()].map(([filename, contents]) => ({ name: filename.startsWith('http') ? (webSources.find((source) => source.url === filename)?.title ?? filename) : filename.split('/').at(-1) ?? filename, location: filename.startsWith('http') ? filename : filename.startsWith('memory/') ? `workspaces/_memory/${filename.slice(7)}` : `workspaces/${workspaceId}/${filename}`, purpose: filename.startsWith('http') ? contents : `Contents actually returned to the agent (${contents.length} characters):\n${contents.slice(0, 6000)}${contents.length > 6000 ? '\n[content truncated in audit display]' : ''}` })),
      toolCalls,
      changes,
      decisions: [{ summary: 'Agent task response', method: 'OpenAI model response following observed workspace tool results and operator instructions.', evidence: [`Model: ${modelId}.`, `Agent steps: ${result.steps.length}; tool calls: ${toolCalls.length}.`, `Public URLs returned by provider search: ${webSources.map((source) => source.url).join(', ') || 'none'}.`, output.slice(0, 1800)] }],
      stop: { reason: result.steps.length >= maxRunSteps ? `Stopped at the configured ${maxRunSteps}-step tool loop limit.` : `Model ended with a final response and reported outcome: ${reportedOutcome ?? 'not reported'}.`, goalMet, autonomous: true, unfinished: result.steps.length >= maxRunSteps ? ['Review the final output and decide whether another bounded run is needed.'] : reportedOutcome === 'partial' || reportedOutcome === 'blocked' ? ['Review the agent-reported incomplete work.'] : reportedOutcome ? [] : ['The agent did not report whether the task goal was met.'] },
      created: changes.filter((change) => change.operation.startsWith('Created') || change.operation.includes('memory')).map((change) => ({ name: path.basename(change.target), location: `workspaces/${change.target.startsWith('_memory/') ? change.target : `${workspaceId}/${change.target}`}`, persisted: true })),
      uncertainties: uncertaintyItems,
    };

    return NextResponse.json({ output, audit, model: modelId, usage: result.usage, finishReason: result.finishReason });
  } catch (error) {
    const runError = safeError(error);
    const audit: RunAudit = {
      executionMode: 'live',
      levers: { instructions: { version: 'operator-supplied-v1', prompt: `SYSTEM PROMPT SENT:\n${sentSystemPrompt}\n\nIMAGINED USER INTERACTION SENT:\n${prompt}\n\nAUTOMATED TASK:\n${automatedTask}` }, context: { selected: [...selected, ...[...selectedMemory].map((filename) => `memory/${filename}`)], consulted: [...inspected.keys()] }, workspace: { environment: workspaceDescription, permissions, availableTools, invokedTools: [...new Set(toolCalls.map((call) => call.tool))], connectedApps: ['OpenAI API', ...(availableTools.includes('web_search') ? ['OpenAI Responses web search'] : [])] } },
      selectedContext: [...selected, ...[...selectedMemory].map((filename) => `memory/${filename}`)], blockers: [],
      inspectedSources: [...inspected.entries()].map(([filename, contents]) => ({ name: filename.split('/').at(-1) ?? filename, location: filename.startsWith('memory/') ? `workspaces/_memory/${filename.slice(7)}` : `workspaces/${workspaceId}/${filename}`, purpose: `Contents actually returned to the agent (${contents.length} characters):\n${contents.slice(0, 6000)}${contents.length > 6000 ? '\n[content truncated in audit display]' : ''}` })),
      toolCalls, changes, decisions: [],
      stop: { reason: `Run failed: ${runError}`, goalMet: false, autonomous: true, unfinished: ['Review the failure and retry if appropriate.'] },
      created: changes.filter((change) => change.operation.startsWith('Created') || change.operation.includes('memory')).map((change) => ({ name: path.basename(change.target), location: `workspaces/${change.target.startsWith('_memory/') ? change.target : `${workspaceId}/${change.target}`}`, persisted: true })),
      uncertainties: [{ question: 'Was the task completed before the provider or tool error?', impact: 'Review recorded tool calls and file changes before retrying.', responsibleOwner: null }],
    };
    return NextResponse.json({ error: runError, audit }, { status: 502 });
  }
}
