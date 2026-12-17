import type { TerminalTheme } from "./types";
import { fallbackTable, resolveTable } from "./token-color";

/**
 * The default Fancy dark terminal theme as kit tokens: a zinc surface, violet
 * cursor and a balanced ANSI palette. Each colour reads a react-fancy token
 * (a semantic role or a `--fancy-p-*` primitive) with the colour it always had
 * as the fallback. Hues the primitive scales do not cover (rose, cyan) stay
 * literal: they are the terminal's own palette.
 */
export const fancyDarkThemeTokens = {
  background: "var(--fancy-surface-dark,#09090b)", // zinc-950
  foreground: "var(--fancy-p-neutral-200,#e4e4e7)",
  cursor: "var(--fancy-p-accent-500,#8b5cf6)",
  cursorAccent: "var(--fancy-surface-dark,#09090b)",
  selectionBackground: "var(--fancy-p-neutral-700,#3f3f46)",
  black: "var(--fancy-p-neutral-900,#18181b)",
  red: "#f43f5e",
  green: "var(--fancy-p-success-500,#10b981)",
  yellow: "var(--fancy-p-warning-500,#f59e0b)",
  blue: "var(--fancy-p-info-500,#3b82f6)",
  magenta: "var(--fancy-p-accent-500,#8b5cf6)",
  cyan: "#22d3ee",
  white: "var(--fancy-p-neutral-200,#e4e4e7)",
  brightBlack: "var(--fancy-p-neutral-600,#52525b)",
  brightRed: "#fb7185",
  brightGreen: "var(--fancy-p-success-400,#34d399)",
  brightYellow: "var(--fancy-p-warning-400,#fbbf24)",
  brightBlue: "var(--fancy-p-info-400,#60a5fa)",
  brightMagenta: "var(--fancy-p-accent-400,#a78bfa)",
  brightCyan: "#67e8f9",
  brightWhite: "var(--fancy-p-neutral-50,#fafafa)",
} satisfies Partial<Record<keyof TerminalTheme, string>>;

/**
 * The default theme with every colour at its fallback: exactly the literal
 * palette this package has always shipped. Pass a `theme` prop / option to
 * override.
 */
export const fancyDarkTheme: TerminalTheme = fallbackTable(fancyDarkThemeTokens);

/**
 * The default theme resolved against the kit tokens in scope at `el` (the
 * document root when omitted). A host that sets `--fancy-surface-dark` or a
 * `--fancy-p-*` primitive repaints the terminal; with nothing set this equals
 * {@link fancyDarkTheme}. `<Terminal>` uses it when no `theme` is given.
 */
export function resolveFancyDarkTheme(el?: Element | null): TerminalTheme {
  return resolveTable(fancyDarkThemeTokens, el);
}
