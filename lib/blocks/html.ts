// VENDORED FROM page-kit src/lib/blocks/html.ts — DO NOT EDIT; sync from the page-kit repo.
/**
 * Restricted HTML helpers for `text` blocks.
 *
 * Text blocks store a small subset of HTML produced by our own editor. These
 * helpers run on the server/build side to (a) sanitize that HTML down to the
 * whitelist and (b) report out-of-whitelist tags for build warnings. Input is
 * trusted-ish (our own editor), so this is deliberately simpler than a full
 * DOMPurify-grade sanitizer — but it must still strip scripts, comments,
 * attributes and dangerous URL schemes.
 *
 * NOTE: this file is vendored into page-kit-starter (lib/blocks/html.ts).
 * Keep it dependency-free, and sync the copy after editing.
 */

/** The only tags allowed inside a `text` block. Single source of truth. */
export const RESTRICTED_HTML_TAGS = ["p", "br", "strong", "em", "b", "i", "a", "ul", "ol", "li"] as const;

const ALLOWED_TAGS = new Set<string>(RESTRICTED_HTML_TAGS);

/** Matches comments, script/style elements (with content), and lone tags. */
const HTML_TOKEN_PATTERN =
  /<!--[\s\S]*?(?:-->|$)|<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)|<\/?([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi;

const HREF_PATTERN = /href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;

/** True when the href resolves to a javascript:/data:/vbscript: scheme. */
function hasDangerousScheme(href: string): boolean {
  // Browsers ignore whitespace and control characters inside the scheme, so
  // "  java\nscript:" is still executable. Strip them before checking.
  const collapsed = href.replace(/[\s\u0000-\u001f]/g, "").toLowerCase();
  return /^(javascript|data|vbscript):/.test(collapsed);
}

function escapeAttribute(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const ESCAPED_CHARACTERS: Record<string, string> = { "&amp;": "&", "&quot;": '"', "&lt;": "<", "&gt;": ">" };

/**
 * Exact inverse of escapeAttribute, so an already escaped href is not escaped
 * twice. Any other entity stays as written and ends up as literal text.
 */
function unescapeAttribute(value: string): string {
  return value.replace(/&(?:amp|quot|lt|gt);/g, (entity) => ESCAPED_CHARACTERS[entity]);
}

/** Write one allowed tag from scratch; nothing from the source is copied except a safe href. */
function buildTag(name: string, closing: boolean, attrs: string): string {
  if (closing) return `</${name}>`;
  if (name === "a") {
    const match = attrs.match(HREF_PATTERN);
    const rawHref = match?.[1] ?? match?.[2] ?? match?.[3];
    const href = rawHref === undefined ? undefined : unescapeAttribute(rawHref);
    if (href !== undefined && !hasDangerousScheme(href)) {
      return `<a href="${escapeAttribute(href)}">`;
    }
  }
  return `<${name}>`;
}

/**
 * Reduce `html` to the restricted whitelist:
 * - comments and <script>/<style> elements are removed together with their content;
 * - tags outside the whitelist lose their markup but keep their text content;
 * - <a> keeps only a safe `href` (javascript:/data:/vbscript: are dropped);
 * - every other whitelisted tag keeps no attributes at all;
 * - any other `<` becomes text (`&lt;`).
 *
 * Every tag in the result was written by buildTag, and cleaning the result
 * again returns it unchanged.
 */
export function sanitizeRestrictedHtml(html: string): string {
  let result = "";
  let last = 0;
  for (const match of html.matchAll(HTML_TOKEN_PATTERN)) {
    result += html.slice(last, match.index).replaceAll("<", "&lt;");
    last = match.index + match[0].length;
    // No name: a comment or <script>/<style> element.
    const name = match[2]?.toLowerCase();
    if (name !== undefined && ALLOWED_TAGS.has(name)) {
      result += buildTag(name, match[0].startsWith("</"), match[3]);
    }
  }
  return result + html.slice(last).replaceAll("<", "&lt;");
}

/**
 * List the tag names in `html` that fall outside the whitelist (deduped,
 * lowercase). Used to surface build warnings for `text` blocks.
 */
export function findDisallowedHtmlTags(html: string): string[] {
  const found = new Set<string>();
  const withoutComments = html.replace(/<!--[\s\S]*?(?:-->|$)/g, "");
  const tagPattern = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:"[^"]*"|'[^']*'|[^"'>])*>/g;

  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(withoutComments)) !== null) {
    const name = match[1].toLowerCase();
    if (!ALLOWED_TAGS.has(name)) {
      found.add(name);
    }
  }

  return [...found];
}
