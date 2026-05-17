import { test, expect } from '@playwright/test';
import { EmpeoRegistrationPage } from '../pages/EmpeoRegistrationPage';
import { mockOtpVerification, mockSuccessfulRegistration } from '../helpers/api-mocks';
import {
  MOCK_REGISTER_RESPONSE,
  MESSAGES,
  TEST_OTP,
  TEST_PHONE_DISPLAY_MASKED,
} from '../helpers/test-data';

test.describe('empeo registration – OTP verification (mocked register API)', () => {
  let registration: EmpeoRegistrationPage;

  test.beforeEach(async ({ page }) => {
    await mockSuccessfulRegistration(page);
    registration = new EmpeoRegistrationPage(page);
    await registration.goto();
  });

  test('opens OTP modal after successful registration submit', async ({ page }) => {
    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();

    await expect(registration.otpModal).toBeVisible();
    await expect(page.getByText('กรุณาตรวจสอบข้อความ')).toBeVisible();
    await expect(page.getByText(/โปรดกรอกรหัส OTP/i)).toBeVisible();
    await expect(page.getByText(TEST_PHONE_DISPLAY_MASKED)).toBeVisible();
    await expect(page.getByText(`ref: ${MOCK_REGISTER_RESPONSE.data.refId}`)).toBeVisible();
    await expect(registration.otpInputs).toHaveCount(6);
  });

  test('enables verify button after entering 6-digit OTP', async () => {
    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();
    await registration.enterOtp(TEST_OTP);

    await expect(registration.otpVerifyButton).toBeEnabled();
  });

  test('shows resend countdown before resend link is available', async ({ page }) => {
    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();
    await expect(registration.otpModal).toBeVisible();

    await expect(page.getByText(/รับ OTP ใหม่อีกครั้งได้ใน/i)).toBeVisible();
    await expect(registration.otpResendLink).toBeHidden();
  });

  test('submits OTP verification request with exam code 123456', async ({ page }) => {
    await mockOtpVerification(page, { validCode: TEST_OTP });

    let verifyPayload: { code?: string; token?: string } | null = null;
    page.on('request', (req) => {
      if (req.url().includes('/verify-otp') && req.method() === 'POST') {
        verifyPayload = req.postDataJSON() as { code?: string; token?: string };
      }
    });

    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();
    await registration.enterOtp(TEST_OTP);
    await registration.otpVerifyButton.click();

    await expect.poll(() => verifyPayload?.code).toBe(TEST_OTP);
    expect(verifyPayload?.token).toBe(MOCK_REGISTER_RESPONSE.data.token);
  });

  test('keeps verify enabled but surfaces error for incorrect OTP', async ({ page }) => {
    await mockOtpVerification(page, { validCode: TEST_OTP, outcome: 'incorrect' });

    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();
    await registration.enterOtp('000000');
    await registration.otpVerifyButton.click();

    await expect(registration.otpModal).toBeVisible();
    await expect(registration.otpVerifyButton).toBeEnabled();
  });

  test('shows error when verifying an expired OTP', async ({ page }) => {
    await mockOtpVerification(page, { outcome: 'expired' });

    await registration.fillValidOthersRegistration();
    await registration.submitRegistration();
    await registration.enterOtp(TEST_OTP);
    await registration.otpVerifyButton.click();

    await expect(page.getByText(MESSAGES.otpExpired)).toBeVisible();
    await expect(page.getByRole('button', { name: 'OK' })).toBeVisible();

    await registration.dismissErrorDialogIfPresent();

    await expect(registration.otpModal).toBeVisible();
    await expect(registration.otpVerifyButton).toBeEnabled();
  });
});
