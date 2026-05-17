# empeo Registration – Playwright Automation (Exam 1.0)

Automation tests for the **empeo** registration page at [https://portal.uat.gofive.co.th/Register/empeo](https://portal.uat.gofive.co.th/Register/empeo).

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
npx playwright install chromium
```

## Run tests

```bash
# All tests (default: Chromium)
npm test

# Headed mode (useful for demo recording)
npm run test:headed

# Interactive UI mode
npm run test:ui

# Live UAT smoke only (real API; may show error if exam phone is already registered)
npx playwright test --grep @live

# HTML report
npm run report
```

## Project structure

```
tests/
  helpers/          # Test data & API mocks
  pages/            # Page Object (EmpeoRegistrationPage)
  registration/     # Spec files by area
docs/
  TEST_CASES.md     # Gherkin-style test design
videos/             # Collected .webm per test (after npm test)
```

## Exam test data

| Item | Value |
| --- | --- |
| Phone | `0967690708` (UI: `967690708` with +66) |
| OTP | `123456` |
| Promo | `FREE15DAY` |

## OTP / live API note

UAT registration calls `POST https://portal-uat-api.gofive.co.th/api/v2/register`. When the exam phone is already registered, the API may fail and the UI shows a generic **Error / Oops** dialog.

OTP scenarios use **network mocking** so registration success and OTP verification are reliable in CI and local runs. This includes **expired OTP** (`verify-otp` HTTP 400) and **reused promo** (`coupon-validation` HTTP 400) edge cases. The `@live` test exercises the real UAT endpoint without mocks.

## Deliverables checklist

- [x] Test case design → `docs/TEST_CASES.md`
- [x] Automation scripts → `tests/registration/*.spec.ts`
- [x] Run instructions → this README

## Test videos (every case)

`playwright.config.ts` sets `video: 'on'` — every test is recorded. After `npm test`, videos are copied to **`videos/`** (one `.webm` per test, ready to download or zip).

```bash
npm test
# → test-results/.../video.webm (raw)
# → videos/<test-name>.webm (collected)

npm run videos:collect   # re-copy from test-results without re-running tests
npm run report           # HTML report with inline video
```

Headed run (see browser while recording):

```bash
npm run test:headed
npm run videos:collect
```

## Recording a demo video (screen capture)

```bash
npm run test:headed -- tests/registration/registration-flow.spec.ts
```

Use any screen recorder (QuickTime, OBS, etc.) while tests run in headed mode.
