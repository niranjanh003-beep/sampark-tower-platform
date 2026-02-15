# CodeGPT / OpenAI Extension Setup

This file documents recommended VS Code extensions and minimal steps to install and configure a CodeGPT-style assistant in this workspace.

## Recommended extensions
- OpenAI (marketplace id: `openai.openai-vscode`) — official OpenAI extension for VS Code.
- GitHub Copilot (marketplace id: `GitHub.copilot`) — optional AI coding assistant.

Note: There are several community "CodeGPT" extensions in the marketplace. Search for "CodeGPT" in the Extensions view to pick one you prefer.

## Install (CLI)
Run these in a terminal to install the two recommended extensions:

```bash
code --install-extension openai.openai-vscode
code --install-extension GitHub.copilot
```

## Configure OpenAI API key (recommended)
Prefer storing your API key in an environment variable rather than committing it to the repo.

PowerShell (current session):

```powershell
$env:OPENAI_API_KEY = "sk-REPLACE_WITH_YOUR_KEY"
```

To persist the key, add it in Windows Environment Variables (System Settings) or use a secret manager.

Some extensions also accept the key in workspace settings (not recommended). If you must, add to `.vscode/settings.json` (DO NOT COMMIT):

```json
{
  "openai.apiKey": "sk-REPLACE_WITH_YOUR_KEY"
}
```

## Using the extension
- Open the Command Palette (Ctrl+Shift+P) and search for commands like "OpenAI: ..." or "CodeGPT: ..." depending on the extension you installed.
- For Copilot, follow the sign-in prompts in the extension UI.

## Security & costs
- Treat API keys as secrets. Do not commit keys to Git.
- Using the OpenAI API may incur costs; monitor usage in your OpenAI dashboard.

## Next steps I can do for you
- Add a `.vscode/settings.json` with safe placeholder values (I will avoid adding real keys).
- Detect and configure a specific CodeGPT extension if you name it.
- Scaffold an in-repo chat UI or a smaller CLI for local usage.

Tell me which next step you want me to take.