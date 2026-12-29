# PageKit Starter

A beautiful, fast, customizable website template system. **Edit everything through
content — no code changes required.**

Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

Everything you see is driven by files in `content/`, validated by Zod schemas in
[`lib/schemas.ts`](lib/schemas.ts). Because the schemas are the single source of
truth, a dashboard can generate editing forms from them automatically.

| File | Controls |
| --- | --- |
| `content/profile.json` | Site name, tagline, author, contact, socials |
| `content/theme.json` | Colors (light/dark), fonts, radius |
| `content/navigation.json` | Header & footer links |
| `content/pages/*.json` | The ordered list of **sections** that make up a page |
| `content/posts/*.md` | Blog posts (Markdown + YAML frontmatter) |

### Theme engine

`theme.json` tokens become CSS custom properties via
[`lib/theme/index.ts`](lib/theme/index.ts); Tailwind reads those variables (see
`tailwind.config.ts`). Change one token and the **entire site re-themes**,
including dark mode. A pre-paint inline script applies the saved color mode to
avoid a flash.

### Composing a page

A page is a JSON list of sections rendered by
[`components/SectionRenderer.tsx`](components/SectionRenderer.tsx):

```json
{
  "title": "Home",
  "sections": [
    { "type": "hero", "heading": "...", "ctas": [] },
    { "type": "features", "heading": "...", "items": [] }
  ]
}
```

Reorder, remove, or duplicate sections by editing the array — no code.

## Available sections

`hero` · `about` · `features` · `services` · `projects` · `testimonials` ·
`faq` · `pricing` · `contact`

### Adding a new section

1. Add a variant to the `sectionSchema` union in `lib/schemas.ts`.
2. Build the component in `components/sections/`.
3. Register it in `components/SectionRenderer.tsx` (the `switch` is
   exhaustiveness-checked, so TypeScript will remind you).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run the tests (Node 22.18 or newer) |

## Updating an existing site

Post front matter must be YAML. If any post uses another format or has a YAML
mistake, the build stops and lists every file to change. Before you update a site that is already built
from this template, check the first line of each post:

```bash
head -n 1 content/posts/*.md
```

Each first line should be `---` (`---yaml` and `---yml` also work). If a post
shows anything else after `---`, rewrite its front matter as YAML first:

```markdown
---
title: "My post"
date: "2026-01-01"
---
```

Colors, fonts and the radius in `content/theme.json` must each be one plain CSS
value. Hex colors, color names, `rgb()`, `oklch()`, `var()`, `calc()` and your own
font names all keep working. A value the site can't use is replaced with this
template's default, so the site may look different after the update. This applies
to values that contain any of these:

- `;`, except a single one at the end, which is dropped (`#fff;` becomes `#fff`)
- `:` `{` `}` `<` `>` `@`, `\`, or `!` other than `!important`
- a CSS comment
- a quote or bracket that is never closed
- `url()` or another function that isn't for colors or sizes

The same goes for a section's background color. A background image must be one
path or web address; without quotes around it, it can't contain spaces, quotes,
brackets or `\`. A section value the site can't use is left out.

To check, run `npm run build` after updating and look for lines like these.
The build does not stop:

```
[content] content/theme.json — colors.light.primary: not a plain CSS value, using the default
[blocks] background.imageSrc is not a plain value, leaving it out (id=hero, page=landing)
```

## License

MIT — open source and free to use.
