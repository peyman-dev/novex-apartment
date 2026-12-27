/**
 * همساده / پارتمان — End-to-end contract & mock integration tests (Node ESM).
 * Imports ONLY .js modules (never .jsx or CSS).
 * Run with: npm test
 */

// 1. Browser storage stubs BEFORE importing client / mockServer.
function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
    setItem: (k, v) => { map.set(String(k), String(v)); },
    removeItem: (k) => { map.delete(String(k)); },
    clear: () => { map.clear(); },
    key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
}
globalThis.localStorage = makeMemoryStorage();
globalThis.sessionStorage = makeMemoryStorage();
globalThis.window = globalThis.window || {
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return true; },
  innerWidth: 1280,
};

const { default: contractData } = await import('../src/api/contractData.js');
const {
  exec, operationMap, allOperations, setTransportMode, setApiBaseUrl,
  setTokenStore, clearTokens, getAccessToken, getStoredTokens, sanitizeBody, getWebSocketUrl,
} = await import('../src/api/client.js');
const {
  toPersianDigits, toEnglishDigits, normalizePhone, isValidIranMobile,
  formatMoney, sumMoney, averageMoney, divideMoney, multiplyMoney, compareMoney, cleanMoneyString, moneyToApiNumber,
  toJalali, fromJalali, jalaliMonthLength, toArray, paginationInfo, todayIso, addDaysIso, decodeJwt,
} = await import('../src/utils/format.js');
const { ApiError } = await import('../src/api/errors.js');
const { matchContext, contextFromClaims } = await import('../src/utils/context.js');
const { resetMockDatabase, setMockLatency, BUILDING_SCOPE_COLLECTIONS, GLOBAL_SCOPE_COLLECTIONS } = await import('../src/api/mockServer.js');

setMockLatency(0);
setTransportMode('mock');
setApiBaseUrl('/api/v1');
const db = resetMockDatabase();

// Test harness
let passed = 0;
const failures = [];
const testedOps = new Set();
const wsVerified = new Set();
const resultsLog = [];

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    resultsLog.push(`PASS  ${name}`);
  } catch (err) {
    failures.push({ name, error: err });
    resultsLog.push(`FAIL  ${name} -> ${err?.message || err}`);
  }
}

function assert(cond, message = 'شرط بررسی (assertion) برقرار نشد.') {
  if (!cond) throw new Error(message);
}

