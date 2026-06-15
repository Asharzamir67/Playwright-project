import { test } from '../fixtures/testSetup.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import BasePage from './BasePage.js';

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput  = page.locator('#username');
    this.passwordInput  = page.locator('#password');
    this.submitButton   = page.locator('#login-btn');
    this.errorAlert     = page.locator('#login-error');
    this.roleBadgeValue = page.locator('.role-value');
    this.roleLabel      = page.locator('.role-label');
    this.loginSubtitle  = page.locator('.login-subtitle');
    this.registerLink   = page.locator('#login-register-link');
    this.welcomeLink    = page.locator('#login-welcome-link');
  }

  async open(role = 'worker') {
    await test.step(`Open login page as ${role}`, async () => {
      await this.navigate(`${this.baseURL}/login?role=${role}`);
      await attachStepScreenshot(this.page, `Login page opened (${role})`);
    });
  }

  async login(username, password) {
    await test.step(`Enter username "${username}"`, async () => {
      await this.usernameInput.fill(username);
      await attachStepScreenshot(this.page, '02 - After username');
    });
    await test.step('Enter password', async () => {
      await this.passwordInput.fill(password);
      await attachStepScreenshot(this.page, '03 - After password');
    });
    await test.step('Click Login button', async () => {
      await this.submitButton.click();
      await attachStepScreenshot(this.page, '04 - After login click');
    });
  }

  async clickRegister() {
    await test.step('Click register link', async () => {
      await this.registerLink.click();
      await attachStepScreenshot(this.page, 'Register link clicked');
    });
  }

  async clickBackToWelcome() {
    await test.step('Click back to welcome link', async () => {
      await this.welcomeLink.click();
      await attachStepScreenshot(this.page, 'Back to welcome clicked');
    });
  }
}

export default LoginPage;
