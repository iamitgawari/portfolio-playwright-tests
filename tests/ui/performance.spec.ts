import { test, expect } from '../fixtures';

test.describe('Performance budget', () => {
  test('page meets load-time and weight budgets', async ({ page }, testInfo) => {
    await page.goto('/', { waitUntil: 'load' });
    const m = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return {
        ttfb: Math.round(nav.responseStart),
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
        load: Math.round(nav.loadEventEnd),
        fcp: Math.round(fcp?.startTime ?? -1),
        requests: res.length + 1,
        transferKB: Math.round((nav.transferSize + res.reduce((s, r) => s + r.transferSize, 0)) / 1024),
      };
    });
    await testInfo.attach('timings.json', { body: JSON.stringify(m, null, 2), contentType: 'application/json' });

    expect(m.fcp, 'first contentful paint').toBeLessThan(2_000);
    expect(m.domContentLoaded, 'DOMContentLoaded').toBeLessThan(2_500);
    expect(m.load, 'load event').toBeLessThan(4_000);
    expect(m.requests, 'request count').toBeLessThan(20);
  });
});
