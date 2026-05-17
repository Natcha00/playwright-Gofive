export const REGISTRATION_PATH = '/Register/empeo';

export const TEST_PHONE = '967690708';
export const TEST_PHONE_DISPLAY_MASKED = '096-XXX-0708';
export const TEST_OTP = '123456';
export const TEST_PROMO_CODE = 'FREE15DAY';

export const MESSAGES = {
  taxIdRequired: 'กรุณากรอกเลขประจำตัวผู้เสียภาษีหรือชื่อบริษัท',
  companyTypeRequired: 'กรุณากรอกประเภทธุรกิจ',
  userAmountRequired: 'กรุณากรอกผู้ใช้งาน',
  emailRequired: 'กรุณากรอกอีเมล',
  firstNameRequired: 'กรุณากรอกชื่อ',
  lastNameRequired: 'กรุณากรอกนามสกุล',
  phoneRequired: 'กรุณากรอกเบอร์โทรศัพท์มือถือ',
  policyRequired: 'กรุณารับทราบนโยบายความเป็นส่วนตัว และข้อกำหนดและเงื่อนไขการใช้งาน',
  invalidPhone: 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง',
  invalidCoupon: 'คูปองโค้ดไม่ถูกต้อง',
  /** Shown when coupon-validation API rejects a consumed / reused code (same UI copy as invalid). */
  couponReused: 'คูปองโค้ดไม่ถูกต้อง',
  otpExpired: 'รหัส OTP หมดอายุ',
  duplicateDomain: 'โดเมนนี้มีบัญชีใช้งานแล้ว',
  companyNotFound: 'ไม่พบบริษัทที่คุณค้นหา',
} as const;

export function uniqueEmail(prefix = 'pw.exam'): string {
  const stamp = Date.now();
  return `${prefix}.${stamp}@automation-${stamp}.test`;
}

export function uniqueCompanyName(prefix = 'Automation Co'): string {
  return `${prefix} ${Date.now()}`;
}

export const MOCK_REGISTER_RESPONSE = {
  status: { code: 1000, customMessage: '', description: 'Success.' },
  data: {
    phone: TEST_PHONE,
    isFromApplication: false,
    countryPhoneCode: '+66',
    url: '',
    refId: 'REF-EXAM-123456',
    token: 'mock-registration-token',
    packageId: 1,
    productId: 1,
  },
};
