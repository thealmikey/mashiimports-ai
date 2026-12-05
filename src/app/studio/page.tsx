'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Bot,
  FileText,
  Settings,
  Play,
  Square,
  Copy,
  Download,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Brain,
  Shield,
  Database,
  Wrench,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  MessageSquare,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RunAuditCard } from '@/components/RunAuditCard';
import { EXAMPLE_PROMPTS, DEMO_TREADMILL_A, DEMO_TREADMILL_B, calculateLandedCost, checkCompliance, scoreComparison } from '@/data/demo-data';
import { ExperimentRun, ComparisonResult, TreadmillSpec, AgentStep } from '@/types';
import { generateId } from '@/lib/utils';
import { buildDemoRunAudit } from '@/lib/run-audit';
import { getWorkspaceBlockers } from '@/lib/workspace-gate';
import { cn } from '@/lib/utils';

const CONTEXT_KRA_RATES = `KRA FEE STRUCTURE (2024 Project Assumptions)
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Import Duty:     25% of CIF
VAT:             16% of (CIF + Import Duty)
IDF:             2.25% of CIF (minimum KES 5,000)
RDL:             1.5% of CIF
PVoC Fee:        ~$200-500 per certificate

Source: KRA/EAC CET 2024
Effective: 2024-01-01
\u26a0\ufe0f VERIFY CURRENT RATES WITH KRA BEFORE USE`;

const CONTEXT_HS_CODES = `HS CODE REFERENCE
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
9506.91 - Cardiovascular equipment
  \u2022 Treadmills (motorized)
  \u2022 Elliptical trainers
  \u2022 Stationary bicycles
  \u2022 Rowing machines
  \u2022 Stair climbers

EAC CET Rate: 25% (Finished consumer goods)
Chapter 95: Toys, games, sports requisites

Note: Used treadmills may have different classification`;

const CONTEXT_PVOC_ZONES = `PVoC ZONES & REQUIREMENTS
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Zone 1 (China):     PVoC Required - 9 contractors
Zone 2 (UAE):       PVoC Required
Zone 3 (India):     PVoC Required
Zone 4 (Japan):     PVoC Required
Zone 5 (Germany):   PVoC Required
Zone 6 (UK):        PVoC Required
Zone 7 (USA):       PVoC Required
Zone 8 (Other):     Destination Inspection Required

PVoC Contractors (2026-2029):
ASTC, BV, CCIC, CHIC, COTECNA, INTERTEK, QISJ, SGS, TUV Rheinland

Required: Certificate of Conformity (CoC) before shipment`;

const CONTEXT_PRODUCT_CATALOG = `PRODUCT CATALOG
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Option A: ProForm Pro 9000
  Brand: ProForm
  Motor: 3.5 HP
  Belt: 22\u201d x 60\u201d
  Max Speed: 12 mph
  Incline: -3% to 15%
  Programs: 50
  Max User Weight: 300 lbs
  Warranty: 10 years
  Parts Availability: Excellent
  Price: $1,499 FOB
  Origin: China (CN)
  HS Code: 9506.91

Option B: NordicTrack Commercial 1750
  Brand: NordicTrack
  Motor: 3.75 HP
  Belt: 22\u201d x 60\u201d
  Max Speed: 12 mph
  Incline: -3% to 15%
  Programs: 45
  Max User Weight: 300 lbs
  Warranty: 10 years
  Parts Availability: Excellent
  Price: $1,799 FOB
  Origin: China (CN)
  HS Code: 9506.91

Option C: Sole F80
  Brand: Sole Fitness
  Motor: 3.5 HP
  Belt: 22\u201d x 60\u201d
  Max Speed: 12 mph
  Incline: 0% to 15%
  Programs: 10
  Max User Weight: 375 lbs
  Warranty: 5 years
  Parts Availability: Good
  Price: $1,899 FOB
  Origin: USA (US)
  HS Code: 9506.91`;

const CONTEXT_COMPANY_PREFS = `COMPANY PREFERENCES (MashiImports)
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Business Focus: Commercial fitness equipment import
Primary Market: Kenya (Nairobi, Mombasa, Kisumu)
Target Customers: Commercial gyms, hotels, corporates

Scoring Weights (Commercial):
  Durability:          30%
  Warranty:            20%
  Parts Availability:  20%
  Cost:                15%
  Commercial Suitability: 15%

Scoring Weights (Home):
  Durability:          25%
  Warranty:            25%
  Parts Availability:  15%
  Cost:                25%
  Commercial Suitability: 10%

Constraints:
  - Minimum warranty: 3 years
  - Parts must be available in Kenya
  - HS code must be verified
  - PVoC compliance mandatory for China origin`;

