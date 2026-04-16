import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';

dotenv.config();

const BASE_URL = (process.env.BASE_URL || 'https://vendhub.vercel.app').replace(/\/$/, '');
const EMAIL = process.env.USER_EMAIL;
const PASSWORD = process.env.USER_PASSWORD;

if (!EMAIL || !PASSWORD) {
  throw new Error('Missing USER_EMAIL or USER_PASSWORD in .env');
}

async function signIn(page) {
  await page.goto(`${BASE_URL}/sign-in`, { waitUntil: 'domcontentloaded' });

  if (/\/dashboard|\/market/i.test(page.url())) {
    return;
  }

  await page.getByRole('textbox', { name: /email address/i }).fill(EMAIL);
  await page.getByPlaceholder(/enter your password/i).fill(PASSWORD);
  await page.getByRole('button', { name: /^continue$/i }).click();

  await page.waitForURL(/\/dashboard|\/market|\/callback/i, { timeout: 30000 });

  if (/\/callback/i.test(page.url())) {
    await page.waitForURL(/\/dashboard|\/market/i, { timeout: 30000 });
  }
}

async function openMarket(page) {
  const marketNav = page.getByRole('link', { name: /market/i }).first();
  const marketButton = page.getByRole('button', { name: /market/i }).first();

  if (await marketNav.isVisible().catch(() => false)) {
    await marketNav.click();
  } else if (await marketButton.isVisible().catch(() => false)) {
    await marketButton.click();
  } else {
    await page.goto(`${BASE_URL}/market`);
  }

  await expect(page).toHaveURL(/\/market/i);
}

async function openCart(page) {
  const cartButton = page.getByRole('button', { name: /cart|bag/i }).first();
  const cartLink = page.getByRole('link', { name: /cart|bag/i }).first();

  if (await cartButton.isVisible().catch(() => false)) {
    await cartButton.click();
  } else if (await cartLink.isVisible().catch(() => false)) {
    await cartLink.click();
  } else {
    await page.goto(`${BASE_URL}/market/cart`);
  }
}

function marketProductCards(page) {
  return page.locator('a[href*="/market/products/"]');
}

async function addProductsToCartFromMarket(page, countToAdd) {
  const cards = marketProductCards(page);
  await expect(cards.first()).toBeVisible({ timeout: 20000 });

  const availableCards = await cards.count();
  const productsToAdd = Math.min(availableCards, countToAdd);

  for (let i = 0; i < productsToAdd; i += 1) {
    const card = cards.nth(i);
    await card.scrollIntoViewIfNeeded();

    // Each product link contains an icon button for cart action.
    const cardButtons = card.locator('button');
    await expect(cardButtons.first()).toBeVisible({ timeout: 10000 });
    await cardButtons.first().click();
    await page.waitForTimeout(250);
  }
}

test.describe('Market to Cart and Checkout', () => {
  test.use({ storageState: undefined });
  test.describe.configure({ mode: 'serial' });

  test('login and navigate to market', async ({ page }) => {
    await signIn(page);
    await openMarket(page);

    await expect(page.getByText(/market/i).first()).toBeVisible();
  });

  test('add multiple products to cart from market', async ({ page }) => {
    await signIn(page);
    await openMarket(page);

    await addProductsToCartFromMarket(page, 3);

    await openCart(page);

    const checkoutButton = page.getByRole('button', { name: /checkout/i }).first();
    await expect(checkoutButton).toBeVisible({ timeout: 20000 });
  });

  test('open product details page and add to cart', async ({ page }) => {
    await signIn(page);
    await openMarket(page);

    const productTitleLink = page.locator('a[href*="/market/products/"]').first();
    await expect(productTitleLink).toBeVisible({ timeout: 20000 });
    await productTitleLink.click();

    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveURL(/\/market|\/product/i);

    const detailsAddToCart = page
      .getByRole('button', { name: /add to cart|add/i })
      .or(page.locator('button:has(svg)'))
      .first();
    await expect(detailsAddToCart).toBeVisible({ timeout: 20000 });
    await detailsAddToCart.click();

    await openCart(page);
    await expect(page.getByRole('button', { name: /checkout/i }).first()).toBeVisible({ timeout: 20000 });
  });

  test('go to checkout from cart', async ({ page }) => {
    await signIn(page);
    await openMarket(page);

    await addProductsToCartFromMarket(page, 1);

    await openCart(page);

    const checkoutButton = page.getByRole('button', { name: /checkout/i }).first();
    await expect(checkoutButton).toBeVisible({ timeout: 20000 });
    await checkoutButton.click();

    await page.waitForURL(/\/checkout/i, { timeout: 30000 });
    await expect(page).toHaveURL(/\/checkout/i);
  });
});
