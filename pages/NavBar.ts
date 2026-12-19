import { type Locator, type Page } from '@playwright/test';

/** The sticky header: brand link, section links and the résumé download. */
export class NavBar {
  readonly root: Locator;
  readonly brand: Locator;
  readonly resumeLink: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('header');
    this.brand = this.root.getByRole('link', { name: /amit\.gawari/ });
    this.resumeLink = this.root.getByRole('link', { name: /Résumé/ });
  }

  link(label: string): Locator {
    return this.root.getByRole('link', { name: label, exact: true });
  }

  async goTo(label: string): Promise<void> {
    await this.link(label).click();
  }

  /** Bottom edge of the sticky header, in viewport pixels. */
  async bottom(): Promise<number> {
    const box = await this.root.boundingBox();
    if (!box) throw new Error('Header is not rendered');
    return box.y + box.height;
  }
}
