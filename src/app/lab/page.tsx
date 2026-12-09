'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Download, KeyRound, Play, ShieldCheck, X } from 'lucide-react';
import { RunAuditCard } from '@/components/RunAuditCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { RunAudit } from '@/types';
import { getGuidedDemo, getGuidedDemoForScenario, getGuidedScenario, type GuidedScenario } from '@/data/guided-demos';

type LabWorkspace = { id: string; title: string; description: string; files: string[] };
type LabArtifact = { filename: string; contentType: string; base64: string };
type LabRun = { id: string; at: string; label: string; workspace: string; model: string; prompt: string; instructions: string; automatedTask: string; output: string; usage?: { inputTokens?: number; outputTokens?: number; totalTokens?: number }; audit: RunAudit; artifacts?: LabArtifact[] };
const historyKey = 'mashiimports-agent-lab-runs';
const browserMemoryKey = 'mashiimports-agent-lab-memory';
const hostedDemo = process.env.NODE_ENV === 'production';
const workspaceWriterTools = new Set(['create_file', 'update_file', 'create_pdf_report', 'append_memory']);
const toolOptions = [
  { id: 'list_workspace_files', title: 'List workspace files', help: 'Discover filenames without reading their contents.' },
  { id: 'read_file', title: 'Read selected files', help: 'Read only the context files selected below.' },
  { id: 'create_file', title: 'Create a file', help: 'Write a new .md, .txt, .csv, or .json artifact.' },
  { id: 'create_pdf_report', title: 'Create PDF report', help: 'Generate a real PDF artifact in the selected workspace.' },
  { id: 'update_file', title: 'Update a file', help: 'Replace an existing file when the task explicitly asks for that.' },
  { id: 'list_memory_files', title: 'List memory files', help: 'Discover persistent local memory filenames.' },
  { id: 'read_memory_file', title: 'Read memory', help: 'Read only selected local memory files; cite what was retrieved.' },
  { id: 'web_search', title: 'Public web search', help: 'Call OpenAI web search and record the query, result, and returned URLs.' },
  { id: 'append_memory', title: 'Append to memory', help: 'Save a dated learning into a selected memory text file.' },
];

const sameArray = (left: string[], right: string[]) => [...left].sort().join('\n') === [...right].sort().join('\n');

