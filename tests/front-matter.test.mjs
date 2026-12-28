import assert from "node:assert/strict";
import test from "node:test";

import { parsePosts } from "../lib/front-matter.ts";

const post = (name, raw) => ({ path: `content/posts/${name}.md`, raw });

test("YAML front matter is read", () => {
  for (const open of ["---", "--- ", "---yaml", "---yml", "--- YAML ", "\uFEFF---"]) {
    const [{ data, content }] = parsePosts([post("a", `${open}\ntitle: "One"\ntags: [x]\n---\n\n## Body\n`)]);
    assert.deepEqual(data, { title: "One", tags: ["x"] }, JSON.stringify(open));
    assert.equal(content.trim(), "## Body");
  }
});

test("a post without front matter, or opening with a longer line, is all body", () => {
  for (const raw of ["Just text\n", "-----\nText\n"]) {
    const [{ data, content }] = parsePosts([post("a", raw)]);
    assert.deepEqual(data, {});
    assert.equal(content, raw);
  }
});

test("every post whose front matter is not YAML is listed at once, without its content", () => {
  globalThis.__read = 0;
  const body = "{ title: 'Secret', n: globalThis.__read++ }\n---\nBody\n";
  const opens = ["---js", "---javascript", "--- JavaScript ", "---json", "---coffee", "---toml", "\uFEFF---js"];
  const files = opens.flatMap((open, i) => ["\n", "\r\n"].map((end, j) => post(`bad-${i}-${j}`, `${open}\n${body}`.replaceAll("\n", end))));
  assert.throws(
    () => parsePosts([post("good", "---\ntitle: One\n---\n"), ...files]),
    (error) => {
      assert.match(error.message, /must be YAML/);
      for (const file of files) assert.ok(error.message.includes(`  - ${file.path}`), file.path);
      assert.ok(!error.message.includes("good.md"));
      assert.ok(!error.message.includes("Secret"));
      return true;
    },
  );
  assert.equal(globalThis.__read, 0);
});

test("every post with a YAML mistake is listed at once, by line and without its content", () => {
  const files = [
    post("good", "---\ntitle: One\n---\n"),
    post("quote", '---\ntitle: One\nexcerpt: "SECRET\ndate: x\n---\nBody\n'),
    post("colon", "---\ntitle: SECRET: two\n---\nBody\n"),
    post("alias", "---\r\ntitle: One\r\ntags: *SECRET\r\n---\r\nBody\r\n"),
    post("other", "---json\n{}\n---\n"),
  ];
  // Twice: a file that failed before must fail the same way again.
  for (let i = 0; i < 2; i++) {
    assert.throws(() => parsePosts(files), (error) => {
      assert.match(error.message, /must be YAML[^]*  - content\/posts\/other\.md\n[^]*YAML mistake/);
      assert.match(error.message, /  - content\/posts\/quote\.md \(near line \d\)/);
      assert.match(error.message, /  - content\/posts\/colon\.md \(near line 2\)/);
      assert.match(error.message, /  - content\/posts\/alias\.md \(near line 3\)/);
      assert.ok(!/SECRET|good/.test(error.message), error.message);
      return true;
    });
  }
});
