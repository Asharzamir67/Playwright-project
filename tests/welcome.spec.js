import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import WelcomePage from '../pages/WelcomePage.js';
import LoginPage from '../pages/LoginPage.js';

test.describe('Welcome Page Suite', () => {

  test('[WEL-001] Verify welcome page loads with correct title and subtitle', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    await welcomePage.open();

    await test.step('Verify title and subtitle text', async () => {
      await expect(welcomePage.title).toBeVisible();
      await expect(welcomePage.title).toContainText('Welcome');
      await expect(welcomePage.subtitle).toBeVisible();
      await expect(welcomePage.subtitle).toContainText('Choose your role');
      await attachStepScreenshot(page, 'WEL-001 - title and subtitle confirmed');
    });
  });

  test('[WEL-002] Verify worker and admin buttons are visible on welcome page', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    await welcomePage.open();

    await test.step('Verify both role buttons are visible', async () => {
      await expect(welcomePage.workerButton).toBeVisible();
      await expect(welcomePage.adminButton).toBeVisible();
      await attachStepScreenshot(page, 'WEL-002 - both buttons visible');
    });
  });

  test('[WEL-003] Verify worker role selection navigates to correct URL', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    const loginPage = new LoginPage(page);
    await welcomePage.open();
    await welcomePage.selectWorker();

    await test.step('Verify URL contains /login?role=worker', async () => {
      await expect(page).toHaveURL(/\/login\?role=worker/);
      await attachStepScreenshot(page, 'WEL-003 - on worker login page');
    });

    await test.step('Verify role badge shows "Team Member"', async () => {
      await expect(loginPage.roleBadgeValue).toHaveText('Team Member');
      await attachStepScreenshot(page, 'WEL-003 - role badge shows Team Member');
    });
  });

  test('[WEL-004] Verify admin role selection navigates to correct URL', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    const loginPage = new LoginPage(page);
    await welcomePage.open();
    await welcomePage.selectAdmin();

    await test.step('Verify URL contains /login?role=admin', async () => {
      await expect(page).toHaveURL(/\/login\?role=admin/);
      await attachStepScreenshot(page, 'WEL-004 - on admin login page');
    });

    await test.step('Verify role badge shows "Admin"', async () => {
      await expect(loginPage.roleBadgeValue).toHaveText('Admin');
      await attachStepScreenshot(page, 'WEL-004 - role badge shows Admin');
    });
  });

  test('[WEL-005] Verify login form inputs are not visible on welcome page', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    await welcomePage.open();

    await test.step('Verify #username and #password are not present', async () => {
      await expect(page.locator('#username')).not.toBeVisible();
      await expect(page.locator('#password')).not.toBeVisible();
      await attachStepScreenshot(page, 'WEL-005 - login inputs absent');
    });
  });

  test('[WEL-006] Verify URL does not contain unexpected path segments on welcome page', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    await welcomePage.open();

    await test.step('Verify URL has no login/register/dashboard segments', async () => {
      const url = page.url();
      expect(url).not.toContain('/login');
      expect(url).not.toContain('/register');
      expect(url).not.toContain('/dashboard');
      await attachStepScreenshot(page, 'WEL-006 - clean home URL');
    });
  });

  test('[WEL-007] Verify page URL contains expected route after worker navigation', async ({ page }) => {
    const welcomePage = new WelcomePage(page);
    await welcomePage.open();
    await welcomePage.selectWorker();

    await test.step('Verify URL contains role=worker', async () => {
      await expect(page).toHaveURL(/role=worker/);
      await attachStepScreenshot(page, 'WEL-007 - role=worker confirmed');
    });
  });
});
