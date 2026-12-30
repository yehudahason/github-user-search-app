import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { resolve } from "node:path";
import axe from "axe-core";

let browser;
const baseURL = "http://devfinder.test/github-user-search-app/";
const corsHeaders = { "access-control-allow-origin": "*" };
const profile = {
  name: "The Octocat",
  login: "octocat",
  avatar_url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'/%3E",
  bio: "GitHub profile",
  created_at: "2011-01-25T18:44:36Z",
  public_repos: 8,
  followers: 123,
  following: 4,
  location: "San Francisco",
  twitter_username: null,
  blog: "https://example.com",
  company: "@github",
};

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function open(t, { routeUser, ...options } = {}) {
  const page = await browser.newPage(options);
  t.after(() => page.close());
  // Tests are independent of external fonts, API limits and network availability.
  await page.route(`${baseURL}**`, async (route) => {
    const path = new URL(route.request().url()).pathname.slice(new URL(baseURL).pathname.length);
    await route.fulfill({ path: resolve("dist", path || "index.html") });
  });
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await page.route("https://api.github.com/users/*", async (route) => {
    const username = decodeURIComponent(new URL(route.request().url()).pathname.split("/").at(-1));
    if (routeUser && await routeUser(route, username)) return;
    await route.fulfill({ headers: corsHeaders, json: { ...profile, login: username, name: username === "octocat" ? profile.name : username } });
  });
  await page.goto(baseURL);
  return page;
}

async function focused(locator) {
  assert.ok(await locator.evaluate((element) => element === document.activeElement));
  assert.ok(await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
  }), "Focused control must have a visible outline");
}

async function ready(page) {
  await page.getByRole("heading", { name: "The Octocat" }).waitFor();
}

async function audit(page) {
  await page.evaluate(axe.source);
  const results = await page.evaluate(async () => window.axe.run({
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
  }));
  assert.deepEqual(results.violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  })), []);
}

test("keyboard focus survives loading, results, and theme changes", async (t) => {
  const page = await open(t, {
    routeUser: async (route, username) => {
      if (username === "new-user") await delay(300);
      return false;
    },
  });
  await ready(page);
  await page.keyboard.press("Tab");
  const theme = page.getByRole("button", { name: "Switch to dark theme" });
  await focused(theme);
  await page.keyboard.press("Space");
  await focused(page.getByRole("button", { name: "Switch to light theme" }));
  assert.ok(await page.locator("body").evaluate((element) => element.classList.contains("dark")));
  await page.keyboard.press("Tab");
  const input = page.getByRole("searchbox", { name: "Search GitHub username" });
  await focused(input);
  await input.fill("new-user");
  await page.keyboard.press("Enter");
  await page.getByRole("status").filter({ hasText: "Loading GitHub profile for new-user." }).waitFor({ state: "attached" });
  await focused(input);
  await page.getByRole("heading", { name: "new-user", exact: true }).waitFor();
  await focused(input);
  assert.equal(await input.inputValue(), "");
  assert.match(await page.getByRole("status").textContent(), /loaded for new-user/);
  await page.keyboard.press("Tab");
  await focused(page.getByRole("button", { name: "Search", exact: true }));
  await page.keyboard.press("Tab");
  await focused(page.getByRole("link", { name: /@new-user on GitHub/ }));
  await page.reload();
  await ready(page);
  assert.ok(await page.getByRole("button", { name: "Switch to light theme" }).isVisible());
});

test("invalid input and API errors announce feedback without losing focus", async (t) => {
  const page = await open(t, {
    routeUser: async (route, username) => {
      if (username === "octocat") return false;
      await route.fulfill({ headers: corsHeaders, status: username === "missing" ? 404 : 429, json: {} });
      return true;
    },
  });
  await ready(page);
  const input = page.getByRole("searchbox");
  await input.fill("   ");
  await input.press("Enter");
  assert.equal(await input.getAttribute("aria-invalid"), "true");
  assert.equal(await page.getByRole("alert").textContent(), "Enter a GitHub username.");
  await focused(input);
  await input.fill("missing");
  assert.equal(await input.getAttribute("aria-invalid"), null);
  await input.press("Enter");
  await page.getByRole("heading", { name: "User not found" }).waitFor();
  assert.match(await page.getByRole("status").textContent(), /User not found/);
  await focused(input);
  await input.fill("limited");
  await input.press("Enter");
  await page.getByRole("heading", { name: "GitHub API rate limit reached" }).waitFor();
  await focused(input);
  await input.fill("octocat");
  await input.press("Enter");
  await ready(page);
});

test("a slow initial request cannot overwrite a newer search or erase newly typed input", async (t) => {
  const page = await open(t, {
    routeUser: async (route, username) => {
      if (username === "octocat" || username === "slow") {
        await delay(450);
        await route.fulfill({ headers: corsHeaders, json: { ...profile, name: username, login: username } }).catch(() => {});
        return true;
      }
      if (username === "fast") await delay(120);
      return false;
    },
  });
  const input = page.getByRole("searchbox");
  await input.fill("slow");
  await input.press("Enter");
  await input.fill("fast");
  await input.press("Enter");
  await input.fill("next");
  await page.getByRole("heading", { name: "fast", exact: true }).waitFor();
  await delay(500);
  assert.ok(await page.getByRole("heading", { name: "fast", exact: true }).isVisible());
  assert.equal(await input.inputValue(), "next");
});

test("profile information is labeled and both themes pass automated accessibility checks", async (t) => {
  const page = await open(t);
  await ready(page);
  const article = page.getByRole("article", { name: "The Octocat" });
  assert.equal(await article.getByRole("listitem").count(), 4);
  assert.match(await article.getByRole("listitem").nth(1).textContent(), /Twitter: Not Available/);
  assert.ok(await article.getByRole("link", { name: /Personal website: https:\/\/example.com/ }).isVisible());
  assert.equal(await article.getByRole("link", { name: /Company: @github/ }).getAttribute("href"), "https://github.com/github");
  await audit(page);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await audit(page);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await audit(page);
});

test("small screens, long profile values, and forced colors remain usable", async (t) => {
  const page = await open(t, {
    viewport: { width: 320, height: 700 },
    forcedColors: "active",
    routeUser: async (route, username) => {
      if (username !== "long") return false;
      await route.fulfill({ headers: corsHeaders, json: {
        ...profile,
        name: "VeryLongName".repeat(15),
        location: "LongLocation".repeat(15),
        blog: "https://example.com/" + "long".repeat(40),
        bio: "LongBio".repeat(30),
      } });
      return true;
    },
  });
  await ready(page);
  await page.getByRole("searchbox").fill("long");
  await page.getByRole("searchbox").press("Enter");
  await page.getByRole("heading", { name: /^VeryLongName/ }).waitFor();
  assert.equal(await page.getByText("Location:", { exact: true }).evaluate((element) => getComputedStyle(element).position), "static");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("button", { name: "Search", exact: true }).focus();
  await focused(page.getByRole("button", { name: "Search", exact: true }));
});
