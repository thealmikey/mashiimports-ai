import { TreadmillSpec, ComplianceCheck, KRA_RATES, HS_CODES, PVOC_ZONES } from '@/types';

export const DEMO_TREADMILL_A: TreadmillSpec = {
  model: 'ProForm Pro 9000',
  brand: 'ProForm',
  motorHP: 3.5,
  beltWidth: 22,
  beltLength: 60,
  maxSpeed: 12,
  inclineRange: '-3% to 15%',
  programs: 50,
  maxUserWeight: 300,
  warrantyYears: 10,
  partsAvailability: 'excellent',
  priceUSD: 1499,
  originCountry: 'CN',
  hsCode: '9506.91',
};

export const DEMO_TREADMILL_B: TreadmillSpec = {
  model: 'NordicTrack Commercial 1750',
  brand: 'NordicTrack',
  motorHP: 3.75,
  beltWidth: 22,
  beltLength: 60,
  maxSpeed: 12,
  inclineRange: '-3% to 15%',
  programs: 45,
  maxUserWeight: 300,
  warrantyYears: 10,
  partsAvailability: 'excellent',
  priceUSD: 1799,
  originCountry: 'CN',
  hsCode: '9506.91',
};

export const DEMO_TREADMILL_C: TreadmillSpec = {
  model: 'Sole F80',
  brand: 'Sole Fitness',
  motorHP: 3.5,
  beltWidth: 22,
  beltLength: 60,
  maxSpeed: 12,
  inclineRange: '0% to 15%',
  programs: 10,
  maxUserWeight: 375,
  warrantyYears: 5,
  partsAvailability: 'good',
  priceUSD: 1899,
  originCountry: 'US',
  hsCode: '9506.91',
};

export const EXAMPLE_PROMPTS = [
  {
    id: 'comparison',
    title: 'Product Comparison',
    prompt: `Compare Treadmill A (ProForm Pro 9000) vs Treadmill B (NordicTrack Commercial 1750) for a commercial gym with 12-hour daily usage. Include specifications, landed cost calculation with all KRA charges, compliance check, and a recommendation with reasoning.`,
    category: 'comparison',
  },
  {
    id: 'landed-cost',
    title: 'Landed Cost Calculation',
    prompt: `Calculate the total landed cost in KES for importing 10 units of Treadmill A (ProForm Pro 9000) from China at FOB $1,499 each. Include freight ($200/unit), insurance (1% of CIF), and all KRA charges: Import Duty (25%), VAT (16%), IDF (2.25%), RDL (1.5%). Use exchange rate 1 USD = 130 KES.`,
    category: 'calculation',
  },
  {
    id: 'compliance',
    title: 'Import Compliance Check',
    prompt: `Validate import compliance for treadmills (HS 9506.91) from China. Check PVoC requirements, destination inspection requirements, and list all required documents. Identify any missing documentation for a standard commercial import.`,
    category: 'compliance',
  },
  {
    id: 'supplier-eval',
    title: 'Supplier Evaluation',
    prompt: `Evaluate two suppliers: Supplier X (China, FOB $1,400, 30-day lead time, PVoC certified) vs Supplier Y (UAE, FOB $1,350, 45-day lead time, no PVoC). Compare total landed cost, compliance risk, and delivery reliability. Recommend best option.`,
    category: 'procurement',
  },
  {
    id: 'procurement-rec',
    title: 'Procurement Recommendation',
    prompt: `Recommend the best treadmill for a new commercial gym opening in Nairobi. Requirements: 12+ hours daily usage, users up to 150kg, budget KES 2M landed cost for 5 units, priority on durability and parts availability in Kenya. Compare at least 3 options.`,
    category: 'procurement',
  },
];

