import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();

  page.on('requestfailed', (req) => {
    if (req.url().includes('register')) {
      console.log('FAILED REQUEST:', req.url(), req.failure()?.errorText);
    }
  });

  page.on('response', async (res) => {
    if (res.url().includes('/api/v2/register') && res.request().method() === 'POST') {
      console.log('REGISTER POST status:', res.status());
      console.log('REGISTER POST body:', (await res.text()).slice(0, 1000));
    }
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
  await page.waitForTimeout(8000);
  await browser.close();
}

main();
