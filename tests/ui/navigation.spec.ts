import { test, expect } from '../fixtures';
import { SECTIONS } from '../../utils/sections';

test.describe('Navigation', () => {
  for (const s of SECTIONS) {
    test(`"${s.navLabel}" link scrolls to #${s.id} with the heading in view`, async ({ portfolio, page }) => {
      await portfolio.nav.goTo(s.navLabel);
      await expect(page).toHaveURL(new RegExp(`#${s.id}$`));

      const heading = portfolio.sectionHeading(s.id);
      await expect(heading).toBeInViewport();

      // The header is sticky, so the section's opening label must land *below* it,
      // not behind it. Poll because the page uses smooth scrolling.
      const headerBottom = await portfolio.nav.bottom();
      const eyebrow = portfolio.sectionEyebrow(s.id);
      await expect
        .poll(async () => Math.round((await eyebrow.boundingBox())?.y ?? -1), {
          message: `#${s.id} label should sit below the sticky header (${Math.round(headerBottom)}px)`,
        })
        .toBeGreaterThanOrEqual(Math.round(headerBottom));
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
