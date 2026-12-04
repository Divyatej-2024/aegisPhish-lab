import { test, expect } from '@playwright/test';

test('Chromium inspects the isolated Aegis fixture and its defensive headers', async ({ page, request }) => {
  const url = 'http://127.0.0.1:4179/';
  const response = await request.get(url);
  expect(response.ok()).toBeTruthy();
  const headers = response.headers();
  expect(headers['content-security-policy']).toContain("default-src 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('no-referrer');

  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'Aegis Chromium Security Lab' })).toBeVisible();
  await page.getByRole('button', { name: 'Inspect security controls' }).click();
  await expect(page.locator('#status')).toHaveText('Local browser controls inspected');
  expect(failures).toEqual([]);
});

test('fixture does not expose arbitrary paths', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:4179/private');
  expect(response.status()).toBe(404);
});
