import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { RunAudit } from '@/types';
import type { ReactNode } from 'react';

function AuditList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export function RunAuditCard({ audit }: { audit?: RunAudit }) {
  if (!audit) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Run Audit</CardTitle>
          <CardDescription>This saved run predates structured audit records.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Run Audit</CardTitle>
          <Badge variant={audit.executionMode === 'demo' ? 'secondary' : 'default'}>
            {audit.executionMode === 'demo' ? 'Simulated demo' : 'Live execution'}
          </Badge>
        </div>
        <CardDescription>Inspect what the agent read, which tools it called, what each tool returned, how it decided, and what it saved.</CardDescription>
      </CardHeader>
      <CardContent className="grid min-w-0 gap-6 md:grid-cols-2">
        <AuditList title="Test levers">
          <div className="space-y-2 text-sm">
            <div className="min-w-0 rounded-md border p-3"><strong>Instructions · {audit.levers.instructions.version}</strong><pre className="mt-2 break-words whitespace-pre-wrap text-xs">{audit.levers.instructions.prompt}</pre></div>
            <div className="min-w-0 break-words rounded-md border p-3"><strong>Context selected</strong><p>{audit.levers.context.selected.join(', ') || 'none'}</p><strong>Context consulted</strong><p>{audit.levers.context.consulted.join(', ') || 'none'}</p></div>
            <div className="min-w-0 break-words rounded-md border p-3"><strong>Workspace · {audit.levers.workspace.environment}</strong><p>Permissions: {audit.levers.workspace.permissions.join(', ') || 'none'}</p><p>Tools available: {audit.levers.workspace.availableTools.join(', ') || 'none'}</p><p>Tools invoked: {audit.levers.workspace.invokedTools.join(', ') || 'none'}</p><p>Connected apps: {audit.levers.workspace.connectedApps.join(', ') || 'none'}</p></div>
          </div>
        </AuditList>

        {audit.blockers.length > 0 && (
          <AuditList title="Run blockers">
            <ul className="list-disc space-y-1 pl-5 text-sm">{audit.blockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul>
          </AuditList>
        )}

        <AuditList title={`Inspected (${audit.inspectedSources.length})`}>
          <ul className="space-y-2 text-sm">
            {audit.inspectedSources.map((source) => (
              <li key={`${source.name}-${source.location}`} className="rounded-md border p-3">
                <strong>{source.name}</strong>
                <div className="break-all text-xs text-muted-foreground">{source.location}</div>
                <pre className="mt-1 max-h-64 overflow-auto break-words whitespace-pre-wrap text-xs">{source.purpose}</pre>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">Selected context IDs (selection does not prove retrieval): {audit.selectedContext.join(', ') || 'none'}</p>
        </AuditList>

        <AuditList title={`Tool-call audit (${audit.toolCalls.length})`}>
          <ul className="space-y-2 text-sm">
            {audit.toolCalls.map((call, index) => (
              <li key={`${call.tool}-${index}`} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{call.tool}</strong>
                  <Badge variant={call.status === 'succeeded' ? 'outline' : 'destructive'}>{call.status}; {call.attempts} attempt(s)</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{call.method}</p>
                <p className="mt-2 break-words"><strong>Input:</strong> {call.input}</p>
                <p className="break-words"><strong>Result:</strong> {call.result}</p>
                {call.recovery && <p><strong>Recovery:</strong> {call.recovery}</p>}
              </li>
            ))}
          </ul>
          {!audit.toolCalls.some((call) => call.attempts > 1 || call.recovery) && (
            <p className="text-xs text-muted-foreground">No retries or recoveries recorded for this run.</p>
          )}
        </AuditList>

        <AuditList title={`Workspace changes (${audit.changes.reduce((sum, change) => sum + change.count, 0)} items)`}>
          {audit.changes.length ? (
            <ul className="space-y-2 text-sm">
              {audit.changes.map((change, index) => (
                <li key={`${change.target}-${index}`} className="rounded-md border p-3">
                  <strong>{change.operation}</strong>
                  <p className="break-all">{change.target}</p>
                  <p className="break-words text-xs text-muted-foreground">{change.before} → {change.after}</p>
                  {change.rows.map((row) => (
                    <div key={row.rowId} className="mt-2 text-xs">
                      <strong className="break-all">{row.rowId}:</strong> <span className="break-words">{row.before} → {row.after}</span>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">No persistent workspace records changed.</p>}
        </AuditList>

        <AuditList title="Decision summary">
          <ul className="space-y-2 text-sm">
            {audit.decisions.map((decision, index) => (
              <li key={`${decision.summary}-${index}`} className="rounded-md border p-3">
                <strong>{decision.summary}</strong>
                <p className="mt-1">Method: {decision.method}</p>
                <ul className="mt-2 list-disc pl-5 text-muted-foreground">
                  {decision.evidence.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </AuditList>

        <AuditList title="Stop decision">
          <p className="text-sm">{audit.stop.reason}</p>
          <p className="text-sm">Goal met: <strong>{audit.stop.goalMet ? 'Yes' : 'No'}</strong>. Autonomous stop: <strong>{audit.stop.autonomous ? 'Yes' : 'No'}</strong>.</p>
          <p className="text-sm">Unfinished: {audit.stop.unfinished.join('; ') || 'None recorded'}</p>
        </AuditList>

        <AuditList title={`Created (${audit.created.length})`}>
          <ul className="space-y-2 text-sm">
            {audit.created.map((item, index) => (
              <li key={`${item.name}-${index}`} className="rounded-md border p-3">
                <strong>{item.name}</strong>
                <p className="break-all">{item.location}</p>
                <p className="text-xs text-muted-foreground">{item.persisted ? 'Saved' : 'In memory only'}</p>
                {item.name.toLowerCase().endsWith('.pdf') && item.location.match(/^workspaces\/([^/]+)\/([^/]+\.pdf)$/i) && (
                  <a className="mt-2 inline-flex rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted" href={`/api/agent/artifact?workspace=${encodeURIComponent(item.location.split('/')[1])}&filename=${encodeURIComponent(item.name)}`}>Download PDF report</a>
                )}
              </li>
            ))}
          </ul>
        </AuditList>

        <AuditList title={`Uncertain (${audit.uncertainties.length})`}>
          <ul className="space-y-2 text-sm">
            {audit.uncertainties.map((item, index) => (
              <li key={`${item.question}-${index}`} className="rounded-md border border-amber-300 p-3 dark:border-amber-800">
                <strong>{item.question}</strong>
                <p className="mt-1">Impact: {item.impact}</p>
                {item.recordRef && <p>Record: {item.recordRef}</p>}
                <p>Owner: {item.responsibleOwner ?? 'Unknown / not recorded'}</p>
              </li>
            ))}
          </ul>
        </AuditList>
      </CardContent>
    </Card>
  );
}
