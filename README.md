# Sealant Detection System – Playwright Test Suite

Full E2E automation for the Sealant Detection app (React/Electron + FastAPI).

## Project Structure

```
sealant-playwright/
├── pages/                  # Page Object Model classes
│   ├── BasePage.js         # Shared navigate/fill/click + session helpers
│   ├── LoginPage.js        # Login page locators & actions
│   ├── RegisterPage.js     # Register page locators & actions
│   ├── WelcomePage.js      # Welcome page locators & actions
│   ├── WorkerDashboardPage.js
│   └── ProcessingResultsPage.js
├── tests/                  # Test specs (one file per suite)
│   ├── login.spec.js
│   ├── navigation.spec.js
│   ├── processingResults.spec.js
│   ├── register.spec.js
│   ├── welcome.spec.js
│   └── workerDashboard.spec.js
├── testdata/               # JSON test data files
│   ├── login-data.json
│   ├── navigation-data.json
│   └── register-data.json
├── fixtures/
│   └── testSetup.js        # Custom test fixture + before/after hooks
├── utilities/
│   ├── screenshot.js
│   └── waitUtils.js
└── playwright.config.js
```

## Prerequisites

- Node.js v16+
- Frontend running at http://localhost:3000 (`npm run dev` inside `frontend/`)
- Backend running at http://localhost:8000 (optional — some tests skip without it)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npx playwright install chromium

# 3. Make sure the frontend is running in a separate terminal:
#    cd ../frontend && npm run dev

# 4. Run all tests
npm test

# 5. View the HTML report
npm run test:report
```

## Run Individual Suites

```bash
npm run test:login        # Login Page Suite
npm run test:navigation   # Navigation Flow Suite
npm run test:processing   # Processing Results Suite
npm run test:register     # Register Page Suite
npm run test:welcome      # Welcome Page Suite
npm run test:worker       # Worker Dashboard Suite
```

## Run in Headed Mode (see the browser)

```bash
npm run test:headed

# Or interactive UI mode:
npm run test:ui
```

## Notes on Backend-Required Tests

Tests marked `requiresBackend: true` in the JSON data (LOG-008, LOG-009, LOG-010, LOG-012, REG-008, REG-010) need the FastAPI backend and a seeded PostgreSQL database.

Credentials assumed:
- Username: `111`  Password: `111`  (worker)

For CI without backend, these tests will fail with a login error – that is expected.
To skip them on CI, set `SKIP_BACKEND_TESTS=1` and update the test runner accordingly.

## Session Injection

`BasePage.injectSession(role, username)` builds a fake JWT with a far-future `exp`
and writes it to `localStorage` – bypassing the real login flow for dashboard tests.
This is the standard approach for testing protected routes without a live backend.
