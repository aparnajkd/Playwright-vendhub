// Pages/EnrollmentPage.js
import { expect } from '@playwright/test';

export default class EnrollmentPage {
  constructor(page) {
    this.page = page;
    this.completeEnrollmentBtn = this.page.getByRole('button', {
      name: /complete enrollment/i
    });
    this.completeEnrollmentLink = this.page.getByRole('link', {
      name: /complete enrollment/i
    });
    this.nextBtn = this.page.getByRole('button', { name: /next/i });
    this.submitEnrollmentBtn = this.page.getByRole('button', { name: /submit enrollment/i });
  }

  async ensureOnEnrollmentForm() {
    const isOnEnrollmentForm = this.page.url().includes('/usg/enrollment/form');
    if (isOnEnrollmentForm) {
      return;
    }

    const isCompleteEnrollmentButtonVisible = await this.completeEnrollmentBtn
      .first()
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    const isCompleteEnrollmentLinkVisible = await this.completeEnrollmentLink
      .first()
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (isCompleteEnrollmentButtonVisible) {
      await this.completeEnrollmentBtn.first().click();
    } else if (isCompleteEnrollmentLinkVisible) {
      await this.completeEnrollmentLink.first().click();
    }

    await this.page.waitForURL(/\/usg\/enrollment\/form/i, { timeout: 20000 }).catch(() => {});
  }

  async waitForWorkspaceReady() {
    await this.page.waitForLoadState('domcontentloaded');

    const loadingMessage = this.page.getByText(/preparing your workspace|redirecting you now/i).first();
    if (await loadingMessage.isVisible().catch(() => false)) {
      await loadingMessage.waitFor({ state: 'hidden', timeout: 45000 }).catch(() => {});
    }

    await this.page.waitForURL(url => !url.pathname.includes('/callback'), { timeout: 30000 }).catch(() => {});
  }

  async clickCompleteEnrollment() {
    await this.waitForWorkspaceReady();
    await this.ensureOnEnrollmentForm();
  }

  async clickNext() {
    await this.waitForWorkspaceReady();

    const nextButtons = this.page.getByRole('button', { name: /^next$/i });
    const nextButtonCount = await nextButtons.count();

    for (let index = 0; index < nextButtonCount; index += 1) {
      const button = nextButtons.nth(index);
      const isVisible = await button.isVisible().catch(() => false);

      if (isVisible) {
        await button.waitFor({ state: 'visible' });
        await button.scrollIntoViewIfNeeded();
        await button.click();
        return;
      }
    }
  }

  async waitToViewForm(waitMs = 2500) {
    await this.page.waitForTimeout(waitMs);
  }

  async clickNextSteps(totalSteps = 1, waitMs = 2500) {
    for (let step = 0; step < totalSteps; step += 1) {
      await this.waitToViewForm(waitMs);
      await this.clickNext();
      await this.waitToViewForm(waitMs);
    }
  }

  async isSubmitEnrollmentVisible() {
    return this.submitEnrollmentBtn.first().isVisible().catch(() => false);
  }

  async clickNextUntilSubmit(maxSteps = 6, waitMs = 1500) {
    await this.ensureOnEnrollmentForm();

    for (let step = 0; step < maxSteps; step += 1) {
      const isSubmitVisible = await this.isSubmitEnrollmentVisible();
      if (isSubmitVisible) {
        return;
      }

      await this.waitToViewForm(waitMs);
      await this.clickNext();
      await this.waitToViewForm(waitMs);
    }
  }

  async clickSubmitEnrollment() {
    await this.waitForWorkspaceReady();
    await this.ensureOnEnrollmentForm();

    const isSubmitVisible = await this.isSubmitEnrollmentVisible();
    if (!isSubmitVisible) {
      await this.clickNextUntilSubmit(2, 500);
    }

    await expect(this.submitEnrollmentBtn.first()).toBeVisible({ timeout: 15000 });
    await this.submitEnrollmentBtn.first().click();
  }

  async assertEnrollmentBannerVisible() {
    const successBanner = this.page
      .getByText(/enrollment.*(submitted|complete|success)/i)
      .first();

    const isTextBannerVisible = await successBanner.isVisible().catch(() => false);
    if (isTextBannerVisible) {
      await expect(successBanner).toBeVisible({ timeout: 15000 });
      return;
    }

    await expect(this.page.getByRole('alert').first()).toBeVisible({ timeout: 15000 });
  }
}

/*Hadle multiple tabs

const [newPage] = await Promise.all([
context.waitForEvent('page'),
page.click('a[target=_blank]')
]);
*/