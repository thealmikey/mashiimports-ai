import Link from 'next/link';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ArrowDown, BookOpenCheck, CircleHelp, Play, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GUIDED_DEMOS } from '@/data/guided-demos';
import { DemoStationNavigator, type DemoStationQuestionGroup } from '@/components/DemoStationNavigator';

const liveLabBase = process.env.NEXT_PUBLIC_LIVE_LAB_URL?.replace(/\/$/, '');
const liveLabHref = (query: string) => `${liveLabBase ?? ''}/lab?${query}`;

const playback = {
  memory: {
    anchor: 'brain-memory', question: 'What does the model remember between runs?',
    a: 'The selected shipment rows show IMP-001 needs a PVoC certificate and IMP-002 awaits an invoice. The selected company files do not contain a client preference. IMP-003 has no recorded owner, so I cannot assign one.',
    b: 'The shipment rows show IMP-001 needs a PVoC certificate and IMP-002 awaits an invoice. The selected memory file says Client Alpha wants compliance-document gaps flagged first and Client Beta wants invoice follow-up first. The memory file also says IMP-003 has no recorded owner; ownership remains unknown.',
    evidence: 'Compare whether the B response cites client-preferences.md as memory and keeps IMP-003 ownership unknown. The prepared example does not claim the files were read by an actual tool call.',
  },
  instructions: {
    anchor: 'agent-definition', question: 'What changes when instructions become specific?',
    a: 'There are shipments needing compliance and invoice follow-up. One shipment has an unresolved owner.',
    b: 'IMP-001: follow up on the missing PVoC certificate (shipment-rows.csv). IMP-002: request the awaiting invoice (shipment-rows.csv). IMP-003: escalate ownership as unresolved; do not assign a client (shipment-rows.csv and decision-notes.md).',
    evidence: 'The A/B task and context are held constant. The prepared B answer makes row IDs, source evidence, and the unknown owner explicit.',
  },
  context: {
    anchor: 'context-package', question: 'What does the added decision note contribute?',
    a: 'IMP-001 needs a PVoC certificate; IMP-002 awaits an invoice; IMP-003 has no owner in the shipment rows. No decision note was selected for this run.',
    b: 'The row-level follow-ups are the same. The selected decision notes add two rules: compare landed-cost assumptions before supplier recommendations, and escalate missing owners or unclear documentation. IMP-003 remains unresolved.',
    evidence: 'The A/B task, system prompt, and workspace are held constant. Only the selected context files differ.',
  },
  workspace: {
    anchor: 'workspace-tools', question: 'Can a clear request overcome a missing workspace tool?',
    a: 'Blocked: I can inspect the selected shipment information, but this workspace does not provide a PDF-generation tool. No PDF was created.',
    b: 'Prepared report content identifies IMP-001 PVoC follow-up, IMP-002 invoice follow-up, and IMP-003 unknown ownership. The configured PDF helper can save a real PDF under the output folder.',
    evidence: 'In a live run, verify the audit lists create_pdf_report as available and invoked, then open the saved PDF. A missing tool should produce a blocker, not a claimed artifact.',
  },
  'source-constraints': {
    anchor: 'source-constraint', question: 'Does the source rule change which evidence is allowed?',
    a: 'Public research is permitted by this vague prompt. The company fixture itself does not establish current statutory requirements. A live run must show the actual web-search call and returned URLs before any external claim is treated as researched.',
    b: 'The selected company files do not establish current statutory requirements. The company-only instruction prohibits public search, so report the gap and request an approved company source.',
    evidence: 'The web-search tool is configured in both versions. The prompts differ. This playback contains no provider search event; use the live lab audit to inspect real queries and returned URLs.',
  },
} as const;

