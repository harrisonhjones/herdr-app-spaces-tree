# Spaces tree

The upper half of the left sidebar: every space, by machine, with each space's tabs listed under it as a tree. Spaces named `group/name` sit under a foldable heading for their group, so a long list fits, and a folded heading still shows how many of its agents are blocked, done or working. Each tab row shows its status, its programs and its name.

![Spaces tree](preview.png)

## What you see

- **Header**, 31px: "Spaces" in 11.5px `dim`, a 26px fold-all chevron (tooltip "Hide all tabs" / "Show all tabs") and a 26px `+` that makes a new space (`space.new`). In the rail only the `+` shows.
- **Machine blocks** appear once any machine besides this computer is known (from a space, `hc machine ls`, or a reconnect in progress). Each has a 26px header: a monitor or server icon, the machine's name ("This computer" for the local one), and a fold chevron. Connected, it shows a `+` (a new space there) and a dot in `ansi2`; otherwise its state in words ("asleep", "needs login") and a `dim` dot. Warnings appear there too (see How it behaves).
- **Inside a machine's block:**
  - **Spaces without a group first**: names with no `/`, and every space Herdr named itself, in layout order.
  - **Then one heading per name group**, in the order the group's first space appears: 26px, `▾ work (3)` in 12px medium `muted` (`▸` folded), the number counting the group's spaces. After it come `!n`, `✓n` and `◐n` in 11px medium `blocked`, `done` and `working` for the agents in those spaces, each only when nonzero. Tooltip "Show <group>" / "Hide <group>".
  - The group's spaces are indented 12px and show only their part after the first `/` (`work/api` shows as `api`, its avatar `A`).
  - A machine with no spaces shows a "New space there" row.
  - "Loading…" while a machine's layout loads.
- **Space row**, 30px:
  - a chevron that folds its tabs (tooltip "Hide tabs" / "Show tabs")
  - an 18px avatar with white bold 10.5px text: the name's first letter, or its whole leading emoji. Its color comes from `shared("space.colors")`: one of six theme slots (`ansi6`, `ansi3`, `ansi4`, `ansi5`, `ansi2`, `ansi1`) drawn in a fixed strong hue per slot.
  - the name, then, only where unusual, the repo name, the branch (not `main` or `master`), and ahead/behind counts in `ansi2` / `ansi1`
  - folded, one dot per tab at the end (at most 8, then `+N`); the selected tab's dot has a `foreground` ring, and clicking a dot selects that tab
- **Worktree spaces** sit under their main checkout's space, indented 22px, with a branch icon in place of the avatar, and their rows are 28px.
- **Tab row**, 24px, drawn with `├─` / `└─`:
  - a status dot in its most urgent agent's color (`border` when the tab has no agent, hollow when the tab is settled; a settled tab's row is at 60% opacity)
  - up to three program icons
  - with Tab IDs on, its terminals' `hc` addresses (`t2`, machine prefix dropped) in 10.5px JetBrains Mono `dim`
  - the name, and `N▦` when the tab is split. A tab nobody named takes the title its lead agent reports (`terminals()[i].report.title`, OSC 7501), else its lead terminal's title when that says something (not empty, not the address, not the program's name or key, not a path, not `user@host`), else "Tab N". A tab named only after its program ("Claude Code") also takes the terminal's title. The lead is the tab's first agent, else its first focused terminal, else its first terminal: the same rules agents-tree uses, so both trees name a tab alike.
  - the label pill (below)
  - a 14px "!" badge (bold `blocked` on `blocked` at 15%) when an agent in it is blocked; a folded space row shows it too
- **Label pill**: a tab row whose terminals carry any `hc` label other than the quiet ones (those matching the block prop `exclude_labels_globs`; by default `herdr.*` and `where`, which Herdr sets, and `ctx.percent`, which agents-tree shows) shows an 18px pill with a 13px `tag.svg` in `muted`, `raised` behind it on hover, radius 4, tooltip "N labels · click to show" ("1 label"). Clicking it opens a 380×460 popup "Labels · <tab name>" listing the labels of the tab's terminals that have any of their own: per terminal, its own labels sorted by key, then the quiet ones dimmed, under a `name · address` heading when there are several. Each label is a key over its value ("(empty)" when empty), tooltip "Click to copy the value"; the list scrolls past 400px; "No labels any more." when none are left. Clicking a label copies its value and shows "Copied".
- **Narrow rail** (the `sidebar` column under 160px): no headings or tabs. Machines are icon cells with their connected mark; each space is a 32×26 cell with its number and a glyph, `●` when something in it is blocked or done (the "!" badge when blocked), `·` otherwise. An empty machine shows a dashed `+` cell ("New space on <machine>").

