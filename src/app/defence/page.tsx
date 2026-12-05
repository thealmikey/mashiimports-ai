'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ClipboardCheck,
  FileText,
  Shield,
  AlertTriangle,
  Lightbulb,
  Save,
  Download,
  Upload,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Brain,
  Database,
  Wrench,
  RotateCcw,
  Target,
  BookOpen,
  Eye,
  Edit,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { RunOutputSummary } from '@/components/defence/RunOutputSummary';
import { Experiment, ExperimentRun, ComparisonResult } from '@/types';
import { KRA_RATES, HS_CODES, PVOC_ZONES } from '@/types';

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function DefencePage() {
  const { experiments, currentExperiment } = useApp();
  const [activeTab, setActiveTab] = useState<'builder' | 'preview' | 'export'>('builder');
  const [defenceData, setDefenceData] = useState<DefenceData>({
    projectObjectives: '',
    sourcesUsed: '',
    sourcesExcluded: '',
    initialPrompt: '',
    run1: { prompt: '', contextVersion: '', output: null, observations: '', failures: [], rootCauses: [] },
    run2: { prompt: '', contextVersion: '', output: null, observations: '', improvements: '' },
    comparison: '',
    remainingLimitations: '',
    personalReflection: '',
  });

  const selectedExperiment = currentExperiment || experiments[0];
  const completedRuns = selectedExperiment?.runs.filter(r => r.status === 'completed' && r.output) || [];

  // Auto-populate from experiment if available
  const populateFromExperiment = () => {
    if (!selectedExperiment || completedRuns.length === 0) return;
    
    const run1 = completedRuns[0];
    const run2 = completedRuns[1];
    
    setDefenceData(prev => ({
      ...prev,
      projectObjectives: selectedExperiment.description || 'Compare treadmill options for commercial gym procurement with KRA compliance and landed cost analysis.',
      sourcesUsed: `KRA Fee Structure (2024 rates), HS Code 9506.91 reference, PVoC Zones for China, Product Catalog (ProForm, NordicTrack, Sole), Company Preferences (commercial weights), Historical Import Data (12 months)`,
      sourcesExcluded: `Real-time KRA rate verification, Current freight quotes, Supplier-specific PVoC contractor lists, Live exchange rates`,
      initialPrompt: run1.prompt,
      run1: {
        prompt: run1.prompt,
        contextVersion: run1.contextVersion,
        output: run1.output ?? null,
        observations: '',
        failures: [],
        rootCauses: [],
      },
      run2: run2 ? {
        prompt: run2.prompt,
        contextVersion: run2.contextVersion,
        output: run2.output ?? null,
        observations: '',
        improvements: '',
      } : { prompt: '', contextVersion: '', output: null, observations: '', improvements: '' },
      comparison: '',
      remainingLimitations: '',
      personalReflection: '',
    }));
  };

  const updateField = (field: string, value: string) => {
    setDefenceData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (parent: string, field: string, value: string) => {
    setDefenceData(prev => ({ ...prev, [parent]: { ...(prev[parent as 'run1' | 'run2'] as object), [field]: value } }));
  };

  const addFailure = () => {
    setDefenceData(prev => ({
      ...prev,
      run1: { ...prev.run1, failures: [...prev.run1.failures, { description: '', classification: 'context' as const, evidence: '' }] }
    }));
  };

  const removeFailure = (index: number) => {
    setDefenceData(prev => ({
      ...prev,
      run1: { ...prev.run1, failures: prev.run1.failures.filter((_, i) => i !== index) }
    }));
  };

  const updateFailure = (index: number, field: string, value: string) => {
    setDefenceData(prev => ({
      ...prev,
      run1: {
        ...prev.run1,
        failures: prev.run1.failures.map((f, i) => i === index ? { ...f, [field]: value } : f)
      }
    }));
  };

  const exportReport = () => {
    const report = generateMarkdownReport();
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evidence-defence.md';
    a.click();
  };

  const exportJSON = () => {
    const auditTrail = selectedExperiment?.runs.map((run) => ({
      runNumber: run.runNumber,
      audit: run.audit ?? null,
    })) ?? [];
    const blob = new Blob([JSON.stringify({ evidenceDefence: defenceData, executionAudits: auditTrail }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evidence-defence.json';
    a.click();
  };

  const generateMarkdownReport = () => {
    const { projectObjectives, sourcesUsed, sourcesExcluded, initialPrompt, run1, run2, comparison, remainingLimitations, personalReflection } = defenceData;
    
    let md = `# MashiImports AI - Evidence & Defence Report\n\n`;
    md += `**Generated:** ${new Date().toISOString()}\n`;
    md += `**Experiment:** ${selectedExperiment?.name || 'N/A'}\n\n`;
    
    md += `## 1. Project Objectives\n${projectObjectives || 'Not specified'}\n\n`;
    
    md += `## 2. Sources Used\n${sourcesUsed || 'Not specified'}\n\n`;
    
    md += `## 3. Sources Deliberately Excluded\n${sourcesExcluded || 'Not specified'}\n\n`;
    
    md += `## 4. Initial Prompt (Run 1)\n\`\`\`\n${initialPrompt || 'Not specified'}\n\`\`\`\n\n`;
    
    md += `## 5. Run 1\n`;
    md += `**Prompt:** ${run1.prompt}\n\n`;
    md += `**Context Version:** ${run1.contextVersion}\n\n`;
    
    if (run1.output) {
      md += `**Output Summary:**\n`;
      md += `- Recommendation: Option ${run1.output.recommendation}\n`;
      md += `- Option A Landed Cost: ${run1.output.landedCostA.totalLandedCost.toLocaleString()} KES/unit\n`;
      md += `- Option B Landed Cost: ${run1.output.landedCostB.totalLandedCost.toLocaleString()} KES/unit\n`;
      md += `- Compliance Risk A: ${run1.output.complianceA.riskLevel}\n`;
      md += `- Compliance Risk B: ${run1.output.complianceB.riskLevel}\n\n`;
      md += `**Reasoning:** ${run1.output.reasoning}\n\n`;
    }
    
    md += `**Observations:**\n${run1.observations || 'Not recorded'}\n\n`;
    
    md += `**Identified Failures:**\n`;
    if (run1.failures.length === 0) {
      md += `None recorded\n`;
    } else {
      run1.failures.forEach((f, i) => {
        md += `${i + 1}. **${f.classification.toUpperCase()}**: ${f.description}\n   Evidence: ${f.evidence || 'Not specified'}\n`;
      });
    }
    md += `\n`;
    
    md += `**Root-Cause Classifications:**\n`;
    const classifications = run1.failures.reduce((acc, f) => {
      acc[f.classification] = (acc[f.classification] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    Object.entries(classifications).forEach(([cat, count]) => {
      md += `- ${cat}: ${count}\n`;
    });
    md += `\n`;
    
    if (run2.output) {
      md += `## 6. Run 2\n`;
      md += `**Modified Prompt:** ${run2.prompt}\n\n`;
      md += `**Context Version:** ${run2.contextVersion}\n\n`;
      md += `**Output Summary:**\n`;
      md += `- Recommendation: Option ${run2.output.recommendation}\n`;
      md += `- Option A Landed Cost: ${run2.output.landedCostA.totalLandedCost.toLocaleString()} KES/unit\n`;
      md += `- Option B Landed Cost: ${run2.output.landedCostB.totalLandedCost.toLocaleString()} KES/unit\n`;
      md += `- Reasoning: ${run2.output.reasoning}\n\n`;
      md += `**Observations:**\n${run2.observations || 'Not recorded'}\n\n`;
      md += `**Improvements Achieved:**\n${run2.improvements || 'Not recorded'}\n\n`;
    }
    
    md += `## 7. Comparison (Run 1 vs Run 2)\n${comparison || 'Not recorded'}\n\n`;
    
    md += `## 8. Remaining Limitations\n${remainingLimitations || 'Not recorded'}\n\n`;
    
    md += `## 9. Personal Learning Reflection\n${personalReflection || 'Not recorded'}\n\n`;

    md += `## 10. Execution Audit Trail\n`;
    if (!selectedExperiment || selectedExperiment.runs.length === 0) {
      md += `No saved experiment runs with audit records.\n\n`;
    } else {
      selectedExperiment.runs.forEach((run) => {
        md += `### Run ${run.runNumber} — ${run.audit?.executionMode === 'demo' ? 'Simulated demo' : run.audit?.executionMode === 'live' ? 'Live execution' : 'Audit unavailable'}\n`;
        if (!run.audit) {
          md += `No structured audit record is available for this run.\n\n`;
          return;
        }
        md += `**Inspected sources:** ${run.audit.inspectedSources.map((source) => `${source.name} (${source.location})`).join('; ') || 'None recorded'}\n\n`;
        md += `**Lever settings:**\n`;
        md += `- Instructions (${run.audit.levers.instructions.version}): ${run.audit.levers.instructions.prompt || 'Empty'}\n`;
        md += `- Context selected: ${run.audit.levers.context.selected.join(', ') || 'none'}\n`;
        md += `- Context consulted: ${run.audit.levers.context.consulted.join(', ') || 'none'}\n`;
        md += `- Workspace: ${run.audit.levers.workspace.environment}; permissions: ${run.audit.levers.workspace.permissions.join(', ') || 'none'}; tools available: ${run.audit.levers.workspace.availableTools.join(', ') || 'none'}; tools invoked: ${run.audit.levers.workspace.invokedTools.join(', ') || 'none'}; apps: ${run.audit.levers.workspace.connectedApps.join(', ') || 'none'}\n\n`;
        if (run.audit.blockers.length > 0) md += `**Blockers:** ${run.audit.blockers.join('; ')}\n\n`;
        md += `**Selected context:** ${run.audit.selectedContext.join(', ') || 'None'}\n\n`;
        md += `**Tool calls:**\n`;
        run.audit.toolCalls.forEach((call) => {
          md += `- ${call.tool} [${call.status}, ${call.attempts} attempt(s)]: ${call.result}\n`;
        });
        md += `\n**Workspace changes:**\n`;
        if (run.audit.changes.length === 0) md += `- None recorded\n`;
        run.audit.changes.forEach((change) => {
          md += `- ${change.operation}: ${change.target} (${change.before} → ${change.after})\n`;
        });
        md += `\n**Decision:** ${run.audit.decisions.map((decision) => `${decision.summary}. Method: ${decision.method}`).join('; ') || 'No decision recorded'}\n\n`;
        md += `**Stop:** ${run.audit.stop.reason} Goal met: ${run.audit.stop.goalMet ? 'yes' : 'no'}. Autonomous: ${run.audit.stop.autonomous ? 'yes' : 'no'}. Unfinished: ${run.audit.stop.unfinished.join('; ') || 'none'}\n\n`;
        md += `**Created:** ${run.audit.created.map((item) => `${item.name} (${item.location}; ${item.persisted ? 'saved' : 'not persisted'})`).join('; ') || 'None'}\n\n`;
        md += `**Uncertainties:**\n`;
        if (run.audit.uncertainties.length === 0) md += `- None recorded\n`;
        run.audit.uncertainties.forEach((item) => {
          md += `- ${item.question} Impact: ${item.impact}${item.recordRef ? ` Record: ${item.recordRef}` : ''} Owner: ${item.responsibleOwner ?? 'unknown / not recorded'}\n`;
        });
        md += `\n`;
      });
    }
    
    md += `---\n*Report generated by MashiImports AI Agentic Procurement Intelligence Workspace*`;
    
    return md;
  };

  const readinessChecklist = [
    { id: 'objectives', label: 'Project objectives documented', check: !!defenceData.projectObjectives },
    { id: 'sources', label: 'Sources used listed', check: !!defenceData.sourcesUsed },
    { id: 'excluded', label: 'Sources excluded listed', check: !!defenceData.sourcesExcluded },
    { id: 'prompt1', label: 'Initial prompt recorded', check: !!defenceData.initialPrompt },
    { id: 'run1obs', label: 'Run 1 observations recorded', check: !!defenceData.run1.observations },
    { id: 'failures', label: 'Failures identified and classified', check: defenceData.run1.failures.length > 0 },
    { id: 'run2', label: 'Run 2 executed and recorded', check: !!defenceData.run2.output },
    { id: 'comparison', label: 'Comparison documented', check: !!defenceData.comparison },
    { id: 'limitations', label: 'Remaining limitations acknowledged', check: !!defenceData.remainingLimitations },
    { id: 'reflection', label: 'Personal reflection written', check: !!defenceData.personalReflection },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Evidence & Defence</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Build your structured capstone record: objectives, runs, failures, fixes, comparison, and reflection.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedExperiment && completedRuns.length > 0 && (
            <Button variant="outline" onClick={populateFromExperiment} className="gap-2">
              <Upload className="h-4 w-4" />
              Populate from Experiment
            </Button>
          )}
          <Button variant="outline" onClick={exportJSON} className="gap-2">
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
          <Button onClick={exportReport} className="gap-2">
            <FileText className="h-4 w-4" />
            Export Markdown
          </Button>
        </div>
      </div>

      {/* Readiness Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Defence Readiness Checklist
          </CardTitle>
          <CardDescription>
            {readinessChecklist.filter(c => c.check).length}/{readinessChecklist.length} items complete
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {readinessChecklist.map((item) => (
              <label key={item.id} className={cn(
                'flex items-center gap-2 p-3 rounded-lg border transition-all',
                item.check
                  ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
                  : 'border-gray-200 dark:border-navy-700 bg-gray-50 dark:bg-navy-800/50'
              )}>
                <Checkbox checked={item.check} disabled />
                <span className={cn(
                  'text-sm',
                  item.check ? 'text-green-800 dark:text-green-200' : 'text-gray-600 dark:text-gray-400'
                )}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="builder" className="gap-2">
            <Edit className="h-4 w-4" />
            Builder
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </TabsTrigger>
          <TabsTrigger value="export" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </TabsTrigger>
        </TabsList>

        {/* BUILDER TAB */}
        <TabsContent value="builder" className="space-y-6">
          <ScrollArea className="h-[700px]">
            <div className="space-y-6 pb-8">
              {/* Section 1: Objectives */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    1. Project Objectives
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={defenceData.projectObjectives}
                    onChange={(e) => updateField('projectObjectives', e.target.value)}
                    placeholder="Describe the project goals, scope, and success criteria..."
                    rows={4}
                  />
                </CardContent>
              </Card>

              {/* Section 2: Sources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      2. Sources Used
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={defenceData.sourcesUsed}
                      onChange={(e) => updateField('sourcesUsed', e.target.value)}
                      placeholder="List all sources, documents, data, and references used..."
                      rows={6}
                    />
                   </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <XCircle className="h-5 w-5" />
                      3. Sources Excluded
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={defenceData.sourcesExcluded}
                      onChange={(e) => updateField('sourcesExcluded', e.target.value)}
                      placeholder="List sources deliberately excluded and why..."
                      rows={6}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Section 4: Initial Prompt */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    4. Initial Prompt (Run 1)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={defenceData.initialPrompt}
                    onChange={(e) => updateField('initialPrompt', e.target.value)}
                    placeholder="Paste the exact prompt used for Run 1..."
                    rows={5}
                    className="font-mono text-sm"
                  />
                </CardContent>
              </Card>

              {/* Section 5: Run 1 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    5. Run 1 - Execution & Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-1">Run 1 Prompt</Label>
                      <Textarea
                        value={defenceData.run1.prompt}
                        onChange={(e) => updateNestedField('run1', 'prompt', e.target.value)}
                        placeholder="Prompt used for Run 1..."
                        rows={4}
                        className="font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-1">Context Version</Label>
                      <Input
                        value={defenceData.run1.contextVersion}
                        onChange={(e) => updateNestedField('run1', 'contextVersion', e.target.value)}
                        placeholder="e.g., v4-1701234567890"
                      />
                    </div>
                  </div>

                  {defenceData.run1.output ? <RunOutputSummary output={defenceData.run1.output} /> : null}

                  <div className="border-t pt-6">
                    <Label className="block text-sm font-medium mb-2">Observations</Label>
                    <Textarea
                      value={defenceData.run1.observations}
                      onChange={(e) => updateNestedField('run1', 'observations', e.target.value)}
                      placeholder="What did you observe? What worked? What didn't? Any surprises?"
                      rows={4}
                    />
                  </div>

                  <div className="border-t pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <Label className="font-medium">Identified Failures</Label>
                      <Button variant="outline" size="sm" onClick={addFailure} className="gap-1">
                        <ChevronRight className="h-3 w-3" />
                        Add Failure
                      </Button>
                    </div>
                    {defenceData.run1.failures.length === 0 ? (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">No failures recorded yet. Click &quot;Add Failure&quot; to document issues.</p>
                    ) : (
                      <div className="space-y-4">
                        {defenceData.run1.failures.map((failure, idx) => (
                          <Card key={idx} className="border-red-200 dark:border-red-800">
                            <CardHeader className="pb-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">Failure #{idx + 1}</span>
                                <Button variant="ghost" size="icon" onClick={() => removeFailure(idx)}>
                                  <XCircle className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-3 pt-0">
                              <div>
                                <Label className="block text-sm font-medium mb-1">Description</Label>
                                <Textarea
                                  value={failure.description}
                                  onChange={(e) => updateFailure(idx, 'description', e.target.value)}
                                  placeholder="What went wrong? Be specific."
                                  rows={2}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label className="block text-sm font-medium mb-1">Root Cause Classification</Label>
                                  <select
                                    value={failure.classification}
                                    onChange={(e) => updateFailure(idx, 'classification', e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="context">Context (missing/wrong info)</option>
                                    <option value="workspace">Workspace (tool error)</option>
                                    <option value="instructions">Instructions (ambiguous prompt)</option>
                                    <option value="brain">Brain (reasoning error)</option>
                                  </select>
                                </div>
                                <div>
                                  <Label className="block text-sm font-medium mb-1">Evidence (trajectory step)</Label>
                                  <Input
                                    value={failure.evidence}
                                    onChange={(e) => updateFailure(idx, 'evidence', e.target.value)}
                                    placeholder="e.g., Step 3: Tool call calculate_landed_cost used wrong freight"
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Section 6: Run 2 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5" />
                    6. Run 2 - Improved Execution
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium mb-1">Run 2 Prompt (Modified)</Label>
                      <Textarea
                        value={defenceData.run2.prompt}
                        onChange={(e) => updateNestedField('run2', 'prompt', e.target.value)}
                        placeholder="What did you change in the prompt/context?"
                        rows={4}
                        className="font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium mb-1">Context Version</Label>
                      <Input
                        value={defenceData.run2.contextVersion}
                        onChange={(e) => updateNestedField('run2', 'contextVersion', e.target.value)}
                        placeholder="e.g., v5-1701234567890"
                      />
                    </div>
                  </div>

                  {defenceData.run2.output && (
                    <div className="border-t pt-6">
                      <h4 className="font-medium mb-3">Run 2 Output Summary</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                          <p className="text-sm font-medium">Recommendation</p>
                          <p className="text-2xl font-bold text-green-600 dark:text-green-400">Option {defenceData.run2.output.recommendation}</p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                          <p className="text-sm font-medium">Landed Costs (KES/unit)</p>
                          <p className="text-lg font-mono">A: {defenceData.run2.output.landedCostA.totalLandedCost.toLocaleString()}</p>
                          <p className="text-lg font-mono">B: {defenceData.run2.output.landedCostB.totalLandedCost.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/30 rounded-lg text-sm">
                        <strong>Reasoning:</strong> {defenceData.run2.output.reasoning}
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-6">
                    <Label className="block text-sm font-medium mb-2">Observations</Label>
                    <Textarea
                      value={defenceData.run2.observations}
                      onChange={(e) => updateNestedField('run2', 'observations', e.target.value)}
                      placeholder="What changed? What improved? Any new issues?"
                      rows={4}
                    />
                  </div>

                  <div className="border-t pt-6">
                    <Label className="block text-sm font-medium mb-2">Improvements Achieved</Label>
                    <Textarea
                      value={defenceData.run2.improvements}
                      onChange={(e) => updateNestedField('run2', 'improvements', e.target.value)}
                      placeholder="Specific improvements from Run 1 to Run 2..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Section 7: Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowRight className="h-5 w-5" />
                    7. Run 1 vs Run 2 Comparison
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={defenceData.comparison}
                    onChange={(e) => updateField('comparison', e.target.value)}
                    placeholder="Detailed comparison: prompt changes, context changes, output differences, score changes, recommendation changes, remaining gaps..."
                    rows={6}
                  />
                </CardContent>
              </Card>

              {/* Section 8: Limitations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    8. Remaining Limitations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={defenceData.remainingLimitations}
                    onChange={(e) => updateField('remainingLimitations', e.target.value)}
                    placeholder="What problems remain unsolved? What would you do with more time? What assumptions need verification?"
                    rows={4}
                  />
                </CardContent>
              </Card>

              {/* Section 9: Reflection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    9. Personal Learning Reflection
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={defenceData.personalReflection}
                    onChange={(e) => updateField('personalReflection', e.target.value)}
                    placeholder="What did you learn about directing AI agents? What surprised you? What would you do differently next time? How has your mental model of agentic work changed?"
                    rows={6}
                  />
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </TabsContent>

        {/* PREVIEW TAB */}
        <TabsContent value="preview" className="space-y-6">
          <ScrollArea className="h-[700px]">
            <div className="prose prose-gray dark:prose-invert max-w-3xl mx-auto p-8 bg-white dark:bg-navy-950 rounded-lg shadow">
              <h1>MashiImports AI - Evidence & Defence Report</h1>
              <p><strong>Generated:</strong> When exported</p>
              <p><strong>Experiment:</strong> {selectedExperiment?.name || 'N/A'}</p>
              
              <h2>1. Project Objectives</h2>
              <p>{defenceData.projectObjectives || '<em>Not specified</em>'}</p>
              
              <h2>2. Sources Used</h2>
              <p>{defenceData.sourcesUsed || '<em>Not specified</em>'}</p>
              
              <h2>3. Sources Deliberately Excluded</h2>
              <p>{defenceData.sourcesExcluded || '<em>Not specified</em>'}</p>
              
              <h2>4. Initial Prompt (Run 1)</h2>
              <pre>{defenceData.initialPrompt || '<em>Not specified</em>'}</pre>
              
              <h2>5. Run 1</h2>
              <p><strong>Prompt:</strong> {defenceData.run1.prompt || '<em>Not specified</em>'}</p>
              <p><strong>Context Version:</strong> {defenceData.run1.contextVersion || '<em>Not specified</em>'}</p>
              
              {defenceData.run1.output && (
                <>
                  <h3>Output Summary</h3>
                  <ul>
                    <li>Recommendation: Option {defenceData.run1.output.recommendation}</li>
                    <li>Option A Landed Cost: {defenceData.run1.output.landedCostA.totalLandedCost.toLocaleString()} KES/unit</li>
                    <li>Option B Landed Cost: {defenceData.run1.output.landedCostB.totalLandedCost.toLocaleString()} KES/unit</li>
                    <li>Compliance Risk A: {defenceData.run1.output.complianceA.riskLevel}</li>
                    <li>Compliance Risk B: {defenceData.run1.output.complianceB.riskLevel}</li>
                  </ul>
                  <p><strong>Reasoning:</strong> {defenceData.run1.output.reasoning}</p>
                </>
              )}
              
              <h3>Observations</h3>
              <p>{defenceData.run1.observations || '<em>Not recorded</em>'}</p>
              
              <h3>Identified Failures</h3>
              {defenceData.run1.failures.length === 0 ? (
                <p><em>None recorded</em></p>
              ) : (
                <ol>
                  {defenceData.run1.failures.map((f, i) => (
                    <li key={i}>
                      <strong>{f.classification.toUpperCase()}:</strong> {f.description}
                      <br /><em>Evidence: {f.evidence || 'Not specified'}</em>
                    </li>
                  ))}
                </ol>
              )}
              
              {defenceData.run2.output && (
                <>
                  <h2>6. Run 2</h2>
                  <p><strong>Modified Prompt:</strong> {defenceData.run2.prompt}</p>
                  <p><strong>Context Version:</strong> {defenceData.run2.contextVersion}</p>
                  <h3>Output Summary</h3>
                  <ul>
                    <li>Recommendation: Option {defenceData.run2.output.recommendation}</li>
                    <li>Option A Landed Cost: {defenceData.run2.output.landedCostA.totalLandedCost.toLocaleString()} KES/unit</li>
                    <li>Option B Landed Cost: {defenceData.run2.output.landedCostB.totalLandedCost.toLocaleString()} KES/unit</li>
                  </ul>
                  <p><strong>Reasoning:</strong> {defenceData.run2.output.reasoning}</p>
                  <h3>Observations</h3>
                  <p>{defenceData.run2.observations || '<em>Not recorded</em>'}</p>
                  <h3>Improvements Achieved</h3>
                  <p>{defenceData.run2.improvements || '<em>Not recorded</em>'}</p>
                </>
              )}
              
              <h2>7. Comparison</h2>
              <p>{defenceData.comparison || '<em>Not recorded</em>'}</p>
              
              <h2>8. Remaining Limitations</h2>
              <p>{defenceData.remainingLimitations || '<em>Not recorded</em>'}</p>
              
              <h2>9. Personal Learning Reflection</h2>
              <p>{defenceData.personalReflection || '<em>Not recorded</em>'}</p>
            </div>
          </ScrollArea>
        </TabsContent>

        {/* EXPORT TAB */}
        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
              <CardDescription>Download your defence record in various formats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button onClick={exportReport} className="h-24 flex flex-col items-center justify-center gap-3">
                  <FileText className="h-10 w-10" />
                  <span className="font-medium">Export Markdown</span>
                  <span className="text-sm text-gray-500">Human-readable report</span>
                </Button>
                <Button onClick={exportJSON} variant="outline" className="h-24 flex flex-col items-center justify-center gap-3">
                  <Download className="h-10 w-10" />
                  <span className="font-medium">Export JSON</span>
                  <span className="text-sm text-gray-500">Machine-readable data</span>
                </Button>
              </div>
              <Separator />
              <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                <h4 className="font-medium mb-2">Export Contents</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• Project objectives and scope</li>
                  <li>• Sources used and deliberately excluded</li>
                  <li>• Initial prompt and Run 1 details</li>
                  <li>• Run 1 observations, failures, root causes</li>
                  <li>• Run 2 prompt, context, output, improvements</li>
                  <li>• Side-by-side comparison</li>
                  <li>• Remaining limitations</li>
                  <li>• Personal learning reflection</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Regulatory Safeguard Notice</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                <p className="text-amber-800 dark:text-amber-200 text-sm">
                  <strong>Important:</strong> The KRA fee structure used in this project (Import Duty 25%, VAT 16%, IDF 2.25%, RDL 1.5%) 
                  are <strong>historical project assumptions from 2024</strong>, not verified current Kenyan law. 
                  Before any real import operation, you must:
                </p>
                <ul className="text-amber-800 dark:text-amber-200 text-sm mt-2 space-y-1 list-disc list-inside">
                  <li>Verify current rates with KRA officially</li>
                  <li>Confirm HS code classification with customs</li>
                  <li>Check PVoC requirements for your specific product and origin</li>
                  <li>Obtain current freight and insurance quotes</li>
                </ul>
                <p className="text-amber-800 dark:text-amber-200 text-sm mt-2">
                  This application flags all rates with their source and effective date. Never present unverified 
                  classifications, duty rates, or compliance decisions as legally confirmed.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface DefenceData {
  projectObjectives: string;
  sourcesUsed: string;
  sourcesExcluded: string;
  initialPrompt: string;
  run1: {
    prompt: string;
    contextVersion: string;
    output: ComparisonResult | null;
    observations: string;
    failures: { description: string; classification: 'context' | 'workspace' | 'instructions' | 'brain'; evidence: string }[];
    rootCauses: string[];
  };
  run2: {
    prompt: string;
    contextVersion: string;
    output: ComparisonResult | null;
    observations: string;
    improvements: string;
  };
  comparison: string;
  remainingLimitations: string;
  personalReflection: string;
}
