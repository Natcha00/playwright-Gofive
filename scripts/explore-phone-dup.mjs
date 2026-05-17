import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  page.on('response', async (res) => {
    if (res.url().includes('duplicateInfo') || res.url().includes('Duplicate')) {
      console.log(res.url(), res.status(), (await res.text()).slice(0, 400));
    }
  });

  await page.goto('https://portal.uat.gofive.co.th/Register/empeo', { waitUntil: 'networkidle' });
  await page.getByTestId('input_radio_registration_company_others').click();
  await page.getByTestId('input_textfield_input_register_company_name').fill('Test');
  await page.getByTestId('dropdown_selection_registration_company_type').click();
  await page.locator('.go5-dropdown-popup .go5-dropdown-item').first().click();
  await page.getByTestId('dropdown_selection_registration_user_amount').click();
  await page.locator('.go5-dropdown-popup .go5-dropdown-item').first().click();
  await page.getByTestId('input_textfield_input_registration_email').fill(`unique${Date.now()}@zzz-unique-domain-12345.test`);
  await page.getByTestId('input_textfield_input_register_first_name').fill('A');
  await page.getByTestId('input_textfield_input_register_last_name').fill('B');

  for (const phone of ['967690708', '0812345678', '66812345678']) {
    console.log('\n--- phone', phone, '---');
    await page.locator('input[type="tel"]').fill('');
    await page.locator('input[type="tel"]').fill(phone);
    await page.locator('input[type="tel"]').blur();
    await page.waitForTimeout(2000);
    const errors = await page.locator('[data-testid*="error"], [data-testid*="text_text_error"]').allTextContents();
    console.log('errors:', errors.filter((t) => t.trim()));
  }

  await browser.close();
}

main();
