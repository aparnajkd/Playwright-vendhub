import dotenv from 'dotenv';
dotenv.config();

import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';

test('Remove list AAA_Renamed', async ({ page }) => {
  test.setTimeout(90000);

  const login = new LoginPage(page);
  const listToDelete = 'AAA_Renamed';

  const ensureListExists = async (listName) => {
    await page.goto('https://vendhub.vercel.app/market/favorites');
    await expect(page).toHaveURL(/\/market\/favorites/i);
    await expect(page.getByRole('heading', { name: /my lists|my favorites|my favourites/i }).first()).toBeVisible({ timeout: 15000 });

    const existingCount = await page.getByRole('heading', { name: new RegExp(`^${listName}$`, 'i') }).count();
    if (existingCount > 0) {
      return;
    }

    const createNewListButton = page.getByRole('button', { name: /create new list/i });
    await expect(createNewListButton).toBeVisible({ timeout: 15000 });
    await createNewListButton.click();

    const listNameInput = page.getByPlaceholder(/name your list/i);
    await expect(listNameInput).toBeVisible({ timeout: 15000 });
    await listNameInput.fill(listName);

    const saveButton = page.getByRole('button', { name: /^save$/i });
    await expect(saveButton).toBeEnabled();
    await saveButton.click();

    await expect(page.getByRole('heading', { name: new RegExp(`^${listName}$`, 'i') }).first()).toBeVisible({ timeout: 15000 });
  };

  await login.goto();
  await login.login(
    process.env.USER_EMAIL,
    process.env.USER_PASSWORD
  );

  await page.waitForURL(/\/callback|\/dashboard/i, { timeout: 30000 });
  await page.goto('https://vendhub.vercel.app/dashboard');
  await expect(page).toHaveURL(/\/dashboard/i);

  await ensureListExists(listToDelete);

  await page.goto('https://vendhub.vercel.app/market/favorites');
  await expect(page).toHaveURL(/\/market\/favorites/i);
  await expect(page.getByRole('heading', { name: /my lists|my favorites|my favourites/i }).first()).toBeVisible({ timeout: 15000 });

  const listHeadingMatcher = page.getByRole('heading', { name: new RegExp(`${listToDelete}`, 'i') });
  const deleteCountBefore = await listHeadingMatcher.count();

  const targetCard = page.locator('div, article, section, li')
    .filter({
      has: page.getByRole('heading', { name: new RegExp(`^${listToDelete}$`, 'i') }),
      has: page.getByRole('button', { name: /list options/i })
    })
    .first();

  await expect(targetCard).toBeVisible({ timeout: 15000 });
  const listOptionsButton = targetCard.getByRole('button', { name: /list options/i }).first();

  await expect(listOptionsButton).toBeVisible({ timeout: 15000 });
  await listOptionsButton.click();

  const removeAction = page.getByRole('menuitem', { name: /remove|delete/i }).first();
  await expect(removeAction).toBeVisible({ timeout: 10000 });
  await removeAction.click();

  const deleteDialog = page.getByRole('alertdialog', { name: /delete list/i }).first();
  await expect(deleteDialog).toBeVisible({ timeout: 15000 });

  const confirmDeleteButton = deleteDialog.getByRole('button', { name: /confirm delete/i }).first();
  await expect(confirmDeleteButton).toBeVisible({ timeout: 15000 });
  await confirmDeleteButton.click();

  await expect(deleteDialog).toHaveCount(0);

  const deleteCountAfter = await listHeadingMatcher.count();
  expect(deleteCountAfter).toBeLessThan(deleteCountBefore);
});
