import matter from "gray-matter";

/**
 * The only module that uses gray-matter. Post front matter is YAML only: the
 * package also supports other languages, which PageKit never accepts.
 */

// The package reads this same object on every call, whatever options it gets.
const { engines } = matter as unknown as { engines: Record<string, unknown> };
for (const name of Object.keys(engines)) {
  if (name !== "yaml") delete engines[name];
}

/** Whether the text opens with front matter marked as anything but YAML. */
function isOtherLanguage(raw: string): boolean {
  const text = raw.replace(/^\uFEFF/, "");
  if (!text.startsWith("---") || text[3] === "-") return false;
  const { name } = matter.language(text);
  return name !== "" && !["yaml", "yml"].includes(name.toLowerCase());
}

/** "content/posts/a.md (near line 3)" for a YAML mistake; the parser's own message quotes the file. */
function withLine(path: string, error: unknown): string {
  // The parser counts from 0, starting at the opening "---" line.
  const line = (error as { mark?: { line?: number } }).mark?.line;
  return line === undefined ? path : `${path} (near line ${line + 1})`;
}

/**
 * Split each post into front matter and body. Throws once with every post
 * whose front matter can't be read, so they can all be fixed in one go. The
 * message names the files and never quotes them.
 */
export function parsePosts<T extends { path: string; raw: string }>(
  files: T[],
): (T & { data: unknown; content: string })[] {
  const notYaml: string[] = [];
  const invalid: string[] = [];
  const posts: (T & { data: unknown; content: string })[] = [];
  for (const file of files) {
    if (isOtherLanguage(file.raw)) {
      notYaml.push(file.path);
      continue;
    }
    try {
      // Passing options skips the package's cache, which keeps a file whose
      // YAML failed as one without any data.
      const { data, content } = matter(file.raw, {});
      posts.push({ ...file, data, content });
    } catch (error) {
      invalid.push(withLine(file.path, error));
    }
  }
  const problems = [
    ["Post front matter must be YAML. Change the front matter of these files to YAML:", notYaml],
    ["Post front matter has a YAML mistake. Fix it in these files:", invalid],
  ] as const;
  const message = problems
    .filter(([, paths]) => paths.length > 0)
    .map(([title, paths]) => [title, ...paths.map((path) => `  - ${path}`)].join("\n"))
    .join("\n");
  if (message) throw new Error(message);
  return posts;
}
