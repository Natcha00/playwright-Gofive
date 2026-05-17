import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();

  await page.route('**/api/v2/register', async (route) => {
    if (route.request().method() === 'POST') {
      const url = route.request().url();
      if (url.endsWith('/register') || url.match(/\/register$/)) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: { code: 1000, customMessage: '', description: 'Success.' },
            data: { requireOtp: true, refCode: 'TEST123' },
          }),
        });
        return;
      }
    }
    await route.continue();
  });

  await page.goto('https://portal.uat.gofive.co.th/Register/empeo', { waitUntil: 'networkidle' });

  async function selectDropdown(testId, optionText) {
    await page.getByTestId(testId).click();
    await page.locator('.go5-dropdown-popup .go5-dropdown-item').filter({ hasText: optionText }).first().click();
  }

  await page.getByTestId('input_radio_registration_company_others').click();
  await page.getByTestId('input_textfield_input_register_company_name').fill(`Automation Co ${unique}`);
  await selectDropdown('dropdown_selection_registration_company_type', 'เทคโนโลยี');
  await selectDropdown('dropdown_selection_registration_user_amount', '1-20');
  await page.getByTestId('input_textfield_input_registration_email').fill(`pw.exam.${unique}@automation-${unique}.test`);
  await page.getByTestId('input_textfield_input_register_first_name').fill('Automation');
  await page.getByTestId('input_textfield_input_register_last_name').fill('Tester');
  await page.locator('input[type="tel"]').fill('967690708');
  await page.getByTestId('input_checkbox_registration_checkbox').click({ force: true });
  await page.getByTestId('button_submit_registration_try_for_free').click();
  await page.waitForTimeout(3000);

  const testids = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-testid]')).map((e) => e.getAttribute('data-testid'))
  );
  const body = await page.locator('body').innerText();
  console.log('testids:', testids);
  console.log('body:', body.slice(0, 3000));
  await page.screenshot({ path: 'explore-mock-otp.png', fullPage: true });
  await browser.close();
}

main();
