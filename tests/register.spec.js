import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { loginAsWorker, loginAsAdmin } from '../utilities/authFlows.js';
import RegisterPage from '../pages/RegisterPage.js';
import LoginPage from '../pages/LoginPage.js';
import WorkerDashboardPage from '../pages/WorkerDashboardPage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const registerData = require('../testdata/register-data.json');
const credentials = require('../testdata/credentials.json');

test.describe('Register Page Suite', () => {

  registerData.testCases.forEach((tc) => {

    test(`[${tc.id}] ${tc.description}`, async ({ page }) => {

      const registerPage = new RegisterPage(page);

      if (tc.loginFirst) {
        await test.step(`Log in as ${tc.loginFirst.role} first (real login)`, async () => {
          if (tc.loginFirst.role === 'admin') {
            await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
          } else {
            await loginAsWorker(page, credentials.worker.username, credentials.worker.password);
          }
        });
      }

      await registerPage.open(tc.role);

      if (tc.expectedElements) {
        await test.step('Verify required elements are visible', async () => {
          for (const selector of tc.expectedElements) {
            await expect(page.locator(selector)).toBeVisible();
          }
          await attachStepScreenshot(page, `${tc.id} - required elements confirmed`);
        });
      }

      if (tc.expectedBadgeText) {
        await test.step(`Verify role badge shows "${tc.expectedBadgeText}"`, async () => {
          await expect(registerPage.roleBadgeValue).toContainText(tc.expectedBadgeText);
          await attachStepScreenshot(page, `${tc.id} - role badge confirmed`);
        });

        await test.step('Verify role label shows "Registering as"', async () => {
          await expect(registerPage.roleLabel).toHaveText('Registering as');
          await attachStepScreenshot(page, `${tc.id} - role label confirmed`);
        });
      }

      if (tc.action === 'direct-access-while-logged-in') {
        await test.step('Navigate to dashboard with active session', async () => {
          await registerPage.navigate(`${registerPage.baseURL}/worker-dashboard`);
          await expect(page).toHaveURL(/\/worker-dashboard/);
          await attachStepScreenshot(page, `${tc.id} - dashboard accessible with session`);
        });
        return;
      }

      if (tc.action === 'login-link') {
        await registerPage.clickLogin();
        await test.step('Verify URL matches login page pattern', async () => {
          await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern));
          await attachStepScreenshot(page, `${tc.id} - on login page`);
        });
        return;
      }

      if (tc.action === 'welcome-link') {
        await registerPage.clickBackToWelcome();
        await test.step('Verify redirect to home page', async () => {
          await expect(page).toHaveURL(/\/$/);
          await attachStepScreenshot(page, `${tc.id} - on home page`);
        });
        return;
      }

      if (tc.auth) {
        let username = tc.username;
        if (tc.id === 'REG-008') username = `testuser_${Date.now()}`;
        await registerPage.register(username, tc.password);
      }

      if (tc.shouldStayOnRegister) {
        await test.step('Verify user stays on register page', async () => {
          await expect(page).toHaveURL(/\/register/);
          await attachStepScreenshot(page, `${tc.id} - still on register page`);
        });
        return;
      }

      if (tc.expectError) {
        await test.step('Verify error message is displayed', async () => {
          await expect(registerPage.errorAlert2).toBeVisible({ timeout: 8000 });
          await attachStepScreenshot(page, `${tc.id} - error message visible`);
        });
        return;
      }

      if (tc.expectedUrlPattern) {
        await test.step(`Verify redirect to ${tc.expectedUrlPattern}`, async () => {
          await page.waitForURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')), { timeout: 10000 });
          await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')));
          await attachStepScreenshot(page, `${tc.id} - redirect confirmed`);
        });

        if (tc.expectedUrlPattern === '/login') {
          await test.step('Verify login subtitle shows "Please login to continue"', async () => {
            const loginPage = new LoginPage(page);
            await expect(loginPage.loginSubtitle).toHaveText('Please login to continue');
            await attachStepScreenshot(page, `${tc.id} - login subtitle confirmed`);
          });
        }
      }
    });
  });

  // ── Combined real flow: register -> login -> dashboard shows username ───
  test('[REG-011] Verify full register -> login -> dashboard flow shows correct username', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage    = new LoginPage(page);
    const dashboard    = new WorkerDashboardPage(page);

    const username = `testuser_${Date.now()}`;
    const password = 'TestPass@123';

    await registerPage.open('worker');
    await registerPage.register(username, password);

    await test.step('Verify redirected to login with "Please login to continue"', async () => {
      await page.waitForURL(/\/login/, { timeout: 10000 });
      await expect(loginPage.loginSubtitle).toHaveText('Please login to continue');
      await attachStepScreenshot(page, 'REG-011 - on login page after registration');
    });

    await loginPage.login(username, password);

    await test.step('Verify worker dashboard shows "Logged in as {username}"', async () => {
      await page.waitForURL(/\/worker-dashboard/, { timeout: 10000 });
      await expect(dashboard.userInfo).toHaveText(`Logged in as ${username}`);
      await attachStepScreenshot(page, 'REG-011 - user info confirmed on dashboard');
    });
  });
});
