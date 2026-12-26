// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ShellSwitcher } from "./ShellSwitcher";
import { TerminalContextMenu } from "./TerminalContextMenu";

/**
 * The shell switcher and the context menu follow the kit's `--fancy-*` tokens,
 * and with none set they paint exactly the colours they always did. Both are
 * inline styles, so what an element paints is its style with each
 * `var(--token, fallback)` read as the token when set, else the fallback.
 */
type Tokens = Record<string, string>;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function toHex(value: string): string {
  return value.replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, ...c) => "#" + c.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join(""));
}

function painted(selector: string, property: string, tokens: Tokens = {}): string {
  const el = host.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`nothing matches ${selector}`);
  const raw = el.style.getPropertyValue(property);
  return toHex(raw.replace(/var\((--fancy-[a-z0-9-]+),\s*([^()]*)\)/g, (_, name: string, fallback: string) => tokens[name] ?? fallback));
}

const TOKENS: Tokens = {
  "--fancy-surface-dark": "#010101",
  "--fancy-surface-muted-dark": "#020202",
  "--fancy-border-dark": "#030303",
  "--fancy-text-dark": "#040404",
  "--fancy-text-muted-dark": "#050505",
  "--fancy-text-faint-dark": "#060606",
  "--fancy-p-accent-500": "#070707",
};

/** [what, selector, property, colour before the tokens, colour with TOKENS] */
type Row = [string, string, string, string, string];

function openSwitcher() {
  act(() =>
    root.render(
      <ShellSwitcher shells={[{ id: "a", label: "A", icon: "$" }, { id: "b", label: "B", icon: "#" }]} value="a" onChange={() => {}} />,
    ),
  );
  act(() => host.querySelector("button")!.click());
}

const SWITCHER: Row[] = [
  ["button fill", "button", "background", "#18181b", "#010101"],
  ["button border", "button", "border", "1px solid #3f3f46", "1px solid #030303"],
  ["button text", "button", "color", "#e4e4e7", "#040404"],
  ["button icon", "button > span:first-child", "color", "#8b5cf6", "#070707"],
  ["caret", "button > span:last-child", "color", "#a1a1aa", "#050505"],
  ["list fill", "ul", "background", "#18181b", "#010101"],
  ["list border", "ul", "border", "1px solid #3f3f46", "1px solid #030303"],
  ["option text", "[data-shell-id=a]", "color", "#e4e4e7", "#040404"],
  ["active option fill", "[data-shell-id=a]", "background", "#27272a", "#020202"],
  ["selected icon", "[data-shell-id=a] > span:first-child", "color", "#8b5cf6", "#070707"],
  ["selected tick", "[data-shell-id=a] > span:last-child", "color", "#8b5cf6", "#070707"],
  ["other icon", "[data-shell-id=b] > span:first-child", "color", "#a1a1aa", "#050505"],
];

function openMenu() {
  act(() =>
    root.render(
      <TerminalContextMenu
        at={{ x: 0, y: 0 }}
        ctx={{ hasSelection: false, selection: "", readOnly: false }}
        onClose={() => {}}
        items={[{ id: "copy", label: "Copy", disabled: true }, { id: "sep", separator: true }, { id: "paste", label: "Paste" }]}
      />,
    ),
  );
  act(() => {
    host.querySelector("[data-menu-item=paste]")!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  });
}

const MENU: Row[] = [
  ["menu fill", "[role=menu]", "background", "#18181b", "#010101"],
  ["menu border", "[role=menu]", "border", "1px solid #3f3f46", "1px solid #030303"],
  ["menu text", "[role=menu]", "color", "#e4e4e7", "#040404"],
  // It read the surface token, the menu's own fill, so a theme made it vanish.
  ["separator", "[role=separator]", "background", "#3f3f46", "#030303"],
  ["disabled item", "[data-menu-item=copy]", "color", "#52525b", "#060606"],
  ["hovered item", "[data-menu-item=paste]", "background", "#27272a", "#020202"],
];

describe.each([
  ["ShellSwitcher", openSwitcher, SWITCHER],
  ["TerminalContextMenu", openMenu, MENU],
] as const)("%s colours", (_name, open, rows) => {
  it.each(rows)("%s is identical with no token set", (_what, selector, property, before) => {
    open();
    expect(painted(selector, property)).toBe(before);
  });

  it.each(rows)("%s changes when its token is set", (_what, selector, property, _before, themed) => {
    open();
    expect(painted(selector, property, TOKENS)).toBe(themed);
  });
});