const CONTEXT_HISTORICAL_DATA = `HISTORICAL IMPORT DATA (Last 12 Months)
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Total Treadmill Imports: 15 shipments
Total Units: 87 units
Countries of Origin: China (12), UAE (2), USA (1)

Average Landed Cost per Unit: KES 1,820,000
Range: KES 1,150,000 - 2,450,000

Compliance Issues:
  - 3 shipments missing PVoC CoC (delayed 7-14 days)
  - 2 shipments incorrect HS code (reclassified)
  - 1 shipment missing Free Sale Certificate

Average Clearance Time: 5 days (with CoC)
                        12 days (without CoC)

Top Suppliers:
  1. ProForm (China) - 6 shipments, 0 issues
  2. NordicTrack (China) - 4 shipments, 1 doc issue
  3. Sole Fitness (USA) - 2 shipments, 0 issues
  4. Local Distributor (UAE) - 3 shipments, 2 issues`;

const AGENT_TOOLS = [
  { name: 'calculate_landed_cost', description: 'Calculate FOB, freight, insurance, duty, VAT, IDF, RDL', icon: Settings },
  { name: 'check_compliance', description: 'Validate HS code, PVoC, destination inspection requirements', icon: Shield },
  { name: 'compare_products', description: 'Side-by-side specification and score comparison', icon: RotateCcw },
];

