# Favourites Empty-State Test Plan

## 1) Objective
Validate that an authenticated user can open My Favorites and see the correct empty-state UI when no lists are present.

## 2) Scope
In scope:
- Login with valid credentials
- Navigate to Market and then My Favorites
- Verify Favorites URL
- Verify empty-state message
- Verify Create New List CTA visibility and enabled state
- Verify no existing list links are shown

Out of scope:
- Create list flow validation
- Rename/remove/search list flows
- Product add/remove favorites flows
- Cross-browser matrix (unless requested)

## 3) Preconditions
- `.env` includes:
  - `USER_EMAIL`
  - `USER_PASSWORD`
- Playwright installed and configured
- User account has access to:
  - `https://vendhub.vercel.app/market`
  - `https://vendhub.vercel.app/market/favorites`
- Favorites page is in empty state (no lists)

## 4) Test Data
- Auth user from `.env`
- No list data required

## 5) Scenario
### TC_ES_01: Verify Favorites Empty State
Steps:
1. Open sign-in page
2. Login with valid credentials
3. Wait for callback/dashboard redirect completion
4. Open dashboard
5. Navigate to Market
6. Open Favorites page
7. Assert empty-state UI

Expected:
- URL matches `/market/favorites`
- Text matching `No my lists yet` is visible
- `Create new list` button is visible and enabled
- No list links exist (`a[href*="/market/favorites/"]` count is `0`)

### TC_ES_02: Create First List from Empty State
Steps:
1. Open sign-in page
2. Login with valid credentials
3. Navigate directly to Favorites page
4. Verify empty-state message and `Create new list` CTA
5. Click `Create new list`
6. Enter a unique list name
7. Click `Save`
8. Assert newly created list is visible

Expected:
- List is created successfully from empty state
- New list name is visible in Favorites
- Empty-state text is no longer visible

## 6) Assertions Checklist
- User is authenticated and redirected
- Market page opens successfully
- Favorites page opens successfully
- Empty-state message is visible and matches expected text
- Create-list CTA is visible and enabled
- Existing list count is zero

## 7) Automation Mapping
- Spec file: `tests/favourites-empty-state.spec.js`
- Test name: `Verify Favorites empty state`
- Spec file: `tests/favourites-create-first-list.spec.js`
- Test name: `Create first list from Favorites empty state`

## 8) Execution Commands
```bash
# Headed Chromium
npx playwright test tests/favourites-empty-state.spec.js --project=chromium --headed --reporter=line

# Headless Chromium
npx playwright test tests/favourites-empty-state.spec.js --project=chromium --reporter=line

# Create first list from empty state (headed)
npx playwright test tests/favourites-create-first-list.spec.js --project=chromium --headed --reporter=line
```

## 9) Pass / Fail Criteria
Pass:
- All empty-state assertions pass
- No timeout/locator failures

Fail:
- Login/navigation fails
- Favorites URL is not reached
- Empty-state text/CTA assertions fail
- Existing list links are present

## 10) Risks and Mitigations
- Redirect timing after login
  - Mitigation: wait for callback/dashboard URL before assertions
- Dynamic UI rendering delays
  - Mitigation: visibility checks with explicit timeout
- Non-empty account data
  - Mitigation: use dedicated clean account for empty-state test

## 11) Future Enhancements
- Add screenshot on failure for empty-state section
- Add trace/video retention for CI failures
