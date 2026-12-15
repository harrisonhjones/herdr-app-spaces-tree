// node --test mods/spaces-tree/tabname.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, leadPanes, reportedTitles, tabLabel } from './tabname.js';

const claude = { name: 'Claude Code', key: 'claude-code', agent: true };

test('clean: drops a leading status glyph and separator, keeps brackets and emoji', () => {
  assert.equal(clean('✦  Working'), 'Working');
  assert.equal(clean('⠋ - Thinking'), 'Thinking');
  assert.equal(clean('[ ! ] fix'), 'fix');
  assert.equal(clean('[web] login'), '[web] login');
  assert.equal(clean('🔴 login'), '🔴 login');
  assert.equal(clean(undefined), '');
});

test('leadPanes: first agent, else first focused, else first terminal; panes without a terminal skipped', () => {
  const shell = { tab: 'a', terminal: 't1' };
  const agent = { tab: 'a', terminal: 't2', program: claude };
  const focused = { tab: 'b', terminal: 't4', focused: true };
  const leads = leadPanes([{ tab: 'a' }, shell, agent, { tab: 'b', terminal: 't3' }, focused]);
  assert.equal(leads.get('a'), agent);
  assert.equal(leads.get('b'), focused);
});

test('tabLabel: an unnamed tab shows its agent title, else Tab N', () => {
  const tab = { name: '', named: false, index: 3 };
  assert.equal(tabLabel(tab, { terminal: 't1', title: '✳ budget', program: claude }), 'budget');
  assert.equal(tabLabel(tab, undefined), 'Tab 3');
  assert.equal(tabLabel(tab, { terminal: 't1', title: '' }), 'Tab 3');
});

test('tabLabel: a named tab keeps its name, unless the name is only the program', () => {
  const lead = { terminal: 't1', title: 'budget', program: claude };
  assert.equal(tabLabel({ name: 'Cruise', named: true, index: 1 }, lead), 'Cruise');
  assert.equal(tabLabel({ name: 'Claude Code', named: true, index: 1 }, lead), 'budget');
});

test('tabLabel: titles that say nothing fall back', () => {
  const tab = { name: '', named: false, index: 2 };
  for (const title of ['t1', 'Claude Code', 'claude-code', 'C:\\Users\\me', '~/code', '/srv/app', 'me@host: ~'])
    assert.equal(tabLabel(tab, { terminal: 't1', title, program: claude }), 'Tab 2', title);
});

test('reportedTitles: trimmed report titles by address; none or blank left out', () => {
  const m = reportedTitles([
    { address: 't1', report: { title: ' budget ' } },
    { address: 't2', report: { msg: 'working' } },
    { address: 't3', report: { title: '   ' } },
    { address: 't4' },
  ]);
  assert.deepEqual([...m], [['t1', 'budget']]);
});

test('tabLabel: an unnamed tab takes the reported title before the terminal title; a named tab keeps its name', () => {
  const lead = { terminal: 't1', title: 'Claude Code', program: claude };
  assert.equal(tabLabel({ name: '', named: false, index: 4 }, lead, 'Slow laptop'), 'Slow laptop');
  assert.equal(tabLabel({ name: 'Cruise', named: true, index: 4 }, lead, 'Slow laptop'), 'Cruise');
  assert.equal(tabLabel({ name: '', named: false, index: 4 }, lead, undefined), 'Tab 4');
});
