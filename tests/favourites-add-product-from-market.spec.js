import dotenv from 'dotenv';
dotenv.config();

import { test, expect } from '@playwright/test';

test('Create list zzz and add Jerky Beef Original from Market to favourites list', async ({ page }) => {
  const testTimeout = 150000;
  const uiTimeout = 20000;
  const signInUrl = 'https://vendhubdev.vercel.app/sign-in';
  const dashboardUrl = 'https://vendhubdev.vercel.app/dashboard';
  const marketUrl = 'https://vendhubdev.vercel.app/market';
  const favoritesUrl = 'https://vendhubdev.vercel.app/market/favorites';
  const listName = (process.env.FAV_LIST_NAME || 'ZZZ').trim();
  const productName = 'Jerky Beef Original';

  test.setTimeout(testTimeout);

  const ensureListExists = async () => {
    await page.goto(favoritesUrl);
    await expect(page).toHaveURL(/\/market\/favorites/i);

    const existingByHeading = page.getByRole('heading', { name: new RegExp(`^${listName}$`, 'i') }).first();
    const existingByText = page.getByText(new RegExp(`^${listName}$`, 'i')).first();

    if (
      await existingByHeading.isVisible().catch(() => false) ||
      await existingByText.isVisible().catch(() => false)
    ) {
      return;
    }

    const createNewListButton = page.getByRole('button', { name: /create new list/i });
    await expect(createNewListButton).toBeVisible({ timeout: uiTimeout });
    await createNewListButton.click();

    const listNameInput = page.getByPlaceholder(/name your list/i);
    await expect(listNameInput).toBeVisible({ timeout: uiTimeout });
    await listNameInput.fill(listName);

    const saveButton = page.getByRole('button', { name: /^save$/i }).first();
    await expect(saveButton).toBeEnabled();
    await saveButton.click();

    await expect(page.getByText(new RegExp(`^${listName}$`, 'i')).first()).toBeVisible({ timeout: uiTimeout });
  };

  await page.goto(signInUrl);
  await page.getByRole('textbox', { name: /email address/i }).fill(process.env.USER_EMAIL);
  await page.getByPlaceholder(/enter your password/i).fill(process.env.USER_PASSWORD);
  await page.getByRole('button', { name: /^continue$/i }).click();

  await page.waitForURL(/\/callback|\/dashboard/i, { timeout: 30000 });
  await page.goto(dashboardUrl);
  await expect(page).toHaveURL(/\/dashboard/i);

  await ensureListExists();

  await page.goto(marketUrl);
  await expect(page).toHaveURL(/\/market/i);

  const targetProductCard = page.locator(
    'xpath=(//*[.//h3[contains(normalize-space(.),"Jerky Beef Original")] and .//button[@aria-label="Add to favorites"]])[1]'
  );
  const targetProductHeading = targetProductCard.locator('h3').first();

  for (let i = 0; i < 30; i += 1) {
    if (await targetProductHeading.isVisible().catch(() => false)) {
      break;
    }
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(300);
  }

  await expect(targetProductHeading).toBeVisible({ timeout: uiTimeout });

  const heartButton = targetProductCard.locator('button[aria-label="Add to favorites"]').first();
  const getHeartStyleSignature = async (iconLocator) => {
    return iconLocator.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return `${style.color}|${style.fill}|${style.stroke}`;
    });
  };

  await expect(heartButton).toBeVisible({ timeout: uiTimeout });
  await heartButton.click();

  const selectListDialog = page.getByRole('dialog', { name: /select list/i }).first();
  await expect(selectListDialog).toBeVisible({ timeout: uiTimeout });

  const listRow = selectListDialog.locator(
    `xpath=.//*[normalize-space(text())="${listName}"]/ancestor::*[.//*[@role="checkbox"]][1]`
  ).first();
  await expect(listRow).toBeVisible({ timeout: uiTimeout });

  const listCheckbox = listRow.getByRole('checkbox').first();
  await expect(listCheckbox).toBeVisible({ timeout: uiTimeout });

  const ariaChecked = await listCheckbox.getAttribute('aria-checked').catch(() => null);
  const isChecked = ariaChecked === 'true' || await listCheckbox.isChecked().catch(() => false);
  if (!isChecked) {
    await listCheckbox.click();
  }

  const saveButton = selectListDialog.getByRole('button', { name: /^save$/i }).first();
  await expect(saveButton).toBeEnabled({ timeout: uiTimeout });
  await saveButton.click();

  await expect(page.getByText(/success|added|updated|favorite|favourite/i).last()).toBeVisible({ timeout: uiTimeout });
  await expect(targetProductHeading).toBeVisible({ timeout: uiTimeout });

  const activeHeartButton = targetProductCard
    .locator('button[aria-label="Remove from favorites"], button[aria-label="Add to favorites"]')
    .first();
  await expect(activeHeartButton).toBeVisible({ timeout: uiTimeout });

  const heartIconAfter = activeHeartButton.locator('svg').first();
  await expect(heartIconAfter).toBeVisible({ timeout: uiTimeout });
  const afterHeartStyle = await getHeartStyleSignature(heartIconAfter);

  const isHeartRed = /rgb\(239,\s*68,\s*68\)|#ef4444/i.test(afterHeartStyle);
  expect(isHeartRed).toBeTruthy();
});
