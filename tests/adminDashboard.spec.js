import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { loginAsAdmin, loginAsWorker } from '../utilities/authFlows.js';
import AdminDashboardPage from '../pages/AdminDashboardPage.js';
import WelcomePage from '../pages/WelcomePage.js';
import LoginPage from '../pages/LoginPage.js';
import RegisterPage from '../pages/RegisterPage.js';
import BasePage from '../pages/BasePage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const adminLoginData = require('../testdata/admin-login-data.json');
const credentials = require('../testdata/credentials.json');

test.describe('Admin Dashboard Suite', () => {

  test('[ADM-001] Verify admin dashboard loads with all required UI elements', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await test.step('Verify dashboard header and logout button are visible', async () => {
      await expect(admin.header).toBeVisible();
      await expect(admin.logoutButton).toBeVisible();
      await attachStepScreenshot(page, 'ADM-001 - header and logout visible');
    });

    await test.step('Verify tab navigation buttons are visible', async () => {
      await expect(admin.tabAnalytics).toBeVisible();
      await expect(admin.tabDataset).toBeVisible();
      await attachStepScreenshot(page, 'ADM-001 - tab buttons visible');
    });

    await test.step('Verify "Admin Control Center" title is displayed', async () => {
      await expect(admin.adminTitle).toHaveText('Admin Control Center');
      await attachStepScreenshot(page, 'ADM-001 - admin title confirmed');
    });
  });

  test('[ADM-002] Verify clicking Admin from welcome page leads to login, not directly to dashboard', async ({ page }) => {
    const welcomePage = new WelcomePage(page);

    await welcomePage.open();
    await welcomePage.selectAdmin();

    await test.step('Verify URL is /login?role=admin, not /admin-dashboard', async () => {
      await expect(page).toHaveURL(/\/login\?role=admin/);
      await expect(page).not.toHaveURL(/\/admin-dashboard/);
      await attachStepScreenshot(page, 'ADM-002 - on login page, not dashboard');
    });
  });

  test('[ADM-003] Verify worker session cannot access admin dashboard', async ({ page }) => {
    await loginAsWorker(page, credentials.worker.username, credentials.worker.password);

    const base = new BasePage(page);
    await test.step('Attempt to navigate to /admin-dashboard as a worker', async () => {
      await base.clientSideNavigate('/admin-dashboard');
      await attachStepScreenshot(page, 'ADM-003 - worker tried admin dashboard');
    });

    await test.step('Verify worker is redirected away from admin dashboard', async () => {
      await expect(page).not.toHaveURL(/\/admin-dashboard/, { timeout: 8000 });
      await attachStepScreenshot(page, 'ADM-003 - worker redirected away');
    });
  });

  test('[ADM-004] Verify admin logged-in username is displayed in header', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await test.step('Verify header shows the logged-in admin username', async () => {
      await expect(admin.userInfo).toContainText(credentials.admin.username);
      await attachStepScreenshot(page, 'ADM-004 - username confirmed');
    });
  });

  test('[ADM-005] Verify Analytics tab is active by default', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await test.step('Verify Analytics tab has active class by default', async () => {
      await expect(admin.tabAnalytics).toBeVisible();
      await expect(admin.tabAnalytics).toHaveClass(/active/);
      await attachStepScreenshot(page, 'ADM-005 - analytics tab active');
    });

    await test.step('Verify analytics chart (recharts-surface) is visible', async () => {
      await expect(admin.rechartsSurface.first()).toBeVisible({ timeout: 10000 });
      await attachStepScreenshot(page, 'ADM-005 - recharts chart visible');
    });
  });

  test('[ADM-006] Verify Dataset tab can be selected', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await admin.clickTab(admin.tabDataset, 'Dataset');

    await test.step('Verify Dataset tab is now active', async () => {
      await expect(admin.tabDataset).toHaveClass(/active/);
      await attachStepScreenshot(page, 'ADM-006 - dataset tab active');
    });
  });

  test('[ADM-007] Verify Model Registry tab can be selected', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await admin.clickTab(admin.tabRegistry, 'Model Registry');

    await test.step('Verify Model Registry tab is now active', async () => {
      await expect(admin.tabRegistry).toHaveClass(/active/);
      await attachStepScreenshot(page, 'ADM-007 - registry tab active');
    });
  });

  test('[ADM-008] Verify AI Insights tab can be selected', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await admin.clickTab(admin.tabInsights, 'AI Insights');

    await test.step('Verify AI Insights tab is now active', async () => {
      await expect(admin.tabInsights).toHaveClass(/active/);
      await attachStepScreenshot(page, 'ADM-008 - insights tab active');
    });
  });

  test('[ADM-009] Verify Model Retraining tab can be selected', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await admin.clickTab(admin.tabRetraining, 'Model Retraining');

    await test.step('Verify Model Retraining tab is now active', async () => {
      await expect(admin.tabRetraining).toHaveClass(/active/);
      await attachStepScreenshot(page, 'ADM-009 - retraining tab active');
    });
  });

  test('[ADM-010] Verify admin logout redirects to home page', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    await admin.logout();

    await test.step('Verify redirect to home page with correct welcome title', async () => {
      await page.waitForURL(/\/$/, { timeout: 8000 });
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator('.welcome-title')).toHaveText('Welcome to Sealant Detection System');
      await attachStepScreenshot(page, 'ADM-010 - redirected to home');
    });
  });

  // ── Dedicated login flow tests (success + failure) ───────────────────────
  adminLoginData.testCases.forEach((tc) => {

    test(`[${tc.id}] ${tc.description}`, async ({ page }) => {
      const welcomePage = new WelcomePage(page);
      const loginPage   = new LoginPage(page);

      const username = tc.useCredentialsFrom ? credentials[tc.useCredentialsFrom].username : tc.username;
      const password = tc.useCredentialsFrom ? credentials[tc.useCredentialsFrom].password : tc.password;

      await welcomePage.open();

      await test.step('Click the Admin role button on the welcome page', async () => {
        await welcomePage.selectAdmin();
        await expect(page).toHaveURL(/\/login\?role=admin/);
        await attachStepScreenshot(page, `${tc.id} - on admin login page after clicking Admin`);
      });

      await loginPage.login(username, password);

      if (tc.expectError) {
        await test.step('Verify "Invalid credentials" error message is displayed', async () => {
          await expect(loginPage.errorAlert).toBeVisible({ timeout: 8000 });
          await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
          await attachStepScreenshot(page, `${tc.id} - error message visible`);
        });

        await test.step('Click register link and verify role badge still shows "Admin"', async () => {
          await loginPage.clickRegister();
          await expect(page).toHaveURL(/\/register\?role=admin/);
          await expect(loginPage.roleBadgeValue).toHaveText('Admin');
          await attachStepScreenshot(page, `${tc.id} - role badge shows Admin on register page`);
        });
        return;
      }

      if (tc.expectedUrlPattern) {
        await test.step(`Verify redirect to ${tc.expectedUrlPattern} and dashboard UI loads`, async () => {
          await page.waitForURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')), { timeout: 10000 });
          await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')));
          await expect(page.locator('button.tab-btn').first()).toBeVisible();
          await attachStepScreenshot(page, `${tc.id} - admin dashboard loaded after real login`);
        });
      }
    });
  });

  // ── Admin registration -> login -> dashboard flow ────────────────────────
  test('[ADM-013] Verify admin registration -> login -> Admin Control Center', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage    = new LoginPage(page);
    const admin        = new AdminDashboardPage(page);

    const username = `testadmin_${Date.now()}`;
    const password = 'TestPass@123';

    await registerPage.open('admin');
    await registerPage.register(username, password);

    await test.step('Verify redirected to login with "Please login to continue"', async () => {
      await page.waitForURL(/\/login/, { timeout: 10000 });
      await expect(loginPage.loginSubtitle).toHaveText('Please login to continue');
      await attachStepScreenshot(page, 'ADM-013 - on login page after registration');
    });

    await loginPage.login(username, password);

    await test.step('Verify "Admin Control Center" title is shown', async () => {
      await page.waitForURL(/\/admin-dashboard/, { timeout: 10000 });
      await admin.waitForLoaded();
      await expect(admin.adminTitle).toHaveText('Admin Control Center');
      await attachStepScreenshot(page, 'ADM-013 - admin control center confirmed');
    });
  });

  // ── AI chat agent ─────────────────────────────────────────────────────────
  test('[ADM-014] Verify AI agent chat responds to a query', async ({ page }) => {
    // AI agent calls a real LLM - the response can take well over the
    // default 30s test timeout, so extend it for this test specifically.
    test.setTimeout(90000);

    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
    const admin = new AdminDashboardPage(page);
    await admin.waitForLoaded();

    const assistantCountBefore = await admin.assistantBubbles.count();

    await admin.sendAgentMessage('what is corolla datasize');

    await test.step('Verify a new assistant response bubble appears', async () => {
      await expect.poll(
        async () => admin.assistantBubbles.count(),
        { timeout: 75000, intervals: [1000, 2000, 5000] }
      ).toBeGreaterThan(assistantCountBefore);
      await attachStepScreenshot(page, 'ADM-014 - new assistant bubble appeared');
    });

    await test.step('Verify the new bubble has non-empty content', async () => {
      const lastBubbleContent = admin.assistantBubbles.last().locator('.bubble-content');
      await expect(lastBubbleContent).toBeVisible();
      await expect(lastBubbleContent).not.toHaveText('');
      await attachStepScreenshot(page, 'ADM-014 - agent response content visible');
    });
  });
});
