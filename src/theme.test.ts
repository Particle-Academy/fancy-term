// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { fancyDarkTheme, fancyDarkThemeTokens, resolveFancyDarkTheme } from "./theme";
import { resolveTokenColor, tokenFallback } from "./token-color";

/** The palette this package shipped before it read kit tokens. */
const SHIPPED = {
  background: "#09090b",
  foreground: "#e4e4e7",
  cursor: "#8b5cf6",
  cursorAccent: "#09090b",
  selectionBackground: "#3f3f46",
  black: "#18181b",
  red: "#f43f5e",
  green: "#10b981",
  yellow: "#f59e0b",
  blue: "#3b82f6",
  magenta: "#8b5cf6",
  cyan: "#22d3ee",
  white: "#e4e4e7",
  brightBlack: "#52525b",
  brightRed: "#fb7185",
  brightGreen: "#34d399",
  brightYellow: "#fbbf24",
  brightBlue: "#60a5fa",
  brightMagenta: "#a78bfa",
  brightCyan: "#67e8f9",
  brightWhite: "#fafafa",
};

afterEach(() => {
  document.documentElement.removeAttribute("style");
  document.body.innerHTML = "";
});

describe("fancyDarkTheme", () => {
  it("is exactly the palette it always shipped", () => {
    expect(fancyDarkTheme).toEqual(SHIPPED);
  });

  it("reads a kit token for every colour on a primitive scale", () => {
    const tokens = Object.values(fancyDarkThemeTokens).filter((v) => v.startsWith("var(--fancy-"));
    expect(tokens.length).toBeGreaterThanOrEqual(16);
  });
});

describe("resolveFancyDarkTheme", () => {
  it("with no token set, equals the shipped palette", () => {
    expect(resolveFancyDarkTheme(document.body)).toEqual(SHIPPED);
  });

  it("follows a host that sets a token, and only that colour", () => {
    document.documentElement.style.setProperty("--fancy-surface-dark", "#101820");
    const host = document.createElement("div");
    document.body.append(host);
    const theme = resolveFancyDarkTheme(host);
    expect(theme.background).toBe("#101820");
    expect(theme.cursorAccent).toBe("#101820");
    expect(theme.foreground).toBe(SHIPPED.foreground);
  });

  it("a scoped token on a wrapper reaches the terminal inside it", () => {
    const wrap = document.createElement("div");
    wrap.style.setProperty("--fancy-p-accent-500", "#ec4899");
    const host = document.createElement("div");
    wrap.append(host);
    document.body.append(wrap);
    expect(resolveFancyDarkTheme(host).cursor).toBe("#ec4899");
  });
});

describe("token-color", () => {
  it("tokenFallback returns the fallback, or the value when it is not a spec", () => {
    expect(tokenFallback("var(--fancy-x,#123456)")).toBe("#123456");
    expect(tokenFallback("#abcdef")).toBe("#abcdef");
  });

  it("a non-hex host value with no canvas to normalise it falls back rather than guessing", () => {
    document.documentElement.style.setProperty("--fancy-surface-dark", "oklch(20% 0 0)");
    expect(resolveTokenColor("var(--fancy-surface-dark,#09090b)", document.body)).toBe("#09090b");
  });
});
