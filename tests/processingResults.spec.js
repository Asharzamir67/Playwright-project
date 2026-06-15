import { test, expect } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { loginAsWorker } from '../utilities/authFlows.js';
import WorkerDashboardPage from '../pages/WorkerDashboardPage.js';
import ProcessingResultsPage from '../pages/ProcessingResultsPage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const credentials = require('../testdata/credentials.json');

test.describe('Processing Results Suite', () => {

  test('[PRO-001] Verify empty processing results state displays correctly', async ({ page }) => {
    const results = new ProcessingResultsPage(page);
    await results.openEmpty();

    await test.step('Verify "No Results" heading and "No data available." message', async () => {
      await expect(results.noResultsHeading).toBeVisible();
      await expect(results.noDataText).toBeVisible();
      await attachStepScreenshot(page, 'PRO-001 - empty state confirmed');
    });
  });

  test('[PRO-002] Verify back button on empty results redirects to worker dashboard', async ({ page }) => {
    const results = new ProcessingResultsPage(page);

    await test.step('Log in as worker', async () => {
      await loginAsWorker(page, credentials.worker.username, credentials.worker.password);
    });

    await results.openEmpty();
    await results.clickBack();

    await test.step('Verify redirect to /worker-dashboard', async () => {
      await page.waitForURL(/\/worker-dashboard/, { timeout: 8000 });
      await expect(page).toHaveURL(/\/worker-dashboard/);
      await attachStepScreenshot(page, 'PRO-002 - on worker dashboard');
    });
  });

  test('[PRO-003] Verify processing results display correctly for successful (OK) batch', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('good');

    await test.step('Verify "Processing Results" heading and OK status', async () => {
      await expect(results.resultsHeading).toBeVisible();
      await expect(results.summaryStatus).toContainText('OK');
      await attachStepScreenshot(page, 'PRO-003 - OK status confirmed');
    });
  });

  test('[PRO-004] Verify processing results display correctly for failed (NG) batch', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('notgood');

    await test.step('Verify "Processing Results" heading and NG status', async () => {
      await expect(results.resultsHeading).toBeVisible();
      await expect(results.summaryStatus).toContainText('NG');
      await attachStepScreenshot(page, 'PRO-004 - NG status confirmed');
    });
  });

  test('[PRO-005] Verify batch status text is displayed correctly for mocked results', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('good');

    await test.step('Verify "Batch Status:" label is present in the header', async () => {
      await expect(results.resultsActionsHeader).toContainText('Batch Status');
      await attachStepScreenshot(page, 'PRO-005 - Batch Status label confirmed');
    });
  });

  test('[PRO-006] Verify results grid is visible when processing results exist', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('good');

    await test.step('Verify results grid is visible', async () => {
      await expect(results.resultsGrid).toBeVisible();
      await attachStepScreenshot(page, 'PRO-006 - results grid visible');
    });
  });

  test('[PRO-007] Verify overlay toggle can be disabled successfully', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('good');

    await test.step('Verify overlay toggle is checked by default', async () => {
      await expect(results.overlayToggle).toBeChecked();
      await attachStepScreenshot(page, 'PRO-007 - toggle checked');
    });

    await results.toggleOverlay();

    await test.step('Verify toggle is now unchecked', async () => {
      await expect(results.overlayToggle).not.toBeChecked();
      await attachStepScreenshot(page, 'PRO-007 - toggle unchecked');
    });
  });

  test('[PRO-008] Verify image output is displayed correctly when real sealant images are processed', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('good', true);

    await test.step('Verify results heading and 4 result cards', async () => {
      await expect(results.resultsHeading).toBeVisible();
      await expect(results.resultCards).toHaveCount(4);
      await attachStepScreenshot(page, 'PRO-008 - 4 result cards visible');
    });

    await test.step('Verify each result card shows a GOOD badge', async () => {
      await expect(results.resultBadges).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(results.resultBadges.nth(i)).toContainText('GOOD');
      }
      await attachStepScreenshot(page, 'PRO-008 - all GOOD badges confirmed');
    });

    await test.step('Verify first result image is visible', async () => {
      await expect(results.firstResultImage).toBeVisible();
      await attachStepScreenshot(page, 'PRO-008 - first result image visible');
    });
  });

  test('[PRO-009] Verify NG image output shows correct badges when defect is detected', async ({ page }) => {
    const dashboard = new WorkerDashboardPage(page);
    const results = new ProcessingResultsPage(page);

    await dashboard.open();
    await dashboard.submitProcessWithMockResult('notgood', true);

    await test.step('Verify batch status shows NG', async () => {
      await expect(results.summaryStatus).toContainText('NG');
      await attachStepScreenshot(page, 'PRO-009 - NG status confirmed');
    });

    await test.step('Verify each result card shows an NG badge', async () => {
      await expect(results.resultBadges).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(results.resultBadges.nth(i)).toContainText('NG');
      }
      await attachStepScreenshot(page, 'PRO-009 - all NG badges confirmed');
    });
  });
});
