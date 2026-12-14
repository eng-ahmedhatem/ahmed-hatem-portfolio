import assert from "node:assert/strict";
import { test } from "node:test";
import { getBundledSnapshot, validateContentPayload } from "../server/content";
import { defaultBuildShowcase } from "../src/data/defaults/build-showcase";
import { withHomepageCopyDefaults } from "../src/data/defaults/homepage-copy";
import { MockContentRepository } from "../src/data/repositories/mock-content-repository";
import type { Homepage, Project } from "../src/domain/content/types";

test("homepage saved before the build showcase existed gets editable defaults", () => {
  const homepage = withHomepageCopyDefaults(getBundledSnapshot().homepage);
  assert.equal(homepage.buildShowcase?.enabled, true);
  assert.deepEqual(homepage.translations.ar?.buildShowcase, defaultBuildShowcase.ar);
  assert.deepEqual(homepage.translations.en?.buildShowcase, defaultBuildShowcase.en);
  assert.ok(homepage.translations.ar?.hero.galleryHint);
  assert.equal(validateContentPayload("homepage", homepage).success, true);
});

test("CMS-authored build showcase copy is kept, not replaced by defaults", () => {
  const homepage = withHomepageCopyDefaults(getBundledSnapshot().homepage);
  const edited = structuredClone(homepage) as Homepage;
  edited.buildShowcase = { enabled: false, projectId: "custom-project" };
  edited.translations.ar!.buildShowcase = { ...defaultBuildShowcase.ar, eyebrow: "خدماتي" };
  const again = withHomepageCopyDefaults(edited);
  assert.equal(again.buildShowcase?.enabled, false);
  assert.equal(again.translations.ar?.buildShowcase?.eyebrow, "خدماتي");
});

test("build showcase needs exactly three steps", () => {
  const homepage = structuredClone(withHomepageCopyDefaults(getBundledSnapshot().homepage)) as Homepage;
  homepage.translations.en!.buildShowcase = { ...defaultBuildShowcase.en, steps: defaultBuildShowcase.en.steps.slice(0, 2) };
  assert.equal(validateContentPayload("homepage", homepage).success, false);
});

test("image focal point is validated as a percentage", () => {
  const project = structuredClone(getBundledSnapshot().projects[0]) as Project;
  project.media = project.media.map((asset) => ({ ...asset, focus: { x: 30, y: 70 } }));
  assert.equal(validateContentPayload("project", project).success, true);
  project.media = project.media.map((asset) => ({ ...asset, focus: { x: 130, y: 70 } }));
  assert.equal(validateContentPayload("project", project).success, false);
});

test("resolved homepage exposes the showcase in both languages", async () => {
  const repository = new MockContentRepository(getBundledSnapshot());
  for (const locale of ["ar", "en"] as const) {
    const homepage = await repository.getHomepage(locale);
    assert.equal(homepage.buildShowcase.steps.length, 3);
    assert.ok(homepage.buildShowcase.tools.length >= 2);
    assert.ok(homepage.buildShowcase.events.length >= 1);
  }
});
