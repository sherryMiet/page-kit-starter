import assert from "node:assert/strict";
import test from "node:test";

import { DEFAULT_THEME, isPlainCssValue, isPlainImageUrl } from "../lib/theme/values.ts";

const FONTS = [
  "system-ui, sans-serif", "Georgia, serif", "ui-monospace, monospace", "-apple-system, 'Segoe UI', Roboto",
  '"Noto Sans TC", "微軟正黑體", 思源黑體, sans-serif', `"L'Avenir", "AT&T Sans"`, "var(--font-inter), sans-serif",
];
const COLORS = [
  "#fff", "#FFFFFF", "#ffff", "#6366f180", "red", "RebeccaPurple", "transparent", "currentColor",
  "rgb(0, 0, 0)", "rgba(0,0,0,.5)", "rgb(0 0 0 / 50%)", "hsl(210deg 40% 96%)", "hwb(0 0% 0%)", "lab(50% 40 -20)",
  "oklch(0.7 0.1 200 / 0.5)", "color(display-p3 1 0 0)", "color-mix(in oklab, red 20%, var(--color-card))", "light-dark(#fff, #000)", "#fff !important",
];
const RADII = ["0", "0.25rem", "0.75rem", "1.5rem", "12px", "50%", ".5em", "calc(1rem + 2px)", "clamp(4px, 1vw, 1rem)"];
const HALF_TYPED = ["", " ", "#", "#ff", "0.", "Geo", "Georgia,"];

test("every way of writing a color, font or radius is kept", () => {
  for (const value of [...FONTS, ...COLORS, ...RADII, ...HALF_TYPED]) assert.equal(isPlainCssValue(value), true, value);
});

test("anything other than one plain value is not", () => {
  const values = [
    "#fff;", "red; color: blue", "red}", "{red", "a:b", "<b>", "a>b", "red /* note */", "red !x", "!important red", "@x", "\\66", "a\0b",
    '"open', "'open", '"a\nb"', '"a;b"', '"a\\"b"', "rgb(0,0,0", "rgb(0,0,0))", ")(", "url(a.png)", "URL('a.png')", "image-set('a')", "attr(x)",
  ];
  for (const value of values) assert.equal(isPlainCssValue(value), false, JSON.stringify(value));
});

test("the default values are plain values themselves", () => {
  const { radius, fonts, colors } = DEFAULT_THEME;
  for (const value of [radius, ...Object.values(fonts), ...Object.values(colors.light), ...Object.values(colors.dark)]) {
    assert.equal(isPlainCssValue(value), true, value);
  }
});

test("a section background accepts uploaded images, web addresses and data addresses", () => {
  for (const src of [
    "/assets/photo-1a2b3c4d.png", "/assets/weebly/bg.jpg", "/圖片.png", "photo.png", "https://example.com/a.jpg", "//cdn.example.com/a.webp",
    "https://example.com/a%20b.png?w=1600&fit=crop,top;x#y", " /a.png ", "data:image/png;base64,iVBORw0KGgo=", '"/a (1).png"', "'/a b.png'", "",
  ]) assert.equal(isPlainImageUrl(src), true, src);
  for (const src of ["/a b.png", "/a(1).png", "/a.png)", '/a".png', "/a'.png", "/a\\.png", '"/a.png', '"/a.png" x', "/a.png\n/b.png"]) {
    assert.equal(isPlainImageUrl(src), false, src);
  }
});
