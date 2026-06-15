import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import BasePage from './BasePage.js';

class ProcessingResultsPage extends BasePage {
  constructor(page) {
    super(page);

    this.noResultsHeading = page.locator('h1', { hasText: 'No Results' });
    this.noDataText       = page.locator('text=No data available.');
    this.backButton       = page.locator('button.back-button');

    this.resultsHeading      = page.locator('h1', { hasText: 'Processing Results' });
    this.summaryStatus       = page.locator('.summary-status');
    this.resultsActionsHeader = page.locator('.results-actions-header');
    this.resultsGrid         = page.locator('.results-grid');
    this.overlayToggle       = page.locator('input[type="checkbox"]');
    this.resultCards         = page.locator('.result-card');
    this.resultBadges        = page.locator('.result-badge');
    this.firstResultImage    = page.locator('#img-result-0');
  }

  /** Navigate directly to /processing-results with no router state (empty state). */
  async openEmpty() {
    await test.step('Open processing results page with no state', async () => {
      await this.navigate(`${this.baseURL}/processing-results`);
      await attachStepScreenshot(this.page, 'Processing results (empty state) loaded');
    });
  }

  async clickBack() {
    await test.step('Click Back button', async () => {
      await this.backButton.click();
      await attachStepScreenshot(this.page, 'Back button clicked');
    });
  }

  /** Toggle the AI-overlay checkbox via dispatchEvent (it's CSS-hidden inside a styled label). */
  async toggleOverlay() {
    await test.step('Toggle AI overlay checkbox', async () => {
      await this.overlayToggle.dispatchEvent('click');
      await attachStepScreenshot(this.page, 'Overlay toggle clicked');
    });
  }
}

export default ProcessingResultsPage;
