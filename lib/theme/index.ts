import type { ColorSet, Theme } from "../schemas";
import { DEFAULT_THEME, plainCssValue } from "./values";

/**
 * The theme engine. Turns the structured `theme.json` tokens into the CSS
 * custom properties that Tailwind reads (see `tailwind.config.ts`). Light
 * tokens live on `:root`; dark tokens live under `.dark`, matching Tailwind's
 * class-based dark mode. Because everything flows through these variables,
 * re-theming the whole site is a pure content edit.
 */

const COLOR_VARS: Record<keyof ColorSet, string> = {
  background: "--color-background",
  foreground: "--color-foreground",
  muted: "--color-muted",
  mutedForeground: "--color-muted-foreground",
  card: "--color-card",
  cardForeground: "--color-card-foreground",
  border: "--color-border",
  input: "--color-input",
  ring: "--color-ring",
  primary: "--color-primary",
  primaryForeground: "--color-primary-foreground",
  accent: "--color-accent",
  accentForeground: "--color-accent-foreground",
};

const warned = new Set<string>();

/** The value to write, or the default (with one build warning) when it is not a plain CSS value. */
function checked(setting: string, value: string, fallback: string): string {
  const plain = plainCssValue(value);
  if (plain !== undefined) return plain;
  if (!warned.has(setting)) {
    warned.add(setting);
    console.warn(`[content] content/theme.json — ${setting}: not a plain CSS value, using the default`);
  }
  return fallback;
}

function colorBlock(theme: Theme, mode: "light" | "dark"): string {
  return (Object.keys(COLOR_VARS) as (keyof ColorSet)[])
    .map((key) => {
      const value = checked(`colors.${mode}.${key}`, theme.colors[mode][key], DEFAULT_THEME.colors[mode][key]);
      return `  ${COLOR_VARS[key]}: ${value};`;
    })
    .join("\n");
}

/**
 * Build the global CSS injected once in the root layout. Setting names come
 * from this file, never from the content.
 */
export function generateThemeCss(theme: Theme): string {
  return `:root {
${colorBlock(theme, "light")}
  --radius: ${checked("radius", theme.radius, DEFAULT_THEME.radius)};
  --font-sans: ${checked("fonts.sans", theme.fonts.sans, DEFAULT_THEME.fonts.sans)};
  --font-heading: ${checked("fonts.heading", theme.fonts.heading, DEFAULT_THEME.fonts.heading)};
}

.dark {
${colorBlock(theme, "dark")}
}`;
}

/**
 * Inline script that applies the saved/system color mode before first paint,
 * preventing a flash of the wrong theme. Stringified and injected in <head>.
 */
export function themeInitScript(defaultMode: Theme["defaultMode"]): string {
  return `(function(){try{var s=localStorage.getItem('theme');var m=s||'${defaultMode}';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;
}
