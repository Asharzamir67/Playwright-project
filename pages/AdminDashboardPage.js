import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import BasePage from './BasePage.js';

class AdminDashboardPage extends BasePage {
  constructor(page) {
    super(page);

    this.header        = page.locator('.dashboard-header');
    this.adminTitle    = page.locator('.admin-title');
    this.logoutButton  = page.locator('#admin-logout-btn');
    this.userInfo      = page.locator('.user-info');

    this.tabAnalytics  = page.locator('#admin-tab-analytics');
    this.tabDataset    = page.locator('button.tab-btn', { hasText: 'Dataset' });
    this.tabRegistry   = page.locator('button.tab-btn', { hasText: 'Model Registry' });
    this.tabInsights   = page.locator('button.tab-btn', { hasText: 'AI Insights' });
    this.tabRetraining = page.locator('button.tab-btn', { hasText: 'Model Retraining' });

    this.rechartsSurface = page.locator('.recharts-surface');

    // AI chat agent
    this.agentInput   = page.locator('#admin-agent-input');
    this.agentSendBtn = page.locator('#admin-agent-send-btn');
    // .bubble-content is a CLASS shared by every chat bubble (user + assistant),
    // not a unique id - there is no #bubble-content element.
    this.chatBubbles      = page.locator('.chat-bubble');
    this.assistantBubbles = page.locator('.chat-bubble.admin-agent-message.assistant');
    this.bubbleContent    = page.locator('.bubble-content');
  }

  /** Wait for the dashboard to render after a real login redirect. */
  async waitForLoaded() {
    await test.step('Wait for admin dashboard to load', async () => {
      await this.page.waitForSelector('button.tab-btn', { timeout: 10000 });
      await attachStepScreenshot(this.page, 'Admin dashboard loaded');
    });
  }

  async clickTab(tabLocator, tabName) {
    await test.step(`Click ${tabName} tab`, async () => {
      await tabLocator.click();
      await attachStepScreenshot(this.page, `${tabName} tab clicked`);
    });
  }

  async sendAgentMessage(message) {
    await test.step(`Fill AI agent input with "${message}"`, async () => {
      await this.agentInput.fill(message);
      await attachStepScreenshot(this.page, 'Agent input filled');
    });
    await test.step('Click agent send button', async () => {
      await this.agentSendBtn.click();
      await attachStepScreenshot(this.page, 'Agent message sent');
    });
  }

  async logout() {
    await test.step('Click Log Out button', async () => {
      await this.logoutButton.click();
      await attachStepScreenshot(this.page, 'Logout clicked');
    });
  }
}

export default AdminDashboardPage;
