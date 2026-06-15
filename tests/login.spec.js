import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { loginAsWorker, loginAsAdmin } from '../utilities/authFlows.js';
import LoginPage from '../pages/LoginPage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const loginData = require('../testdata/login-data.json');
const credentials = require('../testdata/credentials.json');

test.describe('Login Page Suite', () => {

  loginData.testCases.forEach((tc) => {

    test(`[${tc.id}] ${tc.description}`, async ({ page }) => {

      const loginPage = new LoginPage(page);

      if (tc.loginFirst) {
        await test.step(`Log in as ${tc.loginFirst.role} first (real login)`, async () => {
          if (tc.loginFirst.role === 'admin') {
            await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
          } else {
            await loginAsWorker(page, credentials.worker.username, credentials.worker.password);
          }
        });
      }

      await loginPage.open(tc.role);

      if (tc.expectedElements) {
        await test.step('Verify required elements are visible', async () => {
          for (const selector of tc.expectedElements) {
            await expect(page.locator(selector)).toBeVisible();
          }
          await attachStepScreenshot(page, `${tc.id} - required elements visible`);
        });
      }

      if (tc.expectedBadgeText) {
        await test.step(`Verify role badge shows "${tc.expectedBadgeText}"`, async () => {
          await expect(loginPage.roleBadgeValue).toContainText(tc.expectedBadgeText);
          await attachStepScreenshot(page, `${tc.id} - role badge confirmed`);
        });
      }

      if (tc.action === 'direct-dashboard') {
        await test.step('Navigate directly to dashboard URL', async () => {
          await loginPage.navigate(`${loginPage.baseURL}${tc.targetUrl}`);
          await attachStepScreenshot(page, `${tc.id} - navigated to dashboard URL`);
        });
        await test.step(`Verify redirect to ${tc.shouldRedirectTo}`, async () => {
          await page.waitForURL(new RegExp(tc.shouldRedirectTo.replace('/', '\\/')), { timeout: 8000 });
          await expect(page).toHaveURL(new RegExp(tc.shouldRedirectTo.replace('/', '\\/')));
          await attachStepScreenshot(page, `${tc.id} - redirect confirmed`);
        });
        return;
      }

      if (tc.action === 'register-link') {
        await loginPage.clickRegister();
        await test.step('Verify URL matches register page pattern', async () => {
          await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern));
          await attachStepScreenshot(page, `${tc.id} - on register page`);
        });
        return;
      }

      if (tc.action === 'welcome-link') {
        await loginPage.clickBackToWelcome();
        await test.step('Verify redirect to home page with correct welcome title', async () => {
          await expect(page).toHaveURL(/\/$/);
          await expect(page.locator('.welcome-title')).toHaveText('Welcome to Sealant Detection System');
          await attachStepScreenshot(page, `${tc.id} - on home page`);
        });
        return;
      }

      if (tc.auth) {
        await loginPage.login(tc.username, tc.password);
      }

      if (tc.shouldStayOnLogin) {
        await test.step('Verify user stays on login page', async () => {
          await expect(page).toHaveURL(/login/);
          await attachStepScreenshot(page, `${tc.id} - still on login page`);
        });
        return;
      }

      if (tc.expectError) {
        await test.step('Verify "Invalid credentials" error message is displayed', async () => {
          await expect(loginPage.errorAlert).toBeVisible({ timeout: 8000 });
          await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
          await attachStepScreenshot(page, `${tc.id} - error message visible`);
        });
        return;
      }

      if (tc.expectedUrlPattern) {
        await test.step(`Verify redirect to ${tc.expectedUrlPattern}`, async () => {
          await page.waitForURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')), { timeout: 10000 });
          await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')));
          await attachStepScreenshot(page, `${tc.id} - redirect to dashboard confirmed`);
        });
      }
    });
  });
});
