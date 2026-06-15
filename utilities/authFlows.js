import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from './screenshot.js';
import WelcomePage from '../pages/WelcomePage.js';
import LoginPage from '../pages/LoginPage.js';

/**
 * Real UI-driven worker login:
 * Welcome -> click Team Member -> Login page -> enter credentials
 * -> click Login -> land on /worker-dashboard.
 */
export async function loginAsWorker(page, username, password) {
  const welcomePage = new WelcomePage(page);
  const loginPage   = new LoginPage(page);

  await welcomePage.open();
  await welcomePage.selectWorker();
  await loginPage.login(username, password);

  await test.step('Verify redirect to /worker-dashboard', async () => {
    await page.waitForURL(/\/worker-dashboard/, { timeout: 10000 });
    await attachStepScreenshot(page, 'Worker dashboard loaded after login');
  });
}

/**
 * Real UI-driven admin login:
 * Welcome -> click Admin -> Login page -> enter credentials
 * -> click Login -> land on /admin-dashboard.
 */
export async function loginAsAdmin(page, username, password) {
  const welcomePage = new WelcomePage(page);
  const loginPage   = new LoginPage(page);

  await welcomePage.open();
  await welcomePage.selectAdmin();
  await loginPage.login(username, password);

  await test.step('Verify redirect to /admin-dashboard', async () => {
    await page.waitForURL(/\/admin-dashboard/, { timeout: 10000 });
    await attachStepScreenshot(page, 'Admin dashboard loaded after login');
  });
}
