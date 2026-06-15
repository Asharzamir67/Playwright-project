import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import BasePage from './BasePage.js';

class RegisterPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput  = page.locator('#reg-username');
    this.passwordInput  = page.locator('#reg-password');
    this.submitButton   = page.locator('#register-btn');
    this.errorAlert     = page.locator('#login-error');
    this.errorAlert2   = page.locator('#register-error');
    this.roleBadgeValue = page.locator('.role-value');
    this.roleLabel      = page.locator('.role-label');
    this.loginLink      = page.locator('a[href*="/login"]');
    this.welcomeLink    = page.locator('a[href="/"]');
  }

  async open(role = 'worker') {
    await test.step(`Open register page as ${role}`, async () => {
      await this.navigate(`${this.baseURL}/register?role=${role}`);
      await attachStepScreenshot(this.page, `Register page opened (${role})`);
    });
  }

  async register(username, password) {
    await test.step(`Enter username "${username}"`, async () => {
      await this.usernameInput.fill(username);
      await attachStepScreenshot(this.page, '02 - After username');
    });
    await test.step('Enter password', async () => {
      await this.passwordInput.fill(password);
      await attachStepScreenshot(this.page, '03 - After password');
    });
    await test.step('Click Register button', async () => {
      await this.submitButton.click();
      await attachStepScreenshot(this.page, '04 - After register click');
    });
  }

  async clickLogin() {
    await test.step('Click login link', async () => {
      await this.loginLink.click();
      await attachStepScreenshot(this.page, 'Login link clicked');
    });
  }

  async clickBackToWelcome() {
    await test.step('Click back to welcome link', async () => {
      await this.welcomeLink.click();
      await attachStepScreenshot(this.page, 'Back to welcome clicked');
    });
  }
}

export default RegisterPage;