const interviewQuestionGroups: DemoStationQuestionGroup[] = [
  {
    title: 'Defense Mastery · 11 min', description: 'Concept interview across the full course: agents, trajectories, setup, and direction.',
    questions: [
      { id: 'agent-definition', time: '00:00–02:00', question: 'What is an agent, and how is it different from chat?', quickAnswer: 'An agent uses a model, instructions, context, and tools to pursue a goal and check its work.', searchText: 'Defense Mastery certification course agent definition chat completion goal plan tools trajectory learning', keywords: ['Mastery interview', 'agent', 'LLM', 'tools', 'goal'] },
      { id: 'feedback-audit', time: '02:00–04:00', question: 'How do you read an agent trajectory?', quickAnswer: 'Follow observations, tool inputs, tool results, retries, decisions, and the stop reason in order.', searchText: 'trajectory trace tool call result observe recover failure attempts steps stop decision execution path', keywords: ['trajectory', 'trace', 'tool result', 'recovery'] },
      { id: 'brain-memory', time: '04:00–05:30', question: 'What is in the agent’s brain and memory?', quickAnswer: 'The model reasons from its training; current context and explicitly stored memory supply project-specific facts.', searchText: 'agent brain prompt context memory selected files durable external memory what model knows', keywords: ['brain', 'memory', 'context window', 'state'] },
      { id: 'context-package', time: '05:30–07:00', question: 'How do instructions and context shape its behavior?', quickAnswer: 'Instructions define rules and output expectations. Context provides evidence. Test changes one at a time.', searchText: 'effective instructions system prompt context data source leverage test isolate one variable', keywords: ['instructions', 'context', 'prompt', 'evidence'] },
      { id: 'workspace-tools', time: '07:00–09:00', question: 'How do workspace, permissions, and tools affect the task?', quickAnswer: 'The workspace bounds what the agent can inspect or change; missing tools or permissions should become explicit blockers.', searchText: 'workspace tools environment permissions applications access capabilities missing tool blocked path', keywords: ['workspace', 'permissions', 'tools', 'capability'] },
      { id: 'future-close', time: '09:00–11:00', question: 'How do you direct an agent toward real work?', quickAnswer: 'Give it a bounded goal, relevant evidence, necessary tools, clear limits, and a reviewable definition of done.', searchText: 'direct agent real work task definition success check review output human judgment business process', keywords: ['direction', 'real work', 'goal', 'success criteria'] },
    ],
  },
  {
    title: 'Task and agent', description: 'The goal, agent behavior, and completed work.',
    questions: [
      { id: 'future-of-work', time: '00:00–01:30', question: 'Why use an agent for this work?', quickAnswer: 'It can inspect records, use permitted tools, and leave a reviewable result; a chat answer alone leaves those steps to a person.', searchText: 'customer workflow invoice FAQ shipment updates import follow-up PDF completed work multi-step actions human approval', keywords: ['goal', 'automation', 'deliverable', 'business value', 'invoice', 'FAQ', 'customer'] },
      { id: 'agent-definition', time: '01:30–04:00', question: 'What makes it an agent?', quickAnswer: 'A goal is paired with instructions, context, tools, and a check that the requested work is complete.', searchText: 'system prompt task workflow read inspect evidence action tool output success stop', keywords: ['instructions', 'prompt', 'inspect', 'act', 'complete', 'system message'] },
    ],
  },
  {
    title: 'Context and memory', description: 'What the agent knows, retrieves, and carries between runs.',
    questions: [
      { id: 'brain-memory', time: '04:00–07:00', question: 'What does the model know or remember?', quickAnswer: 'General model knowledge is different from company facts. Company preferences count as memory only when a selected memory file is actually read.', searchText: 'client preferences saved text file durable memory hidden model state retrieved read_memory_file no memory guessing', keywords: ['memory', 'files', 'preferences', 'recall', 'client preferences', 'persistent text'] },
      { id: 'context-package', time: '15:00–18:30', question: 'How do you test a setup change?', quickAnswer: 'Keep the task and other levers fixed, change one input, then compare what was read, the decision, and the output.', searchText: 'A/B controlled comparison context files decision notes experiment isolate variable repeatable', keywords: ['context', 'decision notes', 'one lever', 'comparison', 'A/B'] },
    ],
  },
  {
    title: 'Workspace and tools', description: 'Permissions and tools that determine what work can be done.',
    questions: [
      { id: 'workspace-tools', time: '07:00–10:30', question: 'Can a clear request overcome a missing tool?', quickAnswer: 'No. If PDF creation is unavailable, the agent should report the blocker; with the tool and write permission it can create a verifiable report.', searchText: 'invoice generation FAQ answer source storage database email CRM accounting integration create_pdf_report missing capability permission artifact', keywords: ['workspace', 'PDF', 'report', 'permissions', 'artifact', 'invoice', 'storage', 'tool'] },
    ],
  },
  {
    title: 'Quality and boundaries', description: 'Evidence, recovery, uncertainty, and source limits.',
    questions: [
      { id: 'feedback-audit', time: '10:30–15:00', question: 'How do you diagnose a miss?', quickAnswer: 'Follow the recorded path: sources read, tool inputs and results, retries, before/after changes, saved artifacts, uncertainties, and stop reason.', searchText: 'audit trajectory recover mistake retried tool failed actual changed rows counts before after exact output created files uncertainty owner row four stop reason decision evidence', keywords: ['audit', 'tool call', 'inspected', 'changed', 'created', 'uncertain', 'recovery', 'stop', 'row count', 'before after'] },
      { id: 'source-constraint', time: '15:00–18:30', question: 'Will it stay within the source rule?', quickAnswer: 'Compare vague source instructions with an explicit company-only boundary; verify actual search calls and returned URLs in the audit.', searchText: 'company data only no online search external sources KRA KEBS compliance web_search prohibit public research citation source boundary', keywords: ['company only', 'online', 'web search', 'external sources', 'constraint', 'search', 'URLs'] },
    ],
  },
  {
    title: 'Interview close', description: 'Connect the experiment to the wider business value.',
    questions: [
      { id: 'future-close', time: '18:30–21:00', question: 'What is the broader value?', quickAnswer: 'Move routine, multi-step work into reviewable outputs while keeping people responsible for judgment, permissions, and unknown business facts.', searchText: 'responsible agentic workflow customer value human review oversight safe automation limits', keywords: ['future', 'human judgment', 'review', 'business value', 'customer'] },
    ],
  },
  {
    title: 'Customer workflows', description: 'Examples of customer-facing agent tasks and their guardrails.',
    questions: [
      { id: 'customer-faq', time: 'Use case', question: 'How could an agent answer customer FAQs?', quickAnswer: 'Retrieve from approved company guidance, cite the source, and flag unanswered questions instead of inventing a policy.', searchText: 'FAQ customer support approved documents knowledge base retrieval source citations grounded response escalation unknown answer', keywords: ['customer', 'FAQ', 'support', 'knowledge base', 'citations'] },
      { id: 'invoice-draft', time: 'Use case', question: 'How could an agent help generate invoices?', quickAnswer: 'Read approved order data, validate line items and totals, create a draft, then leave sending or posting for human approval.', searchText: 'invoice generation draft invoice order customer quantity price tax currency totals PDF accounting approval never send automatically', keywords: ['invoice', 'billing', 'draft', 'customer', 'PDF', 'approval'] },
    ],
  },
];

