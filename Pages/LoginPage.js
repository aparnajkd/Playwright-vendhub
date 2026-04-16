import { expect } from '@playwright/test';
export default class LoginPage {
  constructor(page) {
    this.page = page;
  }



  async goto() {
    await this.page.goto('https://vendhubdev.vercel.app/sign-in');
    //await page.screenshot({ path: '/Users/aparnajuvvanapudi/Desktop/screenshot.png' });
    

  }

  async login(email, password) {
    await this.page.getByRole('textbox', { name: 'Email address' })
      .fill(email);

    await this.page.getByPlaceholder('Enter your password')
      .fill(password);

    await this.page.getByRole('button', {
      name: 'Continue',
      exact: true
    }).click();

    //await this.page.locator('.lucide-menu').click();
//    await page.getByText('Help Center').click();
  }

  async verifyLoginSuccess() {
    //await expect(this.page).toHaveURL("https://vendhub.vercel.app/callback");
  }

}