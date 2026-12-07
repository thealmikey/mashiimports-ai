'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, BookOpenCheck, Brain, ClipboardList, Database, FileSearch, Play, ShieldCheck, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GUIDED_DEMOS } from '@/data/guided-demos';

const leverCards = [
  {
    key: 'instructions', title: '1. Instructions', icon: BookOpenCheck,
    question: 'Does clearer direction improve instruction following?',
    change: 'Compare basic directions with explicit row IDs, evidence, and an unknown-owner rule.',
    demoId: 'instructions',
  },
  {
    key: 'context', title: '2. Context and memory', icon: Database,
    question: 'Did the agent have the information it needed?',
    change: 'Compare shipment rows alone with rows plus decision notes; separately test saved client preferences.',
    demoId: 'context',
  },
  {
    key: 'workspace', title: '3. Workspace and tools', icon: Wrench,
    question: 'Could the agent use the tools and permissions the task requires?',
    change: 'Compare a missing PDF capability with a configured report tool and write permission.',
    demoId: 'workspace',
  },
];

const auditSteps = [
  ['Inspected', 'Exact files and records actually read.'],
  ['Tool calls', 'Inputs, results, failures, and recovery attempts.'],
  ['Decisions and changes', 'Evidence for the choice and exact before/after values.'],
  ['Created and uncertain', 'Saved outputs, unresolved questions, and why the agent stopped.'],
];

export default function OverviewPage() {
  const deploymentVariant = process.env.NEXT_PUBLIC_MASHI_DEMO_VARIANT;
  if (deploymentVariant === 'saved-examples') redirect('/demo-station');
  if (deploymentVariant === 'live-lab') redirect('/lab');

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-4 py-6 sm:px-6 md:py-10">
      <header className="space-y-5">
        <Badge variant="secondary">MashiImports · Agent learning demo</Badge>
        <div className="max-w-4xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">See what changes an agent’s work</h1>
          <p className="text-base text-muted-foreground sm:text-lg">Use one realistic import-operations task to explore three levers—instructions, context, and workspace—then inspect the agent’s actual path and improve the setup when it misses.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild><Link href="/demo-station">Start with saved examples <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="outline"><Link href="/lab"><Play className="mr-2 h-4 w-4" />Run a live comparison</Link></Button>
          <Button asChild variant="ghost"><Link href="/learning">Open course path</Link></Button>
        </div>
        <p className="text-xs text-muted-foreground">Saved examples need no API key. Live runs use the key entered in Agent Lab.</p>
      </header>

      <section aria-labelledby="task-title" className="grid min-w-0 gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2"><FileSearch className="h-5 w-5 text-primary" /><CardTitle id="task-title">The demonstration task</CardTitle></div>
            <CardDescription>A practical import follow-up grounded in the sample company workspace.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><strong>Goal:</strong> review shipment rows and notes, identify follow-ups, and produce an evidence-based summary.</p>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Identify rows that need a document or invoice follow-up.</li>
              <li>Use only evidence found in the selected company records.</li>
              <li>Keep the owner unknown if the records do not identify one.</li>
              <li>Create a report only when the workspace provides the required tool and permission.</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="min-w-0 border-primary/30 bg-primary/5">
          <CardHeader><div className="flex items-center gap-2"><Brain className="h-5 w-5 text-primary" /><CardTitle>One experiment at a time</CardTitle></div><CardDescription>Keep the task and other settings fixed while testing a lever.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            {['Run version A and inspect its output.', 'Change one lever; keep the other settings fixed.', 'Run version B and compare the evidence and result.', 'Use the audit to explain a miss and choose the next change.'].map((step, index) => (
              <div key={step} className="flex gap-3 text-sm"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">{index + 1}</span><span>{step}</span></div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section id="guided-demos" className="scroll-mt-20 space-y-4">
        <div className="space-y-1"><h2 className="text-2xl font-semibold">Explore the three levers</h2><p className="text-sm text-muted-foreground">Start with the prepared comparison or open the live lab to run it yourself.</p></div>
        <div className="grid min-w-0 gap-4 lg:grid-cols-3">
          {leverCards.map((lever) => {
            const demo = GUIDED_DEMOS.find((item) => item.id === lever.demoId);
            const Icon = lever.icon;
            return <Card key={lever.key} className="flex min-w-0 flex-col">
              <CardHeader className="space-y-2">
                <div className="flex items-center gap-2"><Icon className="h-5 w-5 text-primary" /><CardTitle className="text-lg">{lever.title}</CardTitle></div>
                <CardDescription>{lever.question}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-4">
                <p className="text-sm"><strong>Change:</strong> {lever.change}</p>
                {demo && <div className="flex flex-wrap gap-2">{demo.scenarios.map((scenario) => <Badge key={scenario.id} variant="outline">{scenario.label}</Badge>)}</div>}
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button asChild size="sm"><Link href={`/lab?demo=${lever.demoId}`}>Open comparison <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
                </div>
              </CardContent>
            </Card>;
          })}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Button asChild variant="outline" size="sm"><Link href="/lab?demo=memory"><Brain className="mr-2 h-4 w-4" />Test local memory</Link></Button>
          <Button asChild variant="outline" size="sm"><Link href="/lab?demo=source-constraints"><ShieldCheck className="mr-2 h-4 w-4" />Test company-only sources</Link></Button>
          <Button asChild variant="link" size="sm"><Link href="/demo-station">Browse all saved examples</Link></Button>
        </div>
      </section>

      <section className="grid min-w-0 gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader><div className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-primary" /><CardTitle>Follow the audit path</CardTitle></div><CardDescription>Open a completed run in Agent Lab to inspect each recorded step.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            {auditSteps.map(([title, detail]) => <div key={title} className="text-sm"><strong>{title}:</strong> <span className="text-muted-foreground">{detail}</span></div>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>When the agent misses</CardTitle><CardDescription>Use the evidence to identify which lever to adjust.</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3 text-sm"><strong>Wrong or vague response?</strong><p className="mt-1 text-muted-foreground">Make the instruction more explicit; compare again.</p></div>
            <div className="rounded-lg border p-3 text-sm"><strong>Missing fact?</strong><p className="mt-1 text-muted-foreground">Check whether the right note was selected and actually read.</p></div>
            <div className="rounded-lg border p-3 text-sm"><strong>Could not complete the task?</strong><p className="mt-1 text-muted-foreground">Check available tools and permissions; a missing capability should be reported as blocked.</p></div>
          </CardContent>
        </Card>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 text-sm">
        <p className="text-muted-foreground">The files are demonstration fixtures. Review the recorded evidence; do not treat sample import or regulatory details as operational guidance.</p>
        <Button asChild variant="outline"><Link href="/lab">Go to Agent Lab <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </footer>
    </div>
  );
}
