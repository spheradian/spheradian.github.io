// Run with: node --test tests/site/pages.test.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const docs = new URL("../../docs/", import.meta.url);
const read = (path) => readFileSync(new URL(path, docs), "utf8");
const pages = ["index.html", "progress/index.html"];

test("every local file that a page names exists", () => {
  for (const page of pages) {
    for (const [, target] of read(page).matchAll(/(?:href|src)="([^"#]+)[^"]*"/g)) {
      if (target.startsWith("https://")) continue;
      const url = new URL(target.endsWith("/") ? `${target}index.html` : target, new URL(page, docs));
      assert.ok(existsSync(url), `${page} names ${target}`);
    }
  }
});

test("every page says its own address and limits what it can load", () => {
  for (const page of pages) {
    const address = `https://spheradian.github.io/${page.replace("index.html", "")}`;
    assert.ok(read(page).includes(`<link rel="canonical" href="${address}">`), page);
    assert.match(read(page), /Content-Security-Policy" content="default-src 'none'/);
  }
});

test("the home page starts with the numbers of the saved progress data", () => {
  const { releases, github } = JSON.parse(read("progress/data.json"));
  const first = releases.find((release) => release.version === "v0.1");
  const items = [...first.deliverables, ...first.gate];
  const expected = {
    "release-done": items.filter((item) => item.state === "done").length,
    "release-total": items.length,
    "steps-done": github.desktopSteps.filter((step) => step.done).length,
    "steps-total": github.desktopSteps.length,
  };
  for (const [id, number] of Object.entries(expected)) {
    assert.ok(read("index.html").includes(`<span id="${id}">${number}</span>`), id);
  }
});
