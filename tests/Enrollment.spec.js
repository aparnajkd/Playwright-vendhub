
import dotenv from 'dotenv';
dotenv.config();


import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import EnrollmentPage from '../Pages/EnrollmentPage';   // ✅ MUST be imported

test('Authenticate user and complete enrollment', async ({ page }) => {
  test.setTimeout(120000);

  const login = new LoginPage(page);

  await login.goto();
  await login.login(
    process.env.USER_EMAIL,
    process.env.USER_PASSWORD
  );

  const enrollmentPage = new EnrollmentPage(page);  // ✅ create object
  await enrollmentPage.clickCompleteEnrollment();   // ✅ call method
  await enrollmentPage.clickNextUntilSubmit(6, 1500);
  await enrollmentPage.clickSubmitEnrollment();
  await enrollmentPage.assertEnrollmentBannerVisible();

  await expect(page).not.toHaveURL(/\/callback/i);
});