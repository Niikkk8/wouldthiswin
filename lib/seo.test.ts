import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "vitest";
import { copy } from "./copy";
import { MAX_DESCRIPTION, MAX_TITLE, fit, pageMeta } from "./seo";
import { breadcrumbs, webApplication } from "./structured-data";

describe("metadata", () => {
  test("titles and descriptions are cut at a word, never past the limit", () => {
    assert.equal(fit("short", 60), "short");
    const cut = fit("word ".repeat(40), MAX_TITLE);
    assert.ok(cut.length <= MAX_TITLE && cut.endsWith("…"));
  });

  test("every page has a canonical URL and OG and Twitter tags", () => {
    const m = pageMeta({ title: "T", description: "D", path: "/guides" });
    assert.match(String(m.alternates?.canonical), /\/guides$/);
    assert.equal(m.openGraph?.title, "T");
    assert.ok(m.twitter);
  });

  test("the site's own titles and descriptions already fit", () => {
    const pairs = [
      [copy.meta.title, copy.meta.description],
      [copy.seo.demo.title, copy.seo.demo.description],
      [copy.seo.privacy.title, copy.privacy.lede],
      [copy.seo.guides.title, copy.seo.guides.description],
    ];
    for (const [t, d] of pairs) {
      assert.ok(t.length <= MAX_TITLE, t);
      assert.ok(d.length <= MAX_DESCRIPTION, d);
    }
  });

  test("every guide's title and description fit", () => {
    const dir = path.join(process.cwd(), "content/guides");
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mdx"))) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      const title = src.match(/title:\s*"([^"]+)"/)?.[1] ?? "";
      const description = src.match(/description:\s*"([^"]+)"/)?.[1] ?? "";
      assert.ok(title && title.length <= MAX_TITLE, `${f}: ${title}`);
      assert.ok(
        description && description.length <= MAX_DESCRIPTION,
        `${f}: ${description.length}`,
      );
    }
  });
});

describe("structured data", () => {
  test("the app is free developer software, by a person", () => {
    const g = webApplication()["@graph"] as Record<string, unknown>[];
    const app = g.find((x) => x["@type"] === "SoftwareApplication")!;
    assert.equal(app.applicationCategory, "DeveloperApplication");
    assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
    assert.ok(g.some((x) => x["@type"] === "WebSite") && g.some((x) => x["@type"] === "Person"));
  });

  test("breadcrumbs start at home and number from 1", () => {
    const b = breadcrumbs([{ name: "Guides", path: "/guides" }]);
    assert.deepEqual(
      b.itemListElement.map((i) => i.position),
      [1, 2],
    );
  });
});

describe("guide drafts", () => {
  test("a draft exists only outside production", async () => {
    const { visible } = await import("./guides");
    assert.equal(visible({ draft: true }, { NODE_ENV: "production" }), false);
    assert.equal(visible({ draft: true }, { NODE_ENV: "development" }), true);
    assert.equal(visible({}, { NODE_ENV: "production" }), true);
  });

  test("every guide links two others that exist, and home", () => {
    const dir = path.join(process.cwd(), "content/guides");
    const slugs = fs
      .readdirSync(dir)
      .filter((x) => x.endsWith(".mdx"))
      .map((x) => x.slice(0, -4));
    for (const slug of slugs) {
      const src = fs.readFileSync(path.join(dir, `${slug}.mdx`), "utf8");
      const related = [
        ...(src.match(/related:\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g),
      ].map((m) => m[1]);
      assert.ok(related.length >= 2 && related.every((r) => slugs.includes(r)), slug);
      if (/draft:\s*true/.test(src)) assert.match(src, /\]\(\/\)/, `${slug} links home`);
      assert.doesNotMatch(src, /\u2014/, `${slug} has no em dashes`);
    }
  });
});

describe("public repos notice", () => {
  test("the landing form says public repos only before the commitment, without em dashes", () => {
    assert.match(copy.landing.publicOnly, /^Public repos only\./);
    assert.ok(!copy.landing.publicOnly.includes("—"));
    assert.ok(copy.landing.underButton.includes("6 minutes"));
  });

  test("the form renders the notice ahead of the time estimate", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "components/landing/repo-form.tsx"), "utf8");
    assert.ok(src.indexOf("copy.landing.publicOnly") > 0);
    assert.ok(src.indexOf("copy.landing.publicOnly") < src.indexOf("copy.landing.underButton"));
  });
});
