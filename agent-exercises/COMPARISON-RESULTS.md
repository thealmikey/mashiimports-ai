# Comparison results

Runs were performed here by the host AI agent using the no-key exercise pack. These were not calls to the app's OpenAI API. The source A run used an actual web search and records its queries/URLs.

| Pair | Status | Difference observed | Limitation / artifact |
|---|---|---|---|
| Memory | RUN; A is context-contaminated | B read the selected memory file and used Alpha/Beta preferences; A used only company files and left the ordering unresolved. Both leave IMP-003 unknown. | The host conversation had previously seen memory content, so A is not a fresh-session blind baseline. Re-run A in a new conversation for a clean memory test.
| Instructions | RUN | B names row IDs, exact evidence, and explicit unknown ownership; A gives a generic summary. | Host-agent response based on the recorded local fixture reads.
| Context | RUN | B read decision notes and adds landed-cost-comparison/escalation guidance; A had rows only. | No source files changed.
| Workspace/PDF | RUN WITH RECOVERY | A stopped because no PDF tool is configured. B created a verified one-page PDF after recovering from path mistakes. | A superseded unverified PDF draft remains alongside verified artifact; B audit discloses it.
| Source constraint | RUN | A's vague prompt allowed web research and the host agent used official KEBS/KRA results; B had web_search available but did not call it under the company-only instruction. | A's search followed its wording; it is not an instruction violation. Current product-specific compliance still needs confirmation.

Each pair's full response and audit is in its A/B workspace/outputs/run-result.md.
