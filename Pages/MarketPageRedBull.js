// Pages/MarketPage.js
//import { expect } from '@playwright/test';

import { expect } from '@playwright/test';

export default class MarketPageRedBull {
  constructor(page) {
    this.page = page;
    this.selectors = {
      marketLink: 'role=link[name=/market/i]',
    };
  }

  // ✅ Navigate to Market
  async gotoMarket() {
    const market = this.page.locator(this.selectors.marketLink);

    if (await market.isVisible().catch(() => false)) {
      await market.click();
     // await page.waitForURL('**/suppliers/**');
    }
  }

  // ✅ Open supplier & load ALL products (no count here)
  async openSupplier(title) {
  const card = this.page.locator('a[href*="/suppliers/"]', {
    has: this.page.locator('h3', { hasText: title })
    
  });
  //await page.waitForURL('**/suppliers/**');
  await card.click();
  this.grid = this.page.locator('.grid', {
    has: this.page.locator('a[href*="/products/"]')
  });
  await this.grid.waitFor({ state: 'visible' });
  this.products = this.grid.locator('a[href*="/products/"]');
  this.loadMoreBtn = this.page.locator('button:has-text("Load More")');
  while (await this.loadMoreBtn.isVisible().catch(() => false)) {
  const prevCount = await this.products.count();
  await this.loadMoreBtn.click();
  // ✅ wait until product count increases (not exact number)
  await this.page.waitForFunction(
    (prev) => document.querySelectorAll('a[href*="/products/"]').length > prev,
    prevCount
  );
  const newCount = await this.products.count();
  if (newCount === prevCount) break; // safety
}
  console.log('Total loaded:', await this.products.count());
}
//************************************************************************************** */
  // ✅ Add single product
  async addProductToCart(productName) {
  const productCard = this.page.locator('div').filter({
    hasText: productName
  });

  const addButton = productCard.locator('button').filter({
    has: this.page.locator('svg.lucide-plus')
  });

  await addButton.first().click();
  await page.locator('button[title="Cart"]').click();
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
}
  /******************************************************************************** */
  // ✅ Count ALL products AFTER selection
  async getTotalProductCount() {
    const count = await this.products.count();
    console.log('Total products:', count);
    return count;
  }

  // ✅ Final flow (recommended)
  async selectProductsAndCount() {
    //await this.addSelectedProducts();

    const count = await this.getTotalProductCount();

    // optional: open cart
    //await this.page.getByRole('button', { name: /cart|add to cart/i }).click();

    return count;
  }
}