export default function LocalAgentLabPage() {
  const [workspaces, setWorkspaces] = useState<LabWorkspace[]>([]);
  const [memoryFiles, setMemoryFiles] = useState<{ name: string; bytes: number }[]>([]);
  const [hasServerKey, setHasServerKey] = useState(false);
  const [workspaceId, setWorkspaceId] = useState('import-operations');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [selectedMemoryFiles, setSelectedMemoryFiles] = useState<string[]>([]);
  const [enabledTools, setEnabledTools] = useState<string[]>(['list_workspace_files', 'read_file', 'list_memory_files', 'read_memory_file']);
  const [allowWrite, setAllowWrite] = useState(false);
  const [allowMemoryWrite, setAllowMemoryWrite] = useState(false);
  const [runLabel, setRunLabel] = useState('Baseline');
  const [instructions, setInstructions] = useState('Inspect the selected files first. Report exact evidence, changes, decisions, created artifacts, and unresolved questions. Never infer the owner of a row.');
  const [prompt, setPrompt] = useState('Review the shipment rows. Identify records that need follow-up, update no data unless I explicitly ask, and tell me what you cannot determine.');
  const [automatedTask, setAutomatedTask] = useState('Inspect the selected shipment rows and notes. Return an evidence-based summary and identify unresolved ownership without guessing.');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('openai/gpt-4o');
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState('');
  const [audit, setAudit] = useState<RunAudit | null>(null);
  const [artifacts, setArtifacts] = useState<LabArtifact[]>([]);
  const [savedBrowserMemoryFiles, setSavedBrowserMemoryFiles] = useState<string[]>([]);
  const [history, setHistory] = useState<LabRun[]>([]);
  const [compareRunA, setCompareRunA] = useState('');
  const [compareRunB, setCompareRunB] = useState('');
  const [activeDemo, setActiveDemo] = useState('');
  const [activeScenario, setActiveScenario] = useState<GuidedScenario | null>(null);

  const applyScenario = (next: GuidedScenario) => {
    setActiveScenario(next);
    setRunLabel(next.runLabel);
    setInstructions(next.instructions);
    setPrompt(next.prompt);
    setAutomatedTask(next.automatedTask ?? 'Inspect the selected shipment rows and notes. Return an evidence-based summary and identify unresolved ownership without guessing.');
    setWorkspaceId(next.workspaceId);
    setSelectedFiles(next.selectedFiles);
    setSelectedMemoryFiles(next.selectedMemoryFiles);
    setEnabledTools(next.enabledTools);
    setAllowWrite(next.allowWrite);
    setAllowMemoryWrite(next.allowMemoryWrite);
    setOutput('');
    setAudit(null);
    setArtifacts([]);
    setError('');
  };

  useEffect(() => {
    fetch('/api/agent/workspaces').then(async (response) => {
      if (!response.ok) throw new Error('Could not load local workspaces. Start the local dev server to use Agent Lab.');
      const data = await response.json() as { workspaces: LabWorkspace[]; memoryFiles: { name: string; bytes: number }[]; hasServerKey: boolean };
      setWorkspaces(data.workspaces);
      setMemoryFiles(data.memoryFiles);
      setHasServerKey(data.hasServerKey);
      const initial = data.workspaces.find((workspace) => workspace.id === 'import-operations') ?? data.workspaces[0];
      if (initial) setSelectedFiles(initial.files);
      setSelectedMemoryFiles(data.memoryFiles.map((file) => file.name));
      const params = new URLSearchParams(window.location.search);
      const scenarioFromUrl = getGuidedScenario(params.get('scenario'));
      const demo = scenarioFromUrl ? getGuidedDemoForScenario(scenarioFromUrl.id) : getGuidedDemo(params.get('demo'));
      if (demo) {
        setActiveDemo(demo.id);
        applyScenario(scenarioFromUrl ?? demo.scenarios[0]);
      }
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load local workspaces.'));

    Promise.resolve().then(() => {
      try {
        const stored = localStorage.getItem(historyKey);
        if (stored) {
          const runs = (JSON.parse(stored) as LabRun[]).map((run, index) => ({ ...run, label: run.label || `Run ${index + 1}` }));
          setHistory(runs);
          if (runs[0]) setCompareRunA(runs[0].id);
          if (runs[1]) setCompareRunB(runs[1].id);
        }
      } catch {
        localStorage.removeItem(historyKey);
      }
      try {
        const storedMemory = JSON.parse(localStorage.getItem(browserMemoryKey) ?? '{}') as Record<string, unknown>;
        setSavedBrowserMemoryFiles(Object.entries(storedMemory).filter((entry): entry is [string, string] => typeof entry[1] === 'string').map(([filename]) => filename));
      } catch {
        localStorage.removeItem(browserMemoryKey);
      }
    });
  }, []);

  const currentWorkspace = useMemo(() => workspaces.find((workspace) => workspace.id === workspaceId), [workspaces, workspaceId]);
  const visibleTools = toolOptions.filter((tool) => {
    if (workspaceWriterTools.has(tool.id)) return tool.id === 'append_memory' ? allowMemoryWrite : allowWrite;
    return true;
  });
  const selectedCompareA = history.find((run) => run.id === compareRunA);
  const selectedCompareB = history.find((run) => run.id === compareRunB);
  const currentDemo = getGuidedDemo(activeDemo);

  const changeWorkspace = (nextId: string) => {
    setWorkspaceId(nextId);
    const next = workspaces.find((workspace) => workspace.id === nextId);
    setSelectedFiles(next?.files ?? []);
    setOutput('');
    setAudit(null);
    setArtifacts([]);
  };

  const saveHistory = (run: LabRun) => {
    const next = [run, ...history].slice(0, 12);
    setHistory(next);
    localStorage.setItem(historyKey, JSON.stringify(next));
  };

  const executeRun = async () => {
    setIsRunning(true);
    setError('');
    setOutput('');
    setAudit(null);
    setArtifacts([]);
    try {
      let savedMemory: Record<string, string> = {};
      if (hostedDemo) {
        try {
          savedMemory = JSON.parse(localStorage.getItem(browserMemoryKey) ?? '{}') as Record<string, string>;
        } catch {
          localStorage.removeItem(browserMemoryKey);
        }
      }
      const memoryOverrides = Object.fromEntries(selectedMemoryFiles.filter((filename) => typeof savedMemory[filename] === 'string').map((filename) => [filename, savedMemory[filename]]));
      const response = await fetch('/api/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, model, prompt, instructions, automatedTask, workspaceId, selectedFiles, selectedMemoryFiles, memoryOverrides, enabledTools, allowWrite, allowMemoryWrite }),
      });
      const data = await response.json() as { output?: string; audit?: RunAudit; error?: string; usage?: LabRun['usage']; artifacts?: LabArtifact[]; memoryUpdates?: { filename: string; content: string }[] };
      const runArtifacts = data.artifacts ?? [];
      setArtifacts(runArtifacts);
      if (hostedDemo && data.memoryUpdates?.length) {
        try {
          const nextMemory = { ...savedMemory, ...Object.fromEntries(data.memoryUpdates.map((update) => [update.filename, update.content])) };
          localStorage.setItem(browserMemoryKey, JSON.stringify(nextMemory));
          setSavedBrowserMemoryFiles(Object.keys(nextMemory));
        } catch {
          setError('The agent appended memory for this run, but the browser could not save its local copy.');
        }
      }
      if (data.audit) {
        setAudit(data.audit);
        if (data.output) setOutput(data.output);
        const savedRun: LabRun = { id: crypto.randomUUID(), at: new Date().toISOString(), label: runLabel.trim() || `Run ${history.length + 1}`, workspace: workspaceId, model, prompt, instructions, automatedTask, output: data.output ?? '', usage: data.usage, audit: data.audit, artifacts: runArtifacts };
        saveHistory(savedRun);
        setCompareRunB(compareRunA);
        setCompareRunA(savedRun.id);
        setRunLabel(`Run ${history.length + 2}`);
        if (!hostedDemo && data.audit.changes.some((change) => change.target.startsWith('_memory/'))) {
          const manifest = await fetch('/api/agent/workspaces').then((result) => result.json()) as { memoryFiles: { name: string; bytes: number }[] };
          setMemoryFiles(manifest.memoryFiles);
        }
      }
      if (!response.ok) throw new Error(data.error ?? 'The agent run failed.');
      setOutput(data.output ?? 'The run returned no text output.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The agent run failed.');
    } finally {
      setIsRunning(false);
    }
  };

  const exportRun = () => {
    if (!audit) return;
    const blob = new Blob([JSON.stringify({ output, audit, artifacts }, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `mashiimports-agent-run-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(href);
  };

  const leverDifferences = selectedCompareA && selectedCompareB ? [
    { name: 'System prompt', changed: selectedCompareA.instructions !== selectedCompareB.instructions },
    { name: 'Imagined user interaction', changed: selectedCompareA.prompt !== selectedCompareB.prompt },
    { name: 'Automated task', changed: selectedCompareA.automatedTask !== selectedCompareB.automatedTask },
    { name: 'Context selection', changed: !sameArray(selectedCompareA.audit.levers.context.selected, selectedCompareB.audit.levers.context.selected) },
    { name: 'Workspace / permissions / tools', changed: selectedCompareA.workspace !== selectedCompareB.workspace || !sameArray(selectedCompareA.audit.levers.workspace.availableTools, selectedCompareB.audit.levers.workspace.availableTools) || !sameArray(selectedCompareA.audit.levers.workspace.permissions, selectedCompareB.audit.levers.workspace.permissions) },
  ] : [];

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-x-clip p-3 sm:space-y-6 sm:p-4 md:p-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">Agent Lab</h1><Badge variant="secondary">{hostedDemo ? 'Live model · isolated run workspace' : 'Live model · local workspace'}</Badge><Button asChild size="sm" variant="outline"><Link href={process.env.NEXT_PUBLIC_SAVED_EXAMPLES_URL || '/demo-station'} target={process.env.NEXT_PUBLIC_SAVED_EXAMPLES_URL ? '_blank' : undefined} rel={process.env.NEXT_PUBLIC_SAVED_EXAMPLES_URL ? 'noreferrer' : undefined}>Open saved examples reference</Link></Button></div>
        <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">Run a baseline, change one lever, rerun the same task, and compare the evidence. Memory is visible text, not hidden model state.</p>
      </header>

      <nav aria-label="Experiment steps" className="flex min-w-0 flex-wrap gap-2 rounded-lg border bg-card p-3 text-xs sm:text-sm">
        {[[1, 'Connect'], [2, 'Instructions'], [3, 'Context + memory'], [4, 'Tools'], [5, 'Run + compare']].map(([step, label]) => <a key={step} href={`#step-${step}`} className="rounded-full border px-3 py-1.5 font-medium hover:bg-muted">{step} · {label}</a>)}
      </nav>

      {currentDemo && <Card className="min-w-0 border-primary/30">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2"><CardTitle>{currentDemo.title}</CardTitle>{activeScenario && <Badge>{activeScenario.label}</Badge>}</div>
          <CardDescription>{currentDemo.question}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm"><strong>Change:</strong> {currentDemo.variable}</p>
          <p className="text-sm text-muted-foreground"><strong>Hold fixed:</strong> {currentDemo.fixed}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {currentDemo.scenarios.map((scenario) => <Button key={scenario.id} type="button" variant={activeScenario?.id === scenario.id ? 'default' : 'outline'} onClick={() => applyScenario(scenario)} className="h-auto min-h-10 whitespace-normal py-2 text-left">{scenario.label}</Button>)}
          </div>
          <p className="text-xs text-muted-foreground">Switching A/B keeps your key and previous runs. Run each version, then select the two runs in Compare experiment runs below.</p>
        </CardContent>
      </Card>}

      <Card className="border-blue-200 bg-blue-50/60 dark:border-blue-900 dark:bg-blue-950/20">
        <CardContent className="flex items-start gap-3 p-4 text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-300" />
          <p><strong>Learning boundary:</strong> tools can read only selected fixture files. {hostedDemo ? 'Each hosted run gets an isolated workspace copy. Created reports are downloadable; workspace edits last for this run, and explicit memory appends are saved as text in this browser for later runs.' : 'Create/update tools are local files and memory is stored in the local workspace.'} The agent cannot run shell commands, delete files, edit app source, or access another workspace. Your API key is sent to this server for the run, never saved to run history.</p>
        </CardContent>
      </Card>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)] xl:gap-6">
        <div className="min-w-0 space-y-5 sm:space-y-6">
          <Card>
            <CardHeader id="step-1" className="scroll-mt-20"><CardTitle>1 · Connect model</CardTitle><CardDescription>Enter your OpenAI or OpenRouter key. It stays in this page's memory for repeated runs and is never added to run history.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="openai-key">API key (OpenAI or OpenRouter)</Label><Input id="openai-key" type="password" autoComplete="new-password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder={hasServerKey ? 'Using server key; optional override' : 'sk-... or sk-or-...'} /></div>
                <div className="space-y-2"><Label htmlFor="model">Model</Label><Input id="model" value={model} onChange={(event) => setModel(event.target.value)} placeholder="e.g. openai/gpt-4o, anthropic/claude-3.5-sonnet" /></div>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Badge variant={apiKey || hasServerKey ? 'default' : 'outline'}>{apiKey || hasServerKey ? 'Key ready' : 'Key needed'}</Badge>
                {apiKey && <Button type="button" size="sm" variant="outline" onClick={() => setApiKey('')}><X className="mr-1 h-3 w-3" />Clear key</Button>}
                <span className="min-w-0 break-words text-xs text-muted-foreground"><KeyRound className="mr-1 inline h-3 w-3" />{hasServerKey ? 'Local server key detected.' : 'Key goes only to the local server when you run.'}</span>
              </div>
              {(!apiKey.trim() && !hasServerKey) && <p className="text-sm text-amber-700 dark:text-amber-300">Add a key here to enable the Run button. This field is not saved to local storage.</p>}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader id="step-2" className="scroll-mt-20"><CardTitle>2 · Instructions and task</CardTitle><CardDescription>Start with the same task. Change only the instruction wording for an instruction test.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label htmlFor="run-label">Experiment label</Label><Input id="run-label" maxLength={80} value={runLabel} onChange={(event) => setRunLabel(event.target.value)} placeholder="e.g. Baseline, memory off, concise instructions" /></div>
              <div className="space-y-2"><Label htmlFor="instructions">System prompt · operator instructions</Label><Textarea id="instructions" rows={5} value={instructions} onChange={(event) => setInstructions(event.target.value)} /><p className="text-xs text-muted-foreground">Policy and behavior rules sent as the model system message.</p></div>
              <div className="space-y-2"><Label htmlFor="task">Imagined user interaction</Label><Textarea id="task" rows={4} value={prompt} onChange={(event) => setPrompt(event.target.value)} /><p className="text-xs text-muted-foreground">The example request a MashiImports employee might send.</p></div>
              <div className="space-y-2"><Label htmlFor="automated-task">Automated task</Label><Textarea id="automated-task" rows={3} value={automatedTask} onChange={(event) => setAutomatedTask(event.target.value)} /><p className="text-xs text-muted-foreground">The agent’s assigned objective and workflow.</p></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader id="step-3" className="scroll-mt-20"><CardTitle>3 · Context and memory</CardTitle><CardDescription>Choose workspace files and explicit memory files. Selection grants access; only a successful read counts as inspected.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2"><Label htmlFor="workspace">Workspace</Label><select id="workspace" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={workspaceId} onChange={(event) => changeWorkspace(event.target.value)}>
                {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.title}</option>)}
              </select></div>
              {currentWorkspace && <p className="text-sm text-muted-foreground">{currentWorkspace.description}</p>}
              <div className="space-y-2">
                {currentWorkspace?.files.map((filename) => (
                  <label key={filename} className="flex items-center gap-3 rounded-md border p-3 text-sm">
                    <Checkbox checked={selectedFiles.includes(filename)} onCheckedChange={(checked) => setSelectedFiles((current) => checked ? [...current, filename] : current.filter((file) => file !== filename))} />
                    <span className="min-w-0 break-all font-mono">{filename}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Selected context files: {selectedFiles.length}</p>
              <div className="space-y-2 border-t pt-4">
                <div><h3 className="text-sm font-semibold">Explicit text memory</h3><p className="text-xs text-muted-foreground">The local version stores memory in workspaces/_memory. The hosted demo saves agent-requested memory text in this browser, then supplies it on later runs. It is not hidden model memory.</p></div>
                {memoryFiles.map((file) => (
                  <div key={file.name} className="flex flex-wrap items-center gap-3 rounded-md border p-3 text-sm">
                    <Checkbox checked={selectedMemoryFiles.includes(file.name)} onCheckedChange={(checked) => setSelectedMemoryFiles((current) => checked ? [...current, file.name] : current.filter((name) => name !== file.name))} />
                    <span className="min-w-0 flex-1 break-all font-mono">{file.name}</span><span className="shrink-0 text-xs text-muted-foreground">{file.bytes} B source</span>
                    {savedBrowserMemoryFiles.includes(file.name) && <><Badge variant="secondary">Browser copy saved</Badge><Button type="button" size="sm" variant="ghost" onClick={() => {
                      try {
                        const stored = JSON.parse(localStorage.getItem(browserMemoryKey) ?? '{}') as Record<string, string>;
                        delete stored[file.name];
                        localStorage.setItem(browserMemoryKey, JSON.stringify(stored));
                        setSavedBrowserMemoryFiles(Object.keys(stored));
                      } catch {
                        setError('Could not clear the saved browser memory.');
                      }
                    }}>Clear browser copy</Button></>}
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">Selected memory files: {selectedMemoryFiles.length}. Memory counts as inspected only after the read_memory_file tool succeeds.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader id="step-4" className="scroll-mt-20"><CardTitle>4 · Workspace, permissions, tools</CardTitle><CardDescription>Keep the same workspace while testing tools. File access and memory writes have separate permissions.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <label className="flex items-start gap-3 rounded-md border p-3 text-sm">
                <Checkbox checked={allowWrite} onCheckedChange={(checked) => setAllowWrite(checked === true)} />
                <span><strong>Allow workspace writes</strong><br /><span className="text-xs text-muted-foreground">Enables agent-created artifacts and requested edits. No deletion or application-code editing.</span></span>
              </label>
              <label className="flex items-start gap-3 rounded-md border border-amber-300 p-3 text-sm dark:border-amber-900">
                <Checkbox checked={allowMemoryWrite} disabled={selectedMemoryFiles.length === 0} onCheckedChange={(checked) => setAllowMemoryWrite(checked === true)} />
                <span><strong>Allow persistent memory append</strong><br /><span className="text-xs text-muted-foreground">Separate permission. The agent can only append a dated learning to a selected memory file when you ask it to remember something.</span></span>
              </label>
              {visibleTools.map((tool) => (
                <label key={tool.id} className="flex min-w-0 items-start gap-3 rounded-md border p-3 text-sm">
                  <Checkbox checked={enabledTools.includes(tool.id)} onCheckedChange={(checked) => setEnabledTools((current) => checked ? [...current, tool.id] : current.filter((id) => id !== tool.id))} />
                  <span className="min-w-0 break-words"><strong className="break-all font-mono">{tool.title}</strong><br /><span className="text-xs text-muted-foreground">{tool.help}</span></span>
                </label>
              ))}
              {!enabledTools.includes('read_file') && <p className="text-sm text-destructive">Enable Read selected files so the agent has a way to inspect its context.</p>}
              {selectedMemoryFiles.length > 0 && !enabledTools.includes('read_memory_file') && <p className="text-sm text-destructive">Memory is selected, but the agent cannot read it until you enable Read memory.</p>}
              {allowMemoryWrite && !enabledTools.includes('append_memory') && <p className="text-sm text-destructive">Memory append permission is on, but the append_memory tool is disabled.</p>}
              {allowWrite && !enabledTools.includes('create_file') && !enabledTools.includes('update_file') && <p className="text-sm text-destructive">Workspace write permission is on, but no workspace write tool is enabled.</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader id="step-5" className="scroll-mt-20"><CardTitle>5 · Run the experiment</CardTitle><CardDescription>For a clean comparison, hold the task, model, and other two levers fixed.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {selectedFiles.length === 0 && <p className="text-sm text-destructive">Select at least one workspace context file.</p>}
              {!enabledTools.includes('read_file') && <p className="text-sm text-destructive">Enable Read selected files before running.</p>}
              {allowMemoryWrite && !enabledTools.includes('append_memory') && <p className="text-sm text-destructive">Enable Append to memory or turn off memory write permission.</p>}
              {allowWrite && !enabledTools.includes('create_file') && !enabledTools.includes('update_file') && <p className="text-sm text-destructive">Enable a workspace write tool or turn off workspace write permission.</p>}
              <Button onClick={executeRun} disabled={isRunning || (!apiKey.trim() && !hasServerKey) || !prompt.trim() || selectedFiles.length === 0 || !enabledTools.includes('read_file') || (allowMemoryWrite && !enabledTools.includes('append_memory')) || (allowWrite && !enabledTools.includes('create_file') && !enabledTools.includes('update_file'))} className="w-full gap-2 sm:w-auto">
                <Play className="h-4 w-4" />{isRunning ? 'Agent running…' : 'Run agent'}
              </Button>
              <p className="text-xs text-muted-foreground">Runs are saved to this browser’s local history. The API key is excluded and retained only in this page until cleared or reloaded.</p>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          {(error || output || isRunning) && <Card>
            <CardHeader className="flex-col items-start justify-between gap-3 space-y-0 sm:flex-row sm:items-center"><div className="min-w-0"><CardTitle>Run output</CardTitle><CardDescription>{isRunning ? 'The bounded agent loop is running.' : 'Model response and recorded workspace evidence.'}</CardDescription></div>{audit && <Button variant="outline" size="sm" onClick={exportRun}><Download className="mr-2 h-4 w-4" />Export audit</Button>}</CardHeader>
            <CardContent className="min-w-0 space-y-4">{error && <p className="break-words rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>}{output && <pre className="max-h-[34rem] overflow-auto break-words whitespace-pre-wrap rounded-md border bg-muted/40 p-4 text-sm">{output}</pre>}{artifacts.length > 0 && <section className="space-y-2 rounded-md border p-3"><h3 className="text-sm font-semibold">Created files from this run</h3>{artifacts.map((artifact) => <a key={artifact.filename} className="block text-sm text-primary underline underline-offset-4" href={`data:${artifact.contentType};base64,${artifact.base64}`} download={artifact.filename}>Download {artifact.filename}</a>)}</section>}{isRunning && <p className="text-sm text-muted-foreground">Waiting for model and tool results…</p>}</CardContent>
          </Card>}
          {audit && <RunAuditCard audit={audit} />}
          {history.length > 0 && <Card className="min-w-0">
            <CardHeader><CardTitle>Recent runs</CardTitle><CardDescription>History is saved in this browser. API keys are excluded.</CardDescription></CardHeader>
            <CardContent className="space-y-2">{history.map((run) => <button key={run.id} className="w-full rounded-md border p-3 text-left hover:bg-muted/40" onClick={() => { setOutput(run.output); setAudit(run.audit); setArtifacts(run.artifacts ?? []); setWorkspaceId(run.workspace); }}><span className="block text-sm font-medium">{run.label} · {new Date(run.at).toLocaleString()}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{run.workspace} · {run.prompt}</span></button>)}</CardContent>
          </Card>}
        </div>
      </div>

      {history.length > 0 && <Card className="min-w-0">
        <CardHeader><CardTitle>Compare experiment runs</CardTitle><CardDescription>Keep the task fixed and change one lever to see what changed. Run labels make the screen-share walkthrough clear.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm"><span className="font-medium">Run A</span><select className="h-10 w-full rounded-md border bg-background px-3" value={compareRunA} onChange={(event) => setCompareRunA(event.target.value)}>{history.map((run) => <option key={run.id} value={run.id}>{run.label} · {run.workspace}</option>)}</select></label>
            <label className="space-y-2 text-sm"><span className="font-medium">Run B</span><select className="h-10 w-full rounded-md border bg-background px-3" value={compareRunB} onChange={(event) => setCompareRunB(event.target.value)}>{history.map((run) => <option key={run.id} value={run.id}>{run.label} · {run.workspace}</option>)}</select></label>
          </div>
          {selectedCompareA && selectedCompareB && <>
            <div className="flex flex-wrap gap-2">{leverDifferences.map((lever) => <Badge key={lever.name} variant={lever.changed ? 'default' : 'outline'}>{lever.name}: {lever.changed ? 'changed' : 'held'}</Badge>)}</div>
            <div className="grid gap-4 lg:grid-cols-2">
              {[selectedCompareA, selectedCompareB].map((run, index) => <section key={run.id} className="space-y-3 rounded-lg border p-4">
                <div><h3 className="font-semibold">{index === 0 ? 'A' : 'B'} · {run.label}</h3><p className="text-xs text-muted-foreground">{run.model} · {new Date(run.at).toLocaleString()}</p></div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded border p-2"><strong className="block text-base">{run.audit.inspectedSources.length}</strong>files read</div>
                  <div className="rounded border p-2"><strong className="block text-base">{run.audit.toolCalls.length}</strong>tool calls</div>
                  <div className="rounded border p-2"><strong className="block text-base">{run.audit.changes.reduce((sum, change) => sum + change.count, 0)}</strong>items changed</div>
                </div>
                {run.usage && <p className="text-xs"><strong>Model tokens:</strong> {run.usage.inputTokens ?? '—'} input · {run.usage.outputTokens ?? '—'} output</p>}
                <p className="text-xs"><strong>Memory read:</strong> {run.audit.inspectedSources.filter((source) => source.location.includes('/_memory/')).map((source) => source.name).join(', ') || 'none'}</p>
                <p className="text-xs"><strong>Tools:</strong> {run.audit.levers.workspace.availableTools.join(', ')}</p>
                <pre className="max-h-80 overflow-auto break-words whitespace-pre-wrap rounded-md bg-muted/40 p-3 text-xs">{run.output || 'No final text was saved for this run.'}</pre>
              </section>)}
            </div>
          </>}
        </CardContent>
      </Card>}
    </div>
  );
}
