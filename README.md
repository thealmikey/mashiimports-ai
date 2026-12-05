# MashiImports AI Learning Platform

## Run the local agent server

```bash
npm install
npm run dev
```

Open [http://localhost:3000/lab](http://localhost:3000/lab). The Agent Lab sends each run to the OpenAI API through a bounded server-side tool loop and uses the selected fixture workspace.

## Run the agent exercises without an API key

Open [`agent-exercises/RUN-ALL.md`](agent-exercises/RUN-ALL.md) and paste its ready-to-run instruction into the AI agent you are already using. The exercise pack provides five A/B pairs, separate system prompts, imagined user interactions, automated tasks, workspace manifests, isolated fixtures, and output/audit locations. These runs use the host AI agent and do not call the app's OpenAI endpoint. The PDF-enabled B case includes a real local PDF tool; the source-constraint comparison records web search only if the host actually has and uses that tool.

Provide a key in the run form, or create `.env.local` in this directory:

```dotenv
OPENAI_API_KEY=sk-your-key
```

`.env.local` is ignored by Git. The server uses that key only for provider requests. A key entered in the form remains in page memory between runs so you can compare experiments; it is excluded from browser run history and audit exports, and is lost on reload or when you press Clear key. Never commit API keys.

## Learning boundaries

- Start with one of the Guided Agent Experiments on the overview page: memory, instruction revision, context, PDF workspace capability, or company-only source constraints. Each pair holds its other settings constant and can be switched in the lab without re-entering the key.
- The navigation keeps Guided Demos and the Local Agent Lab reachable from every page.
- Run one-lever-at-a-time experiments across operator instructions, selected context files, and workspace tools/permissions.
- Label runs and compare any two side by side; the comparison marks which lever changed and shows output, inspected files, tool calls, and changed-item counts.
- Fixture workspaces are under `workspaces/` and can be freely extended with local example files.
- Explicit durable memory lives in `workspaces/_memory/*.md`. Select memory files and enable the read tool to let the agent retrieve them. Memory can only be changed through the separate append permission, and the agent is instructed to append only when the operator asks it to remember a learning.
- The app agent can only read selected files in the chosen workspace. It can create or update `.md`, `.txt`, `.csv`, and `.json` files only after workspace write access and the corresponding tools are enabled; a separate PDF tool creates downloadable `.pdf` reports when configured.
- File tools cannot delete files, run shell commands, or edit application source. Agent-created artifacts are saved inside the selected workspace.
- Each run records files actually read, tool attempts and results, exact file/CSV row changes, the decision summary, created artifacts, stop status, and reported uncertainties. Run history is stored in this browser; export an audit JSON to keep a separate copy.
- The Vercel live-lab learning deployment accepts same-origin HTTPS requests only when explicitly configured as `live-lab` and requires each visitor's own key. Do not configure a shared OpenAI server key there. Hosted runs use an isolated workspace copy, return created artifacts to the browser, and save explicit text-memory updates in that browser for later runs; they do not change deployed fixtures or create shared audit history.
- For the two Vercel versions, follow [`VERCEL-DEPLOYMENTS.md`](VERCEL-DEPLOYMENTS.md). The saved-examples deployment includes the reviewed run logs and verified PDF fixture; the live-lab deployment opens directly in the hosted read-only lab.

The sample import and supplier records are learning fixtures, not verified operational or regulatory data.
