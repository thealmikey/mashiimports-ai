# Run audit record

- **Inspected:** exact files/records actually read and evidence returned.
- **Tool calls:** tool name, exact input, actual result, status, and retries/recovery. Never invent a call.
- **Changed:** exact targets and before/after values or counts.
- **Decision:** choice, short reasoning, and evidence.
- **Created:** saved artifact and exact path.
- **Uncertain:** unresolved question, impact, and owner as unknown when unrecorded.
- **Stop:** why the run stopped and whether the task was met.

Label unavailable tools and unperformed actions as such. Distinguish host filesystem reads from named workspace-tool calls.
