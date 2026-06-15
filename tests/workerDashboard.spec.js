import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { routeImageProcessing } from '../utilities/mockProcessing.js';
import WorkerDashboardPage from '../pages/WorkerDashboardPage.js';
import { resolve } from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const credentials = require('../testdata/credentials.json');

test.describe('Worker Dashboard Suite', () => {

  test('[WRK-001] Verify worker dashboard loads with all required UI elements', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await test.step('Verify header, batch input, process/capture buttons', async () => {
      await expect(dashboard.header).toBeVisible();
      await expect(dashboard.batchInput).toBeVisible();
      await expect(dashboard.processButton).toBeVisible();
      await expect(dashboard.captureButton).toBeVisible();
      await attachStepScreenshot(page, 'WRK-001 - header and controls visible');
    });

    await test.step('Verify camera grid (4 feeds) and logout button', async () => {
      await expect(dashboard.cameraGrid).toBeVisible();
      await expect(dashboard.cameraCell).toHaveCount(4);
      await expect(dashboard.logoutButton).toBeVisible();
      await attachStepScreenshot(page, 'WRK-001 - camera grid and logout visible');
    });

    await test.step('Verify "Logged in as {username}" is shown in header', async () => {
      await expect(dashboard.userInfo).toHaveText(`Logged in as ${credentials.worker.username}`);
      await attachStepScreenshot(page, 'WRK-001 - user info confirmed');
    });

    await test.step('Verify all 4 camera feed elements are visible', async () => {
      await expect(dashboard.cameraFrontend1).toBeVisible();
      await expect(dashboard.cameraFrontend2).toBeVisible();
      await expect(dashboard.cameraBackend1).toBeVisible();
      await expect(dashboard.cameraBackend2).toBeVisible();
      await attachStepScreenshot(page, 'WRK-001 - all 4 camera feeds visible');
    });
  });

  test('[WRK-002] Verify batch input accepts and displays correct value', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await test.step('Verify batch input is empty on load', async () => {
      await expect(dashboard.batchInput).toHaveValue('');
      await attachStepScreenshot(page, 'WRK-002 - input empty on load');
    });

    const testBatchId = 'BATCH-2024-XYZ-001';
    await dashboard.fillBatchInput(testBatchId);

    await test.step('Verify input shows the entered batch ID', async () => {
      await expect(dashboard.batchInput).toHaveValue(testBatchId);
      await attachStepScreenshot(page, 'WRK-002 - batch ID confirmed');
    });
  });

  test('[WRK-003] Verify barcode under 10 chars does not trigger auto-start countdown', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    const urlBefore = page.url();

    await dashboard.fillBatchInput('SHORT');
    await test.step('Verify no countdown appears and URL stays the same for a short barcode', async () => {
      await page.waitForTimeout(500);
      await expect(dashboard.countdown).not.toBeVisible();
      expect(page.url()).toBe(urlBefore);
      await attachStepScreenshot(page, 'WRK-003 - no countdown (5 chars), same page');
    });

    await dashboard.fillBatchInput('1234567890');
    await test.step('Verify no countdown at exactly 10 chars', async () => {
      await page.waitForTimeout(500);
      await expect(dashboard.countdown).not.toBeVisible();
      expect(page.url()).toBe(urlBefore);
      await attachStepScreenshot(page, 'WRK-003 - no countdown (10 chars), same page');
    });
  });

  test('[WRK-004] Verify barcode over 10 chars shows countdown then results actions', async ({ page }) => {
    // Countdown (~10s) + auto-capture + processing can exceed the default 30s test timeout
    test.setTimeout(60000);

    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await test.step('Mock /images/process for the auto-trigger', async () => {
      await routeImageProcessing(page, 'good', false);
    });
    page.on('dialog', dialog => dialog.accept());

    await dashboard.fillBatchInput('BATCH-LONG-12345');

    await test.step('Verify #worker-countdown is visible', async () => {
      await expect(dashboard.countdown).toBeVisible({ timeout: 3000 });
      await attachStepScreenshot(page, 'WRK-004 - countdown visible');
    });

    await test.step('Verify batch input border changes (not default blue)', async () => {
      const borderColor = await dashboard.batchInput.evaluate(el => getComputedStyle(el).borderColor);
      // Default blue is rgb(33, 150, 243); the countdown border is orange (#FF9800)
      expect(borderColor).not.toContain('33, 150, 243');
      await attachStepScreenshot(page, 'WRK-004 - border colour changed');
    });

    await test.step('Verify #results-actions becomes visible after auto-processing completes', async () => {
      await expect(dashboard.resultsActions).toBeVisible({ timeout: 45000 });
      await attachStepScreenshot(page, 'WRK-004 - results actions visible');
    });
  });

  test('[WRK-005] Verify process modal opens and closes correctly', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await dashboard.clickProcess();
    await test.step('Verify process modal is visible', async () => {
      await expect(dashboard.processModal).toBeVisible();
      await attachStepScreenshot(page, 'WRK-005 - modal visible');
    });

    await dashboard.cancelProcessModal();
    await test.step('Verify process modal is closed', async () => {
      await expect(dashboard.processModal).not.toBeVisible();
      await attachStepScreenshot(page, 'WRK-005 - modal closed');
    });
  });

  test('[WRK-006] Verify manual process — submit modal with real sealant images', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    const imagePaths = [
      resolve('testdata/images/cam1.jpg'),
      resolve('testdata/images/cam2.jpg'),
      resolve('testdata/images/cam3.jpg'),
      resolve('testdata/images/cam4.jpg'),
    ];

    await test.step('Mock /images/process and submit with real sealant images', async () => {
      page.on('dialog', dialog => dialog.accept());
      await dashboard.submitProcessWithMockResult('good', true, imagePaths);
    });

    await test.step('Verify navigation to processing results page', async () => {
      await expect(page).toHaveURL(/\/processing-results/);
      await attachStepScreenshot(page, 'WRK-006 - on processing results page');
    });

    await test.step('Verify #results-actions panel is visible', async () => {
      await expect(dashboard.resultsActions).toBeVisible();
      await attachStepScreenshot(page, 'WRK-006 - results actions visible');
    });
  });

  test('[WRK-007] Verify camera feeds and status indicators are visible', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await test.step('Verify 4 camera cells are rendered', async () => {
      await expect(dashboard.cameraCell).toHaveCount(4);
      await attachStepScreenshot(page, 'WRK-007 - 4 camera cells confirmed');
    });

    await test.step('Verify summary section (Good/NG counts) is visible', async () => {
      await expect(dashboard.summarySection).toBeVisible();
      await attachStepScreenshot(page, 'WRK-007 - summary section visible');
    });
  });

  test('[WRK-008] Verify logout modal cancels and keeps user on dashboard', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await dashboard.clickLogout();
    await test.step('Verify exit confirm modal and "worker-logout-title" are visible', async () => {
      await expect(dashboard.logoutModal).toBeVisible();
      await expect(dashboard.logoutTitle).toBeVisible();
      await attachStepScreenshot(page, 'WRK-008 - exit modal visible');
    });

    await dashboard.cancelLogout();
    await test.step('Verify modal closed and still on dashboard', async () => {
      await expect(dashboard.logoutModal).not.toBeVisible();
      await expect(page).toHaveURL(/\/worker-dashboard/);
      await attachStepScreenshot(page, 'WRK-008 - still on dashboard');
    });
  });

  test('[WRK-009] Verify process submission with no files keeps user on dashboard', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await dashboard.clickProcess();
    await expect(dashboard.processModal).toBeVisible();

    page.on('dialog', dialog => dialog.accept());
    await dashboard.submitProcessModal();

    await test.step('Verify still on worker dashboard (no navigation)', async () => {
      await page.waitForTimeout(500);
      await expect(page).toHaveURL(/\/worker-dashboard/);
      await attachStepScreenshot(page, 'WRK-009 - still on dashboard');
    });
  });

  test('[WRK-010] Verify logout confirmation redirects user to home page', async ({ page }) => {
    await page.addInitScript(() => {
      document.documentElement.requestFullscreen = () => Promise.resolve();
    });

    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await dashboard.clickLogout();
    await expect(dashboard.logoutModal).toBeVisible();
    await expect(dashboard.logoutTitle).toBeVisible();
    await dashboard.confirmLogout();

    await test.step('Verify redirect to home page with correct welcome title', async () => {
      await page.waitForURL(/\/$/, { timeout: 8000 });
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator('.welcome-title')).toHaveText('Welcome to Sealant Detection System');
      await attachStepScreenshot(page, 'WRK-010 - redirected to home');
    });
  });

  test('[WRK-011] Verify capture and process flow shows results actions', async ({ page }) => {
    test.setTimeout(60000);

    const dashboard = new WorkerDashboardPage(page);
    await dashboard.open();

    await test.step('Mock /images/process for the capture -> process flow', async () => {
      await routeImageProcessing(page, 'good', false);
    });
    page.on('dialog', dialog => dialog.accept());

    await dashboard.clickCapture();
    await test.step('Verify "Captured" title appears', async () => {
      await expect(dashboard.captureTitle).toHaveText('Captured', { timeout: 10000 });
      await attachStepScreenshot(page, 'WRK-011 - captured title visible');
    });

    await dashboard.clickCaptureProcess();
    await test.step('Verify "Process Images" title appears', async () => {
      await expect(dashboard.processTitle).toHaveText('Process Images');
      await attachStepScreenshot(page, 'WRK-011 - process images title visible');
    });

    await dashboard.fillProcessModel('toyota-corolla-v1');

    await test.step('Submit and verify #results-actions becomes visible', async () => {
      await Promise.all([
        expect(dashboard.resultsActions).toBeVisible({ timeout: 15000 }),
        dashboard.submitButton.click(),
      ]);
      await attachStepScreenshot(page, 'WRK-011 - results actions visible');
    });
  });
});