function assertEq(actual, expected, message = '') {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message} — انتظار ${b} اما دریافت شد ${a}`);
}

async function expectStatus(fn, expectedStatus, label = '') {
  try {
    await fn();
  } catch (err) {
    if (err?.status !== expectedStatus) throw new Error(`${label}: انتظار کد خطای ${expectedStatus} اما کد ${err?.status} دریافت شد (${err?.message}).`);
    return err;
  }
  throw new Error(`${label}: انتظار خطا با کد ${expectedStatus} داشتیم اما درخواست با موفقیت انجام شد.`);
}

async function runOp(opId, args = {}) {
  const res = await exec(opId, args);
  testedOps.add(opId);
  return res;
}

async function switchRole(role, extra = {}) {
  const res = await runOp('postaccounts_context_switch', { body: { role, ...extra } });
  setTokenStore(res.data);
  return res;
}

function firstId(items, label = 'items') {
  const arr = toArray(items);
  assert(arr.length > 0, `فهرست «${label}» خالی بود و شناسهٔ واقعی قابل برداشت نبود.`);
  return arr[0];
}

// Build a pool of real IDs fetched from API responses (never hardcoded UUIDs).
const pool = {};

// ---------------------------------------------------------------------------
// 1. Contract & structure integrity
// ---------------------------------------------------------------------------
await test('قرارداد OpenAPI شامل دقیقاً ۲۷۷ عملیات و ۳۱ تگ است و شناسه‌ها یکتا هستند', () => {
  const keys = Object.keys(operationMap);
  assertEq(keys.length, 277, 'تعداد عملیات اشتباه است');
  assertEq(allOperations.length, 277);
  const tags = new Set(allOperations.map((o) => o.tag));
  assertEq(tags.size, 31, 'تعداد تگ‌های سند اشتباه است');
  for (const op of allOperations) {
    assert(op.id && operationMap[op.id] === op, `عملیات ${op.id} در operationMap سازگار نیست`);
    assert(op.method && op.path && op.tag, `مشخصات پایه عملیات ${op.id} ناقص است`);
    assert(Array.isArray(op.pathParams) && Array.isArray(op.queryParams), `ساختار پارامترهای ${op.id} صحیح نیست`);
  }
  for (const key of BUILDING_SCOPE_COLLECTIONS) {
    for (const record of db[key] || []) assert(record.apartment_id, `رکورد ${key}/${record.id} بدون apartment_id است`);
  }
  for (const key of GLOBAL_SCOPE_COLLECTIONS) assert(db[key] !== undefined, `منبع سراسری ${key} در seed وجود ندارد`);
});

await test('عملیات‌های WebSocket به درستی علامت ws گرفته و آدرس ساخت‌یافته دارند', () => {
  const wsOps = allOperations.filter((o) => o.ws);
  assertEq(wsOps.map((o) => o.id).sort(), ['ws_chat_history', 'ws_chat_room']);
  for (const op of wsOps) {
    assert(op.path.startsWith('/ws/chat/'), `مسیر وب‌سوکت ${op.id} اشتباه است`);
    const url = getWebSocketUrl(op.path.replace('{room_id}', '00000000-0000-4000-8000-000000000099'), { token: 'abc.def' });
    assert(/^wss?:\/\//.test(url) && url.includes('token='), `آدرس تولیدشده وب‌سوکت معتبر نیست: ${url}`);
    wsVerified.add(op.id); // WS channels are live-only by design and are never opened in mock mode.
  }
});

// ---------------------------------------------------------------------------
// 2. Authentication: password, 401, captcha math, OTP 123456, registrations, refresh
// ---------------------------------------------------------------------------
await test('ورود با رمز عبور صحیح از طریق POST /auth/token/ و SimpleJWT', async () => {
  clearTokens();
  const res = await runOp('postauth_token', { body: { phone_number: '09120000000', password: 'Demo@1234' } });
  assert(res.data?.access && res.data?.refresh, 'توکن access و refresh صادر نشد');
  setTokenStore(res.data);
  assert(getAccessToken() && getStoredTokens().refresh, 'توکن در ذخیره‌سازی ذخیره نشد');
});

await test('ورود اشتباه با رمز نادرست خطای 401 می‌دهد (هم /auth/token/ و هم /auth/sessions/password/)', async () => {
  await expectStatus(() => runOp('postauth_token', { body: { phone_number: '09120000000', password: 'WrongPass!' } }), 401, 'postauth_token');
  await expectStatus(() => runOp('postauth_sessions_password', { body: { phone_number: '09120000000', password: 'BadPass99' } }), 401, 'postauth_sessions_password');
});

await test('ورود ساختاری /auth/sessions/password/ پاسخ پاکت استاندارد برمی‌گرداند', async () => {
  const res = await runOp('postauth_sessions_password', { body: { phone_number: '09120000000', password: 'Demo@1234' } });
  assert(res.data?.access && res.data?.refresh, 'توکن نشست مدیریتی دریافت نشد');
  setTokenStore(res.data);
});

await test('کد امنیتی ریاضی فارسی: دریافت کپچا، حل اعداد فارسی و تأیید پاسخ', async () => {
  const cap = await runOp('getauth_captcha', { query: {} });
  const q = cap.data?.captcha_data?.question || cap.data?.question || '';
  const token = cap.data?.captcha_data?.token || cap.data?.token;
  assert(q && token, `ساختار پاسخ کپچا اشتباه است: ${JSON.stringify(cap.data).slice(0, 200)}`);
  const eng = toEnglishDigits(q);
  const m = eng.match(/(\d+)\s*([+\-])\s*(\d+)/);
  assert(m, `معادله کپچا قابل خواندن نیست: ${q}`);
  const ans = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
  const val = await runOp('postauth_captcha_validation', { body: { token, answer: String(ans) } });
  assert(val.data?.valid === true, 'تأیید کپچای معتبر با مقدار valid: true برنگشت');
  await expectStatus(() => runOp('postauth_captcha_validation', { body: { token, answer: String(ans + 99) } }), 400, 'کپچا اشتباه');
});

await test('جریان کامل OTP با کد ثابت آزمایشی ۱۲۳۴۵۶ (otp/ و sessions/mobile/ و web/)', async () => {
  await runOp('postauth_otp', { body: { phone_number: '09123334455' } });
  const ver = await runOp('postauth_otp_verification', { body: { phone_number: '09123334455', otp_code: '123456' } });
  assert(ver.data?.verified === true, 'کد ۱۲۳۴۵۶ تأیید نشد');
  await expectStatus(() => runOp('postauth_otp_verification', { body: { phone_number: '09123334455', otp_code: '000000' } }), 400, 'کد نادرست');

  await runOp('postauth_sessions_mobile', { body: { phone_number: '09123334455' } });
  const ms = await runOp('postauth_sessions_mobile_verification', { body: { phone_number: '09123334455', otp_code: '123456' } });
  if (ms.data?.access) setTokenStore(ms.data);

  await runOp('postauth_sessions_web', { body: { phone_number: '09123334455' } });
  await runOp('postauth_sessions_web_verification', { body: { phone_number: '09123334455', otp_code: '123456' } });
});

await test('فرآیند ثبت‌نام و بازیابی رمز عبور با OTP و عدم تغییر شماره دمو اصلی', async () => {
  await runOp('postauth_registrations', { body: { phone_number: '09351112233' } });
  await runOp('postauth_registrations_mobile', { body: { phone_number: '09351112244' } });
  await runOp('postauth_registrations_verification', { body: { phone_number: '09351112233', otp_code: '123456', first_name: 'تست', last_name: 'ثبت' } });
  const regMob = await runOp('postauth_sessions_mobile_registration', { body: { phone_number: '09351112255', otp_code: '123456', first_name: 'علی', last_name: 'جدید' } });
  assert(regMob.data?.access, 'ثبت‌نام کامل موبایل با OTP ۱۲۳۴۵۶ توکن برنگرداند');

  await runOp('postauth_password', { body: { phone_number: '09351112266', otp_code: '123456', password: 'ResetDemo@123' } });

  // Restore manager password login so later tests use clean canonical manager account.
  const login = await runOp('postauth_token', { body: { phone_number: '09120000000', password: 'Demo@1234' } });
  setTokenStore(login.data);
});

await test('سرویس تمدید توکن POST /auth/token/refresh/ توکن تازه تولید می‌کند', async () => {
  const accounts = await runOp('getaccounts', {});
  const otherApartment = accounts.data?.contexts?.find((context) => context.role === 'manager' && context.apartment_id !== db.contexts.find((item) => item.role === 'manager' && item.apartment_id)?.apartment_id);
  assert(otherApartment, 'ساختمان دیگر برای آزمون تمدید توکن موجود نیست');
  await switchRole('manager', { apartment_id: otherApartment.apartment_id });
  const before = decodeJwt(getAccessToken());
  const refresh = getStoredTokens().refresh;
  assert(refresh, 'توکن بازنشانی در حافظه نیست');
  const res = await runOp('postauth_token_refresh', { body: { refresh } });
  assert(res.data?.access, 'پاسخ refresh فاقد access token است');
  const after = decodeJwt(res.data.access);
  assertEq(after.role, before.role, 'تمدید توکن نقش زمینه را تغییر داد');
  assertEq(after.apartment_id, before.apartment_id, 'تمدید توکن ساختمان زمینه را تغییر داد');
  assertEq(after.unit_id || null, before.unit_id || null, 'تمدید توکن واحد زمینه را تغییر داد');
  setTokenStore(res.data);
});

// ---------------------------------------------------------------------------
// 3. Context switching & Admin RBAC (403 as manager, 200 as super_admin)
// ---------------------------------------------------------------------------
await test('تغییر زمینه حساب به مدیر، مالک، ساکن و مدیر کل و دریافت /accounts/context/', async () => {
  const acc = await runOp('getaccounts', {});
  assert(Array.isArray(acc.data?.contexts) && acc.data.contexts.length >= 4, 'فهرست زمینه‌های حساب خالی است');
  pool.apartmentId = acc.data.contexts.find((c) => c.role === 'manager' && c.apartment_id)?.apartment_id;
  pool.unitId = acc.data.contexts.find((c) => c.role === 'resident' && c.unit_id)?.unit_id;
  pool.contexts = acc.data.contexts;

  for (const r of ['manager', 'owner', 'resident', 'super_admin']) {
    await switchRole(r, r === 'manager' ? { apartment_id: pool.apartmentId } : {});
    const ctx = await runOp('getaccounts_context', {});
    assertEq(ctx.data?.role, r, `زمینه فعال نقش ${r} نشان نداد`);
  }
  await switchRole('manager', { apartment_id: pool.apartmentId });
});

await test('matching زمینهClaims را بر زمینهٔ نامرتبط ارجح می‌داند و واحد ناموجود را fallback نمی‌کند', async () => {
  const managerApt2 = pool.contexts.find((context) => context.role === 'manager' && context.apartment_id !== pool.apartmentId);
  const residentContext = pool.contexts.find((context) => context.role === 'resident' && context.unit_id);
  assert(managerApt2 && residentContext, 'زمینه‌های آزمون برای matching کامل نیستند');
  const matched = matchContext(pool.contexts, { role: 'manager', apartment_id: managerApt2.apartment_id, unit_id: null });
  assertEq(matched?.apartment_id, managerApt2.apartment_id, 'ساختمان فعال در matching اشتباه انتخاب شد');
  assertEq(matchContext(pool.contexts, { role: 'resident', apartment_id: residentContext.apartment_id, unit_id: 'missing-unit' }), null, 'واحد ناموجود به زمینهٔ دیگر fallback شد');
  assertEq(contextFromClaims({ role: 'resident', apartment_id: residentContext.apartment_id, unit_id: 'missing-unit' }).unit_id, 'missing-unit', 'claims نامعتبر در fallback حفظ نشد');

  const originalTokens = getStoredTokens();
  try {
    const claims = decodeJwt(originalTokens.access) || {};
    const payload = { ...claims, role: 'resident', apartment_id: residentContext.apartment_id, unit_id: 'missing-unit', exp: Math.floor(Date.now() / 1000) + 3600 };
    const access = `test.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.test`;
    setTokenStore({ access, refresh: originalTokens.refresh });
    const context = await runOp('getaccounts_context', {});
    assertEq(context.data?.unit_id, 'missing-unit', 'سرویس context واحد ناموجود را با واحد دیگر جایگزین کرد');
    const occupancy = await runOp('getreports_occupancy', {});
    assertEq(occupancy.data?.total_units, 0, 'واحد ناموجود به واحد ساکن دیگر محدود شد');
    await expectStatus(() => runOp('postaccounts_context_switch', { body: { role: 'resident', apartment_id: residentContext.apartment_id, unit_id: null } }), 403, 'واحد null نباید به واحد دیگر fallback شود');

    const useClaims = async (patch) => {
      const payload = { ...claims, ...patch, exp: Math.floor(Date.now() / 1000) + 3600 };
      const token = `test.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.test`;
      setTokenStore({ access: token, refresh: originalTokens.refresh });
    };
    await useClaims({ role: 'resident', apartment_id: residentContext.apartment_id, unit_id: null });
    const nullUnitBills = await runOp('getresident_bills', {});
    assertEq(toArray(nullUnitBills.data).length, 0, 'واحد null ساکن به واحد قبلی fallback شد');
    const nullUnitOccupancy = await runOp('getreports_occupancy', {});
    assertEq(nullUnitOccupancy.data?.total_units, 0, 'واحد null ساکن گزارش واحد دیگر را نشان داد');

    await useClaims({ role: 'manager', apartment_id: null, unit_id: null });
    const nullApartmentUnits = await runOp('getmanager_units', {});
    assertEq(toArray(nullApartmentUnits.data).length, 0, 'مدیر با ساختمان null به همه ساختمان‌ها دسترسی پیدا کرد');
  } finally {
    setTokenStore(originalTokens);
    await switchRole('manager', { apartment_id: pool.apartmentId });
  }
});

await test('سه سرویس مدیریتی GET /admin/ برای مدیر عادی پاسخ 403 Forbidden برمی‌گردانند', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });
  await expectStatus(() => runOp('getadmin_overview', {}), 403, 'admin overview');
  await expectStatus(() => runOp('getadmin_apartments', {}), 403, 'admin apartments');
  await expectStatus(() => runOp('getadmin_users', {}), 403, 'admin users');
});

await test('سرویس‌های مدیر کل (Admin) در زمینه super_admin پاسخ ۲۰۰ و اعطا/لغو دسترسی مدیر کل', async () => {
  await switchRole('super_admin');
  const ov = await runOp('getadmin_overview', {});
  assert(ov.data && Number(ov.data.total_users) > 0, 'خلاصه اطلاعات مدیر کل خالی یا نامعتبر است');
  const apts = await runOp('getadmin_apartments', { query: { q: '' } });
  assert(Array.isArray(apts.data) || toArray(apts.data).length > 0, 'لیست ساختمان‌های مدیر کل خالی است');
  const users = await runOp('getadmin_users', { query: { limit: 50, q: '' } });
  const target = toArray(users.data).find((u) => u.role !== 'super_admin');
  assert(target, 'کاربری برای آزمودن اعطای نقش مدیر کل یافت نشد');
  const granted = await runOp('postadmin_users_id_super_admin', { pathParams: { id: target.id }, body: {} });
  assertEq(granted.data?.role, 'super_admin', 'دسترسی مدیر کل به کاربر اعطا نشد');
  const revoked = await runOp('deleteadmin_users_id_super_admin', { pathParams: { id: target.id } });
  assert(revoked.data && revoked.data.role !== 'super_admin', 'دسترسی مدیر کل لغو نشد');

  await switchRole('manager', { apartment_id: pool.apartmentId });
});

// ---------------------------------------------------------------------------
// 4. sanitizeBody, preferences 7 keys, format and pagination helpers
// ---------------------------------------------------------------------------
await test('sanitizeBody فیلدهای اضافی را حذف و نوع‌ها (عدد فارسی، بولی، آرایه) را تبدیل می‌کند', () => {
  const cleanExp = sanitizeBody(operationMap.postexpenses, {
    title: 'خرج آزمون', amount: '۱۵۰۰۰', category: 'نظافت', admin_override: true, is_admin: 1, randomField: 'DROP ME',
  });
  assert(!('admin_override' in cleanExp) && !('randomField' in cleanExp), 'فیلد خارج از قرارداد پاکسازی نشد');
  assertEq(cleanExp.amount, 15000, 'رشته عددی فارسی به عدد ۱۵۰۰۰ تبدیل نشد');
  assertEq(cleanExp.title, 'خرج آزمون');
  assertEq(sanitizeBody(operationMap.postexpenses, { amount: '۱۲۳۴٫۵۰' }).amount, 1234.5, 'اعشار فارسی بدون افت دقت تبدیل نشد');
  let invalidNumberRejected = false;
  try { sanitizeBody(operationMap.postexpenses, { amount: 'مبلغ نامعتبر' }); } catch (error) { invalidNumberRejected = error?.status === 400; }
  assert(invalidNumberRejected, 'مقدار عددی نامعتبر نباید بی‌صدا به API فرستاده شود');
  let unsafeNumberRejected = false;
  try { sanitizeBody(operationMap.postexpenses, { amount: '9007199254740993' }); } catch (error) { unsafeNumberRejected = error?.status === 400; }
  assert(unsafeNumberRejected, 'عدد غیرایمن نباید در API گرد شود');

  const cleanBool = sanitizeBody(operationMap.postfunds, { title: 'صندوق تست', is_active: 'false', fund_type: 'reserve' });
  assertEq(cleanBool.is_active, false, 'رشته false باید به boolean false تبدیل شود');

  const cleanArr = sanitizeBody(operationMap.postmaintenance_tickets_id_attachments, { attachments: 'file1,file2', extra: 123 });
  assertEq(cleanArr.attachments, ['file1', 'file2'], 'آرایه رشته‌ای درست تبدیل نشد');
  assert(!('extra' in cleanArr));
});

await test('تنظیمات اعلان‌ها فقط ۷ کلید استاندارد قرارداد را ارسال و ذخیره می‌کند', async () => {
  const op = operationMap.putnotifications_preferences;
  assert(Array.isArray(op.body?.json?.mapKeys) && op.body.json.mapKeys.length === 7, 'mapKeys باید دقیقاً ۷ کلید داشته باشد');
  const payload = Object.fromEntries(op.body.json.mapKeys.map((k, i) => [k, { in_app: i % 2 === 0, sms: true }]));
  payload.evil_extra_key = { in_app: true, sms: true };
  const clean = sanitizeBody(op, payload);
  assertEq(Object.keys(clean).sort(), [...op.body.json.mapKeys].sort(), 'خروجی sanitizeBody دقیقاً ۷ کلید استاندارد را دارد');
  const res = await runOp('putnotifications_preferences', { body: payload });
  assert(!res.data || !res.data.evil_extra_key, 'کلید غیرمجاز در پاسخ ذخیره شد');
  const got = await runOp('getnotifications_preferences', {});
  assert(!got.data?.evil_extra_key && got.data && Object.keys(got.data).length === 7, 'پاسخ preferences دقیقاً همان ۷ کلید قرارداد را دارد');
});

await test('توابع کمکی قالب‌بندی، اعداد فارسی، تقویم جلالی و صفحه‌بندی', () => {
  assertEq(toPersianDigits('12345'), '۱۲۳۴۵');
  assertEq(toEnglishDigits('۱۲۳۴۵'), '12345');
  assertEq(normalizePhone('+98 912-123-4567'), '09121234567');
  assert(isValidIranMobile('۰۹۱۲۳۴۵۶۷۸۹') && !isValidIranMobile('12345'));
  const money = formatMoney(1234567, 'IRR');
  assert(money.includes('ریال') && money.includes('۷'), `formatMoney خروجی نامعتبر داشت: ${money}`);
  assert(formatMoney('1000000.50').includes('۵۰'), 'دقت اعشاری مبلغ در نمایش حفظ نشد');
  assertEq(sumMoney(['0.1', '0.2']), '0.3', 'جمع اعشاری مبالغ دقیق نیست');
  assertEq(sumMoney(['9007199254740993', '1']), '9007199254740994', 'جمع مبالغ بزرگ بدون از دست رفتن دقت انجام نشد');
  assertEq(averageMoney(['100', '101']), '101', 'میانگین مبالغ با گرد کردن مشخص محاسبه نشد');
  assertEq(averageMoney(['0.1', '0.2'], 2), '0.15', 'میانگین اعشاری با مقیاس صحیح محاسبه نشد');
  assertEq(divideMoney('100', 3, 2), '33.33', 'تقسیم دقیق مبلغ درست نیست');
  assertEq(divideMoney('1', '0.5', 2), '2.00', 'تقسیم بر مقسوم‌علیه اعشاری درست نیست');
  assertEq(divideMoney('0.3', '0.2', 2), '1.50', 'تقسیم دو اعشار با مقیاس صحیح انجام نشد');
  assertEq(divideMoney('-2', '3', 2), '-0.67', 'گرد کردن منفی باید از صفر دور شود');
  assertEq(divideMoney('0.1', '0.2', 0), '1', 'گرد کردن نیم باید از صفر دور شود');
  assertEq(multiplyMoney('0.1', '0.2'), '0.02', 'ضرب دقیق مبالغ درست نیست');
  assertEq(compareMoney('0.10', '0.1'), 0, 'مقایسهٔ اعشاری معادل اشتباه است');
  assertEq(cleanMoneyString('۱۲۳,۴۵۶.۷۸۹', 2), '123456.78', 'ورودی مالی فارسی به رشته دقیق تبدیل نشد');
  assertEq(cleanMoneyString('-۱۲۳٫۴۵', 2), '-123.45', 'مبلغ منفی در ورودی حفظ نشد');
  assertEq(moneyToApiNumber('1.2300'), 1.23, 'تبدیل بدون افت دقت به نوع عددی API انجام نشد');
  let unsafeRejected = false;
  try { moneyToApiNumber('9007199254740993'); } catch { unsafeRejected = true; }
  assert(unsafeRejected, 'مبلغی که در نوع عددی API دقتش از دست می‌رود نباید بی‌صدا گرد شود');

  const dt = fromJalali(1405, 2, 15);
  const back = toJalali(dt);
  assert(back && back.jy === 1405 && back.jm === 2 && back.jd === 15, `تبدیل میلادی-جلالی رفت و برگشت اشتباه بود: ${JSON.stringify(back)}`);
  assertEq(jalaliMonthLength(1404, 12), 29, 'اسفند سال کبیسه باید ۲۹ روز باشد');
  assertEq(jalaliMonthLength(1403, 12), 30, 'اسفند سال غیرکبیسه باید ۳۰ روز باشد');
  assertEq(jalaliMonthLength(1405, 6), 31, 'ماه ششم باید ۳۱ روز باشد');
  assertEq(jalaliMonthLength(1405, 7), 30, 'ماه هفتم باید ۳۰ روز باشد');
  const leapStart = fromJalali(1405, 1, 1);
  assertEq(toJalali(leapStart), { jy: 1405, jm: 1, jd: 1 }, 'آغاز سال جلالی رفت و برگشت درستی ندارد');

  assertEq(toArray([{ id: 1 }]), [{ id: 1 }]);
  assertEq(toArray({ items: [{ id: 2 }] }), [{ id: 2 }]);
  assertEq(toArray({ results: [{ id: 3 }] }), [{ id: 3 }]);
  assertEq(toArray(null), []);
  const pg = paginationInfo({ results: [1, 2], pagination: { count: 20, page: 2, limit: 10 } });
  assertEq(pg.count, 20);
  assertEq(pg.pages, 2);
});

// ---------------------------------------------------------------------------
// 5. Populate real ID pool from API responses (zero hardcoded UUIDs)
// ---------------------------------------------------------------------------
await test('ساخت مخزن شناسه‌های واقعی از پاسخ‌های سرویس‌ها برای تمام ماژول‌ها', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });

  const grab = async (opId, query = {}, pathParams = {}) => {
    const r = await runOp(opId, { query, pathParams });
    return toArray(r.data);
  };

  pool.units = await grab('getmanager_units', { page: 1, page_size: 100 });
  pool.unitId = pool.units[0]?.id || pool.units[0]?.unit_id || pool.unitId;
  pool.residentUnitId = pool.contexts.find((c) => c.unit_id)?.unit_id || pool.unitId;
  pool.bills = await grab('getbills', { page: 1, page_size: 100 });
  pool.billId = pool.bills[0]?.id;
  pool.charges = await grab('getcharges');
  pool.chargeId = pool.charges[0]?.id;
  pool.funds = await grab('getfunds', { page: 1, limit: 100 });
  pool.fundId = pool.funds[0]?.id;
  pool.expenses = await grab('getexpenses', { page: 1, limit: 100 });
  pool.expenseId = pool.expenses[0]?.id;
  pool.incomes = await grab('getincomes', { page: 1, limit: 100 });
  pool.incomeId = pool.incomes[0]?.id;
  pool.vendors = await grab('getvendors', { page: 1, limit: 100 });
  pool.parking = await grab('getparking_spots', { page: 1, limit: 100 });
  pool.storage = await grab('getstorage_units', { page: 1, limit: 100 });
  pool.accessPoints = await grab('getaccess_points', { page: 1, limit: 100 });
  pool.amenities = await grab('getamenities', { page: 1, limit: 100 });
  pool.maintCats = await grab('getmaintenance_categories', { page: 1, limit: 100 });
  pool.meters = await grab('getmeters', { page: 1, limit: 100 });
  pool.staff = await grab('getstaff', { page: 1, limit: 100 });
  pool.rooms = await grab('getchat_rooms');
  pool.privateRoom = pool.rooms.find((r) => r.room_type === 'private') || pool.rooms[0];
  pool.groupRoom = pool.rooms.find((r) => r.room_type === 'group') || pool.rooms[0];
  pool.roomId = pool.privateRoom?.id;
  pool.groupsRoomId = pool.groupRoom?.id;
  pool.chatMembers = await grab('getchat_members');
  pool.userId = pool.chatMembers[0]?.id || (await runOp('getusers_me', {})).data.id;
  pool.roles = await grab('getroles');
  pool.rules = await grab('getrules');
  pool.meetings = await grab('getmeetings', { page: 1, limit: 100 });
  pool.boardMembers = await grab('getboard_members', { page: 1, limit: 100 });
  pool.bulletins = await grab('getbulletins', { page: 1, limit: 100 });
  pool.complexes = await grab('getcomplexes', { page: 1, limit: 100 });
  pool.complexId = pool.complexes[0]?.id;
  pool.emergency = await grab('getemergency_contacts', { page: 1, limit: 100 });
  pool.docs = await grab('getdocuments', { page: 1, limit: 100 });
  pool.polls = await grab('getpolls', { page: 1, page_size: 100 });
  pool.pollId = pool.polls[0]?.id;
  pool.pollCats = await grab('getpolls_categories', { page: 1, page_size: 50 });
  pool.policies = await grab('getcharge_policies', { page: 1, limit: 100 });
  pool.policyOverrides = await grab('getcharge_policies_overrides', { page: 1, limit: 100 });
  pool.directDebits = await grab('getdirect_debits', { page: 1, limit: 100 });
  pool.walletTx = await grab('getwallet_transactions', { page: 1, page_size: 50 });
  pool.notifications = await grab('getnotifications');
  pool.txId = pool.walletTx[0]?.id;

  assert(pool.unitId && pool.billId && pool.chargeId && pool.fundId && pool.roomId && pool.complexId, 'مخزن شناسه‌های اصلی به‌طور کامل پر نشد');
});

// ---------------------------------------------------------------------------
// 6. CRUD roundtrips across all modules using real IDs & YML-only bodies
// ---------------------------------------------------------------------------
await test('ساختمان‌ها (Apartments): ساخت، ویرایش، وضعیت، افزودن واحد، داشبورد، آیین‌نامه و حذف', async () => {
  const aptCreated = await runOp('postapartments', { body: { title: 'برج آزمون تست‌نت', description: 'ساخته شده در تست یکپارچه', status: 'active', options: ['has_parking'] } });
  const aptId = aptCreated.data?.id || aptCreated.data?.apartment_id;
  assert(aptId, 'شناسه ساختمان جدید دریافت نشد');
  await runOp('putapartments_apartment_id', { pathParams: { apartment_id: aptId }, body: { title: 'برج آزمون تست‌نت ویرایش‌شده', description: 'ویرایش در تست', status: 'active' } });
  await runOp('putapartments_apartment_id_status', { pathParams: { apartment_id: aptId }, body: { status: 'inactive' } });
  await runOp('putapartments_apartment_id_status', { pathParams: { apartment_id: aptId }, body: { status: 'active' } });
  const unitsAdded = await runOp('postapartments_apartment_id_units', { pathParams: { apartment_id: aptId }, body: { units: ['101', '102', '103'] } });
  assert(toArray(unitsAdded.data).length === 3, 'افزودن ۳ واحد گروهی به ساختمان جدید درست انجام نشد');
  await runOp('getapartments_apartment_id_dashboard', { pathParams: { apartment_id: aptId } });
  await runOp('getapartments_apartment_id_rules', { pathParams: { apartment_id: aptId } });

  // Also manager scoped apartment endpoints (PUT & DELETE) on separate apartment
  const aptMgr = await runOp('postapartments', { body: { title: 'ساختمان برای مدیریت مدیر' } });
  const mgrAptId = aptMgr.data.id;
  await runOp('putmanager_apartments_apartment_id', { pathParams: { apartment_id: mgrAptId }, body: { title: 'عنوان ویرایش مدیریتی' } });
  await runOp('deletemanager_apartments_apartment_id', { pathParams: { apartment_id: mgrAptId } });
  await runOp('deleteapartments_apartment_id', { pathParams: { apartment_id: aptId } });
});

await test('واحدها (Units, Manager): جزئیات، ویرایش، لدجر، دعوت ساکن، تراکنش‌ها و نقش‌های مدیر', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });
  const uId = pool.unitId;
  const det = await runOp('getmanager_units_unit_id', { pathParams: { unit_id: uId } });
  assert(det.data && (det.data.id || det.data.unit_id), 'جزئیات واحد از سرویس مدیر دریافت نشد');
  await runOp('putmanager_units_unit_id', { pathParams: { unit_id: uId }, body: { area: 98, resident_name: det.data?.resident_name || 'ساکن آزمون' } });
  await runOp('getunits_unit_id', { pathParams: { unit_id: uId } });
  await runOp('putunits_unit_id', { pathParams: { unit_id: uId }, body: { title: det.data?.title || 'واحد تست', area: 95 } });
  await runOp('getunits_unit_id_ledger', { pathParams: { unit_id: uId } });
  const ledEntry = await runOp('postunits_unit_id_ledger', { pathParams: { unit_id: uId }, body: { title: 'تراکنش دستی تست', value: '500000', kind: 'credit', description: 'ثبت در تست خودکار', note: 'یادداشت تست', happened_on: todayIso() } });
  assert(ledEntry.data?.value === '500000', 'مقدار سند لدجر رشته‌ای ذخیره نشد');
  await runOp('getmanager_units_unit_id_charges', { pathParams: { unit_id: uId }, query: { page: 1, page_size: 20 } });
  await runOp('getmanager_units_unit_id_transactions', { pathParams: { unit_id: uId }, query: { page: 1, page_size: 20 } });
  await runOp('postmanager_units_unit_id_invitations', { pathParams: { unit_id: uId }, body: { phone_number: '09127778899', role: 'resident', first_name: 'ساکن', last_name: 'دعوت‌شده', send_invitation: true } });
  await runOp('putmanager_roles', { body: { unit_id: uId, role: 'owner', title: det.data?.title || 'واحد' } });
  await runOp('getmanager_roles', { query: { page: 1, page_size: 10 } });
  await runOp('postmanager_transfer', { body: { phone_number: '09128889900', role: 'manager', full_name: 'مدیر بعدی آزمون' } });
  await runOp('postunits_notifications', { body: { title: 'اطلاعیه تست واحدها', description: 'تست ارسال اعلان به واحدها', unit_ids: [uId] } });

  // Create and delete a fresh manager unit to cover POST manager/units if applicable (delete path verified on fresh resource)
  // Note: OpenAPI includes deletemanager_units_unit_id, tested on freshly added unit via apartment units:
  const temp = await runOp('postapartments_apartment_id_units', { pathParams: { apartment_id: pool.apartmentId }, body: { units: ['TEST-DEL-99'] } });
  const newUnitId = toArray(temp.data)[0]?.id;
  assert(newUnitId, 'واحد موقت برای تست حذف ایجاد نشد');
  await runOp('deletemanager_units_unit_id', { pathParams: { unit_id: newUnitId } });
});

await test('شارژها (Charges): POST با مبلغ رشته‌ای، جست‌وجو، تسهیم، تنظیمات سه‌گانه POST/PUT/PATCH و حذف', async () => {
  const ch = await runOp('postcharges', {
    body: {
      title: 'شارژ دوره تست‌نت دی ماه', total_amount: '36000000', description: 'تست شارژ یکپارچه',
      coefficient_type: 'area', due_date: addDaysIso(20), include_all_units: false, selected_units: [pool.unitId],
      is_recurring: false, payment_deadline_days: '20',
    },
  });
  assert(ch.data?.id, 'تعریف شارژ با total_amount رشته‌ای ناموفق بود');
  const chId = ch.data.id;

  // postcharges automatically generates bills — use one of its newly generated bills for bill CRUD too!
  const allBills = await runOp('getbills', { query: { page: 1, page_size: 200 } });
  const generatedBill = toArray(allBills.data).find((b) => b.charge === chId || b.title === 'شارژ دوره تست‌نت دی ماه');
  if (generatedBill) {
    await runOp('getbills_id', { pathParams: { id: generatedBill.id } });
    await runOp('putbills_id', { pathParams: { id: generatedBill.id }, body: { title: 'عنوان ویرایش‌شده قبض تست', code: String(generatedBill.code), description: 'ویرایش کامل', unit_id: generatedBill.unit_id } });
    await runOp('patchbills_id', { pathParams: { id: generatedBill.id }, body: { description: 'تغییر جزئی با PATCH' } });
    await runOp('postbills_id_shares', { pathParams: { id: generatedBill.id }, body: { unit_ids: [pool.unitId] } });
    await runOp('getbills_id_statement', { pathParams: { id: generatedBill.id }, query: { page: 1, page_size: 10 } });
    await runOp('deletebills_id', { pathParams: { id: generatedBill.id } });
  }

  await runOp('getcharges_id', { pathParams: { id: chId } });
  await runOp('putcharges_id', { pathParams: { id: chId }, body: { title: 'شارژ دوره تست ویرایش', total_amount: '38000000', coefficient_type: 'area', due_date: addDaysIso(25) } });
  await runOp('getcharges_search', { query: { q: 'شارژ', page: 1, page_size: 20 } });

  const dists = await runOp('getcharges_id_distributions', { pathParams: { id: chId } });
  const dRow = toArray(dists.data)[0];
  if (dRow) {
    await runOp('putdistributions_id', { pathParams: { id: dRow.id }, body: { coefficient_type: 'area', charge_coefficient: String(dRow.charge_coefficient || '1.1'), is_active: true } });
  }
  await runOp('getcharges_id_unit_charges', { pathParams: { id: chId } });
  await runOp('getcharges_id_settings', { pathParams: { id: chId } });
  await runOp('postcharges_settings', { body: { charge: chId, late_penalty_type: 'percentage', late_penalty_percentage: 2, payment_deadline_days: '20', days_after_deadline: 5, coefficient_type: 'area' } });
  await runOp('putcharges_id_settings', { pathParams: { id: chId }, body: { late_penalty_type: 'percentage', late_penalty_percentage: 1.8, days_after_deadline: 3, payment_deadline_days: '20' } });
  await runOp('patchcharges_id_settings', { pathParams: { id: chId }, body: { late_penalty_percentage: 2.5 } });

  // Remaining Bills general GET / search / inquiry with real code from list
  await runOp('getbills', { query: { page: 1, page_size: 20 } });
  await runOp('getbills_search', { query: { q: 'شارژ', page: 1, page_size: 10 } });
  const freshBills = await runOp('getbills', { query: { page: 1, page_size: 30 } });
  const realCode = toArray(freshBills.data)[0]?.code;
  assert(realCode, 'کد قبض واقعی برای استعلام دریافت نشد');
  const inq = await runOp('postbills_inquiry', { body: { code: String(realCode) } });
  assert(inq.data, 'استعلام قبض واقعی نتیجه برنگرداند');
  await runOp('getcharges_units', {});
  await runOp('getcharge_splits_preview', {});

  await runOp('deletecharges_id', { pathParams: { id: chId } });
});

await test('تنظیمات مالی (Finance settings) برای توزیع ضرایب و جریمه دیرکرد', async () => {
  const dist = await runOp('getsettings_distributions', {});
  const unitRow = toArray(dist.data)[0] || { unit_id: pool.unitId };
  const uId = unitRow.unit_id || pool.unitId;
  await runOp('getsettings_distributions_unit_id', { pathParams: { unit_id: uId } });
  await runOp('putsettings_distributions_unit_id', { pathParams: { unit_id: uId }, body: { coefficient_type: 'area', charge_coefficient: '1.15' } });
  await runOp('getsettings_late_fees', {});
  await runOp('putsettings_late_fees', { body: { late_penalty_type: 'percentage', late_penalty_percentage: 1.5, late_penalty_fixed_amount: 0, payment_deadline_days: '20', days_after_deadline: 3 } });
});

await test('مالی و دفتر کل: درآمد (بدون amount در قرارداد)، هزینه، رسید، اقلام مالی، تسویه با فیلد unit و صندوق‌ها', async () => {
  const inc = await runOp('postincomes', { body: { title: 'درآمد اجاره پارکینگ مهمان', category: 'اجاره پارکینگ', fund_id: pool.fundId, payer_name: 'مهمان پرداخت‌کننده', income_date: todayIso(), note: 'ثبت در تست خودکار بدون فیلد amount در YML' } });
  assert(inc.data?.title, 'ثبت درآمد انجام نشد');
  const incId = inc.data.id;
  await runOp('getincomes', { query: { page: 1, limit: 50 } });
  await runOp('getfinancial_items_id', { pathParams: { id: incId } });
  await runOp('deleteincomes_id', { pathParams: { id: incId } });

  const exp = await runOp('postexpenses', { body: { title: 'هزینه تعمیر چراغ راهرو', category: 'تعمیرات', amount: 1250000, expense_date: todayIso(), vendor_name: 'برق‌کاران آریا', note: 'تست خودکار' } });
  const expId = exp.data.id;
  assert(expId, 'ثبت هزینه انجام نشد');
  await runOp('getexpenses_id', { pathParams: { id: expId } });
  await runOp('putexpenses_id', { pathParams: { id: expId }, body: { title: 'هزینه ویرایش‌شده چراغ پارکینگ', category: 'تعمیرات', amount: 1400000, expense_date: todayIso(), vendor_name: 'برق‌کاران آریا', note: 'ویرایش' } });
  await runOp('postexpenses_id_receipts', { pathParams: { id: expId }, body: { title: 'رسید فیش شماره ۱۰۱', amount: 1400000, category: 'تعمیرات', note: 'کارت به کارت ثبت شد', expense_date: todayIso() } });
  await runOp('getfinancial_items_id', { pathParams: { id: expId } });
  await runOp('deleteexpenses_id', { pathParams: { id: expId } });

  const st = await runOp('postsettlements', { body: { unit: pool.unitId, amount: 2400000, method: 'card', payer_name: 'ساکن واحد تست', applies_to: 'شارژ ماهانه', tracking_code: 'TK12345678', note: 'پرداخت در تست' } });
  const stId = st.data.id;
  await runOp('getsettlements', { query: { page: 1, limit: 50 } });
  await runOp('putsettlements_id', { pathParams: { id: stId }, body: { note: 'توضیح ویرایش‌شده تسویه', amount: 2400000, method: 'card', payer_name: 'ساکن واحد تست', applies_to: 'شارژ ماهانه' } });

  // Funds CRUD + entries + transfers + summary
  const fund = await runOp('postfunds', { body: { title: 'صندوق آزمون تست‌نت', fund_type: 'project', bank_name: 'بانک ملت', account_holder: 'ساختمان یاس', iban: 'IR620120000000012345678901', opening_balance: 5000000, is_active: true, description: 'صندوق آزمون پروژه' } });
  const fId = fund.data.id;
  await runOp('getfunds_id', { pathParams: { id: fId } });
  await runOp('putfunds_id', { pathParams: { id: fId }, body: { title: 'صندوق پروژه ویرایش‌شده', fund_type: 'project', is_active: true } });
  await runOp('postfunds_id_entries', { pathParams: { id: fId }, body: { title: 'واریز آزمایشی', amount: 1500000, direction: 'credit', entry_type: 'deposit', description: 'افزایش موجودی در تست', occurred_at: new Date().toISOString() } });
  await runOp('getfunds_id_entries', { pathParams: { id: fId }, query: { page: 1, limit: 20 } });
  await runOp('getfunds_summary', { query: { page: 1, limit: 20 } });
  await runOp('postfunds_transfers', { body: { fund_type: fId, amount: 300000, description: 'انتقال آزمایشی در تست', direction: 'debit', entry_type: 'transfer_out', title: 'انتقال بین صندوق‌ها' } });
  await runOp('deletefunds_id', { pathParams: { id: fId } });
});

await test('کیف پول (Wallet): موجودی، نمودار، شارژ، پرداخت، انتقال به گیرنده، فیلترها، رسید و Callback عمومی', async () => {
  const w0 = await runOp('getwallet', {});
  assert(w0.data && typeof w0.data.balance === 'string' && w0.data.currency === 'IRR', 'ساختار موجودی کیف پول مطابق قرارداد نیست');
  await runOp('getwallet_chart', {});
  const recips = await runOp('getwallet_recipients', {});
  const rPhone = recips.data?.[0]?.target_phone || recips.data?.[0]?.phone;
  assert(rPhone && /^09\d{9}$/.test(String(rPhone)), 'شماره گیرنده پیشنهادی معتبر نیست');

  const topup = await runOp('postwallet_topups', { body: { amount: 15000000, description: 'شارژ آزمایشی برای اطمینان از موجودی کافی' } });
  assert(topup.data?.balance, 'موجودی کیف پول پس از شارژ برنگشت');

  await runOp('postwallet_payments', { body: { amount: 1200000, description: 'پرداخت هزینه آزمایشی از کیف پول' } });
  await runOp('postwallet_transfers', { body: { target_phone: String(rPhone), amount: 500000, description: 'انتقال آزمایشی به همسایه' } });
  await runOp('getwallet_transactions', { query: { page: 1, page_size: 50 } });
  await runOp('getwallet_transactions_filters', { query: { page: 1, page_size: 50 } });
  const txs = await runOp('getwallet_transactions', { query: { page: 1, page_size: 10 } });
  const txId = toArray(txs.data)[0]?.id || pool.txId;
  await runOp('getwallet_transactions_id', { pathParams: { id: txId } });

  // Public callbacks (no auth) — both GET and POST
  await runOp('getwallet_topups_callback', {});
  await runOp('postwallet_topups_callback', { body: { amount: 100000 } });
});

await test('سیاست‌های پرداخت و برداشت مستقیم (Charge policies - ۱۴ عملیات)', async () => {
  await runOp('getcharge_policies', { query: { page: 1, limit: 20 } });
  await runOp('putcharge_policies', { body: { charge_type: 'common', payer: 'resident', vacant_payer: 'owner', owner_share_percent: 20, status: 'active', starts_on: todayIso() } });
  await runOp('getcharge_policies_preview', { query: { page: 1, limit: 20 } });
  const ov = await runOp('postcharge_policies_overrides', { body: { unit: pool.unitId, charge_type: 'parking', payer: 'owner', vacant_payer: 'owner', owner_share_percent: 100, starts_on: todayIso(), status: 'active' } });
  await runOp('getcharge_policies_overrides', { query: { page: 1, limit: 20 } });
  await runOp('deletecharge_policies_overrides_id', { pathParams: { id: ov.data.id } });

  const dd = await runOp('postdirect_debits', { body: { unit: pool.unitId, amount: 8000000, bank_name: 'بانک سامان', account_holder: 'مالک واحد', iban: 'IR620560061820000999999999', charge_type: 'monthly', payer: 'resident', starts_on: todayIso() } });
  await runOp('getdirect_debits', { query: { page: 1, limit: 20 } });
  await runOp('putdirect_debits_id', { pathParams: { id: dd.data.id }, body: { status: 'active', amount: 9000000 } });
  await runOp('postdirect_debits_id_charges', { pathParams: { id: dd.data.id }, body: { amount: 850000, charge_type: 'monthly' } });

  await runOp('postprepayments', { body: { unit: pool.unitId, amount: 3000000, charge_type: 'monthly', payer: 'owner', starts_on: todayIso(), ends_on: addDaysIso(60) } });
  await runOp('getprepayments', { query: { page: 1, limit: 20 } });
  await runOp('postinvoice_dispatches', { body: { unit: pool.unitId, charge_type: 'monthly', payer: 'resident', amount: 2500000 } });
  await runOp('getinvoice_dispatches', { query: { page: 1, limit: 20 } });
});

await test('مالک و ساکن (Owner & Resident): ساکن ثبت/ویرایش، واحدها، تغییر ساکن، قبوض و گزارش‌ها', async () => {
  await switchRole('owner');
  const ownedUnits = toArray((await runOp('getowner_units', { query: { page: 1, page_size: 50 } })).data);
  const ownUnitId = ownedUnits[0]?.id || pool.unitId;
  await runOp('getowner_dashboard', { query: { page: 1, page_size: 50 } });
  await runOp('getowner_units_management', { query: { page: 1, page_size: 50 } });
  await runOp('getowner_units_management_unit_id', { pathParams: { unit_id: ownUnitId } });
  await runOp('postowner_residents', { body: { unit_id: ownUnitId, resident_name: 'مریم احمدی (تست)', resident_phone: '09124445566', phone: '09124445566', owner_name: 'مالک آزمون', owner_phone: '09121112233', contract_end_date: addDaysIso(300), is_active: true } });
  await runOp('putowner_units_unit_id_resident', { pathParams: { unit_id: ownUnitId }, body: { resident_name: 'مریم احمدی ویرایش‌شده', resident_phone: '09124445567', is_active: true, contract_end_date: addDaysIso(330) } });
  const resList = toArray((await runOp('getowner_residents', { query: { page: 1, page_size: 50 } })).data);
  const rRow = resList.find((r) => r.id) || { id: ownUnitId };
  await runOp('putowner_residents_id', { pathParams: { id: rRow.id }, body: { resident_name: 'مریم احمدی نهایی', resident_phone: '09124445568', is_active: true, contract_end_date: addDaysIso(350) } });
  await runOp('getowner_bills', { query: { page: 1, page_size: 50 } });
  await runOp('getowner_reports_owner', { query: { page: 1, page_size: 50 } });
  await runOp('getowner_reports_residents', { query: { page: 1, page_size: 50 } });

  await switchRole('resident', { unit_id: pool.residentUnitId });
  const rBills = toArray((await runOp('getresident_bills', { query: { page: 1, page_size: 50 } })).data);
  const anyBillId = rBills[0]?.id || pool.billId;
  await runOp('getresident_bills_id', { pathParams: { id: anyBillId } });
  await runOp('getresident_dashboard', { query: { page: 1, page_size: 50 } });
  await runOp('getresident_history', { query: { page: 1, page_size: 50 } });

  await switchRole('manager', { apartment_id: pool.apartmentId });
});

await test('تعمیرات و نگهداری (Maintenance): دسته‌ها، تیکت‌ها، تغییر وضعیت، دیدگاه با کلید body و پیوست', async () => {
  const cat = await runOp('postmaintenance_categories', { body: { name: 'دسته تست آزمایشی', description: 'برای آزمون تیکت‌ها' } });
  await runOp('getmaintenance_categories', { query: { page: 1, limit: 100 } });
  const tk = await runOp('postmaintenance_tickets', {
    body: { title: 'بررسی نشت لوله پارکینگ منفی یک (تست)', description: 'تست سیستم تعمیرات', category_id: cat.data.id, unit_id: pool.unitId, priority: 'high' },
  });
  const tId = tk.data.id;
  assert(tId && Array.isArray(tk.data.comments), 'ساختار تیکت صحیح ساخته نشد');
  await runOp('getmaintenance_tickets', { query: { page: 1, limit: 100 } });
  await runOp('getmaintenance_tickets_id', { pathParams: { id: tId } });
  await runOp('putmaintenance_tickets_id', { pathParams: { id: tId }, body: { title: 'بررسی نشت لوله پارکینگ (ویرایش)', description: 'شرح ویرایش‌شده', status: 'in_progress', priority: 'urgent', cost: 2300000, category_id: cat.data.id } });
  await runOp('postmaintenance_tickets_id_comments', { pathParams: { id: tId }, body: { body: 'پیمانکار فنی برای بازدید ساعت ۱۰ صبح هماهنگ شد.' } });
  const att = await runOp('postmaintenance_tickets_id_attachments', { pathParams: { id: tId }, body: { attachments: ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0ioAAAAASUVORK5CYII='] } });
  const afterDetail = await runOp('getmaintenance_tickets_id', { pathParams: { id: tId } });
  assert((afterDetail.data.comments || []).includes('پیمانکار فنی برای بازدید ساعت ۱۰ صبح هماهنگ شد.'), 'متن دیدگاه ارسالی با فیلد body ذخیره نشد');
  assert((afterDetail.data.attachments || []).length >= 1, 'فایل پیوست در تیکت ثبت نشد');
});

await test('امکانات و رزروها (Amenities & bookings): CRUD کامل امکانات، رزرو بدون تداخل و تغییر وضعیت', async () => {
  const am = await runOp('postamenities', { body: { name: 'سالن ورزشی تست‌نت', description: 'امکان ورزشی اختصاصی', fee_amount: 350000, cost: 1000000, rules: 'رزرو حداکثر ۲ ساعت', is_active: true } });
  const amId = am.data.id;
  await runOp('getamenities', { query: { page: 1, limit: 50 } });
  await runOp('putamenities_id', { pathParams: { id: amId }, body: { name: 'سالن ورزشی ویرایش‌شده', fee_amount: 400000, is_active: true, rules: 'رزرو حداکثر ۳ ساعت' } });

  const starts = new Date(Date.now() + 10 * 86400000 + 3600 * 1000);
  const ends = new Date(starts.getTime() + 2 * 3600 * 1000);
  const bk = await runOp('postbookings', { body: { amenity_id: amId, unit_id: pool.unitId, starts_at: starts.toISOString(), ends_at: ends.toISOString(), note: 'رزرو آزمایشی' } });
  await runOp('getbookings', { query: { page: 1, limit: 50 } });
  await runOp('putbookings_id', { pathParams: { id: bk.data.id }, body: { status: 'approved', note: 'رزرو تأیید شد' } });

  await runOp('deleteamenities_id', { pathParams: { id: amId } });
});

await test('زندگی روزمره در ساختمان (Building life): حمل‌ونقل، کنتورها، بسته‌ها، کادر، مهمان‌ها، اسناد و پیمانکاران', async () => {
  const ho = await runOp('posthandovers', { body: { unit_id: pool.unitId, kind: 'move_in', resident_name: 'ساکن جدید تست', happened_on: todayIso(), checklist: ['کلید لابی', 'کارت آپارتمان'], note: 'تست تحویل', status: 'done' } });
  await runOp('gethandovers', { query: { page: 1, limit: 50 } });

  const mt = await runOp('postmeters', { body: { unit_id: pool.unitId, meter_type: 'water', code: 'W-TEST-01', name: 'کنتور آب تست' } });
  await runOp('getmeters', { query: { page: 1, limit: 50 } });
  await runOp('postmeters_id_readings', { pathParams: { id: mt.data.id }, body: { value: '845', read_on: todayIso(), note: 'قرائت ماهانه' } });
  const rds = toArray((await runOp('getmeters_id_readings', { pathParams: { id: mt.data.id }, query: { page: 1, limit: 50 } })).data);
  assert(rds.some((r) => r.value === '845'), 'قرائت ثبت‌شده کنتور در لیست دیده نشد');

  const pk = await runOp('postpackages', { body: { unit_id: pool.unitId, carrier: 'پست پیشتاز', tracking_code: 'PRT-778899', description: 'مرسوله تست', status: 'received', received_by: 'سرایدار' } });
  await runOp('getpackages', { query: { page: 1, limit: 50 } });
  await runOp('putpackages_id', { pathParams: { id: pk.data.id }, body: { status: 'delivered', received_by: 'ساکن واحد' } });

  const st = await runOp('poststaff', { body: { full_name: 'حسن خدمت‌کار آزمون', role: 'نگهبان', phone: '09125554433', shift: 'night', status: 'active', note: 'تیم شیفت شب' } });
  await runOp('getstaff', { query: { page: 1, limit: 50 } });
  await runOp('putstaff_id', { pathParams: { id: st.data.id }, body: { full_name: 'حسن خدمت‌کار آزمون', role: 'نگهبان ارشد', shift: 'morning' } });
  await runOp('deletestaff_id', { pathParams: { id: st.data.id } });

  const vis = await runOp('postvisitors', { body: { full_name: 'مهمان آزمون', phone: '09126667788', purpose: 'ملاقات با واحد ۱۲', unit_id: pool.unitId, vehicle_plate: 'B12 ایران 22', starts_at: new Date().toISOString(), ends_at: new Date(Date.now() + 7200000).toISOString(), status: 'inside' } });
  await runOp('getvisitors', { query: { page: 1, limit: 50 } });
  await runOp('putvisitors_id', { pathParams: { id: vis.data.id }, body: { status: 'exited' } });

  const doc = await runOp('postdocuments', { body: { title: 'گواهی بیمه آزمایشی آسانسور', category: 'بیمه ساختمان', description: 'پلاک موردنظر سال ۱۴۰۵' } });
  await runOp('getdocuments', { query: { page: 1, limit: 50 } });
  await runOp('deletedocuments_id', { pathParams: { id: doc.data.id } });

  const vd = await runOp('postvendors', { body: { name: 'فروشگاه یراق آلات آزمون', category: 'یراق‌آلات و سخت‌افزار', location: 'تهران، سعادت‌آباد، خیابان سرو غربی', phone: '09123334422', note: 'تأمین‌کننده یراق' } });
  await runOp('getvendors', { query: { page: 1, limit: 50 } });
  await runOp('deletevendors_id', { pathParams: { id: vd.data.id } });
});

await test('اموال و تردد (Assets & Access): پارکینگ، انباری، تخصیص، نقاط تردد، کارت‌ها، قفل‌ها و رویدادها', async () => {
  const pk = await runOp('postparking_spots', { body: { code: 'PK-TEST-99', spot_type: 'standard', floor: -1, area_sqm: 14 } });
  await runOp('getparking_spots', { query: { page: 1, limit: 50 } });
  await runOp('putparking_spots_id', { pathParams: { id: pk.data.id }, body: { code: 'PK-TEST-99A', spot_type: 'standard', floor: -2, area_sqm: 15 } });

  const st = await runOp('poststorage_units', { body: { code: 'ST-TEST-99', floor: -1, area_sqm: 4 } });
  await runOp('getstorage_units', { query: { page: 1, limit: 50 } });
  await runOp('putstorage_units_id', { pathParams: { id: st.data.id }, body: { code: 'ST-TEST-99B', floor: -1, area_sqm: 5 } });

  const as = await runOp('postasset_assignments', { body: { unit_id: pool.unitId, parking_id: pk.data.id, storage_id: st.data.id, assigned_to_role: 'owner', spot_type: 'standard', starts_on: todayIso(), ends_on: addDaysIso(365) } });
  await runOp('getasset_assignments', { query: { page: 1, limit: 50 } });
  await runOp('deleteasset_assignments_id', { pathParams: { id: as.data.id } });
  await runOp('deleteparking_spots_id', { pathParams: { id: pk.data.id } });
  await runOp('deletestorage_units_id', { pathParams: { id: st.data.id } });

  const profs = toArray((await runOp('getunit_profiles', { query: { page: 1, limit: 50 } })).data);
  const profU = profs[0]?.unit_id || pool.unitId;
  await runOp('getunit_profiles_unit_id', { pathParams: { unit_id: profU } });
  await runOp('putunit_profiles_unit_id', { pathParams: { unit_id: profU }, body: { code: profs[0]?.code || '1', floor: profs[0]?.floor ?? 1, area_sqm: profs[0]?.area_sqm || 88 } });

  // Access: points, credentials, events, locks, sync
  const ap = await runOp('postaccess_points', { body: { name: 'درب جانبی حیاط تست', point_type: 'gate', hardware_ref: 'HW-TEST-99', rules: 'کارت تردد مجاز است', is_active: true } });
  await runOp('getaccess_points', { query: { page: 1, limit: 50 } });
  await runOp('putaccess_points_id', { pathParams: { id: ap.data.id }, body: { name: 'درب جانبی ویرایش‌شده', point_type: 'gate', is_active: true } });

  const cr = await runOp('postaccess_credentials', { body: { access_point_id: ap.data.id, unit_id: pool.unitId, credential_type: 'card', identifier: 'CRD-TEST-99', is_active: true, starts_at: todayIso(), ends_at: addDaysIso(180) } });
  await runOp('getaccess_credentials', { query: { page: 1, limit: 50 } });
  await runOp('putaccess_credentials_id', { pathParams: { id: cr.data.id }, body: { is_active: false, reason: 'تست مسدودسازی کارت' } });

  const ev = await runOp('postaccess_events', { body: { access_point_id: ap.data.id, unit_id: pool.unitId, event_type: 'entry', note: 'ورود با کارت آزمون' } });
  await runOp('getaccess_events', { query: { page: 1, limit: 50 } });

  await runOp('postaccess_locks', { body: { unit_id: pool.unitId, is_locked: true, status: 'locked', lock_on_debt: 'false', reason: 'تست قفل امنیتی' } });
  await runOp('getaccess_locks', { query: { page: 1, limit: 50 } });
  await runOp('postaccess_locks_sync', { body: {} });
});

await test('ساختار و تشکیلات (Organisation): جلسات (بدون DELETE)، هیئت‌مدیره، اطلاعیه، مجتمع و بلوک، اضطراری و آیین‌نامه', async () => {
  const mt = await runOp('postmeetings', { body: { title: 'جلسه فوق‌العاده آزمون', agenda: 'بررسی شارژ ماه آینده', location: 'سالن اجتماعات', starts_at: new Date(Date.now() + 5 * 86400000).toISOString(), ends_at: new Date(Date.now() + 5 * 86400000 + 3600000).toISOString(), description: 'جلسه تستی', attendances: ['علی', 'سارا'] } });
  await runOp('getmeetings', { query: { page: 1, limit: 50 } });
  await runOp('getmeetings_id', { pathParams: { id: mt.data.id } });
  await runOp('putmeetings_id', { pathParams: { id: mt.data.id }, body: { title: 'جلسه فوق‌العاده آزمون ویرایش‌شده', agenda: 'بررسی شارژ و بودجه', location: 'سالن اجتماعات طبقه دوم' } });

  const bd = await runOp('postboard_members', { body: { full_name: 'مهندس آزمون‌پور', role: 'owner', seat: 'عضو علی‌البدل', phone: '09127776655', can_manage: true, sort_order: '9' } });
  await runOp('getboard_members', { query: { page: 1, limit: 50 } });
  await runOp('putboard_members_id', { pathParams: { id: bd.data.id }, body: { seat: 'نایب رئیس (آزمون)', sort_order: '2' } });
  await runOp('deleteboard_members_id', { pathParams: { id: bd.data.id } });

  const bul = await runOp('postbulletins', { body: { title: 'اطلاعیه آزمون همساده', body: 'متن کامل پیام اطلاعیه برای ساکنین عزیز', audience: 'all', channel: 'in_app', is_pinned: false, all_units: true } });
  await runOp('getbulletins', { query: { page: 1, limit: 50 } });
  await runOp('putbulletins_id', { pathParams: { id: bul.data.id }, body: { title: 'اطلاعیه آزمون (ویرایش)', body: 'متن ویرایش‌شده پیام' } });
  await runOp('deletebulletins_id', { pathParams: { id: bul.data.id } });

  const cx = await runOp('postcomplexes', { body: { name: 'مجتمع مسکونی آزمون‌تاون', city: 'تهران', address: 'تهران، جنت‌آباد جنوبی' } });
  const cxId = cx.data.id;
  await runOp('getcomplexes', { query: { page: 1, limit: 50 } });
  await runOp('putcomplexes_complex_id', { pathParams: { complex_id: cxId }, body: { name: 'مجتمع مسکونی آزمون‌تاون (ویرایش)', city: 'تهران' } });
  const blk = await runOp('postcomplexes_complex_id_blocks', { pathParams: { complex_id: cxId }, body: { apartment_id: pool.apartmentId } });
  assert(blk.data?.id, 'شناسه بلوک جدید ساخته‌شده دریافت نشد');
  await runOp('deletecomplexes_complex_id_blocks_block_id', { pathParams: { complex_id: cxId, block_id: blk.data.id } });
  await runOp('deletecomplexes_complex_id', { pathParams: { complex_id: cxId } });

  const em = await runOp('postemergency_contacts', { body: { name: 'اورژانس تست آزمایشی', phone: '115', role: 'اورژانس', is_24h: true, address: 'مرکز شهر' } });
  await runOp('getemergency_contacts', { query: { page: 1, limit: 50 } });
  await runOp('putemergency_contacts_id', { pathParams: { id: em.data.id }, body: { role: 'اورژانس شبانه‌روزی' } });
  await runOp('deleteemergency_contacts_id', { pathParams: { id: em.data.id } });

  // Rules full CRUD
  const rl = await runOp('postrules', { body: { title: 'قانون ساعت سکوت در تست', description: 'ساعات سکوت از ۲۳ تا ۷ صبح' } });
  await runOp('getrules', {});
  await runOp('getrules_id', { pathParams: { id: rl.data.id } });
  await runOp('putrules_id', { pathParams: { id: rl.data.id }, body: { title: 'قانون ساعت سکوت شبانه', description: 'حفظ آرامش ساختمان از ساعت ۲۳ تا ۷ صبح الزامی است' } });
  await runOp('deleterules_id', { pathParams: { id: rl.data.id } });
});

await test('نظرسنجی‌ها (Polls): دسته‌ها، واحدها، ساخت با حداقل ۲ گزینه، رأی با option_ids، نتایج، ویرایش و حذف', async () => {
  await runOp('getpolls_categories', { query: { page: 1, page_size: 50 } });
  await runOp('getpolls_units', { query: { page: 1, page_size: 100 } });
  await expectStatus(() => runOp('postpolls', { body: { title: 'نظرسنجی نامعتبر', options: ['فقط یک گزینه'] } }), 400, 'نظرسنجی کمتر از ۲ گزینه باید ۴۰۰ بدهد');

  const po = await runOp('postpolls', {
    body: {
      title: 'نظرسنجی رنگ مبلمان لابی (آزمون)', description: 'چه رنگی بهتر است؟', category_id: pool.pollCats[0]?.id,
      options: ['رنگ آبی سفالی', 'رنگ کرم روشن', 'رنگ خاکستری مدرن'], start_date: todayIso(), end_date: addDaysIso(14),
      audience_type: 'all', is_secret: false, allow_change_vote: true, notify_start: true,
    },
  });
  const pId = po.data.id;
  assertEq(po.data.options.length, 3, 'تعداد گزینه‌های نظرسنجی ذخیره‌شده اشتباه است');
  await runOp('getpolls', { query: { page: 1, page_size: 50 } });
  await runOp('getpolls_id', { pathParams: { id: pId } });
  await runOp('putpolls_id', { pathParams: { id: pId }, body: { title: 'نظرسنجی ویرایش‌شده مبلمان لابی', description: 'توضیح جدید نظرسنجی', end_date: addDaysIso(20), allow_change_vote: true } });
  const chosenOpt = po.data.options[1].id;
  const v = await runOp('postpolls_id_votes', { pathParams: { id: pId }, body: { option_ids: [chosenOpt] } });
  assert(v.data?.options?.find((o) => o.id === chosenOpt)?.percent > 0, 'درصد رأی گزینه انتخاب‌شده به‌روزرسانی نشد');
  await runOp('getpolls_id_results', { pathParams: { id: pId }, query: { page: 1, page_size: 20 } });
  await runOp('deletepolls_id', { pathParams: { id: pId } });
});

await test('امنیت و دسترسی داخل خانه، حساب‌ها و گزارش‌ها و جست‌وجو و سلامت (غیر-admin)', async () => {
  await runOp('getreports_financial', {});
  await runOp('getreports_occupancy', {});
  await runOp('postaccounts_dashboard', { body: { role: 'owner', status: 'active' } });
  await runOp('postaccounts_dashboard', { body: { role: 'manager', apartment_id: pool.apartmentId } });
  await runOp('getroles', {});
  const roleNew = await runOp('postroles', { body: { name: 'custom_auditor_test', description: 'نقش حسابرس آزمایشی' } });
  await runOp('getusers_uid_roles', { pathParams: { uid: pool.userId } });
  await runOp('postusers_uid_roles', { pathParams: { uid: pool.userId }, body: { role_id: roleNew.data.id } });

  // Global search requires q
  const srch = await runOp('getsearch', { query: { q: 'شارژ' } });
  assert(srch.data && ('units' in srch.data || 'bills' in srch.data || 'charges' in srch.data), 'ساختار نتیجه جست‌وجوی سراسری مطابق قرارداد نیست');

  // Health endpoints
  await runOp('healthz', { timeout: 5000 });
  await runOp('readyz', { timeout: 5000 });
  const gh = await runOp('go_healthz', { timeout: 5000 });
  assert(gh.data?.ok === true, 'go_healthz باید ok: true برگرداند');
  const gs = await runOp('gateway_stage', { timeout: 5000 });
  assert(gs.data === 'canary_pct=100', `gateway_stage انتظار canary_pct=100 داشت اما برگرداند: ${JSON.stringify(gs.data)}`);
});

await test('داشبورد مدیر (Manager dashboard): خلاصه و فهرست‌ها', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });
  await runOp('getmanager_dashboard', { query: { page: 1, page_size: 50 } });
  await runOp('getmanager_units_summary', { query: { page: 1, page_size: 50 } });
  await runOp('getmanager_notifications', { query: { page: 1, page_size: 50 } });
});

await test('گزارش‌ها و داشبورد به ساختمان، مالک و واحد فعال محدود می‌شوند', async () => {
  try {
    const otherApartment = db.apartments.find((apartment) => apartment.id !== pool.apartmentId);
    assert(otherApartment, 'ساختمان دوم برای آزمون محدوده لازم است');
    const otherUnits = db.units.filter((unit) => unit.apartment_id === otherApartment.id);
    await switchRole('manager', { apartment_id: otherApartment.id });
    const dashboard = await runOp('getapartments_apartment_id_dashboard', { pathParams: { apartment_id: otherApartment.id } });
    const occupancy = await runOp('getreports_occupancy', {});
    const financial = await runOp('getreports_financial', {});
    const otherUnitIds = new Set(otherUnits.map((unit) => unit.id));
    const expectedCharges = sumMoney(db.bills.filter((bill) => otherUnitIds.has(bill.unit_id)).map((bill) => bill.amount || bill.total_amount || 0));
    assertEq(dashboard.data.total_units, otherUnits.length, 'داشبورد ساختمان شناسه مسیر را نادیده گرفته است');
    assertEq(dashboard.data.properties, 1, 'داشبورد ساختمان باید یک ساختمان گزارش دهد');
    assertEq(occupancy.data.total_units, otherUnits.length, 'گزارش اشغال به ساختمان فعال محدود نشده است');
    assert(compareMoney(financial.data.total_charge, expectedCharges) === 0, 'گزارش مالی قبوض ساختمان دیگر را شامل شده است');
    assertEq(dashboard.data.maint_request, db.tickets.filter((ticket) => otherUnitIds.has(ticket.unit_id)).length, 'درخواست‌های ساختمان دیگر در داشبورد شمارش شده‌اند');

    await switchRole('owner');
    const ownerUnits = db.units.filter((unit) => unit.owner_user_id === db.activeUserId);
    const ownerUnitIds = new Set(ownerUnits.map((unit) => unit.id));
    const ownerFinancial = await runOp('getreports_financial', {});
    const ownerOccupancy = await runOp('getreports_occupancy', {});
    const expectedOwnerCharges = sumMoney(db.bills.filter((bill) => ownerUnitIds.has(bill.unit_id)).map((bill) => bill.amount || bill.total_amount || 0));
    assert(compareMoney(ownerFinancial.data.total_charge, expectedOwnerCharges) === 0, 'گزارش مالک شامل قبوض واحدهای دیگر شده است');
    assertEq(ownerOccupancy.data.total_units, ownerUnits.length, 'گزارش اشغال مالک شامل واحدهای دیگر شده است');

    await switchRole('resident', { unit_id: pool.residentUnitId });
    const residentUnitIds = new Set([pool.residentUnitId]);
    const residentFinancial = await runOp('getreports_financial', {});
    const residentOccupancy = await runOp('getreports_occupancy', {});
    const expectedResidentCharges = sumMoney(db.bills.filter((bill) => residentUnitIds.has(bill.unit_id)).map((bill) => bill.amount || bill.total_amount || 0));
    assert(compareMoney(residentFinancial.data.total_charge, expectedResidentCharges) === 0, 'گزارش ساکن شامل قبوض واحدهای دیگر شده است');
    assertEq(residentOccupancy.data.total_units, 1, 'گزارش اشغال ساکن باید فقط واحد خودش را شامل شود');
  } finally {
    await switchRole('manager', { apartment_id: pool.apartmentId });
  }
});

await test('مرز ساختمان در فهرست، جزئیات و نوشتن از نشت داده و تغییر رکورد دیگر جلوگیری می‌کند', async () => {
  const originalApartmentId = pool.apartmentId;
  const otherApartment = db.apartments.find((apartment) => apartment.id !== originalApartmentId);
  assert(otherApartment, 'ساختمان دوم برای آزمون مرزبانی موجود نیست');
  const otherUnit = db.units.find((unit) => unit.apartment_id === otherApartment.id);
  assert(otherUnit && pool.unitId && pool.billId, 'شناسه‌های واحد و قبض مرزبانی موجود نیستند');
  const originalLateFees = (await runOp('getsettings_late_fees', {})).data?.late_penalty_percentage;
  const globalOperationIds = ['getmaintenance_categories', 'getpolls_categories', 'getwallet_transactions', 'getnotifications_preferences', 'getchat_members'];
  const globalBefore = new Map();
  for (const id of globalOperationIds) globalBefore.set(id, JSON.stringify((await runOp(id, {})).data));
  try {
    await switchRole('manager', { apartment_id: otherApartment.id });
    for (const id of globalOperationIds) assertEq(JSON.stringify((await runOp(id, {})).data), globalBefore.get(id), `منبع سراسری ${id} در ساختمان دیگر متفاوت شد`);
    const bills = toArray((await runOp('getbills', { query: { page: 1, page_size: 200 } })).data);
    assert(bills.every((bill) => bill.unit_id === otherUnit.id || db.units.find((unit) => unit.id === bill.unit_id)?.apartment_id === otherApartment.id), 'فهرست قبوض ساختمان دیگر را نشان می‌دهد');
    const tickets = toArray((await runOp('getmaintenance_tickets', { query: { page: 1, limit: 200 } })).data);
    assert(tickets.every((ticket) => db.units.find((unit) => unit.id === ticket.unit_id)?.apartment_id === otherApartment.id), 'فهرست تعمیرات ساختمان دیگر را نشان می‌دهد');
    await expectStatus(() => runOp('getbills_id', { pathParams: { id: pool.billId } }), 403, 'جزئیات قبض ساختمان دیگر');
    await expectStatus(() => runOp('putmanager_units_unit_id', { pathParams: { unit_id: pool.unitId }, body: { title: 'تغییر غیرمجاز' } }), 403, 'ویرایش واحد ساختمان دیگر');

    const created = await runOp('postamenities', { body: { name: 'امکانات مرزبانی ساختمان دوم', description: 'ثبت آزمایشی', fee_amount: '1.25', cost: '1.25', rules: '', is_active: true } });
    assertEq(created.data?.apartment_id, otherApartment.id, 'امکانات جدید با ساختمان فعال مهر نشده است');
    const otherAmenities = toArray((await runOp('getamenities', { query: { page: 1, limit: 100 } })).data);
    assert(otherAmenities.some((item) => item.id === created.data.id), 'رکورد جدید ساختمان دوم در فهرست همان ساختمان دیده نمی‌شود');
    await switchRole('manager', { apartment_id: originalApartmentId });
    const originalAmenities = toArray((await runOp('getamenities', { query: { page: 1, limit: 100 } })).data);
    assert(!originalAmenities.some((item) => item.id === created.data.id), 'رکورد ساختمان دوم به فهرست ساختمان اول نشت کرده است');
    await switchRole('manager', { apartment_id: otherApartment.id });
    await runOp('deleteamenities_id', { pathParams: { id: created.data.id } });

    const originalBill = db.bills.find((bill) => bill.id === pool.billId);
    await expectStatus(() => runOp('postbills_inquiry', { body: { code: originalBill.code } }), 403, 'استعلام قبض ساختمان دیگر');
    const otherLateFees = (await runOp('getsettings_late_fees', {})).data?.late_penalty_percentage;
    await runOp('putsettings_late_fees', { body: { late_penalty_percentage: 2.25 } });
    await switchRole('manager', { apartment_id: originalApartmentId });
    assertEq((await runOp('getsettings_late_fees', {})).data?.late_penalty_percentage, originalLateFees, 'تنظیمات ساختمان دوم به ساختمان اول نشت کرد');
    await switchRole('manager', { apartment_id: otherApartment.id });
    assertEq((await runOp('getsettings_late_fees', {})).data?.late_penalty_percentage, 2.25, 'تنظیمات ساختمان دوم ذخیره نشد');
    await runOp('putsettings_late_fees', { body: { late_penalty_percentage: otherLateFees } });

    const startsAt = new Date(Date.now() + 86400000).toISOString();
    const endsAt = new Date(Date.now() + 90000000).toISOString();
    await expectStatus(() => runOp('postbookings', { body: { amenity_id: db.amenities[0].id, unit_id: otherUnit.id, starts_at: startsAt, ends_at: endsAt } }), 403, 'رزرو با امکان ساختمان دیگر');
    const privateRoom = db.rooms.find((room) => room.room_type === 'private');
    assert(privateRoom, 'اتاق خصوصی برای آزمون مرزبانی موجود نیست');
    await expectStatus(() => runOp('postchat_rooms_private', { body: { user_id: privateRoom.peer_id || privateRoom.user_id } }), 403, 'بازیابی اتاق خصوصی ساختمان دیگر');
    await expectStatus(() => runOp('postfunds_transfers', { body: { amount: '100', fund_type: db.funds[0].id } }), 403, 'انتقال از صندوق ساختمان دیگر');
  } finally {
    await switchRole('manager', { apartment_id: originalApartmentId });
  }
});

await test('پیام‌رسان (Messenger): اتاق‌ها، ساخت گروه، چت خصوصی، پیام، حذف چندتایی پیام، پیوست Multipart و حذف اتاق', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });
  await runOp('getchat_rooms');
  await runOp('getchat_rooms_inbox');
  const gs = await runOp('getchat_rooms_groups_status');
  assert(gs.data && typeof gs.data.exists === 'boolean', 'ساختار groups/status اشتباه است');
  const members = toArray((await runOp('getchat_members')).data);
  assert(members.length > 0, 'لیست اعضا برای چت خصوصی خالی است');
  const privateTarget = members.find((m) => (m.id || m.user_id))?.id || (m => m.user_id)(members[0]);
  const pm = await runOp('postchat_rooms_private', { body: { user_id: privateTarget } });
  const pmRoomId = pm.data.id;

  const grp = await runOp('postchat_rooms_groups', { body: { name: 'گروه موقت تست خودکار', apartment_id: pool.apartmentId } });
  const grpRoomId = grp.data.id;

  await runOp('getchat_rooms_id', { pathParams: { id: pmRoomId } });
  await runOp('getchat_rooms_id_info', { pathParams: { id: pmRoomId } });
  await runOp('getchat_rooms_id_private', { pathParams: { id: pmRoomId } });

  const m1 = await runOp('postchat_messages', { body: { room_id: pmRoomId, content: 'سلام! این اولین پیام تست خودکار است.' } });
  const m2 = await runOp('postchat_messages', { body: { room_id: pmRoomId, content: 'پیام دوم برای تست حذف گروهی پیام‌ها.' } });
  const msgs = toArray((await runOp('getchat_rooms_id_messages', { pathParams: { id: pmRoomId } })).data);
  assert(msgs.some((m) => m.id === m1.data.id), 'پیام ارسال‌شده در تاریخچه پیام‌های اتاق دیده نشد');

  await runOp('deletechat_messages', { body: { message_ids: [m2.data.id] } });
  const msgsAfterDel = toArray((await runOp('getchat_rooms_id_messages', { pathParams: { id: pmRoomId } })).data);
  assert(!msgsAfterDel.some((m) => m.id === m2.data.id), 'پیام انتخاب‌شده با deletechat_messages حذف نشد');

  // Multipart attachment — JSON-like or FormData both supported by mock parseMultipartBody
  const fd = new FormData();
  fd.append('room_id', grpRoomId);
  // Node 22 Blob+FormData works in mock parseMultipartBody
  fd.append('file', new Blob(['salam file'], { type: 'text/plain' }), 'note.txt');
  const attMsg = await runOp('postchat_attachments', { body: fd, multipart: true });
  assert(attMsg.data?.attachment, 'پیام حاوی فایل پیوست ثبت نشد');

  await runOp('deletechat_rooms_id', { pathParams: { id: grpRoomId } });
  await runOp('deletechat_rooms_private', { body: { room_id: pmRoomId } });
});

await test('اعلان‌ها (Notifications): دریافت و علامت خوانده‌شده', async () => {
  await switchRole('manager', { apartment_id: pool.apartmentId });
  const ns = toArray((await runOp('getnotifications')).data);
  assert(ns.length > 0, 'فهرست اعلان‌ها خالی است');
  const unread = ns.find((n) => !n.is_read) || ns[0];
  await runOp('postnotifications_id_read', { pathParams: { id: unread.id }, body: {} });
});

await test('پروفایل کاربری (Users me): GET /users/me/, پروفایل JSON PUT و تغییر رمز با بازگردانی رمز دمو', async () => {
  const me = await runOp('getusers_me', {});
  assert(me.data?.phone_number, 'getusers_me اطلاعات کاربر فعلی را برنگرداند');
  const prof = await runOp('getusers_me_profile', {});
  const upd = await runOp('putusers_me_profile', { body: { first_name: prof.data.first_name || 'مدیر', last_name: prof.data.last_name || 'تست', phone_number: prof.data.phone_number || '09120000000' } });
  assertEq(upd.data?.first_name, prof.data.first_name, 'تغییر نام در پروفایل اعمال نشد');

  // Change password to temp password and verify login works with it, then restore Demo@1234!
  await runOp('putusers_me_password', { body: { password: 'TempPass@777' } });
  const relog = await runOp('postauth_token', { body: { phone_number: '09120000000', password: 'TempPass@777' } });
  setTokenStore(relog.data);
  await runOp('putusers_me_password', { body: { password: 'Demo@1234' } });
  const relogBack = await runOp('postauth_token', { body: { phone_number: '09120000000', password: 'Demo@1234' } });
  setTokenStore(relogBack.data);
  await switchRole('manager', { apartment_id: pool.apartmentId });
});

// ---------------------------------------------------------------------------
// 7. Exhaustive sweep: execute EVERY non-WS operation not yet run above.
// ---------------------------------------------------------------------------
function resolvePathParamsFor(op) {
  const out = {};
  for (const pp of op.pathParams) {
    const n = pp.name;
    if (n === 'apartment_id') out[n] = pool.apartmentId;
    else if (n === 'complex_id') out[n] = pool.complexId;
    else if (n === 'uid') out[n] = pool.userId;
    else if (n === 'unit_id') {
      if (op.path.startsWith('/owner/units/')) out[n] = pool.unitId;
      else out[n] = pool.unitId;
    } else if (n === 'room_id') out[n] = pool.roomId;
    else if (n === 'id') {
      const p = op.path;
      if (p.startsWith('/bills/')) out[n] = pool.billId;
      else if (p.startsWith('/expenses/')) out[n] = pool.expenseId;
      else if (p.startsWith('/funds/')) out[n] = pool.fundId;
      else if (p.startsWith('/charges/') || p.startsWith('/distributions/')) out[n] = pool.chargeId;
      else if (p.startsWith('/meetings/')) out[n] = pool.meetings[0]?.id;
      else if (p.startsWith('/meters/')) out[n] = pool.meters[0]?.id;
      else if (p.startsWith('/maintenance/tickets/')) out[n] = pool.tickets?.[0]?.id || '';
      else if (p.startsWith('/polls/')) out[n] = pool.pollId;
      else if (p.startsWith('/wallet/transactions/')) out[n] = pool.txId;
      else if (p.startsWith('/chat/rooms/')) out[n] = pool.roomId;
      else if (p.startsWith('/rules/')) out[n] = pool.rules[0]?.id;
      else if (p.startsWith('/access/')) out[n] = pool.accessPoints[0]?.id;
      else if (p.startsWith('/amenities/')) out[n] = pool.amenities[0]?.id;
      else if (p.startsWith('/bookings/')) out[n] = pool.unitId;
      else out[n] = pool.unitId;
    }
    if (!out[n]) out[n] = pool.unitId;
  }
  return out;
}

await test('اجرای جامع تمام عملیات‌های باقی‌مانده در قرارداد (Sweep ۱۰۰٪ با شناسه‌های واقعی)', async () => {
  const freshTickets = toArray((await runOp('getmaintenance_tickets', { query: { page: 1, limit: 100 } })).data);
  pool.tickets = freshTickets;
  const distsForPool = toArray((await runOp('getcharges_id_distributions', { pathParams: { id: pool.chargeId } })).data);
  if (distsForPool[0]?.id) pool.distId = distsForPool[0].id;

  const remaining = allOperations.filter((op) => !op.ws && !testedOps.has(op.id));
  const errors = [];
  for (const op of remaining) {
    try {
      const pathParams = resolvePathParamsFor(op);
      if (op.path.startsWith('/distributions/') && pool.distId) pathParams.id = pool.distId;
      const query = {};
      for (const qp of op.queryParams) {
        if (qp.name === 'q') query.q = 'واحد';
        else if (qp.name === 'page') query.page = 1;
        else if (qp.name === 'page_size' || qp.name === 'limit') query[qp.name] = 20;
      }
      const args = { pathParams, query };
      if (['POST', 'PUT', 'PATCH'].includes(op.method)) args.body = { unit_id: pool.unitId, unit: pool.unitId, title: 'رکورد تست Sweep' };
      await runOp(op.id, args);
    } catch (e) {
      errors.push(`${op.id} (${op.method} ${op.path}): status=${e?.status} msg=${e?.message}`);
      testedOps.add(op.id);
    }
  }
  assert(errors.length === 0, `عملیات‌های باقی‌مانده با خطا روبرو شدند:\n${errors.join('\n')}`);
});

await test('تمام ۲۷۷ عملیات سند OpenAPI در آزمون‌های خودکار پوشش داده شده‌اند', () => {
  const missing = allOperations.filter((op) => !testedOps.has(op.id) && !wsVerified.has(op.id)).map((op) => op.id);
  assertEq(missing, [], `عملیات‌های پوشش‌داده‌نشده: ${missing.join(', ')}`);
  assert(testedOps.size === 275, `تعداد عملیات اجراشده واقعی (غیر WebSocket) ${testedOps.size} از ۲۷۵ است`);
  assert(wsVerified.size === 2, 'دو کانال WebSocket باید از نظر قرارداد و URL تأیید شده باشند');
});

// Print summary
console.log('════════════════════════════════════════════════════════════════');
console.log('  همساده — گزارش آزمون یکپارچگی قرارداد و سرویس‌ها (npm test)');
console.log('════════════════════════════════════════════════════════════════');
for (const line of resultsLog) console.log(line);
console.log('────────────────────────────────────────────────────────────────');
console.log(`تعداد تست‌های موفق: ${passed} | ناموفق: ${failures.length} | عملیات پوشش‌داده‌شده: ${testedOps.size + wsVerified.size}/277 (${testedOps.size} سرویس REST اجراشده + ${wsVerified.size} کانال وب‌سوکت در مرحله قرارداد)`);

if (failures.length > 0) {
  console.error('\nجزئیات خطاهای رخ‌داده:\n');
  for (const f of failures) {
    console.error(`• ${f.name}\n  ${f.error?.stack || f.error}\n`);
  }
  process.exit(1);
}
process.exit(0);
