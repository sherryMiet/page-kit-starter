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

/**
 * Split each post into front matter and body. Throws once with every post
 * whose front matter is not YAML, so they can all be fixed in one go.
 */
export function parsePosts<T extends { path: string; raw: string }>(
  files: T[],
): (T & { data: unknown; content: string })[] {
  const rejected = files.filter((file) => isOtherLanguage(file.raw));
  if (rejected.length > 0) {
    const lines = rejected.map((file) => `  - ${file.path}`);
    throw new Error(
      `Post front matter must be YAML. Change the front matter of these files to YAML:\n${lines.join("\n")}`,
    );
  }
  return files.map((file) => {
    const { data, content } = matter(file.raw);
    return { ...file, data, content };
  });
}
