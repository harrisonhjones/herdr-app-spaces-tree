# herdr-app-spaces-tree

A [herdr-app](https://herdr.dev/) mod that replaces the sidebar's Spaces list with a tree: each space's tabs listed under it, spaces named `group/name` gathered under foldable group headings, and a status dot on every tab.

![Spaces tree in the sidebar](preview.png)

## What it does

- **Tabs under each space**, drawn as a tree (`├─` / `└─`): a status dot colored by the tab's most urgent agent, the programs running in it, its name, and `N▦` when it's split. A tab you haven't named shows its agent's title (for example the Claude Code session's name), as agents-tree does, and falls back to "Tab N". A chevron folds a space's tabs (a folded space shows one dot per tab instead); the header's chevron folds or unfolds them all.
- **Name groups:** spaces named `group/name` are gathered under a heading (`▾ work (3)`) and listed by their short name (`work/api` shows as `api`). A heading shows how many of its agents are blocked (`!`), done (`✓`) or working (`◐`), even when folded. Folds are kept across restarts. Grouping is display only; it never renames or reorders your spaces.
- **"Needs you" badges** on tabs whose agent is blocked, and on a folded space that contains one.
- **Label pill:** a tab whose terminals carry an `hc label` of their own shows a tag icon; clicking it lists the labels, and clicking one copies its value. On by default; turn it off in **Settings > Look > Spaces tree: show labels**, or fix it in the layout with the block prop `show_labels` (see Install).
- **Tab IDs mode** (optional): each tab row shows its terminals' `hc` addresses (`t2`, `t7`) before its name. Turn it on in **Settings > Look > Spaces tree: show tab IDs** (when the layout declares the option), or fix it in the layout with the block prop `show_tab_ids` (see Install).
- Everything else from the shipped Spaces list: one block per machine, colored avatars, repo, branch and ahead/behind where unusual, worktrees under their main checkout, click to switch, right-click for the menu, drag to reorder, and a narrow rail.

## Based on

This is a modified copy of herdr-app's shipped `spaces` mod, **as of herdr-app v0.1.20**: [`defaults/mods/spaces/main.js` at v0.1.20](https://github.com/herdrdev/herdr-app/blob/v0.1.20/defaults/mods/spaces/main.js). It was first copied from v0.1.16, and every change upstream made to that file through v0.1.20 has been merged in. `cloned_from` in `mod.json` records the same version. When a newer herdr-app changes its `spaces` mod, those changes don't reach this copy until it is updated. (v0.1.21 left the `spaces` mod unchanged.)

## Requirements

- [herdr-app](https://herdr.dev/) 0.1.20 or 0.1.21 (tested on both)
- `git` on each machine, for the repo and branch details

## Install

1. Download `spaces-tree.zip` from the [latest release](https://github.com/harrisonhjones/herdr-app-spaces-tree/releases/latest) and unzip it into your herdr-app home (`~/.config/herdr-app/` on Linux and macOS, `%USERPROFILE%\.config\herdr-app\` on Windows). It holds `mods/spaces-tree/` and the example layout `layouts/spaces-tree.json`:

   ```sh
   curl -fLO https://github.com/harrisonhjones/herdr-app-spaces-tree/releases/latest/download/spaces-tree.zip
   unzip -o spaces-tree.zip -d ~/.config/herdr-app
   ```

   ```powershell
   Invoke-WebRequest https://github.com/harrisonhjones/herdr-app-spaces-tree/releases/latest/download/spaces-tree.zip -OutFile spaces-tree.zip
   Expand-Archive spaces-tree.zip "$HOME\.config\herdr-app" -Force
   ```

   The release's `checksums.txt` has the zip's SHA-256. To update, delete `mods/spaces-tree/` and unzip the new release. Unzipping also replaces `layouts/spaces-tree.json`, so make your changes in a layout of your own.

2. Either switch to the example layout `spaces-tree` (a small complete layout with this mod, the shipped Agents list and tabs), or use the mod in your own layout:

   ```sh
   herdr-app do layout.clone --name main --as my-main
   ```

   In `~/.config/herdr-app/layouts/my-main.json`, change the `content` of the block with `"id": "spaces"` to `{ "mod": "spaces-tree" }`. Keep the sidebar column's `"id": "sidebar"`: the mod switches to its narrow rail by that column's width. For the Settings > Look switches (Tab IDs mode, and turning the label icon off), add this at the layout's root:

   ```json
   "options": {
     "spaces_tree_show_tab_ids": { "kind": "switch", "label": "Spaces tree: show tab IDs", "default": false },
     "spaces_tree_show_labels": { "kind": "switch", "label": "Spaces tree: show labels", "default": true }
   }
   ```

   Or, without Settings switches, fix them in the block's props: `"content": { "mod": "spaces-tree", "props": { "show_tab_ids": true, "show_labels": false } }`. When the layout declares an option, the option wins over its prop.

3. Switch to the layout and check the mod:

   ```sh
   herdr-app do layout.switch --name spaces-tree   # or my-main
   herdr-app check ~/.config/herdr-app/mods/spaces-tree
   ```

It pairs well with [herdr-app-agents-tree](https://github.com/harrisonhjones/herdr-app-agents-tree), which groups the Agents list the same way.

### Which labels earn the tag icon

Herdr labels the terminals it shows itself (`herdr.space`, `herdr.tab`, `herdr.seen`, `where`, …), so those don't earn a row the tag icon; they're still listed, dimmed, when you open it. To choose which labels are left out, give the block an `exclude_labels_globs` prop, a list of globs matched against the whole label key (`*` matches anything, dots included; everything else is literal). This is the default:

```json
{ "id": "spaces", "type": "block", "content": { "mod": "spaces-tree", "props": { "exclude_labels_globs": ["herdr.*", "where", "ctx.percent"] } } }
```

`ctx.percent` is left out because it is the context-window use [herdr-app-agents-tree](https://github.com/harrisonhjones/herdr-app-agents-tree) shows on the agent's row, not a label of your own.

Setting the prop replaces the default, so keep `herdr.*` and `where` in your list unless you want them to count. `[]` leaves nothing out. It's a prop, not a Settings switch, because Herdr's layout options can only be switches and choices.

## How it works

`main.js` is a clone of herdr-app's shipped `spaces` mod. It reads `spaces()`, `machines()`, `panes()`, `agents()` and `terminals()` and redraws when they change. It runs `git` (on the space's machine) for repo and branch details, watching local folders for changes, and `hc machine ls` for machine state. `grouping.js` splits `group/name` space names into sections, and `labels.js` draws the label pill and popup. Folds are kept in the mod's `localStorage`. [RECIPE.md](RECIPE.md) describes it in full.

## Development

```sh
npm install
npm run check   # format check, lint, tests
```

Every push to `main` cuts a release (`.github/workflows/on-push-to-main.yml`) once CI passes: the next version comes from the Conventional Commit messages since the last tag (`feat` minor, `!` or `BREAKING CHANGE` major, anything else patch). Pushing a `vX.Y.Z` tag releases that exact version; the first release, v0.1.0, comes from such a tag, and until it exists pushes to `main` release nothing.

## License

MIT
