import { test, expect } from '@playwright/test';
import { RESUME_PATH } from '../../utils/sections';

/** Browser-free checks: fast, and run before any browser starts in CI. */
test.describe('Page health', () => {
  test('home page is served as HTML within the size budget', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/html');
    const body = await res.body();
    expect(body.byteLength, 'HTML weight').toBeLessThan(60 * 1024);
  });

  test('résumé PDF is published and is a real PDF', async ({ request }) => {
    const res = await request.get(RESUME_PATH);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(body.byteLength, 'PDF weight').toBeLessThan(1024 * 1024);
  });

  test('résumé source page is published but kept out of search', async ({ request }) => {
    const res = await request.get('resume/resume.html');
    expect(res.status()).toBe(200);
    expect(await res.text()).toMatch(/<meta name="robots" content="noindex">/);
  });

  test('unknown paths return 404', async ({ request }) => {
    const res = await request.get('this-page-does-not-exist-404');
    expect(res.status()).toBe(404);
  });
});
