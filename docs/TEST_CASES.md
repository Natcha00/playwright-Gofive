# empeo Registration – Test Case Design

**Application under test:** https://portal.uat.gofive.co.th/Register/empeo  
**Fixed test data (per exam brief):**

| Field | Value |
| --- | --- |
| Phone | 0967690708 (entered as `967690708` with +66) |
| OTP | 123456 |
| Promo code | FREE15DAY |

---

## 1. Form validation

### TC-VAL-01 – Required fields on empty submit

```gherkin
Feature: Registration form validation
  Scenario: Submit empty registration form
    Given I am on the empeo registration page
    When I click "ทดลองใช้ฟรี" without filling any field
    Then I should see errors for tax/company, business type, users, email, name, phone, and policy
```

| Step | Expected result |
| --- | --- |
| Open page | Registration form visible |
| Click submit | Errors: tax/company, ประเภทธุรกิจ, ผู้ใช้งาน, อีเมล, ชื่อ, นามสกุล, เบอร์มือถือ, นโยบาย |

### TC-VAL-02 – Invalid phone format

```gherkin
  Scenario: Invalid mobile number format
    Given I selected company type "อื่นๆ"
    When I enter phone "123" and leave the field
    Then I should see "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง"
```

### TC-VAL-03 – Duplicate email domain

```gherkin
  Scenario: Blocked email domain
    When I enter email "user@example.com"
    Then I should see "โดเมนนี้มีบัญชีใช้งานแล้ว"
```

### TC-VAL-04 – Company not found (Thai registered company)

```gherkin
  Scenario: Unknown company in DB search
    Given I selected "บริษัทจดทะเบียนในไทย"
    When I search for a non-existent company name
    Then I should see "ไม่พบบริษัทที่คุณค้นหา"
```

---

## 2. Promo code

### TC-PROMO-01 – Invalid promo code

```gherkin
Feature: Promo code validation
  Scenario: Apply invalid coupon
    When I apply promo code "INVALIDCODE"
    Then I should see "คูปองโค้ดไม่ถูกต้อง"
```

### TC-PROMO-02 – Valid exam promo code

```gherkin
  Scenario: Apply FREE15DAY
    When I apply promo code "FREE15DAY"
    Then the coupon field should contain "FREE15DAY"
    And no invalid-coupon error is shown
```

### TC-PROMO-03 – Reused / already-consumed promo code

```gherkin
  Scenario: Apply promo that was already used
    Given coupon-validation API returns a business error for a consumed code
    When I apply promo code "FREE15DAY"
    Then I should see a coupon validation error
    And the promo is not applied (apply control remains available)
```

> **Note:** The registration UI maps consumed/reused coupons to the same inline message as invalid codes (`คูปองโค้ดไม่ถูกต้อง`). The automated test mocks `POST /api/Register/coupon-validation` with HTTP 400 and subCode `E1105`.

---


## 3. OTP verification

> **Note:** Full OTP E2E against live UAT depends on `/api/v2/register` accepting the exam phone. Automated OTP scenarios use API mocking so flows remain stable in CI.

### TC-OTP-01 – OTP modal after register

```gherkin
Feature: OTP verification
  Scenario: OTP modal after successful registration
    Given I completed a valid registration form
    When registration succeeds
    Then the OTP modal is shown with masked phone "096-XXX-0708"
    And 6 OTP input boxes are displayed
    And reference id is shown
```

### TC-OTP-02 – Verify button enabled at 6 digits

```gherkin
  Scenario: Enter 6-digit OTP
    When I type OTP "123456"
    Then the "ยืนยัน" button is enabled
```

### TC-OTP-03 – Resend OTP cooldown

```gherkin
  Scenario: Resend OTP countdown
    Then resend text shows countdown
    And "ส่ง OTP อีกครั้ง" is hidden until timer ends
```

### TC-OTP-04 – Verify OTP API payload

```gherkin
  Scenario: Submit correct OTP
    When I confirm OTP "123456"
    Then POST /api/v2/register/verify-otp is called with code "123456"
```

### TC-OTP-05 – Incorrect OTP

```gherkin
  Scenario: Wrong OTP
    When I enter OTP "000000" and verify
    Then the OTP modal remains open for retry
```

### TC-OTP-06 – Expired OTP

```gherkin
  Scenario: Expired OTP on verify
    Given registration succeeded and the OTP modal is open
    When verify-otp API responds that the OTP has expired
    Then I should see "รหัส OTP หมดอายุ"
    And I can dismiss the error and retry in the OTP modal
```

> **Note:** Expired OTP is exercised via mocked `POST /api/v2/register/verify-otp` returning HTTP 400 with `status.description` set to the expired message (matches the app’s error-handler path).

---

## 4. End-to-end registration

### TC-E2E-01 – Full flow (mocked backend)

```gherkin
Feature: Successful registration
  Scenario: Register with promo and OTP
    Given valid company, business type, users, unique email, exam phone, FREE15DAY, policy accepted
    When I submit and enter OTP "123456"
    Then registration completes and OTP modal closes
```

### TC-E2E-02 – Live UAT smoke (@live)

```gherkin
  Scenario: Live UAT submit with exam data
    When I submit with phone 0967690708 and promo FREE15DAY on UAT
    Then either OTP modal appears or a known UAT limitation is documented
```

---

## Traceability

| Automation file | Test cases |
| --- | --- |
| `tests/registration/validation.spec.ts` | TC-VAL-01 … TC-VAL-05 |
| `tests/registration/promo-code.spec.ts` | TC-PROMO-01 … TC-PROMO-03 |
| `tests/registration/otp.spec.ts` | TC-OTP-01 … TC-OTP-06 |
| `tests/registration/registration-flow.spec.ts` | TC-E2E-01, TC-E2E-02 |
