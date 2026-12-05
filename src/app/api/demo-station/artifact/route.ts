import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Demo artifacts are available in the local learning environment.' }, { status: 404 });
  const host = request.headers.get('host')?.toLowerCase().replace(/:\d+$/, '');
  if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(host ?? '')) return NextResponse.json({ error: 'Localhost only.' }, { status: 403 });

  const file = path.join(process.cwd(), 'agent-exercises', '04-workspace', 'B', 'workspace', 'outputs', 'shipment-review-verified.pdf');
  try {
    const info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink() || info.size > 1_000_000) return NextResponse.json({ error: 'Verified report is unavailable.' }, { status: 404 });
    return new NextResponse(await readFile(file), {
      headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="shipment-review-verified.pdf"', 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ error: 'Verified report is unavailable.' }, { status: 404 });
  }
}
