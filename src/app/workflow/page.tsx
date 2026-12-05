'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Brain,
  Database,
  Wrench,
  RotateCcw,
  Shield,
  FileText,
  Search,
  Zap,
  MemoryStick,
  Cpu,
  Network,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Info,
  Eye,
  Code2,
  ClipboardList,
  BarChart3,
  Calculator,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const COMPONENT_DETAILS = {
  brain: {
    title: 'BRAIN – The Reasoning Engine',
    icon: Brain,
    color: 'blue',
    description: 'The LLM that interprets goals, plans multi-step workflows, reasons about tool usage, and makes decisions.',
    subComponents: [
      {
        name: 'Goal Interpretation',
        desc: 'Parses natural-language instructions into structured objectives with success criteria.',
        details: 'Extracts: task type, constraints, output format, success metrics. Handles ambiguity by asking clarifying questions or making reasonable assumptions.',
      },
      {
        name: 'Planning',
        desc: 'Decomposes objectives into ordered tool calls with dependencies and data flow.',
        details: 'Creates execution graph: context retrieval → tool execution → synthesis → validation. Identifies parallelizable steps.',
      },
      {
        name: 'Reasoning',
        desc: 'Evaluates tool results, detects anomalies, makes synthesis decisions.',
        details: 'Compares outputs against expectations. Flags inconsistencies. Weighs trade-offs (cost vs durability). Produces recommendation rationale.',
      },
      {
        name: 'Decision Making',
        desc: 'Chooses between options, escalates uncertainties, requests human input when needed.',
        details: 'Uses structured decision frameworks. Applies company preference weights. Documents reasoning for audit trail.',
      },
    ],
    inputs: ['User prompt', 'Context documents', 'Tool results', 'Company preferences'],
    outputs: ['Interpreted objective', 'Execution plan', 'Tool selection', 'Final recommendation'],
    failureModes: [
      'Ambiguous prompt → wrong objective',
      'Missing context → hallucinated facts',
      'Tool result misinterpretation',
      'Weighting errors in scoring',
    ],
  },
  memory: {
    title: 'MEMORY – The Context System',
    icon: Database,
    color: 'green',
    description: 'All information the agent can access: documents, preferences, historical data, and learned patterns.',
    subComponents: [
      {
        name: 'Context Documents',
        desc: 'Curated reference materials loaded per experiment: KRA rates, HS codes, PVoC zones, product catalogs.',
        details: 'Each document has metadata: source, effective date, version, reliability score. Agent retrieves relevant sections via semantic search.',
      },
      {
        name: 'Company Preferences',
        desc: 'Persistent configuration: scoring weights, risk thresholds, approved suppliers, default constraints.',
        details: 'Stored as structured config. Version-controlled. Changes trigger re-evaluation of past recommendations.',
      },
      {
        name: 'Historical Data',
        desc: 'Past experiment runs, import records, supplier performance, clearance times, compliance issues.',
        details: 'Used for benchmarking, anomaly detection, and few-shot examples. Automatically updated after each completed run.',
      },
      {
        name: 'Session Memory',
        desc: 'Transient state within a run: intermediate calculations, tool outputs, partial decisions.',
        details: 'Maintained in execution context. Passed between tools. Cleared at run completion but logged for trajectory.',
      },
    ],
    inputs: ['Document uploads', 'Preference config', 'Historical imports', 'Run results'],
    outputs: ['Retrieved context snippets', 'Preference values', 'Historical benchmarks', 'Session state'],
    failureModes: [
      'Stale rates (KRA changes)',
      'Missing critical documents',
      'Token limit truncation',
      'Conflicting sources',
      'Irrelevant context retrieval',
    ],
  },
  workspace: {
    title: 'WORKSPACE – The Tool Environment',
    icon: Wrench,
    color: 'amber',
    description: 'Executable tools that perform calculations, checks, comparisons, and document generation.',
    subComponents: [
      {
        name: 'Document Parser',
        desc: 'Extracts structured data from PDFs, invoices, certificates, packing lists.',
        details: 'Uses OCR + layout analysis. Outputs: line items, totals, HS codes, dates, parties. Validates against schemas.',
      },
      {
        name: 'Cost Calculator',
        desc: 'Computes landed cost: FOB + Freight + Insurance + Duty + VAT + IDF + RDL with currency conversion.',
        details: 'Configurable rate tables. Supports batch calculations. Audit trail of every formula. Cross-checks with manual calc.',
      },
      {
        name: 'Compliance Checker',
        desc: 'Validates HS code, checks PVoC/destination inspection requirements, lists required vs missing documents.',
        details: 'Rule engine with country-specific logic. Updates from KRA gazettes. Flags high-risk patterns.',
      },
      {
        name: 'Comparison Engine',
        desc: 'Side-by-side spec comparison with weighted scoring for durability, warranty, parts, cost, suitability.',
        details: 'Normalizes units. Applies usage-specific weights. Generates radar charts. Explains score drivers.',
      },
      {
        name: 'Report Generator',
        desc: 'Produces structured outputs: comparison tables, cost breakdowns, compliance summaries, recommendation letters.',
        details: 'Templates for PDF, Excel, JSON. Includes assumptions, sources, confidence levels. Version-stamped.',
      },
    ],
    inputs: ['Raw documents', 'Spec parameters', 'Rate tables', 'Scoring weights'],
    outputs: ['Parsed data', 'Calculated costs', 'Compliance reports', 'Comparison matrices', 'Final reports'],
    failureModes: [
      'PDF parsing errors',
      'Rate table outdated',
      'Formula bugs',
      'Missing tool for requirement',
      'Tool timeout/failure',
    ],
  },
  feedback: {
    title: 'FEEDBACK LOOP – Validation & Correction',
    icon: RotateCcw,
    color: 'purple',
    description: 'Continuous validation, error detection, diagnosis, correction, and re-execution cycle.',
    subComponents: [
      {
        name: 'Validation',
        desc: 'Cross-checks calculations, verifies sources, confirms compliance rules, checks output completeness.',
        details: 'Automated: formula recalculation, schema validation, rule verification. Manual: human review gates for consequential outputs.',
      },
      {
        name: 'Error Detection',
        desc: 'Identifies: calculation errors, missing data, rule violations, logical inconsistencies, hallucinations.',
        details: 'Classifies by severity: critical (blocks output), warning (flags for review), info (logs for improvement).',
      },
      {
        name: 'Diagnosis',
        desc: 'Root-cause classification: Context (missing/wrong info), Workspace (tool bug), Instructions (ambiguous), Brain (reasoning error).',
        details: 'Structured taxonomy. Links to specific trajectory steps. Suggests targeted fixes. Tracks recurrence patterns.',
      },
      {
        name: 'Correction & Re-execution',
        desc: 'Applies fixes: updates context, refines prompt, patches tool, adjusts weights. Re-runs from failure point or full re-execution.',
        details: 'Versioned context packages. Diff view of changes. Preserves original run for comparison. Incremental re-execution when possible.',
      },
    ],
    inputs: ['Tool outputs', 'Intermediate decisions', 'Final output', 'Human feedback'],
    outputs: ['Validation results', 'Error classifications', 'Fix recommendations', 'Corrected output'],
    failureModes: [
      'Validation gaps (missed errors)',
      'Misclassified root causes',
      'Infinite correction loops',
      'Fix introduces new errors',
      'Human review bottleneck',
    ],
  },
};

