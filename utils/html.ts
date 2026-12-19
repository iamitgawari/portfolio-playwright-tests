/** Small, dependency-free helpers for asserting on raw HTML in browser-free tests. */
export function metaContent(html: string, key: string): string | undefined {
  const re = new RegExp(`<meta\\s+(?:name|property)="${key}"\\s+content="([^"]*)"`, 'i');
  return html.match(re)?.[1];
}

export function linkHref(html: string, rel: string): string | undefined {
  return html.match(new RegExp(`<link\\s+rel="${rel}"\\s+href="([^"]*)"`, 'i'))?.[1];
}

export function allHrefs(html: string): string[] {
  return [...html.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
}

export function allIds(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/gi)].map((m) => m[1]));
}

export function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => JSON.parse(m[1]));
}
