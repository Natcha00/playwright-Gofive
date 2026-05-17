import { chromium } from 'playwright';

const BASE_URL = 'https://portal.uat.gofive.co.th/Register/empeo';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });

  // Fill tax id
  await page.getByTestId('input_textfield_input_registration_tax_id').fill('0105555555555');
  await page.waitForTimeout(2000);

  // Open company type dropdown
  await page.getByTestId('dropdown_selection_registration_company_type').click();
  await page.waitForTimeout(500);
  const companyOptions = await page.locator('.e-popup-open li, .e-dropdownbase li, [role="option"]').allTextContents();
  console.log('Company type options:', companyOptions.slice(0, 20));

  // Try clicking first visible option
  const option = page.locator('.e-popup-open .e-list-item, .e-dropdownbase .e-list-item').first();
  if (await option.count()) {
    await option.click();
  }

  await page.getByTestId('dropdown_selection_registration_user_amount').click();
  await page.waitForTimeout(500);
  const userOptions = await page.locator('.e-popup-open .e-list-item').allTextContents();
  console.log('User amount options:', userOptions);

  const userOption = page.locator('.e-popup-open .e-list-item').first();
  if (await userOption.count()) await userOption.click();

  await page.getByTestId('input_textfield_input_registration_email').fill('autotest+' + Date.now() + '@example.com');
  await page.getByTestId('input_textfield_input_register_first_name').fill('Auto');
  await page.getByTestId('input_textfield_input_register_last_name').fill('Test');
  await page.locator('input[type="tel"]').fill('967690708');

  // Promo
  await page.getByText('ใช้โค้ดส่วนลด').click();
  await page.getByTestId('input_text_registration_coupon_code').fill('FREE15DAY');
  await page.getByTestId('input_button_registration_btn_apply').click();
  await page.waitForTimeout(2000);

  const couponMsg = await page.locator('[data-testid*="coupon"], .coupon, text=/โค้ด|ส่วนลด|invalid/i').allTextContents().catch(() => []);
  console.log('After coupon apply, body snippet:', (await page.locator('body').innerText()).slice(0, 2000));

  await page.getByTestId('input_checkbox_registration_checkbox').check({ force: true });
  await page.getByTestId('button_submit_registration_try_for_free').click();
  await page.waitForTimeout(3000);

  console.log('URL after submit:', page.url());
  console.log('Page text after submit:', (await page.locator('body').innerText()).slice(0, 3000));

  const otpTestIds = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-testid]'))
      .map((el) => el.getAttribute('data-testid'))
      .filter((id) => /otp|verify|pin|code/i.test(id || ''))
  );
  console.log('OTP-related testids:', otpTestIds);

  await page.screenshot({ path: 'explore-after-submit.png', fullPage: true });
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
