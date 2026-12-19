import { test, expect } from '@playwright/test';
import { jsonLd, linkHref, metaContent } from '../../utils/html';
import { PROFILE } from '../../utils/sections';

const LIVE_URL = 'https://iamitgawari.github.io/';

test.describe('SEO and link previews', () => {
  let html = '';
  test.beforeAll(async ({ request }) => {
    html = await (await request.get('/')).text();
  });

  test('title and description fit search result limits', async () => {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    const description = metaContent(html, 'description') ?? '';
    expect(title.length).toBeGreaterThan(10);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length, 'meta description is cut off in search results past 160 characters').toBeLessThanOrEqual(160);
  });

  test('canonical URL points at the live site', async () => {
    expect(linkHref(html, 'canonical')).toBe(LIVE_URL);
    expect(metaContent(html, 'og:url')).toBe(LIVE_URL);
  });

  test('Open Graph tags give LinkedIn a full preview card', async () => {
    expect(metaContent(html, 'og:title'), 'og:title').toBeTruthy();
    expect(metaContent(html, 'og:description'), 'og:description').toBeTruthy();
    expect(metaContent(html, 'og:type'), 'og:type').toBeTruthy();
    // Without og:image, LinkedIn and Slack show the link with no picture.
    const image = metaContent(html, 'og:image');
    expect(image, 'og:image is missing').toBeDefined();
    expect(image).toMatch(/^https:\/\//);
  });

  test('structured data describes the person correctly', async () => {
    const person = jsonLd(html).find((d) => d['@type'] === 'Person');
    expect(person, 'Person JSON-LD').toBeDefined();
    expect(person!.name).toBe(PROFILE.name);
    expect(person!.url).toBe(LIVE_URL);
    expect(person!.sameAs).toEqual(expect.arrayContaining([PROFILE.linkedin, PROFILE.github]));
  });
});
