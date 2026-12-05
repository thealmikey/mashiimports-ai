import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const workspaceIds = new Set(['import-operations', 'supplier-review', 'agent-development']);

export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Artifact downloads are local lab only.' }, { status: 404 });
  const host = request.headers.get('host')?.toLowerCase().replace(/:\d+$/, '');
  if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(host ?? '')) return NextResponse.json({ error: 'Localhost only.' }, { status: 403 });
  const url = new URL(request.url);
  const workspace = url.searchParams.get('workspace') ?? '';
  const filename = url.searchParams.get('filename') ?? '';
  if (!workspaceIds.has(workspace) || path.basename(filename) !== filename || !/^[A-Za-z0-9._-]{1,120}\.pdf$/i.test(filename)) {
    return NextResponse.json({ error: 'Unknown workspace or PDF artifact.' }, { status: 400 });
  }
  try {
    const file = path.join(process.cwd(), 'workspaces', workspace, filename);
    const info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink() || info.size > 1_000_000) return NextResponse.json({ error: 'Artifact is unavailable.' }, { status: 404 });
    return new NextResponse(await readFile(file), {
      headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${filename}"`, 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ error: 'Artifact not found.' }, { status: 404 });
  }
}
