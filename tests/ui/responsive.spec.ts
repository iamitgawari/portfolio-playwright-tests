import { test, expect } from '../fixtures';

const VIEWPORTS = [
  { name: 'small phone', width: 360, height: 740 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1280, height: 800 },
];

test.describe('Responsive layout', () => {
  for (const vp of VIEWPORTS) {
    test(`no sideways scroll at ${vp.width}px (${vp.name}) @desktop-only`, async ({ portfolio, page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      expect(await portfolio.horizontalOverflow()).toBeLessThanOrEqual(0);
      await expect(portfolio.nav.link('Contact')).toBeVisible();
    });
  }

  test('sticky header stays small on this device', async ({ portfolio, page }) => {
    const viewport = page.viewportSize()!;
    const headerBottom = await portfolio.nav.bottom();
    // The header should never eat more than a quarter of the screen.
    expect(headerBottom / viewport.height).toBeLessThan(0.25);
    expect(await portfolio.horizontalOverflow()).toBeLessThanOrEqual(0);
  });
});
