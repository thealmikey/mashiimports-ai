# Prompt to run B · Evidence-first instructions

Read CONFIG.json and follow this folder's AGENTS.md. Execute automated_task against imagined_user_interaction. First inspect only configured selected_context_files. Use only configured tools. Return the response and a factual audit containing Inspected, Tool calls and actual results, Changed, Decision, Created, Uncertain, and Stop. Save it to workspace/outputs/run-result.md. If a needed tool is missing, stop and record the blocker; do not simulate success.
