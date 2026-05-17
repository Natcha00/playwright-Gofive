import { chromium } from 'playwright';

const MOCK_REGISTER = {
  status: { code: 1000, customMessage: '', description: 'Success.' },
  data: {
    phone: '967690708',
    refId: 'REF123456',
    token: 'mock-token',
    countryPhoneCode: '+66',
    packageId: 1,
    productId: 1,
  },
};

async function fillAndOpenOtp(page, unique) {
  async function selectDropdown(testId, optionText) {
    await page.getByTestId(testId).click();
    await page.locator('.go5-dropdown-popup .go5-dropdown-item').filter({ hasText: optionText }).first().click();
  }

  await page.getByTestId('input_radio_registration_company_others').click();
  await page.getByTestId('input_textfield_input_register_company_name').fill(`Co ${unique}`);
  await selectDropdown('dropdown_selection_registration_company_type', 'เทคโนโลยี');
  await selectDropdown('dropdown_selection_registration_user_amount', '1-20');
  await page.getByTestId('input_textfield_input_registration_email').fill(`t${unique}@automation-${unique}.test`);
  await page.getByTestId('input_textfield_input_register_first_name').fill('Auto');
  await page.getByTestId('input_textfield_input_register_last_name').fill('Test');
  await page.locator('input[type="tel"]').fill('967690708');
  await page.getByTestId('input_checkbox_registration_checkbox').click({ force: true });
  await page.getByTestId('button_submit_registration_try_for_free').click();
  await page.locator('.otp-modal').waitFor({ state: 'visible', timeout: 10000 });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();

  await page.route(/portal-uat-api\.gofive\.co\.th\/api\/v2\/register$/, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_REGISTER) });
      return;
    }
    await route.continue();
  });

  await page.route('**/api/v2/register/verify-otp**', async (route) => {
    const body = route.request().postDataJSON();
    console.log('verify-otp body', body);
    if (body?.code === '000000') {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ status: { code: 1001 }, data: null }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      body: JSON.stringify({ status: { code: 1000, description: 'Success.' }, data: { success: true } }),
    });
  });

  await page.goto('https://portal.uat.gofive.co.th/Register/empeo', { waitUntil: 'domcontentloaded' });
  await fillAndOpenOtp(page, unique);

  const inputs = page.locator('.otp-input, .otp-input-custom');
  await inputs.first().click();
  await page.keyboard.type('123456');
  await page.waitForTimeout(1000);

  const verifyBtn = page.getByTestId('registration_verify');
  console.log('verify disabled?', await verifyBtn.isDisabled());
  await verifyBtn.click();
  await page.waitForTimeout(3000);
  console.log('after verify body', (await page.locator('body').innerText()).slice(0, 2000));

  await browser.close();
}

main();
