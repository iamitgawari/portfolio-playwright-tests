# Portfolio quality suite · Playwright + TypeScript

[![Portfolio quality checks](https://github.com/iamitgawari/portfolio-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/iamitgawari/portfolio-playwright-tests/actions/workflows/playwright.yml)

**Live test report:** https://iamitgawari.github.io/portfolio-playwright-tests/
**Site under test:** https://iamitgawari.github.io

I test my own portfolio the way I'd test a production release. This suite runs on every
push and every Monday, and publishes its Playwright HTML report, with traces, screenshots
and video for any failure, so anyone can click through the latest real run.

## What it covers

| Area | What is checked |
| --- | --- |
| Smoke | Title, hero, every section heading, no console errors or failed requests |
| Navigation | Each header link lands on its section *below* the sticky header; skip link works from the keyboard |
| Links | Every in-page anchor has a target, same-site links return 200, LinkedIn and GitHub profiles are live |
| Contact & résumé | The résumé downloads as a real PDF; contact links point at the right profiles; 44px tap targets |
| Responsive | No sideways scroll at 360, 768 and 1280px; the sticky header stays small on a phone |
| Accessibility | axe-core scan for WCAG 2.2 AA (results attached to the report); landmarks and one h1 |
| SEO & sharing | Title and description length, canonical URL, Open Graph preview for LinkedIn, JSON-LD Person data |
| Visual | Screenshot of the hero compared with a baseline |
| Performance | First paint, DOMContentLoaded and load budgets from the Navigation Timing API |

**30 test cases, 44 runs** across three Playwright projects: browser-free HTTP checks,
Desktop Chrome and a Pixel 7.

## How it's built

```
pages/                Page Objects: PortfolioPage, NavBar
tests/fixtures.ts     test.extend fixture that opens the page for every UI test
tests/http/           browser-free checks with Playwright's request API
tests/ui/             real-browser checks, run on desktop and Pixel 7
utils/                expected content (one place to update) and HTML helpers
.github/workflows/    CI: type-check, full suite, report published to GitHub Pages
```

- **Page Object Model** keeps selectors in two classes; specs read like the behaviour they check.
- **Data-driven tests** loop over the expected sections and viewports from `utils/sections.ts`.
- **Fail-fast layering:** HTTP checks need no browser and finish in about a second.
- **CI hygiene:** `forbidOnly`, 2 retries with traces on retry, parallel workers, HTML + JSON reporters.
- **Honest results:** when the site has a real problem, the test fails and the report says why.

## Run it locally

```sh
npm ci
npx playwright install --with-deps chromium
npx playwright test                         # everything, against the live site
npx playwright test --project=http-checks   # fast checks, no browser
BASE_URL=http://localhost:8080 npx playwright test   # test a change before it ships
npx playwright show-report
```

The visual test records its baseline the first time it runs. Baselines differ by operating
system, so record and commit them from Linux (CI or the Playwright Docker image).

---
Built by [Amit Gawari](https://iamitgawari.github.io) · [LinkedIn](https://linkedin.com/in/amitgawari)
