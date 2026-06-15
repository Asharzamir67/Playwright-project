# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: adminDashboard.spec.js >> Admin Dashboard Suite >> [ADM-004] Verify admin logged-in username is displayed in header
- Location: tests\adminDashboard.spec.js:67:3

# Error details

```
TimeoutError: page.waitForURL: Timeout 10000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - heading "Sealant Detection System" [level=1] [ref=e6]
    - paragraph [ref=e7]: Please login to continue
  - generic [ref=e8]:
    - generic [ref=e9]:
      - generic [ref=e10]: 👔
      - generic [ref=e11]:
        - generic [ref=e12]: Logging in as
        - generic [ref=e13]: Admin
    - generic [ref=e14]:
      - generic [ref=e15]: Username
      - textbox "Username" [ref=e16]:
        - /placeholder: Enter your username
        - text: admin
    - generic [ref=e17]:
      - generic [ref=e18]: Password
      - textbox "Password" [ref=e19]:
        - /placeholder: Enter your password
        - text: admin123
    - button "Login" [ref=e20] [cursor=pointer]
    - alert [ref=e21]: Invalid credentials
    - generic [ref=e23]:
      - text: Don't have an account?
      - link "Register" [ref=e24] [cursor=pointer]:
        - /url: /register?role=admin
  - link "← Back to Welcome" [ref=e26] [cursor=pointer]:
    - /url: /
```

# Test source

```ts
  1  | import { test } from '../fixtures/testSetup.js';
  2  | import { attachStepScreenshot } from './screenshot.js';
  3  | import WelcomePage from '../pages/WelcomePage.js';
  4  | import LoginPage from '../pages/LoginPage.js';
  5  | 
  6  | /**
  7  |  * Real UI-driven worker login:
  8  |  * Welcome -> click Team Member -> Login page -> enter credentials
  9  |  * -> click Login -> land on /worker-dashboard.
  10 |  */
  11 | export async function loginAsWorker(page, username, password) {
  12 |   const welcomePage = new WelcomePage(page);
  13 |   const loginPage   = new LoginPage(page);
  14 | 
  15 |   await welcomePage.open();
  16 |   await welcomePage.selectWorker();
  17 |   await loginPage.login(username, password);
  18 | 
  19 |   await test.step('Verify redirect to /worker-dashboard', async () => {
  20 |     await page.waitForURL(/\/worker-dashboard/, { timeout: 10000 });
  21 |     await attachStepScreenshot(page, 'Worker dashboard loaded after login');
  22 |   });
  23 | }
  24 | 
  25 | /**
  26 |  * Real UI-driven admin login:
  27 |  * Welcome -> click Admin -> Login page -> enter credentials
  28 |  * -> click Login -> land on /admin-dashboard.
  29 |  */
  30 | export async function loginAsAdmin(page, username, password) {
  31 |   const welcomePage = new WelcomePage(page);
  32 |   const loginPage   = new LoginPage(page);
  33 | 
  34 |   await welcomePage.open();
  35 |   await welcomePage.selectAdmin();
  36 |   await loginPage.login(username, password);
  37 | 
  38 |   await test.step('Verify redirect to /admin-dashboard', async () => {
> 39 |     await page.waitForURL(/\/admin-dashboard/, { timeout: 10000 });
     |                ^ TimeoutError: page.waitForURL: Timeout 10000ms exceeded.
  40 |     await attachStepScreenshot(page, 'Admin dashboard loaded after login');
  41 |   });
  42 | }
  43 | 
```