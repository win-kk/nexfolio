import { test, expect } from "./fixtures";

test.describe("public slug status codes", () => {
  test("missing portfolio and resume slugs return HTTP 404", async ({ request }) => {
    const unknown = await request.get("/this-route-does-not-exist-xyz", { maxRedirects: 0 });
    expect(unknown.status()).toBe(404);

    const portfolio = await request.get("/p/definitely-missing-slug-xyz", { maxRedirects: 0 });
    expect(portfolio.status()).toBe(404);
    expect(await portfolio.text()).toContain("This page is not here.");

    const resume = await request.get("/r/definitely-missing-slug-xyz", { maxRedirects: 0 });
    expect(resume.status()).toBe(404);
    expect(await resume.text()).toContain("This page is not here.");
  });

  test("sitemap omits unpublished or missing public slugs", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.ok()).toBeTruthy();
    const xml = await response.text();
    expect(xml).not.toContain("/p/definitely-missing-slug-xyz");
    expect(xml).not.toContain("/r/definitely-missing-slug-xyz");
  });
});