export const LEARNING_MODULES = [
  {
    id: '1',
    title: 'Understanding LLM Agents',
    description: 'Learn what distinguishes an AI agent from a chatbot and the core components that enable agentic behavior.',
    objective: 'Explain the difference between a chatbot and an agent, and identify the four core components: Brain, Memory, Workspace, and Feedback Loop.',
    action: 'Read the overview and interact with the Workflow Explorer to see each component in action.',
    expectedResult: 'You can articulate what makes a system "agentic" and navigate the four-component architecture.',
    checklist: [
      'Define agent vs chatbot',
      'Identify Brain, Memory, Workspace, Feedback Loop',
      'Explain the continuous cycle',
    ],
    reflectionQuestion: 'Think of a task you do regularly. How would an agent approach it differently than a chatbot?',
    completed: false,
    order: 1,
  },
  {
    id: '2',
    title: 'Understanding the Agent\'s Brain',
    description: 'Explore how LLMs function as the reasoning engine - interpreting goals, planning, and making decisions.',
    objective: 'Understand how the LLM processes instructions, creates execution plans, and reasons about tool usage.',
    action: 'Submit a prompt in Agent Studio and inspect the "Interpreted Objective" and "Execution Plan" before execution.',
    expectedResult: 'You can predict how the agent will interpret a given instruction and identify ambiguous prompts.',
    checklist: [
      'Observe goal interpretation',
      'Review execution plan',
      'Identify reasoning steps',
    ],
    reflectionQuestion: 'What happens when the goal is vague? How does the agent handle ambiguity?',
    completed: false,
    order: 2,
  },
  {
    id: '3',
    title: 'Context and Memory Management',
    description: 'Learn how to provide effective context - the agent\'s memory - including documents, preferences, and historical data.',
    objective: 'Understand context types, token limits, and strategies for providing relevant information without overload.',
    action: 'Inspect the Context Panel in Agent Studio. Add/remove documents and observe how the agent\'s output changes.',
    expectedResult: 'You can curate context packages that improve agent performance without unnecessary bloat.',
    checklist: [
      'Identify context types',
      'Practice context curation',
      'Observe impact on output',
    ],
    reflectionQuestion: 'What context was missing in Run 1 that caused poor results? How did adding it change Run 2?',
    completed: false,
    order: 3,
  },
  {
    id: '4',
    title: 'Workspace and Tools',
    description: 'Explore the tools available to the agent: document parsing, cost calculation, compliance checking, comparison engine, and report generation.',
    objective: 'Understand each tool\'s purpose, inputs, outputs, and how the agent decides which tool to use.',
    action: 'Run a comparison task and inspect the Tool Call History to see each tool invocation and result.',
    expectedResult: 'You can map business requirements to available tools and identify gaps.',
    checklist: [
      'List all available tools',
      'Trace tool selection logic',
      'Identify tool limitations',
    ],
    reflectionQuestion: 'Which tool produced the most valuable output? Which tool failed or was skipped?',
    completed: false,
    order: 4,
  },
  {
    id: '5',
    title: 'Writing Effective Instructions',
    description: 'Master prompt engineering for agents: role, context, task, constraints, and output format.',
    objective: 'Write prompts that produce reliable, structured, and actionable agent outputs.',
    action: 'Use the Prompt Builder in Agent Studio. Compare a vague prompt vs a structured prompt for the same task.',
    expectedResult: 'You can transform ambiguous requests into precise agent instructions.',
    checklist: [
      'Use role, context, task, constraints, output format',
      'Compare vague vs structured prompt results',
      'Identify prompt failure modes',
    ],
    reflectionQuestion: 'What specific changes to your prompt produced the biggest improvement?',
    completed: false,
    order: 5,
  },
  {
    id: '6',
    title: 'Executing Agent Workflows',
    description: 'Run multi-step workflows and observe the agent\'s autonomous execution toward a goal.',
    objective: 'Understand how the agent chains tools, maintains state, and works toward completion without step-by-step prompting.',
    action: 'Execute a full comparison workflow. Watch the real-time execution log.',
    expectedResult: 'You can anticipate the workflow steps and identify where the agent might stall.',
    checklist: [
      'Observe multi-step execution',
      'Note autonomous decisions',
      'Identify continuation triggers',
    ],
    reflectionQuestion: 'At what point did the agent need human input? Could the prompt have prevented this?',
    completed: false,
    order: 6,
  },
  {
    id: '7',
    title: 'Reviewing Agent Trajectories',
    description: 'Learn to inspect the complete execution trace: reasoning, tool calls, results, decisions, and validations.',
    objective: 'Develop the skill to read an agent\'s "thought process" and verify correctness at each step.',
    action: 'Open the Trajectory Viewer for a completed run. Annotate each step as correct/uncertain/incorrect.',
    expectedResult: 'You can audit an agent run and produce a step-by-step correctness assessment.',
    checklist: [
      'Read full trajectory',
      'Annotate step correctness',
      'Identify hallucination points',
    ],
    reflectionQuestion: 'Where did the agent make assumptions vs use provided data?',
    completed: false,
    order: 7,
  },
  {
    id: '8',
    title: 'Diagnosing Failures',
    description: 'Classify failures by root cause: Context (missing/wrong info), Workspace (tool error), Instructions (ambiguous prompt), or Brain (reasoning error).',
    objective: 'Systematically diagnose why an agent produced an incorrect or suboptimal result.',
    action: 'Use the Failure Classifier in Experiment Lab. Tag each issue in Run 1 with a root cause category.',
    expectedResult: 'You can produce a root-cause analysis with specific, actionable classifications.',
    checklist: [
      'Classify each failure',
      'Distinguish context vs instruction vs tool vs reasoning',
      'Prioritize fixes',
    ],
    reflectionQuestion: 'Which failure category was most common? Which was hardest to detect?',
    completed: false,
    order: 8,
  },
  {
    id: '9',
    title: 'Optimising Agent Performance',
    description: 'Iteratively improve the agent by modifying prompts, adding context, fixing tool issues, or adjusting constraints.',
    objective: 'Apply targeted fixes based on root-cause analysis and measure improvement.',
    action: 'Modify the prompt/context from Run 1 based on your diagnosis. Execute Run 2 and compare.',
    expectedResult: 'Run 2 shows measurable improvement on the identified failure modes.',
    checklist: [
      'Implement targeted fixes',
      'Execute Run 2',
      'Measure improvement',
    ],
    reflectionQuestion: 'What was the single most effective change? What would you try next?',
    completed: false,
    order: 9,
  },
  {
    id: '10',
    title: 'Comparing Experiments',
    description: 'Side-by-side comparison of runs: inputs, outputs, trajectories, and outcomes.',
    objective: 'Quantify and articulate the differences between experiment runs using structured comparison.',
    action: 'Use the Comparison View in Experiment Lab. Document specific improvements and remaining gaps.',
    expectedResult: 'A structured comparison report with evidence-based claims.',
    checklist: [
      'Compare prompts and context',
      'Compare outputs and scores',
      'Document remaining limitations',
    ],
    reflectionQuestion: 'If you had a Run 3, what would you change?',
    completed: false,
    order: 10,
  },
  {
    id: '11',
    title: 'Preparing the Defence',
    description: 'Synthesize your learning into a structured capstone record: objectives, methods, results, failures, fixes, and reflection.',
    objective: 'Produce a complete Evidence & Defence document ready for assessment.',
    action: 'Complete the Evidence & Defence form. Export as PDF/Markdown.',
    expectedResult: 'A comprehensive, honest record of your agentic learning journey.',
    checklist: [
      'Document objectives and sources',
      'Record Run 1 and Run 2',
      'Classify failures and fixes',
      'Write personal reflection',
      'Export final report',
    ],
    reflectionQuestion: 'What is the most important thing you learned about directing AI agents?',
    completed: false,
    order: 11,
  },
];

