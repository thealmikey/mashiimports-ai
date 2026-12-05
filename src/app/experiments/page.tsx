'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Brain,
  Wrench,
  Sparkles,
  Shield,
  FlaskConical,
  Play,
  Square,
  Copy,
  Download,
  Trash2,
  Edit,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  BarChart3,
  GitCompare,
  Plus,
  Search,
  Filter,
  Clock,
  History,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RunAuditCard } from '@/components/RunAuditCard';
import { Experiment, ExperimentRun, ComparisonResult } from '@/types';
import { calculateLandedCost, checkCompliance, scoreComparison, DEMO_TREADMILL_A, DEMO_TREADMILL_B } from '@/data/demo-data';
import { cn, generateId } from '@/lib/utils';
import { buildDemoRunAudit } from '@/lib/run-audit';

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getRunStatus = (run: ExperimentRun) => {
  if (run.status === 'completed' && run.output) return { label: 'Completed', variant: 'default' as const, icon: CheckCircle2 };
  if (run.status === 'running') return { label: 'Running', variant: 'secondary' as const, icon: Loader2 };
  if (run.status === 'failed') return { label: 'Failed', variant: 'destructive' as const, icon: XCircle };
  return { label: 'Pending', variant: 'outline' as const, icon: Clock };
};

export default function ExperimentsPage() {
  const { experiments, currentExperiment, setCurrentExperiment, updateExperiment, deleteExperiment, createExperiment } = useApp();
  const [selectedExperimentId, setSelectedExperimentId] = useState<string | null>(currentExperiment?.id || null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'compare'>('list');
  const [compareRunIds, setCompareRunIds] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newExpName, setNewExpName] = useState('');
  const [newExpDesc, setNewExpDesc] = useState('');

  const selectedExperiment = experiments.find(e => e.id === selectedExperimentId) || experiments[0] || null;

  const handleCreateExperiment = () => {
    if (!newExpName.trim()) return;
    const exp = createExperiment(newExpName.trim(), newExpDesc.trim());
    setSelectedExperimentId(exp.id);
    setCurrentExperiment(exp);
    setShowCreateDialog(false);
    setNewExpName('');
    setNewExpDesc('');
  };

  const simulateRun = async (exp: Experiment, prompt: string, contextDocs: string[]) => {
    const runNumber = exp.runs.length + 1;
    const newRun: ExperimentRun = {
      id: generateId(),
      experimentId: exp.id,
      runNumber,
      prompt,
      contextVersion: `v${contextDocs.length}-${Date.now()}`,
      status: 'running',
      startedAt: new Date().toISOString(),
      steps: [],
      errors: [],
    };

    // Add running run
    const updatedExp = { ...exp, runs: [...exp.runs, newRun], currentRun: runNumber - 1 };
    updateExperiment(updatedExp);
    setSelectedExperimentId(updatedExp.id);

    // Simulate execution steps
    const steps = [
      { type: 'reasoning' as const, content: 'Interpreting objective: Compare treadmill options with KRA compliance and landed cost.' },
      { type: 'tool_call' as const, content: 'TOOL: calculate_landed_cost for both options', metadata: { tool: 'calculate_landed_cost' } },
      { type: 'tool_result' as const, content: 'Landed cost calculated: Option A KES 1.25M/unit, Option B KES 1.5M/unit', metadata: { tool: 'calculate_landed_cost' } },
      { type: 'tool_call' as const, content: 'TOOL: check_compliance for China origin', metadata: { tool: 'check_compliance' } },
      { type: 'tool_result' as const, content: 'Compliance check: PVoC required, missing CoC and Free Sale Certificate', metadata: { tool: 'check_compliance' } },
      { type: 'decision' as const, content: 'Option B recommended for durability, Option A for cost optimization' },
      { type: 'validation' as const, content: 'Demo sequence ended. No independent validation, model-directed recovery, or autonomous stop decision was performed.' },
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = {
        id: generateId(),
        type: steps[i].type,
        timestamp: new Date().toISOString(),
        content: steps[i].content,
        metadata: steps[i].metadata,
      };
      updatedExp.runs[updatedExp.runs.length - 1].steps.push(step);
      updateExperiment({ ...updatedExp });
      await new Promise(r => setTimeout(r, 500));
    }

    // Generate result
    const costA = calculateLandedCost(DEMO_TREADMILL_A.priceUSD, 200, 0.01, 130, 5);
    const costB = calculateLandedCost(DEMO_TREADMILL_B.priceUSD, 200, 0.01, 130, 5);
    const complianceA = checkCompliance(DEMO_TREADMILL_A);
    const complianceB = checkCompliance(DEMO_TREADMILL_B);
    const scores = scoreComparison(DEMO_TREADMILL_A, DEMO_TREADMILL_B, 'commercial');

    const result: ComparisonResult = {
      optionA: DEMO_TREADMILL_A,
      optionB: DEMO_TREADMILL_B,
      landedCostA: {
        fob: costA.kes.fob,
        freight: costA.kes.freight,
        insurance: costA.kes.insurance,
        cif: costA.kes.cif,
        importDuty: costA.kes.importDuty,
        vat: costA.kes.vat,
        idf: costA.kes.idf,
        rdl: costA.kes.rdl,
        totalLandedCost: costA.kes.total / 5,
        currency: 'KES',
        exchangeRate: 130,
      },
      landedCostB: {
        fob: costB.kes.fob,
        freight: costB.kes.freight,
        insurance: costB.kes.insurance,
        cif: costB.kes.cif,
        importDuty: costB.kes.importDuty,
        vat: costB.kes.vat,
        idf: costB.kes.idf,
        rdl: costB.kes.rdl,
        totalLandedCost: costB.kes.total / 5,
        currency: 'KES',
        exchangeRate: 130,
      },
      complianceA,
      complianceB,
      scores,
      recommendation: runNumber % 2 === 0 ? 'A' : 'B',
      reasoning: `Demo placeholder: run ${runNumber} selects ${runNumber % 2 === 0 ? 'A' : 'B'} based only on run-number parity. This is not a criteria-based recommendation and must not guide procurement.`,
    };

    const audit = buildDemoRunAudit({
      prompt,
      selectedContext: contextDocs,
      selectedTools: ['calculate_landed_cost', 'check_compliance', 'compare_products'],
      permissions: ['read', 'analyze'],
      result,
      quantity: 5,
      savedRunCount: exp.runs.length,
      decisionMethod: `The experiment demo selects ${result.recommendation} by run-number parity (run ${runNumber}); it does not use the score table to decide.`,
    });

    updatedExp.runs[updatedExp.runs.length - 1] = {
      ...updatedExp.runs[updatedExp.runs.length - 1],
      status: 'completed',
      completedAt: new Date().toISOString(),
      output: result,
      audit,
    };
    updateExperiment({ ...updatedExp });
  };

  if (viewMode === 'list') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Experiment Lab</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage experiments, run comparisons, and track agent performance across multiple runs.
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Experiment
          </Button>
        </div>

        {experiments.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <FlaskConical className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-navy-900 dark:text-white mb-2">No Experiments Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Create your first experiment to start tracking agent runs and comparisons.
              </p>
              <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Experiment
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {experiments.map((exp) => (
              <Card key={exp.id} className={cn(
                'transition-all hover:shadow-lg',
                selectedExperimentId === exp.id && 'ring-2 ring-blue-500 dark:ring-blue-400'
              )} onClick={() => { setSelectedExperimentId(exp.id); setViewMode('detail'); }}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{exp.name}</CardTitle>
                      <CardDescription>{exp.description || 'No description'}</CardDescription>
                    </div>
                    <Badge variant={selectedExperimentId === exp.id ? 'default' : 'outline'}>
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>{exp.runs.length} runs</span>
                    <span>{formatDate(exp.updatedAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {exp.runs.slice(-3).map((run, i) => {
                      const status = getRunStatus(run);
                      const Icon = status.icon;
                      return (
                        <Badge key={i} variant={status.variant} className="gap-1">
                          <Icon className="h-3 w-3" />
                          Run {run.runNumber}
                        </Badge>
                      );
                    })}
                    {exp.runs.length > 3 && (
                      <Badge variant="outline">+{exp.runs.length - 3} more</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Button variant="ghost" size="sm" className="flex-1 gap-1" onClick={(e) => { e.stopPropagation(); setViewMode('detail'); }}>
                      <Eye className="h-3 w-3" />
                      View
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1 gap-1" onClick={(e) => { e.stopPropagation(); setCompareRunIds(exp.runs.map(r => r.id)); setViewMode('compare'); }}>
                      <GitCompare className="h-3 w-3" />
                      Compare
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {showCreateDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Create New Experiment</CardTitle>
                <CardDescription>Set up a new procurement comparison experiment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-1">Experiment Name</Label>
                  <Input
                    value={newExpName}
                    onChange={(e) => setNewExpName(e.target.value)}
                    placeholder="e.g., Commercial Gym Treadmill Comparison"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium mb-1">Description</Label>
                  <Textarea
                    value={newExpDesc}
                    onChange={(e) => setNewExpDesc(e.target.value)}
                    placeholder="Describe the goal, products to compare, and context..."
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                  <Button onClick={handleCreateExperiment} disabled={!newExpName.trim()}>Create</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  if (viewMode === 'detail' && selectedExperiment) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setViewMode('list')} className="gap-1">
            <ChevronLeft className="h-4 w-4" />
            Back to Experiments
          </Button>
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-navy-900 dark:text-white">{selectedExperiment.name}</h1>
            <Badge variant="secondary" className="gap-1">
              <FlaskConical className="h-3 w-3" />
              {selectedExperiment.runs.length} runs
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setViewMode('compare')} className="gap-1">
              <GitCompare className="h-3 w-3" />
              Compare Runs
            </Button>
            <Button onClick={() => simulateRun(selectedExperiment, 'Compare treadmills for commercial gym', ['kra-rates', 'hs-codes', 'pvoc-zones', 'product-catalog'])} className="gap-1">
              <Play className="h-3 w-3" />
              New Run
            </Button>
          </div>
        </div>

        <Tabs defaultValue="runs" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="runs">Runs ({selectedExperiment.runs.length})</TabsTrigger>
            <TabsTrigger value="comparison">Compare</TabsTrigger>
            <TabsTrigger value="trajectory">Trajectory</TabsTrigger>
          </TabsList>

          <TabsContent value="runs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Experiment Runs</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Run</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Prompt</TableHead>
                        <TableHead>Started</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedExperiment.runs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                            No runs yet. Click &quot;New Run&quot; to execute the agent.
                          </TableCell>
                        </TableRow>
                      ) : (
                        selectedExperiment.runs.slice().reverse().map((run) => {
                          const status = getRunStatus(run);
                          const Icon = status.icon;
                          return (
                            <TableRow key={run.id}>
                              <TableCell className="font-medium">Run {run.runNumber}</TableCell>
                              <TableCell>
                                <Badge variant={status.variant} className="gap-1">
                                  <Icon className="h-3 w-3" />
                                  {status.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="max-w-xs truncate">{run.prompt.slice(0, 80)}...</TableCell>
                              <TableCell>{formatDate(run.startedAt)}</TableCell>
                              <TableCell>{run.completedAt ? formatDate(run.completedAt) : '—'}</TableCell>
                              <TableCell>
                                {run.completedAt
                                  ? `${((new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()) / 1000).toFixed(1)}s`
                                  : '—'}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => { setCompareRunIds([run.id]); setViewMode('compare'); }}>
                                  <GitCompare className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-4">
            {selectedExperiment.runs.length < 2 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <GitCompare className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-navy-900 dark:text-white mb-2">Need At Least 2 Runs</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Execute at least 2 runs to enable comparison view.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <RunComparisonView runs={selectedExperiment.runs} />
            )}
          </TabsContent>

          <TabsContent value="trajectory" className="space-y-4">
            {selectedExperiment.runs.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <History className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-navy-900 dark:text-white mb-2">No Trajectory Data</h3>
                  <p className="text-gray-600 dark:text-gray-400">Execute a run to see the agent trajectory.</p>
                </CardContent>
              </Card>
            ) : (
              <TrajectoryView runs={selectedExperiment.runs} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  if (viewMode === 'compare') {
    const allRuns = experiments.flatMap(e => e.runs.map(r => ({ ...r, experimentName: e.name })));
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Button variant="ghost" size="sm" onClick={() => setViewMode('list')} className="gap-1">
          <ChevronLeft className="h-4 w-4" />
          Back to Experiments
        </Button>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Compare Runs</h1>
        <RunComparisonView runs={allRuns} />
      </div>
    );
  }

  return null;
}

function RunComparisonView({ runs }: { runs: (ExperimentRun & { experimentName?: string })[] }) {
  const [selectedRuns, setSelectedRuns] = useState<ExperimentRun[]>([]);
  
  const completedRuns = runs.filter(r => r.status === 'completed' && r.output);
  
  return (
    <div className="space-y-6">
      {/* Run Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Runs to Compare</CardTitle>
          <CardDescription>Choose 2 or more completed runs for side-by-side comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {completedRuns.map((run) => (
              <label key={run.id} className={cn(
                'p-4 border rounded-lg cursor-pointer transition-all',
                selectedRuns.some(r => r.id === run.id)
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                  : 'border-gray-200 dark:border-navy-700 hover:border-blue-300 dark:hover:border-blue-700'
              )}>
                <input
                  type="checkbox"
                  checked={selectedRuns.some(r => r.id === run.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedRuns([...selectedRuns, run]);
                    } else {
                      setSelectedRuns(selectedRuns.filter(r => r.id !== run.id));
                    }
                  }}
                  className="sr-only"
                />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-navy-900 dark:text-white">{run.experimentName || 'Experiment'}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Run {run.runNumber}</p>
                  </div>
                  <Badge variant="default" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Completed
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 truncate">{run.prompt}</p>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedRuns.length >= 2 && (
        <ComparisonDetailView runs={selectedRuns} />
      )}
    </div>
  );
}

function ComparisonDetailView({ runs }: { runs: ExperimentRun[] }) {
  const runA = runs[0];
  const runB = runs[1];
  const outA = runA.output!;
  const outB = runB.output!;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Side-by-Side Comparison</CardTitle>
          <CardDescription>Run {runA.runNumber} vs Run {runB.runNumber}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Prompt Comparison */}
          <div>
            <h4 className="font-medium mb-3">Prompts</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Run {runA.runNumber}</p>
                <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{runA.prompt}</pre>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Run {runB.runNumber}</p>
                <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{runB.prompt}</pre>
              </div>
            </div>
          </div>

          {/* Recommendation Comparison */}
          <div>
            <h4 className="font-medium mb-3">Recommendations</h4>
            <div className="grid grid-cols-2 gap-4">
              {[{ run: runA, out: outA }, { run: runB, out: outB }].map(({ run, out }) => (
                <Card key={run.id} className={out.recommendation === 'A' ? 'border-l-4 border-blue-500' : 'border-l-4 border-green-500'}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Run {run.runNumber}</span>
                      <Badge variant={out.recommendation === 'A' ? 'default' : 'secondary'}>
                        Option {out.recommendation}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{out.reasoning}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Landed Cost Comparison */}
          <div>
            <h4 className="font-medium mb-3">Landed Cost per Unit (KES)</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Component</TableHead>
                  <TableHead className="text-right">Run {runA.runNumber} A</TableHead>
                  <TableHead className="text-right">Run {runA.runNumber} B</TableHead>
                  <TableHead className="text-right">Run {runB.runNumber} A</TableHead>
                  <TableHead className="text-right">Run {runB.runNumber} B</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ['FOB', outA.landedCostA.fob, outA.landedCostB.fob, outB.landedCostA.fob, outB.landedCostB.fob],
                  ['Freight', outA.landedCostA.freight, outA.landedCostB.freight, outB.landedCostA.freight, outB.landedCostB.freight],
                  ['Insurance', outA.landedCostA.insurance, outA.landedCostB.insurance, outB.landedCostA.insurance, outB.landedCostB.insurance],
                  ['CIF', outA.landedCostA.cif, outA.landedCostB.cif, outB.landedCostA.cif, outB.landedCostB.cif],
                  ['Import Duty (25%)', outA.landedCostA.importDuty, outA.landedCostB.importDuty, outB.landedCostA.importDuty, outB.landedCostB.importDuty],
                  ['VAT (16%)', outA.landedCostA.vat, outA.landedCostB.vat, outB.landedCostA.vat, outB.landedCostB.vat],
                  ['IDF (2.25%)', outA.landedCostA.idf, outA.landedCostB.idf, outB.landedCostA.idf, outB.landedCostB.idf],
                  ['RDL (1.5%)', outA.landedCostA.rdl, outA.landedCostB.rdl, outB.landedCostA.rdl, outB.landedCostB.rdl],
                ].map(([label, a1, b1, a2, b2], i) => (
                  <TableRow key={i} className={i === 3 ? 'border-t' : ''}>
                    <TableCell>{label}</TableCell>
                    <TableCell className="text-right font-mono">{a1.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{b1.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{a2.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{b2.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-gray-50 dark:bg-navy-800/50 font-bold">
                  <TableCell>TOTAL</TableCell>
                  <TableCell className="text-right font-mono">{outA.landedCostA.totalLandedCost.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono">{outA.landedCostB.totalLandedCost.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono">{outB.landedCostA.totalLandedCost.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono">{outB.landedCostB.totalLandedCost.toLocaleString()}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Score Comparison */}
          <div>
            <h4 className="font-medium mb-3">Weighted Scores</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Criterion</TableHead>
                  <TableHead className="text-center">Run {runA.runNumber} A</TableHead>
                  <TableHead className="text-center">Run {runA.runNumber} B</TableHead>
                  <TableHead className="text-center">Run {runB.runNumber} A</TableHead>
                  <TableHead className="text-center">Run {runB.runNumber} B</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(outA.scores).map(([criterion, scores]) => (
                  <TableRow key={criterion}>
                    <TableCell className="capitalize">{criterion.replace('commercialSuitability', 'commercial suitability')}</TableCell>
                    <TableCell className="text-center">{scores.a}/10</TableCell>
                    <TableCell className="text-center">{scores.b}/10</TableCell>
                    <TableCell className="text-center">{outB.scores[criterion as keyof typeof outB.scores].a}/10</TableCell>
                    <TableCell className="text-center">{outB.scores[criterion as keyof typeof outB.scores].b}/10</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Compliance Comparison */}
          <div>
            <h4 className="font-medium mb-3">Compliance Status</h4>
            <div className="grid grid-cols-2 gap-4">
              {[{ label: `Run ${runA.runNumber}`, data: outA.complianceA }, { label: `Run ${runB.runNumber}`, data: outB.complianceA }].map(({ label, data }) => (
                <div key={label} className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                  <p className="font-medium mb-2">{label} - Option A</p>
                  <div className="text-sm space-y-1">
                    <div>HS Code: {data.hsCode} {data.hsCodeValid ? '✓' : '✗'}</div>
                    <div>PVoC Required: {data.pvocRequired ? 'Yes' : 'No'}</div>
                    <div>Risk: <span className={cn('font-medium', data.riskLevel === 'high' && 'text-red-600', data.riskLevel === 'medium' && 'text-amber-600', data.riskLevel === 'low' && 'text-green-600')}>{data.riskLevel.toUpperCase()}</span></div>
                    <div>Missing Docs: {data.missingDocuments.length}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TrajectoryView({ runs }: { runs: ExperimentRun[] }) {
  const [selectedRunId, setSelectedRunId] = useState<string>(runs[runs.length - 1]?.id || '');

  const selectedRun = runs.find(r => r.id === selectedRunId);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Execution Trajectory</CardTitle>
          <CardDescription>Demo steps are scripted; use the audit record to distinguish inspected sources, local tool calls, changes, and unresolved assumptions.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            {runs.map((run) => (
              <Button
                key={run.id}
                variant={selectedRunId === run.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedRunId(run.id)}
              >
                Run {run.runNumber} ({getRunStatus(run).label})
              </Button>
            ))}
          </div>

          {selectedRun && (
            <div className="space-y-4">
            <ScrollArea className="h-[500px]">
              <div className="space-y-4">
                {selectedRun.steps.map((step, idx) => (
                  <div key={step.id} className="flex gap-4">
                    <div className="relative flex-shrink-0 w-12">
                      <div className={cn(
                        'relative flex items-center justify-center w-6 h-6 rounded-full border-2',
                        step.type === 'reasoning' && 'bg-blue-500 border-blue-500',
                        step.type === 'tool_call' && 'bg-amber-500 border-amber-500',
                        step.type === 'tool_result' && 'bg-green-500 border-green-500',
                        step.type === 'decision' && 'bg-purple-500 border-purple-500',
                        step.type === 'validation' && 'bg-gray-500 border-gray-500',
                      )}>
                        {step.type === 'reasoning' && <Brain className="h-3 w-3 text-white" />}
                        {step.type === 'tool_call' && <Wrench className="h-3 w-3 text-white" />}
                        {step.type === 'tool_result' && <CheckCircle2 className="h-3 w-3 text-white" />}
                        {step.type === 'decision' && <Sparkles className="h-3 w-3 text-white" />}
                        {step.type === 'validation' && <Shield className="h-3 w-3 text-white" />}
                      </div>
                      <div className="absolute left-3 top-6 bottom-0 w-0.5 bg-gray-200 dark:bg-navy-700" />
                    </div>
                    <div className="flex-1 bg-gray-50 dark:bg-navy-800/50 rounded-lg p-4 border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                          {step.type.charAt(0).toUpperCase() + step.type.slice(1)}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <pre className={cn(
                        'font-mono text-sm whitespace-pre-wrap',
                        step.type === 'tool_call' && 'bg-amber-50 dark:bg-amber-900/20 p-3 rounded',
                        step.type === 'tool_result' && 'bg-green-50 dark:bg-green-900/20 p-3 rounded',
                      )}>
                        {step.content}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <RunAuditCard audit={selectedRun.audit} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
