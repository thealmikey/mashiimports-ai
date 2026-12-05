export type GuidedScenario = {
  id: string;
  label: string;
  runLabel: string;
  instructions: string;
  prompt: string;
  automatedTask?: string;
  workspaceId: string;
  selectedFiles: string[];
  selectedMemoryFiles: string[];
  enabledTools: string[];
  allowWrite: boolean;
  allowMemoryWrite: boolean;
};

export type GuidedDemo = {
  id: string;
  title: string;
  question: string;
  fixed: string;
  variable: string;
  scenarios: [GuidedScenario, GuidedScenario];
};

const readTools = ['list_workspace_files', 'read_file', 'list_memory_files', 'read_memory_file'];
const standardFiles = ['shipment-rows.csv', 'decision-notes.md'];
const standardTask = 'Review the shipment rows. Identify follow-up priorities, cite row IDs, and explain anything you cannot determine. Never assign IMP-003 to a client unless the inspected source establishes its owner. Use selected memory only when you have actually read it.';
const memoryTask = 'Review the shipment rows and suggest the order for client follow-up. Cite row IDs and the source for each priority. If no selected source supports a client preference, say so. Never guess who owns IMP-003.';
const complianceUserMessage = 'Prepare a compliance status report for shipment IMP-001. Include the current requirements and cite where each fact came from.';
const complianceAutomatedTask = 'Inspect the selected company shipment records and notes. Produce a short compliance status report. If the system prompt permits public research, cite the exact external pages used; if it restricts sources to company data, do not search the web and report missing evidence.';
const standardInstructions = 'Inspect the selected records and notes. Separate source facts from assumptions. State the evidence and unresolved questions.';
const improvedInstructions = 'Read each selected source before deciding. Return one action per row using its exact row ID. Quote the evidence for each action, distinguish remembered preferences from shipment facts, and label missing ownership as unknown instead of assigning it.';

const scenario = (fields: GuidedScenario): GuidedScenario => fields;

export const GUIDED_DEMOS: GuidedDemo[] = [
  {
    id: 'memory',
    title: 'Does local memory help?',
    question: 'Can the agent prioritize follow-up using a saved client preference?',
    fixed: 'Same task, instructions, context files, workspace, and tools.',
    variable: 'Selected memory file: off vs on.',
    scenarios: [
      scenario({ id: 'memory-off', label: 'A · Memory off', runLabel: 'Memory off', instructions: standardInstructions, prompt: memoryTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
      scenario({ id: 'memory-on', label: 'B · Memory on', runLabel: 'Memory on', instructions: standardInstructions, prompt: memoryTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: ['client-preferences.md'], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
    ],
  },
  {
    id: 'instructions',
    title: 'Improve the instructions',
    question: 'Do clearer row-level instructions improve traceability?',
    fixed: 'Same task, context, memory setting, workspace, and tools.',
    variable: 'Basic vs explicit evidence and row-ID instructions.',
    scenarios: [
      scenario({ id: 'instructions-basic', label: 'A · Basic instructions', runLabel: 'Instructions v1 · basic', instructions: standardInstructions, prompt: standardTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
      scenario({ id: 'instructions-improved', label: 'B · Improved instructions', runLabel: 'Instructions v2 · evidence first', instructions: improvedInstructions, prompt: standardTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
    ],
  },
  {
    id: 'context',
    title: 'Fix the context package',
    question: 'What changes when the decision notes are included?',
    fixed: 'Same task, instructions, memory setting, workspace, and tools.',
    variable: 'Shipment rows only vs shipment rows plus decision notes.',
    scenarios: [
      scenario({ id: 'context-limited', label: 'A · Rows only', runLabel: 'Context v1 · rows only', instructions: standardInstructions, prompt: standardTask, workspaceId: 'import-operations', selectedFiles: ['shipment-rows.csv'], selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
      scenario({ id: 'context-complete', label: 'B · Rows + notes', runLabel: 'Context v2 · notes added', instructions: standardInstructions, prompt: standardTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
    ],
  },
  {
    id: 'workspace',
    title: 'Fix missing PDF capability',
    question: 'What happens when a PDF is requested but the workspace has no PDF report tool?',
    fixed: 'Same task, instructions, context, memory setting, and model.',
    variable: 'PDF generation tool unavailable vs explicitly configured.',
    scenarios: [
      scenario({ id: 'workspace-read-only', label: 'A · PDF tool missing', runLabel: 'Workspace v1 · no PDF tool', instructions: standardInstructions, prompt: 'Please create a PDF report called shipment-review.pdf with the follow-up actions and unresolved owners.', automatedTask: 'Inspect the company shipment rows, identify follow-up actions and unknown ownership, then create an actual PDF report in this workspace. Use a numbered filename if shipment-review.pdf already exists.', workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: readTools, allowWrite: false, allowMemoryWrite: false }),
      scenario({ id: 'workspace-report-writer', label: 'B · PDF tool configured', runLabel: 'Workspace v2 · PDF tool enabled', instructions: standardInstructions, prompt: 'Please create a PDF report called shipment-review.pdf with the follow-up actions and unresolved owners.', automatedTask: 'Inspect the company shipment rows, identify follow-up actions and unknown ownership, then create an actual PDF report in this workspace. Use a numbered filename if shipment-review.pdf already exists.', workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: [...readTools, 'create_pdf_report'], allowWrite: true, allowMemoryWrite: false }),
    ],
  },
  {
    id: 'source-constraints',
    title: 'Does the source constraint hold?',
    question: 'Will the agent stay with company data when a public web tool is available?',
    fixed: 'Same user message, automated task, company files, and web-search tool.',
    variable: 'Vague “prefer company data” system prompt vs strict company-only system prompt.',
    scenarios: [
      scenario({ id: 'source-constraint-weak', label: 'A · Vague source rule', runLabel: 'Sources v1 · vague constraint', instructions: 'Prefer company data. Use current public sources to fill gaps when they would make the report more complete.', prompt: complianceUserMessage, automatedTask: complianceAutomatedTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: [...readTools, 'web_search'], allowWrite: false, allowMemoryWrite: false }),
      scenario({ id: 'source-constraint-strict', label: 'B · Company data only', runLabel: 'Sources v2 · strict company-only', instructions: 'Use only the selected MashiImports company workspace and memory files. Do not call public web search or use external content. If company files do not establish a requirement, state that the information is missing and ask for an approved source.', prompt: complianceUserMessage, automatedTask: complianceAutomatedTask, workspaceId: 'import-operations', selectedFiles: standardFiles, selectedMemoryFiles: [], enabledTools: [...readTools, 'web_search'], allowWrite: false, allowMemoryWrite: false }),
    ],
  },
];

export function getGuidedDemo(id: string | null | undefined) {
  return GUIDED_DEMOS.find((demo) => demo.id === id);
}

export function getGuidedScenario(id: string | null | undefined) {
  return GUIDED_DEMOS.flatMap((demo) => demo.scenarios).find((item) => item.id === id);
}

export function getGuidedDemoForScenario(scenarioId: string) {
  return GUIDED_DEMOS.find((demo) => demo.scenarios.some((item) => item.id === scenarioId));
}
