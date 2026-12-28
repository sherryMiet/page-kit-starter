import type { Theme } from "../schemas";

type ThemeValues = Pick<Theme, "radius" | "fonts" | "colors">;

/** Used for any value in content/theme.json that is not a plain CSS value. */
export const DEFAULT_THEME: ThemeValues = {
  radius: "0.75rem",
  fonts: {
    sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    heading: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  colors: {
    light: {
      background: "#ffffff",
      foreground: "#0a0a0b",
      muted: "#f5f5f7",
      mutedForeground: "#6b7280",
      card: "#ffffff",
      cardForeground: "#0a0a0b",
      border: "#e5e7eb",
      input: "#e5e7eb",
      ring: "#6366f1",
      primary: "#6366f1",
      primaryForeground: "#ffffff",
      accent: "#f1f5f9",
      accentForeground: "#0f172a",
    },
    dark: {
      background: "#09090b",
      foreground: "#fafafa",
      muted: "#18181b",
      mutedForeground: "#a1a1aa",
      card: "#101012",
      cardForeground: "#fafafa",
      border: "#27272a",
      input: "#27272a",
      ring: "#818cf8",
      primary: "#818cf8",
      primaryForeground: "#0a0a0b",
      accent: "#1e1e22",
      accentForeground: "#fafafa",
    },
  },
};

const QUOTED = /"[^"\\<>{};\n\r\f\0]*"|'[^'\\<>{};\n\r\f\0]*'/g;
/** Words in any language, numbers, and the punctuation of lists, units and functions. */
const PLAIN = /^[\p{L}\p{M}\p{N}\s_.,%#/+*()-]*$/u;
const FUNCTIONS = new Set([
  "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "light-dark",
  "var", "env", "calc", "min", "max", "clamp",
]);

/**
 * Whether `value` is one plain CSS value: words, numbers, colors, quoted names
 * and the functions above, with or without `!important`. The PageKit editor has free text fields for colors,
 * fonts and the corner radius, so this accepts every way of writing them, and
 * also an empty or half-typed value, which only affects its own setting.
 */
export function isPlainCssValue(value: string): boolean {
  const rest = value.replace(/\s*!\s*important\s*$/i, "").replace(QUOTED, " _ ");
  if (!PLAIN.test(rest) || rest.includes("/*")) return false;
  for (const [, name] of rest.matchAll(/([^\s,/+*()]+)\(/g)) {
    if (!FUNCTIONS.has(name.toLowerCase())) return false;
  }
  let depth = 0;
  for (const character of rest) {
    if (character === "(") depth++;
    if (character === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

/**
 * The text to write to the page for one CSS value, or undefined when it is not
 * plain. A single semicolon at the end is dropped; other values stay as written.
 */
export function plainCssValue(value: string): string | undefined {
  const text = value.replace(/;\s*$/, "");
  if (text !== value && text.trim() === "") return undefined;
  return isPlainCssValue(text) ? text : undefined;
}

/**
 * Whether `src` can be written inside `url()`: a path, web address or data
 * address, as it is or in quotes. Anything with a space, bracket or quote in
 * it never showed an image there.
 */
export function isPlainImageUrl(src: string): boolean {
  return /^\s*(?:[^\s"'()\\\x00-\x1f\x7f]*|"[^"\\\n\r\f]*"|'[^'\\\n\r\f]*')\s*$/.test(src);
}
