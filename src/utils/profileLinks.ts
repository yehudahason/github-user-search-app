export function getWebsiteUrl(value: string | null): string | undefined {
  const website = value?.trim();
  if (!website) return undefined;

  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(website) ? website : `https://${website}`,
    );
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch {
    // Some profiles contain invalid URLs; display them as plain text.
  }

  return undefined;
}

export function getGithubUrl(value: string): string {
  return `https://github.com/${encodeURIComponent(value.replace(/^@/, ""))}`;
}
