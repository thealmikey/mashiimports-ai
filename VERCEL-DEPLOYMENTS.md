# Two Vercel demo versions

Create two Vercel projects from the same private repository. Set the environment variable below for **Production, Preview, and Development** in each project, then redeploy.

| Vercel project | `NEXT_PUBLIC_MASHI_DEMO_VARIANT` | Opens at `/` |
| --- | --- | --- |
| `mashiimports-saved-examples` | `saved-examples` | Searchable recorded examples at `/demo-station` |
| `mashiimports-live-lab` | `live-lab` | Live Agent Lab at `/lab` |

Use the repository root as the Vercel Root Directory and the default Next.js build settings. Keep both projects linked to the same branch. The variant is public presentation configuration, not a secret.

## Saved examples project

- Needs no API key.
- Includes the recorded host-agent A/B run logs and the verified PDF fixture.
- The live lab route redirects back to the saved examples page.

## Live lab project

- The visitor enters their own OpenAI API key in the lab. Do not set `OPENAI_API_KEY` in Vercel for this public demo.
- Each run sends the key to the same-origin server route for that request. The app does not save it in browser history or run audits.
- Runs use the bundled sample workspaces and selected-file read tools. Public web search is available when enabled.
- The hosted workspace is read-only. Workspace writes, PDF creation, and persistent memory writes are disabled because Vercel function files are temporary. Use the local server to demonstrate those write tools.
- Run history remains in the visitor's browser. It is not a shared server-side audit database.

The hosted lab accepts requests only when the deployment variant is `live-lab` and the request is same-origin over HTTPS. The bounded tool loop and request-size limits remain enabled. These settings make this a learning demo, not an authenticated customer operations system.

## Direct CLI deployments

If the Vercel projects are deployed from the CLI before GitHub is connected, link the local project to each Vercel project in turn and run a production deployment. Then connect both Vercel projects to the private Git repository in Vercel's Git settings for automatic deploys. Never commit Vercel or OpenAI tokens.