export default function WorkflowExplorerPage() {
  const [activeTab, setActiveTab] = useState<'brain' | 'memory' | 'workspace' | 'feedback'>('brain');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const tabs = [
    { id: 'brain', label: 'Brain', icon: Brain, color: 'text-blue-600 dark:text-blue-400' },
    { id: 'memory', label: 'Memory', icon: Database, color: 'text-green-600 dark:text-green-400' },
    { id: 'workspace', label: 'Workspace', icon: Wrench, color: 'text-amber-600 dark:text-amber-400' },
    { id: 'feedback', label: 'Feedback Loop', icon: RotateCcw, color: 'text-purple-600 dark:text-purple-400' },
  ];

  const ComponentIcon = ({ icon: Icon, color }: { icon: React.ComponentType<{ className?: string }>; color: string }) => (
    <div className="p-3 rounded-lg bg-gray-100 dark:bg-navy-800">
      <Icon className={`h-8 w-8 ${color}`} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Workflow Explorer</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Understand the four core components of the MashiImports agent: Brain, Memory, Workspace, and Feedback Loop.
        </p>
      </div>

      {/* Component Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tabs.map((tab) => {
          const detail = COMPONENT_DETAILS[tab.id as keyof typeof COMPONENT_DETAILS];
          return (
            <Tooltip key={tab.id}>
              <TooltipTrigger asChild>
                <Card className={cn(
                  'cursor-pointer transition-all hover:shadow-lg',
                  activeTab === tab.id && 'ring-2 ring-blue-500 dark:ring-blue-400'
                )} onClick={() => setActiveTab(tab.id as typeof activeTab)}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <ComponentIcon icon={tab.icon} color={tab.color} />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-navy-900 dark:text-white">{tab.label}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{detail.description}</p>
                        <div className="flex items-center gap-2 mt-3">
                          <Badge variant="outline" className="text-xs">{detail.subComponents.length} sub-components</Badge>
                          <Badge variant="outline" className="text-xs">{detail.inputs.length} inputs</Badge>
                          <Badge variant="outline" className="text-xs">{detail.outputs.length} outputs</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TooltipTrigger>
              <TooltipContent side="bottom">{detail.description}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {/* Detailed View */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
              <tab.icon className={`h-4 w-4 ${tab.color}`} />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => {
          const detail = COMPONENT_DETAILS[tab.id as keyof typeof COMPONENT_DETAILS];
          const Icon = detail.icon;
          const colorClasses = {
            blue: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800',
            green: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800',
            amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800',
            purple: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800',
          }[detail.color] ?? '';

          return (
            <TabsContent key={tab.id} value={tab.id} className="space-y-6">
              {/* Component Header */}
              <Card className={colorClasses}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-4 rounded-xl bg-white/50 dark:bg-navy-900/50">
                      <Icon className={`h-10 w-10 ${colorClasses.split(' ')[0]}`} />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-navy-900 dark:text-white">{detail.title}</h2>
                      <p className="text-gray-600 dark:text-gray-300 mt-2 text-lg">{detail.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sub-components */}
              <Card>
                <CardHeader>
                  <CardTitle>Sub-Components</CardTitle>
                  <CardDescription>Detailed breakdown of each internal component</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion className="w-full">
                    {detail.subComponents.map((sub, idx) => (
                      <AccordionItem key={sub.name} value={sub.name}>
                        <AccordionTrigger className="flex items-center gap-3">
                          <div className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm',
                            detail.color === 'blue' && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
                            detail.color === 'green' && 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
                            detail.color === 'amber' && 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
                            detail.color === 'purple' && 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
                          )}>
                            {idx + 1}
                          </div>
                          <span className="font-medium text-navy-900 dark:text-white">{sub.name}</span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-3 pt-2">
                          <p className="text-gray-600 dark:text-gray-300">{sub.desc}</p>
                          <div className="p-3 bg-gray-50 dark:bg-navy-800/50 rounded-lg text-sm">
                            <p className="font-medium text-gray-900 dark:text-white mb-1">Implementation Details:</p>
                            <p className="text-gray-600 dark:text-gray-400">{sub.details}</p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>

              {/* Inputs/Outputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ArrowLeft className="h-4 w-4" />
                      Inputs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {detail.inputs.map((input, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          {input}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ArrowRight className="h-4 w-4" />
                      Outputs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {detail.outputs.map((output, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle2 className="h-4 w-4 text-blue-500" />
                          {output}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Failure Modes */}
              <Card className="border-red-200 dark:border-red-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    Common Failure Modes
                  </CardTitle>
                  <CardDescription>How this component can fail and what to watch for</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {detail.failureModes.map((failure, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-red-700 dark:text-red-300">
                        <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                        {failure}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Interactive Demo */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code2 className="h-4 w-4" />
                    Interactive Demo
                  </CardTitle>
                  <CardDescription>See this component in action with sample data</CardDescription>
                </CardHeader>
                <CardContent>
                  {tab.id === 'brain' && <BrainDemo />}
                  {tab.id === 'memory' && <MemoryDemo />}
                  {tab.id === 'workspace' && <WorkspaceDemo />}
                  {tab.id === 'feedback' && <FeedbackDemo />}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

// Demo components for each tab
function BrainDemo() {
  const [samplePrompt, setSamplePrompt] = useState('Compare treadmill A vs B for commercial gym');
  const [interpretation, setInterpretation] = useState('');

  const interpret = () => {
    setInterpretation(`
OBJECTIVE: Compare Option A (ProForm Pro 9000) vs Option B (NordicTrack Commercial 1750) for commercial gym procurement.

CONSTRAINTS EXTRACTED:
- Usage: Commercial (12+ hrs/day)
- Target users: Up to 150kg
- Budget: KES 2M landed for 5 units
- Priority: Durability > Parts availability > Warranty > Cost

SUCCESS CRITERIA:
1. Landed cost calculation with all KRA fees
2. Compliance verification (HS 9506.91, China PVoC)
3. Weighted scoring on 5 criteria
4. Clear recommendation with reasoning

PLAN:
1. Retrieve context: KRA rates, HS codes, PVoC zones, product specs
2. Calculate landed cost for both options (qty=5)
3. Check compliance for China origin
4. Score specs with commercial weights
5. Synthesize recommendation
6. Generate structured report
    `.trim());
  };

  return (
    <div className="space-y-4">
      <Textarea
        value={samplePrompt}
        onChange={e => setSamplePrompt(e.target.value)}
        placeholder="Enter a prompt to see how the Brain interprets it..."
        className="min-h-[80px] font-mono text-sm"
      />
      <Button onClick={interpret} className="gap-2">
        <Brain className="h-4 w-4" />
        Interpret
      </Button>
      {interpretation && (
        <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg border border-gray-200 dark:border-navy-700">
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">Interpretation:</p>
          <pre className="font-mono text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{interpretation}</pre>
        </div>
      )}
    </div>
  );
}

function MemoryDemo() {
  const [query, setQuery] = useState('What are the KRA rates for treadmill import from China?');
  const [results, setResults] = useState<string[]>([]);

  const search = () => {
    const mockResults = [
      { source: 'KRA Fee Structure', snippet: 'Import Duty: 25% of CIF | VAT: 16% of (CIF+Duty) | IDF: 2.25% of CIF (min KES 5,000) | RDL: 1.5% of CIF', score: 0.98 },
      { source: 'PVoC Zones', snippet: 'China = Zone 1 → PVoC Required. 9 contractors available. CoC must be obtained before shipment.', score: 0.92 },
      { source: 'HS Codes', snippet: '9506.91 - Cardiovascular equipment including treadmills. EAC CET Rate: 25%.', score: 0.89 },
      { source: 'Company Preferences', snippet: 'Commercial weights: Durability 30%, Warranty 20%, Parts 20%, Cost 15%, Commercial 15%.', score: 0.75 },
    ];
    setResults(mockResults.map(r => `[${(r.score*100).toFixed(0)}%] ${r.source}: ${r.snippet}`));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search context..."
          className="flex-1"
        />
        <Button onClick={search}>
          <Search className="h-4 w-4" />
        </Button>
      </div>
      {results.length > 0 && (
        <div className="space-y-2 max-h-60 overflow-auto">
          {results.map((r, i) => (
            <div key={i} className="p-3 bg-gray-50 dark:bg-navy-800/50 rounded-lg border border-gray-200 dark:border-navy-700 text-sm">
              {r}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WorkspaceDemo() {
  const [selectedTool, setSelectedTool] = useState<'cost' | 'compliance' | 'compare' | 'report'>('cost');
  const [output, setOutput] = useState('');

  const runTool = () => {
    switch (selectedTool) {
      case 'cost':
        setOutput(`LANDED COST CALCULATION (ProForm Pro 9000)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FOB:              $1,499.00
Freight:          $200.00
Insurance (1%):   $17.00
CIF:              $1,716.00
─────────────────────────────────────────
Import Duty (25%):  $429.00
VAT (16%):          $343.20
IDF (2.25%):        $38.61
RDL (1.5%):         $25.74
─────────────────────────────────────────
Total USD:          $2,552.55
@ 130 KES/USD:      KES 331,831.50/unit`);
        break;
      case 'compliance':
        setOutput(`COMPLIANCE CHECK (ProForm Pro 9000, China)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HS Code: 9506.91 ✓ VALID
Origin: China (Zone 1) → PVoC REQUIRED

Required Documents:
✓ Commercial Invoice
✓ Packing List
✓ Bill of Lading
✗ Certificate of Conformity (PVoC)
✓ Import Declaration Form (IDF)
✗ Free Sale Certificate

Risk Level: MEDIUM
Missing: PVoC CoC, Free Sale Cert`);
        break;
      case 'compare':
        setOutput(`SPEC COMPARISON (Commercial Weights)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Criterion          Weight  Option A  Option B
Durability         30%     6/10      7/10
Warranty           20%     5/10      5/10
Parts Avail.       20%     5/10      5/10
Cost               15%     7/10      5/10
Commercial         15%     5/10      5/10
──────────────────────────────────────────
WEIGHTED TOTAL         5.85      5.95`);
        break;
      case 'report':
        setOutput(`REPORT GENERATED: comparison-20251205.json
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sections:
1. Executive Summary
2. Specification Comparison Table
3. Landed Cost Breakdown (per unit & total)
4. Compliance Status (both options)
5. Weighted Scoring Matrix
6. Recommendation: Option B
7. Assumptions & Sources
8. Confidence Level: 85%

Format: JSON + PDF + Excel
Size: 12 KB
Timestamp: 2025-12-05 10:30:00`);
        break;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'cost', label: 'Cost Calculator', icon: Calculator },
          { id: 'compliance', label: 'Compliance Checker', icon: Shield },
          { id: 'compare', label: 'Comparison Engine', icon: RotateCcw },
          { id: 'report', label: 'Report Generator', icon: FileText },
        ].map((tool) => (
          <Button
            key={tool.id}
            variant={selectedTool === tool.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTool(tool.id as typeof selectedTool)}
            className="gap-1"
          >
            <tool.icon className="h-3 w-3" />
            {tool.label}
          </Button>
        ))}
      </div>
      <Button onClick={runTool} className="w-full gap-2">
        <Zap className="h-4 w-4" />
        Run Tool
      </Button>
      {output && (
        <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg border border-gray-200 dark:border-navy-700 max-h-60 overflow-auto">
          <pre className="font-mono text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{output}</pre>
        </div>
      )}
    </div>
  );
}

function FeedbackDemo() {
  const [scenario, setScenario] = useState<'validation' | 'diagnosis' | 'correction'>('validation');
  const [output, setOutput] = useState('');

  const runScenario = () => {
    switch (scenario) {
      case 'validation':
        setOutput(`VALIDATION RESULTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ Landed cost formulas verified (cross-checked)
✓ KRA rates match 2024 reference
✓ HS code 9506.91 valid for treadmills
✓ PVoC requirement correct for China
✓ All required documents listed
✓ Weighted scoring math correct
✓ Output schema valid

Warnings:
⚠ Exchange rate assumed (130 KES/USD) - verify current
⚠ Freight estimate ($200/unit) - confirm with forwarder

Status: PASSED with warnings`);
        break;
      case 'diagnosis':
        setOutput(`ROOT CAUSE ANALYSIS: Run 1 Failure
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Issue: Landed cost 15% higher than expected

Classification: CONTEXT (missing/wrong info)
Evidence: Freight cost used $200/unit but actual quote is $350/unit
Source: Context document "historical-data" had outdated freight estimates
Trajectory Step: Tool call #2 (calculate_landed_cost)

Recommended Fix: Update context with current freight quotes
Priority: HIGH`);
        break;
      case 'correction':
        setOutput(`CORRECTION APPLIED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Changes Made:
1. Context updated: freight = $350/unit (was $200)
2. Prompt refined: "Use current freight quotes from context"
3. Constraint added: "Verify rates with forwarder before final"

Re-execution: INCREMENTAL (from tool call #2)
Result: Landed cost now matches forwarder quote within 2%
Run 2 saved as new version for comparison`);
        break;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'validation', label: 'Validation', icon: CheckCircle2 },
          { id: 'diagnosis', label: 'Diagnosis', icon: AlertTriangle },
          { id: 'correction', label: 'Correction', icon: RotateCcw },
        ].map((s) => (
          <Button
            key={s.id}
            variant={scenario === s.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setScenario(s.id as typeof scenario)}
            className="gap-1"
          >
            <s.icon className="h-3 w-3" />
            {s.label}
          </Button>
        ))}
      </div>
      <Button onClick={runScenario} className="w-full gap-2">
        <Zap className="h-4 w-4" />
        Run Scenario
      </Button>
      {output && (
        <div className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg border border-gray-200 dark:border-navy-700">
          <pre className="font-mono text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{output}</pre>
        </div>
      )}
    </div>
  );
}
