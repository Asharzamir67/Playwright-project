# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: register.spec.js >> Register Page Suite >> [REG-010] Verify error message appears for failed registration
- Location: tests\register.spec.js:16:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#login-error')
Expected: visible
Timeout: 8000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 8000ms
  - waiting for locator('#login-error')

```

```yaml
- heading "Create Team Member Account" [level=1]
- paragraph: Register as Team Member
- text: 👷 Registering as Team Member Username
- textbox "Username": a
- text: Password
- textbox "Password": b
- button "Register"
- alert: User already exists
- text: Already have an account?
- link "Login":
  - /url: /login?role=worker
- link "← Back to Welcome":
  - /url: /
```

# Test source

```ts
  1   | import { test, expect } from '../fixtures/testSetup.js';
  2   | import { attachStepScreenshot } from '../utilities/screenshot.js';
  3   | import { loginAsWorker, loginAsAdmin } from '../utilities/authFlows.js';
  4   | import RegisterPage from '../pages/RegisterPage.js';
  5   | import LoginPage from '../pages/LoginPage.js';
  6   | import WorkerDashboardPage from '../pages/WorkerDashboardPage.js';
  7   | import { createRequire } from 'module';
  8   | const require = createRequire(import.meta.url);
  9   | const registerData = require('../testdata/register-data.json');
  10  | const credentials = require('../testdata/credentials.json');
  11  | 
  12  | test.describe('Register Page Suite', () => {
  13  | 
  14  |   registerData.testCases.forEach((tc) => {
  15  | 
  16  |     test(`[${tc.id}] ${tc.description}`, async ({ page }) => {
  17  | 
  18  |       const registerPage = new RegisterPage(page);
  19  | 
  20  |       if (tc.loginFirst) {
  21  |         await test.step(`Log in as ${tc.loginFirst.role} first (real login)`, async () => {
  22  |           if (tc.loginFirst.role === 'admin') {
  23  |             await loginAsAdmin(page, credentials.admin.username, credentials.admin.password);
  24  |           } else {
  25  |             await loginAsWorker(page, credentials.worker.username, credentials.worker.password);
  26  |           }
  27  |         });
  28  |       }
  29  | 
  30  |       await registerPage.open(tc.role);
  31  | 
  32  |       if (tc.expectedElements) {
  33  |         await test.step('Verify required elements are visible', async () => {
  34  |           for (const selector of tc.expectedElements) {
  35  |             await expect(page.locator(selector)).toBeVisible();
  36  |           }
  37  |           await attachStepScreenshot(page, `${tc.id} - required elements confirmed`);
  38  |         });
  39  |       }
  40  | 
  41  |       if (tc.expectedBadgeText) {
  42  |         await test.step(`Verify role badge shows "${tc.expectedBadgeText}"`, async () => {
  43  |           await expect(registerPage.roleBadgeValue).toContainText(tc.expectedBadgeText);
  44  |           await attachStepScreenshot(page, `${tc.id} - role badge confirmed`);
  45  |         });
  46  | 
  47  |         await test.step('Verify role label shows "Registering as"', async () => {
  48  |           await expect(registerPage.roleLabel).toHaveText('Registering as');
  49  |           await attachStepScreenshot(page, `${tc.id} - role label confirmed`);
  50  |         });
  51  |       }
  52  | 
  53  |       if (tc.action === 'direct-access-while-logged-in') {
  54  |         await test.step('Navigate to dashboard with active session', async () => {
  55  |           await registerPage.navigate(`${registerPage.baseURL}/worker-dashboard`);
  56  |           await expect(page).toHaveURL(/\/worker-dashboard/);
  57  |           await attachStepScreenshot(page, `${tc.id} - dashboard accessible with session`);
  58  |         });
  59  |         return;
  60  |       }
  61  | 
  62  |       if (tc.action === 'login-link') {
  63  |         await registerPage.clickLogin();
  64  |         await test.step('Verify URL matches login page pattern', async () => {
  65  |           await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern));
  66  |           await attachStepScreenshot(page, `${tc.id} - on login page`);
  67  |         });
  68  |         return;
  69  |       }
  70  | 
  71  |       if (tc.action === 'welcome-link') {
  72  |         await registerPage.clickBackToWelcome();
  73  |         await test.step('Verify redirect to home page', async () => {
  74  |           await expect(page).toHaveURL(/\/$/);
  75  |           await attachStepScreenshot(page, `${tc.id} - on home page`);
  76  |         });
  77  |         return;
  78  |       }
  79  | 
  80  |       if (tc.auth) {
  81  |         let username = tc.username;
  82  |         if (tc.id === 'REG-008') username = `testuser_${Date.now()}`;
  83  |         await registerPage.register(username, tc.password);
  84  |       }
  85  | 
  86  |       if (tc.shouldStayOnRegister) {
  87  |         await test.step('Verify user stays on register page', async () => {
  88  |           await expect(page).toHaveURL(/\/register/);
  89  |           await attachStepScreenshot(page, `${tc.id} - still on register page`);
  90  |         });
  91  |         return;
  92  |       }
  93  | 
  94  |       if (tc.expectError) {
  95  |         await test.step('Verify error message is displayed', async () => {
> 96  |           await expect(registerPage.errorAlert).toBeVisible({ timeout: 8000 });
      |                                                 ^ Error: expect(locator).toBeVisible() failed
  97  |           await attachStepScreenshot(page, `${tc.id} - error message visible`);
  98  |         });
  99  |         return;
  100 |       }
  101 | 
  102 |       if (tc.expectedUrlPattern) {
  103 |         await test.step(`Verify redirect to ${tc.expectedUrlPattern}`, async () => {
  104 |           await page.waitForURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')), { timeout: 10000 });
  105 |           await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern.replace('/', '\\/')));
  106 |           await attachStepScreenshot(page, `${tc.id} - redirect confirmed`);
  107 |         });
  108 | 
  109 |         if (tc.expectedUrlPattern === '/login') {
  110 |           await test.step('Verify login subtitle shows "Please login to continue"', async () => {
  111 |             const loginPage = new LoginPage(page);
  112 |             await expect(loginPage.loginSubtitle).toHaveText('Please login to continue');
  113 |             await attachStepScreenshot(page, `${tc.id} - login subtitle confirmed`);
  114 |           });
  115 |         }
  116 |       }
  117 |     });
  118 |   });
  119 | 
  120 |   // ── Combined real flow: register -> login -> dashboard shows username ───
  121 |   test('[REG-011] Verify full register -> login -> dashboard flow shows correct username', async ({ page }) => {
  122 |     const registerPage = new RegisterPage(page);
  123 |     const loginPage    = new LoginPage(page);
  124 |     const dashboard    = new WorkerDashboardPage(page);
  125 | 
  126 |     const username = `testuser_${Date.now()}`;
  127 |     const password = 'TestPass@123';
  128 | 
  129 |     await registerPage.open('worker');
  130 |     await registerPage.register(username, password);
  131 | 
  132 |     await test.step('Verify redirected to login with "Please login to continue"', async () => {
  133 |       await page.waitForURL(/\/login/, { timeout: 10000 });
  134 |       await expect(loginPage.loginSubtitle).toHaveText('Please login to continue');
  135 |       await attachStepScreenshot(page, 'REG-011 - on login page after registration');
  136 |     });
  137 | 
  138 |     await loginPage.login(username, password);
  139 | 
  140 |     await test.step('Verify worker dashboard shows "Logged in as {username}"', async () => {
  141 |       await page.waitForURL(/\/worker-dashboard/, { timeout: 10000 });
  142 |       await expect(dashboard.userInfo).toHaveText(`Logged in as ${username}`);
  143 |       await attachStepScreenshot(page, 'REG-011 - user info confirmed on dashboard');
  144 |     });
  145 |   });
  146 | });
  147 | 
```