import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';

/** Page Object for the single-page portfolio at "/". */
export class PortfolioPage {
  readonly nav: NavBar;
  readonly heroHeading: Locator;
  readonly heroRole: Locator;
  readonly skipLink: Locator;
  readonly main: Locator;
  readonly contactEmail: Locator;
  readonly statCards: Locator;

  constructor(readonly page: Page) {
    this.nav = new NavBar(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.heroRole = page.locator('#top p').nth(1);
    this.skipLink = page.getByRole('link', { name: 'Skip to content' });
    this.main = page.locator('main#main');
    this.contactEmail = page.locator('#contact a[href^="mailto:"]');
    this.statCards = page.locator('main > section').nth(1).locator(':scope > div > div');
  }

  async open(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'load' });
    await expect(this.heroHeading).toBeVisible();
    // Web fonts can finish after "load" and shift the layout, so measuring
    // positions before they're ready gives a different answer every run.
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined));
  }

  section(id: string): Locator {
    return this.page.locator(`section#${id}`);
  }

  /** The small "02 · experience" label that opens each section. */
  sectionEyebrow(id: string): Locator {
    return this.section(id).getByText(/^\d{2} · /).first();
  }

  sectionHeading(id: string): Locator {
    return this.section(id).getByRole('heading', { level: 2 });
  }

  /** Resolves once smooth scrolling has stopped (scroll position unchanged for 200ms). */
  async waitForScrollToSettle(): Promise<void> {
    let last = -1;
    await expect
      .poll(async () => {
        const y = await this.page.evaluate(() => window.scrollY);
        const settled = y === last;
        last = y;
        return settled;
      }, { intervals: [200], timeout: 5_000, message: 'page kept scrolling' })
      .toBe(true);
  }

  /** Width the document overflows the viewport by (0 means no sideways scroll). */
  async horizontalOverflow(): Promise<number> {
    return this.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  }

  /** Every link on the page, resolved to absolute URLs. */
  async allLinks(): Promise<string[]> {
    return this.page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  }
}
