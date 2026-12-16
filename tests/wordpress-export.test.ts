import assert from "node:assert/strict";
import { test } from "node:test";

import { getBundledSnapshot } from "../server/content";
import { blocksToGutenberg, buildWordPressExport, cdata } from "../server/wordpress-export";
import type { BlogPost } from "../src/domain/content/types";

const snapshot = getBundledSnapshot();
const base = { siteUrl: "https://portfolio.example", siteTitle: "Ahmed Hatem", authorName: "Ahmed Hatem", now: new Date("2026-12-16T10:00:00Z") };

function count(xml: string, pattern: RegExp) {
  return xml.match(pattern)?.length ?? 0;
}

test("posts export is a WXR 1.2 document WordPress can import", () => {
  const result = buildWordPressExport({ ...base, type: "posts", locale: "ar", posts: snapshot.posts, categories: snapshot.categories });
  assert.ok(result.items > 0);
  assert.match(result.xml, /^<\?xml version="1.0" encoding="UTF-8" \?>/);
  assert.match(result.xml, /<wp:wxr_version>1\.2<\/wp:wxr_version>/);
  assert.match(result.xml, /xmlns:wp="http:\/\/wordpress\.org\/export\/1\.2\/"/);
  assert.equal(count(result.xml, /<wp:post_type><!\[CDATA\[post\]\]><\/wp:post_type>/g), result.items);
  // Every post has a featured image attachment and a thumbnail link to it.
  assert.equal(count(result.xml, /<wp:meta_key><!\[CDATA\[_thumbnail_id\]\]><\/wp:meta_key>/g), result.items);
  assert.equal(count(result.xml, /<wp:post_type><!\[CDATA\[attachment\]\]><\/wp:post_type>/g), result.items);
  assert.match(result.xml, /<wp:attachment_url><!\[CDATA\[https:\/\//);
  // SEO fields for Rank Math and Yoast, and Gutenberg markup in the body.
  assert.match(result.xml, /rank_math_description/);
  assert.match(result.xml, /_yoast_wpseo_metadesc/);
  assert.match(result.xml, /<!-- wp:paragraph -->/);
  assert.match(result.xml, /<category domain="category" nicename="/);
  assert.match(result.filename, /^blog-posts-ar-wordpress-2026-12-16\.xml$/);
});

test("Arabic export never falls back to English content", () => {
  const post = structuredClone(snapshot.posts[0]) as BlogPost;
  const englishOnly = { ...post, id: "english-only", translations: { en: post.translations.en } } as BlogPost;
  const result = buildWordPressExport({ ...base, type: "posts", locale: "ar", posts: [englishOnly], categories: snapshot.categories });
  assert.equal(result.items, 0);
  assert.equal(result.skipped, 1);
});

test("drafts are skipped unless requested", () => {
  const draft = { ...(structuredClone(snapshot.posts[0]) as BlogPost), status: "draft" as const };
  assert.equal(buildWordPressExport({ ...base, type: "posts", locale: "en", posts: [draft] }).items, 0);
  const withDrafts = buildWordPressExport({ ...base, type: "posts", locale: "en", posts: [draft], includeDrafts: true });
  assert.equal(withDrafts.items, 1);
  assert.match(withDrafts.xml, /<wp:status><!\[CDATA\[draft\]\]><\/wp:status>/);
});

test("projects export is an organised case study with details, gallery and custom fields", () => {
  const result = buildWordPressExport({ ...base, type: "projects", locale: "en", projects: snapshot.projects });
  assert.equal(result.items, snapshot.projects.filter((project) => project.translations.en).length);
  assert.match(result.xml, /<wp:cat_name><!\[CDATA\[Projects\]\]><\/wp:cat_name>/);
  assert.match(result.xml, /<h2 class="wp-block-heading">Project details<\/h2>/);
  assert.match(result.xml, /<!-- wp:table \{"hasFixedLayout":false\} -->/);
  assert.match(result.xml, /project_type/);
  assert.match(result.filename, /^projects-en-wordpress-/);
});

test("block markup escapes HTML, shortcodes and CDATA terminators", () => {
  const html = blocksToGutenberg([
    { id: "a", type: "paragraph", text: "<script>alert(1)</script> & more" },
    { id: "b", type: "code", code: "[shortcode] <b>" },
    { id: "c", type: "heading", level: 3, text: "Title" },
    { id: "d", type: "list", items: ["one", "two"], ordered: true },
  ], base.siteUrl);
  assert.ok(!html.includes("<script>"));
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&#91;shortcode&#93;/);
  assert.match(html, /<!-- wp:heading \{"level":3\} -->/);
  assert.match(html, /<!-- wp:list \{"ordered":true\} -->\n<ol class="wp-block-list">/);
  assert.equal(cdata("a]]>b"), "<![CDATA[a]]]]><![CDATA[>b]]>");
});
