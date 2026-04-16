import dotenv from 'dotenv';
dotenv.config();

import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';

test('Create first list from Favorites empty state', async ({ page }) => {
  const testTimeout = 90000;
  const uiTimeout = 15000;
  const dashboardUrl = 'https://vendhub.vercel.app/dashboard';
  const favoritesUrl = 'https://vendhub.vercel.app/market/favorites';

  test.setTimeout(testTimeout);
await page.pause();
  const login = new LoginPage(page);
  const listName = '555';

  const emptyStateText = page.getByText(/no\s*my\s*lists\s*yet/i);
  const createNewListButton = page.getByRole('button', { name: /create new list/i });
  const pageHeading = page.getByRole('heading', { name: /my\s*lists|my\s*favorites|my\s*favourites/i }).first();
  const listNameInput = page.getByPlaceholder(/name your list/i);
  const saveButton = page.getByRole('button', { name: /^save$/i }).first();

  const openCreateListDialogAndFillName = async (name) => {
    await expect(createNewListButton).toBeVisible({ timeout: uiTimeout });
    await expect(createNewListButton).toBeEnabled();
    await createNewListButton.click();

    await expect(listNameInput).toBeVisible({ timeout: uiTimeout });
    await listNameInput.fill(name);
    await expect(listNameInput).toHaveValue(name);
  };

  const removeAllLists = async () => {
    for (let i = 0; i < 30; i += 1) {
      const listOptionsButton = page.getByRole('button', { name: /list options/i }).first();
      const hasListOptions = await listOptionsButton.isVisible().catch(() => false);

      if (!hasListOptions) {
        break;
      }

      await listOptionsButton.click();

      const removeMenuItem = page.getByRole('menuitem', { name: /remove|delete/i }).first();
      const removeMenuButton = page.getByRole('button', { name: /remove|delete/i }).first();

      if (await removeMenuItem.isVisible().catch(() => false)) {
        await removeMenuItem.click();
      } else {
        await expect(removeMenuButton).toBeVisible({ timeout: uiTimeout });
        await removeMenuButton.click();
      }

      const deleteDialog = page.getByRole('alertdialog', { name: /delete list/i }).first();
      await expect(deleteDialog).toBeVisible({ timeout: uiTimeout });

      const confirmDelete = deleteDialog.getByRole('button', { name: /confirm delete/i }).first();
      await expect(confirmDelete).toBeVisible({ timeout: uiTimeout });
      await confirmDelete.click();

      await expect(deleteDialog).toHaveCount(0);
      await page.waitForTimeout(600);
    }
  };

  await login.goto();
  await login.login(
    process.env.USER_EMAIL,
    process.env.USER_PASSWORD
  );

  await page.waitForURL(/\/callback|\/dashboard/i, { timeout: 30000 });
  await page.goto(dashboardUrl);
  await expect(page).toHaveURL(/\/dashboard/i);

  await page.goto(favoritesUrl);
  await expect(page).toHaveURL(/\/market\/favorites/i);

  await removeAllLists();

  await expect(pageHeading).toBeVisible({ timeout: uiTimeout });
  await expect(emptyStateText).toBeVisible({ timeout: uiTimeout });
  await expect(emptyStateText).toContainText(/no\s*my\s*lists\s*yet/i);
  await expect(createNewListButton).toContainText(/create new list/i);

  await openCreateListDialogAndFillName(listName);
  await expect(saveButton).toBeEnabled();
  await saveButton.click();

  await expect(page.getByText(new RegExp(listName, 'i')).first()).toBeVisible({ timeout: uiTimeout });
  await expect(page).toHaveURL(/\/market\/favorites/i);
  await expect(page.locator('a, h3, h4, p, div').filter({ hasText: new RegExp(`^${listName}$`, 'i') }).first()).toBeVisible({ timeout: uiTimeout });
  await expect(page.getByText(/no\s*my\s*lists\s*yet/i)).toHaveCount(0);
});
