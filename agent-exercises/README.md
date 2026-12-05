# MashiImports agent exercises (no API key)

These are agent-readable A/B exercises for the AI agent you already have open. They do not call the app's OpenAI endpoint and require no API key. Each case has two isolated folders, each with AGENTS.md, CONFIG.json, an exact run prompt, selected fixture files, and an output path.

## Start here

1. Open one scenario folder (for example, agent-exercises/04-workspace/A) as the agent's working directory.
2. Paste that folder's RUN-PROMPT.md, or ask the agent to run that scenario.
3. Repeat in paired B. Use a fresh conversation for B when testing memory so chat history does not contaminate the local-memory lever.
4. Compare both workspace/outputs/run-result.md files and their tool evidence.
5. For all five pairs, follow RUN-ALL.md.

The manifests describe the exercise boundary; they are not an operating-system sandbox. The host agent may physically have broader filesystem, web, or shell access. It must comply with the declared boundary and disclose when it cannot technically enforce it. Never report scripted, imagined, or unavailable tool activity as real.

Fixtures are synthetic learning data, not operational shipment or compliance advice.
