import { test as base } from '@playwright/test';
import { PortfolioPage } from '../pages/PortfolioPage';

type Fixtures = { portfolio: PortfolioPage };

/** Every UI test gets a PortfolioPage that is already open and rendered. */
export const test = base.extend<Fixtures>({
  portfolio: async ({ page }, use) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.open();
    await use(portfolio);
  },
});

export { expect } from '@playwright/test';
