import dotenv from 'dotenv';
dotenv.config();

import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';

test.describe('Favorites empty state', () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    await page.pause();
    const login = new LoginPage(page);
    await login.goto();
    await login.login(
      process.env.USER_EMAIL,
      process.env.USER_PASSWORD
    );

    await page.waitForURL(/\/callback|\/dashboard/i, { timeout: 30000 });
    await page.goto('https://vendhub.vercel.app/market/favorites');
    await expect(page).toHaveURL(/\/market\/favorites/i);
  });

  test('Verify Favorites empty state', async ({ page }) => {
    const emptyStateText = page.getByText(/no\s*my\s*lists\s*yet/i);
    const createNewListButton = page.getByRole('button', { name: /create new list/i });
    const existingListLinks = page.locator('a[href*="/market/favorites/"]');

    await expect(emptyStateText).toBeVisible({ timeout: 15000 });
    await expect(emptyStateText).toContainText(/no\s*my\s*lists\s*yet/i);
    await expect(createNewListButton).toBeVisible({ timeout: 15000 });
    await expect(createNewListButton).toBeEnabled();
    await expect(existingListLinks).toHaveCount(0);
  });
});
