import { z } from 'zod';

export const TreadmillSpecSchema = z.object({
  model: z.string(),
  brand: z.string(),
  motorHP: z.number(),
  beltWidth: z.number(),
  beltLength: z.number(),
  maxSpeed: z.number(),
  inclineRange: z.string(),
  programs: z.number(),
  maxUserWeight: z.number(),
  warrantyYears: z.number(),
  partsAvailability: z.enum(['excellent', 'good', 'fair', 'poor']),
  priceUSD: z.number(),
  originCountry: z.string(),
  hsCode: z.string().default('9506.91'),
});

export const LandedCostSchema = z.object({
  fob: z.number(),
  freight: z.number(),
  insurance: z.number(),
  cif: z.number(),
  importDuty: z.number(),
  vat: z.number(),
  idf: z.number(),
  rdl: z.number(),
  totalLandedCost: z.number(),
  currency: z.string().default('KES'),
  exchangeRate: z.number(),
});

export const ComplianceCheckSchema = z.object({
  hsCode: z.string(),
  hsCodeValid: z.boolean(),
  pvocRequired: z.boolean(),
  destinationInspectionRequired: z.boolean(),
  requiredDocuments: z.array(z.string()),
  missingDocuments: z.array(z.string()),
  complianceFlags: z.array(z.string()),
  riskLevel: z.enum(['low', 'medium', 'high']),
});

export const ComparisonResultSchema = z.object({
  optionA: TreadmillSpecSchema,
  optionB: TreadmillSpecSchema,
  landedCostA: LandedCostSchema,
  landedCostB: LandedCostSchema,
  complianceA: ComplianceCheckSchema,
  complianceB: ComplianceCheckSchema,
  scores: z.object({
    durability: z.object({ a: z.number(), b: z.number() }),
    warranty: z.object({ a: z.number(), b: z.number() }),
    partsAvailability: z.object({ a: z.number(), b: z.number() }),
    cost: z.object({ a: z.number(), b: z.number() }),
    commercialSuitability: z.object({ a: z.number(), b: z.number() }),
  }),
  recommendation: z.enum(['A', 'B', 'neither']),
  reasoning: z.string(),
});

export const AgentStepSchema = z.object({
  id: z.string(),
  type: z.enum(['reasoning', 'tool_call', 'tool_result', 'decision', 'validation']),
  timestamp: z.string(),
  content: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const RunAuditSchema = z.object({
  executionMode: z.enum(['demo', 'live']),
  levers: z.object({
    instructions: z.object({ version: z.string(), prompt: z.string() }),
    context: z.object({ selected: z.array(z.string()), consulted: z.array(z.string()) }),
    workspace: z.object({
      environment: z.string(),
      permissions: z.array(z.string()),
      availableTools: z.array(z.string()),
      invokedTools: z.array(z.string()),
      connectedApps: z.array(z.string()),
    }),
  }),
  selectedContext: z.array(z.string()),
  blockers: z.array(z.string()),
  inspectedSources: z.array(z.object({ name: z.string(), location: z.string(), purpose: z.string() })),
  toolCalls: z.array(z.object({
    tool: z.string(),
    method: z.string(),
    input: z.string(),
    result: z.string(),
    status: z.enum(['succeeded', 'failed']),
    attempts: z.number().int().nonnegative(),
    recovery: z.string().optional(),
  })),
  changes: z.array(z.object({
    target: z.string(),
    operation: z.string(),
    count: z.number().int().nonnegative(),
    before: z.string(),
    after: z.string(),
    rows: z.array(z.object({ rowId: z.string(), before: z.string(), after: z.string() })),
  })),
  decisions: z.array(z.object({ summary: z.string(), method: z.string(), evidence: z.array(z.string()) })),
  stop: z.object({ reason: z.string(), goalMet: z.boolean(), autonomous: z.boolean(), unfinished: z.array(z.string()) }),
  created: z.array(z.object({ name: z.string(), location: z.string(), persisted: z.boolean() })),
  uncertainties: z.array(z.object({ question: z.string(), impact: z.string(), recordRef: z.string().optional(), responsibleOwner: z.string().nullable() })),
});

export const ExperimentRunSchema = z.object({
  id: z.string(),
  experimentId: z.string(),
  runNumber: z.number(),
  prompt: z.string(),
  contextVersion: z.string(),
  status: z.enum(['pending', 'running', 'completed', 'failed']),
  startedAt: z.string(),
  completedAt: z.string().optional(),
  steps: z.array(AgentStepSchema),
  output: ComparisonResultSchema.optional(),
  audit: RunAuditSchema.optional(),
  errors: z.array(z.string()).default([]),
});

export const ExperimentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  runs: z.array(ExperimentRunSchema),
  currentRun: z.number(),
  learningNotes: z.string().default(''),
});

export const LearningModuleSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  objective: z.string(),
  action: z.string(),
  expectedResult: z.string(),
  checklist: z.array(z.string()),
  reflectionQuestion: z.string(),
  completed: z.boolean(),
  order: z.number(),
});

export const AssessmentStageSchema = z.object({
  id: z.number(),
  title: z.string(),
  durationMinutes: z.number(),
  objective: z.string(),
  instructions: z.array(z.string()),
  checklist: z.array(z.string()),
  notes: z.string().default(''),
  completed: z.boolean().default(false),
});

export type TreadmillSpec = z.infer<typeof TreadmillSpecSchema>;
export type LandedCost = z.infer<typeof LandedCostSchema>;
export type ComplianceCheck = z.infer<typeof ComplianceCheckSchema>;
export type ComparisonResult = z.infer<typeof ComparisonResultSchema>;
export type AgentStep = z.infer<typeof AgentStepSchema>;
export type RunAudit = z.infer<typeof RunAuditSchema>;
export type ExperimentRun = z.infer<typeof ExperimentRunSchema>;
export type Experiment = z.infer<typeof ExperimentSchema>;
export type LearningModule = z.infer<typeof LearningModuleSchema>;
export type AssessmentStage = z.infer<typeof AssessmentStageSchema>;

export const KRA_RATES = {
  importDuty: 0.25,
  vat: 0.16,
  idf: 0.0225,
  rdl: 0.015,
  effectiveDate: '2024-01-01',
  source: 'KRA/EAC CET 2024 - Project Assumption (Verify Current Rates)',
} as const;

export const HS_CODES = {
  '9506.91': 'Cardiovascular equipment (treadmills, ellipticals, stationary bikes)',
} as const;

export const PVOC_ZONES = {
  china: 'Zone 1 - PVoC Required',
  uae: 'Zone 2 - PVoC Required',
  india: 'Zone 3 - PVoC Required',
  japan: 'Zone 4 - PVoC Required',
  germany: 'Zone 5 - PVoC Required',
  uk: 'Zone 6 - PVoC Required',
  usa: 'Zone 7 - PVoC Required',
  other: 'Zone 8 - Destination Inspection Required',
} as const;
