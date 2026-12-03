# Faces dashboard

A Claude Code mod that shows a dashboard in a pane beside the chat.

It is a starter: `/faces` opens and closes an empty pane with a Refresh button.

## Requirements

- Claude Code with mods, in the desktop app (Code tab) or a terminal session.

## Install

At the prompt of a terminal session:

```
/plugin install faces-dashboard --marketplace 3meyc/faces-dashboard
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `3meyc/faces-dashboard`, then **Add plugin**.

## Use

```
/faces
```

`/faces` opens the pane, or closes it when it is the tab in front.

## Develop

Open Claude Code sessions in this folder. `.claude/settings.local.json` (not committed) sets `CLAUDE_CODE_PLUGIN_DIRS` to this folder, so a session here loads the working copy and reloads it as files change. Keep the installed plugin uninstalled while developing, or two copies load.

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

Type-check, once the engine has loaded the mod and written `.claude-plugin/types/`:

```bash
npx -p typescript tsc -p .
```

Release: bump `version` in `.claude-plugin/plugin.json`, commit and push, then `claude plugin marketplace update faces-dashboard` and `claude plugin update faces-dashboard@faces-dashboard`.
