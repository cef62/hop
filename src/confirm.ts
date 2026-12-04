import { insert, insertable, isLead, type Row } from "./leads";
import type { Item } from "./rank";

/**
 * Enter (or ⌘N, or a click) on `item` while the command `armed` waits for its second Enter. An item without a
 * `confirm` prompt runs. One with a prompt runs only on a `plain` press (a plain Enter, not ⌘Enter or a held Enter's
 * repeat) of the armed row; a plain press elsewhere arms it, anything else disarms.
 */
export function press(armed: string | null, item: Item, plain: boolean): { armed: string | null; run: boolean } {
  if (!item.confirm) return { armed: null, run: true };
  if (plain && armed === item.id) return { armed: null, run: true };
  return { armed: plain ? item.id : null, run: false };
}

/** The selected row and the command waiting for its second Enter, with the query it was armed under. `ignore`: ⌘⌫
 * armed it, and the second Enter adds the app to the ignore list instead of running anything. */
export type State = { armed: { id: string; q: string; ignore?: true } | null; sel: number };
export type Event =
  | { type: "enter"; meta: boolean; repeat: boolean }
  /** ⌘N (`repeat`: a held key's auto-repeat, which does nothing), or a click on a row */
  | { type: "nth"; i: number; repeat?: boolean }
  | { type: "click"; i: number }
  /** ⌘⌫: arms the selected app for the ignore list (`repeat`: a held key's auto-repeat, which never arms) */
  | { type: "ignore"; repeat?: boolean }
  /** any other key, a pointer down, a new query, the palette hidden */
  | { type: "key" | "pointer" | "query" | "hidden" };

/** The armed command's id, only while it is the selected row and the query `q` is the one it was armed under: a list
 * that changes under it (an app installed, the switch turned off) disarms it, so the prompt and Enter never point at
 * different rows, and so does a query change that sent no event (dictation, a context-menu paste). */
export function live(s: State, row: (i: number) => Row, q: string): string | null {
  const r = row(s.sel);
  return r && !isLead(r) && s.armed && r.id === s.armed.id && s.armed.q === q ? s.armed.id : null;
}

export type Out = State & {
  /** the row to run (a live result copies, an item launches), or null */
  run: number | null;
  /** the app row to add to the ignore list */
  ignore?: number;
  /** the query replaces the current one: a history row was edited or its result inserted. The palette stays open. */
  query?: string;
};

/** What an event does to the selection and the armed command, which row it runs (`run`, or null) and whether it
 * replaces the query (`query`); `q` is the current query.
 * Enter or ⌘N or a click on a history row replaces the query with its expression, ⌘Enter inserts its result (`insert`
 * in leads.ts; nothing when the query has no place for it): the
 * selection goes back to the first row and any armed command is disarmed, as for any query change. A held Enter's
 * repeats do nothing on a lead: the first press may have changed the query, and the repeat would land on its live row. */
export function step(s: State, ev: Event, row: (i: number) => Row, q: string): Out {
  /** Row `i` pressed while `before` is armed. */
  const act = (i: number, before: string | null, plain: boolean, meta = false): Out => {
    const r = row(i);
    if (r === undefined) return { armed: null, sel: s.sel, run: null };
    if (isLead(r)) {
      if (r.kind === "result") return { armed: null, sel: s.sel, run: i };
      if (!meta) return { armed: null, sel: 0, run: null, query: r.expr };
      // an insert needs a place for the result: nowhere (a complete sum, a number) it does nothing
      return insertable(q) ? { armed: null, sel: 0, run: null, query: insert(q, r.result) } : { armed: null, sel: s.sel, run: null };
    }
    const p = press(before, r, plain);
    if (p.run) return { armed: null, sel: s.sel, run: i };
    // the armed row becomes the selected one, so the next Enter confirms it
    return p.armed ? { armed: { id: p.armed, q }, sel: i, run: null } : { armed: null, sel: s.sel, run: null };
  };
  switch (ev.type) {
    case "enter":
      // a held key acts once: the first press may have changed the query and the list under it, so a repeat only disarms
      // (a held Enter keeps an armed ignore: dropping it would let the next press launch the app just ignored)
      if (ev.repeat) return { armed: s.armed?.ignore && live(s, row, q) ? s.armed : null, sel: s.sel, run: null };
      // a plain Enter on the app ⌘⌫ armed ignores it, and stays armed until the app leaves the list: a quick extra Enter
      // only sends the ignore again (the list keeps one copy), it never launches the app just ignored. An armed ignore
      // whose row moved only disarms: the user meant to ignore, not to launch what took its place. ⌘Enter reveals.
      if (!ev.meta && s.armed?.ignore)
        return live(s, row, q) ? { armed: s.armed, sel: s.sel, run: null, ignore: s.sel } : { armed: null, sel: s.sel, run: null };
      // ⌘Enter, like ⌘N, can arm a command but never confirm one
      return ev.meta ? act(s.sel, null, true, true) : act(s.sel, live(s, row, q), true);
    case "nth":
    case "click":
      // the first press may have changed the list under the held key: its repeat must not land on another row
      return ev.type === "nth" && ev.repeat ? { armed: null, sel: s.sel, run: null } : act(ev.i, null, true);
    case "ignore": {
      // only an app can be ignored: a section or a command is not on the ignore list's terms
      // a held ⌘⌫ arms once: a rescan under the held key must not arm the app that took the row
      if (ev.repeat) return { armed: s.armed?.ignore && live(s, row, q) ? s.armed : null, sel: s.sel, run: null };
      const r = row(s.sel);
      return r && !isLead(r) && r.kind === "app" ? { armed: { id: r.id, q, ignore: true }, sel: s.sel, run: null } : { armed: null, sel: s.sel, run: null };
    }
    case "key":
    case "pointer":
      return { armed: null, sel: s.sel, run: null };
    case "query":
    case "hidden":
      return { armed: null, sel: 0, run: null };
  }
}