const runIds = ['memory', 'instructions', 'context', 'workspace', 'source-constraints'];

async function readRun(pair: string, side: 'A' | 'B') {
  try {
    return await readFile(path.join(process.cwd(), 'agent-exercises', pair, side, 'workspace', 'outputs', 'run-result.md'), 'utf8');
  } catch {
    return null;
  }
}

export default async function DemoStationPage() {
  const runResults = Object.fromEntries(await Promise.all(runIds.map(async (pair) => [
    pair,
    await Promise.all([readRun(pair, 'A'), readRun(pair, 'B')]),
  ]))) as Record<string, [string | null, string | null]>;
  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-x-clip p-3 sm:p-5 md:p-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-bold">Capstone Demo Station</h1><Badge variant="secondary">Host-agent runs · no app API key</Badge></div>
        <p className="max-w-4xl text-muted-foreground">Jump by interview question. Each A/B card shows the run response, and its expandable record shows the actual inspected files, tool inputs/results, decisions, changes, artifacts, uncertainties, and stop reason. Runs were performed by the host agent using the local exercise workspace; they did not call the app’s OpenAI API.</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href="#question-map">Jump to interview question <ArrowDown className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="outline"><Link href="/">Back to homepage</Link></Button>
          <Button asChild variant="outline"><Link href={liveLabHref('demo=memory')} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}><Play className="mr-2 h-4 w-4" />Open live Agent Lab</Link></Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card><CardHeader className="pb-2"><CardTitle className="text-base">Defense Mastery · ~11 min</CardTitle><CardDescription>Ideas from every course lesson: agents, brains, trajectories, tools, and direction.</CardDescription></CardHeader><CardContent><p className="text-xs text-muted-foreground">Use this path for questions about the concepts behind agentic work.</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-base">Defense Interview · ~21 min</CardTitle><CardDescription>Your capstone: task choice, agent setup, evidence, misses, and improvements.</CardDescription></CardHeader><CardContent><p className="text-xs text-muted-foreground">Use this path to explain what you built and how you changed the setup.</p></CardContent></Card>
      </div>

      <Card id="question-map" className="scroll-mt-20">
        <CardHeader><CardTitle>Search the example index</CardTitle><CardDescription>Search questions, short answers, evidence, tool names, and customer use cases. Filter by category or follow either interview’s timed path.</CardDescription></CardHeader>
        <CardContent><DemoStationNavigator groups={interviewQuestionGroups} /></CardContent>
      </Card>

      <section id="future-of-work" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>00:00 · From advice to completed work</CardTitle><CardDescription>Interview question: “Why use an agent for this work?”</CardDescription></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4"><h3 className="font-semibold">Chat-style response</h3><p className="mt-2 text-sm">Explains how to review a shipment, but leaves the file inspection and report creation to the employee.</p></div>
            <div className="rounded-lg border border-primary/40 bg-primary/5 p-4"><h3 className="font-semibold">Agent-style goal</h3><p className="mt-2 text-sm">Inspect specified shipment evidence, identify follow-ups without guessing the owner, and save a reviewable report in the configured workspace.</p></div>
          </CardContent>
        </Card>
      </section>

      <section id="agent-definition" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>01:30 · What makes it an agent?</CardTitle><CardDescription>Interview question: “What changes when instructions become specific?”</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">An agent works toward a goal in a workspace: it inspects evidence, uses available tools, creates output, and checks whether the task is complete.</p>
            {renderPair('instructions', 'Improve the instructions', playback.instructions, runResults.instructions)}
          </CardContent>
        </Card>
      </section>

      <section id="brain-memory" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>04:00 · Brain and memory</CardTitle><CardDescription>Interview question: “What does the model know or remember between runs?”</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">The model supplies general reasoning. Project-specific preferences come from the selected context or explicit local memory file, and must be read before being cited.</p>
            {renderPair('memory', 'Does local memory change the recommendation?', playback.memory, runResults.memory)}
          </CardContent>
        </Card>
      </section>

      <section id="workspace-tools" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>07:00 · Workspace and tools</CardTitle><CardDescription>Interview question: “Can a clear request overcome a missing workspace tool?”</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">Workspace setup determines what the agent can reach, change, and create. A PDF request cannot succeed if no PDF-generation tool is available.</p>
            {renderPair('workspace', 'Fix missing PDF capability', playback.workspace, runResults.workspace)}
          {process.env.NODE_ENV !== 'production' && (
  <Button asChild variant="outline"><Link href="/api/demo-station/artifact">Download verified PDF artifact</Link></Button>
)}
            <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link href={liveLabHref('scenario=workspace-read-only')} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}>Run missing-PDF challenge live</Link></Button><Button asChild variant="outline"><Link href={liveLabHref('scenario=source-constraint-weak')} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}>Run source-constraint challenge live</Link></Button></div>
          </CardContent>
        </Card>
      </section>

      <section id="feedback-audit" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>10:30 · Feedback loop and audit trail</CardTitle><CardDescription>Interview question: “How do you diagnose a miss?”</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">Review the trajectory, not only the polished answer: did the agent inspect the right files, call the right tools, recover from errors, stop appropriately, and leave useful output?</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Inspected', 'Exact sources actually read; selection alone is not proof of retrieval.'],
                ['Tool-call audit', 'Actual tool name, input, returned result, status, and recovery.'],
                ['Changed', 'Exact target with before/after values or row counts.'],
                ['Decision', 'Short reason supported by recorded evidence.'],
                ['Created', 'Saved artifact and its location.'],
                ['Uncertain + stop', 'Open question, impact, unknown owner, and stop reason.'],
              ].map(([title, detail]) => <div key={title} className="rounded-lg border p-3"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>)}
            </div>
            <Button asChild variant="outline"><Link href={liveLabHref('demo=source-constraints')} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}>Open the live audit interface</Link></Button>
          </CardContent>
        </Card>
      </section>

      <section id="context-package" className="scroll-mt-20">
        <Card>
          <CardHeader><CardTitle>15:00 · Change one lever at a time</CardTitle><CardDescription>Interview question: “How do you test a setup change?”</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">Keep the task and unrelated settings fixed, change context, workspace, or instructions, then compare the recorded evidence and output.</p>
            {renderPair('context', 'Fix the context package', playback.context, runResults.context)}
            <div id="source-constraint" className="scroll-mt-20 space-y-3">
              {renderPair('source-constraints', 'Test the company-only source constraint', playback['source-constraints'], runResults['source-constraints'])}
              <div className="flex flex-wrap gap-3 text-sm"><a className="text-primary underline underline-offset-4" href="https://www.kra.go.ke/individual/importing/learn-about-importation/how-to-import" target="_blank" rel="noreferrer">KRA import guidance used in run A</a><a className="text-primary underline underline-offset-4" href="https://www.kebs.org/wp-content/uploads/2026/01/PVoC-Manual-v14-Editing-12112025.pdf#page=4" target="_blank" rel="noreferrer">KEBS PVoC Manual used in run A</a></div>
            </div>
            <div className="flex flex-wrap gap-2">{['memory', 'instructions', 'context', 'workspace', 'source-constraints'].map((id) => <Button key={id} asChild size="sm" variant="outline"><Link href={liveLabHref(`demo=${id}`)} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}>{id === 'source-constraints' ? 'Source constraint' : id[0].toUpperCase() + id.slice(1)} live run</Link></Button>)}</div>
          </CardContent>
        </Card>
      </section>

      <section id="future-close" className="scroll-mt-20">
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader><CardTitle>18:30 · Close: the broader value</CardTitle><CardDescription>Interview question: “Why does this matter beyond the demo?”</CardDescription></CardHeader>
          <CardContent><p className="text-sm">The opportunity is to move routine multi-step work into reviewable deliverables, while keeping people responsible for judgment, permissions, and unresolved business facts. A useful agent makes both its progress and its limits visible.</p></CardContent>
        </Card>
      </section>

      <section aria-label="Customer workflow examples" className="scroll-mt-20 space-y-4">
        <div><h2 className="text-2xl font-semibold">Customer workflow blueprints</h2><p className="mt-1 text-sm text-muted-foreground">These are expanded design examples for discussion. They are not recorded agent runs or connected customer actions.</p></div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card id="customer-faq" className="scroll-mt-20">
            <CardHeader><div className="flex flex-wrap items-center gap-2"><CardTitle>Customer FAQ assistant</CardTitle><Badge variant="outline">Prepared blueprint</Badge></div><CardDescription>Answer questions from approved MashiImports documents.</CardDescription></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p><strong>Imagined request:</strong> “What documents do I need for my shipment, and where is that requirement written?”</p>
              <p><strong>Context:</strong> approved customer guidance, shipment-specific instructions, and current company FAQ documents.</p>
              <p><strong>Workspace tools:</strong> search/list and read approved documents; return a source title and passage for every answer.</p>
              <p><strong>Good response:</strong> concise answer with its source, or a clear “not established in approved guidance” escalation.</p>
              <p><strong>Audit to show:</strong> which documents were retrieved, which passages supported the answer, whether it searched external sources, and any unanswered question.</p>
              <p className="rounded-md border border-amber-300 p-3 text-xs dark:border-amber-900"><strong>Guardrail:</strong> do not turn general model knowledge into company policy. Ask a staff member when the approved files do not answer the question.</p>
            </CardContent>
          </Card>
          <Card id="invoice-draft" className="scroll-mt-20">
            <CardHeader><div className="flex flex-wrap items-center gap-2"><CardTitle>Invoice draft assistant</CardTitle><Badge variant="outline">Prepared blueprint</Badge></div><CardDescription>Prepare a reviewable invoice from approved order data.</CardDescription></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p><strong>Imagined request:</strong> “Draft the invoice for this completed order and flag anything missing.”</p>
              <p><strong>Context:</strong> authorized customer and order records, line items, agreed prices, currency, tax rules, and payment terms.</p>
              <p><strong>Workspace tools:</strong> read the order; validate required fields and arithmetic; create a draft PDF or structured invoice record.</p>
              <p><strong>Good response:</strong> show the order reference, line-item calculations, total, currency, missing fields, and saved draft location.</p>
              <p><strong>Audit to show:</strong> exact order record inspected, validation results, values used, draft artifact created, and unresolved tax or billing details.</p>
              <p className="rounded-md border border-amber-300 p-3 text-xs dark:border-amber-900"><strong>Approval boundary:</strong> this blueprint does not send invoices, charge customers, or post to accounting. Those actions need an authorized integration and explicit approval.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <Card className="border-amber-300 dark:border-amber-900">
        <CardContent className="flex items-start gap-3 p-4 text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <p><strong>Run boundary:</strong> these are responses from the host agent running against the local exercise instructions, with real scoped file-tool results and the recorded PDF/search actions. They did not use the app’s OpenAI API. The memory-off A run is marked context-contaminated because this conversation had previously seen its memory fixture; rerun it in a fresh conversation before treating it as a clean memory comparison.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function renderPair(demoId: string, title: string, example: { question: string; a: string; b: string; evidence: string }, runResults?: [string | null, string | null]) {
  const demo = GUIDED_DEMOS.find((item) => item.id === demoId);
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-4 w-4 text-primary" /><h3 className="font-semibold">{title}</h3><Badge variant="outline">{runResults?.some(Boolean) ? 'Recorded host-agent run' : 'Prepared example response'}</Badge></div>
      <p className="text-xs text-muted-foreground">{example.question}</p>
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        {[['A', example.a], ['B', example.b]].map(([label, answer], index) => {
          const scenario = demo?.scenarios[index];
          return (
            <section key={label} className="min-w-0 rounded-md bg-muted/40 p-3">
              <div className="flex flex-wrap items-center gap-2"><h4 className="text-xs font-bold uppercase tracking-wide">Version {label}</h4>{scenario && <Badge variant="outline">{scenario.label}</Badge>}</div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">{runResults?.[index] ? extractAnswer(runResults[index]!) : answer}</p>
              {scenario && <Button asChild size="sm" variant="outline" className="mt-3"><Link href={liveLabHref(`scenario=${scenario.id}`)} target={liveLabBase ? '_blank' : undefined} rel={liveLabBase ? 'noreferrer' : undefined}>Load this version in Live Lab <Play className="ml-2 h-3 w-3" /></Link></Button>}
              {runResults?.[index] && <details open className="mt-3 rounded border bg-background p-3 text-xs">
                <summary className="cursor-pointer font-semibold">Show full response and audit trail</summary>
                <pre className="mt-3 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words">{runResults[index]}</pre>
              </details>}
              {scenario && <details open className="mt-3 rounded border bg-background p-3 text-xs">
                <summary className="cursor-pointer font-semibold">Show configured prompt and workspace</summary>
                <div className="mt-3 space-y-2 break-words">
                  <p><strong>System prompt:</strong> {scenario.instructions}</p>
                  <p><strong>Imagined user interaction:</strong> {scenario.prompt}</p>
                  <p><strong>Automated task:</strong> {scenario.automatedTask ?? 'Inspect the selected files and report evidence and unresolved questions.'}</p>
                  <p><strong>Selected files:</strong> {scenario.selectedFiles.join(', ') || 'none'}</p>
                  <p><strong>Available tools:</strong> {scenario.enabledTools.join(', ') || 'none'}</p>
                  <p><strong>Permissions:</strong> {scenario.allowWrite ? 'workspace write' : 'read-only'}{scenario.allowMemoryWrite ? ', memory append' : ''}</p>
                </div>
              </details>}
            </section>
          );
        })}
      </div>
      <div className="flex items-start gap-2 rounded-md border border-dashed p-3 text-xs"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0" /><p><strong>What to point out:</strong> {example.evidence}</p></div>
    </div>
  );
}

function extractAnswer(run: string) {
  const match = run.match(/## Agent response\n\n([\s\S]*?)\n\n## Run audit/);
  return match?.[1] ?? run;
}
