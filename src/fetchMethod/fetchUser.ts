import type { GithubUser } from "../types";

export async function fetchUser(username: string, signal: AbortSignal): Promise<GithubUser> {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    { signal },
  );

  if (response.status === 404) {
    throw new Error("User not found");
  }

  if (response.status === 403 || response.status === 429) {
    throw new Error("GitHub API rate limit reached");
  }

  if (!response.ok) {
    throw new Error("Unable to load GitHub user");
  }

  return response.json() as Promise<GithubUser>;
}