export const ASSESSMENT_STAGES = [
  {
    id: 1,
    title: 'Understand the Agent',
    durationMinutes: 3,
    objective: 'Explore the Workflow Explorer and identify the four components: Brain, Memory, Workspace, Feedback Loop.',
    instructions: [
      'Open the Workflow Explorer tab',
      'Click each component (Brain, Memory, Workspace, Feedback Loop)',
      'Read the description and note the role of each',
      'Answer: What does each component contribute?',
    ],
    checklist: [
      'Viewed Brain component',
      'Viewed Memory component',
      'Viewed Workspace component',
      'Viewed Feedback Loop component',
      'Can explain each role',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 2,
    title: 'Prepare Context',
    durationMinutes: 3,
    objective: 'Curate the context package for the treadmill comparison task.',
    instructions: [
      'Open Agent Studio → Context Panel',
      'Review available documents (KRA rates, HS codes, PVoC zones, product catalog)',
      'Select relevant documents for a China-origin treadmill import',
      'Note any missing information you would need from a real supplier',
    ],
    checklist: [
      'Selected KRA fee structure',
      'Selected HS code reference',
      'Selected PVoC zone for China',
      'Selected product specifications',
      'Identified missing supplier data',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 3,
    title: 'Write Initial Instructions',
    durationMinutes: 4,
    objective: 'Write a structured prompt for the treadmill comparison task using the prompt template.',
    instructions: [
      'Open Agent Studio → Prompt Builder',
      'Use the template: Role, Context, Task, Constraints, Output Format',
      'Write a prompt comparing Option A vs B for commercial gym use',
      'Include: landed cost, compliance, durability, warranty, parts availability',
      'Save as "Run 1 Prompt"',
    ],
    checklist: [
      'Defined role',
      'Provided context',
      'Specified task clearly',
      'Set constraints (budget, usage)',
      'Defined output format',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 4,
    title: 'Execute Run 1',
    durationMinutes: 5,
    objective: 'Run the agent with your initial prompt and observe the execution.',
    instructions: [
      'Click "Execute Agent" in Agent Studio',
      'Watch the real-time execution log',
      'Note any tool calls, pauses, or errors',
      'Wait for completion',
      'Review the final output',
    ],
    checklist: [
      'Execution started',
      'Observed tool calls',
      'Noted any errors/uncertainties',
      'Run completed',
      'Output reviewed',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 5,
    title: 'Review and Diagnose',
    durationMinutes: 5,
    objective: 'Analyze Run 1 output and trajectory. Classify every issue by root cause.',
    instructions: [
      'Open Experiment Lab → Run 1 details',
      'Read the full trajectory (reasoning, tool calls, results)',
      'Compare output to expected results',
      'For each issue, classify: Context / Workspace / Instructions / Brain',
      'Document findings in the Failure Classifier',
    ],
    checklist: [
      'Read full trajectory',
      'Identified all issues',
      'Classified each by root cause',
      'Documented in Failure Classifier',
      'Prioritized fixes for Run 2',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 6,
    title: 'Modify and Execute Run 2',
    durationMinutes: 5,
    objective: 'Apply fixes and run the agent again.',
    instructions: [
      'Modify prompt/context based on diagnosis',
      'Save as "Run 2 Prompt"',
      'Execute agent',
      'Observe execution - note differences from Run 1',
      'Review Run 2 output',
    ],
    checklist: [
      'Applied context fixes',
      'Applied prompt fixes',
      'Executed Run 2',
      'Observed execution differences',
      'Run 2 completed',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 7,
    title: 'Compare Results',
    durationMinutes: 3,
    objective: 'Side-by-side comparison of Run 1 and Run 2.',
    instructions: [
      'Open Experiment Lab → Comparison View',
      'Compare prompts, context, outputs, scores',
      'Document specific improvements',
      'Document remaining limitations',
      'Note any regressions',
    ],
    checklist: [
      'Compared prompts',
      'Compared context',
      'Compared outputs',
      'Documented improvements',
      'Documented remaining gaps',
    ],
    notes: '',
    completed: false,
  },
  {
    id: 8,
    title: 'Reflection and Defence',
    durationMinutes: 2,
    objective: 'Complete the Evidence & Defence record.',
    instructions: [
      'Open Evidence & Defence tab',
      'Fill all sections: objectives, sources, runs, failures, fixes, comparison, reflection',
      'Export the report',
      'Verify completeness against checklist',
    ],
    checklist: [
      'Objectives documented',
      'Sources listed',
      'Run 1 recorded',
      'Failures classified',
      'Fixes documented',
      'Run 2 recorded',
      'Comparison complete',
      'Reflection written',
      'Report exported',
    ],
    notes: '',
    completed: false,
  },
];

export function calculateLandedCost(
  fobUSD: number,
  freightUSD: number,
  insuranceRate: number,
  exchangeRate: number,
  qty: number = 1
): { usd: Record<string, number>; kes: Record<string, number> } {
  const fob = fobUSD * qty;
  const freight = freightUSD * qty;
  const cif = fob + freight;
  const insurance = cif * insuranceRate;
  const cifWithInsurance = cif + insurance;
  
  const importDuty = cifWithInsurance * KRA_RATES.importDuty;
  const vatBase = cifWithInsurance + importDuty;
  const vat = vatBase * KRA_RATES.vat;
  const idf = Math.max(cifWithInsurance * KRA_RATES.idf, 5000 / exchangeRate);
  const rdl = cifWithInsurance * KRA_RATES.rdl;
  
  const totalUSD = cifWithInsurance + importDuty + vat + idf + rdl;
  const totalKES = totalUSD * exchangeRate;
  
  return {
    usd: {
      fob,
      freight,
      insurance,
      cif: cifWithInsurance,
      importDuty,
      vat,
      idf,
      rdl,
      total: totalUSD,
    },
    kes: {
      fob: fob * exchangeRate,
      freight: freight * exchangeRate,
      insurance: insurance * exchangeRate,
      cif: cifWithInsurance * exchangeRate,
      importDuty: importDuty * exchangeRate,
      vat: vat * exchangeRate,
      idf: idf * exchangeRate,
      rdl: rdl * exchangeRate,
      total: totalKES,
    },
  };
}

export function checkCompliance(spec: TreadmillSpec): ComplianceCheck {
  const flags: string[] = [];
  const missingDocs: string[] = [];
  const requiredDocs = [
    'Commercial Invoice',
    'Packing List',
    'Bill of Lading / Airway Bill',
    'Certificate of Conformity (CoC)',
    'Import Declaration Form (IDF)',
    'Free Sale Certificate',
  ];
  
  // Check HS code
  const hsValid = spec.hsCode in HS_CODES;
  if (!hsValid) flags.push(`Invalid HS code: ${spec.hsCode}`);
  
  // Check PVoC requirement
  const countryToZone = {
    cn: 'china',
    ae: 'uae',
    in: 'india',
    jp: 'japan',
    de: 'germany',
    gb: 'uk',
    us: 'usa',
  } as const;
  const countryKey = spec.originCountry.trim().toLowerCase();
  const zoneKey = countryKey in PVOC_ZONES
    ? countryKey as keyof typeof PVOC_ZONES
    : countryToZone[countryKey as keyof typeof countryToZone] ?? 'other';
  const pvocRequired = !PVOC_ZONES[zoneKey].includes('Destination Inspection');
  if (pvocRequired) {
    requiredDocs.push('PVoC Certificate of Conformity');
  } else {
    flags.push('Destination inspection required (no PVoC arrangement)');
    requiredDocs.push('Destination Inspection Application');
  }
  
  // Check for missing docs (simulate)
  if (spec.originCountry === 'CN') {
    missingDocs.push('PVoC Certificate of Conformity (to be obtained from PVoC contractor)');
    missingDocs.push('Free Sale Certificate (from manufacturer)');
  }
  
  return {
    hsCode: spec.hsCode,
    hsCodeValid: hsValid,
    pvocRequired,
    destinationInspectionRequired: !pvocRequired,
    requiredDocuments: requiredDocs,
    missingDocuments: missingDocs,
    complianceFlags: flags,
    riskLevel: flags.length > 0 || missingDocs.length > 2 ? 'high' : missingDocs.length > 0 ? 'medium' : 'low',
  };
}

export function scoreComparison(a: TreadmillSpec, b: TreadmillSpec, usage: 'home' | 'commercial' = 'commercial') {
  const score = (valA: number, valB: number, higherBetter: boolean = true) => {
    if (valA === valB) return { a: 5, b: 5 };
    const better = higherBetter ? (valA > valB ? 'a' : 'b') : (valA < valB ? 'a' : 'b');
    const ratio = higherBetter ? Math.min(valA, valB) / Math.max(valA, valB) : Math.max(valA, valB) / Math.min(valA, valB);
    const base = 5 + (better === 'a' ? 1 : -1) * (1 - ratio) * 5;
    return { a: better === 'a' ? Math.round(10 - base) : Math.round(base), b: better === 'b' ? Math.round(10 - base) : Math.round(base) };
  };
  
  const partsScore = { excellent: 10, good: 7, fair: 4, poor: 1 };
  
  return {
    durability: score(a.motorHP, b.motorHP),
    warranty: score(a.warrantyYears, b.warrantyYears),
    partsAvailability: score(partsScore[a.partsAvailability], partsScore[b.partsAvailability]),
    cost: score(a.priceUSD, b.priceUSD, false),
    commercialSuitability: score(a.maxUserWeight, b.maxUserWeight),
  };
}
