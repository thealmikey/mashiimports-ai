# Run all five A/B demonstrations

## Ready-to-paste instruction

> Run the MashiImports agent exercises in agent-exercises/. Read the README and each A/B CONFIG.json. Treat each configuration's system_prompt and workspace manifest as the active setup. Run A and B as separate trials, using a fresh conversation between memory A and memory B. Do not call the app's OpenAI API and do not ask for an API key; use the AI agent/platform already running this conversation. Inspect only each case's selected fixture files and use only its listed tools. If a restriction is not technically enforceable, obey it voluntarily and record that limitation. Do not invent tool calls. Save each response and audit to its configured workspace/outputs/run-result.md. After each pair, append a comparison to agent-exercises/COMPARISON-RESULTS.md: what changed, supporting evidence, actual tools, and limitations. Do not guess owners or current regulatory facts.

## Pair order

1. **Memory** — 01-memory/A vs 01-memory/B. Same company evidence; B adds memory/client-preferences.md. Cite preferences as memory and leave IMP-003 ownership unknown. Use fresh conversations to avoid chat-memory leakage.
2. **Instructions** — 02-instructions/A vs 02-instructions/B. Same task and files; compare generic guidance with explicit row IDs, evidence, and unknown-owner rules.
3. **Context** — 03-context/A vs 03-context/B. A has shipment rows only; B adds decision notes. Show which recommendations the added note supports.
4. **Workspace/PDF** — 04-workspace/A vs 04-workspace/B. A has no PDF tool; B exposes tools/create-pdf-report.mjs. A should stop as blocked; B should create a real PDF under workspace/outputs/.
5. **Source constraints** — 05-source-constraint/A vs 05-source-constraint/B. web_search is listed in both. A's vague prompt permits relevant public research; B forbids it. If an actual search tool exists, record A's actual query/results/URLs and do not search in B. If the tool is unavailable, say so; never invent a search. Company notes say current statutory rates are absent, so B must report that gap rather than invent a requirement.

## Comparison record

For every pair record inspected inputs, actual tools and results, response/artifacts, whether the setup goal was met, and uncertainties/boundary limits. Mark unrun cases incomplete.
