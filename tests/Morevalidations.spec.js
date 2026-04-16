import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => 
{

await page.goto("https://rahulshettyacademy.com/AutomationPractice/");
page.pause();
await page.goto("https://google.com");
await page.goBack();
await page.goForward();


});