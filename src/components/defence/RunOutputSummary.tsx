import type { ComparisonResult } from '@/types';

export function RunOutputSummary({ output }: { output: ComparisonResult }) {
  return (
    <section className="border-t pt-6" aria-label="Run 1 output summary">
      <h4 className="mb-3 font-medium">Run 1 Output Summary</h4>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-gray-50 p-4 dark:bg-navy-800/50">
          <p className="text-sm font-medium">Recommendation</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {output.recommendation === 'neither' ? 'Neither option' : `Option ${output.recommendation}`}
          </p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4 dark:bg-navy-800/50">
          <p className="text-sm font-medium">Landed Costs (KES/unit)</p>
          <p className="font-mono text-lg">A: {output.landedCostA.totalLandedCost.toLocaleString()}</p>
          <p className="font-mono text-lg">B: {output.landedCostB.totalLandedCost.toLocaleString()}</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm dark:bg-blue-900/30">
        <strong>Reasoning:</strong> {output.reasoning}
      </div>
    </section>
  );
}
