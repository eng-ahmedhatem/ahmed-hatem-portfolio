import assert from "node:assert/strict";
import { test } from "node:test";

import { getBundledSnapshot, validateContentPayload } from "../server/content";
import { MockContentRepository } from "../src/data/repositories/mock-content-repository";
import { legalPages } from "../src/data/mock/legal-pages";
import type { BlogPost } from "../src/domain/content/types";

test("legal pages are valid CMS records in both languages", () => {
  for (const page of legalPages) {
    const parsed = validateContentPayload("static-page", page);
    assert.equal(parsed.success, true, JSON.stringify(parsed.error?.issues[0]));
    assert.ok(page.translations.ar?.body.length && page.translations.en?.body.length);
  }
});

test("legal pages resolve with self-localized paths and appear in the sitemap", async () => {
  const repository = new MockContentRepository(getBundledSnapshot());
  const terms = await repository.getStaticPage("ar", "terms");
  assert.deepEqual(terms.alternatePaths, { ar: "/terms", en: "/en/terms" });
  const routes = await repository.getRouteManifest();
  const legal = routes.filter((route) => route.kind === "legal");
  assert.deepEqual(legal.map((route) => route.paths), [
    { ar: "/refund-policy", en: "/en/refund-policy" },
    { ar: "/terms", en: "/en/terms" },
  ]);
});

test("a newly published article is added to the sitemap, a draft is not", async () => {
  const snapshot = getBundledSnapshot();
  const base = structuredClone(snapshot.posts[0]) as BlogPost;
  const fresh: BlogPost = {
    ...base,
    id: "post-fresh",
    status: "published",
    publishedAt: "2026-12-16T09:00:00.000Z",
    updatedAt: "2026-12-16T09:00:00.000Z",
    translations: {
      ar: { ...base.translations.ar!, slug: "مقال-جديد" },
      en: { ...base.translations.en!, slug: "a-new-article" },
    },
  };
  const draft: BlogPost = { ...fresh, id: "post-draft", status: "draft", translations: { ar: { ...fresh.translations.ar!, slug: "مسودة" } } };
  const routes = await new MockContentRepository({ ...snapshot, posts: [...snapshot.posts, fresh, draft] }).getRouteManifest();
  const added = routes.find((route) => route.id === "route-post-fresh");
  assert.deepEqual(added?.paths, { ar: "/blog/مقال-جديد", en: "/en/blog/a-new-article" });
  assert.equal(routes.some((route) => route.id === "route-post-draft"), false);
});
