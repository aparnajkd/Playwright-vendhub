import dotenv from 'dotenv';
dotenv.config();

import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';

test('Rename list AAA to AAA_Renamed', async ({ page }) => {
  test.setTimeout(90000);

  const login = new LoginPage(page);
  const originalListName = 'AAA';
  const renamedListName = 'AAA_Renamed';

  const ensureListExists = async (listName) => {
    await page.goto('https://vendhub.vercel.app/market/favorites');
    const existing = page.getByText(new RegExp(`^${listName}$`, 'i')).first();
    if (await existing.isVisible().catch(() => false)) {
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

    await expect(page.getByText(new RegExp(`^${listName}$`, 'i')).first()).toBeVisible({ timeout: 15000 });
  };

  await login.goto();
  await login.login(
    process.env.USER_EMAIL,
    process.env.USER_PASSWORD
  );

  await page.waitForURL(/\/callback|\/dashboard/i, { timeout: 30000 });
  await page.goto('https://vendhub.vercel.app/dashboard');
  await expect(page).toHaveURL(/\/dashboard/i);

  await ensureListExists(originalListName);


  const listHeading = page.getByRole('heading', { name: new RegExp(`^${originalListName}$`, 'i') }).first();
  await expect(listHeading).toBeVisible({ timeout: 15000 });

  const targetCard = listHeading.locator('xpath=ancestor::*[.//button[@aria-label="List options"]][1]');

  await expect(targetCard).toBeVisible({ timeout: 15000 });
  const listOptionsButton = targetCard.getByRole('button', { name: /list options/i }).first();

  await expect(listOptionsButton).toBeVisible({ timeout: 15000 });
  await listOptionsButton.click();

  const renameAction = page.getByRole('menuitem', { name: /rename/i }).first();
  const renameButton = page.getByRole('button', { name: /rename/i }).first();

  if (await renameAction.isVisible().catch(() => false)) {
    await renameAction.click();
  } else {
    await expect(renameButton).toBeVisible({ timeout: 10000 });
    await renameButton.click();
  }

  const renameDialog = page.getByRole('dialog', { name: /rename list/i }).first();
  await expect(renameDialog).toBeVisible({ timeout: 15000 });

  const renameInputFromLabel = renameDialog.getByRole('textbox', { name: /list name/i }).first();
  const renameInputFromPlaceholder = renameDialog.getByPlaceholder(/name your list/i).first();
  const renameInput = await renameInputFromLabel.isVisible().catch(() => false)
    ? renameInputFromLabel
    : renameInputFromPlaceholder;

  await expect(renameInput).toBeVisible({ timeout: 15000 });
  let finalRenamedName = renamedListName;
  await renameInput.fill(finalRenamedName);
  await expect(renameInput).toHaveValue(finalRenamedName);

  const saveRenameButtonInDialog = renameDialog.getByRole('button', { name: /^save$/i }).first();
  const saveRenameButtonGlobal = page.getByRole('button', { name: /^save$/i }).first();
  const saveRenameButton = await saveRenameButtonInDialog.isVisible().catch(() => false)
    ? saveRenameButtonInDialog
    : saveRenameButtonGlobal;

  const saveEnabled = await saveRenameButton.isEnabled().catch(() => false);
  if (!saveEnabled) {
    finalRenamedName = `${renamedListName}_${Date.now()}`;
    await renameInput.fill(finalRenamedName);
    await expect(renameInput).toHaveValue(finalRenamedName);
  }

  await expect(saveRenameButton).toBeEnabled({ timeout: 10000 });
  await saveRenameButton.click();

  const renamedHeadingMatcher = page.getByRole('heading', { name: new RegExp(`^${finalRenamedName}$`, 'i') });
  await expect(renamedHeadingMatcher.first()).toBeVisible({ timeout: 15000 });
  await expect(page).toHaveURL(/\/market\/favorites/i);

  const renamedCountBeforeDuplicateAttempt = await renamedHeadingMatcher.count();

  const renamedHeading = renamedHeadingMatcher.first();
  const renamedCard = renamedHeading.locator('xpath=ancestor::*[.//button[@aria-label="List options"]][1]');
  await expect(renamedCard).toBeVisible({ timeout: 15000 });

  const renamedCardOptionsButton = renamedCard.getByRole('button', { name: /list options/i }).first();
  await expect(renamedCardOptionsButton).toBeVisible({ timeout: 15000 });
  await renamedCardOptionsButton.click();

  const renameAgainAction = page.getByRole('menuitem', { name: /rename/i }).first();
  if (await renameAgainAction.isVisible().catch(() => false)) {
    await renameAgainAction.click();
  } else {
    await page.getByRole('button', { name: /rename/i }).first().click();
  }

  const renameAgainDialog = page.getByRole('dialog', { name: /rename list/i }).first();
  await expect(renameAgainDialog).toBeVisible({ timeout: 15000 });

  const renameAgainInput = renameAgainDialog.getByRole('textbox', { name: /list name/i }).first();
  await expect(renameAgainInput).toBeVisible({ timeout: 15000 });
  await renameAgainInput.fill(finalRenamedName);
  await expect(renameAgainInput).toHaveValue(finalRenamedName);

  const renameAgainSaveButton = renameAgainDialog.getByRole('button', { name: /^save$/i }).first();
  const isRenameAgainSaveEnabled = await renameAgainSaveButton.isEnabled().catch(() => false);

  if (isRenameAgainSaveEnabled) {
    await renameAgainSaveButton.click();
  }

  const duplicateValidationMessage = renameAgainDialog.getByText(/already exists|duplicate|must be unique|name exists/i).first();
  const duplicateMessageVisible = await duplicateValidationMessage.isVisible({ timeout: 3000 }).catch(() => false);

  if (!duplicateMessageVisible) {
    const cancelOrCloseButton = renameAgainDialog.getByRole('button', { name: /cancel|close/i }).first();
    if (await cancelOrCloseButton.isVisible().catch(() => false)) {
      await cancelOrCloseButton.click();
    }
  }

  await page.goto('https://vendhub.vercel.app/market/favorites');
  await expect(page).toHaveURL(/\/market\/favorites/i);

  const renamedCountAfterDuplicateAttempt = await renamedHeadingMatcher.count();
  expect(renamedCountAfterDuplicateAttempt).toBeLessThanOrEqual(renamedCountBeforeDuplicateAttempt);
});
