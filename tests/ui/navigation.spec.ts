import { test, expect } from '../fixtures';
import { SECTIONS } from '../../utils/sections';

test.describe('Navigation', () => {
  for (const s of SECTIONS) {
    test(`"${s.navLabel}" link scrolls to #${s.id} with the heading in view`, async ({ portfolio, page }) => {
      await portfolio.nav.goTo(s.navLabel);
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));

      // The page scrolls smoothly: measure only once it has come to rest, or a
      // label passing through the right spot mid-scroll would pass the check.
      await portfolio.waitForScrollToSettle();
      await expect(portfolio.sectionHeading(s.id)).toBeInViewport();

      // The header is sticky, so the section's opening label must land *below* it, not behind it.
      const headerBottom = Math.round(await portfolio.nav.bottom());
      const labelTop = Math.round((await portfolio.sectionEyebrow(s.id).boundingBox())?.y ?? -1);
      expect(labelTop, `#${s.id} label top vs sticky header bottom (${headerBottom}px)`).toBeGreaterThanOrEqual(headerBottom);
    });
  }

  test('skip link is first in tab order and moves focus to main', async ({ portfolio, page }) => {
    await page.keyboard.press('Tab');
    await expect(portfolio.skipLink).toBeFocused();
    await expect(portfolio.skipLink).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});
