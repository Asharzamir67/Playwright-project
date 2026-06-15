# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workerDashboard.spec.js >> Worker Dashboard Suite >> [WRK-006] Verify manual process — submit modal with real sealant images
- Location: tests\workerDashboard.spec.js:135:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#results-actions')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('#results-actions')
    9 × locator resolved to <div id="results-actions" class="results-actions-header results-actions">…</div>
      - unexpected value "hidden"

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
  - text: "Feed 1 GOOD Loading... Feed 2 GOOD Loading... Feed 3 NG Loading... Feed 4 GOOD Loading... Logged in as 111 Good: 3 NG: 1"
```

# Test source

```ts
  57  |     await test.step('Verify input shows the entered batch ID', async () => {
  58  |       await expect(dashboard.batchInput).toHaveValue(testBatchId);
  59  |       await attachStepScreenshot(page, 'WRK-002 - batch ID confirmed');
  60  |     });
  61  |   });
  62  | 
  63  |   test('[WRK-003] Verify barcode under 10 chars does not trigger auto-start countdown', async ({ page }) => {
  64  |     const dashboard = new WorkerDashboardPage(page);
  65  |     await dashboard.open();
  66  | 
  67  |     const urlBefore = page.url();
  68  | 
  69  |     await dashboard.fillBatchInput('SHORT');
  70  |     await test.step('Verify no countdown appears and URL stays the same for a short barcode', async () => {
  71  |       await page.waitForTimeout(500);
  72  |       await expect(dashboard.countdown).not.toBeVisible();
  73  |       expect(page.url()).toBe(urlBefore);
  74  |       await attachStepScreenshot(page, 'WRK-003 - no countdown (5 chars), same page');
  75  |     });
  76  | 
  77  |     await dashboard.fillBatchInput('1234567890');
  78  |     await test.step('Verify no countdown at exactly 10 chars', async () => {
  79  |       await page.waitForTimeout(500);
  80  |       await expect(dashboard.countdown).not.toBeVisible();
  81  |       expect(page.url()).toBe(urlBefore);
  82  |       await attachStepScreenshot(page, 'WRK-003 - no countdown (10 chars), same page');
  83  |     });
  84  |   });
  85  | 
  86  |   test('[WRK-004] Verify barcode over 10 chars shows countdown then results actions', async ({ page }) => {
  87  |     // Countdown (~10s) + auto-capture + processing can exceed the default 30s test timeout
  88  |     test.setTimeout(60000);
  89  | 
  90  |     const dashboard = new WorkerDashboardPage(page);
  91  |     await dashboard.open();
  92  | 
  93  |     await test.step('Mock /images/process for the auto-trigger', async () => {
  94  |       await routeImageProcessing(page, 'good', false);
  95  |     });
  96  |     page.on('dialog', dialog => dialog.accept());
  97  | 
  98  |     await dashboard.fillBatchInput('BATCH-LONG-12345');
  99  | 
  100 |     await test.step('Verify #worker-countdown is visible', async () => {
  101 |       await expect(dashboard.countdown).toBeVisible({ timeout: 3000 });
  102 |       await attachStepScreenshot(page, 'WRK-004 - countdown visible');
  103 |     });
  104 | 
  105 |     await test.step('Verify batch input border changes (not default blue)', async () => {
  106 |       const borderColor = await dashboard.batchInput.evaluate(el => getComputedStyle(el).borderColor);
  107 |       // Default blue is rgb(33, 150, 243); the countdown border is orange (#FF9800)
  108 |       expect(borderColor).not.toContain('33, 150, 243');
  109 |       await attachStepScreenshot(page, 'WRK-004 - border colour changed');
  110 |     });
  111 | 
  112 |     await test.step('Verify #results-actions becomes visible after auto-processing completes', async () => {
  113 |       await expect(dashboard.resultsActions).toBeVisible({ timeout: 45000 });
  114 |       await attachStepScreenshot(page, 'WRK-004 - results actions visible');
  115 |     });
  116 |   });
  117 | 
  118 |   test('[WRK-005] Verify process modal opens and closes correctly', async ({ page }) => {
  119 |     const dashboard = new WorkerDashboardPage(page);
  120 |     await dashboard.open();
  121 | 
  122 |     await dashboard.clickProcess();
  123 |     await test.step('Verify process modal is visible', async () => {
  124 |       await expect(dashboard.processModal).toBeVisible();
  125 |       await attachStepScreenshot(page, 'WRK-005 - modal visible');
  126 |     });
  127 | 
  128 |     await dashboard.cancelProcessModal();
  129 |     await test.step('Verify process modal is closed', async () => {
  130 |       await expect(dashboard.processModal).not.toBeVisible();
  131 |       await attachStepScreenshot(page, 'WRK-005 - modal closed');
  132 |     });
  133 |   });
  134 | 
  135 |   test('[WRK-006] Verify manual process — submit modal with real sealant images', async ({ page }) => {
  136 |     const dashboard = new WorkerDashboardPage(page);
  137 |     await dashboard.open();
  138 | 
  139 |     const imagePaths = [
  140 |       resolve('testdata/images/cam1.jpg'),
  141 |       resolve('testdata/images/cam2.jpg'),
  142 |       resolve('testdata/images/cam3.jpg'),
  143 |       resolve('testdata/images/cam4.jpg'),
  144 |     ];
  145 | 
  146 |     await test.step('Mock /images/process and submit with real sealant images', async () => {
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
> 157 |       await expect(dashboard.resultsActions).toBeVisible();
      |                                              ^ Error: expect(locator).toBeVisible() failed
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
  247 |       await expect(dashboard.captureTitle).toHaveText('Captured', { timeout: 10000 });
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
```