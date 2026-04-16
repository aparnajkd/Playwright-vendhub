# Vendhub Manual Test Cases: Login -> Market -> Cart -> Details -> Checkout

## Scope
Validate the user journey on `https://vendhub.vercel.app/`:
1. Sign in
2. Navigate to Market
3. Add one or more products to cart
4. Open product details page
5. Proceed to checkout

## Test Data
- Environment: Production (`https://vendhub.vercel.app/`)
- User email: `aparnatest@yopmail.com`
- Password: `Geekyants@123`

## Preconditions
1. Browser cache is cleared, or start in Incognito/Private mode.
2. Stable internet connection.
3. User account is active and can log in.

## Core Manual Test Cases

### TC-001: Valid Login and Landing Page
- Priority: High
- Steps:
1. Open `https://vendhub.vercel.app/`.
2. Click `Sign in`.
3. Enter valid email and password.
4. Click `Continue`.
- Expected:
1. Login succeeds.
2. User lands on dashboard.
3. No error toast/message shown.

### TC-002: Navigate from Dashboard to Market
- Priority: High
- Steps:
1. From dashboard, click `Market` from menu/navigation.
- Expected:
1. Market page opens.
2. Product listing is visible.
3. URL contains `/market`.

### TC-003: Add Single Product to Cart from Market
- Priority: High
- Steps:
1. On Market page, locate a product card.
2. Click `Add to Cart`.
3. Open cart icon/panel/page.
- Expected:
1. Product appears in cart.
2. Quantity shows `1`.
3. Cart badge/count updates correctly.

### TC-004: Add Multiple Different Products to Cart
- Priority: High
- Steps:
1. Add Product A to cart.
2. Add Product B to cart.
3. Open cart.
- Expected:
1. Both products appear in cart.
2. Line items and subtotals are correct.
3. Total reflects both items.

### TC-005: Add Same Product Multiple Times
- Priority: High
- Steps:
1. Add Product A to cart.
2. Add Product A again from Market or cart quantity `+`.
3. Open cart.
- Expected:
1. Quantity increments correctly.
2. Total price updates accurately.
3. No duplicate-row bug unless UI intentionally uses separate rows.

### TC-006: Open Product Details Page from Market
- Priority: High
- Steps:
1. From Market, click product name/image/card.
- Expected:
1. Product details page opens.
2. Product title, price, and key details are visible.
3. URL pattern reflects product details route.

### TC-007: Add to Cart from Product Details Page
- Priority: High
- Steps:
1. On product details page, click `Add to Cart`.
2. Open cart.
- Expected:
1. Selected product is present in cart.
2. Quantity and price are correct.

### TC-008: Proceed to Checkout from Cart
- Priority: High
- Steps:
1. Add at least one product to cart.
2. Open cart.
3. Click `Checkout`.
- Expected:
1. User is navigated to checkout page.
2. Added items are listed in order summary.
3. Total amount is correct.

### TC-009: Checkout with Multiple Items
- Priority: High
- Steps:
1. Add 2 or more different products.
2. Click `Checkout`.
- Expected:
1. All items appear on checkout.
2. Price breakdown (subtotal/fees/tax/total) is consistent.

## Validation and Negative Cases

### TC-010: Login with Invalid Password
- Priority: Medium
- Steps:
1. Open sign-in page.
2. Use valid email + invalid password.
3. Click `Continue`.
- Expected:
1. Login fails.
2. Error message appears.
3. User remains on sign-in page.

### TC-011: Required Field Validation on Login
- Priority: Medium
- Steps:
1. Open sign-in page.
2. Leave email and/or password empty.
3. Click `Continue`.
- Expected:
1. Required-field validation shown.
2. Request is not submitted.

### TC-012: Checkout Button Behavior with Empty Cart
- Priority: High
- Steps:
1. Ensure cart is empty.
2. Open cart.
3. Try to click `Checkout`.
- Expected:
1. Checkout is disabled or blocked.
2. Empty-cart message is displayed.

### TC-013: Remove Item from Cart Before Checkout
- Priority: Medium
- Steps:
1. Add an item to cart.
2. Open cart.
3. Remove item.
- Expected:
1. Item disappears from cart.
2. Total recalculates.
3. Empty state appears if last item removed.

## Edge Cases

### TC-014: Rapid Double Click on Add to Cart
- Priority: Medium
- Steps:
1. Rapidly click `Add to Cart` on same product multiple times.
- Expected:
1. Quantity updates deterministically (no random behavior).
2. No UI crash, no duplicate toast spam beyond expected behavior.

### TC-015: Add to Cart Near Network Delay
- Priority: Medium
- Steps:
1. Simulate slow network via browser devtools.
2. Add product to cart.
- Expected:
1. Loading indicator/skeleton appears (if designed).
2. Cart eventually updates correctly.
3. No stale or duplicated item insertion.

### TC-016: Session Expiry During Checkout Attempt
- Priority: Medium
- Steps:
1. Log in and add products.
2. Let session expire or clear auth token.
3. Click `Checkout`.
- Expected:
1. User is redirected to sign-in or asked to re-authenticate.
2. No broken/blank checkout page.

### TC-017: Browser Refresh Persistence
- Priority: Medium
- Steps:
1. Add products to cart.
2. Refresh browser.
- Expected:
1. Cart state persists according to product requirement.
2. If non-persistent by design, clear message/behavior is consistent.

### TC-018: Back Navigation from Checkout to Cart
- Priority: Low
- Steps:
1. Go to checkout with items.
2. Use browser back button.
- Expected:
1. Returns to cart/market without UI corruption.
2. Item state remains consistent.

## Cross-Browser and Device Checks
Run TC-001 to TC-009 on:
1. Chrome (desktop)
2. Firefox (desktop)
3. Safari (desktop)
4. Mobile viewport (at least one Android and one iOS profile)

## Pass/Fail Template
- Build/Version:
- Date/Time:
- Tester:
- Test Case ID:
- Status: Pass/Fail/Blocked
- Evidence: screenshot/video link
- Notes:

