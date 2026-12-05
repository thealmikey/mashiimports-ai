export type WorkspaceGateInput = {
  contextIds: string[];
  toolIds: string[];
  permissions: string[];
};

const requiredAccess = [
  ['calculate_landed_cost', 'kra-rates', 'Landed cost needs the KRA rates context and calculate_landed_cost tool.'],
  ['check_compliance', 'hs-codes', 'Compliance needs the HS code context and check_compliance tool.'],
  ['check_compliance', 'pvoc-zones', 'Compliance needs the PVoC context and check_compliance tool.'],
  ['compare_products', 'product-catalog', 'Product comparison needs the catalog context and compare_products tool.'],
] as const;

export function getWorkspaceBlockers({ contextIds, toolIds, permissions }: WorkspaceGateInput): string[] {
  const blockers: string[] = [];
  if (!permissions.includes('analyze')) {
    blockers.push('Workspace permission “analyze” is required to calculate, check compliance, and compare.');
  }

  for (const [tool, source, message] of requiredAccess) {
    if (!toolIds.includes(tool) || !contextIds.includes(source)) blockers.push(message);
  }

  return [...new Set(blockers)];
}
