// A tab row's name, as agents-tree picks it: the name someone gave the tab, else the title its
// lead agent reports ("budget", a Hermes session's title), else "Tab N". Pure, so Node tests load it.

// Drops what an agent puts before its title: a status glyph or spinner and the separator
// after it ("✦  Working", "⠋ - Thinking"), and Codex's blinking "[ ! ] " / "[ . ] " mark.
// Stops at an opening bracket or quote, so a title that starts with one ("[web] login") keeps it,
// and at an emoji ("🔴 login", "❤️ deploy"), except for known status marks.
export const clean = (s) =>
  (s ?? '')
    .replace(
      /^(?:\[ [!.] \] |[✋⏳]\uFE0F?(?=\s)|(?!(?:\p{Emoji}\uFE0F|[#*]\u20E3))[^\p{L}\p{N}\p{Ps}\p{Pi}\p{Emoji_Presentation}])+/u,
      '',
    )
    .trim();

/** Each tab's lead pane, by tab ID: its first agent, else its first focused terminal, else its first terminal. */
export function leadPanes(all) {
  const leads = new Map();
  for (const p of all) {
    if (!p.terminal) continue;
    const current = leads.get(p.tab);
    if (!current || (!current.program?.agent && (p.program?.agent || (!current.focused && p.focused))))
      leads.set(p.tab, p);
  }
  return leads;
}

/**
 * What each agent says its title is in its OSC 7501 report (terminals()[i].report.title), by terminal address.
 * Terminals that report none are left out.
 */
export function reportedTitles(all) {
  const out = new Map();
  for (const x of all) {
    const title = typeof x?.report?.title === 'string' ? x.report.title.trim() : '';
    if (title) out.set(x.address, title);
  }
  return out;
}

/**
 * The name to show for `tab` (`{ name, named, index }`) whose lead pane is `lead`, an agent that may report its
 * own title (`reported`). An unnamed tab takes the reported title first. A tab someone named keeps its name,
 * unless that name is only the program's ("Claude Code"). Otherwise the lead's terminal title is used when it
 * tells something: not empty, not the terminal's address, not the program's name or key, not a path, and not
 * a shell's user@host. Failing that, a named tab keeps its name and an unnamed one is "Tab N".
 */
export function tabLabel(tab, lead, reported) {
  if (!tab.named && reported) return reported;
  const prog = lead?.program?.name;
  const live = clean(lead?.title);
  // clean() would strip a path's leading ~ or /: test the title with only its status glyph gone.
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead?.title ?? '').replace(/^[^\p{L}\p{N}~/]+/u, ''));
  const telling =
    live &&
    live !== (lead?.terminal ?? lead?.address) &&
    live !== prog &&
    !path &&
    !live.includes('@') &&
    live.toLowerCase() !== lead?.program?.key;
  if ((!tab.named || tab.name === prog) && telling) return live;
  return tab.named ? tab.name : `Tab ${tab.index}`;
}
