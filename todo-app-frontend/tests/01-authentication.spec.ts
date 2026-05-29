import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('redirects to login when unauthenticated', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/login');
});

test('can login and see todo board', async ({ page }) => {
  await login(page, 'e2e-user');
  await expect(page.getByRole('heading', { name: 'QW Todo Board' })).toBeVisible();
});
