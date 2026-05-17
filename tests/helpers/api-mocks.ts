import type { Page, Route } from '@playwright/test';
import { MOCK_REGISTER_RESPONSE, TEST_PROMO_CODE } from './test-data';

const MOCK_VALID_COUPON_RESPONSE = {
  status: { code: 1000, customMessage: '', description: 'Success.' },
  data: {
    isValid: true,
    description: 'ฟรี 15 วัน ทุก Package',
    reason: null,
    couponCode: TEST_PROMO_CODE,
    recurringQty: 1,
    couponId: 185,
    usageCount: 1,
    requestQty: null,
    errorMassage: null,
    isLock: false,
    isReferral: false,
    discountValue: 15,
    couponType: 51004,
    children: null,
  },
};

function isRegisterPost(route: Route): boolean {
  const req = route.request();
  return req.method() === 'POST' && /\/api\/v2\/register\/?$/.test(new URL(req.url()).pathname);
}

/** Mock successful registration so the OTP modal can be exercised without UAT backend limits. */
export async function mockSuccessfulRegistration(page: Page): Promise<void> {
  await page.route('**/api/v2/register**', async (route) => {
    if (isRegisterPost(route)) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify(MOCK_REGISTER_RESPONSE),
      });
      return;
    }
    await route.continue();
  });
}

export type OtpVerificationOutcome = 'success' | 'incorrect' | 'expired';

export async function mockCouponValidation(
  page: Page,
  outcome: 'valid' | 'invalid' | 'reused'
): Promise<void> {
  await page.route('**/coupon-validation**', async (route) => {
    if (outcome === 'valid') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_VALID_COUPON_RESPONSE),
      });
      return;
    }

    const reused = outcome === 'reused';
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({
        status: {
          code: 4001,
          customMessage: '',
          description: reused ? 'Coupon code has already been used.' : 'Business error with 1 errors.',
        },
        data: {
          subCode: reused ? 'E1105' : 'E1104',
          description: reused ? 'Coupon code has already been used.' : 'Requested entity record does not exist.',
          metaData: { couponCode: TEST_PROMO_CODE },
          customMessage: '',
        },
      }),
    });
  });
}

export async function mockOtpVerification(
  page: Page,
  options: { validCode?: string; outcome?: OtpVerificationOutcome } = {}
): Promise<void> {
  const validCode = options.validCode ?? '123456';
  const outcome = options.outcome ?? 'success';

  await page.route('**/api/v2/register/verify-otp**', async (route) => {
    const payload = route.request().postDataJSON() as { code?: string } | null;
    const code = payload?.code ?? '';

    if (outcome === 'expired') {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          status: {
            code: 4001,
            customMessage: 'รหัส OTP หมดอายุ',
            description: 'รหัส OTP หมดอายุ',
          },
          data: null,
        }),
      });
      return;
    }

    if (outcome === 'incorrect' || code !== validCode) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: {
            code: 1002,
            customMessage: 'OTP incorrect',
            description: 'OTP incorrect',
          },
          data: null,
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: { code: 1000, customMessage: '', description: 'Success.' },
        data: { isValid: true, token: 'mock-verified-token', success: true },
      }),
    });
  });
}
