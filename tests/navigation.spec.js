import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { loginAsWorker, loginAsAdmin } from '../utilities/authFlows.js';
import WelcomePage from '../pages/WelcomePage.js';
import LoginPage from '../pages/LoginPage.js';
import RegisterPage from '../pages/RegisterPage.js';
import BasePage from '../pages/BasePage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const navData = require('../testdata/navigation-data.json');
const credentials = require('../testdata/credentials.json');

test.describe('Navigation Flow Suite', () => {

  // ── JSON-driven cases (no login required) ──────────────────────────────
  navData.testCases.forEach((tc) => {

    test(`[${tc.id}] ${tc.description}`, async ({ page }) => {

      const welcomePage  = new WelcomePage(page);
      const loginPage    = new LoginPage(page);
      const registerPage = new RegisterPage(page);

      if (tc.startAt && tc.clickRole) {
        await welcomePage.open();
        if (tc.clickRole === 'worker') {
          await welcomePage.selectWorker();
        } else {
          await welcomePage.selectAdmin();
        }
        await test.step('Verify URL after role selection', async () => {
          if (tc.expectedUrlPattern) await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern));
          if (tc.expectedUrlContains) expect(page.url()).toContain(tc.expectedUrlContains);
          await attachStepScreenshot(page, `${tc.id} - URL verified`);
        });
        return;
      }

      if (tc.flow) {
        if (tc.flow.includes('login-to-register')) {
          await loginPage.open('worker');
          await loginPage.clickRegister();
          await test.step('Verify on register page', async () => {
            await expect(page).toHaveURL(/\/register/);
            await attachStepScreenshot(page, `${tc.id} - on register page`);
          });
        }
        if (tc.flow.includes('register-to-login')) {
          await registerPage.clickLogin();
          await test.step('Verify back on login page', async () => {
            await expect(page).toHaveURL(/\/login/);
            await attachStepScreenshot(page, `${tc.id} - back on login page`);
          });
        }
        return;
      }
    });
  });

  // ── Real-login session/role-guard tests ─────────────────────────────────

  test('[NAV-004] Verify worker session can access worker dashboard after login', async ({ page }) => {
    await loginAsWorker(page, credentials.worker.username, credentials.worker.password);

    await test.step('Verify on /worker-dashboard', async () => {
      await expect(page).toHaveURL(/\/worker-dashboard/);
      await attachStepScreenshot(page, 'NAV-004 - worker dashboard reached');
    });
  });

  test('[NAV-005] Verify admin session can access admin dashboard after login', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);

    await test.step('Verify on /admin-dashboard', async () => {
      await expect(page).toHaveURL(/\/admin-dashboard/);
      await attachStepScreenshot(page, 'NAV-005 - admin dashboard reached');
    });
  });

  test('[NAV-006] Verify worker session cannot access admin dashboard directly', async ({ page }) => {
    await loginAsWorker(page, credentials.worker.username, credentials.worker.password);

    const base = new BasePage(page);
    await test.step('Attempt to navigate to /admin-dashboard as a worker', async () => {
      // /admin-dashboard collides with the Vite proxy's '/admin' prefix —
      // use client-side routing (history.pushState + popstate) instead of goto.
      await base.clientSideNavigate('/admin-dashboard');
      await attachStepScreenshot(page, 'NAV-006 - worker attempted admin dashboard');
    });

    await test.step('Verify redirected away from admin dashboard', async () => {
      await expect(page).not.toHaveURL(/\/admin-dashboard/, { timeout: 8000 });
      await attachStepScreenshot(page, 'NAV-006 - redirected away');
    });
  });

  test('[NAV-007] Verify admin session cannot access worker dashboard directly', async ({ page }) => {
    await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);

    const base = new BasePage(page);
    await test.step('Attempt to navigate to /worker-dashboard as an admin', async () => {
      // /worker-dashboard does not collide with any proxy prefix, so a hard
      // reload is safe — it reads the real session persisted by login.
      await base.navigate(`${base.baseURL}/worker-dashboard`);
      await attachStepScreenshot(page, 'NAV-007 - admin attempted worker dashboard');
    });

    await test.step('Verify redirected away from worker dashboard', async () => {
      await expect(page).not.toHaveURL(/\/worker-dashboard/, { timeout: 8000 });
      await attachStepScreenshot(page, 'NAV-007 - redirected away');
    });
  });

  test('[NAV-008] Verify session clearing prevents access to protected dashboard pages', async ({ page }) => {
    await loginAsWorker(page, credentials.worker.username, credentials.worker.password);

    const base = new BasePage(page);
    await test.step('Clear session', async () => {
      await base.clearSession();
      await attachStepScreenshot(page, 'NAV-008 - session cleared');
    });

    await test.step('Attempt to reload /worker-dashboard with no session', async () => {
      await base.navigate(`${base.baseURL}/worker-dashboard`);
      await attachStepScreenshot(page, 'NAV-008 - reloaded worker-dashboard with no session');
    });

    await test.step('Verify redirected to home page', async () => {
      await expect(page).toHaveURL(/\/$/, { timeout: 8000 });
      await attachStepScreenshot(page, 'NAV-008 - redirected to home');
    });
  });
});
