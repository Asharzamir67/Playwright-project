import { test as base } from '@playwright/test';
import BasePage from '../pages/BasePage.js';
import { attachScreenshotAfterEach } from '../utilities/screenshot.js';

export const APP_URL = 'http://localhost:3000/';

export const test = base.extend({
  pageSetup: [
    async ({ page }, use) => {
      const basePage = new BasePage(page);
      await basePage.navigate(APP_URL);
      await basePage.clearSession();
      await use();
    },
    { auto: true },
  ],
});

test.afterEach(async ({ page }, testInfo) => {
  await attachScreenshotAfterEach(page, testInfo);
});

export { expect } from '@playwright/test';
