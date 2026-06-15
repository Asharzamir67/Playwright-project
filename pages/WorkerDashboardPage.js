import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { routeImageProcessing } from '../utilities/mockProcessing.js';
import { loginAsWorker } from '../utilities/authFlows.js';
import BasePage from './BasePage.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const credentials = require('../testdata/credentials.json');

class WorkerDashboardPage extends BasePage {
  constructor(page) {
    super(page);

    this.header        = page.locator('.dashboard-header');
    this.userInfo      = page.locator('#worker-user-info');
    this.batchInput    = page.locator('#worker-batch-input');
    this.countdown     = page.locator('#worker-countdown');
    this.processButton = page.locator('#worker-process-btn');
    this.captureButton = page.locator('#worker-capture-btn');
    this.logoutButton  = page.locator('#worker-logout-btn');
    this.cameraGrid    = page.locator('.camera-grid');
    this.cameraCell    = page.locator('.camera-cell');
    this.summarySection = page.locator('.summary-section');
    this.autoStartText = page.locator('text=Auto-starting in');
    this.resultsActions = page.locator('#results-actions');

    // Capture flow
    this.captureTitle      = page.locator('#worker-capture-title');
    this.captureProcessBtn = page.locator('#worker-capture-process-btn');

    // Process modal
    this.processModal      = page.locator('.modal-overlay', { hasText: 'Process Images' });
    this.processTitle      = page.locator('#worker-process-title');
    this.processModelInput = page.locator('#worker-process-model-input');
    this.fileInput         = page.locator('#worker-process-file-input');
    this.submitButton      = page.locator('#worker-process-submit-btn');
    this.cancelButton      = page.locator('button.button-secondary', { hasText: 'Cancel' });

    // Logout modal
    this.logoutModal      = page.locator('.modal-overlay', { hasText: 'Exit Dashboard?' });
    this.logoutTitle      = page.locator('.worker-logout-title');
    this.cancelLogoutBtn  = page.locator('button.button-secondary', { hasText: 'Cancel' });
    this.confirmLogoutBtn = page.locator('#worker-logout-exit-btn');

    // Camera feeds
    this.cameraFrontend1 = page.locator('#camera-video-frontend1');
    this.cameraFrontend2 = page.locator('#camera-video-frontend2');
    this.cameraBackend1  = page.locator('#camera-video-backend1');
    this.cameraBackend2  = page.locator('#camera-video-backend2');
  }

  /**
   * Real UI-driven login as a worker, landing on /worker-dashboard.
   * (Replaces the old localStorage-injection approach — see authFlows.js)
   */
  async open() {
    await loginAsWorker(this.page, credentials.worker.username, credentials.worker.password);
  }

  async clickCapture() {
    await test.step('Click Capture button', async () => {
      await this.captureButton.click();
      await attachStepScreenshot(this.page, 'Capture clicked');
    });
  }

  async clickCaptureProcess() {
    await test.step('Click Process button from Captured view', async () => {
      await this.captureProcessBtn.click();
      await attachStepScreenshot(this.page, 'Capture -> Process modal opened');
    });
  }

  async fillProcessModel(modelName) {
    await test.step(`Fill model input with "${modelName}"`, async () => {
      await this.processModelInput.fill(modelName);
      await attachStepScreenshot(this.page, 'Model input filled');
    });
  }

  async fillBatchInput(value) {
    await test.step(`Fill batch input with "${value}"`, async () => {
      await this.batchInput.fill(value);
      await attachStepScreenshot(this.page, `Batch input filled: ${value || '(empty)'}`);
    });
  }

  async clickProcess() {
    await test.step('Click Process button', async () => {
      await this.processButton.click();
      await attachStepScreenshot(this.page, 'Process modal opened');
    });
  }

  async cancelProcessModal() {
    await test.step('Click Cancel to close process modal', async () => {
      await this.cancelButton.click();
      await attachStepScreenshot(this.page, 'Process modal closed');
    });
  }

  async uploadFiles(filePaths) {
    await test.step(`Upload ${filePaths.length} file(s)`, async () => {
      await this.fileInput.setInputFiles(filePaths);
      await attachStepScreenshot(this.page, 'Files selected');
    });
  }

  async submitProcessModal() {
    await test.step('Click Submit', async () => {
      await this.submitButton.click();
      await attachStepScreenshot(this.page, 'Process form submitted');
    });
  }

  async clickLogout() {
    await test.step('Click logout button', async () => {
      await this.logoutButton.click();
      await attachStepScreenshot(this.page, 'Logout confirm modal opened');
    });
  }

  async cancelLogout() {
    await test.step('Click Cancel on logout modal', async () => {
      await this.cancelLogoutBtn.click();
      await attachStepScreenshot(this.page, 'Logout cancelled');
    });
  }

  async confirmLogout() {
    await test.step('Click Exit to confirm logout', async () => {
      await this.confirmLogoutBtn.click();
      await attachStepScreenshot(this.page, 'Logout confirmed');
    });
  }

  /**
   * End-to-end manual process flow with a mocked /images/process response.
   * Fills the batch input, opens the modal, uploads files, submits, and
   * waits for navigation to /processing-results.
   */
  async submitProcessWithMockResult(defect = 'good', useRealImages = false, filePaths = null) {
    await test.step(`Mock /images/process to return "${defect}" result`, async () => {
      await routeImageProcessing(this.page, defect, useRealImages);
    });

    await this.fillBatchInput('TEST-BATCH-001');
    await this.clickProcess();

    const dummyFile = {
      name: 'cam1.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      ),
    };
    await this.uploadFiles(filePaths || [dummyFile, dummyFile, dummyFile, dummyFile]);

    await test.step('Submit and wait for navigation to results page', async () => {
      await Promise.all([
        this.page.waitForURL(/\/processing-results/, { timeout: 15000 }),
        this.submitButton.click(),
      ]);
      await attachStepScreenshot(this.page, 'Navigated to processing results');
    });
  }
}

export default WorkerDashboardPage;
