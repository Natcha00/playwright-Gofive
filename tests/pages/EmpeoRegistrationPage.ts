import { expect, type Locator, type Page } from '@playwright/test';
import {
  REGISTRATION_PATH,
  TEST_PHONE,
  TEST_PROMO_CODE,
  uniqueCompanyName,
  uniqueEmail,
} from '../helpers/test-data';

export class EmpeoRegistrationPage {
  readonly page: Page;
  readonly submitButton: Locator;
  readonly phoneInput: Locator;
  readonly promoToggle: Locator;
  readonly promoInput: Locator;
  readonly promoApplyButton: Locator;
  readonly policyCheckbox: Locator;
  readonly otpModal: Locator;
  readonly otpInputs: Locator;
  readonly otpVerifyButton: Locator;
  readonly otpResendLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.submitButton = page.getByTestId('button_submit_registration_try_for_free');
    this.phoneInput = page.locator('input[type="tel"]');
    this.promoToggle = page.getByText('ใช้โค้ดส่วนลด');
    this.promoInput = page.getByTestId('input_text_registration_coupon_code');
    this.promoApplyButton = page.getByTestId('input_button_registration_btn_apply');
    this.policyCheckbox = page.getByTestId('input_checkbox_registration_checkbox');
    this.otpModal = page.locator('.otp-modal');
    this.otpInputs = page.locator('.otp-input, .otp-input-custom');
    this.otpVerifyButton = page.locator('.button-verify-otp button, [data-testid="registration_verify"]');
    this.otpResendLink = page.getByTestId('button_button_registration_otp_resend');
  }

  async goto(): Promise<void> {
    await this.page.goto(REGISTRATION_PATH, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle').catch(() => undefined);
    await this.submitButton.scrollIntoViewIfNeeded();
    await expect(this.submitButton).toBeVisible({ timeout: 20_000 });
  }

  async selectCompanyTypeOthers(): Promise<void> {
    await this.page.getByTestId('input_radio_registration_company_others').click();
  }

  async selectCompanyTypeThai(): Promise<void> {
    await this.page.getByTestId('input_radio_registration_company_thai').click();
  }

  async selectDropdown(testId: string, optionText: string): Promise<void> {
    await this.page.getByTestId(testId).click();

    const popup = this.page.locator('.go5-dropdown-popup').last();
    await expect(popup).toBeVisible();

    await popup.getByText(optionText, { exact: true }).click();

    await expect(popup).toBeHidden();
  }

  async searchAndSelectFirstCompany(searchTerm: string): Promise<void> {
    const taxInput = this.page.getByTestId('input_textfield_input_registration_tax_id');
    await taxInput.fill(searchTerm);
    await this.page.locator('.go5-dropdown-popup .go5-dropdown-item').first().waitFor({ state: 'visible' });
    await this.page.locator('.go5-dropdown-popup .go5-dropdown-item').first().click();
  }

  async fillCompanyName(name: string): Promise<void> {
    await this.page.getByTestId('input_textfield_input_register_company_name').fill(name);
  }

  async fillEmail(email: string): Promise<void> {
    await this.page.getByTestId('input_textfield_input_registration_email').fill(email);
  }

  async fillPersonalInfo(firstName: string, lastName: string): Promise<void> {
    await this.page.getByTestId('input_textfield_input_register_first_name').fill(firstName);
    await this.page.getByTestId('input_textfield_input_register_last_name').fill(lastName);
  }

  async fillPhone(phone: string): Promise<void> {
    await this.phoneInput.fill(phone);
  }

  async acceptPolicy(): Promise<void> {
    await this.page.locator('p.policy-box').click();
    const checked = await this.policyCheckbox.isChecked().catch(() => false);
    if (!checked) {
      await this.page.evaluate(() => {
        const checkbox = document.querySelector(
          '[data-testid="input_checkbox_registration_checkbox"]'
        ) as HTMLInputElement | null;
        checkbox?.click();
      });
    }
    await expect(this.policyCheckbox).toBeChecked();
  }

  async openPromoCodeField(): Promise<void> {
    await this.promoToggle.click();
    await expect(this.promoInput).toBeVisible();
  }

  async applyPromoCode(code: string): Promise<void> {
    await this.openPromoCodeField();
    await this.promoInput.fill(code);
    await this.promoApplyButton.click();
  }

  async submitRegistration(): Promise<void> {
    await this.submitButton.click();
  }

  async fillValidOthersRegistration(overrides?: {
    companyName?: string;
    email?: string;
    phone?: string;
    businessType?: string;
    userAmount?: string;
    firstName?: string;
    lastName?: string;
    withPromo?: boolean;
  }): Promise<{ email: string; companyName: string }> {
    const email = overrides?.email ?? uniqueEmail();
    const companyName = overrides?.companyName ?? uniqueCompanyName();

    await this.selectCompanyTypeOthers();
    await this.fillCompanyName(companyName);
    await this.selectDropdown(
      'dropdown_selection_registration_company_type',
      overrides?.businessType ?? 'เทคโนโลยี'
    );
    await expect(this.page.locator('.go5-dropdown-popup')).toHaveCount(0);
    await this.selectDropdown(
      'dropdown_selection_registration_user_amount',
      overrides?.userAmount ?? '1-20'
    );
    await this.fillEmail(email);
    await this.fillPersonalInfo(overrides?.firstName ?? 'Automation', overrides?.lastName ?? 'Tester');
    await this.fillPhone(overrides?.phone ?? TEST_PHONE);
    if (overrides?.withPromo) {
      await this.applyPromoCode(TEST_PROMO_CODE);
    }
    await this.acceptPolicy();

    return { email, companyName };
  }

  async enterOtp(code: string): Promise<void> {
    await expect(this.otpModal).toBeVisible();
    await this.otpInputs.first().click();
    await this.page.keyboard.type(code);
    await expect(this.otpVerifyButton).toBeEnabled();
  }

  async dismissErrorDialogIfPresent(): Promise<void> {
    const ok = this.page.getByRole('button', { name: 'OK' });
    if (await ok.isVisible().catch(() => false)) {
      await ok.click();
    }
  }
}
