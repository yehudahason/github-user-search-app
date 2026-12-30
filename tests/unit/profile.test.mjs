import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate } from "../../src/utils/formatDate.ts";
import { getGithubUrl, getWebsiteUrl } from "../../src/utils/profileLinks.ts";
import { fetchUser } from "../../src/fetchMethod/fetchUser.ts";

test("formats GitHub dates in UTC and safely handles missing or invalid dates", () => {
  assert.equal(formatDate("2011-01-25T18:44:36Z"), "25 Jan 2011");
  assert.equal(formatDate("2011-01-25T23:30:00-02:00"), "26 Jan 2011");
  assert.equal(formatDate(null), "");
  assert.equal(formatDate("invalid"), "");
});

test("accepts HTTP(S) websites with or without a protocol", () => {
  assert.equal(getWebsiteUrl("example.com"), "https://example.com/");
  assert.equal(getWebsiteUrl(" https://example.com/page "), "https://example.com/page");
  assert.equal(getWebsiteUrl("http://example.com"), "http://example.com/");
});

test("rejects unsafe or invalid website links", () => {
  for (const value of [null, "", " ", "javascript:alert(1)", "data:text/html,test", "ftp://example.com", "not a url"]) {
    assert.equal(getWebsiteUrl(value), undefined);
  }
});

test("GitHub links encode profile names as a single path segment", () => {
  assert.equal(getGithubUrl("@github"), "https://github.com/github");
  assert.equal(getGithubUrl("test/name"), "https://github.com/test%2Fname");
});

test("fetch encodes the username, forwards cancellation and returns the data", async (t) => {
  const signal = new AbortController().signal;
  const payload = { login: "octocat" };
  const mock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.github.com/users/user%2Fname");
    assert.equal(options.signal, signal);
    return Response.json(payload);
  });
  assert.deepEqual(await fetchUser("user/name", signal), payload);
  assert.equal(mock.mock.callCount(), 1);
});

for (const [status, message] of [
  [404, "User not found"],
  [403, "GitHub API rate limit reached"],
  [429, "GitHub API rate limit reached"],
  [500, "Unable to load GitHub user"],
]) {
  test(`reports an HTTP ${status} error accurately`, async (t) => {
    t.mock.method(globalThis, "fetch", async () => new Response(null, { status }));
    await assert.rejects(fetchUser("octocat", new AbortController().signal), { message });
  });
}
