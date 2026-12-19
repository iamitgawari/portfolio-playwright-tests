# Portfolio quality suite · Playwright + TypeScript

[![Portfolio quality checks](https://github.com/iamitgawari/portfolio-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/iamitgawari/portfolio-playwright-tests/actions/workflows/playwright.yml)

**Live test report:** https://iamitgawari.github.io/portfolio-playwright-tests/
**Site under test:** https://iamitgawari.github.io

I test my own portfolio the way I'd test a production release. This suite runs on every
push and every Monday, and publishes its Playwright HTML report, with traces, screenshots
and video for any failure, so anyone can click through the latest real run.

**The badge is red on purpose.** The suite found real bugs on the live site, and they stay
visible as bugs caught instead of being skipped to get a green tick.

## Bugs caught

| Bug | Where | What the test saw | Fix |
| --- | --- | --- | --- |
| No link-preview image | LinkedIn, Slack, WhatsApp | No `og:image` tag, so a shared link shows no picture | Add a 1200×627 card image and an `og:image` tag |
| Section labels hidden behind the header | Pixel 7 | Header is 154px tall; the Skills, Experience and Education labels land at about 80px and Contact at 153px, behind it (4 failing tests) | `html { scroll-padding-top: 170px }` |
| Search description cut off | Google results | Meta description is 198 characters; Google shows about 160 | Shorten it to about 150 characters |

Desktop passes all 18 browser checks. Latest run: 38 of 44 passed, and all 6 failures are these bugs.

## AI + human review

AI wrote the first draft of this suite quickly. Reviewing what it produced was still the
real work:

1. **First CI run: 40 of 44 passed.** Two of the four failures were bugs in the tests, not
   the site: the landmark test never opened the page, so it checked a blank tab.
2. **A green test was wrong.** The navigation check polled while the page was still
   smooth-scrolling, so it could pass as a label slid *through* the right spot. Making it
   wait for the scroll to stop turned three quiet passes into three real failures on a phone.
3. **A flaky test was measuring too early.** After a Projects section was added to the site,
   a desktop check failed once and passed on retry, and label positions changed between runs.
   The cause: web fonts finished loading after the page's load event and shifted the layout.
   Waiting for the fonts made every result repeatable.
4. **Latest run: 38 of 44 passed, and all six failures are real site bugs.** Each one was
   checked against the live page before it went in the table above.

### Why human review still matters

AI output can't be trusted 100%. AI-written tests compile, run and look right, but the AI
doesn't know whether a test checks the thing that matters. All three test bugs above came from the
AI draft, and neither was obvious until someone read the results critically. The usual risks:

- **Wrong or loose assertions:** a check that tests the wrong element, or one so loose it can't fail.
- **Tests that pass for the wrong reason:** like the scroll check above, a green result that hides a real bug.
- **Wrong setup:** like the landmark test, a test that runs against the wrong page or state.
- **Timing and flaky selectors:** like the font timing above, waits that race animations, fonts or network, and selectors tied to layout.
- **Missed edge cases:** a suite that only checks desktop would never have found the phone bug.
- **Guessed thresholds:** budgets and limits picked without knowing the product.

AI makes the drafting fast. The SDET owns the judgment: what to test, whether a failure is a
test bug or a product bug, and what to fix.

A suite that passes is only useful if someone has checked it passes for the right reason.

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
- **Report on every run:** the HTML report is published to GitHub Pages even when tests fail.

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
