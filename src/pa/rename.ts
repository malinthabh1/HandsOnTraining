/** Renaming a screen or control in the tree view: every formula that uses the old name follows. */
import { renameRefs } from './fx';
import type { Ctrl, PaApp } from './model';

const fixProps = (p: Record<string, string>, from: string, to: string) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, renameRefs(v, from, to)]));

export function renameEverywhere(app: PaApp, from: string, to: string): PaApp {
  if (from === to) return app;
  const fixCtrl = (c: Ctrl): Ctrl => ({
    ...c,
    name: c.name === from ? to : c.name,
    props: fixProps(c.props, from, to),
    children: c.children?.map(fixCtrl),
    cards: c.cards?.map((k) => ({ ...k, card: k.card === from ? to : k.card, input: k.input === from ? to : k.input })),
  });
  return {
    ...app,
    onStart: renameRefs(app.onStart, from, to),
    formulas: renameRefs(app.formulas, from, to),
    screens: app.screens.map((s) => ({ ...s, name: s.name === from ? to : s.name, props: fixProps(s.props, from, to), ctrls: s.ctrls.map(fixCtrl) })),
  };
}