## How it behaves

- **Statuses:** colors come from the theme (`blocked`, `done`, `working`, `idle`; `unknown` otherwise). A tab takes its most urgent agent's status; a space's folded dots and badge follow its tabs.
- **Clicks:** clicking a space selects it; right-clicking opens the space menu (the shipped `menu`, a 200×260 popup). Clicking a tab row selects its space and tab; right-clicking opens the tab menu. Dragging a space reorders it within its machine (`space.move`): the dragged row fades to 50% and a 2px `accent` line shows where it will land.
- **Folds:** a group heading folds its group, kept across restarts. A space's tabs, the fold-all chevron and a machine's block fold too, also kept. A folded group whose space is active scrolls its heading into view in place of the row.
- **Grouping is display only:** a space renamed into a group (for example to `work/test`) moves under its heading by itself. Grouping never renames or reorders spaces. Worktrees are the one exception: the mod moves a worktree space next to its main checkout in the layout (`space.move`), as the shipped `spaces` mod does.
- **Colors:** a new space gets the least-used of the six color slots, saved in `shared("space.colors")`; entries for spaces that are gone are dropped. Spaces named `~` get none.
- **Git details:** for each space's folder (on its machine), it runs `git rev-parse --show-toplevel` and `--git-common-dir`, `git symbolic-ref -q HEAD` and `git rev-list --left-right --count HEAD...@{upstream}`, at most six folders at a time. A repo kept as `<project>/.bare` is named after its project. Local repos are watched for changes (`watchFolder`); everything is re-checked when a space or a terminal's folder changes, when a busy pane goes quiet, when a machine becomes ready, and every 60 seconds while the window is in front. A new space waits up to 1.5 seconds for its git details before showing, so a worktree doesn't jump into place.
- **Machines:** the list of machines is refreshed every 15 seconds (`hc machine ls`).
  - A machine whose programs stop at logout shows a `blocked` `⚠` (tooltip "Agents stop when you disconnect. Click for the fix.") that opens the shipped `machine-add` dialog.
  - A machine that needs a login shows "needs a login: run" and `hc machine login <name>` with a Copy button. In the rail, clicking it opens Settings > Machines.
  - A machine rebuilt or replaced (a different core answers there) shows only its header, "rebuilt ·" and Connect. Connect forgets the old identity (`hc machine rm`) and pairs again with the same name and target (`hc machine add`), showing "Connecting…" or the error.
- **Excluded labels:** the block prop `exclude_labels_globs` is a list of globs (a single string is one glob); `*` matches any run of characters, dots included, everything else is literal, and a glob matches the whole key, case-sensitively. Labels that match never earn a pill and are listed last, dimmed, in the popup. The prop replaces the default (["herdr.*", "where", "ctx.percent"]); `[]` excludes nothing; anything that isn't a string or a list falls back to the default. The popup gets the globs in its own props (`labelsPopup.exclude`), since it's a separate instance of the mod.
- **Settings > Look > Spaces tree: show tab IDs** (`spaces_tree_show_tab_ids`, off by default) shows each tab's terminal addresses before its name. **Spaces tree: show labels** (`spaces_tree_show_labels`, on by default) turns the label pills off and on; off also closes an open labels popup. Herdr keeps both choices in settings.json. A layout that doesn't declare an option can set the block prop instead (`show_tab_ids`, `show_labels`, booleans); a declared option wins over its prop.

## Built from

