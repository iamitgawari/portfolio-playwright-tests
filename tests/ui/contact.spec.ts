import { test, expect } from '../fixtures';
import { PROFILE, RESUME_PATH } from '../../utils/sections';

test.describe('Contact & résumé', () => {
  test('résumé link downloads the PDF', async ({ portfolio, page }) => {
    const [download] = await Promise.all([page.waitForEvent('download'), portfolio.nav.resumeLink.click()]);
    expect(download.suggestedFilename()).toBe(RESUME_PATH.split('/').pop());
    expect(await download.failure()).toBeNull();
  });

  test('contact links point to the right profiles', async ({ portfolio, page }) => {
    await expect(portfolio.contactEmail).toHaveAttribute('href', /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
    const contact = portfolio.section('contact');
    await expect(contact.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', PROFILE.linkedin);
    await expect(contact.getByRole('link', { name: /github/i })).toHaveAttribute('href', PROFILE.github);
    // Primary call to action is a comfortable tap target (WCAG 2.5.8).
    const box = await page.getByRole('link', { name: 'Get in touch' }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
