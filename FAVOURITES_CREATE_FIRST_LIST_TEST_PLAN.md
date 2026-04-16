# Favourites Create-First-List Test Plan

## 1) Objective
Validate that an authenticated user can create the first favorites list from the empty-state screen on My Favorites.

## 2) Scope
In scope:
- Login with valid credentials
- Navigate to Favorites page
- Verify empty-state UI before creation
- Click `Create new list`
- Enter list name and save
- Verify list creation success in UI
- Rename an existing list
- Remove an existing list

Out of scope:
- Creating multiple lists
- Search/sort/list-view/grid-view flows
- Product add/remove favorites flows
- Cross-browser matrix (unless requested)

## 3) Preconditions
- `.env` contains:
  - `USER_EMAIL`
  - `USER_PASSWORD`
- Playwright is installed and configured
- User can access:
  - `https://vendhub.vercel.app/dashboard`
  - `https://vendhub.vercel.app/market/favorites`
- Account is in empty-state condition for Favorites before test starts

## 4) Test Data
- Auth user from `.env`
- List name: `AAA`
- Renamed list name: `AAA_Renamed`

## 5) Scenario
### TC_FL_01: Create First List from Empty State
Steps:
1. Open sign-in page
2. Login with valid credentials
3. Wait for callback/dashboard redirect
4. Navigate to dashboard
5. Open Favorites page
6. Verify empty-state message and create-list CTA
7. Click `Create new list`
8. Enter list name `AAA`
9. Click `Save`
10. Verify list is visible and empty-state message is gone

Expected:
- User reaches `/market/favorites`
- Empty-state message is displayed before creation
- `Create new list` is visible and enabled
- Input accepts `AAA`
- `Save` is enabled and action succeeds
- `AAA` appears in Favorites after save
- Empty-state text is no longer visible

### TC_FL_02: Rename Existing List
Steps:
1. Ensure list `AAA` exists in Favorites
2. Open list options/menu for `AAA`
3. Click `Rename`
4. Enter new name `AAA_Renamed`
5. Click `Save`
6. Verify updated name is visible in list view

Expected:
- Rename action completes successfully
- Success feedback is shown (toast/message)
- `AAA` is replaced with `AAA_Renamed` in Favorites

### TC_FL_03: Remove Existing List
Steps:
1. Ensure list `AAA_Renamed` exists in Favorites
2. Open list options/menu for `AAA_Renamed`
3. Click `Remove` / `Delete`
4. Confirm removal in confirmation popup
5. Verify list no longer appears in Favorites

Expected:
- Remove confirmation popup appears
- Remove action completes successfully
- `AAA_Renamed` is no longer visible in Favorites

## 6) Assertions Checklist
- Dashboard URL is reached after login
- Favorites URL is reached
- My Lists/Favorites heading is visible
- Empty-state text is visible and content matches expected copy
- `Create new list` button is visible and enabled
- List-name input is visible and contains `AAA`
- Save button is enabled before click
- Created list text (`AAA`) is visible after save
- Empty-state text count becomes `0` after save
- Rename action updates list name from `AAA` to `AAA_Renamed`
- Remove action shows confirmation and deletes `AAA_Renamed`
- Removed list is not present after deletion

## 7) Automation Mapping
- Spec file: `tests/favourites-create-first-list.spec.js`
- Test name: `Create first list from Favorites empty state`
- Spec file: `tests/favourites-rename-list.spec.js`
- Test name: `Rename list AAA to AAA_Renamed`
- Spec file: `tests/favourites-remove-list.spec.js`
- Test name: `Remove list AAA_Renamed`

## 8) Execution Commands
```bash
# Headed Chromium
npx playwright test tests/favourites-create-first-list.spec.js --project=chromium --headed --reporter=line

# Headless Chromium
npx playwright test tests/favourites-create-first-list.spec.js --project=chromium --reporter=line

# Rename list
npx playwright test tests/favourites-rename-list.spec.js --project=chromium --headed --reporter=line

# Remove list
npx playwright test tests/favourites-remove-list.spec.js --project=chromium --headed --reporter=line
```

## 9) Pass / Fail Criteria
Pass:
- All listed assertions pass
- No timeout or locator failures

Fail:
- Login redirect does not complete
- Favorites page not reachable
- Create list modal/input/save interaction fails
- `AAA` is not visible after save
- Empty-state remains visible after create action

## 10) Risks and Mitigations
- Redirect timing instability after login
  - Mitigation: explicit wait for callback/dashboard URL
- UI rendering delay on Favorites page
  - Mitigation: visibility checks with explicit timeout
- Data contamination (list `AAA` already exists)
  - Mitigation: run on clean account or clean test data before execution

## 11) Future Enhancements
- Use unique list names via timestamp for repeatable runs
- Add screenshot on failure for empty-state and post-create states
- Enable Playwright trace for CI failure analysis
- Add separate automated specs for rename and remove list flows
