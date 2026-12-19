import { test, expect } from '@playwright/test';
import { allHrefs, allIds } from '../../utils/html';

test.describe('Link integrity', () => {
  let html = '';
  test.beforeAll(async ({ request }) => {
    html = await (await request.get('/')).text();
  });

  test('every in-page anchor has a matching target', async () => {
    const ids = allIds(html);
    const anchors = allHrefs(html).filter((h) => h.startsWith('#'));
    expect(anchors.length).toBeGreaterThan(0);
    const missing = anchors.filter((h) => !ids.has(h.slice(1)));
    expect(missing).toEqual([]);
  });

  test('every same-site link resolves', async ({ request }) => {
    const local = [...new Set(allHrefs(html).filter((h) => !/^(#|mailto:|https?:)/.test(h)))];
    for (const path of local) {
      const res = await request.get(path);
      expect.soft(res.status(), path).toBe(200);
    }
  });

  test('external profile links are reachable @external', async ({ request }) => {
    const external = [...new Set(allHrefs(html).filter((h) => h.startsWith('https://')))];
    for (const url of external) {
      const res = await request.get(url, { maxRedirects: 5, failOnStatusCode: false });
      // LinkedIn answers bots with 999; that still proves the profile URL is live.
      expect.soft([200, 999], url).toContain(res.status());
    }
  });

  test('home page and résumé agree on contact details', async ({ request }) => {
    const resume = await (await request.get('resume/resume.html')).text();
    const pick = (s: string, re: RegExp) => [...new Set([...s.matchAll(re)].map((m) => m[0].toLowerCase()))].sort();
    const mail = /mailto:[^"]+/g;
    // Profile roots only, so a link to one of my repos doesn't count as a profile.
    const profiles = /https:\/\/(?:linkedin\.com\/in|github\.com)\/[^"\/]+(?=")/g;
    expect(pick(resume, mail)).toEqual(pick(html, mail));
    expect(pick(resume, profiles)).toEqual(pick(html, profiles));
  });
});
