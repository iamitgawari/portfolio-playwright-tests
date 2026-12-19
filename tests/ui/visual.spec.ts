import { test, expect } from '../fixtures';

test.describe('Visual regression', () => {
  test('hero section matches the approved baseline @desktop-only', async ({ portfolio, page }) => {
    test.skip(test.info().project.name !== 'desktop-chrome', 'Baseline is kept for desktop only');
    await page.evaluate(() => document.fonts.ready);
    await expect(portfolio.section('top')).toHaveScreenshot('hero.png');
  });
});
