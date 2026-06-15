# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workerDashboard.spec.js >> Worker Dashboard Suite >> [WRK-011] Verify capture and process flow shows results actions
- Location: tests\workerDashboard.spec.js:234:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#worker-capture-title')
Expected: "Captured"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('#worker-capture-title')

```

```yaml
- banner:
  - img "Logo"
  - heading "Team Member Panel" [level=1]
  - button "✕"
- main:
  - text: "Batch:"
  - textbox "Scan barcode..."
  - button "Process"
  - button "Capture"
  - text: "Feed 1 NG Loading... Feed 2 GOOD Loading... Feed 3 NG Loading... Feed 4 GOOD Loading... Logged in as 111 Good: 2 NG: 2"
- dialog:
  - heading "Captured" [level=3]
  - paragraph: 4 images.
  - button "Cancel"
  - button "Process"
```

# Test source

```ts
  147 |       page.on('dialog', dialog => dialog.accept());
  148 |       await dashboard.submitProcessWithMockResult('good', true, imagePaths);
  149 |     });
  150 | 
  151 |     await test.step('Verify navigation to processing results page', async () => {
  152 |       await expect(page).toHaveURL(/\/processing-results/);
  153 |       await attachStepScreenshot(page, 'WRK-006 - on processing results page');
  154 |     });
  155 | 
  156 |     await test.step('Verify #results-actions panel is visible', async () => {
  157 |       await expect(dashboard.resultsActions).toBeVisible();
  158 |       await attachStepScreenshot(page, 'WRK-006 - results actions visible');
  159 |     });
  160 |   });
  161 | 
  162 |   test('[WRK-007] Verify camera feeds and status indicators are visible', async ({ page }) => {
  163 |     const dashboard = new WorkerDashboardPage(page);
  164 |     await dashboard.open();
  165 | 
  166 |     await test.step('Verify 4 camera cells are rendered', async () => {
  167 |       await expect(dashboard.cameraCell).toHaveCount(4);
  168 |       await attachStepScreenshot(page, 'WRK-007 - 4 camera cells confirmed');
  169 |     });
  170 | 
  171 |     await test.step('Verify summary section (Good/NG counts) is visible', async () => {
  172 |       await expect(dashboard.summarySection).toBeVisible();
  173 |       await attachStepScreenshot(page, 'WRK-007 - summary section visible');
  174 |     });
  175 |   });
  176 | 
  177 |   test('[WRK-008] Verify logout modal cancels and keeps user on dashboard', async ({ page }) => {
  178 |     const dashboard = new WorkerDashboardPage(page);
  179 |     await dashboard.open();
  180 | 
  181 |     await dashboard.clickLogout();
  182 |     await test.step('Verify exit confirm modal and "worker-logout-title" are visible', async () => {
  183 |       await expect(dashboard.logoutModal).toBeVisible();
  184 |       await expect(dashboard.logoutTitle).toBeVisible();
  185 |       await attachStepScreenshot(page, 'WRK-008 - exit modal visible');
  186 |     });
  187 | 
  188 |     await dashboard.cancelLogout();
  189 |     await test.step('Verify modal closed and still on dashboard', async () => {
  190 |       await expect(dashboard.logoutModal).not.toBeVisible();
  191 |       await expect(page).toHaveURL(/\/worker-dashboard/);
  192 |       await attachStepScreenshot(page, 'WRK-008 - still on dashboard');
  193 |     });
  194 |   });
  195 | 
  196 |   test('[WRK-009] Verify process submission with no files keeps user on dashboard', async ({ page }) => {
  197 |     const dashboard = new WorkerDashboardPage(page);
  198 |     await dashboard.open();
  199 | 
  200 |     await dashboard.clickProcess();
  201 |     await expect(dashboard.processModal).toBeVisible();
  202 | 
  203 |     page.on('dialog', dialog => dialog.accept());
  204 |     await dashboard.submitProcessModal();
  205 | 
  206 |     await test.step('Verify still on worker dashboard (no navigation)', async () => {
  207 |       await page.waitForTimeout(500);
  208 |       await expect(page).toHaveURL(/\/worker-dashboard/);
  209 |       await attachStepScreenshot(page, 'WRK-009 - still on dashboard');
  210 |     });
  211 |   });
  212 | 
  213 |   test('[WRK-010] Verify logout confirmation redirects user to home page', async ({ page }) => {
  214 |     await page.addInitScript(() => {
  215 |       document.documentElement.requestFullscreen = () => Promise.resolve();
  216 |     });
  217 | 
  218 |     const dashboard = new WorkerDashboardPage(page);
  219 |     await dashboard.open();
  220 | 
  221 |     await dashboard.clickLogout();
  222 |     await expect(dashboard.logoutModal).toBeVisible();
  223 |     await expect(dashboard.logoutTitle).toBeVisible();
  224 |     await dashboard.confirmLogout();
  225 | 
  226 |     await test.step('Verify redirect to home page with correct welcome title', async () => {
  227 |       await page.waitForURL(/\/$/, { timeout: 8000 });
  228 |       await expect(page).toHaveURL(/\/$/);
  229 |       await expect(page.locator('.welcome-title')).toHaveText('Welcome to Sealant Detection System');
  230 |       await attachStepScreenshot(page, 'WRK-010 - redirected to home');
  231 |     });
  232 |   });
  233 | 
  234 |   test('[WRK-011] Verify capture and process flow shows results actions', async ({ page }) => {
  235 |     test.setTimeout(60000);
  236 | 
  237 |     const dashboard = new WorkerDashboardPage(page);
  238 |     await dashboard.open();
  239 | 
  240 |     await test.step('Mock /images/process for the capture -> process flow', async () => {
  241 |       await routeImageProcessing(page, 'good', false);
  242 |     });
  243 |     page.on('dialog', dialog => dialog.accept());
  244 | 
  245 |     await dashboard.clickCapture();
  246 |     await test.step('Verify "Captured" title appears', async () => {
> 247 |       await expect(dashboard.captureTitle).toHaveText('Captured', { timeout: 10000 });
      |                                            ^ Error: expect(locator).toHaveText(expected) failed
  248 |       await attachStepScreenshot(page, 'WRK-011 - captured title visible');
  249 |     });
  250 | 
  251 |     await dashboard.clickCaptureProcess();
  252 |     await test.step('Verify "Process Images" title appears', async () => {
  253 |       await expect(dashboard.processTitle).toHaveText('Process Images');
  254 |       await attachStepScreenshot(page, 'WRK-011 - process images title visible');
  255 |     });
  256 | 
  257 |     await dashboard.fillProcessModel('toyota-corolla-v1');
  258 | 
  259 |     await test.step('Submit and verify #results-actions becomes visible', async () => {
  260 |       await Promise.all([
  261 |         expect(dashboard.resultsActions).toBeVisible({ timeout: 15000 }),
  262 |         dashboard.submitButton.click(),
  263 |       ]);
  264 |       await attachStepScreenshot(page, 'WRK-011 - results actions visible');
  265 |     });
  266 |   });
  267 | });
  268 | 
```