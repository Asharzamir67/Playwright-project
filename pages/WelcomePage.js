import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import BasePage from './BasePage.js';

class WelcomePage extends BasePage {
  constructor(page) {
    super(page);
    this.title        = page.locator('.welcome-title');
    this.subtitle     = page.locator('.welcome-subtitle');
    this.workerButton = page.locator('button.worker-button');
    this.adminButton  = page.locator('button.admin-button');
  }

  async open() {
    await test.step('Open welcome page', async () => {
      await this.navigate(`${this.baseURL}/`);
      await attachStepScreenshot(this.page, 'Welcome page loaded');
    });
  }

  async selectWorker() {
    await test.step('Select Team Member (worker) role', async () => {
      await this.workerButton.click();
      await attachStepScreenshot(this.page, 'Worker role selected');
    });
  }

  async selectAdmin() {
    await test.step('Select Admin role', async () => {
      await this.adminButton.click();
      await attachStepScreenshot(this.page, 'Admin role selected');
    });
  }
}

export default WelcomePage;
