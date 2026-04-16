# Enrollment Test Plan

## 1) Objective
Validate the end-to-end USG enrollment flow after login, including multi-step form navigation (`Next`), final submission (`Submit Enrollment`), and success banner visibility.

## 2) Scope
In scope:
- Authentication with valid test user
- Navigation to enrollment form from dashboard
- Multi-step form progression
- Enrollment submission
- Success confirmation banner/assertion

Out of scope:
- Negative form validation for every field
- Cross-browser matrix beyond the currently used project unless explicitly requested
- API-level enrollment validation

## 3) Preconditions
- `.env` contains valid credentials:
  - `USER_EMAIL`
  - `USER_PASSWORD`
- Playwright dependencies are installed
- Test user is allowed to access enrollment flow

## 4) Test Data
- User: valid active VendHub user from `.env`
- Enrollment fields: use defaults already handled by current UI flow (or prefilled values when available)

## 5) Core Test Scenarios

### Scenario A: Happy path enrollment completion
Steps:
1. Go to sign-in page
2. Log in with valid credentials
3. Open enrollment flow (`Complete Enrollment`)
4. Click `Next` across all required form pages until `Submit Enrollment` appears
5. Click `Submit Enrollment`
6. Verify enrollment success banner is visible

Expected:
- User reaches enrollment form route
- `Submit Enrollment` becomes available
- Banner (or alert) confirming submission appears

### Scenario B: Loading/redirect resilience
Steps:
1. Log in
2. Wait through any interim loading states (`Redirecting you now...`, `Preparing your workspace...`)
3. Continue with Scenario A

Expected:
- Test does not fail due to transient loading text
- Enrollment flow continues once app is ready

### Scenario C: Multi-step visibility (headed run)
Steps:
1. Run headed mode
2. Add waits between steps
3. Observe each form before and after `Next`

Expected:
- Each form step is visually observable
- Test remains stable with explicit waits

## 6) Assertions Checklist
- Login completed (URL is no longer callback-only state)
- Enrollment form navigation succeeded (`/usg/enrollment/form` reached)
- `Submit Enrollment` button becomes visible
- Success banner/alert is visible after submission

## 7) Execution Commands

```bash
# headless
npx playwright test tests/Enrollment.spec.js --project=chromium --reporter=line

# headed (for visual validation)
npx playwright test tests/Enrollment.spec.js --project=chromium --headed --reporter=line
```

## 8) Pass/Fail Criteria
Pass:
- All assertions in `tests/Enrollment.spec.js` pass
- No unhandled timeout or locator failure during happy path

Fail:
- Any missing enrollment action (`Next`/`Submit Enrollment`)
- Banner not visible after submit
- Test timeout or redirect/loading deadlock

## 9) Risks and Mitigations
- Dynamic UI timing can hide buttons briefly
  - Mitigation: explicit readiness waits + visible element checks
- Enrollment step count may vary
  - Mitigation: click `Next` until `Submit Enrollment` appears (bounded max steps)

## 10) Suggested Future Additions
- Add negative test for required-field validation
- Add screenshot on submit success
- Add retry-safe custom matcher for banner text