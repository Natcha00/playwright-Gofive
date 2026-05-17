import { chromium } from 'playwright';

const BASE_URL = 'https://portal.uat.gofive.co.th/Register/empeo';

async function selectDropdown(page, testId, optionText) {
  await page.getByTestId(testId).click();
  await page.locator('.go5-dropdown-popup .go5-dropdown-item').filter({ hasText: optionText }).first().click();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();
  const apiCalls = [];

  page.on('response', async (res) => {
    if (res.url().includes('portal-uat-api')) {
      try {
        apiCalls.push({
          url: res.url(),
          status: res.status(),
          body: (await res.text()).slice(0, 600),
        });
      } catch {
        /* ignore */
      }
    }
  });

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });

  await page.getByTestId('input_radio_registration_company_others').click();
  await page.getByTestId('input_textfield_input_register_company_name').fill(`Automation Co ${unique}`);
  await selectDropdown(page, 'dropdown_selection_registration_company_type', 'เทคโนโลยี');
  await selectDropdown(page, 'dropdown_selection_registration_user_amount', '1-20');
  await page.getByTestId('input_textfield_input_registration_email').fill(`pw.exam.${unique}@automation-${unique}.test`);
  await page.getByTestId('input_textfield_input_register_first_name').fill('Automation');
  await page.getByTestId('input_textfield_input_register_last_name').fill('Tester');
  await page.locator('input[type="tel"]').fill('967690708');
  await page.getByText('ใช้โค้ดส่วนลด').click();
  await page.getByTestId('input_text_registration_coupon_code').fill('FREE15DAY');
  await page.getByTestId('input_button_registration_btn_apply').click();
  await page.waitForTimeout(2000);
  await page.getByTestId('input_checkbox_registration_checkbox').click({ force: true });

  await page.getByTestId('button_submit_registration_try_for_free').click();

  for (let i = 0; i < 15; i++) {
    await page.waitForTimeout(1000);
    const body = await page.locator('body').innerText();
    if (/ยืนยัน|OTP|รหัส 6|รหัส OTP|verification/i.test(body)) {
      console.log('OTP SCREEN FOUND at', i);
      console.log(body.slice(0, 2000));
      const testids = await page.evaluate(() =>
        Array.from(document.querySelectorAll('[data-testid]')).map((e) => e.getAttribute('data-testid'))
      );
      console.log('testids', testids);
      break;
    }
    if (await page.getByRole('button', { name: 'OK' }).isVisible().catch(() => false)) {
      console.log('Error dialog at', i);
      console.log(body.slice(-500));
      await page.getByRole('button', { name: 'OK' }).click();
    }
  }

  const registerCalls = apiCalls.filter((c) => c.url.includes('register'));
  console.log('\nRegister API calls:', JSON.stringify(registerCalls, null, 2));

  await page.screenshot({ path: 'explore-final.png', fullPage: true });
  await browser.close();
}

main().catch(console.error);
