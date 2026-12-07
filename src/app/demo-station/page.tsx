import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DemoStationClient } from './DemoStationClient';

const runIds = ['memory', 'instructions', 'context', 'workspace', 'source-constraints'];

async function readRun(pair: string, side: 'A' | 'B') {
  try {
    return await readFile(path.join(process.cwd(), 'agent-exercises', pair, side, 'workspace', 'outputs', 'run-result.md'), 'utf8');
  } catch {
    return null;
  }
}

export default async function DemoStationPage() {
  const runResults = Object.fromEntries(await Promise.all(runIds.map(async (pair) => [
    pair,
    await Promise.all([readRun(pair, 'A'), readRun(pair, 'B')]),
  ]))) as Record<string, [string | null, string | null]>;

  return <DemoStationClient runResults={runResults} />;
}
