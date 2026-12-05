import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { isAgentRequestAllowed } from '@/lib/agent-request-access';

const workspaces = {
  'import-operations': { title: 'Import Operations', description: 'Shipment rows, import notes, and unresolved client ownership.' },
  'supplier-review': { title: 'Supplier Review', description: 'Supplier evidence and open procurement questions.' },
  'agent-development': { title: 'Agent Development', description: 'A clean workspace for agent-created plans and notes.' },
} as const;

export async function GET(request: Request) {
  if (!isAgentRequestAllowed(request)) return NextResponse.json({ error: 'Workspace fixtures are available only in the configured live-lab deployment or on localhost.' }, { status: 403 });

  const entries = await Promise.all(Object.entries(workspaces).map(async ([id, workspace]) => {
    const root = path.join(process.cwd(), 'workspaces', id);
    const files = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && !entry.isSymbolicLink() && !entry.name.startsWith('.'))
      .filter((entry) => ['.md', '.txt', '.csv', '.json'].includes(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort();
    return { id, ...workspace, files };
  }));
  const memoryRoot = path.join(process.cwd(), 'workspaces', '_memory');
  const memoryFiles = (await readdir(memoryRoot, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.isSymbolicLink() && !entry.name.startsWith('.'))
    .map(async (entry) => ({ name: entry.name, bytes: (await stat(path.join(memoryRoot, entry.name))).size }))
    .filter(Boolean);

  return NextResponse.json({ workspaces: entries, memoryFiles: await Promise.all(memoryFiles), hasServerKey: process.env.NODE_ENV !== 'production' && Boolean(process.env.OPENAI_API_KEY) });
}
