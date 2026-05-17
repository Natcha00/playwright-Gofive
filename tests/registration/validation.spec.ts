import { test, expect } from '@playwright/test';
import { EmpeoRegistrationPage } from '../pages/EmpeoRegistrationPage';
import { MESSAGES, uniqueEmail } from '../helpers/test-data';

test.describe('empeo registration – field validation', () => {
  let registration: EmpeoRegistrationPage;

  test.beforeEach(async ({ page }) => {
    registration = new EmpeoRegistrationPage(page);
    await registration.goto();
  });

  test('shows required-field errors when submitting an empty form', async ({ page }) => {
    await registration.submitRegistration();

    await expect(page.getByText(MESSAGES.taxIdRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.companyTypeRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.userAmountRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.emailRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.firstNameRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.lastNameRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.phoneRequired)).toBeVisible();
    await expect(page.getByText(MESSAGES.policyRequired)).toBeVisible();
  });

  test('shows invalid phone format error for too-short numbers', async ({ page }) => {
    await registration.selectCompanyTypeOthers();
    await registration.fillPhone('123');
    await registration.phoneInput.blur();

    await expect(page.getByText(MESSAGES.invalidPhone)).toBeVisible();
  });

  test('shows duplicate email domain error for blocked domains', async ({ page }) => {
    await registration.selectCompanyTypeOthers();
    await registration.fillEmail('candidate@example.com');
    await registration.page.getByTestId('input_textfield_input_registration_email').blur();

    await expect(page.getByText(MESSAGES.duplicateDomain)).toBeVisible();
  });

  test('shows company-not-found message for unknown tax id search', async ({ page }) => {
    await registration.selectCompanyTypeThai();
    await page.getByTestId('input_textfield_input_registration_tax_id').fill('บริษัทที่ไม่มีในระบบ XYZ 99999');
    await page.getByTestId('input_textfield_input_registration_tax_id').blur();
    await page.waitForTimeout(1500);

    await expect(page.getByText(MESSAGES.companyNotFound)).toBeVisible();
  });

  test('accepts valid email on a unique domain', async ({ page }) => {
    const email = uniqueEmail();
    await registration.selectCompanyTypeOthers();
    await registration.fillEmail(email);
    await page.getByTestId('input_textfield_input_registration_email').blur();
    await page.waitForTimeout(1500);

    await expect(page.getByText(MESSAGES.duplicateDomain)).toHaveCount(0);
    await expect(page.getByText(MESSAGES.emailRequired)).toHaveCount(0);
  });
});
