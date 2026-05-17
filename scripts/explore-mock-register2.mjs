import { chromium } from 'playwright';

const MOCK_REGISTER_DATA = {
  phone: '967690708',
  isFromApplication: false,
  countryPhoneCode: '+66',
  url: '',
  refId: 'REF123456',
  token: 'mock-token-abc',
  packageId: 1,
  productId: 1,
};

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();

  page.on('request', (req) => {
    if (req.url().includes('register') && req.method() === 'POST') {
      console.log('POST', req.url());
    }
  });

  await page.route('**/api/v2/register**', async (route) => {
    const req = route.request();
    console.log('ROUTE HIT', req.method(), req.url());
    if (req.method() === 'POST' && /\/api\/v2\/register\/?$/.test(new URL(req.url()).pathname)) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
          status: { code: 1000, customMessage: '', description: 'Success.' },
          data: MOCK_REGISTER_DATA,
        }),
      });
      return;
    }
    await route.continue();
  });

  await page.goto('https://portal.uat.gofive.co.th/Register/empeo', { waitUntil: 'domcontentloaded' });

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

  const otpVisible = await page.locator('.otp-modal, .otp-input-custom, .otp-input').first().isVisible().catch(() => false);
  const body = await page.locator('body').innerText();
  console.log('OTP visible:', otpVisible);
  console.log('Body:', body.slice(0, 2500));
  console.log(
    'OTP inputs count:',
    await page.locator('.otp-input, .otp-input-custom').count()
  );
  await page.screenshot({ path: 'explore-mock-otp2.png', fullPage: true });
  await browser.close();
}

main();
