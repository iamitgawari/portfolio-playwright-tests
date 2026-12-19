import { test, expect } from '../fixtures';
import { PROFILE, SECTIONS } from '../../utils/sections';

test.describe('Smoke', () => {
  test('page loads with the right title and hero', async ({ portfolio, page }) => {
    await expect(page).toHaveTitle('Amit Gawari — Senior SDET & Team Lead');
    await expect(portfolio.heroHeading).toHaveText(PROFILE.name);
    await expect(portfolio.heroRole).toHaveText(PROFILE.role);
  });

  test('every main section renders with its heading', async ({ portfolio }) => {
    for (const s of SECTIONS) {
      await expect(portfolio.sectionHeading(s.id), `section #${s.id}`).toContainText(s.heading);
    }
  });

  test('no console errors or failed requests on load', async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(problems).toEqual([]);
  });
});
