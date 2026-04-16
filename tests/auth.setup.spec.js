


import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import MarketPageRedBull from '../Pages/MarketPageRedBull';
import { ENV } from '../Utils/env';

test.describe('Market - Red Bull', () => {

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    const market = new MarketPageRedBull(page);

    await login.goto();
    await login.login(ENV.email, ENV.password);
    await login.verifyLoginSuccess();

    await market.gotoMarket();
    await market.openSupplier('Red Bull');
    await market.addProductToCart('Red Bull Coconut Edition (Coconut Berry)');
  });

  // ✅ TEST 1: Add single product
  test('Add single product to cart', async ({ page }) => {
    const market = new MarketPageRedBull(page);

    await market.addProductToCart('Red Bull Coconut Edition (Coconut Berry)');

    const cartCount = page.locator('button[title="Cart"] span');
    await expect(cartCount).toHaveText('1');
  });

});