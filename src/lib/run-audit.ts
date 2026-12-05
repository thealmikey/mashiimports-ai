import type { ComparisonResult, RunAudit } from '@/types';

type DemoAuditInput = {
  prompt: string;
  selectedContext: string[];
  selectedTools: string[];
  permissions: string[];
  result?: ComparisonResult;
  quantity: number;
  savedRunCount?: number;
  decisionMethod: string;
  stoppedEarly?: boolean;
  blockers?: string[];
};

export function buildDemoRunAudit({ prompt, selectedContext, selectedTools, permissions, result, quantity, savedRunCount, decisionMethod, stoppedEarly = false, blockers = [] }: DemoAuditInput): RunAudit {
  const costSummary = (cost: ComparisonResult['landedCostA']) =>
    `${cost.totalLandedCost.toLocaleString()} ${cost.currency}/unit at ${cost.exchangeRate} KES/USD`;
  const complianceSummary = (check: ComparisonResult['complianceA']) =>
    `risk=${check.riskLevel}; missing documents: ${check.missingDocuments.join(', ') || 'none'}`;

  return {
    executionMode: 'demo',
    levers: {
      instructions: { version: 'demo-instructions-v1', prompt },
      context: { selected: selectedContext, consulted: stoppedEarly || blockers.length > 0 ? [] : ['DEMO_TREADMILL_A/B', 'KRA_RATES', 'HS_CODES', 'PVOC_ZONES'] },
      workspace: {
        environment: 'Local simulated workspace',
        permissions,
        availableTools: selectedTools,
        invokedTools: result ? ['calculate_landed_cost', 'check_compliance', 'compare_products'] : [],
        connectedApps: [],
      },
    },
    selectedContext,
    blockers,
    inspectedSources: stoppedEarly ? [] : [
      { name: 'Demo treadmill records', location: 'src/data/demo-data.ts: DEMO_TREADMILL_A and DEMO_TREADMILL_B', purpose: 'Product inputs used by local comparison functions' },
      { name: 'Historical rate assumptions', location: 'src/types/index.ts: KRA_RATES', purpose: 'Rates read by the landed-cost calculation; not verified current regulations' },
      { name: 'HS and PVoC lookup tables', location: 'src/types/index.ts: HS_CODES and PVOC_ZONES', purpose: 'References used by the local compliance check' },
    ],
    toolCalls: result ? [
      { tool: 'calculateLandedCost', method: 'Local deterministic demo function', input: `Option A: FOB $${result.optionA.priceUSD}, freight $200, insurance 1%, quantity ${quantity}, FX ${result.landedCostA.exchangeRate} KES/USD`, result: costSummary(result.landedCostA), status: 'succeeded', attempts: 1 },
      { tool: 'calculateLandedCost', method: 'Local deterministic demo function', input: `Option B: FOB $${result.optionB.priceUSD}, freight $200, insurance 1%, quantity ${quantity}, FX ${result.landedCostB.exchangeRate} KES/USD`, result: costSummary(result.landedCostB), status: 'succeeded', attempts: 1 },
      { tool: 'checkCompliance', method: 'Local deterministic demo function', input: `${result.optionA.hsCode}, origin ${result.optionA.originCountry}`, result: `Option A: ${complianceSummary(result.complianceA)}`, status: 'succeeded', attempts: 1 },
      { tool: 'checkCompliance', method: 'Local deterministic demo function', input: `${result.optionB.hsCode}, origin ${result.optionB.originCountry}`, result: `Option B: ${complianceSummary(result.complianceB)}`, status: 'succeeded', attempts: 1 },
      { tool: 'scoreComparison', method: 'Local deterministic demo function', input: `Compare ${result.optionA.model} and ${result.optionB.model}`, result: JSON.stringify(result.scores), status: 'succeeded', attempts: 1 },
    ] : [],
    changes: savedRunCount === undefined ? [] : [{
      target: 'Current experiment run history',
      operation: 'Appended one demo run record to browser localStorage',
      count: 1,
      before: `${savedRunCount} run records`,
      after: `${savedRunCount + 1} run records`,
      rows: [],
    }],
    decisions: result ? [{
      summary: `Displayed recommendation: Option ${result.recommendation}`,
      method: decisionMethod,
      evidence: [`Recommendation field in the generated result is ${result.recommendation}.`, 'See src/app/studio/page.tsx or src/app/experiments/page.tsx for the demo branch.'],
    }] : [],
    stop: {
      reason: blockers.length > 0
        ? 'Run blocked before tools executed because required context, permissions, or tools were missing.'
        : stoppedEarly
          ? 'The user stopped the run before the deterministic calculation stage.'
          : 'The fixed demo sequence ended after its scripted steps.',
      goalMet: false,
      autonomous: false,
      unfinished: blockers.length > 0
        ? blockers
        : stoppedEarly
        ? ['Deterministic calculations', 'Compliance checks', 'Comparison output']
        : ['Interpret the user prompt', 'Retrieve selected context', 'Use a criteria-based recommendation rule', 'Verify current regulatory and shipment inputs'],
    },
    created: result ? [
      { name: 'Structured comparison result', location: 'In-memory Agent Studio output', persisted: false },
      ...(savedRunCount === undefined ? [] : [{ name: 'Experiment run record', location: 'Browser localStorage: mashiimports-experiments', persisted: true }]),
    ] : [],
    uncertainties: [
      { question: 'Are the demo freight ($200) and insurance (1%) assumptions valid for this shipment?', impact: 'Landed costs are illustrative until replaced by shipment-specific quotes.', responsibleOwner: null },
      { question: 'Are the historical 2024 fee assumptions current and applicable?', impact: 'Compliance and tax estimates need authoritative current verification.', responsibleOwner: null },
      { question: 'Which scoring rule and weights should determine the recommendation?', impact: 'The demo recommendation is assigned by code and is not derived from the displayed scores.', responsibleOwner: null },
      { question: 'Were the context items selected in the UI actually consulted?', impact: 'The current demo runner uses hard-coded product data and local functions; selection does not control retrieval.', responsibleOwner: null },
      { question: 'Did the demo analyze the saved prompt and answer its specific goal?', impact: 'No. The prompt is stored with the run but the fixed demo workflow does not interpret it.', responsibleOwner: null },
    ],
  };
}