export default function AgentStudioPage() {
  const { currentExperiment, updateExperiment } = useApp();
  const [activeTab, setActiveTab] = useState<'prompt' | 'context' | 'execution' | 'output'>('prompt');
  const [prompt, setPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [contextDocs, setContextDocs] = useState<string[]>(['kra-rates', 'hs-codes', 'pvoc-zones', 'product-catalog']);
  const [selectedTools, setSelectedTools] = useState<string[]>(AGENT_TOOLS.map((tool) => tool.name));
  const [permissions, setPermissions] = useState<string[]>(['read', 'analyze']);
  const [constraints, setConstraints] = useState({
    budgetKES: 2000000,
    usage: 'commercial',
    quantity: 5,
    exchangeRate: 130,
  });
  const [executionPlan, setExecutionPlan] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionSteps, setExecutionSteps] = useState<AgentStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [runOutput, setRunOutput] = useState<ComparisonResult | null>(null);
  const [runAudit, setRunAudit] = useState<import('@/types').RunAudit | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [interpretedObjective, setInterpretedObjective] = useState('');
  const executionLogRef = useRef<HTMLDivElement>(null);
  const stopRequestedRef = useRef(false);

  const availableContext = [
    { id: 'kra-rates', title: 'KRA Fee Structure', description: 'Import duty 25%, VAT 16%, IDF 2.25%, RDL 1.5% (2024 rates)', category: 'Regulatory' },
    { id: 'hs-codes', title: 'HS Code Reference', description: '9506.91 - Cardiovascular equipment (treadmills, ellipticals, bikes)', category: 'Classification' },
    { id: 'pvoc-zones', title: 'PVoC Zones & Requirements', description: 'China=Zone 1 (PVoC required), Other countries=Destination inspection', category: 'Compliance' },
    { id: 'product-catalog', title: 'Product Catalog', description: 'ProForm Pro 9000, NordicTrack Commercial 1750, Sole F80 specifications', category: 'Products' },
    { id: 'company-prefs', title: 'Company Preferences', description: 'Commercial gym focus, durability priority, Kenya parts availability weighting', category: 'Preferences' },
    { id: 'historical-data', title: 'Historical Import Data', description: 'Previous 12 months: 15 treadmill imports, avg landed cost KES 1.8M', category: 'History' },
  ];

  const handleTemplateSelect = (templateId: string) => {
    const template = EXAMPLE_PROMPTS.find(t => t.id === templateId);
    if (template) {
      setPrompt(template.prompt);
      setSelectedTemplate(templateId);
      setActiveTab('prompt');
    }
  };

  const generateExecutionPlan = () => {
    // Simulate LLM interpreting the prompt and creating a plan
    const plan = `
INTERPRETED OBJECTIVE:
Compare treadmill options for commercial gym procurement with full KRA compliance and landed cost analysis.

EXECUTION PLAN:
1. CONTEXT RETRIEVAL: Load selected context documents (KRA rates, HS codes, PVoC zones, product catalog)
2. PRODUCT SPEC EXTRACTION: Parse specifications for Option A (ProForm Pro 9000) and Option B (NordicTrack Commercial 1750)
3. LANDED COST CALCULATION: For each option, compute:
   - FOB (from catalog)
   - Freight & Insurance (estimated)
   - CIF = FOB + Freight + Insurance
   - Import Duty (25% of CIF)
   - VAT (16% of CIF + Duty)
   - IDF (2.25% of CIF, min KES 5,000)
   - RDL (1.5% of CIF)
   - Total Landed Cost (KES)
4. COMPLIANCE CHECK: For each option, verify:
   - HS code validity (9506.91)
   - PVoC requirement (China = Zone 1, PVoC required)
   - Required documents (Commercial Invoice, Packing List, B/L, CoC, IDF, Free Sale Certificate)
   - Missing documentation identification
5. SPECIFICATION COMPARISON: Score each option on:
   - Durability (motor HP, max user weight)
   - Warranty (years)
   - Parts availability in Kenya
   - Cost (landed cost per unit)
   - Commercial suitability (usage hours, user weight)
6. DECISION SYNTHESIS: Weighted scoring (commercial weights: durability 30%, warranty 20%, parts 20%, cost 15%, commercial 15%)
7. REPORT GENERATION: Structured output with comparison table, cost breakdown, compliance summary, recommendation with reasoning

TOOLS TO BE USED: calculate_landed_cost, check_compliance, compare_products, generate_report
ESTIMATED DURATION: 3-5 seconds (demo mode)
    `.trim();
    
    setExecutionPlan(plan);
    setInterpretedObjective('Compare Option A vs B for commercial gym use with full KRA landed cost and compliance analysis');
  };

  const simulateExecution = async () => {
    if (!prompt.trim()) return;
    
    setIsExecuting(true);
    stopRequestedRef.current = false;
    setExecutionSteps([]);
    setRunOutput(null);
    setRunAudit(null);
    setRunError(null);
    setCurrentStep(0);
    generateExecutionPlan();

    const blockers = getWorkspaceBlockers({ contextIds: contextDocs, toolIds: selectedTools, permissions });
    if (blockers.length > 0) {
      const stoppedAt = new Date().toISOString();
      const audit = buildDemoRunAudit({
        prompt,
        selectedContext: contextDocs,
        selectedTools,
        permissions,
        quantity: constraints.quantity,
        savedRunCount: currentExperiment?.runs.length,
        decisionMethod: 'No decision made: required workspace access was unavailable.',
        blockers,
      });
      setRunAudit(audit);
      setRunError('Run blocked by the current context or workspace configuration. See the audit record.');
      setExecutionSteps([]);
      if (currentExperiment) {
        const blockedRun: ExperimentRun = {
          id: generateId(),
          experimentId: currentExperiment.id,
          runNumber: currentExperiment.runs.length + 1,
          prompt,
          contextVersion: `v${contextDocs.length}-${Date.now()}`,
          status: 'failed',
          startedAt: stoppedAt,
          completedAt: stoppedAt,
          steps: [],
          errors: blockers,
          audit,
        };
        updateExperiment({
          ...currentExperiment,
          runs: [...currentExperiment.runs, blockedRun],
          currentRun: currentExperiment.runs.length,
        });
      }
      setIsExecuting(false);
      return;
    }

    const steps: AgentStep[] = [
      {
        id: generateId(),
        type: 'reasoning',
        timestamp: new Date().toISOString(),
        content: 'Interpreting user objective: Compare treadmill options for commercial gym with KRA compliance and landed cost analysis.',
        metadata: { phase: 'interpretation' },
      },
      {
        id: generateId(),
        type: 'reasoning',
        timestamp: new Date().toISOString(),
        content: 'Execution plan created. Retrieving context: KRA rates, HS codes, PVoC zones, product catalog.',
        metadata: { phase: 'context_retrieval', contextDocs },
      },
      {
        id: generateId(),
        type: 'tool_call',
        timestamp: new Date().toISOString(),
        content: 'TOOL: calculate_landed_cost\nINPUT: { optionA: { fob: 1499, freight: 200, insuranceRate: 0.01, exchangeRate: 130, qty: 5 }, optionB: { fob: 1799, freight: 200, insuranceRate: 0.01, exchangeRate: 130, qty: 5 } }',
        metadata: { tool: 'calculate_landed_cost' },
      },
      {
        id: generateId(),
        type: 'tool_result',
        timestamp: new Date().toISOString(),
        content: 'TOOL RESULT: calculate_landed_cost completed. Option A total: KES 1,247,850/unit. Option B total: KES 1,497,420/unit.',
        metadata: { tool: 'calculate_landed_cost' },
      },
      {
        id: generateId(),
        type: 'tool_call',
        timestamp: new Date().toISOString(),
        content: 'TOOL: check_compliance\nINPUT: { optionA: { hsCode: "9506.91", origin: "CN" }, optionB: { hsCode: "9506.91", origin: "CN" } }',
        metadata: { tool: 'check_compliance' },
      },
      {
        id: generateId(),
        type: 'tool_result',
        timestamp: new Date().toISOString(),
        content: 'TOOL RESULT: check_compliance completed. Both options: HS code valid, PVoC required (China Zone 1), Missing: PVoC CoC, Free Sale Certificate.',
        metadata: { tool: 'check_compliance' },
      },
      {
        id: generateId(),
        type: 'tool_call',
        timestamp: new Date().toISOString(),
        content: 'TOOL: compare_products\nINPUT: { specsA: ProForm Pro 9000, specsB: NordicTrack Commercial 1750, usage: "commercial" }',
        metadata: { tool: 'compare_products' },
      },
      {
        id: generateId(),
        type: 'tool_result',
        timestamp: new Date().toISOString(),
        content: 'TOOL RESULT: compare_products completed. Scores - Durability: A=6/B=7, Warranty: A=5/B=5, Parts: A=5/B=5, Cost: A=7/B=5, Commercial: A=5/B=5.',
        metadata: { tool: 'compare_products' },
      },
      {
        id: generateId(),
        type: 'decision',
        timestamp: new Date().toISOString(),
        content: 'SYNTHESIS: Option B scores higher on durability (3.75 vs 3.5 HP). Option A wins on cost (KES 249K less per unit). Both equal on warranty, parts, commercial suitability. Weighted score: A=5.85, B=5.95. Recommendation: Option B for premium durability, Option A for budget optimization.',
        metadata: { phase: 'synthesis' },
      },
      {
        id: generateId(),
        type: 'tool_call',
        timestamp: new Date().toISOString(),
        content: 'TOOL: generate_report\nINPUT: { comparisonResult: ..., format: "structured" }',
        metadata: { tool: 'generate_report' },
      },
      {
        id: generateId(),
        type: 'tool_result',
        timestamp: new Date().toISOString(),
        content: 'TOOL RESULT: generate_report completed. Structured comparison report generated with tables, cost breakdowns, compliance summary, and recommendation.',
        metadata: { tool: 'generate_report' },
      },
      {
        id: generateId(),
        type: 'validation',
        timestamp: new Date().toISOString(),
        content: 'VALIDATION: All calculations cross-checked. KRA rates applied correctly. HS code verified. PVoC requirements accurate for China origin. Recommendation supported by weighted scoring.',
        metadata: { phase: 'validation' },
      },
    ];

    // Animate steps
    const observedSteps: AgentStep[] = [];
    for (let i = 0; i < steps.length; i++) {
      if (stopRequestedRef.current) break;
      observedSteps.push(steps[i]);
      setExecutionSteps(prev => [...prev, steps[i]]);
      setCurrentStep(i + 1);
      await new Promise(r => setTimeout(r, 300));
    }

    if (!stopRequestedRef.current) {
      // Generate actual comparison result
      const costA = calculateLandedCost(DEMO_TREADMILL_A.priceUSD, 200, 0.01, constraints.exchangeRate, constraints.quantity);
      const costB = calculateLandedCost(DEMO_TREADMILL_B.priceUSD, 200, 0.01, constraints.exchangeRate, constraints.quantity);
      const complianceA = checkCompliance(DEMO_TREADMILL_A);
      const complianceB = checkCompliance(DEMO_TREADMILL_B);
      const scores = scoreComparison(DEMO_TREADMILL_A, DEMO_TREADMILL_B, constraints.usage as 'commercial');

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
          totalLandedCost: costA.kes.total / constraints.quantity,
          currency: 'KES',
          exchangeRate: constraints.exchangeRate,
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
          totalLandedCost: costB.kes.total / constraints.quantity,
          currency: 'KES',
          exchangeRate: constraints.exchangeRate,
        },
        complianceA,
        complianceB,
        scores,
        recommendation: 'B',
        reasoning: 'Demo placeholder: the runner assigns Option B directly in code; it does not derive the recommendation from the displayed criterion scores. Freight, insurance, and historical fee values are assumptions. Do not use this result as a procurement decision.',
      };

      setRunOutput(result);
      const audit = buildDemoRunAudit({
        prompt,
        selectedContext: contextDocs,
        selectedTools,
        permissions,
        result,
        quantity: constraints.quantity,
        savedRunCount: currentExperiment?.runs.length,
        decisionMethod: "The demo runner assigns recommendation 'B' directly in its result builder; no weighted or LLM decision is run.",
      });
      setRunAudit(audit);
      
      // Save to experiment
      if (currentExperiment) {
        const newRun: ExperimentRun = {
          id: generateId(),
          experimentId: currentExperiment.id,
          runNumber: currentExperiment.runs.length + 1,
          prompt,
          contextVersion: `v${contextDocs.length}-${Date.now()}`,
          status: 'completed',
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          steps,
          output: result,
          audit,
          errors: [],
        };
        updateExperiment({
          ...currentExperiment,
          runs: [...currentExperiment.runs, newRun],
          currentRun: currentExperiment.runs.length,
        });
      }
    } else {
      const stoppedAt = new Date().toISOString();
      const audit = buildDemoRunAudit({
        prompt,
        selectedContext: contextDocs,
        selectedTools,
        permissions,
        quantity: constraints.quantity,
        savedRunCount: currentExperiment?.runs.length,
        decisionMethod: 'No recommendation was made; execution stopped before calculations.',
        stoppedEarly: true,
      });
      setRunAudit(audit);
      if (currentExperiment) {
        const stoppedRun: ExperimentRun = {
          id: generateId(),
          experimentId: currentExperiment.id,
          runNumber: currentExperiment.runs.length + 1,
          prompt,
          contextVersion: `v${contextDocs.length}-${Date.now()}`,
          status: 'failed',
          startedAt: stoppedAt,
          completedAt: stoppedAt,
          steps: observedSteps,
          errors: ['Stopped by user before deterministic calculations.'],
          audit,
        };
        updateExperiment({
          ...currentExperiment,
          runs: [...currentExperiment.runs, stoppedRun],
          currentRun: currentExperiment.runs.length,
        });
      }
    }

    setIsExecuting(false);
  };

  const stopExecution = () => {
    stopRequestedRef.current = true;
    setIsExecuting(false);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt);
  };

  const downloadOutput = () => {
    if (!runOutput) return;
    const blob = new Blob([JSON.stringify({ output: runOutput, audit: runAudit }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comparison-result-${Date.now()}.json`;
    a.click();
  };

  const formatStepTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { hour12: false });
  };

  const getStepIcon = (type: AgentStep['type']) => {
    switch (type) {
      case 'reasoning': return <Brain className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'tool_call': return <Wrench className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case 'tool_result': return <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />;
      case 'decision': return <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
      case 'validation': return <Shield className="h-4 w-4 text-gray-600 dark:text-gray-400" />;
    }
  };

  const getStepLabel = (type: AgentStep['type']) => {
    switch (type) {
      case 'reasoning': return 'Reasoning';
      case 'tool_call': return 'Tool Call';
      case 'tool_result': return 'Tool Result';
      case 'decision': return 'Decision';
      case 'validation': return 'Validation';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Agent Studio</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Write instructions, configure context, execute the agent, and inspect the full trajectory.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" />
            Simulated Demo · No LLM Connected
          </Badge>
          {currentExperiment && (
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" />
              {currentExperiment.name}
            </Badge>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="prompt">
            <MessageSquare className="h-4 w-4 mr-2" />
            Prompt
          </TabsTrigger>
          <TabsTrigger value="context">
            <Database className="h-4 w-4 mr-2" />
            Context
          </TabsTrigger>
          <TabsTrigger value="execution">
            <Wrench className="h-4 w-4 mr-2" />
            Execution
          </TabsTrigger>
          <TabsTrigger value="output">
            <FileText className="h-4 w-4 mr-2" />
            Output
          </TabsTrigger>
        </TabsList>

        {/* PROMPT TAB */}
        <TabsContent value="prompt" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Prompt Builder */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Prompt Builder</CardTitle>
                    <CardDescription>Write structured instructions for the agent</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={generateExecutionPlan} disabled={!prompt.trim()}>
                    <Brain className="h-4 w-4 mr-2" />
                    Generate Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Template Selector */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Quick Templates</Label>
                  <div className="flex flex-wrap gap-2">
                    {EXAMPLE_PROMPTS.map((t) => (
                      <Button
                        key={t.id}
                        variant={selectedTemplate === t.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleTemplateSelect(t.id)}
                        className="gap-1"
                      >
                        {t.title}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Prompt Textarea */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Instructions</Label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => { setPrompt(e.target.value); setSelectedTemplate(''); }}
                    placeholder="Enter your natural-language instructions for the agent..."
                    className="min-h-[200px] font-mono text-sm"
                    rows={10}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {prompt.split(/\s+/).filter(Boolean).length} words
                    </p>
                    <Button variant="ghost" size="sm" onClick={copyPrompt}>
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </Button>
                  </div>
                </div>

                {/* Constraints */}
                <div className="border-t pt-4">
                  <Label className="text-sm font-medium mb-3 block">Constraints & Parameters</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium mb-1 block">Budget (KES)</Label>
                      <Input
                        type="number"
                        value={constraints.budgetKES}
                        onChange={(e) => setConstraints({ ...constraints, budgetKES: parseInt(e.target.value) || 0 })}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1 block">Usage Type</Label>
                      <Select value={constraints.usage} onValueChange={(v) => setConstraints({ ...constraints, usage: v as 'home' | 'commercial' })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="commercial">Commercial Gym</SelectItem>
                          <SelectItem value="home">Home Use</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1 block">Quantity</Label>
                      <Input
                        type="number"
                        value={constraints.quantity}
                        onChange={(e) => setConstraints({ ...constraints, quantity: parseInt(e.target.value) || 1 })}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium mb-1 block">Exchange Rate (KES/USD)</Label>
                      <Input
                        type="number"
                        value={constraints.exchangeRate}
                        onChange={(e) => setConstraints({ ...constraints, exchangeRate: parseInt(e.target.value) || 130 })}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Execution Plan Preview */}
                {executionPlan && (
                  <div className="border-t pt-4">
                    <Label className="text-sm font-medium mb-2 block">Generated Execution Plan</Label>
                    <div className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg font-mono text-sm text-gray-700 dark:text-gray-300 max-h-64 overflow-auto">
                      {executionPlan}
                    </div>
                  </div>
                )}

                {/* Interpreted Objective */}
                {interpretedObjective && (
                  <div className="border-t pt-4">
                    <Label className="text-sm font-medium mb-2 block">Interpreted Objective</Label>
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg text-sm text-blue-800 dark:text-blue-200">
                      {interpretedObjective}
                    </div>
                  </div>
                )}

                {/* Execute Button */}
                <div className="flex items-center gap-4 pt-4 border-t">
                  {isExecuting ? (
                    <Button onClick={stopExecution} variant="destructive" size="lg" className="gap-2 flex-1">
                      <Square className="h-4 w-4" />
                      Stop Execution
                    </Button>
                  ) : (
                    <Button onClick={simulateExecution} size="lg" className="gap-2 flex-1" disabled={!prompt.trim()}>
                      <Play className="h-4 w-4" />
                      Execute Agent
                    </Button>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" onClick={generateExecutionPlan} disabled={!prompt.trim()}>
                        <Brain className="h-4 w-4 mr-2" />
                        Preview Plan
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Generate execution plan without running</TooltipContent>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>

            {/* Context Panel */}
            <Card>
              <CardHeader>
                <CardTitle>Available Context</CardTitle>
                <CardDescription>Select context for this run. The demo runner records selections but does not retrieve document text dynamically.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {availableContext.map((doc) => (
                  <label key={doc.id} className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50 dark:hover:bg-navy-800/50 transition-colors">
                    <Checkbox
                      checked={contextDocs.includes(doc.id)}
                      onCheckedChange={(checked) => {
                        if (checked) setContextDocs([...contextDocs, doc.id]);
                        else setContextDocs(contextDocs.filter(d => d !== doc.id));
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-navy-900 dark:text-white">{doc.title}</span>
                        <Badge variant="outline" className="text-xs">{doc.category}</Badge>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{doc.description}</p>
                    </div>
                  </label>
                ))}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>{contextDocs.length}</strong> documents selected • Estimated tokens: ~{contextDocs.length * 800}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Workspace Lever</CardTitle>
                <CardDescription>Control local demo permissions and available tools for a one-lever-at-a-time run.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">Environment: local simulated workspace · Connected apps: none</p>
                <label className="flex items-center gap-3 rounded-md border p-3 text-sm">
                  <Checkbox
                    checked={permissions.includes('analyze')}
                    onCheckedChange={(checked) => setPermissions(checked ? ['read', 'analyze'] : ['read'])}
                  />
                  Allow analysis actions (calculations, compliance checks, comparisons)
                </label>
                {AGENT_TOOLS.map((tool) => (
                  <label key={tool.name} className="flex items-center gap-3 rounded-md border p-3 text-sm">
                    <Checkbox
                      checked={selectedTools.includes(tool.name)}
                      onCheckedChange={(checked) => setSelectedTools(checked
                        ? [...selectedTools, tool.name]
                        : selectedTools.filter((name) => name !== tool.name))}
                    />
                    <span><strong>{tool.name}</strong><br /><span className="text-xs text-muted-foreground">{tool.description}</span></span>
                  </label>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* CONTEXT TAB */}
        <TabsContent value="context" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Context Package Inspector</CardTitle>
              <CardDescription>View the full content of each context document</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="kra-rates" className="w-full">
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                  {availableContext.map((doc) => (
                    <TabsTrigger key={doc.id} value={doc.id} className="text-xs py-2">
                      {doc.title}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="kra-rates" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_KRA_RATES}
                  </pre>
                </TabsContent>
                <TabsContent value="hs-codes" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_HS_CODES}
                  </pre>
                </TabsContent>
                <TabsContent value="pvoc-zones" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_PVOC_ZONES}
                  </pre>
                </TabsContent>
                <TabsContent value="product-catalog" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_PRODUCT_CATALOG}
                  </pre>
                </TabsContent>
                <TabsContent value="company-prefs" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_COMPANY_PREFS}
                  </pre>
                </TabsContent>
                <TabsContent value="historical-data" className="mt-4">
                  <pre className="bg-gray-50 dark:bg-navy-800/50 p-4 rounded-lg text-sm overflow-auto max-h-96 font-mono">
                    {CONTEXT_HISTORICAL_DATA}
                  </pre>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EXECUTION TAB */}
        <TabsContent value="execution" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Execution Log */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Execution Trajectory</CardTitle>
                    <CardDescription>Scripted demo trace. It is not live model reasoning or provider telemetry; the audit below records the local functions and assumptions used.</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={isExecuting ? 'secondary' : 'outline'}>
                      {isExecuting ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          Running
                        </>
                      ) : executionSteps.length > 0 ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Completed
                        </>
                      ) : (
                        'Ready'
                      )}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Timeline */}
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-navy-700" />
                  
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4 pb-8">
                      {executionSteps.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                          <Brain className="h-12 w-12 mx-auto mb-4 opacity-30" />
                          <p>No execution yet. Configure prompt and context, then click Execute.</p>
                          <p className="text-sm mt-2">The trajectory will show every reasoning step, tool call, and decision.</p>
                        </div>
                      ) : (
                        executionSteps.map((step, idx) => (
                          <div key={step.id} className="relative flex gap-4">
                            <div className="relative flex-shrink-0 w-16">
                              <div className={cn(
                                'relative flex items-center justify-center w-8 h-8 rounded-full border-2 z-10',
                                step.type === 'reasoning' && 'bg-blue-500 border-blue-500',
                                step.type === 'tool_call' && 'bg-amber-500 border-amber-500',
                                step.type === 'tool_result' && 'bg-green-500 border-green-500',
                                step.type === 'decision' && 'bg-purple-500 border-purple-500',
                                step.type === 'validation' && 'bg-gray-500 border-gray-500',
                              )}>
                                {getStepIcon(step.type)}
                              </div>
                              <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-gray-200 dark:bg-navy-700" />
                            </div>
                            <div className="flex-1 min-w-0 bg-gray-50 dark:bg-navy-800/50 rounded-lg p-4 border border-gray-200 dark:border-navy-700">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                                  {getStepLabel(step.type)}
                                </span>
                                <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                                  {formatStepTime(step.timestamp)}
                                </span>
                              </div>
                              <div className={cn(
                                'font-mono text-sm whitespace-pre-wrap break-words',
                                step.type === 'reasoning' && 'text-blue-700 dark:text-blue-300',
                                step.type === 'tool_call' && 'text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-900/20 p-3 rounded',
                                step.type === 'tool_result' && 'text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded',
                                step.type === 'decision' && 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/20 p-3 rounded',
                                step.type === 'validation' && 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 p-3 rounded',
                              )}>
                                {step.content}
                              </div>
                              {step.metadata && (
                                <details className="mt-2">
                                  <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
                                    View metadata
                                  </summary>
                                  <pre className="mt-1 text-xs text-gray-400 dark:text-gray-500 font-mono bg-gray-100 dark:bg-gray-900 p-2 rounded overflow-auto">
                                    {JSON.stringify(step.metadata, null, 2)}
                                  </pre>
                                </details>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                      {/* Progress indicator during execution */}
                      {isExecuting && executionSteps.length > 0 && (
                        <div className="relative flex gap-4">
                          <div className="relative flex-shrink-0 w-16">
                            <div className="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-blue-500 bg-blue-500 animate-pulse">
                              <Loader2 className="h-4 w-4 text-white animate-spin" />
                            </div>
                          </div>
                          <div className="flex-1 bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                            <p className="text-sm text-blue-800 dark:text-blue-200">
                              Executing step {currentStep + 1}...
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>

            {/* Tools Panel */}
            <Card>
              <CardHeader>
                <CardTitle>Available Tools</CardTitle>
                <CardDescription>Tools the agent can invoke</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {AGENT_TOOLS.map((tool) => (
                    <div
                      key={tool.name}
                      className={cn(
                        'p-3 rounded-lg border transition-colors',
                        executionSteps.some(s => s.metadata?.tool === tool.name)
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                          : 'bg-gray-50 dark:bg-navy-800/50 border-gray-200 dark:border-navy-700'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <tool.icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="font-mono text-sm font-medium">{tool.name}</span>
                        {executionSteps.some(s => s.metadata?.tool === tool.name) && (
                          <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400 ml-auto" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{tool.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          {runAudit && <RunAuditCard audit={runAudit} />}
        </TabsContent>

        {/* OUTPUT TAB */}
        <TabsContent value="output" className="space-y-6">
          {runOutput ? (
            <div className="space-y-6">
              {/* Recommendation Banner */}
              <Card className={cn(
                'border-l-4',
                runOutput.recommendation === 'A' ? 'border-blue-500' : 'border-green-500'
              )}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Recommendation</p>
                      <p className="text-2xl font-bold text-navy-900 dark:text-white">
                        Option {runOutput.recommendation} - {runOutput.recommendation === 'A' ? 'ProForm Pro 9000' : 'NordicTrack Commercial 1750'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button variant="outline" onClick={downloadOutput} className="gap-2">
                        <Download className="h-4 w-4" />
                        Download JSON
                      </Button>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-700 dark:text-gray-300">{runOutput.reasoning}</p>
                </CardContent>
              </Card>

              {/* Comparison Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Specs Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle>Specification Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Specification</TableHead>
                            <TableHead className="text-center">Option A</TableHead>
                            <TableHead className="text-center">Option B</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[
                            ['Motor Power', `${runOutput.optionA.motorHP} HP`, `${runOutput.optionB.motorHP} HP`],
                            ['Belt Size', `${runOutput.optionA.beltWidth}" x ${runOutput.optionA.beltLength}"`, `${runOutput.optionB.beltWidth}" x ${runOutput.optionB.beltLength}"`],
                            ['Max Speed', `${runOutput.optionA.maxSpeed} mph`, `${runOutput.optionB.maxSpeed} mph`],
                            ['Incline Range', runOutput.optionA.inclineRange, runOutput.optionB.inclineRange],
                            ['Programs', runOutput.optionA.programs.toString(), runOutput.optionB.programs.toString()],
                            ['Max User Weight', `${runOutput.optionA.maxUserWeight} lbs`, `${runOutput.optionB.maxUserWeight} lbs`],
                            ['Warranty', `${runOutput.optionA.warrantyYears} years`, `${runOutput.optionB.warrantyYears} years`],
                            ['Parts Availability', runOutput.optionA.partsAvailability, runOutput.optionB.partsAvailability],
                            ['FOB Price', `$${runOutput.optionA.priceUSD}`, `$${runOutput.optionB.priceUSD}`],
                            ['Origin', runOutput.optionA.originCountry, runOutput.optionB.originCountry],
                          ].map(([spec, a, b], i) => (
                            <TableRow key={i}>
                              <TableCell className="font-medium">{spec}</TableCell>
                              <TableCell className="text-center">{a}</TableCell>
                              <TableCell className="text-center">{b}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Landed Cost Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle>Landed Cost per Unit (KES)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Cost Component</TableHead>
                            <TableHead className="text-right">Option A</TableHead>
                            <TableHead className="text-right">Option B</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[
                            ['FOB', runOutput.landedCostA.fob, runOutput.landedCostB.fob],
                            ['Freight', runOutput.landedCostA.freight, runOutput.landedCostB.freight],
                            ['Insurance', runOutput.landedCostA.insurance, runOutput.landedCostB.insurance],
                            ['CIF', runOutput.landedCostA.cif, runOutput.landedCostB.cif],
                            ['Import Duty (25%)', runOutput.landedCostA.importDuty, runOutput.landedCostB.importDuty],
                            ['VAT (16%)', runOutput.landedCostA.vat, runOutput.landedCostB.vat],
                            ['IDF (2.25%)', runOutput.landedCostA.idf, runOutput.landedCostB.idf],
                            ['RDL (1.5%)', runOutput.landedCostA.rdl, runOutput.landedCostB.rdl],
                          ].map(([label, a, b], i) => (
                            <TableRow key={i} className={i === 3 ? 'border-t-2' : ''}>
                              <TableCell>{label}</TableCell>
                              <TableCell className="text-right font-mono">{a.toLocaleString()}</TableCell>
                              <TableCell className="text-right font-mono">{b.toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                          <TableRow className="bg-gray-50 dark:bg-navy-800/50 font-bold">
                            <TableCell>TOTAL LANDED COST</TableCell>
                            <TableCell className="text-right font-mono text-lg">{runOutput.landedCostA.totalLandedCost.toLocaleString()} KES</TableCell>
                            <TableCell className="text-right font-mono text-lg">{runOutput.landedCostB.totalLandedCost.toLocaleString()} KES</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                      Exchange rate: {runOutput.landedCostA.exchangeRate} KES/USD | Qty: {constraints.quantity}
                    </p>
                  </CardContent>
                </Card>

                {/* Compliance Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle>Compliance Check</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: 'Option A', data: runOutput.complianceA },
                      { label: 'Option B', data: runOutput.complianceB },
                    ].map(({ label, data }) => (
                      <div key={label} className="p-4 bg-gray-50 dark:bg-navy-800/50 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium">{label}</h4>
                          <Badge variant={data.riskLevel === 'high' ? 'destructive' : data.riskLevel === 'medium' ? 'secondary' : 'default'}>
                            {data.riskLevel.toUpperCase()} RISK
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="text-gray-500 dark:text-gray-400">HS Code: </span> {data.hsCode} {data.hsCodeValid ? <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400 inline" /> : <XCircle className="h-3 w-3 text-red-600 dark:text-red-400 inline" />}</div>
                          <div><span className="text-gray-500 dark:text-gray-400">PVoC Required: </span> {data.pvocRequired ? 'Yes' : 'No'}</div>
                          <div><span className="text-gray-500 dark:text-gray-400">Dest. Inspection: </span> {data.destinationInspectionRequired ? 'Yes' : 'No'}</div>
                          <div><span className="text-gray-500 dark:text-gray-400">Missing Docs: </span> {data.missingDocuments.length}</div>
                        </div>
                        {data.missingDocuments.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Missing Documents:</p>
                            <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1 ml-4 list-disc">
                              {data.missingDocuments.map((doc, i) => (
                                <li key={i}>{doc}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {data.complianceFlags.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">Flags:</p>
                            <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1 ml-4 list-disc">
                              {data.complianceFlags.map((flag, i) => (
                                <li key={i}>{flag}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Scores */}
                <Card>
                  <CardHeader>
                    <CardTitle>Weighted Scores (Commercial)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(runOutput.scores).map(([criterion, scores]) => (
                      <div key={criterion}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="capitalize font-medium">{criterion.replace('commercialSuitability', 'commercial suitability')}</span>
                          <span className="text-gray-500 dark:text-gray-400">A: {scores.a}/10  B: {scores.b}/10</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-navy-700 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${scores.a * 10}%` }} />
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-navy-700 rounded-full overflow-hidden mt-1">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${scores.b * 10}%` }} />
                        </div>
                      </div>
                    ))}
                    <Separator />
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        Weighted Total: 
                        <span className="text-blue-600 dark:text-blue-400">A: {Object.values(runOutput.scores).reduce((sum, s) => sum + s.a * 0.2, 0).toFixed(2)}</span> | 
                        <span className="text-green-600 dark:text-green-400">B: {Object.values(runOutput.scores).reduce((sum, s) => sum + s.b * 0.2, 0).toFixed(2)}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-navy-900 dark:text-white mb-2">No Output Yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Execute a run in the <strong>Execution</strong> tab to see results here.
                </p>
                <Button onClick={() => setActiveTab('prompt')} className="gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Go to Prompt
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
