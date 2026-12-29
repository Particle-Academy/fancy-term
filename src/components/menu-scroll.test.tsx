// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { ShellSwitcher } from "./ShellSwitcher";
import { TerminalContextMenu } from "./TerminalContextMenu";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(node));
  return { host, unmount: () => act(() => root.unmount()) };
}

it("the context menu is never taller than the window, and scrolls", () => {
  const items = Array.from({ length: 60 }, (_, i) => ({ id: `i${i}`, label: `Item ${i}` }));
  const m = mount(<TerminalContextMenu at={{ x: 0, y: 0 }} items={items} ctx={{} as never} onClose={() => {}} />);
  const menu = m.host.querySelector<HTMLElement>("[data-fancy-terminal-menu]")!;
  // 8px on each side: the margin clampMenuPosition keeps.
  expect(menu.style.maxHeight).toBe("calc(100vh - 16px)");
  expect(menu.style.boxSizing).toBe("border-box");
  expect(menu.style.overflowY).toBe("auto");
  m.unmount();
});

it("a long shell list scrolls", () => {
  const shells = Array.from({ length: 60 }, (_, i) => ({ id: `s${i}`, label: `Shell ${i}` }));
  const m = mount(<ShellSwitcher shells={shells as never} value="s0" onChange={() => {}} />);
  act(() => m.host.querySelector("button")!.click());
  const list = m.host.querySelector<HTMLElement>("[role=listbox]")!;
  expect(list.style.maxHeight).toBe("min(320px, 60vh)");
  expect(list.style.overflowY).toBe("auto");
  m.unmount();
});
