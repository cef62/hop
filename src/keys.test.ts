import { expect, test, vi } from "vitest";
import { paletteKey } from "./keys";

const ev = (key: string, isComposing = false, keyCode = 0, metaKey = false, code = "", shiftKey = false, repeat = false) => ({ key, code, isComposing, keyCode, metaKey, shiftKey, repeat, preventDefault: vi.fn() });
const actions = () => ({ hide: vi.fn(), move: vi.fn(), send: vi.fn(), settings: vi.fn(), update: vi.fn() });
/** The palette events of `type` the keys sent. */
const sent = (a: ReturnType<typeof actions>, type: string) => a.send.mock.calls.map((c) => c[0]).filter((e) => e.type === type);

test("Esc hides from any element, Tab never moves focus off the input", () => {
  const a = actions();
  paletteKey(ev("Escape"), a);
  expect(a.hide).toHaveBeenCalledOnce();
  const tab = ev("Tab");
  paletteKey(tab, a);
  expect(tab.preventDefault).toHaveBeenCalled();
  expect(a.hide).toHaveBeenCalledOnce();
});

test("arrows move the selection, Enter opens, ⌘Enter reveals", () => {
  const a = actions();
  paletteKey(ev("ArrowDown"), a);
  paletteKey(ev("ArrowUp"), a);
  expect(a.move.mock.calls).toEqual([[1], [-1]]);
  paletteKey(ev("Enter"), a);
  paletteKey(ev("Enter", false, 0, true), a);
  expect(sent(a, "enter")).toEqual([
    { type: "enter", meta: false, repeat: false },
    { type: "enter", meta: true, repeat: false },
  ]);
  // a held Enter's repeats are told apart: they must not confirm an armed command
  paletteKey(ev("Enter", false, 0, false, "", false, true), a);
  expect(sent(a, "enter")[2]).toEqual({ type: "enter", meta: false, repeat: true });
});

test("any other key disarms", () => {
  const disarming = [ev("a"), ev("ArrowDown"), ev("ArrowUp"), ev("Escape"), ev("Tab"), ev("Backspace"), ev(" "), ev("1", false, 0, true, "Digit1"), ev("v", false, 0, true), ev(",", false, 0, true), ev("x", true)];
  for (const e of disarming) {
    const a = actions();
    paletteKey(e, a);
    expect(sent(a, "key"), e.key).toEqual([{ type: "key" }]);
  }
  // Enter confirms or arms itself; a bare modifier is half of a chord (⌘ shows the ⌘N hints)
  for (const e of [ev("Enter"), ev("Enter", false, 0, true), ev("Meta", false, 0, true), ev("Shift"), ev("Control"), ev("Alt"), ev("CapsLock")]) {
    const a = actions();
    paletteKey(e, a);
    expect(sent(a, "key"), e.key).toEqual([]);
  }
});

test("keys during IME composition belong to the IME, not the palette", () => {
  const a = actions();
  for (const k of ["Escape", "Enter", "ArrowDown", "ArrowUp"]) {
    paletteKey(ev(k, true), a);
    paletteKey(ev(k, false, 229), a); // macOS WebKit: the cancelling keydown arrives after compositionend
  }
  expect(a.hide).not.toHaveBeenCalled();
  expect(a.move).not.toHaveBeenCalled();
  expect(sent(a, "enter")).toEqual([]);
});

test("⌘, opens Settings, a plain comma is typed", () => {
  const a = actions();
  const plain = ev(",");
  paletteKey(plain, a);
  expect(a.settings).not.toHaveBeenCalled();
  expect(plain.preventDefault).not.toHaveBeenCalled();
  paletteKey(ev(",", false, 0, true), a);
  expect(a.settings).toHaveBeenCalledOnce();
});

test("⌘U opens the update pill, a plain u is typed", () => {
  const a = actions();
  const plain = ev("u");
  paletteKey(plain, a);
  expect(a.update).not.toHaveBeenCalled();
  expect(plain.preventDefault).not.toHaveBeenCalled();
  paletteKey(ev("u", false, 0, true), a);
  paletteKey(ev("U", false, 0, true), a); // caps lock
  expect(a.update).toHaveBeenCalledTimes(2);
});

test("⌘1…⌘9 open that row, ⌘⇧digit is left to the system", () => {
  const a = actions();
  const one = ev("1", false, 0, true, "Digit1");
  paletteKey(one, a);
  const shot = ev("#", false, 0, true, "Digit3", true); // macOS screenshot shortcut
  paletteKey(shot, a);
  expect(shot.preventDefault).not.toHaveBeenCalled();
  paletteKey(ev("9", false, 0, true, "Digit9"), a);
  expect(sent(a, "nth")).toEqual([{ type: "nth", i: 0, repeat: false }, { type: "nth", i: 8, repeat: false }]);
  expect(one.preventDefault).toHaveBeenCalled();
});

test("a digit without ⌘ is typed, ⌘0 is not ours", () => {
  const a = actions();
  const typed = ev("1", false, 0, false, "Digit1");
  paletteKey(typed, a);
  const zero = ev("0", false, 0, true, "Digit0");
  paletteKey(zero, a);
  expect(sent(a, "nth")).toEqual([]);
  expect(typed.preventDefault).not.toHaveBeenCalled();
  expect(zero.preventDefault).not.toHaveBeenCalled();
});

test("AZERTY: ⌘& is Digit1", () => {
  const a = actions();
  paletteKey(ev("&", false, 0, true, "Digit1"), a);
  expect(sent(a, "nth")).toEqual([{ type: "nth", i: 0, repeat: false }]);
});

test("⌘1 during IME composition belongs to the IME", () => {
  const a = actions();
  paletteKey(ev("1", true, 0, true, "Digit1"), a);
  paletteKey(ev("1", false, 229, true, "Digit1"), a);
  expect(sent(a, "nth")).toEqual([]);
});

test("a held ⌘N carries repeat, so the reducer can ignore it", () => {
  const a = actions();
  paletteKey(ev("1", false, 0, true, "Digit1"), a);
  paletteKey(ev("1", false, 0, true, "Digit1", false, true), a);
  expect(sent(a, "nth")).toEqual([
    { type: "nth", i: 0, repeat: false },
    { type: "nth", i: 0, repeat: true },
  ]);
});

test("⌘⌫ arms the selected app for the ignore list instead of clearing the line; a plain ⌫ deletes and disarms", () => {
  const a = actions();
  const ignore = ev("Backspace", false, 0, true);
  paletteKey(ignore, a);
  expect(ignore.preventDefault).toHaveBeenCalled();
  expect(sent(a, "ignore")).toEqual([{ type: "ignore", repeat: false }]);
  expect(sent(a, "key")).toEqual([]); // the "key" disarm would race the arm it sends
  const plain = ev("Backspace");
  paletteKey(plain, a);
  expect(plain.preventDefault).not.toHaveBeenCalled();
  expect(sent(a, "ignore")).toHaveLength(1);
  paletteKey(ev("Backspace", true, 0, true), a); // composing: the IME's
  // ⌘⇧⌫, ⌘⌥⌫, ⌃⌘⌫ are other chords
  paletteKey(ev("Backspace", false, 0, true, "", true), a);
  paletteKey({ ...ev("Backspace", false, 0, true), altKey: true }, a);
  paletteKey({ ...ev("Backspace", false, 0, true), ctrlKey: true }, a);
  expect(sent(a, "ignore")).toHaveLength(1);
});