- **Layout:** a `sidebar` column holding a block `{ "id": "spaces", "content": { "mod": "spaces-tree" } }`. `layouts/spaces-tree.json` is a complete example: a 268px `chrome` sidebar (min 40, max 480) with this mod above the shipped `agents` mod, then the shipped `tabs` mod and a framed tab block. Its root declares two switches: `"spaces_tree_show_tab_ids"` ("Spaces tree: show tab IDs", default false) and `"spaces_tree_show_labels"` ("Spaces tree: show labels", default true). Each mod's options are named after it, so a layout with both trees can switch their label icons separately..
- **`main.js`**, a clone of the shipped `spaces` mod as of herdr-app v0.1.20 (`cloned_from` in `mod.json`):
  - reads `spaces()`, `machines()`, `panes()`, `agents()`, `terminals()`, `layout()`, `layoutOptions()`, `window()`, `theme()`, `props()`, `shared()`
  - runs `space.select`, `space.move`, `space.new`, `tab.select`, `app.settings`
  - `exec` runs git on the space's machine; `hc()` runs `hc machine ls`, `rm` and `add`; `watchFolder` watches local repos; `ScrollHandle` keeps the active row in view
  - opens the shipped `menu` (space and tab menus) and `machine-add` (560 wide) with `openOverlay`; the labels popup is this mod opened with `props.labelsPopup`, closed with `closeOverlay`
  - `tabIdsOn()` is `setting(layoutOptions().spaces_tree_show_tab_ids, props()?.show_tab_ids, false)` and `labelsOn()` is `setting(layoutOptions().spaces_tree_show_labels, props()?.show_labels, true)` (`setting.js`, pure, `setting.test.mjs`: the option when declared, else a boolean prop, else the default), each read once per draw.
- **`grouping.js`** (pure, `grouping.test.mjs`): `splitName`, `sections` (with a `follows` rule that keeps a worktree with its checkout), `tally`, `heading`, `foldKey`, `loadFolds` / `saveFolds` / `toggleFold`. The same file is used by agents-tree.
- **`labels.js`** (pure, `labels.test.mjs`): which labels are quiet (`DEFAULT_EXCLUDE_GLOBS`, `globsFrom`, `globRegExp`, `quietFor`), `tabTerminals(tabId, panes())`, `labelled()`, the pill (`pill(id, entries, theme, { div, svg, icon }, onOpen)`) and the popup (`popupView(spec, terms, theme, { div, v_flex, h_flex }, copied, onCopy)`). The same file is used by agents-tree.
- **`tag.svg`**: Lucide's tag outline.
- **State** in the mod's `localStorage`: `groups.folded` (a sorted array of `foldKey` strings, `["machine-or-null","group"]` as JSON), `spaces.tabsFolded` (space ids, pruned to spaces that exist), `machines.folded` (machine names, `null` for this computer), `machines.reconnecting` (Connect in progress, by machine).
- **Shipped files it uses:** icons from `mods/workspace-chrome/` (`monitor`, `server`, `branch`, `chevron-down`, `chevron-right`, `plus`), and the `menu` and `machine-add` mods.

## Watch out

- An `svg()` ignores text colors set in `.hover()`, and there is no group hover, so the label pill's hover changes only its background.
- Group on the first `/` only (`a/b/c` is group `a`, shown as `b/c`). A name with nothing, or only spaces, on one side of the `/` is ungrouped. A space Herdr named after its folder (`named: false`) is never grouped.
- Groups are per machine: `foldKey` includes the machine, so the same group on two machines gets two headings.
- A worktree row follows its main checkout's row into that section, whatever its own name.
- Don't prune `groups.folded` against the spaces present: remote machines' spaces arrive after start, and pruning would lose their folds.
- Don't call `space.move` to make the grouping: the layout's order and names stay as they are. The worktree ordering in `ordered()` is separate and older.
- `scroll_to_item` counts direct children, so headings, machine headers, login notes and loading rows count toward the active row's index.
- `window()` is null during `herdr-app check`: use `window()?.`.
- Tab IDs shows the `hc` terminal address, not Herdr's long tab id, which is no use for `hc` commands.

## Done when

- `herdr-app check mods/spaces-tree` passes and `herdr-app status` shows no errors.
- `node --test` passes.
- With spaces named `notes`, `personal/…` and `work/…`, `notes` comes first and the `▾ personal (n)` and `▾ work (n)` headings follow in the order their first spaces appear. `herdr-app do space.new --name "work/test" --focus false` shows `test` under `▾ work (n+1)` with no other change. A folded heading is still folded after the mod reloads.
- A tab whose terminals carry only Herdr's own labels shows no pill; after `hc label <t> x=y` on its terminal it shows the tag pill, and clicking it opens the popup (listing `x`, then the dimmed quiet labels) without selecting the tab.
- Spaces tree: show tab IDs on in Settings > Look: every tab row shows its `tN` address(es) in `dim` before the name; off hides them.
- Spaces tree: show labels off: no tab row shows a tag pill and an open labels popup closes; on brings them back.
