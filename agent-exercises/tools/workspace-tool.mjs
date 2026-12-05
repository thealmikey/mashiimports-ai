import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const exercisesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [scenarioArg, action, filename] = process.argv.slice(2);
const scenarioRoot = path.resolve(process.cwd(), scenarioArg ?? '');
if (!scenarioRoot.startsWith(`${exercisesRoot}${path.sep}`)) {
  console.error(JSON.stringify({ status: 'failed', error: 'Scenario must be inside agent-exercises/.' }));
  process.exit(2);
}

const config = JSON.parse(await readFile(path.join(scenarioRoot, 'CONFIG.json'), 'utf8'));
const workspaceRoot = path.join(scenarioRoot, 'workspace');
const selected = new Set(config.workspace.selected_context_files);
const memorySelected = new Set([...selected].filter((item) => item.startsWith('memory/')));
const readableSelected = new Set([...selected].filter((item) => item.startsWith('company/')));

try {
  let result;
  let input = {};
  if (action === 'list_workspace_files') {
    result = await Promise.all([...selected].map(async (item) => {
      try {
        const info = await lstat(path.join(workspaceRoot, item));
        return info.isFile() && !info.isSymbolicLink() ? item : null;
      } catch { return null; }
    })).then((items) => items.filter(Boolean));
  } else if (action === 'list_memory_files') {
    result = [...memorySelected].map((item) => item.slice('memory/'.length));
  } else if (action === 'read_file' || action === 'read_memory_file') {
    if (!filename || path.basename(filename) !== filename) throw new Error('Provide one top-level filename.');
    const relative = action === 'read_memory_file' ? `memory/${filename}` : `company/${filename}`;
    const allowed = action === 'read_memory_file' ? memorySelected : readableSelected;
    if (!allowed.has(relative)) throw new Error(`File is not selected in this run: ${relative}`);
    const absolute = path.join(workspaceRoot, relative);
    const info = await lstat(absolute);
    if (!info.isFile() || info.isSymbolicLink() || info.size > 24_000) throw new Error('File must be a regular file within the 24,000-byte limit.');
    input = { filename };
    result = { filename: relative, content: await readFile(absolute, 'utf8') };
  } else {
    throw new Error(`Unsupported workspace tool: ${action ?? '(missing)'}`);
  }

  console.log(JSON.stringify({ tool: action, status: 'succeeded', input, result }));
} catch (error) {
  console.log(JSON.stringify({ tool: action ?? '(missing)', status: 'failed', input: filename ? { filename } : {}, result: error instanceof Error ? error.message : 'Unknown error' }));
  process.exit(1);
}
