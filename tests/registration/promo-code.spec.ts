import { test, expect } from '@playwright/test';
import { EmpeoRegistrationPage } from '../pages/EmpeoRegistrationPage';
import { mockCouponValidation } from '../helpers/api-mocks';
import { MESSAGES, TEST_PROMO_CODE } from '../helpers/test-data';

test.describe('empeo registration – promo code', () => {
  let registration: EmpeoRegistrationPage;

  test.beforeEach(async ({ page }) => {
    registration = new EmpeoRegistrationPage(page);
    await registration.goto();
    await registration.selectCompanyTypeOthers();
  });

  test('rejects an invalid promo code', async ({ page }) => {
    await registration.applyPromoCode('INVALIDCODE');
    await expect(page.getByText(MESSAGES.invalidCoupon)).toBeVisible();
  });

  test('accepts the exam promo code FREE15DAY', async ({ page }) => {
    await registration.applyPromoCode(TEST_PROMO_CODE);
    await expect(page.getByText(MESSAGES.invalidCoupon)).toHaveCount(0);
    await expect(registration.promoInput).toHaveValue(TEST_PROMO_CODE);
  });

  test('rejects a promo code that was already used', async ({ page }) => {
    await mockCouponValidation(page, 'reused');

    await registration.applyPromoCode(TEST_PROMO_CODE);

    await expect(page.getByText(MESSAGES.couponReused)).toBeVisible();
    await expect(registration.promoApplyButton).toBeVisible();
    await expect(registration.promoInput).toHaveValue(TEST_PROMO_CODE);
  });
});
