// Temporary, replaceable development adapter derived exclusively from contracts/openapi.yml.
// It is never used in 'live' transport mode. State is kept in localStorage for convenient demos.
import contractData from './contractData.js';
import { ApiError } from './errors.js';
import { toArray, toEnglishDigits, formatJalali, matchesQuery, todayIso, addDaysIso, sumMoney, divideMoney, multiplyMoney, compareMoney, negateMoney, toJalali, JALALI_MONTHS } from '../utils/format.js';
import { matchContext, contextFromClaims } from '../utils/context.js';

const STORAGE_KEY = 'parteman.mock-db.v2';
const now = () => new Date().toISOString();
let latency = 110;
let memoryDb = null;
const otpCodes = new Map();
const captchaAnswers = new Map();
const userPreviousRoles = new Map();
const listeners = new Set();
let idCounter = 500000;

// Keep mock financial state as decimal strings; Number is never an authoritative amount.
function moneyInput(value) {
  const text = String(toEnglishDigits(value ?? 0));
  try { compareMoney(text, 0); return text; } catch { return null; }
}

export const uid = (group, n) => `${group.toString(16).padStart(8, '0')}-4${String(n % 4096).padStart(3, '0')}-4abc-8def-${String(n).padStart(12, '0').slice(-12)}`;
// Strict RFC4122-ish valid deterministic UUID generator.
const cleanUuid = (group, n) => `${group.toString(16).padStart(8, '0')}-0000-4000-8000-${Number(n).toString(16).padStart(12, '0')}`;
export const fixedUuid = cleanUuid;
const newUuid = () => {
  idCounter += 1;
  const hexTime = Date.now().toString(16).slice(-8).padStart(8, '0');
  const hex = idCounter.toString(16).padStart(12, '0');
  return `${hexTime}-4${hex.slice(1, 4)}-8abc-9def-${hex}`;
};

const APT1 = cleanUuid(100, 1);
const APT2 = cleanUuid(100, 2);
const DEMO_USER_ID = cleanUuid(900, 1);
const UNIT12_ID = cleanUuid(1000, 12);
const unitUuid = (n) => cleanUuid(1000, n);

const POLL_KEYS = ['id', 'title', 'description', 'category', 'status', 'is_secret', 'allow_change_vote', 'audience_type', 'deadline', 'deadline_jalali', 'remaining_time', 'remaining_time_text', 'is_voted', 'participation', 'options', 'results_summary', 'results_detail'];
const DEFAULT_LATE_FEE_SETTINGS = { late_penalty_type: 'percentage', late_penalty_percentage: 1.5, late_penalty_fixed_amount: 0, payment_deadline_days: '20', days_after_deadline: 3 };

const ROLE_LABEL_PERSIAN = { manager: 'مدیریت ساختمان', owner: 'مالک', resident: 'ساکن', super_admin: 'مدیر کل سامانه' };

function accountOptions() {
  return { has_elevator: true, has_parking: true, has_roof: true, has_storage: true, has_lobby: true };
}

function createSeed() {
  const userDefs = [
    ['محمدرضا', 'داوودی', '09120000000', 'manager'],
    ['سارا', 'محمدی', '09121112233', 'owner'],
    ['علی', 'کریمی', '09123334455', 'resident'],
    ['مریم', 'احمدی', '09125556677', 'resident'],
    ['حسین', 'موسوی', '09127778899', 'owner'],
    ['زهرا', 'رضایی', '09129990011', 'resident'],
    ['امیر', 'نادری', '09132224466', 'owner'],
    ['فاطمه', 'قاسمی', '09134446688', 'resident'],
    ['رضا', 'شریفی', '09136668800', 'resident'],
    ['نگار', 'صادقی', '09138880022', 'owner'],
  ];
  const users = userDefs.map(([first_name, last_name, phone_number, role], i) => ({
    id: cleanUuid(900, i + 1), first_name, last_name, phone_number, avatar: null, is_active: true, role,
  }));

  const contexts = [
    { apartment_id: APT1, title: 'مجتمع مسکونی یاس', address: 'تهران، سعادت‌آباد، بلوار دریا، پلاک ۲۴', role: 'manager', unit_id: null, unit_title: '' },
    { apartment_id: APT2, title: 'برج مسکونی مهر', address: 'تهران، مرزداران، بلوار ابراهیمی، پلاک ۱۰', role: 'manager', unit_id: null, unit_title: '' },
    { apartment_id: APT1, title: 'واحدهای مالکیتی یاس', address: 'تهران، سعادت‌آباد، بلوار دریا، پلاک ۲۴', role: 'owner', unit_id: null, unit_title: '' },
    { apartment_id: APT1, title: 'ساختمان یاس • واحد ۱۲', address: 'تهران، سعادت‌آباد، بلوار دریا، پلاک ۲۴', role: 'resident', unit_id: UNIT12_ID, unit_title: 'واحد ۱۲' },
    { apartment_id: null, title: 'مدیریت کل پلتفرم پارتمان', address: '', role: 'super_admin', unit_id: null, unit_title: '' },
  ].map((c) => ({
    ...c,
    lat: 35.7787, lng: 51.2012, options: accountOptions(), manager: null,
    units: null, floors: c.apartment_id === APT2 ? 16 : 6, floor: c.unit_id ? 4 : 0,
    is_active: true, is_platform_admin: c.role === 'super_admin',
  }));

  const apartments = [
    { id: APT1, apartment_id: APT1, title: 'مجتمع مسکونی یاس', address: 'تهران، سعادت‌آباد، بلوار دریا، پلاک ۲۴', description: 'مجتمع مسکونی ۶ طبقه با ۲۴ واحد آپارتمانی، لابی و پارکینگ اختصاصی', status: 'active', options: ['has_elevator', 'has_parking', 'has_storage', 'has_lobby', 'has_roof'], units_count: 24, area: 1200, created_at: now() },
    { id: APT2, apartment_id: APT2, title: 'برج مسکونی مهر', address: 'تهران، مرزداران، بلوار ابراهیمی، پلاک ۱۰', description: 'برج مسکونی ۱۶ طبقه واقع در منطقه مرزداران', status: 'active', options: ['has_elevator', 'has_parking', 'has_lobby'], units_count: 12, area: 1800, created_at: now() },
  ];

  const units = [];
  const unitProfiles = [];
  const apt1Names = [
    ['سارا', 'محمدی'], ['علی', 'کریمی'], [null, null], ['حسین', 'موسوی'], ['زهرا', 'رضایی'], ['امیر', 'نادری'],
  ];
  for (let i = 1; i <= 24; i += 1) {
    const isMyOwned = i === 3 || i === 17;
    const isMyResident = i === 12;
    const vacant = i % 8 === 0 || i === 15;
    const pair = apt1Names[(i - 1) % apt1Names.length];
    const ownerName = isMyOwned ? 'محمدرضا داوودی' : (vacant ? `${pair[0]} ${pair[1]}` : `${pair[0]} ${pair[1]}`);
    const residentName = isMyResident ? 'محمدرضا داوودی' : vacant ? '' : pair[0] ? `${pair[0]} ${pair[1]}` : '';
    const floor = Math.ceil(i / 4) - 1;
    units.push({
      id: unitUuid(i), unit_id: unitUuid(i), apartment_id: APT1, title: `واحد ${toEnFaNumber(i)}`, unit_title: `واحد ${toEnFaNumber(i)}`,
      name: `واحد ${toEnFaNumber(i)}`, code: String(100 + i), floor, area: 105 + (i % 4) * 12, area_sqm: 105 + (i % 4) * 12,
      status: vacant ? 'vacant' : 'occupied', is_active: true,
      owner_name: ownerName || null, owner_phone: isMyOwned ? '09120000000' : `0912111${String(2000 + i).slice(-4)}`,
      owner_user_id: isMyOwned ? DEMO_USER_ID : users[(i % (users.length - 1)) + 1].id,
      resident_name: residentName || null, resident_phone: residentName ? (isMyResident ? '09120000000' : `0912333${String(2000 + i).slice(-4)}`) : null,
      resident_user_id: isMyResident ? DEMO_USER_ID : residentName ? users[((i + 2) % (users.length - 1)) + 1].id : null,
      full_name: residentName || ownerName || '', phone: residentName ? (isMyResident ? '09120000000' : `0912333${String(2000 + i).slice(-4)}`) : '',
      contract_end_date: addDaysIso(120 + i * 5), balance: i % 5 === 0 ? 2850000 : 0, monthly_charge: 950000 + (i % 4) * 120000,
      description: `طبقه ${toEnFaNumber(floor + 1)} • ${105 + (i % 4) * 12} متر مربع`, created_at: now(),
    });
    unitProfiles.push({ id: unitUuid(3000 + i), unit_id: unitUuid(i), code: String(100 + i), floor, area_sqm: 105 + (i % 4) * 12, unit_title: `واحد ${toEnFaNumber(i)}` });
  }
  for (let i = 25; i <= 36; i += 1) {
    const n = i - 24;
    units.push({
      id: unitUuid(i), unit_id: unitUuid(i), apartment_id: APT2, title: `واحد ${toEnFaNumber(n)}`, unit_title: `واحد ${toEnFaNumber(n)}`, name: `واحد ${toEnFaNumber(n)}`,
      code: `B${100 + n}`, floor: Math.ceil(n / 2) - 1, area: 132, area_sqm: 132, status: n % 6 === 0 ? 'vacant' : 'occupied', is_active: true,
      owner_name: `مالک ${toEnFaNumber(n)}`, owner_phone: `0912888${String(1000 + n).slice(-4)}`, resident_name: n % 6 === 0 ? null : `ساکن ${toEnFaNumber(n)}`,
      resident_phone: n % 6 === 0 ? null : `0912999${String(1000 + n).slice(-4)}`, created_at: now(),
    });
  }

  const maintCats = [
    { id: cleanUuid(110, 1), name: 'تاسیسات و لوله‌کشی', description: 'لوله، شیرآلات، آب‌رسانی و فاضلاب' },
    { id: cleanUuid(110, 2), name: 'برق و روشنایی', description: 'تابلو برق، سرمایش، راهرو و پارکینگ' },
    { id: cleanUuid(110, 3), name: 'آسانسور و درب اتوماتیک', description: 'ایمنی و سرویس دوره‌ای تجهیزات مشترک' },
    { id: cleanUuid(110, 4), name: 'نظافت و فضای سبز', description: 'محوطه، حیاط و فضاهای مشترک' },
  ];

  const tickets = Array.from({ length: 14 }, (_, idx) => {
    const i = idx + 1;
    const statuses = ['open', 'in_progress', 'open', 'resolved', 'waiting', 'open', 'resolved', 'in_progress', 'open', 'closed', 'open', 'resolved', 'waiting', 'in_progress'];
    const titles = [
      'نشتی شیر آب مشترک طبقه سوم', 'چراغ‌های پارکینگ طبقه منفی یک سوخته', 'تأخیر باز شدن درب پارکینگ',
      'سرویس دوره‌ای موتورخانه', 'درخواست رسیدگی به راه پله طبقه دوم', 'صدای غیرعادی آسانسور',
      'نظافت فضای سبز ورودی', 'تعویض سنسور روشنایی طبقه چهارم', 'باز نشدن کارت تردد ورودی',
      'رسیدگی به تابلو برق حیاط', 'ترکیدگی لوله کولر طبقه پنجم', 'تمیزکاری مخازن آب', 'قفل شدن درب لابی', 'بررسی کنتور آب واحد',
    ];
    const u = units[(i * 3) % 24];
    const created = new Date(Date.now() - i * 86400000 * 0.7).toISOString();
    return {
      id: cleanUuid(120, i), title: titles[idx], description: `${titles[idx]} — لطفاً در ساعات اداری هماهنگی شود تا پیمانکار محل را بررسی کند.`,
      status: statuses[idx], priority: i % 5 === 0 ? 'urgent' : i % 3 === 0 ? 'high' : 'medium', unit_id: u.id, unit_title: u.title,
      category_id: maintCats[idx % maintCats.length].id, category: maintCats[idx % maintCats.length].name,
      cost: statuses[idx] === 'resolved' || statuses[idx] === 'closed' ? 850000 + i * 90000 : null,
      comments: idx % 2 === 0 ? ['مدیریت درخواست را بررسی کرد و پیمانکار هماهنگ شد.'] : [],
      attachments: [], created_at: created, updated_at: created,
    };
  });

  const vendorDefs = [
    ['تاسیسات آرمان', 'لوله‌کشی', 'تهران، سعادت‌آباد، بلوار دریا، مجتمع تجاری نیلوفر، واحد ۸', '09121234501', 'morning'],
    ['تمیزسازان شمال', 'نظافت', 'تهران، شهرک غرب، فاز ۲، خیابان فرحزادی، پلاک ۳۱', '02188012345', 'day'],
    ['تکنوپارس الکترونیک', 'پشتیبانی فنی', 'تهران، جاده کرج، ساختمان فناوری مهر، طبقه ۴', '09122112299', '24h'],
    ['برق‌کاران آریا', 'برق', 'تهران، ونک، خیابان ملاصدرا، پلاک ۴۵', '09125550124', 'day'],
    ['چوب و خانه', 'نجاری', 'تهران، شهر ری، بازار چوب، پلاک ۱۲', '09123335511', 'morning'],
    ['سبزینه محوطه‌سازان', 'فضای سبز', 'تهران، باغستان، بزرگراه بهشتی، پلاک ۷', '09124448811', 'morning'],
  ];
  const vendors = vendorDefs.map(([name, category, location, phone, shift], i) => ({
    id: cleanUuid(130, i + 1), name, full_name: name, title: name, category, location, phone, shift,
    status: i === 5 ? 'inactive' : 'active', code: `VND-${1040 + i}`,
    description: 'پیمانکار تاییدشده و دارای قرارداد خدمات دوره‌ای با ساختمان',
    note: i === 5 ? 'موقتاً خارج از دسترس' : '', created_at: new Date(Date.now() - (i + 2) * 86400000).toISOString(),
  }));

  const funds = [
    { id: cleanUuid(140, 1), title: 'صندوق شارژ جاری', fund_type: 'operating', bank_name: 'بانک سامان', account_holder: 'مجتمع مسکونی یاس', iban: 'IR620560061820000123456789', opening_balance: 184500000, is_active: true, description: 'دریافت و پرداخت شارژ روزمره ساختمان' },
    { id: cleanUuid(140, 2), title: 'صندوق ذخیره تعمیرات', fund_type: 'reserve', bank_name: 'بانک ملت', account_holder: 'مجتمع مسکونی یاس', iban: 'IR980120000000012879654321', opening_balance: 432000000, is_active: true, description: 'تامین هزینه تعمیرات بزرگ و پروژه‌های ساختمان' },
    { id: cleanUuid(140, 3), title: 'صندوق پروژه نما و راهپله', fund_type: 'project', bank_name: 'بانک صادرات', account_holder: 'هیئت‌مدیره مجتمع یاس', iban: 'IR190150000000009871234567', opening_balance: 96500000, is_active: true, description: 'جمع‌آوری مبلغ نوسازی نما و کف‌پوش راهپله' },
  ];

  const charges = [
    { id: cleanUuid(150, 1), title: 'شارژ دوره آذر ۱۴۰۵', description: 'شارژ ماهانه مصرف مشترک و حق مدیریت', total_amount: '22800000', due_date: addDaysIso(11), coefficient_type: 'area', include_all_units: true, is_recurring: true, repeat_frequency: 'monthly', is_active: true, payment_deadline_days: '20', created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: cleanUuid(150, 2), title: 'شارژ دوره آبان ۱۴۰۵', description: 'شارژ ماهانه دوره آبان', total_amount: '22150000', due_date: addDaysIso(-19), coefficient_type: 'area', include_all_units: true, is_recurring: true, repeat_frequency: 'monthly', is_active: true, payment_deadline_days: '20', created_at: new Date(Date.now() - 35 * 86400000).toISOString() },
    { id: cleanUuid(150, 3), title: 'شارژ دوره شهریور ۱۴۰۵', description: 'شارژ ماهانه و هزینه نظافت', total_amount: '21300000', due_date: addDaysIso(-80), coefficient_type: 'area', include_all_units: true, is_recurring: false, repeat_frequency: '', is_active: true, payment_deadline_days: '20', created_at: new Date(Date.now() - 100 * 86400000).toISOString() },
    { id: cleanUuid(150, 4), title: 'هزینه سرویس سالانه آسانسور', description: 'سرویس سالانه و گواهی ایمنی آسانسور', total_amount: '32000000', due_date: addDaysIso(18), coefficient_type: 'equal', include_all_units: false, selected_units: units.slice(0, 12).map((u) => u.id), is_recurring: false, is_active: true, created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
  ];

  const bills = [];
  let bIdx = 1;
  for (const ch of charges) {
    const targetUnits = ch.include_all_units !== false ? units.filter((u) => u.apartment_id === APT1) : units.filter((u) => (ch.selected_units || []).includes(u.id));
    const perUnit = divideMoney(ch.total_amount, Math.max(targetUnits.length, 1), 0);
    for (const u of targetUnits.slice(0, 24)) {
      const n = bIdx++;
      const amount = sumMoney([perUnit, String((n % 5) * 25000)]);
      const status = ch.id === cleanUuid(150, 1) ? (n % 4 === 0 ? 'paid' : n % 7 === 0 ? 'overdue' : 'unpaid') : (n % 6 === 0 ? 'overdue' : 'paid');
      bills.push({
        id: cleanUuid(160, n), code: `78${String(125400000 + n * 137).padStart(10, '0')}`, title: ch.title,
        description: ch.description, amount, total_amount: amount,
        status, due_date: ch.due_date, unit_id: u.id, unit_title: u.title, charge: ch.id, apartment_charge: ch.id,
        created_at: ch.created_at,
      });
    }
  }

  const expenses = [
    { id: cleanUuid(170, 1), title: 'حقوق و مزایای سرایداری آذر', category: 'نیروی انسانی', amount: 18500000, expense_date: addDaysIso(-4), vendor_name: 'علی کریمی (سرایدار)', note: 'تسویه با کارت به حساب سرایدار', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: cleanUuid(170, 2), title: 'شارژ برق فضای مشترک', category: 'قبوض مشترک', amount: 6450000, expense_date: addDaysIso(-9), vendor_name: 'شرکت توزیع برق', note: 'پرداخت از طریق کد قبض برق پارکینگ و راهروها', created_at: new Date(Date.now() - 9 * 86400000).toISOString() },
    { id: cleanUuid(170, 3), title: 'تعمیر پمپ آب', category: 'تعمیر و نگهداری', amount: 9800000, expense_date: addDaysIso(-15), vendor_name: 'تاسیسات آرمان', note: 'تعویض اتصالات و آب‌بندی پمپ دوم', created_at: new Date(Date.now() - 15 * 86400000).toISOString() },
    { id: cleanUuid(170, 4), title: 'قرارداد سرویس آسانسور', category: 'آسانسور', amount: 7200000, expense_date: addDaysIso(-22), vendor_name: 'آسانسور ایمن‌گستر', note: 'سرویس ماهانه دوم', created_at: new Date(Date.now() - 22 * 86400000).toISOString() },
    { id: cleanUuid(170, 5), title: 'نظافت ورودی و محوطه', category: 'نظافت', amount: 4800000, expense_date: addDaysIso(-27), vendor_name: 'تمیزسازان شمال', note: 'سرویس ویژه سه‌روزه ورودی', created_at: new Date(Date.now() - 27 * 86400000).toISOString() },
  ];

  const incomes = [
    { id: cleanUuid(180, 1), title: 'واریز اجاره ایستگاه شارژ خودرو', category: 'درآمد فضای مشترک', direction: 'credit', fund_id: funds[0].id, income_date: addDaysIso(-3), payer_name: 'شرکت انرژی پاک ایرانیان', note: 'اجاره ماهانه نقطه شارژ پارکینگ', created_at: now() },
    { id: cleanUuid(180, 2), title: 'سود سپرده صندوق ذخیره', category: 'سود بانکی', direction: 'credit', fund_id: funds[1].id, income_date: addDaysIso(-12), payer_name: 'بانک ملت', note: 'سود ماهانه حساب صندوق', created_at: now() },
    { id: cleanUuid(180, 3), title: 'وجه اجاره بیلبورد ورودی', category: 'تبلیغات', direction: 'credit', fund_id: funds[0].id, income_date: addDaysIso(-20), payer_name: 'گروه بازرگانی سرو', note: '', created_at: now() },
  ];

  const walletTransactions = Array.from({ length: 12 }, (_, i) => {
    const types = ['DEPOSIT', 'PAYMENT', 'TRANSFER_RECEIVED', 'PAYMENT', 'DEPOSIT', 'TRANSFER_SENT', 'REFUND', 'PAYMENT', 'DEPOSIT', 'WITHDRAW', 'PAYMENT', 'TRANSFER_RECEIVED'];
    const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'SUCCESS', 'SUCCESS', 'PENDING', 'SUCCESS'];
    const amounts = ['25000000', '3850000', '1200000', '2400000', '10000000', '850000', '560000', '4200000', '15000000', '3000000', '2800000', '640000'];
    return {
      id: cleanUuid(190, i + 1), amount: amounts[i], transaction_type: types[i], status: statuses[i],
      description: i % 2 === 0 ? 'تراکنش کیف پول پارتمان' : 'پرداخت بابت شارژ ساختمان',
      created_at: new Date(Date.now() - (12 - i) * 19 * 3600000).toISOString(),
    };
  });

  const amenities = [
    { id: cleanUuid(200, 1), name: 'سالن اجتماعات و ضیافت', description: 'سالن مجهز برای مراسم خانوادگی ساکنین با ظرفیت ۶۰ نفر', fee_amount: 2800000, cost: 2800000, rules: 'رزرو حداکثر تا ۲۲:۰۰ و نظافت محل پس از برنامه الزامی است.', is_active: true, created_at: now() },
    { id: cleanUuid(200, 2), name: 'سالن ورزشی و بدنسازی', description: 'دستگاه‌های ورزشی استاندارد با کارت تردد اختصاصی', fee_amount: 350000, cost: 350000, rules: 'استفاده با کارت شخصی امکانات و رعایت پروتکل ساعت سکوت.', is_active: true, created_at: now() },
    { id: cleanUuid(200, 3), name: 'میزبان مهمان و فضای کار اشتراکی', description: 'فضای آرام برای جلسات کاری و میزبانی کوتاه', fee_amount: 650000, cost: 650000, rules: 'رزرو حداکثر برای ۴ ساعت متوالی.', is_active: true, created_at: now() },
    { id: cleanUuid(200, 4), name: 'استخر و مجموعه آبی', description: 'استخر سرپوشیده با ظرفیت محدود و سانس‌های خانم و آقا', fee_amount: 480000, cost: 480000, rules: 'رعایت سانس بانوان و آقایان و استفاده از کلاه و عینک شنا.', is_active: true, created_at: now() },
  ];

  const bookings = [
    { id: cleanUuid(210, 1), amenity_id: amenities[0].id, unit_id: UNIT12_ID, unit_title: 'واحد ۱۲', starts_at: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 19) + 'Z', ends_at: new Date(Date.now() + 2 * 86400000 + 3 * 3600000).toISOString(), status: 'pending', note: 'مراسم جشن تولد خانوادگی', created_at: now() },
    { id: cleanUuid(210, 2), amenity_id: amenities[3].id, unit_id: unitUuid(4), unit_title: 'واحد ۴', starts_at: new Date(Date.now() + 1 * 86400000).toISOString(), ends_at: new Date(Date.now() + 1 * 86400000 + 2 * 3600000).toISOString(), status: 'approved', note: '', created_at: now() },
    { id: cleanUuid(210, 3), amenity_id: amenities[0].id, unit_id: unitUuid(8), unit_title: 'واحد ۸', starts_at: new Date(Date.now() + 6 * 86400000).toISOString(), ends_at: new Date(Date.now() + 6 * 86400000 + 4 * 3600000).toISOString(), status: 'approved', note: '', created_at: now() },
  ];

  const pollCategories = [
    { id: cleanUuid(220, 1), name: 'تصمیمات مالی', title: 'تصمیمات مالی' },
    { id: cleanUuid(220, 2), name: 'امکانات و خدمات', title: 'امکانات و خدمات' },
    { id: cleanUuid(220, 3), name: 'قوانین ساختمان', title: 'قوانین ساختمان' },
  ];
  const basePoll = (id, title, description, category, opts, optsPerc, deadlineDays, is_voted, status = 'active') => ({
    id, title, description, category, status, is_secret: false, allow_change_vote: true, audience_type: 'all',
    deadline: addDaysIso(deadlineDays), deadline_jalali: formatJalali(addDaysIso(deadlineDays)), remaining_time: Math.max(deadlineDays, 0) * 86400,
    remaining_time_text: deadlineDays > 0 ? `${toFaDigits(deadlineDays)} روز باقی مانده` : 'پایان یافته', is_voted,
    participation: { voted: optsPerc.reduce((a, b) => a + b, 0) * 2, total: 48, percent: 67 },
    options: opts.map((option, i) => ({ id: cleanUuid(230 + id.slice(-1), i + 1), option, percent: optsPerc[i] })),
    results_summary: { total_votes: optsPerc.reduce((a, b) => a + b, 0) * 2 }, results_detail: null,
  });
  const polls = [
    basePoll(cleanUuid(240, 1), 'انتخاب نوع نوسازی فضای سبز حیاط', 'با توجه به بودجه مصوب، به کدام پیشنهاد برای بهسازی حیاط و فضای سبز رأی می‌دهید؟', pollCategories[1], ['گلکاری فصلی و نیمکت چوبی', 'نورپردازی و مسیر دوچرخه', 'ایجاد گلخانه کوچک'], [46, 34, 20], 6, false),
    basePoll(cleanUuid(240, 2), 'ساعت بازدید امکانات رفاهی در ایام هفته', 'ساعات فعالیت سالن ورزشی و استخر در روزهای غیرتعطیل تنظیم شود.', pollCategories[1], ['۶ صبح تا ۱۰ شب', '۸ صبح تا ۱۱ شب', 'همه‌روزه ۲۴ ساعته با کارت'], [58, 27, 15], 3, true),
    basePoll(cleanUuid(240, 3), 'انتخاب پیمانکار سرویس سالانه آسانسور', 'نظر ساکنین درباره انتخاب شرکت سرویس‌دهنده سالانه.', pollCategories[0], ['ایمن‌گستر صنعت', 'آسانسور البرز'], [100, 0], -4, true, 'ended'),
  ];

  const initialWalletBalance = 48500000;
  const distributionUnits = units.slice(0, 24);
  const distributionAreaTotal = sumMoney(distributionUnits.map((unit) => moneyOrZero(unit.area_sqm)));
  const db = {
    v: 4, activeUserId: DEMO_USER_ID, activeContextKey: 'manager:' + APT1 + ':none', walletBalance: initialWalletBalance,
    users, contexts, apartments, units, unitProfiles, complexes: [
      { id: cleanUuid(250, 1), name: 'مجموعه یاس', city: 'تهران', address: 'سعادت‌آباد، بلوار دریا، پلاک ۲۴', apartment_id: APT1, title: 'مجموعه یاس', created_at: now() },
    ],
    complexBlocks: [{ id: cleanUuid(251, 1), complex_id: cleanUuid(250, 1), apartment_id: APT1, title: 'بلوک مرکزی یاس' }],
    maintenanceCategories: maintCats, tickets, vendors, funds,
    fundEntries: [
      { id: cleanUuid(255, 1), fund_id: funds[0].id, title: 'تسویه شارژ دوره آبان', amount: 18500000, direction: 'credit', entry_type: 'income', description: 'واریز ساکنین واحدهای ۱ تا ۸', occurred_at: new Date(Date.now() - 6 * 86400000).toISOString(), created_at: now() },
      { id: cleanUuid(255, 2), fund_id: funds[0].id, title: 'پرداخت هزینه برق مشترک', amount: 6450000, direction: 'debit', entry_type: 'expense', description: 'کد رهگیری بانکی ثبت شد', occurred_at: new Date(Date.now() - 3 * 86400000).toISOString(), created_at: now() },
      { id: cleanUuid(255, 3), fund_id: funds[1].id, title: 'واریز به صندوق ذخیره', amount: 32000000, direction: 'credit', entry_type: 'deposit', description: 'انتقال بخشی از شارژ جاری', occurred_at: new Date(Date.now() - 11 * 86400000).toISOString(), created_at: now() },
    ],
    charges, bills, expenses, incomes, walletTransactions,
    distributions: distributionUnits.map((u, i) => ({
      id: cleanUuid(260, i + 1),
      unit_id: u.id,
      charge: charges[0].id,
      charge_coefficient: divideMoney(multiplyMoney(moneyOrZero(u.area_sqm), '100'), distributionAreaTotal, 2),
      coefficient_type: 'area',
    })),
    chargeSettings: {
      [charges[0].id]: { charge: charges[0].id, late_penalty_type: 'percentage', late_penalty_percentage: 1.5, late_penalty_fixed_amount: 0, payment_deadline_days: '20', days_after_deadline: 3 },
    },
    lateFeeSettings: { ...DEFAULT_LATE_FEE_SETTINGS },
    policies: [{ id: 'policy-default', charge_type: 'common', payer: 'resident', vacant_payer: 'owner', owner_share_percent: 20, status: 'active', starts_on: addDaysIso(-40) }],
    policyOverrides: [{ id: cleanUuid(270, 1), unit: unitUuid(5), charge_type: 'parking', payer: 'owner', vacant_payer: 'owner', owner_share_percent: 100, starts_on: addDaysIso(-30), status: 'active' }],
    directDebits: [{ id: cleanUuid(275, 1), unit: unitUuid(2), iban: 'IR620560061820000123456780', bank_name: 'بانک سامان', account_holder: 'علی کریمی', amount: 950000, charge_type: 'monthly', payer: 'resident', status: 'active', starts_on: addDaysIso(-20), ends_on: addDaysIso(340) }],
    prepayments: [{ id: cleanUuid(276, 1), unit: unitUuid(7), amount: 5700000, charge_type: 'monthly', payer: 'owner', starts_on: addDaysIso(-10), ends_on: addDaysIso(80), status: 'active' }],
    invoiceDispatches: [{ id: cleanUuid(277, 1), unit: unitUuid(5), charge_type: 'monthly', status: 'sent', starts_on: addDaysIso(-2), created_at: now() }],
    settlements: [
      { id: cleanUuid(280, 1), unit: unitUuid(5), amount: 2450000, method: 'card', applies_to: 'شارژ آذر و آبان', payer_name: 'زهرا رضایی', tracking_code: '98451230', note: 'رسید کارت‌خوان ثبت شد', created_at: now() },
      { id: cleanUuid(280, 2), unit: unitUuid(9), amount: 1950000, method: 'cash', applies_to: 'شارژ آبان', payer_name: 'رضا شریفی', tracking_code: '', note: 'تحویل به حسابداری در تاریخ سررسید', created_at: now() },
    ],
    ledger: [
      { id: cleanUuid(285, 1), unit_id: UNIT12_ID, title: 'شارژ دوره آذر', value: '2850000', kind: 'debit', description: 'سهم شارژ ماهانه و قبوض مشترک', happened_on: addDaysIso(-8), created_at: now() },
      { id: cleanUuid(285, 2), unit_id: UNIT12_ID, title: 'پرداخت کارت به کارت', value: '2850000', kind: 'credit', description: 'تسویه شارژ آبان', happened_on: addDaysIso(-35), created_at: now() },
      { id: cleanUuid(285, 3), unit_id: UNIT12_ID, title: 'شارژ دوره آبان', value: '2850000', kind: 'debit', description: 'شارژ ماهانه ساختمان', happened_on: addDaysIso(-38), created_at: now() },
    ],
    parkingSpots: Array.from({ length: 12 }, (_, i) => ({ id: cleanUuid(290, i + 1), code: `P-${i + 1}`, floor: i < 6 ? -1 : -2, area_sqm: 18 + (i % 3), spot_type: i % 4 === 0 ? 'covered' : 'standard', unit_id: unitUuid(i + 1), unit_title: `واحد ${toEnFaNumber(i + 1)}` })),
    storageUnits: Array.from({ length: 10 }, (_, i) => ({ id: cleanUuid(300, i + 1), code: `S-${i + 1}`, floor: -2, area_sqm: 6 + (i % 4) * 2, unit_id: unitUuid(i + 2), unit_title: `واحد ${toEnFaNumber(i + 2)}` })),
    assetAssignments: [
      { id: cleanUuid(310, 1), parking_id: cleanUuid(290, 1), unit_id: unitUuid(1), starts_on: addDaysIso(-120), ends_on: '', assigned_to_role: 'resident', spot_type: 'standard' },
      { id: cleanUuid(310, 2), storage_id: cleanUuid(300, 1), unit_id: unitUuid(2), starts_on: addDaysIso(-90), ends_on: '', assigned_to_role: 'owner' },
    ],
    amenities, bookings,
    visitors: [
      { id: cleanUuid(320, 1), full_name: 'بهرام فرهادی', phone: '09121119988', purpose: 'مهمانی خانوادگی', unit_id: unitUuid(4), vehicle_plate: 'ب ۱۲۳ ایران ۲۴', starts_at: new Date(Date.now() - 3 * 3600000).toISOString(), ends_at: '', status: 'inside', note: '' },
      { id: cleanUuid(320, 2), full_name: 'مهندس سهیلی', phone: '09127771100', purpose: 'بازدید فنی برق', unit_id: '', vehicle_plate: '', starts_at: new Date(Date.now() - 8 * 3600000).toISOString(), ends_at: new Date(Date.now() - 5 * 3600000).toISOString(), status: 'exited', note: '' },
    ],
    staff: [
      { id: cleanUuid(330, 1), full_name: 'علی کریمی', role: 'سرایدار ساختمان', phone: '09123334455', shift: 'day', status: 'active', note: 'مسئول نظافت فضای مشترک و مدیریت پسماند' },
      { id: cleanUuid(330, 2), full_name: 'حسن مرادی', role: 'نگهبان شیفت شب', phone: '09125557744', shift: 'night', status: 'active', note: 'نگهبانی از ساعت ۲۰ تا ۸ صبح' },
      { id: cleanUuid(330, 3), full_name: 'مژگان فرجی', role: 'نظافت‌چی فضای سبز', phone: '09129997766', shift: 'morning', status: 'active', note: '' },
    ],
    packages: [
      { id: cleanUuid(340, 1), unit_id: UNIT12_ID, unit_title: 'واحد ۱۲', carrier: 'پست پیشتاز', tracking_code: 'EQ220948571IR', description: 'مرسوله بسته‌بندی متوسط', status: 'received', received_by: 'حسن مرادی', created_at: new Date(Date.now() - 5 * 3600000).toISOString(), ends_at: '' },
      { id: cleanUuid(340, 2), unit_id: unitUuid(3), unit_title: 'واحد ۳', carrier: 'چاپارک', tracking_code: 'CP88412055', description: 'سفارش اینترنتی', status: 'received', received_by: 'علی کریمی', created_at: new Date(Date.now() - 27 * 3600000).toISOString(), ends_at: '' },
      { id: cleanUuid(340, 3), unit_id: unitUuid(6), unit_title: 'واحد ۶', carrier: 'پیک اختصاصی', tracking_code: '', description: 'کیف پوشاک سفیدرنگ', status: 'delivered', received_by: 'نگهبانی', created_at: new Date(Date.now() - 50 * 3600000).toISOString(), ends_at: new Date(Date.now() - 20 * 3600000).toISOString() },
    ],
    meters: [
      { id: cleanUuid(350, 1), unit_id: unitUuid(1), meter_type: 'water', code: 'W-101', name: 'کنتور آب واحد ۱' },
      { id: cleanUuid(350, 2), unit_id: UNIT12_ID, meter_type: 'water', code: 'W-112', name: 'کنتور آب واحد ۱۲' },
      { id: cleanUuid(350, 3), unit_id: UNIT12_ID, meter_type: 'gas', code: 'G-112', name: 'کنتور گاز واحد ۱۲' },
      { id: cleanUuid(350, 4), unit_id: unitUuid(4), meter_type: 'electricity', code: 'E-104', name: 'کنتور برق واحد ۴' },
    ],
    readings: [
      { id: cleanUuid(355, 1), meter_id: cleanUuid(350, 2), value: '118', read_on: addDaysIso(-32), meter_type: 'water', created_at: now() },
      { id: cleanUuid(355, 2), meter_id: cleanUuid(350, 2), value: '134', read_on: addDaysIso(-2), meter_type: 'water', created_at: now() },
    ],
    handovers: [{ id: cleanUuid(360, 1), unit_id: unitUuid(7), unit_title: 'واحد ۷', kind: 'move_in', resident_name: 'نگار صادقی', happened_on: addDaysIso(-12), checklist: ['دریافت کلید مشترکین', 'ثبت شماره کنتورها', 'تسویه بدهی قبل از جابه‌جایی'], note: 'تحویل رسمی انجام شد', status: 'completed' }],
    documents: [
      { id: cleanUuid(370, 1), title: 'آیین‌نامه داخلی مجتمع مسکونی یاس', category: 'آیین‌نامه', description: 'نسخه مصوب سال ۱۴۰۵ شامل مقررات تردد، پارکینگ و ساعت سکوت', code: 'DOC-1405-01', created_at: now() },
      { id: cleanUuid(370, 2), title: 'صورت‌جلسه مجمع عمومی سالانه', category: 'صورت‌جلسه', description: 'جزئیات تصمیمات مجمع سالانه و بودجه مصوب', code: 'DOC-1404-09', created_at: now() },
      { id: cleanUuid(370, 3), title: 'گواهی ایمنی و استاندارد آسانسور', category: 'گواهی‌نامه', description: 'گواهی معتبر سرویس و بازرسی ایمنی آسانسور', code: 'DOC-1405-07', created_at: now() },
    ],
    accessPoints: [
      { id: cleanUuid(380, 1), name: 'درب اصلی ورودی', point_type: 'gate', hardware_ref: 'GATE-N-01', rules: 'دسترسی با کارت یا برنامه پارتمان', is_active: true, status: 'active' },
      { id: cleanUuid(380, 2), name: 'پارکینگ طبقه منفی یک', point_type: 'parking', hardware_ref: 'PRK-B1-02', rules: 'تردد با ریموت و پلاک خوان', is_active: true, status: 'active' },
      { id: cleanUuid(380, 3), name: 'ورودی پشت ساختمان', point_type: 'door', hardware_ref: 'BACK-03', rules: 'فقط ساکنین دارای مجوز', is_active: true, status: 'active' },
    ],
    credentials: [
      { id: cleanUuid(385, 1), access_point_id: cleanUuid(380, 1), unit_id: UNIT12_ID, credential_type: 'card', identifier: 'CRD-88124', is_active: true, starts_at: addDaysIso(-90), ends_at: addDaysIso(275) },
      { id: cleanUuid(385, 2), access_point_id: cleanUuid(380, 2), unit_id: unitUuid(4), credential_type: 'remote', identifier: 'REM-0098', is_active: true, starts_at: addDaysIso(-40), ends_at: '' },
    ],
    accessEvents: [
      { id: cleanUuid(388, 1), access_point_id: cleanUuid(380, 1), unit_id: UNIT12_ID, event_type: 'entry', note: 'ورود با کارت تردد', created_at: new Date(Date.now() - 25 * 60000).toISOString() },
      { id: cleanUuid(388, 2), access_point_id: cleanUuid(380, 2), unit_id: unitUuid(3), event_type: 'exit', note: 'خروج خودرو', created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: cleanUuid(388, 3), access_point_id: cleanUuid(380, 3), unit_id: unitUuid(9), event_type: 'denied', note: 'اعتبار تردد منقضی شده', created_at: new Date(Date.now() - 6 * 3600000).toISOString() },
    ],
    accessLocks: [{ id: cleanUuid(389, 1), unit_id: unitUuid(15), is_locked: false, reason: '', status: 'unlocked' }],
    meetings: [
      { id: cleanUuid(400, 1), title: 'جلسه هیئت‌مدیره آذر ماه', agenda: 'بررسی بودجه سه ماهه، تعمیر نمای شرقی و قرارداد نظافت', location: 'سالن اجتماعات همکف', starts_at: new Date(Date.now() + 4 * 86400000 + 18 * 3600000).toISOString(), ends_at: new Date(Date.now() + 4 * 86400000 + 20 * 3600000).toISOString(), description: 'حضور اعضای هیئت‌مدیره الزامی است.', attendances: [], created_at: now() },
      { id: cleanUuid(400, 2), title: 'مجمع عمومی سالانه ساختمان', agenda: 'انتخاب هیئت‌مدیره و بازرس و تصویب بودجه سالانه', location: 'سالن اجتماعات', starts_at: new Date(Date.now() - 60 * 86400000).toISOString(), ends_at: new Date(Date.now() - 60 * 86400000 + 3 * 3600000).toISOString(), description: '', attendances: ['علی کریمی', 'سارا محمدی', 'حسین موسوی', 'محمدرضا داوودی'], created_at: now() },
    ],
    boardMembers: [
      { id: cleanUuid(410, 1), full_name: 'سارا محمدی', role: 'owner', seat: 'رئیس هیئت‌مدیره', phone: '09121112233', can_manage: true, user_id: users[1].id, unit_id: unitUuid(1), sort_order: '1' },
      { id: cleanUuid(410, 2), full_name: 'حسین موسوی', role: 'owner', seat: 'ناظر مالی', phone: '09127778899', can_manage: true, user_id: users[4].id, unit_id: unitUuid(4), sort_order: '2' },
      { id: cleanUuid(410, 3), full_name: 'محمدرضا داوودی', role: 'manager', seat: 'مدیرعامل و مدیر ساختمان', phone: '09120000000', can_manage: true, user_id: DEMO_USER_ID, unit_id: '', sort_order: '3' },
    ],
    emergencyContacts: [
      { id: cleanUuid(420, 1), name: 'سازمان آتش‌نشانی تهران', phone: '125', role: 'آتش‌نشانی', is_24h: true, address: '' },
      { id: cleanUuid(420, 2), name: 'اورژانس کشور', phone: '115', role: 'اورژانس', is_24h: true, address: '' },
      { id: cleanUuid(420, 3), name: 'هلدینگ برق اضطراری منطقه', phone: '121', role: 'برق اضطراری', is_24h: true, address: 'مرکز کنترل توزیع برق تهران' },
      { id: cleanUuid(420, 4), name: 'پیمانکار لوله‌کشی اضطراری آرمان', phone: '09121234501', role: 'تاسیسات', is_24h: true, address: 'سعادت‌آباد' },
    ],
    bulletins: [
      { id: cleanUuid(430, 1), title: 'اطلاع‌رسانی قطعی موقت آب برای شست‌وشوی مخازن', body: 'به اطلاع ساکنین محترم می‌رساند آب ساختمان روز شنبه از ساعت ۹ صبح تا ۱۲ ظهر به دلیل شست‌وشوی دوره‌ای مخازن قطع خواهد بود. لطفاً ذخیره آب موردنیاز را از قبل فراهم کنید.', audience: 'all', channel: 'in_app', is_pinned: true, all_units: true, unit_ids: [], created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
      { id: cleanUuid(430, 2), title: 'زمان‌بندی سرویس دوره‌ای آسانسور', body: 'شرکت خدمات آسانسور روز دوشنبه بین ساعت ۱۰ صبح و ۱۳ جهت سرویس دوره‌ای در محل حضور خواهد داشت.', audience: 'resident', channel: 'in_app', is_pinned: false, all_units: true, unit_ids: [], created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
      { id: cleanUuid(430, 3), title: 'دعوت به شرکت در نظرسنجی فضای سبز', body: 'نظرسنجی انتخاب نوع نوسازی فضای سبز حیاط آغاز شد. مهلت شرکت در رأی‌گیری ۶ روز است.', audience: 'all', channel: 'all', is_pinned: false, all_units: true, unit_ids: [], created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
    ],
    rules: [
      { id: cleanUuid(440, 1), title: 'رعایت ساعت سکوت شبانه', description: 'رعایت آرامش از ساعت ۲۲ تا ۸ صبح در فضای واحدها و راهروها الزامی است.', apartment_id: APT1 },
      { id: cleanUuid(440, 2), title: 'پارک خودرو در فضای مشخص‌شده', description: 'خودروهای ساکنین و مهمانان صرفاً در جایگاه‌های اختصاصی یا پارکینگ مهمان پارک کنند.', apartment_id: APT1 },
      { id: cleanUuid(440, 3), title: 'زمان تخلیه زباله', description: 'تحویل کیسه‌های زباله به سرایدار در ساعت‌های مشخص‌شده انجام شود.', apartment_id: APT1 },
    ],
    polls, pollCategories, _pollVotes: {},
    roles: [
      { id: cleanUuid(450, 1), name: 'manager', description: 'مدیریت کامل واحدها، شارژ، گزارش‌ها و اطلاعیه‌های ساختمان' },
      { id: cleanUuid(450, 2), name: 'owner', description: 'دسترسی به واحدهای مالکیتی، ساکنین، صورتحساب‌ها و گزارش‌های مالی مالک' },
      { id: cleanUuid(450, 3), name: 'resident', description: 'مشاهده صورتحساب واحد، پرداخت، درخواست‌های تعمیر و خدمات ساختمان' },
    ],
    userRoles: { [DEMO_USER_ID]: [cleanUuid(450, 1), cleanUuid(450, 2), cleanUuid(450, 3)] },
    notifications: [
      { id: cleanUuid(460, 1), title: 'شارژ دوره آذر صادر شد', description: 'صورتحساب شارژ ماه آذر برای واحد ۱۲ ثبت شد.', is_read: false, created_at: new Date(Date.now() - 40 * 60000).toISOString() },
      { id: cleanUuid(460, 2), title: 'بسته مرسوله دریافت شد', description: 'یک بسته برای واحد شما در نگهبانی تحویل گرفته شد.', is_read: false, created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
      { id: cleanUuid(460, 3), title: 'اطلاعیه جدید ساختمان', description: 'اطلاع‌رسانی شست‌وشوی مخازن آب منتشر شد.', is_read: false, created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
      { id: cleanUuid(460, 4), title: 'نظرسنجی جدید', description: 'رأی‌گیری فضای سبز ساختمان آغاز شد.', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
    ],
    managerNotifications: [
      { id: cleanUuid(465, 1), title: '۳ درخواست تعمیر جدید', description: 'لطفاً درخواست‌های باز را به پیمانکاران ارجاع دهید.', is_read: false, created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: cleanUuid(465, 2), title: 'گزارش پرداخت‌های روزانه', description: 'چهار پرداخت جدید از طریق کیف پول ثبت شد.', is_read: true, created_at: new Date(Date.now() - 8 * 3600000).toISOString() },
    ],
    preferences: {
      bill_issued: { in_app: true, sms: true }, payment_reminder: { in_app: true, sms: false },
      payment_overdue: { in_app: true, sms: true }, payment_success: { in_app: true, sms: true },
      poll_started: { in_app: true, sms: false }, poll_ended: { in_app: true, sms: false },
      management_announcements: { in_app: true, sms: false },
    },
    rooms: [
      { id: cleanUuid(480, 1), name: 'گروه همسایگان ساختمان یاس', title: 'گروه همسایگان ساختمان یاس', room_type: 'group', unread_count: 2, updated_at: new Date(Date.now() - 20 * 60000).toISOString() },
      { id: cleanUuid(480, 2), name: 'سارا محمدی', title: 'سارا محمدی', room_type: 'private', peer_id: users[1].id, user_id: users[1].id, unread_count: 0, updated_at: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: cleanUuid(480, 3), name: 'علی کریمی (سرایدار)', title: 'علی کریمی', room_type: 'private', peer_id: users[2].id, user_id: users[2].id, unread_count: 1, updated_at: new Date(Date.now() - 26 * 3600000).toISOString() },
    ],
    messages: [],
  };

  const msgSeed = [
    [db.rooms[0].id, users[1].id, 'سلام دوستان، نظرتون درباره پیشنهاد نوسازی حیاط چیه؟', -110],
    [db.rooms[0].id, DEMO_USER_ID, 'سلام سارا خانم، من پیشنهاد گلکاری و نیمکت رو بیشتر دوست دارم.', -90],
    [db.rooms[0].id, users[1].id, 'نظرسنجی رو هم توی بخش نظرسنجی‌ها باز کردم تا همه راحت‌تر رأی بدن 🌿', -20],
    [db.rooms[1].id, users[1].id, 'مدیر جان وقت بخیر، امکانش هست برنامه سرویس آسانسور رو هم توی تابلوی ساختمان بذارید؟', -150],
    [db.rooms[1].id, DEMO_USER_ID, 'سلام جناب موسوی، بله قطعاً همین الان اطلاعیه‌ش رو منتشر می‌کنم.', -125],
    [db.rooms[2].id, users[2].id, 'آقای داوودی سلام، کارت ورودی پارکینگ طبقه منفی دو کجاست؟', -1500],
    [db.rooms[2].id, DEMO_USER_ID, 'سلام، کارت‌ها رو توی کشوی میز اتاق سرایداری گذاشتم.', -1400],
  ];
  db.messages = msgSeed.map(([room_id, senderId, content, minsAgo], i) => {
    const sender = db.users.find((u) => u.id === senderId) || db.users[0];
    return { id: cleanUuid(490, i + 1), room_id, sender: { id: sender.id, first_name: sender.first_name, last_name: sender.last_name, avatar: sender.avatar }, content, attachment: null, created_at: new Date(Date.now() + minsAgo * 60000).toISOString() };
  });
  db.rooms.forEach((r) => {
    const list = db.messages.filter((m) => m.room_id === r.id);
    r.last_message = list[list.length - 1] || null;
  });
  migrateBuildingScope(db);
  return db;
}

function toEnFaNumber(n) { return String(n); }
function toFaDigits(n) { return String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]); }

// These collections describe records owned by a building.  Account, wallet,
// role and lookup collections are deliberately absent: they are shared by all
// apartments and must not receive an apartment stamp.
export const BUILDING_SCOPE_COLLECTIONS = [
  'apartments', 'units', 'unitProfiles', 'complexes', 'complexBlocks', 'tickets', 'vendors',
  'funds', 'fundEntries', 'charges', 'bills', 'expenses', 'incomes', 'distributions',
  'policies', 'policyOverrides', 'directDebits', 'prepayments', 'invoiceDispatches',
  'settlements', 'ledger', 'parkingSpots', 'storageUnits', 'assetAssignments', 'amenities',
  'bookings', 'visitors', 'staff', 'packages', 'meters', 'readings', 'handovers', 'documents',
  'accessPoints', 'credentials', 'accessEvents', 'accessLocks', 'meetings', 'boardMembers',
  'bulletins', 'rules', 'polls', 'notifications', 'managerNotifications', 'rooms', 'messages',
  'emergencyContacts',
];

export const GLOBAL_SCOPE_COLLECTIONS = [
  'users', 'contexts', 'maintenanceCategories', 'walletTransactions', 'pollCategories',
  'roles', 'userRoles', 'preferences',
];

function relatedApartmentId(db, key, record) {
  if (!record || typeof record !== 'object') return null;
  if (record.apartment_id) return record.apartment_id;
  if (key === 'apartments') return record.id || record.apartment_id || null;
  const idOf = (value) => typeof value === 'object' && value !== null ? value.id || value.unit_id || value.apartment_id : value;
  const findById = (collection, value) => {
    const id = idOf(value);
    if (!id) return null;
    return (db[collection] || []).find((item) => item.id === id || item.unit_id === id) || null;
  };
  const unitId = record.unit_id || record.unit;
  const unit = findById('units', unitId);
  if (unit) return unit.apartment_id || null;
  for (const [relation, collection] of [
    ['meter_id', 'meters'], ['parking_id', 'parkingSpots'], ['storage_id', 'storageUnits'],
    ['fund_id', 'funds'], ['amenity_id', 'amenities'], ['access_point_id', 'accessPoints'],
    ['room_id', 'rooms'], ['complex_id', 'complexes'], ['block_id', 'complexBlocks'],
  ]) {
    const related = record[relation] ? findById(collection, record[relation]) : null;
    if (related) {
      if (related.apartment_id) return related.apartment_id;
      if (collection === 'meters' || collection === 'parkingSpots' || collection === 'storageUnits') {
        const relatedUnit = findById('units', related.unit_id);
        if (relatedUnit) return relatedUnit.apartment_id || null;
      }
      if (collection === 'complexBlocks') {
        const complex = findById('complexes', related.complex_id);
        if (complex?.apartment_id) return complex.apartment_id;
      }
    }
  }
  const chargeId = record.charge || record.charge_id || record.apartment_charge;
  const charge = chargeId ? findById('charges', chargeId) : null;
  if (charge) return charge.apartment_id || null;
  const unitIds = [...(Array.isArray(record.unit_ids) ? record.unit_ids : []), ...(Array.isArray(record.selected_units) ? record.selected_units : [])];
  for (const id of unitIds) {
    const relatedUnit = findById('units', id);
    if (relatedUnit?.apartment_id) return relatedUnit.apartment_id;
  }
  return null;
}

function migrateBuildingScope(db) {
  let changed = false;
  for (const key of BUILDING_SCOPE_COLLECTIONS) {
    for (const record of db[key] || []) {
      if (!record || typeof record !== 'object' || record.apartment_id) continue;
      // The original demo database contains only APT1 building data.  Relation
      // inference preserves an existing APT2 row when one is present; the
      // fallback is only for legacy rows with no usable relation.
      const apartment_id = relatedApartmentId(db, key, record) || APT1;
      record.apartment_id = apartment_id;
      changed = true;
    }
  }
  if (db.v !== 4) { db.v = 4; changed = true; }
  return changed;
}

function loadDb() {
  if (memoryDb) return memoryDb;
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.v === 2 || parsed?.v === 3 || parsed?.v === 4) {
        memoryDb = parsed;
        if (migrateBuildingScope(parsed)) saveDb();
        return memoryDb;
      }
    }
  } catch { /* memory fallback */ }
  memoryDb = createSeed();
  saveDb();
  return memoryDb;
}

function saveDb() {
  try { globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(memoryDb)); } catch { /* quota or SSR */ }
}

export function resetMockDatabase() {
  memoryDb = createSeed();
  saveDb();
  notifyListeners({ type: 'reset' });
  return memoryDb;
}

export function subscribeMock(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function notifyListeners(event) { listeners.forEach((fn) => { try { fn(event); } catch { /* listener error */ } }); }

export function setMockLatency(ms) { latency = ms; }

function jwtPayload(access) {
  try {
    const b = String(access || '').split('.')[1];
    return JSON.parse(decodeURIComponent(Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')));
  } catch { return null; }
}

function encodeJwt(payload) {
  const enc = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${enc({ alg: 'HS256', typ: 'JWT' })}.${enc(payload)}.mock-signature`;
}

function makeTokens(role, apartment_id, unit_id, userId = loadDb().activeUserId) {
  const nowSec = Math.floor(Date.now() / 1000);
  return {
    access: encodeJwt({ user_id: userId, role, apartment_id: apartment_id || null, unit_id: unit_id || null, token_type: 'access', iat: nowSec, exp: nowSec + 3600, jti: newUuid() }),
    refresh: encodeJwt({ user_id: userId, role, apartment_id: apartment_id || null, unit_id: unit_id || null, token_type: 'refresh', iat: nowSec, exp: nowSec + 7 * 86400, jti: newUuid() }),
  };
}

function contextKey(c) { return `${c.role}:${c.apartment_id || 'none'}:${c.unit_id || 'none'}`; }

function loginTokensForUser(db, user) {
  const role = user.role || 'manager';
  if (role === 'super_admin') return makeTokens(role, null, null, user.id);
  let apartment_id = APT1;
  let unit_id = null;
  if (role === 'resident') {
    const unit = db.units.find((item) => item.resident_user_id === user.id);
    if (unit) { apartment_id = unit.apartment_id; unit_id = unit.id; }
  } else if (role === 'owner') {
    const unit = db.units.find((item) => item.owner_user_id === user.id);
    if (unit) apartment_id = unit.apartment_id;
  }
  return makeTokens(role, apartment_id, unit_id, user.id);
}

function activeContext(db, claims = null) {
  const saved = db.contexts.find((c) => contextKey(c) === db.activeContextKey) || null;
  if (claims) {
    const matched = matchContext(db.contexts, claims, saved);
    if (matched) return matched;
    // A token can outlive a context or contain a scope not present in the
    // account list. Preserve its claims instead of selecting another scope.
    const claimed = contextFromClaims(claims);
    if (claimed) return claimed;
  }
  return saved || db.contexts[0] || null;
}

function currentUser(db) { return db.users.find((u) => u.id === db.activeUserId) || db.users[0]; }

function cleanUser(u) {
  if (!u) return null;
  const { id, first_name, last_name, phone_number, avatar, is_active, role } = u;
  return { id, first_name, last_name, phone_number: phone_number ?? null, avatar: avatar ?? null, is_active: Boolean(is_active), role: role || null };
}

function cleanPoll(p) {
  const out = {};
  for (const k of POLL_KEYS) out[k] = p[k] ?? (k === 'is_voted' ? false : k === 'options' ? [] : k === 'is_secret' || k === 'allow_change_vote' ? Boolean(p[k]) : p[k] ?? null);
  return JSON.parse(JSON.stringify(out));
}

function cleanWalletTx(t) {
  const { id, amount, transaction_type, status, description, created_at } = t;
  return { id, amount: String(amount), transaction_type, status, description: description || '', created_at };
}

function okEnvelope(op, data, message = 'عملیات با موفقیت انجام شد', status = null, query = {}) {
  const responseStatus = status || op.response.status || (op.method === 'POST' ? 201 : 200);
  const requestScope = op.__mockScope || null;
  const effectiveQuery = { ...(op.__mockQuery || {}), ...query };
  if (Array.isArray(data) && requestScope && requestScope.method === 'GET' && shouldScopeList(op.path)) {
    data = filterScopeRecords(requestScope.db, data, requestScope.scope, op.path);
  }
  let wrapped = data;
  if (Array.isArray(data)) {
    const total = data.length;
    const page = Number(effectiveQuery.page || 1);
    const limit = Number(effectiveQuery.limit || effectiveQuery.page_size || Math.max(total, 20) || 20);
    const pages = Math.max(1, Math.ceil(total / Math.max(limit, 1)));
    const start = op.queryParams.some((p) => p.name === 'page') ? (page - 1) * limit : 0;
    const slice = op.queryParams.some((p) => p.name === 'page') ? data.slice(start, start + limit) : data.slice(0, effectiveQuery.limit || effectiveQuery.page_size || total || undefined);
    if (op.response.dataShape === 'items') {
      wrapped = { items: slice, pagination: { count: total, page, limit, pages, next: page < pages ? page + 1 : null, previous: page > 1 ? page - 1 : null } };
    } else if (op.response.dataShape === 'drf') {
      wrapped = { count: total, next: page < pages ? `?page=${page + 1}` : null, previous: page > 1 ? `?page=${page - 1}` : null, results: slice };
    } else {
      wrapped = slice;
    }
  }
  return { data: wrapped ?? null, raw: { success: true, status_code: responseStatus, message, data: wrapped ?? null }, message, status: responseStatus, success: true, mock: true };
}

function fail(message, status = 400, fieldErrors = {}) {
  throw new ApiError(message, { status, fieldErrors, data: { errors: fieldErrors } });
}

function requireAuth(op, helpers, db) {
  if (!op.security) return;
  const access = helpers.getAccessToken();
  if (!access) fail('ابتدا وارد حساب کاربری خود شوید.', 401);
  const p = jwtPayload(access);
  if (p?.exp && p.exp * 1000 < Date.now()) fail('نشست کاربری منقضی شده است. لطفاً دوباره وارد شوید.', 401);
  return p;
}

function forbidUnlessContext(db, claims, allowedRoles) {
  const ctx = activeContext(db, claims);
  if (!allowedRoles.includes(ctx.role)) fail(`نقش «${ROLE_LABEL_PERSIAN[ctx.role] || ctx.role}» مجاز به این عملیات نیست. لطفاً نقش فعال خود را تغییر دهید.`, 403);
}

const COLLECTIONS = {
  '/parking-spots': 'parkingSpots', '/storage-units': 'storageUnits', '/asset-assignments': 'assetAssignments',
  '/expenses': 'expenses', '/incomes': 'incomes', '/funds': 'funds',
  '/maintenance/tickets': 'tickets', '/maintenance/categories': 'maintenanceCategories',
  '/vendors': 'vendors', '/staff': 'staff', '/visitors': 'visitors', '/packages': 'packages',
  '/meters': 'meters', '/handovers': 'handovers', '/documents': 'documents',
  '/access/points': 'accessPoints', '/access/credentials': 'credentials', '/access/events': 'accessEvents', '/access/locks': 'accessLocks',
  '/amenities': 'amenities', '/bookings': 'bookings', '/meetings': 'meetings', '/board-members': 'boardMembers',
  '/bulletins': 'bulletins', '/emergency-contacts': 'emergencyContacts', '/complexes': 'complexes',
  '/charge-policies/overrides': 'policyOverrides', '/direct-debits': 'directDebits', '/prepayments': 'prepayments', '/invoice-dispatches': 'invoiceDispatches',
  '/settlements': 'settlements', '/rules': 'rules',
};

const MANAGER_WRITE_PREFIXES = ['/expenses', '/incomes', '/funds', '/charge-policies', '/direct-debits', '/prepayments', '/invoice-dispatches', '/access/', '/apartments', '/manager/', '/board-members', '/complexes', '/rules'];

function findCollectionKey(path) {
  const clean = path.replace(/\{[^}]+\}/g, 'item').replace(/\/item\/.*$/, '/');
  return Object.keys(COLLECTIONS)
    .sort((a, b) => b.length - a.length)
    .find((base) => clean.startsWith(base + '/') || clean === base);
}

function matchesRolePath(path) { return /(\{[^}]+\}|item)/.test(path); }

function softDeleteFilter(items) { return items.filter((x) => !x._deleted); }

function recordIdFromPath(op, pathParams) {
  return pathParams.id || pathParams.uid || null;
}

async function parseMultipartBody(raw) {
  if (!(typeof FormData !== 'undefined' && raw instanceof FormData)) return raw || {};
  const obj = {};
  for (const [k, v] of raw.entries()) {
    if (typeof v === 'string') obj[k] = v;
    else {
      try { obj[k] = await fileToData(v); } catch { obj[k] = v.name; }
      obj[`${k}_name`] = v.name;
    }
  }
  return obj;
}

function fileToData(file) {
  return new Promise((resolve) => {
    if (typeof FileReader === 'undefined') return resolve(file.name || 'file');
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => resolve(file.name || 'file');
    reader.readAsDataURL(file);
  });
}

function managerScopeUnits(db, claims) {
  return reportScope(db, claims).units;
}

function ownedUnits(db, claims) {
  const userId = claims ? claims.user_id || null : db.activeUserId;
  return userId ? db.units.filter((u) => u.owner_user_id === userId) : [];
}

function reportScope(db, claims, apartmentId) {
  const ctx = activeContext(db, claims);
  const hasClaim = (key) => Boolean(claims && Object.prototype.hasOwnProperty.call(claims, key));
  const role = hasClaim('role') ? claims.role : ctx.role;
  const restrictedUnits = role === 'owner' || role === 'resident';
  const explicitApartment = apartmentId || null;
  const apartmentClaimPresent = hasClaim('apartment_id');
  const unitClaimPresent = hasClaim('unit_id');
  const claimedApartment = apartmentClaimPresent ? claims.apartment_id : ctx?.apartment_id;
  const claimedUnitId = unitClaimPresent ? claims.unit_id : ctx?.unit_id || null;
  const apartment_id = explicitApartment || (role === 'super_admin' && !claimedApartment ? null : claimedApartment) || null;
  // A null apartment is meaningful for super_admin only.  For every other
  // role it must not turn into an unrestricted query over all buildings.
  const emptyApartmentScope = role !== 'super_admin' && !apartment_id
    && (apartmentClaimPresent || !ctx?.apartment_id);
  let units;
  if (role === 'owner') {
    units = ownedUnits(db, claims);
    if (claimedUnitId) units = units.filter((unit) => unit.id === claimedUnitId);
  } else if (role === 'resident') {
    // A unit claim is not a privilege escalation: it must identify one of the
    // units assigned to this resident.  An explicit null unit yields no units;
    // only an omitted claim may use the saved context/user fallback.
    const userId = claims ? claims.user_id || null : db.activeUserId;
    units = userId ? db.units.filter((unit) => unit.resident_user_id === userId) : [];
    if (unitClaimPresent && !claimedUnitId) units = [];
    else if (claimedUnitId) units = units.filter((unit) => unit.id === claimedUnitId);
  } else units = db.units;
  if (apartment_id) units = units.filter((unit) => unit.apartment_id === apartment_id);
  if (emptyApartmentScope) units = [];
  return { role, ctx, apartment_id, units, unitIds: new Set(units.map((unit) => unit.id)), restrictedUnits, emptyApartmentScope };
}

function lateFeeSettingsFor(db, claims) {
  const scope = reportScope(db, claims);
  const key = scope.apartment_id || 'global';
  if (!db.lateFeeSettingsByApartment || typeof db.lateFeeSettingsByApartment !== 'object') db.lateFeeSettingsByApartment = {};
  // Preserve the existing APT1 object when loading an older demo database.
  if (!db.lateFeeSettingsByApartment[APT1]) {
    db.lateFeeSettingsByApartment[APT1] = { ...DEFAULT_LATE_FEE_SETTINGS, ...(db.lateFeeSettings || {}) };
  }
  if (!db.lateFeeSettingsByApartment[key]) db.lateFeeSettingsByApartment[key] = { ...DEFAULT_LATE_FEE_SETTINGS };
  return db.lateFeeSettingsByApartment[key];
}

// Building-level records in these paths remain readable by owners and residents
// in the same apartment.  They are not platform-global: the apartment check
// above still excludes records belonging to another building.
const SHARED_BUILDING_PATHS = [
  '/amenities/', '/vendors/', '/staff/', '/meetings/', '/documents/',
  '/access/points/', '/bulletins/', '/polls/', '/rules/', '/complexes/',
  '/emergency-contacts/', '/chat/rooms/', '/notifications/',
];

// Account, wallet, role and lookup resources are intentionally shared across
// apartments.  Keep this list explicit so adding a new building collection does
// not accidentally hide these resources (or expose building records globally).
const GLOBAL_RESOURCE_PATHS = [
  '/accounts/', '/users/', '/roles/', '/maintenance/categories/', '/polls/categories/',
  '/chat/members/', '/wallet/', '/notifications/preferences/',
];

function isSharedBuildingPath(path) {
  return SHARED_BUILDING_PATHS.some((prefix) => path.startsWith(prefix));
}

function isGlobalResourcePath(path) {
  return GLOBAL_RESOURCE_PATHS.some((prefix) => path === prefix || path.startsWith(prefix));
}

function shouldScopeList(path) {
  if (!path || isGlobalResourcePath(path) || path.startsWith('/auth/') || path.startsWith('/admin/')) return false;
  if (['/healthz', '/readyz', '/go-healthz', '/gateway-stage'].includes(path)) return false;
  // Apartment routes are administrative path-scoped endpoints. Their own
  // handlers already apply the apartment in the URL (and tests use newly
  // created apartments without first switching context).
  if (path.startsWith('/apartments/')) return false;
  return true;
}

function recordUnitId(record) {
  const value = record?.unit_id || record?.unit;
  return typeof value === 'object' ? value?.id || value?.unit_id : value;
}

function relatedUnitId(db, record) {
  const direct = recordUnitId(record);
  if (direct) return direct;
  if (record?.meter_id) return db.meters.find((item) => item.id === record.meter_id)?.unit_id || null;
  if (record?.parking_id) return db.parkingSpots.find((item) => item.id === record.parking_id)?.unit_id || null;
  if (record?.storage_id) return db.storageUnits.find((item) => item.id === record.storage_id)?.unit_id || null;
  return null;
}

function filterScopeRecords(db, records, scope, path = '') {
  if (isGlobalResourcePath(path)) return records;
  if (scope.emptyApartmentScope) return [];
  const shared = isSharedBuildingPath(path);
  return records.filter((record) => {
    if (!record || typeof record !== 'object') return true;
    if (scope.apartment_id && record.apartment_id && record.apartment_id !== scope.apartment_id) return false;
    const unitId = relatedUnitId(db, record);
    if (unitId) {
      const unit = db.units.find((item) => item.id === unitId || item.unit_id === unitId);
      if (unit && scope.apartment_id && unit.apartment_id !== scope.apartment_id) return false;
      if (scope.restrictedUnits && !scope.unitIds.has(unitId)) return false;
      return true;
    }
    const unitIds = Array.isArray(record?.unit_ids) ? record.unit_ids : [];
    if (unitIds.length) {
      const units = unitIds.map((id) => db.units.find((item) => item.id === id || item.unit_id === id)).filter(Boolean);
      if (scope.apartment_id && units.some((unit) => unit.apartment_id !== scope.apartment_id)) return false;
      if (scope.restrictedUnits && units.some((unit) => !scope.unitIds.has(unit.id))) return false;
      return true;
    }
    if (record.fund_id) {
      const fund = db.funds.find((item) => item.id === record.fund_id);
      if (fund && scope.apartment_id && fund.apartment_id !== scope.apartment_id) return false;
      if (scope.restrictedUnits && !shared) return false;
      return !scope.apartment_id || fund?.apartment_id === scope.apartment_id || shared;
    }
    if (record.charge || record.charge_id || record.apartment_charge) {
      const chargeId = record.charge || record.charge_id || record.apartment_charge;
      const charge = db.charges.find((item) => item.id === chargeId);
      if (charge && scope.apartment_id && charge.apartment_id !== scope.apartment_id) return false;
      if (scope.restrictedUnits && !shared) return false;
      return !scope.apartment_id || charge?.apartment_id === scope.apartment_id || shared;
    }
    if (record.room_id) {
      const room = db.rooms.find((item) => item.id === record.room_id);
      if (!scope.apartment_id) return !scope.restrictedUnits || shared;
      if (room?.apartment_id) return room.apartment_id === scope.apartment_id;
      return scope.apartment_id === APT1 && (shared || !scope.restrictedUnits);
    }
    if (record.apartment_id) {
      if (scope.apartment_id && record.apartment_id !== scope.apartment_id) return false;
      return shared || !scope.restrictedUnits;
    }
    // A platform administrator without a building scope can see every record.
    if (!scope.apartment_id) return !scope.restrictedUnits || shared;
    // Legacy demo rows predate apartment stamps. They belong to APT1; newly
    // created rows are stamped by the write boundary below.
    return scope.apartment_id === APT1 && (shared || !scope.restrictedUnits);
  });
}

const TARGET_COLLECTIONS = {
  ...COLLECTIONS,
  '/bills': 'bills', '/resident/bills': 'bills', '/owner/bills': 'bills',
  '/charges': 'charges', '/distributions': 'distributions',
  '/chat/rooms': 'rooms', '/polls': 'polls', '/notifications': 'notifications',
  '/units': 'units', '/unit-profiles': 'unitProfiles', '/manager/units': 'units',
};

function findTargetCollectionKey(path) {
  const clean = path.replace(/\{[^}]+\}/g, 'item').replace(/\/item\/.*$/, '/');
  return Object.keys(TARGET_COLLECTIONS)
    .sort((a, b) => b.length - a.length)
    .find((base) => clean.startsWith(base + '/') || clean === base);
}

function requestTargetRecords(db, op, args) {
  const path = op.path;
  if (path.startsWith('/apartments/') || path.startsWith('/manager/apartments/')) return [];
  const params = args.pathParams || {};
  const targets = [];
  if (params.unit_id) {
    const unit = db.units.find((item) => item.id === params.unit_id || item.unit_id === params.unit_id);
    if (unit) targets.push(unit);
  }
  if (params.room_id) {
    const room = db.rooms.find((row) => row.id === params.room_id);
    if (room) targets.push(room);
  }
  if (params.id) {
    if (path.startsWith('/financial-items/')) {
      const item = [...db.expenses, ...db.incomes, ...db.fundEntries, ...db.settlements].find((row) => row.id === params.id);
      if (item) targets.push(item);
    } else if (path.startsWith('/owner/residents/')) {
      const unit = db.units.find((row) => row.id === params.id || row.resident_user_id === params.id);
      if (unit) targets.push(unit);
    } else {
      const key = findTargetCollectionKey(path);
      const item = key ? (db[TARGET_COLLECTIONS[key]] || []).find((row) => row.id === params.id) : null;
      if (item) targets.push(item);
    }
  }
  if (params.complex_id) {
    const complex = db.complexes.find((row) => row.id === params.complex_id);
    if (complex) targets.push(complex);
  }
  if (params.block_id) {
    const block = db.complexBlocks.find((row) => row.id === params.block_id);
    if (block) targets.push(block);
  }
  return targets;
}

function assertRequestTargetScope(db, op, args, scope) {
  for (const record of requestTargetRecords(db, op, args)) {
    if (!filterScopeRecords(db, [record], scope, op.path).length) {
      fail('این رکورد در زمینهٔ فعال حساب در دسترس نیست.', 403);
    }
  }
}

function relationId(value) {
  return typeof value === 'object' && value !== null ? value.id || value.unit_id || value.apartment_id : value;
}

function assertBodyScope(db, op, args, scope) {
  if (op.method === 'GET' || op.path.startsWith('/apartments/')) return;
  const body = typeof FormData !== 'undefined' && args.body instanceof FormData
    ? Object.fromEntries(args.body.entries())
    : args.body || {};
  const deny = () => fail('مقدار ارسال‌شده به زمینهٔ فعال حساب تعلق ندارد.', 403);
  const checkUnit = (value) => {
    const id = relationId(value);
    if (!id) return;
    const unit = db.units.find((item) => item.id === id || item.unit_id === id);
    if (!unit) { if (scope.restrictedUnits) deny(); return; }
    if (!filterScopeRecords(db, [unit], scope, '/units/').length) deny();
  };
  const checkApartment = (value) => {
    const id = relationId(value);
    if (id && scope.apartment_id && id !== scope.apartment_id) deny();
  };
  const checkRelated = (value, collection, path) => {
    const id = relationId(value);
    if (!id) return;
    const record = (db[collection] || []).find((item) => item.id === id);
    if (record && !filterScopeRecords(db, [record], scope, path).length) deny();
  };
  for (const key of ['unit_id', 'unit']) checkUnit(body[key]);
  for (const key of ['unit_ids', 'selected_units']) {
    const values = Array.isArray(body[key]) ? body[key] : body[key] ? [body[key]] : [];
    for (const value of values) checkUnit(value);
  }
  for (const key of ['apartment_id']) checkApartment(body[key]);
  checkRelated(body.fund_id, 'funds', '/funds/');
  // The transfer contract reuses fund_type for the source fund id/title.  It
  // is a relation when it matches a fund, not merely a display enum value.
  if (op.path === '/funds/transfers/') checkRelated(body.fund_type, 'funds', '/funds/');
  for (const key of ['charge', 'charge_id', 'apartment_charge']) checkRelated(body[key], 'charges', '/charges/');
  checkRelated(body.meter_id, 'meters', '/meters/');
  checkRelated(body.access_point_id, 'accessPoints', '/access/points/');
  checkRelated(body.parking_id, 'parkingSpots', '/parking-spots/');
  checkRelated(body.storage_id, 'storageUnits', '/storage-units/');
  checkRelated(body.amenity_id, 'amenities', '/amenities/');
  checkRelated(body.unit_charge_id, 'bills', '/bills/');
  checkRelated(body.complex_id, 'complexes', '/complexes/');
  checkRelated(body.block_id, 'complexBlocks', '/complexes/');
  checkRelated(body.room_id, 'rooms', '/chat/rooms/');
  if (op.path === '/bills/inquiry/') {
    const code = String(body.code || '').trim();
    const bill = db.bills.find((item) => item.id === code || String(item.code) === code);
    if (bill && !filterScopeRecords(db, [bill], scope, '/bills/').length) deny();
  }
  if (op.path === '/chat/rooms/private/' && op.method === 'POST') {
    const room = db.rooms.find((item) => item.room_type === 'private' && (item.peer_id === body.user_id || item.user_id === body.user_id));
    if (room && !filterScopeRecords(db, [room], scope, '/chat/rooms/').length) deny();
  }
  const messageIds = Array.isArray(body.message_ids) ? body.message_ids : body.message_ids ? [body.message_ids] : [];
  for (const id of messageIds) {
    const message = db.messages.find((item) => item.id === id);
    if (message && !filterScopeRecords(db, [message], scope, '/chat/rooms/').length) deny();
  }
}

function assertManagerWriteRole(op, scope) {
  if (['manager', 'super_admin'].includes(scope.role)) return;
  if (MANAGER_WRITE_PREFIXES.some((prefix) => op.path.startsWith(prefix))) {
    fail('نقش فعال مجاز به این عملیات مدیریتی نیست.', 403);
  }
}

function assertApartmentPathScope(db, op, args, claims) {
  if (!op.path.startsWith('/apartments/') && !op.path.startsWith('/manager/apartments/')) return;
  const scope = reportScope(db, claims);
  if (scope.role === 'super_admin') return;
  if (scope.role !== 'manager') fail('این عملیات فقط برای مدیریت ساختمان مجاز است.', 403);
  const apartmentId = args.pathParams?.apartment_id;
  if (!apartmentId) {
    if (op.method !== 'GET') assertManagerWriteRole(op, scope);
    return;
  }
  if (apartmentId === scope.apartment_id) return;
  const apartment = db.apartments.find((item) => item.id === apartmentId || item.apartment_id === apartmentId);
  // The CRUD demo deliberately lets a manager create and then administer a
  // new apartment without an extra context switch. Seed apartments do not
  // carry this ownership marker and therefore require an explicit switch.
  if (apartment?.created_by && apartment.created_by === claims.user_id) return;
  fail('برای دسترسی به این ساختمان، زمینهٔ حساب را عوض کنید.', 403);
}

const BUILDING_WRITE_COLLECTIONS = BUILDING_SCOPE_COLLECTIONS;

function snapshotBuildingIds(db) {
  const snapshot = new Map();
  for (const key of BUILDING_WRITE_COLLECTIONS) {
    if (Array.isArray(db[key])) snapshot.set(key, new Set(db[key].map((row) => row?.id).filter(Boolean)));
  }
  return snapshot;
}

function inferredApartmentId(db, key, record) {
  return relatedApartmentId(db, key, record);
}

function stampBuildingWrites(db, before, scope) {
  let changed = false;
  for (const key of BUILDING_WRITE_COLLECTIONS) {
    if (!Array.isArray(db[key])) continue;
    const oldIds = before.get(key) || new Set();
    for (const record of db[key]) {
      if (!record?.id || oldIds.has(record.id) || record.apartment_id) continue;
      const apartment_id = inferredApartmentId(db, key, record) || scope.apartment_id || (scope.role === 'super_admin' ? null : APT1);
      if (apartment_id) { record.apartment_id = apartment_id; changed = true; }
    }
  }
  if (changed) saveDb();
}

function paginatedDRF(items) {
  return { count: items.length, next: null, previous: null, results: items };
}

async function handleMockRequestUnscoped(op, args = {}, helpers) {
  if (latency > 0) await new Promise((r) => setTimeout(r, latency + Math.floor(Math.random() * 90)));
  const db = loadDb();
  const pathParams = args.pathParams || {};
  const query = args.query || {};
  const body = args.body || {};
  const method = op.method;
  const path = op.path;
  const claims = requireAuth(op, helpers, db);
  const ctx = activeContext(db, claims);

  // Health & gateway probes (unauthenticated exact OpenAPI paths).
  if (method === 'GET' && (path === '/go-healthz')) return { data: { ok: true }, status: 200, success: true, mock: true };
  if (method === 'GET' && (path === '/healthz' || path === '/readyz')) return { data: null, status: 200, success: true, mock: true };
  if (method === 'GET' && path === '/gateway-stage') return { data: 'canary_pct=100', status: 200, success: true, mock: true };

  // Captcha and authentication contract (tokens are bare for /auth/token/*, envelope otherwise).
  if (method === 'GET' && path === '/auth/captcha/') {
    const token = newUuid();
    const a = 5 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 6);
    captchaAnswers.set(token, String(a + b));
    const captcha = { success: true, token, image_url: null, captcha_data: { token, question: `${toFaDigits(a)} + ${toFaDigits(b)} = ؟`, purpose: body.purpose || 'login', created_at: now(), is_used: false, is_verified: false }, expires_in_seconds: 120 };
    return { data: captcha, raw: captcha, status: 200, success: true, mock: true };
  }
  if (method === 'POST' && path === '/auth/captcha/validation/') {
    const expected = captchaAnswers.get(body.token);
    if (!expected || toEnglishDigits(body.answer) !== expected) fail('پاسخ کد امنیتی صحیح نیست.', 400, { answer: ['پاسخ کد امنیتی را دوباره وارد کنید.'] });
    return okEnvelope(op, { valid: true }, 'کد امنیتی تأیید شد');
  }
  if (method === 'POST' && ['/auth/otp/', '/auth/sessions/mobile/', '/auth/sessions/web/'].includes(path)) {
    const phone = toEnglishDigits(body.phone_number || '');
    if (!/^09\d{9}$/.test(phone)) fail('شماره همراه باید ۱۱ رقمی و با ۰۹ شروع شود.', 400, { phone_number: ['شماره همراه معتبر (مثل ۰۹۱۲۳۴۵۶۷۸۹) وارد کنید.'] });
    if (path === '/auth/sessions/web/' && body.captcha_token && !captchaAnswers.has(body.captcha_token)) {
      // A freshly issued captcha token may be used directly; accept any string returned by GET captcha.
    }
    otpCodes.set(phone, '123456');
    return okEnvelope(op, null, 'کد تأیید به شماره شما ارسال شد');
  }
  if (method === 'POST' && path === '/auth/registrations/') {
    const phone = toEnglishDigits(body.phone_number || '');
    if (!/^09\d{9}$/.test(phone)) fail('شماره همراه معتبر نیست.', 400, { phone_number: ['شماره همراه را به فرمت ۰۹xxxxxxxxx وارد کنید.'] });
    otpCodes.set(phone, '123456');
    return okEnvelope(op, null, 'کد ثبت‌نام ارسال شد');
  }
  const isOtpVerify = method === 'POST' && ['/auth/otp/verification/', '/auth/sessions/mobile/verification/', '/auth/sessions/web/verification/', '/auth/registrations/verification/', '/auth/sessions/mobile/registration/'].includes(path);
  if (isOtpVerify) {
    const phone = toEnglishDigits(body.phone_number || '');
    const code = String(toEnglishDigits(body.otp_code || ''));
    if (code !== '123456' && code !== otpCodes.get(phone)) fail('کد تأیید نادرست است.', 400, { otp_code: ['کد ۶ رقمی صحیح نیست. در محیط آزمایشی از ۱۲۳۴۵۶ استفاده کنید.'] });
    if (path === '/auth/otp/verification/') return okEnvelope(op, { verified: true }, 'شماره همراه با موفقیت تأیید شد');
    if ((path === '/auth/registrations/verification/' || path === '/auth/sessions/mobile/registration/') && !db.users.some((u) => u.phone_number === phone)) {
      const newUser = { id: newUuid(), first_name: body.first_name || 'کاربر', last_name: body.last_name || 'جدید', phone_number: phone, avatar: null, is_active: true, role: body.role || 'resident' };
      db.users.push(newUser);
      db.activeUserId = newUser.id;
      saveDb();
    } else {
      const existing = db.users.find((u) => u.phone_number === phone);
      if (existing) db.activeUserId = existing.id;
      if (body.password) db.passwords = { ...(db.passwords || {}), [phone]: body.password };
      saveDb();
    }
    const tokens = loginTokensForUser(db, currentUser(db));
    helpers.setTokenStore(tokens);
    return okEnvelope(op, tokens, 'ورود با موفقیت انجام شد');
  }
  if (method === 'POST' && path === '/auth/password/') {
    const phone = toEnglishDigits(body.phone_number || '');
    if (String(toEnglishDigits(body.otp_code)) !== '123456' && String(otpCodes.get(phone)) !== String(toEnglishDigits(body.otp_code))) {
      fail('کد بازیابی صحیح نیست.', 400, { otp_code: ['کد تأیید اشتباه است.'] });
    }
    db.passwords = { ...(db.passwords || {}), [phone]: body.password };
    saveDb();
    return okEnvelope(op, null, 'رمز عبور شما با موفقیت تغییر کرد');
  }
  if (method === 'POST' && (path === '/auth/token/' || path === '/auth/sessions/password/')) {
    const phone = toEnglishDigits(body.phone_number || '');
    const pass = body.password || '';
    const expected = db.passwords?.[phone] || (phone === '09120000000' ? 'Demo@1234' : '');
    if (!pass || pass !== expected) {
      if (path === '/auth/token/') {
        const errBody = { detail: 'شماره همراه یا رمز عبور صحیح نیست.', code: 'token_not_valid' };
        throw new ApiError(errBody.detail, { status: 401, data: errBody });
      }
      fail('شماره همراه یا رمز عبور نادرست است. در محیط آزمایشی از شماره ۰۹۱۲۰۰۰۰۰۰۰ و رمز Demo@1234 استفاده کنید.', 401);
    }
    const user = db.users.find((u) => u.phone_number === phone) || db.users[0];
    db.activeUserId = user.id;
    const tokens = loginTokensForUser(db, user);
    db.activeContextKey = contextKey(db.contexts.find((c) => c.role === (user.role === 'owner' ? 'owner' : user.role === 'resident' ? 'resident' : 'manager')) || db.contexts[0]);
    saveDb();
    helpers.setTokenStore(tokens);
    if (path === '/auth/token/') {
      const t = { access: tokens.access, refresh: tokens.refresh };
      return { data: t, raw: t, status: 200, success: true, mock: true };
    }
    return okEnvelope(op, tokens, 'خوش آمدید! ورود با موفقیت انجام شد');
  }
  if (method === 'POST' && path === '/auth/registrations/mobile/') {
    const phone = toEnglishDigits(body.phone_number || '');
    if (!/^09\d{9}$/.test(phone)) fail('شماره همراه معتبر نیست.', 400, { phone_number: ['شماره همراه معتبر وارد کنید.'] });
    return okEnvelope(op, { status: 'pending_verification' }, 'فرآیند ثبت‌نام آغاز شد. کد تأیید ارسال شود.');
  }
  if (method === 'POST' && path === '/auth/token/refresh/') {
    const p = jwtPayload(body.refresh);
    if (!body.refresh || !p) fail('توکن بازنشانی معتبر نیست.', 401);
    const current = activeContext(db, p);
    const has = (key) => Object.prototype.hasOwnProperty.call(p, key);
    const role = has('role') ? p.role : current.role;
    const apartment_id = has('apartment_id') ? p.apartment_id : current.apartment_id;
    const unit_id = has('unit_id') ? p.unit_id : current.unit_id;
    const t = makeTokens(role, apartment_id, unit_id, p.user_id || db.activeUserId);
    helpers.setTokenStore(t);
    const pair = { access: t.access, refresh: t.refresh };
    return { data: pair, raw: pair, status: 200, success: true, mock: true };
  }

  // Accounts and context switching.
  if (method === 'GET' && path === '/accounts/') {
    return okEnvelope(op, { user: cleanUser(currentUser(db)), contexts: db.contexts.map((c) => ({ ...c })) }, 'فهرست حساب‌ها دریافت شد');
  }
  if (method === 'GET' && path === '/accounts/context/') {
    return okEnvelope(op, { ...ctx }, 'زمینه فعال دریافت شد');
  }
  if (method === 'POST' && path === '/accounts/context/switch/') {
    // Omitted filters may select the demo context for a role.  Explicit nulls
    // are different: they must not silently select another unit or building.
    const found = matchContext(db.contexts, body);
    if (!found) fail('این ترکیب نقش و ساختمان برای حساب شما ثبت نشده است.', 403);
    db.activeContextKey = contextKey(found);
    saveDb();
    const tokens = makeTokens(found.role, found.apartment_id, found.unit_id);
    helpers.setTokenStore(tokens);
    const u = currentUser(db);
    const context = { id: u.id, first_name: u.first_name, last_name: u.last_name, phone_number: u.phone_number, role: found.role, apartment_id: found.apartment_id, unit_id: found.unit_id };
    return okEnvelope(op, { ...tokens, context }, `نقش فعال به «${ROLE_LABEL_PERSIAN[found.role] || found.role}» تغییر کرد`);
  }

  // Current user profile, roles, preferences.
  if (path === '/users/me/' && method === 'GET') return okEnvelope(op, cleanUser(currentUser(db)), 'اطلاعات حساب دریافت شد');
  if (path === '/users/me/profile/' && method === 'GET') return okEnvelope(op, cleanUser(currentUser(db)), 'پروفایل دریافت شد');
  if (path === '/users/me/profile/' && method === 'PUT') {
    const parsed = await parseMultipartBody(args.body);
    const u = currentUser(db);
    for (const k of ['first_name', 'last_name', 'phone_number', 'avatar']) if (parsed[k] !== undefined) u[k] = parsed[k];
    u.avatar_name = parsed.avatar_name;
    saveDb();
    return okEnvelope(op, cleanUser(u), 'پروفایل شما به‌روزرسانی شد');
  }
  if (path === '/users/me/password/' && method === 'PUT') {
    if (!body.password || String(body.password).length < 6) fail('رمز عبور باید حداقل ۶ کاراکتر باشد.', 400, { password: ['حداقل ۶ کاراکتر وارد کنید.'] });
    const u = currentUser(db);
    db.passwords = { ...(db.passwords || {}), [u.phone_number]: body.password };
    saveDb();
    return okEnvelope(op, null, 'رمز عبور شما با موفقیت تغییر کرد');
  }
  if (path === '/notifications/preferences/') {
    if (method === 'GET') return okEnvelope(op, JSON.parse(JSON.stringify(db.preferences)), 'تنظیمات اعلان‌ها دریافت شد');
    if (method === 'PUT') {
      db.preferences = { ...db.preferences, ...body };
      saveDb();
      return okEnvelope(op, db.preferences, 'تنظیمات اعلان‌ها ذخیره شد');
    }
  }
  if (path === '/notifications/' && method === 'GET') return okEnvelope(op, db.notifications.map((n) => ({ ...n })), 'اعلان‌ها دریافت شد');
  if (path === '/manager/notifications/' && method === 'GET') return okEnvelope(op, db.managerNotifications.map((n) => ({ ...n })), 'اعلان‌های مدیریتی دریافت شد');
  if (/^\/notifications\/[^/]+\/read\/$/.test(path) && method === 'POST') {
    const n = db.notifications.find((x) => x.id === pathParams.id);
    if (n) n.is_read = true;
    saveDb();
    return okEnvelope(op, null, 'اعلان به‌عنوان خوانده‌شده علامت خورد');
  }
  if (path === '/roles/' && method === 'GET') return okEnvelope(op, db.roles, 'نقش‌ها دریافت شدند');
  if (path === '/roles/' && method === 'POST') {
    if (!body.name) fail('نام نقش الزامی است.', 400, { name: ['نام نقش را وارد کنید.'] });
    const r = { id: newUuid(), name: body.name, description: body.description || '' };
    db.roles.push(r); saveDb();
    return okEnvelope(op, r, 'نقش جدید ایجاد شد', 201);
  }
  const userRolesMatch = path.match(/^\/users\/([^/]+)\/roles\/$/);
  if (userRolesMatch && ![''].includes(path)) {
    const uidVal = pathParams.uid || userRolesMatch[1];
    if (method === 'GET') return okEnvelope(op, db.roles.filter((r) => (db.userRoles[uidVal] || []).includes(r.id)), 'نقش‌های کاربر دریافت شد');
    if (method === 'POST') {
      const cur = new Set(db.userRoles[uidVal] || []);
      cur.add(body.role_id);
      db.userRoles[uidVal] = [...cur];
      saveDb();
      return okEnvelope(op, db.roles.filter((r) => cur.has(r.id)), 'نقش به کاربر اختصاص داده شد', 201);
    }
  }

  // Admin endpoints.
  if (path.startsWith('/admin/')) forbidUnlessContext(db, claims, ['super_admin']);
  if (path === '/admin/overview/' && method === 'GET') {
    return okEnvelope(op, { total_users: 1840, users: db.users.length, active_users: 1732, total_apartments: 42, apartments: db.apartments.length, total_units: 1840, active_managers: 39, new_this_month: 118 });
  }
  if (path === '/admin/apartments/' && method === 'GET') {
    return okEnvelope(op, db.apartments.filter((a) => matchesQuery(a, query.q)));
  }
  if (path === '/admin/users/' && method === 'GET') {
    const list = db.users.filter((u) => matchesQuery({ ...u, name: `${u.first_name} ${u.last_name}` }, query.q));
    return okEnvelope(op, query.limit ? list.slice(0, Number(query.limit)) : list);
  }
  if (/^\/admin\/users\/[^/]+\/super-admin\/$/.test(path)) {
    const u = db.users.find((x) => x.id === pathParams.id);
    if (!u) fail('کاربر پیدا نشد.', 404);
    if (method === 'POST') {
      userPreviousRoles.set(u.id, u.role || 'manager');
      u.role = 'super_admin';
      saveDb();
      return okEnvelope(op, cleanUser(u), 'دسترسی مدیر کل سامانه اعطا شد');
    }
    if (method === 'DELETE') {
      u.role = userPreviousRoles.get(u.id) || 'manager';
      saveDb();
      return okEnvelope(op, cleanUser(u), 'دسترسی مدیر کل سامانه لغو شد');
    }
  }

  // Complexes, apartments, rules, units, profiles, roles.
  if (path === '/complexes/' && method === 'GET') return okEnvelope(op, softDeleteFilter(db.complexes));
  if (path === '/complexes/' && method === 'POST') {
    if (!body.name) fail('نام مجتمع الزامی است.', 400, { name: ['نام مجتمع را وارد کنید.'] });
    const c = { id: newUuid(), name: body.name, title: body.name, city: body.city || '', address: body.address || '', created_at: now() };
    db.complexes.push(c); saveDb();
    return okEnvelope(op, c, 'مجتمع جدید ثبت شد', 201);
  }
  let m = path.match(/^\/complexes\/([^/]+)\/?$/);
  if (m) {
    const c = db.complexes.find((x) => x.id === pathParams.complex_id || x.id === m[1]);
    if (!c) fail('مجتمع پیدا نشد.', 404);
    if (method === 'PUT') {
      Object.assign(c, body, { title: body.name || c.title }); saveDb(); return okEnvelope(op, c, 'مجتمع به‌روزرسانی شد');
    }
    if (method === 'DELETE') {
      c._deleted = true; db.complexes = db.complexes.filter((x) => x.id !== c.id); saveDb(); return okEnvelope(op, null, 'مجتمع حذف شد');
    }
  }
  m = path.match(/^\/complexes\/([^/]+)\/blocks\/?$/);
  if (m && method === 'POST') {
    const complexId = pathParams.complex_id || m[1];
    const apt = db.apartments.find((a) => a.id === body.apartment_id || a.apartment_id === body.apartment_id);
    const block = { id: newUuid(), complex_id: complexId, apartment_id: body.apartment_id || null, title: apt?.title || 'بلوک جدید', created_at: now() };
    db.complexBlocks.push(block); saveDb();
    return okEnvelope(op, block, 'بلوک به مجتمع افزوده شد', 201);
  }
  m = path.match(/^\/complexes\/([^/]+)\/blocks\/([^/]+)\/?$/);
  if (m && method === 'DELETE') {
    db.complexBlocks = db.complexBlocks.filter((b) => b.id !== (pathParams.block_id || m[2]));
    saveDb(); return okEnvelope(op, null, 'بلوک از مجتمع جدا شد');
  }
  if (path === '/apartments/' && method === 'POST') {
    if (!body.title) fail('عنوان ساختمان الزامی است.', 400, { title: ['عنوان ساختمان را وارد کنید.'] });
    const id = newUuid();
    const apt = { id, apartment_id: id, title: body.title, description: body.description || '', options: body.options || [], status: body.status || 'active', units: [], units_count: 0, created_by: claims?.user_id || db.activeUserId, created_at: now() };
    db.apartments.push(apt);
    db.contexts.push({ apartment_id: id, title: apt.title, address: '', role: 'manager', unit_id: null, unit_title: '', lat: null, lng: null, options: { has_elevator: false, has_parking: false, has_roof: false, has_storage: false, has_lobby: false }, manager: null, units: null, floors: 0, floor: 0, is_active: true, is_platform_admin: false });
    saveDb();
    return okEnvelope(op, apt, 'ساختمان جدید با موفقیت ثبت شد', 201);
  }
  if (path === '/manager/apartments/' && method === 'GET') return okEnvelope(op, db.apartments);
  m = path.match(/^\/(manager\/)?apartments\/([^/]+)(\/status)?\/?$/);
  if (m && !path.endsWith('/dashboard/') && !path.endsWith('/rules/') && !path.endsWith('/units/')) {
    const id = pathParams.apartment_id || m[2];
    const apt = db.apartments.find((a) => a.id === id || a.apartment_id === id);
    if (!apt) fail('ساختمان پیدا نشد.', 404);
    if (method === 'PUT' && m[3] === '/status') { apt.status = body.status || 'active'; saveDb(); return okEnvelope(op, apt, 'وضعیت ساختمان تغییر کرد'); }
    if (method === 'PUT') {
      Object.assign(apt, body);
      const c = db.contexts.find((x) => x.apartment_id === apt.id && x.role === 'manager');
      if (c && apt.title) c.title = apt.title;
      saveDb(); return okEnvelope(op, apt, 'مشخصات ساختمان به‌روزرسانی شد');
    }
    if (method === 'DELETE') {
      db.apartments = db.apartments.filter((a) => a.id !== apt.id); saveDb(); return okEnvelope(op, null, 'ساختمان حذف شد');
    }
  }
  m = path.match(/^\/apartments\/([^/]+)\/rules\/$/);
  if (m && method === 'GET') return okEnvelope(op, db.rules.filter((r) => !r.apartment_id || r.apartment_id === (pathParams.apartment_id || m[1])), 'آیین‌نامه ساختمان دریافت شد');
  m = path.match(/^\/apartments\/([^/]+)\/units\/$/);
  if (m && method === 'POST') {
    const aptId = pathParams.apartment_id || m[1];
    const labels = Array.isArray(body.units) ? body.units : String(body.units || '').split(/[,،\n]/).filter(Boolean);
    if (!labels.length) fail('فهرست واحدها خالی است.', 400, { units: ['حداقل یک شماره یا عنوان واحد وارد کنید.'] });
    const created = labels.map((label) => {
      const id = newUuid();
      const n = db.units.length + 1;
      const u = { id, unit_id: id, apartment_id: aptId, title: `واحد ${label}`, name: `واحد ${label}`, code: String(label), status: 'vacant', is_active: true, created_at: now(), sort_index: n };
      db.units.push(u);
      db.unitProfiles.push({ id: newUuid(), unit_id: id, code: String(label), floor: 0, area_sqm: 0 });
      return u;
    });
    const apt = db.apartments.find((a) => a.id === aptId);
    if (apt) apt.units_count = (apt.units_count || 0) + created.length;
    saveDb();
    return okEnvelope(op, created, `${toFaDigits(created.length)} واحد جدید در ساختمان ثبت شد`, 201);
  }
  m = path.match(/^\/apartments\/([^/]+)\/dashboard\/$/);
  if (m && method === 'GET') return okEnvelope(op, buildManagerMetrics(db, claims, pathParams.apartment_id || m[1]));

  // Units, manager endpoints, unit detail / ledger / profile.
  if (path === '/manager/units/' && method === 'GET') return okEnvelope(op, scopeFilter(managerScopeUnits(db, claims), query), 'واحدهای مدیریتی دریافت شد');
  if (path === '/manager/units/summary/' && method === 'GET') return okEnvelope(op, scopeFilter(managerScopeUnits(db, claims), query), 'خلاصه واحدها دریافت شد');
  if (path === '/manager/dashboard/' && method === 'GET') {
    const list = [...db.tickets.slice(0, 5).map((t) => ({ ...t, item_kind: 'ticket' })), ...db.bulletins.slice(0, 3).map((b) => ({ ...b, item_kind: 'bulletin' }))];
    return okEnvelope(op, list, 'داشبورد مدیریت دریافت شد');
  }
  if (path === '/accounts/dashboard/' && method === 'POST') {
    const previewClaims = {
      ...claims,
      ...(body.role !== undefined ? { role: body.role } : {}),
      ...(body.apartment_id !== undefined ? { apartment_id: body.apartment_id } : {}),
      ...(body.unit_id !== undefined ? { unit_id: body.unit_id } : {}),
    };
    const role = previewClaims.role || ctx.role;
    if (role === 'owner') return okEnvelope(op, { role, summary: buildOwnerData(db, previewClaims).summary });
    if (role === 'resident') return okEnvelope(op, { role, bills: residentBills(db, previewClaims) });
    return okEnvelope(op, { role, summary: buildManagerMetrics(db, previewClaims) });
  }
  if (path === '/manager/roles/' && method === 'GET') {
    const list = managerScopeUnits(db, claims).map((u) => ({ ...u, id: u.id, unit_id: u.id, role: u.resident_name ? 'resident' : 'owner' }));
    return okEnvelope(op, scopeFilter(list, query), 'نقش‌های واحدها دریافت شد');
  }
  if (path === '/manager/roles/' && method === 'PUT') {
    const scopedUnits = managerScopeUnits(db, claims);
    const u = scopedUnits.find((x) => x.id === body.unit_id || x.unit_id === body.unit_id) || scopedUnits.find((x) => x.title === body.title);
    if (!u) fail('واحد موردنظر پیدا نشد.', 404);
    updateUnitRole(u, body);
    saveDb(); return okEnvelope(op, u, 'اطلاعات ساکن واحد به‌روزرسانی شد');
  }
  if (path === '/manager/transfer/' && method === 'POST') {
    if (!body.phone_number && !body.mobile) fail('شماره همراه مدیر جدید الزامی است.', 400, { phone_number: ['شماره همراه مدیر جدید را وارد کنید.'] });
    return okEnvelope(op, null, 'درخواست انتقال مدیریت ثبت شد');
  }
  if (path === '/manager/roles/' && method === 'POST') fail('سرویس پشتیبانی نمی‌شود.', 400);

  if (path === '/manager/units/' && method === 'POST') {
    const created = { id: newUuid(), unit_id: '', apartment_id: ctx.apartment_id || APT1, title: body.title || 'واحد جدید', ...body, created_at: now() };
    db.units.push(created); saveDb(); return okEnvelope(op, created, 'واحد ثبت شد', 201);
  }
  m = path.match(/^\/manager\/units\/([^/]+)(?:\/(invitations|charges|transactions))?\/?$/);
  if (m) {
    const uidParam = pathParams.unit_id || m[1];
    const sub = m[2];
    const u = db.units.find((x) => x.id === uidParam || x.unit_id === uidParam);
    if (!u && sub !== 'invitations') fail('واحد پیدا نشد.', 404);
    if (sub === 'invitations' && method === 'POST') {
      const phone = toEnglishDigits(body.phone_number || body.mobile || '');
      if (!/^09\d{9}$/.test(phone)) fail('شماره موبایل ساکن معتبر نیست.', 400, { phone_number: ['شماره ۱۱ رقمی معتبر وارد کنید.'] });
      if (u) {
        const personName = [body.first_name, body.last_name].filter(Boolean).join(' ') || body.full_name || '';
        if (body.role === 'owner') { u.owner_phone = phone; if (personName) u.owner_name = personName; u.owner_name = u.owner_name || u.owner_phone; }
        else { u.resident_phone = phone; if (personName) u.resident_name = personName; u.status = 'occupied'; }
      }
      saveDb();
      return okEnvelope(op, u || null, body.send_invitation === false ? 'اطلاعات ساکن ثبت شد' : 'دعوت‌نامه عضویت برای ساکن ارسال شد', 201);
    }
    if (sub === 'charges' && method === 'GET') return okEnvelope(op, db.bills.filter((b) => b.unit_id === uidParam), 'شارژهای واحد دریافت شد');
    if (sub === 'transactions' && method === 'GET') return okEnvelope(op, db.settlements.filter((s) => s.unit === uidParam).concat(db.ledger.filter((l) => l.unit_id === uidParam).map((l) => ({ ...l, created_at: l.created_at || now() }))), 'تراکنش‌های واحد دریافت شد');
    if (!sub && method === 'GET') return okEnvelope(op, u, 'جزئیات واحد دریافت شد');
    if (!sub && method === 'PUT') {
      Object.assign(u, body);
      if (body.area !== undefined) u.area_sqm = body.area;
      if (body.area !== undefined) u.area = body.area;
      if (body.title) u.name = body.title;
      saveDb(); return okEnvelope(op, u, 'اطلاعات واحد به‌روزرسانی شد');
    }
    if (!sub && method === 'DELETE') {
      db.units = db.units.filter((x) => x.id !== u.id); saveDb(); return okEnvelope(op, null, 'واحد حذف شد');
    }
  }

  m = path.match(/^\/units\/([^/]+)\/ledger\/?$/);
  if (m && method === 'GET') {
    const uidVal = pathParams.unit_id || m[1];
    const b = db.bills.filter((x) => x.unit_id === uidVal).map((x) => ({ ...x, kind: 'charge', value: String(x.amount), happened_on: x.created_at.slice(0, 10) }));
    return okEnvelope(op, [...b, ...db.ledger.filter((l) => l.unit_id === uidVal)], 'گردش حساب واحد دریافت شد');
  }
  if (m && method === 'POST') {
    const uidVal = pathParams.unit_id || m[1];
    const rec = { id: newUuid(), unit_id: uidVal, kind: body.kind || 'credit', value: String(body.value || '0'), title: body.title || body.description || 'تراکنش دستی حساب', description: body.description || body.note || '', note: body.note || '', happened_on: body.happened_on || todayIso(), created_at: now() };
    db.ledger.unshift(rec); saveDb();
    return okEnvelope(op, rec, 'سند حساب واحد ثبت شد', 201);
  }
  if (path === '/units/notifications/' && method === 'POST') {
    const targets = body.unit_ids?.length ? body.unit_ids : body.unit_id ? [body.unit_id] : [];
    const n = { id: newUuid(), title: body.title || 'اعلان ساختمان', description: body.description || body.note || '', is_read: false, unit_ids: targets, created_at: now() };
    db.notifications.unshift(n); saveDb();
    return okEnvelope(op, null, 'اعلان به واحدها ارسال شد');
  }
  m = path.match(/^\/units\/([^/]+)\/?$/);
  if (m) {
    const uidVal = pathParams.unit_id || m[1];
    const u = db.units.find((x) => x.id === uidVal || x.unit_id === uidVal);
    if (!u) fail('واحد موردنظر پیدا نشد.', 404);
    if (method === 'GET') return okEnvelope(op, { ...u, profile: db.unitProfiles.find((p) => p.unit_id === u.id) || null, apartment_title: db.apartments.find((a) => a.id === u.apartment_id)?.title }, 'اطلاعات کامل واحد دریافت شد');
    if (method === 'PUT') {
      const old = { ...u };
      Object.assign(u, body);
      if (body.full_name) u.resident_name = body.full_name;
      if (body.phone) u.resident_phone = body.phone;
      if (body.resident_name) u.resident_name = body.resident_name;
      if (body.resident_phone) u.resident_phone = body.resident_phone;
      if (body.is_active === false) u.status = 'vacant';
      if (body.is_active === true && u.status === 'vacant') u.status = 'occupied';
      u.title = body.title || old.title;
      saveDb(); return okEnvelope(op, u, 'اطلاعات واحد و ساکن به‌روزرسانی شد');
    }
  }

  if (path === '/unit-profiles/' && method === 'GET') return okEnvelope(op, db.unitProfiles.map((p) => ({ ...p, title: db.units.find((u) => u.id === p.unit_id)?.title })), 'پروفایل واحدها دریافت شد');
  m = path.match(/^\/unit-profiles\/([^/]+)\/?$/);
  if (m) {
    const uidVal = pathParams.unit_id || m[1];
    let p = db.unitProfiles.find((x) => x.unit_id === uidVal || x.id === uidVal);
    if (!p) { p = { id: newUuid(), unit_id: uidVal, area_sqm: 0, floor: 0 }; db.unitProfiles.push(p); }
    if (method === 'GET') return okEnvelope(op, p, 'مشخصات واحد دریافت شد');
    if (method === 'PUT') {
      Object.assign(p, body);
      const u = db.units.find((x) => x.id === p.unit_id);
      if (u && p.area_sqm) { u.area_sqm = Number(p.area_sqm); u.area = Number(p.area_sqm); }
      saveDb(); return okEnvelope(op, p, 'مشخصات فیزیکی واحد ذخیره شد');
    }
  }

  // Assets: parking, storage, assignments.
  for (const [base, key] of [['/parking-spots', 'parkingSpots'], ['/storage-units', 'storageUnits'], ['/asset-assignments', 'assetAssignments']]) {
    if (path === `${base}/`) {
      if (method === 'GET') return okEnvelope(op, enrichAssetList(db, db[key]), 'فهرست دریافت شد');
      if (method === 'POST') {
        const item = { id: newUuid(), ...body, created_at: now() };
        db[key].push(item); saveDb();
        return okEnvelope(op, item, base === '/asset-assignments/' ? 'تخصیص جایگاه و انباری ثبت شد' : 'رکورد جدید ایجاد شد', 201);
      }
    }
    m = path.match(new RegExp(`^${base.replace('/', '\\/')}\\/([^/]+)\\/?$`));
    if (m) {
      const idx = db[key].findIndex((x) => x.id === (pathParams.id || m[1]));
      if (idx < 0) fail('رکورد پیدا نشد.', 404);
      if (method === 'PUT') { Object.assign(db[key][idx], body); saveDb(); return okEnvelope(op, db[key][idx], 'ویرایش با موفقیت ذخیره شد'); }
      if (method === 'DELETE') { db[key].splice(idx, 1); saveDb(); return okEnvelope(op, null, 'رکورد حذف شد'); }
    }
  }

  // Charges, financial settings, distributions.
  if (path === '/charges/' && method === 'GET') return okEnvelope(op, db.charges.map((c) => ({ ...c, unit_count: c.include_all_units !== false ? managerScopeUnits(db, claims).length : (c.selected_units || []).length })), 'شارژها دریافت شدند');
  if (path === '/charges/search/' && method === 'GET') {
    return okEnvelope(op, db.charges.filter((c) => matchesQuery(c, query.q)), 'جست‌وجوی شارژ');
  }
  if (path === '/charges/' && method === 'POST') {
    if (!body.title || !body.total_amount) fail('عنوان و مبلغ کل شارژ الزامی است.', 400, { ...(!body.title ? { title: ['عنوان شارژ را وارد کنید.'] } : {}), ...(!body.total_amount ? { total_amount: ['مبلغ کل شارژ را وارد کنید.'] } : {}) });
    const ch = { id: newUuid(), ...body, ...(ctx.apartment_id ? { apartment_id: ctx.apartment_id } : {}), is_active: body.is_active ?? true, created_at: now() };
    db.charges.unshift(ch);
    const target = ch.include_all_units === false ? db.units.filter((u) => (ch.selected_units || []).includes(u.id)) : unitsForContext(db, claims);
    const per = divideMoney(ch.total_amount, Math.max(target.length, 1), 0);
    for (const u of target) {
      db.bills.unshift({ id: newUuid(), code: String(Math.floor(100000000000 + Math.random() * 899999999999)), title: ch.title, description: ch.description || '', amount: per, total_amount: String(per), status: 'unpaid', due_date: ch.due_date || addDaysIso(20), unit_id: u.id, unit_title: u.title, charge: ch.id, created_at: now() });
    }
    saveDb();
    return okEnvelope(op, ch, 'شارژ ثبت شد و صورتحساب واحدها تولید شد', 201);
  }
  if (path === '/charges/units/' && method === 'GET') return okEnvelope(op, { categories: db.maintenanceCategories.map((c) => ({ id: c.id, name: c.name })), units: unitsForContext(db, claims) });
  if (path === '/charge-splits/preview/' && method === 'GET') {
    const us = unitsForContext(db, claims);
    const areaTotal = sumMoney(us.map((u) => moneyInput(u.area_sqm) || '100'));
    const totalArea = compareMoney(areaTotal, 0) === 0 ? '1' : areaTotal;
    return okEnvelope(op, { items: us.map((u) => {
      const area = moneyInput(u.area_sqm) || '100';
      return {
        unit_id: u.id,
        unit_title: u.title,
        area_sqm: u.area_sqm,
        share_percent: divideMoney(multiplyMoney(area, '100'), totalArea, 2),
        charge_coefficient: divideMoney(multiplyMoney(area, String(us.length)), totalArea, 3),
      };
    }) });
  }
  if (path === '/charges/settings/' && method === 'POST') {
    const scope = reportScope(db, claims);
    const key = body.charge || body.apartment_charge || `default:${scope.apartment_id || 'global'}`;
    db.chargeSettings[key] = { ...(db.chargeSettings[key] || {}), ...body };
    saveDb(); return okEnvelope(op, db.chargeSettings[key], 'تنظیمات مالی شارژ ثبت شد', 201);
  }
  m = path.match(/^\/charges\/([^/]+)\/?$/);
  if (m) {
    const chId = pathParams.id || m[1];
    const ch = db.charges.find((c) => c.id === chId);
    if (!ch) fail('شارژ موردنظر پیدا نشد.', 404);
    if (method === 'GET') return okEnvelope(op, ch, 'جزئیات شارژ دریافت شد');
    if (method === 'PUT') { Object.assign(ch, body); saveDb(); return okEnvelope(op, ch, 'شارژ به‌روزرسانی شد'); }
    if (method === 'DELETE') { db.charges = db.charges.filter((c) => c.id !== ch.id); saveDb(); return okEnvelope(op, null, 'شارژ حذف شد'); }
  }
  m = path.match(/^\/charges\/([^/]+)\/(distributions|settings|unit-charges)\/?$/);
  if (m) {
    const chId = pathParams.id || m[1];
    const kind = m[2];
    if (kind === 'settings') {
      if (method === 'GET') return okEnvelope(op, db.chargeSettings[chId] || { charge: chId, ...lateFeeSettingsFor(db, claims) });
      if (method === 'PUT' || method === 'PATCH') { db.chargeSettings[chId] = { ...(db.chargeSettings[chId] || {}), ...body, charge: chId }; saveDb(); return okEnvelope(op, db.chargeSettings[chId], 'تنظیمات شارژ ذخیره شد'); }
    }
    if (kind === 'distributions') {
      return okEnvelope(op, db.distributions.filter((d) => d.charge === chId || !d.charge).map((d) => ({ ...d, unit_title: db.units.find((u) => u.id === (d.unit_id || d.unit))?.title || d.title })));
    }
    if (kind === 'unit-charges') return okEnvelope(op, db.bills.filter((b) => b.charge === chId));
  }
  m = path.match(/^\/distributions\/([^/]+)\/?$/);
  if (m && method === 'PUT') {
    const d = db.distributions.find((x) => x.id === (pathParams.id || m[1])) || { id: newUuid() };
    if (!db.distributions.includes(d)) db.distributions.push(d);
    Object.assign(d, body); saveDb(); return okEnvelope(op, d, 'ضریب تسهیم به‌روزرسانی شد');
  }
  if (path === '/settings/late-fees/') {
    const settings = lateFeeSettingsFor(db, claims);
    if (method === 'GET') return okEnvelope(op, settings);
    if (method === 'PUT') {
      Object.assign(settings, body);
      const scope = reportScope(db, claims);
      // Keep the legacy APT1 field synchronized for older consumers.
      if (scope.apartment_id === APT1) db.lateFeeSettings = settings;
      saveDb(); return okEnvelope(op, settings, 'تنظیمات جریمه دیرکرد ذخیره شد');
    }
  }
  if (path === '/settings/distributions/' && method === 'GET') return okEnvelope(op, db.unitProfiles.map((p) => ({ ...p, unit_title: db.units.find((u) => u.id === p.unit_id)?.title })));
  m = path.match(/^\/settings\/distributions\/([^/]+)\/?$/);
  if (m) {
    const uId = pathParams.unit_id || m[1];
    let s = db.distributions.find((x) => x.unit_id === uId && (!body.charge || x.charge === body.charge));
    if (!s) { s = { id: newUuid(), unit_id: uId, charge: body.charge || null }; db.distributions.push(s); }
    if (method === 'GET') return okEnvelope(op, s);
    if (method === 'PUT') { Object.assign(s, body); saveDb(); return okEnvelope(op, s, 'تنظیم تسهیم واحد ذخیره شد'); }
  }

  // Bills, inquiry, shares, statement, owner & resident bills.
  if (path === '/bills/' && method === 'GET') return okEnvelope(op, db.bills, 'قبوض دریافت شد');
  if (path === '/bills/search/' && method === 'GET') return okEnvelope(op, db.bills.filter((b) => matchesQuery(b, query.q)), 'نتایج جست‌وجوی قبض');
  if (path === '/bills/inquiry/' && method === 'POST') {
    const code = String(body.code || '').trim();
    const b = db.bills.find((x) => String(x.code) === code || x.id === code);
    if (!b) fail('قبضی با این کد پیدا نشد. کد قبض را از فهرست قبوض کپی کنید.', 404, { code: ['کد قبض معتبر نیست.'] });
    return okEnvelope(op, { ...b, inquiry_status: 'found' }, 'استعلام قبض با موفقیت انجام شد');
  }
  m = path.match(/^\/bills\/([^/]+)(?:\/(statement|shares))?\/?$/);
  if (m) {
    const id = pathParams.id || m[1];
    const sub = m[2];
    const b = db.bills.find((x) => x.id === id);
    if (sub === 'shares' && method === 'POST') {
      if (!b) fail('قبض پیدا نشد.', 404);
      const ids = body.unit_ids || [];
      b.unit_ids = ids;
      b.unit_id = ids[0] || b.unit_id;
      saveDb();
      return okEnvelope(op, b, 'سهم واحدها از قبض ثبت شد', 201);
    }
    if (sub === 'statement' && method === 'GET') {
      return okEnvelope(op, db.settlements.filter((s) => !s.unit || s.unit === b?.unit_id), 'صورت‌حساب قبض دریافت شد');
    }
    if (sub) return okEnvelope(op, []);
    if (!b) fail('قبض پیدا نشد.', 404);
    if (method === 'GET') return okEnvelope(op, b, 'جزئیات قبض دریافت شد');
    if (method === 'PUT' || method === 'PATCH') { Object.assign(b, body); saveDb(); return okEnvelope(op, b, 'قبض ویرایش شد'); }
    if (method === 'DELETE') { db.bills = db.bills.filter((x) => x.id !== b.id); saveDb(); return okEnvelope(op, null, 'قبض حذف شد'); }
  }

  if (path === '/expenses/' || /^\/expenses\/([^/]+)(\/receipts)?\/?$/.test(path)) {
    const match = path.match(/^\/expenses\/([^/]+)(\/receipts)?\/?$/);
    if (path === '/expenses/' && method === 'GET') return okEnvelope(op, db.expenses, 'هزینه‌ها دریافت شدند');
    if (path === '/expenses/' && method === 'POST') {
      if (!body.title || body.amount === undefined) fail('عنوان و مبلغ هزینه الزامی است.', 400, { ...(!body.title ? { title: ['عنوان هزینه را وارد کنید.'] } : {}), ...(body.amount === undefined ? { amount: ['مبلغ هزینه را وارد کنید.'] } : {}) });
      const e = { id: newUuid(), ...body, ...(ctx.apartment_id ? { apartment_id: ctx.apartment_id } : {}), created_at: now() };
      db.expenses.unshift(e); saveDb();
      return okEnvelope(op, e, 'هزینه ساختمان ثبت شد', 201);
    }
    if (match) {
      const e = db.expenses.find((x) => x.id === (pathParams.id || match[1]));
      if (!e) fail('هزینه پیدا نشد.', 404);
      if (match[2] && method === 'POST') {
        Object.assign(e, body);
        e.has_receipt = true;
        saveDb(); return okEnvelope(op, e, 'اطلاعات رسید هزینه ثبت شد', 201);
      }
      if (method === 'GET') return okEnvelope(op, e, 'جزئیات هزینه دریافت شد');
      if (method === 'PUT') { Object.assign(e, body); saveDb(); return okEnvelope(op, e, 'هزینه ویرایش شد'); }
      if (method === 'DELETE') { db.expenses = db.expenses.filter((x) => x.id !== e.id); saveDb(); return okEnvelope(op, null, 'هزینه حذف شد'); }
    }
  }
  if (path === '/incomes/' && method === 'GET') return okEnvelope(op, db.incomes, 'درآمدها دریافت شدند');
  if (path === '/incomes/' && method === 'POST') {
    if (!body.title) fail('عنوان درآمد الزامی است.', 400, { title: ['عنوان درآمد را وارد کنید.'] });
    const inc = { id: newUuid(), ...body, ...(ctx.apartment_id ? { apartment_id: ctx.apartment_id } : {}), created_at: now() };
    db.incomes.unshift(inc); saveDb();
    return okEnvelope(op, inc, 'درآمد ساختمان ثبت شد', 201);
  }
  if (/^\/incomes\/[^/]+\/$/.test(path) && method === 'DELETE') {
    const id = pathParams.id || path.split('/')[2];
    db.incomes = db.incomes.filter((x) => x.id !== id); saveDb();
    return okEnvelope(op, null, 'درآمد حذف شد');
  }
  m = path.match(/^\/financial-items\/([^/]+)\/?$/);
  if (m && method === 'GET') {
    const id = pathParams.id || m[1];
    const item = [...db.expenses, ...db.incomes, ...db.fundEntries, ...db.settlements].find((x) => x.id === id);
    return okEnvelope(op, item || { id }, 'جزئیات ردیف مالی دریافت شد');
  }

  // Funds and ledger.
  if (path === '/funds/' && method === 'GET') return okEnvelope(op, db.funds.filter((f) => f.is_active !== false || true).map((f) => ({ ...f, balance: calcFundBalance(db, f) })), 'صندوق‌ها دریافت شدند');
  if (path === '/funds/summary/' && method === 'GET') return okEnvelope(op, db.funds.map((f) => ({ ...f, balance: calcFundBalance(db, f) })), 'خلاصه موجودی صندوق‌ها');
  if (path === '/funds/' && method === 'POST') {
    const f = { id: newUuid(), title: body.title || 'صندوق جدید', fund_type: body.fund_type || 'general', opening_balance: body.opening_balance ?? 0, bank_name: body.bank_name || '', account_holder: body.account_holder || '', iban: body.iban || '', description: body.description || '', is_active: body.is_active ?? true, ...(ctx.apartment_id ? { apartment_id: ctx.apartment_id } : {}), created_at: now() };
    db.funds.unshift(f); saveDb(); return okEnvelope(op, f, 'صندوق جدید ایجاد شد', 201);
  }
  if (path === '/funds/transfers/' && method === 'POST') {
    const amount = moneyInput(body.amount);
    if (amount === null || compareMoney(amount, 0) <= 0) fail('مبلغ انتقال را به درستی وارد کنید.', 400, { amount: ['مبلغ باید بزرگ‌تر از صفر باشد.'] });
    const scopedFunds = ctx.apartment_id ? db.funds.filter((fund) => fund.apartment_id === ctx.apartment_id) : db.funds;
    const from = scopedFunds.find((fund) => fund.id === body.fund_type || fund.fund_type === body.fund_type || fund.title === body.fund_type) || scopedFunds[0];
    const to = scopedFunds.find((fund) => fund.id !== from?.id) || scopedFunds[1];
    if (!from || !to) fail('برای انتقال بین صندوق‌ها به دو صندوق در ساختمان فعال نیاز است.', 400);
    db.fundEntries.unshift({ id: newUuid(), fund_id: from.id, apartment_id: from.apartment_id || ctx.apartment_id, amount, direction: 'debit', entry_type: 'transfer_out', title: 'انتقال بین صندوق‌ها', description: body.description || '', occurred_at: now(), created_at: now() });
    db.fundEntries.unshift({ id: newUuid(), fund_id: to.id, apartment_id: to.apartment_id || ctx.apartment_id, amount, direction: 'credit', entry_type: 'transfer_in', title: 'انتقال بین صندوق‌ها', description: body.description || '', occurred_at: now(), created_at: now() });
    saveDb();
    return okEnvelope(op, null, 'انتقال بین صندوق‌ها ثبت شد', 201);
  }
  m = path.match(/^\/funds\/([^/]+)\/(entries)\/?$/);
  if (m) {
    const fId = pathParams.id || m[1];
    const fund = db.funds.find((item) => item.id === fId);
    if (!fund) fail('صندوق موردنظر پیدا نشد.', 404);
    if (ctx.apartment_id && fund.apartment_id && fund.apartment_id !== ctx.apartment_id) fail('این صندوق در ساختمان فعال نیست.', 403);
    if (method === 'GET') return okEnvelope(op, db.fundEntries.filter((e) => e.fund_id === fId), 'تراکنش‌های صندوق دریافت شدند');
    if (method === 'POST') {
      const amount = moneyInput(body.amount);
      if (amount === null) fail('مبلغ سند صندوق معتبر نیست.', 400, { amount: ['مبلغ معتبر وارد کنید.'] });
      const entry = { id: newUuid(), fund_id: fId, apartment_id: fund.apartment_id || ctx.apartment_id, title: body.title || body.description || 'سند صندوق', description: body.description || '', amount, direction: body.direction || 'credit', entry_type: body.entry_type || 'manual', occurred_at: body.occurred_at || now(), created_at: now() };
      db.fundEntries.unshift(entry); saveDb();
      return okEnvelope(op, entry, 'سند جدید به صندوق افزوده شد', 201);
    }
  }
  m = path.match(/^\/funds\/([^/]+)\/?$/);
  if (m) {
    const f = db.funds.find((x) => x.id === (pathParams.id || m[1]));
    if (!f) fail('صندوق پیدا نشد.', 404);
    if (method === 'GET') return okEnvelope(op, { ...f, balance: calcFundBalance(db, f) }, 'جزئیات صندوق دریافت شد');
    if (method === 'PUT') { Object.assign(f, body); saveDb(); return okEnvelope(op, { ...f, balance: calcFundBalance(db, f) }, 'صندوق ویرایش شد'); }
    if (method === 'DELETE') { db.funds = db.funds.filter((x) => x.id !== f.id); saveDb(); return okEnvelope(op, null, 'صندوق حذف شد'); }
  }

  // Settlements and charge policies.
  if (path === '/settlements/' && method === 'GET') return okEnvelope(op, db.settlements.map((s) => ({ ...s, unit_title: db.units.find((u) => u.id === s.unit)?.title })), 'تسویه‌ها دریافت شدند');
  if (path === '/settlements/' && method === 'POST') {
    if (!body.unit || !body.amount) fail('واحد و مبلغ تسویه الزامی است.', 400, { ...(!body.unit ? { unit: ['واحد را انتخاب کنید.'] } : {}), ...(!body.amount ? { amount: ['مبلغ را وارد کنید.'] } : {}) });
    const s = { id: newUuid(), ...body, created_at: now() };
    db.settlements.unshift(s); saveDb();
    return okEnvelope(op, s, 'پرداخت نقدی یا کارت‌به‌کارت ثبت شد', 201);
  }
  m = path.match(/^\/settlements\/([^/]+)\/?$/);
  if (m && method === 'PUT') {
    const s = db.settlements.find((x) => x.id === (pathParams.id || m[1]));
    if (!s) fail('تسویه پیدا نشد.', 404);
    Object.assign(s, body); saveDb(); return okEnvelope(op, s, 'اطلاعات تسویه به‌روزرسانی شد');
  }
  if (path === '/charge-policies/') {
    const scope = reportScope(db, claims);
    const policies = filterScopeRecords(db, db.policies, scope, '/charge-policies/');
    if (method === 'GET') return okEnvelope(op, policies, 'سیاست پرداخت شارژ دریافت شد');
    if (method === 'PUT') {
      let policy = policies[0];
      if (!policy) {
        policy = { id: newUuid(), ...body, ...(scope.apartment_id ? { apartment_id: scope.apartment_id } : {}) };
        db.policies.unshift(policy);
      } else {
        Object.assign(policy, body);
        if (scope.apartment_id && !policy.apartment_id) policy.apartment_id = scope.apartment_id;
      }
      saveDb(); return okEnvelope(op, policy, 'سیاست پرداخت به‌روزرسانی شد');
    }
  }
  if (path === '/charge-policies/preview/' && method === 'GET') {
    const scope = reportScope(db, claims);
    const policies = filterScopeRecords(db, db.policies, scope, '/charge-policies/preview/');
    return okEnvelope(op, policies.map((policy, index) => {
      const unit = policy.unit ? db.units.find((item) => item.id === policy.unit) : scope.units[index % Math.max(scope.units.length, 1)];
      return { ...policy, unit: unit?.id || policy.unit || null, unit_title: unit?.title || policy.unit_title || null };
    }), 'پیش‌نمایش سیاست پرداخت شارژ دریافت شد');
  }
  if (path === '/charge-policies/overrides/' && method === 'GET') return okEnvelope(op, db.policyOverrides.map((p) => ({ ...p, unit_title: db.units.find((u) => u.id === p.unit)?.title })));
  if (path === '/charge-policies/overrides/' && method === 'POST') {
    const o = { id: newUuid(), ...body, created_at: now() }; db.policyOverrides.unshift(o); saveDb();
    return okEnvelope(op, o, 'سیاست استثنایی واحد ثبت شد', 201);
  }
  m = path.match(/^\/charge-policies\/overrides\/([^/]+)\/?$/);
  if (m && method === 'DELETE') { db.policyOverrides = db.policyOverrides.filter((x) => x.id !== (pathParams.id || m[1])); saveDb(); return okEnvelope(op, null, 'سیاست استثنایی حذف شد'); }
  if (path === '/direct-debits/' && method === 'GET') return okEnvelope(op, db.directDebits.map((d) => ({ ...d, unit_title: db.units.find((u) => u.id === d.unit)?.title })));
  if (path === '/direct-debits/' && method === 'POST') {
    const d = { id: newUuid(), ...body, status: body.status || 'active' }; db.directDebits.unshift(d); saveDb();
    return okEnvelope(op, d, 'مجوز برداشت مستقیم ایجاد شد', 201);
  }
  m = path.match(/^\/direct-debits\/([^/]+)\/?$/);
  if (m && method === 'PUT') { const d = db.directDebits.find((x) => x.id === (pathParams.id || m[1])); if (!d) fail('مجوز برداشت پیدا نشد.', 404); Object.assign(d, body); saveDb(); return okEnvelope(op, d, 'وضعیت مجوز برداشت تغییر کرد'); }
  m = path.match(/^\/direct-debits\/([^/]+)\/charges\/$/);
  if (m && method === 'POST') {
    const attempt = { id: newUuid(), unit_charge_id: body.unit_charge_id || null, amount: body.amount || 0, charge_type: body.charge_type || '', status: 'active', payer: 'direct_debit' };
    db.invoiceDispatches.unshift(attempt); saveDb();
    return okEnvelope(op, attempt, 'تلاش برداشت ثبت شد', 201);
  }
  if (path === '/prepayments/' && method === 'GET') return okEnvelope(op, db.prepayments.map((p) => ({ ...p, unit_title: db.units.find((u) => u.id === p.unit)?.title })));
  if (path === '/prepayments/' && method === 'POST') { const p = { id: newUuid(), ...body, created_at: now() }; db.prepayments.unshift(p); saveDb(); return okEnvelope(op, p, 'پیش‌پرداخت واحد ثبت شد', 201); }
  if (path === '/invoice-dispatches/' && method === 'GET') return okEnvelope(op, db.invoiceDispatches.map((d) => ({ ...d, unit_title: db.units.find((u) => u.id === d.unit)?.title })));
  if (path === '/invoice-dispatches/' && method === 'POST') {
    const r = { id: newUuid(), ...body, status: 'sent', created_at: now() }; db.invoiceDispatches.unshift(r); saveDb();
    return okEnvelope(op, r, 'یادآوری صورتحساب ارسال شد', 201);
  }

  // Owner endpoints and reports/dashboards.
  if (path === '/owner/dashboard/' && method === 'GET') {
    const data = buildOwnerData(db, claims);
    return okEnvelope(op, data.bills, 'داشبورد مالک دریافت شد');
  }
  if (path === '/owner/units/' && method === 'GET') return okEnvelope(op, ownedUnits(db, claims), 'واحدهای مالک دریافت شد');
  if (path === '/owner/units/management/' && method === 'GET') return okEnvelope(op, ownedUnits(db, claims), 'مدیریت واحدهای مالک');
  m = path.match(/^\/owner\/units\/management\/([^/]+)\/?$/);
  if (m && method === 'GET') {
    const u = ownedUnits(db, claims).find((x) => x.id === (pathParams.unit_id || m[1]));
    return okEnvelope(op, u || db.units.find((x) => x.id === (pathParams.unit_id || m[1])) || null, 'واحد مالک دریافت شد');
  }
  m = path.match(/^\/owner\/units\/([^/]+)\/resident\/?$/);
  if (m && method === 'PUT') {
    const u = db.units.find((x) => x.id === (pathParams.unit_id || m[1]));
    if (u) { Object.assign(u, body); if (body.resident_name) u.status = 'occupied'; saveDb(); }
    return okEnvelope(op, u || body, 'ساکن واحد تغییر کرد');
  }
  if (path === '/owner/residents/' && method === 'GET') {
    const list = ownedUnits(db, claims).filter((u) => u.resident_name).map((u) => ({ id: u.id, unit_id: u.id, resident_name: u.resident_name, resident_phone: u.resident_phone, phone: u.resident_phone, owner_name: u.owner_name, owner_phone: u.owner_phone, contract_end_date: u.contract_end_date, is_active: u.status !== 'vacant' }));
    return okEnvelope(op, list, 'ساکنین مالک دریافت شدند');
  }
  if (path === '/owner/residents/' && method === 'POST') {
    const u = db.units.find((x) => x.id === body.unit_id);
    if (u) { u.resident_name = body.resident_name || u.resident_name; u.resident_phone = body.resident_phone || body.phone || u.resident_phone; u.contract_end_date = body.contract_end_date || u.contract_end_date; u.status = 'occupied'; saveDb(); }
    return okEnvelope(op, { id: u?.id || newUuid(), ...body }, 'ساکن به واحد اضافه شد', 201);
  }
  m = path.match(/^\/owner\/residents\/([^/]+)\/?$/);
  if (m && method === 'PUT') {
    const id = pathParams.id || m[1];
    const u = db.units.find((x) => x.id === id || x.resident_user_id === id);
    if (u) { if (body.resident_name) u.resident_name = body.resident_name; if (body.resident_phone || body.phone) u.resident_phone = body.resident_phone || body.phone; if (body.contract_end_date) u.contract_end_date = body.contract_end_date; if (body.is_active !== undefined) u.status = body.is_active ? 'occupied' : 'vacant'; saveDb(); }
    return okEnvelope(op, u || body, 'اطلاعات ساکن ویرایش شد');
  }
  if (path === '/owner/bills/' && method === 'GET') {
    const ids = ownedUnits(db, claims).map((u) => u.id);
    return okEnvelope(op, db.bills.filter((b) => ids.includes(b.unit_id)), 'قبوض مالک دریافت شد');
  }
  if (path === '/owner/reports/owner/' && method === 'GET') {
    const data = buildOwnerData(db, claims);
    return okEnvelope(op, data.bills, 'گزارش مالی مالک دریافت شد');
  }
  if (path === '/owner/reports/residents/' && method === 'GET') {
    return okEnvelope(op, ownedUnits(db, claims).map((u) => ({ ...u, debt: sumMoney(db.bills.filter((b) => b.unit_id === u.id && b.status !== 'paid').map((b) => moneyInput(b.amount) || '0')) })), 'گزارش مالی ساکنین');
  }

  if (path === '/resident/dashboard/' && method === 'GET') return okEnvelope(op, residentBills(db, claims), 'داشبورد ساکن دریافت شد');
  if (path === '/resident/bills/' && method === 'GET') return okEnvelope(op, residentBills(db, claims), 'قبوض ساکن دریافت شد');
  if (path === '/resident/history/' && method === 'GET') return okEnvelope(op, residentBills(db, claims).filter((b) => b.status === 'paid'), 'تاریخچه پرداخت دریافت شد');
  m = path.match(/^\/resident\/bills\/([^/]+)\/?$/);
  if (m && method === 'GET') return okEnvelope(op, residentBills(db, claims).find((b) => b.id === (pathParams.id || m[1])) || db.bills.find((b) => b.id === (pathParams.id || m[1])), 'قبض دریافت شد');

  if (path === '/reports/financial/' && method === 'GET') {
    return okEnvelope(op, buildFinancialReport(db, claims));
  }
  if (path === '/reports/occupancy/' && method === 'GET') {
    return okEnvelope(op, buildOccupancyReport(db, claims));
  }

  // Maintenance endpoints.
  if (path === '/maintenance/categories/' && method === 'GET') return okEnvelope(op, db.maintenanceCategories, 'دسته‌بندی‌ها دریافت شدند');
  if (path === '/maintenance/categories/' && method === 'POST') {
    const c = { id: newUuid(), name: body.name || body.title || 'دسته جدید', description: body.description || '', rules: body.rules || '' };
    db.maintenanceCategories.push(c); saveDb(); return okEnvelope(op, c, 'دسته‌بندی جدید ساخته شد', 201);
  }
  if (path === '/maintenance/tickets/' && method === 'GET') {
    let list = db.tickets;
    if (ctx.role === 'resident' && ctx.unit_id) list = list.filter((t) => t.unit_id === ctx.unit_id);
    return okEnvelope(op, list, 'درخواست‌های تعمیر دریافت شد');
  }
  if (path === '/maintenance/tickets/' && method === 'POST') {
    if (!body.title) fail('عنوان درخواست تعمیر الزامی است.', 400, { title: ['عنوان درخواست را وارد کنید.'] });
    const u = db.units.find((x) => x.id === (body.unit_id || ctx.unit_id));
    const t = {
      id: newUuid(), title: body.title, description: body.description || '', priority: body.priority || 'medium', status: body.status || 'open',
      unit_id: body.unit_id || ctx.unit_id || null, category_id: body.category_id || null, cost: body.cost ?? null,
      category: db.maintenanceCategories.find((c) => c.id === body.category_id)?.name || '', unit_title: u?.title || '',
      comments: [], attachments: [], created_at: now(), updated_at: now(),
    };
    db.tickets.unshift(t); saveDb();
    return okEnvelope(op, t, 'درخواست تعمیر شما ثبت شد', 201);
  }
  m = path.match(/^\/maintenance\/tickets\/([^/]+)\/(attachments|comments)\/?$/);
  if (m) {
    const t = db.tickets.find((x) => x.id === (pathParams.id || m[1]));
    if (!t) fail('درخواست تعمیر پیدا نشد.', 404);
    if (method === 'POST') {
      if (m[2] === 'comments') { t.comments = [...(t.comments || []), body.body || body.note || body.description || ''] .filter(Boolean); }
      else t.attachments = [...(t.attachments || []), ...(body.attachments || [])];
      t.updated_at = now(); saveDb();
      return okEnvelope(op, t, m[2] === 'comments' ? 'دیدگاه شما ثبت شد' : 'پیوست با موفقیت بارگذاری شد', 201);
    }
  }
  m = path.match(/^\/maintenance\/tickets\/([^/]+)\/?$/);
  if (m) {
    const t = db.tickets.find((x) => x.id === (pathParams.id || m[1]));
    if (!t) fail('درخواست پیدا نشد.', 404);
    if (method === 'GET') return okEnvelope(op, t, 'جزئیات درخواست دریافت شد');
    if (method === 'PUT') {
      Object.assign(t, body);
      if (body.note) t.note = body.note;
      t.unit_title = db.units.find((u) => u.id === t.unit_id)?.title || t.unit_title;
      t.category = db.maintenanceCategories.find((c) => c.id === t.category_id)?.name || t.category;
      t.updated_at = now(); saveDb();
      return okEnvelope(op, t, 'درخواست تعمیر به‌روزرسانی شد');
    }
  }

  // Amenities, bookings, meters readings, building life, access controls.
  if (path === '/access/locks/sync/' && method === 'POST') {
    const scope = reportScope(db, claims);
    const debtorUnitIds = new Set(filterScopeRecords(db, db.bills, scope, '/bills/').filter((b) => b.status !== 'paid').map((b) => b.unit_id));
    let locked = 0;
    for (const unitId of debtorUnitIds) {
      let rec = db.accessLocks.find((l) => l.unit_id === unitId);
      if (!rec) { rec = { id: newUuid(), unit_id: unitId }; db.accessLocks.push(rec); }
      if (!rec.is_locked) locked += 1;
      rec.is_locked = true; rec.status = 'locked'; rec.reason = 'تسویه‌نشده بودن بدهی شارژ'; rec.lock_on_debt = 'true';
    }
    saveDb();
    return okEnvelope(op, { count: locked }, `وضعیت قفل تردد همگام‌سازی شد (${toFaDigits(locked)} واحد بدهکار)`);
  }
  if (path === '/amenities/' && method === 'GET') return okEnvelope(op, db.amenities, 'امکانات رفاهی دریافت شدند');
  if (path === '/amenities/' && method === 'POST') { const a = { id: newUuid(), ...body, is_active: body.is_active ?? true, created_at: now() }; db.amenities.push(a); saveDb(); return okEnvelope(op, a, 'امکان رفاهی ثبت شد', 201); }
  m = path.match(/^\/amenities\/([^/]+)\/?$/);
  if (m) {
    const a = db.amenities.find((x) => x.id === (pathParams.id || m[1]));
    if (!a) fail('امکان پیدا نشد.', 404);
    if (method === 'PUT') { Object.assign(a, body); saveDb(); return okEnvelope(op, a, 'امکان ویرایش شد'); }
    if (method === 'DELETE') { db.amenities = db.amenities.filter((x) => x.id !== a.id); saveDb(); return okEnvelope(op, null, 'امکان حذف شد'); }
  }
  if (path === '/bookings/' && method === 'GET') {
    const rows = db.bookings.map((b) => ({ ...b, amenity_title: db.amenities.find((a) => a.id === b.amenity_id)?.name || b.amenity_title || 'امکان ساختمان', unit_title: db.units.find((u) => u.id === b.unit_id)?.title || b.unit_title }));
    return okEnvelope(op, ctx.role === 'resident' ? rows.filter((r) => r.unit_id === ctx.unit_id) : rows, 'رزروها دریافت شدند');
  }
  if (path === '/bookings/' && method === 'POST') {
    if (!body.amenity_id || !body.starts_at || !body.ends_at) fail('امکان و بازه زمانی رزرو الزامی است.', 400, { amenity_id: !body.amenity_id ? ['امکان را انتخاب کنید.'] : undefined, starts_at: !body.starts_at ? ['زمان شروع را وارد کنید.'] : undefined });
    const s1 = new Date(body.starts_at).getTime(); const e1 = new Date(body.ends_at).getTime();
    if (e1 <= s1) fail('زمان پایان باید بعد از زمان شروع باشد.', 400, { ends_at: ['بازه پایان معتبر نیست.'] });
    const scope = reportScope(db, claims);
    const overlap = filterScopeRecords(db, db.bookings, scope, '/bookings/').some((b) => b.amenity_id === body.amenity_id && b.status !== 'rejected' && b.status !== 'cancelled' && new Date(b.starts_at).getTime() < e1 && new Date(b.ends_at).getTime() > s1);
    if (overlap) fail('این بازه زمانی با رزرو دیگری هم‌پوشانی دارد.', 409, { starts_at: ['لطفاً بازه زمانی دیگری انتخاب کنید.'] });
    const b = { id: newUuid(), ...body, unit_id: body.unit_id || ctx.unit_id, status: body.status || 'pending', created_at: now() };
    db.bookings.unshift(b); saveDb();
    return okEnvelope(op, b, 'درخواست رزرو ثبت شد و به مدیریت ارسال گردید', 201);
  }
  m = path.match(/^\/bookings\/([^/]+)\/?$/);
  if (m && method === 'PUT') {
    const b = db.bookings.find((x) => x.id === (pathParams.id || m[1]));
    if (!b) fail('رزرو پیدا نشد.', 404);
    Object.assign(b, body); saveDb(); return okEnvelope(op, b, 'وضعیت رزرو تغییر کرد');
  }
  if (/^\/meters\/[^/]+\/readings\/$/.test(path)) {
    const meterId = pathParams.id || path.split('/')[2];
    if (method === 'GET') return okEnvelope(op, db.readings.filter((r) => r.meter_id === meterId), 'قرائت‌های کنتور دریافت شدند');
    if (method === 'POST') {
      const r = { id: newUuid(), meter_id: meterId, value: String(body.value ?? ''), read_on: body.read_on || todayIso(), meter_type: body.meter_type || db.meters.find((m) => m.id === meterId)?.meter_type, note: body.note || '', created_at: now() };
      db.readings.unshift(r); saveDb(); return okEnvelope(op, r, 'قرائت کنتور ثبت شد', 201);
    }
  }

  for (const [base, key] of Object.entries(COLLECTIONS)) {
    if (op.path === `${base}/`) {
      if (method === 'GET') {
        let list = softDeleteFilter(db[key] || []);
        if (query.q) list = list.filter((x) => matchesQuery(x, query.q));
        return okEnvelope(op, list, 'فهرست با موفقیت دریافت شد');
      }
      if (method === 'POST') {
        const item = { id: newUuid(), ...body, created_at: now() };
        if (!item.title && (item.name || item.full_name)) item.title = item.name || item.full_name;
        (db[key] || (db[key] = [])).unshift(item); saveDb();
        return okEnvelope(op, item, 'رکورد جدید با موفقیت ثبت شد', 201);
      }
    }
    if (op.path === `${base}/{id}/`) {
      const id = pathParams.id;
      const arr = db[key] || [];
      const item = arr.find((x) => x.id === id);
      if (!item) fail('رکورد موردنظر پیدا نشد یا قبلاً حذف شده است.', 404);
      if (method === 'GET') return okEnvelope(op, item, 'جزئیات دریافت شد');
      if (method === 'PUT' || method === 'PATCH') { Object.assign(item, body); saveDb(); return okEnvelope(op, item, 'تغییرات ذخیره شد'); }
      if (method === 'DELETE') { db[key] = arr.filter((x) => x.id !== id); saveDb(); return okEnvelope(op, null, 'رکورد حذف شد'); }
    }
  }

  // Wallet exact schemas.
  if (path === '/wallet/' && method === 'GET') return okEnvelope(op, { balance: String(db.walletBalance), currency: 'IRR' }, 'موجودی کیف پول دریافت شد');
  if (path === '/wallet/chart/' && method === 'GET') return okEnvelope(op, { items: [
    { label: 'فروردین', income: 28, expense: 16 }, { label: 'اردیبهشت', income: 32, expense: 22 }, { label: 'خرداد', income: 24, expense: 19 }, { label: 'تیر', income: 38, expense: 24 }, { label: 'مرداد', income: 30, expense: 27 }, { label: 'شهریور', income: 42, expense: 21 },
  ] });
  if (path === '/wallet/recipients/' && method === 'GET') return okEnvelope(op, db.users.filter((u) => u.id !== db.activeUserId).slice(0, 6).map((u) => ({ name: `${u.first_name} ${u.last_name}`, phone: u.phone_number, target_phone: u.phone_number })));
  if (path === '/wallet/transactions/' && method === 'GET') return okEnvelope(op, db.walletTransactions.map(cleanWalletTx), 'تراکنش‌های کیف پول دریافت شد');
  if (path === '/wallet/transactions/filters/' && method === 'GET') return okEnvelope(op, db.walletTransactions.map(cleanWalletTx), 'تراکنش‌های فیلترشده دریافت شد');
  m = path.match(/^\/wallet\/transactions\/([^/]+)\/?$/);
  if (m && method === 'GET') {
    const t = db.walletTransactions.find((x) => x.id === (pathParams.id || m[1]));
    if (!t) fail('تراکنش پیدا نشد.', 404);
    return okEnvelope(op, cleanWalletTx(t), 'رسید تراکنش دریافت شد');
  }
  if (path === '/wallet/payments/' && method === 'POST') return walletDebit(db, op, helpers, 'PAYMENT', body, 'پرداخت از کیف پول انجام شد');
  if (path === '/wallet/transfers/' && method === 'POST') {
    const phone = toEnglishDigits(body.target_phone || '');
    if (!/^09\d{9}$/.test(phone)) fail('شماره موبایل دریافت‌کننده معتبر نیست.', 400, { target_phone: ['شماره همراه معتبر وارد کنید.'] });
    return walletDebit(db, op, helpers, 'TRANSFER_SENT', { ...body, description: body.description || `انتقال به ${phone}` }, 'انتقال وجه از کیف پول با موفقیت انجام شد');
  }
  if (path === '/wallet/topups/' && method === 'POST') {
    const amount = moneyInput(body.amount);
    if (amount === null || compareMoney(amount, 0) <= 0) fail('مبلغ شارژ باید بیشتر از صفر باشد.', 400, { amount: ['مبلغ معتبر وارد کنید.'] });
    db.walletBalance = sumMoney([db.walletBalance, amount]);
    const tx = { id: newUuid(), amount, transaction_type: 'DEPOSIT', status: 'SUCCESS', description: body.description || 'شارژ کیف پول پارتمان', created_at: now() };
    db.walletTransactions.unshift(tx); saveDb();
    return okEnvelope(op, { status: 'SUCCESS', balance: String(db.walletBalance), payment_url: null }, 'کیف پول شما با موفقیت شارژ شد');
  }
  if (path === '/wallet/topups/callback/') {
    return okEnvelope(op, { status: 'SUCCESS', amount: String(db.walletBalance) }, 'وضعیت شارژ کیف پول بررسی و تأیید شد');
  }

  // Polls, categories and voting (exact Poll schema).
  if (path === '/polls/categories/' && method === 'GET') return okEnvelope(op, db.pollCategories.map((c) => ({ ...c })), 'دسته‌های نظرسنجی دریافت شد');
  if (path === '/polls/units/' && method === 'GET') return okEnvelope(op, unitsForContext(db, claims), 'واحدها برای نظرسنجی دریافت شد');
  if (path === '/polls/' && method === 'GET') return okEnvelope(op, db.polls.map((p) => cleanPoll(p)), 'نظرسنجی‌ها دریافت شدند');
  if (path === '/polls/' && method === 'POST') {
    if (!body.title || !Array.isArray(body.options) || body.options.length < 2) fail('عنوان و حداقل دو گزینه برای نظرسنجی الزامی است.', 400, { options: ['حداقل دو گزینه برای رأی‌گیری وارد کنید.'] });
    const p = {
      id: newUuid(), title: body.title, description: body.description || '', category: db.pollCategories.find((c) => c.id === body.category_id) || null,
      status: 'active', is_secret: Boolean(body.is_secret), allow_change_vote: body.allow_change_vote ?? true,
      audience_type: body.audience_type || 'all', deadline: body.end_date || addDaysIso(7), deadline_jalali: formatJalali(body.end_date || addDaysIso(7)),
      remaining_time: null, remaining_time_text: 'فعال', is_voted: false,
      participation: { voted: 0, total: db.units.length, percent: 0 },
      options: body.options.map((opt) => ({ id: newUuid(), option: typeof opt === 'string' ? opt : String(opt), percent: 0 })),
      results_summary: { total_votes: 0 }, results_detail: null, _votes: [],
    };
    db.polls.unshift(p); saveDb();
    return okEnvelope(op, cleanPoll(p), 'نظرسنجی جدید ایجاد و اطلاع‌رسانی شد', 201);
  }
  m = path.match(/^\/polls\/([^/]+)\/votes\/?$/);
  if (m && method === 'POST') {
    const p = db.polls.find((x) => x.id === (pathParams.id || m[1]));
    if (!p) fail('نظرسنجی پیدا نشد.', 404);
    const ids = Array.isArray(body.option_ids) ? body.option_ids : [];
    if (!ids.length) fail('یکی از گزینه‌ها را انتخاب کنید.', 400, { option_ids: ['لطفاً ابتدا یک گزینه انتخاب کنید.'] });
    const optionIds = new Set((p.options || []).map((option) => option.id));
    if (ids.some((id) => !optionIds.has(id))) fail('گزینهٔ انتخاب‌شده به این نظرسنجی تعلق ندارد.', 400, { option_ids: ['گزینهٔ نامعتبر است.'] });
    const voteEntry = db._pollVotes[p.id]?.[claims?.user_id || db.activeUserId];
    if (voteEntry && !p.allow_change_vote) fail('امکان تغییر رأی برای این نظرسنجی غیرفعال است.', 400);
    if (!db._pollVotes[p.id]) db._pollVotes[p.id] = {};
    db._pollVotes[p.id][claims?.user_id || db.activeUserId] = ids;
    const voteRows = Object.values(db._pollVotes[p.id]);
    for (const o of p.options) {
      const count = voteRows.filter((r) => r.includes(o.id)).length;
      o.percent = voteRows.length ? Math.round((count / voteRows.length) * 100) : 0;
    }
    p.participation = { ...(typeof p.participation === 'object' ? p.participation : {}), voted: voteRows.length, total: Math.max(36, voteRows.length), percent: Math.round((voteRows.length / 36) * 100) };
    p.results_summary = { total_votes: voteRows.length };
    saveDb();
    return okEnvelope(op, cleanPoll(p), 'رأی شما با موفقیت ثبت شد');
  }
  m = path.match(/^\/polls\/([^/]+)\/(results)\/?$/);
  if (m && method === 'GET') {
    const p = db.polls.find((x) => x.id === (pathParams.id || m[1]));
    if (!p) fail('نظرسنجی پیدا نشد.', 404);
    return okEnvelope(op, cleanPoll(p), 'نتایج نظرسنجی دریافت شد');
  }
  m = path.match(/^\/polls\/([^/]+)\/?$/);
  if (m) {
    const idx = db.polls.findIndex((p) => p.id === (pathParams.id || m[1]));
    if (idx < 0) fail('نظرسنجی پیدا نشد.', 404);
    const p = db.polls[idx];
    if (method === 'GET') return okEnvelope(op, cleanPoll(p), 'نظرسنجی دریافت شد');
    if (method === 'PUT') {
      if (body.title) p.title = body.title;
      if (body.description !== undefined) p.description = body.description;
      if (body.end_date) { p.deadline = body.end_date; p.deadline_jalali = formatJalali(body.end_date); }
      if (body.allow_change_vote !== undefined) p.allow_change_vote = body.allow_change_vote;
      if (body.is_secret !== undefined) p.is_secret = body.is_secret;
      if (body.options?.length >= 2) p.options = body.options.map((o) => ({ id: newUuid(), option: String(o), percent: 0 }));
      saveDb(); return okEnvelope(op, cleanPoll(p), 'نظرسنجی ویرایش شد');
    }
    if (method === 'DELETE') { db.polls.splice(idx, 1); saveDb(); return okEnvelope(op, null, 'نظرسنجی حذف شد'); }
  }

  // Messenger HTTP + chat attachments multipart. Messages shape matches OpenAPI WebSocket description.
  if (path === '/chat/members/' && method === 'GET') {
    return okEnvelope(op, db.users.filter((u) => u.id !== currentUser(db).id).map((u) => ({ ...cleanUser(u), name: `${u.first_name} ${u.last_name}`, full_name: `${u.first_name} ${u.last_name}`, role_label: ROLE_LABEL_PERSIAN[u.role] || u.role })), 'اعضای قابل گفتگو دریافت شدند');
  }
  if (path === '/chat/rooms/' && method === 'GET') return okEnvelope(op, db.rooms.map((r) => ({ ...r, member_count: 12, peer_online: true })), 'گفتگوهای شما دریافت شدند');
  if (path === '/chat/rooms/inbox/' && method === 'GET') return okEnvelope(op, db.rooms.map((r) => ({ ...r, peer_online: true })), 'صندوق ورودی ساختمان دریافت شد');
  if (path === '/chat/rooms/groups/status/' && method === 'GET') {
    const scope = reportScope(db, claims);
    const rooms = filterScopeRecords(db, db.rooms, scope, '/chat/rooms/');
    return okEnvelope(op, { exists: rooms.some((room) => room.room_type === 'group') }, 'وضعیت گروه بررسی شد');
  }
  if (path === '/chat/rooms/groups/' && method === 'POST') {
    if (!body.name) fail('نام گروه الزامی است.', 400, { name: ['نام گروه را وارد کنید.'] });
    const r = { id: newUuid(), name: body.name, title: body.name, room_type: 'group', unread_count: 0, updated_at: now() };
    db.rooms.unshift(r); saveDb();
    return okEnvelope(op, r, 'گروه ساختمانی ایجاد شد', 201);
  }
  if (path === '/chat/rooms/private/' && method === 'POST') {
    let r = db.rooms.find((x) => x.room_type === 'private' && (x.peer_id === body.user_id || x.user_id === body.user_id));
    if (!r) {
      const peer = db.users.find((u) => u.id === body.user_id);
      if (!peer) fail('کاربر موردنظر پیدا نشد.', 404);
      r = { id: newUuid(), name: `${peer.first_name} ${peer.last_name}`, title: `${peer.first_name} ${peer.last_name}`, room_type: 'private', peer_id: peer.id, user_id: peer.id, unread_count: 0, updated_at: now() };
      db.rooms.unshift(r); saveDb();
    }
    return okEnvelope(op, { ...r }, 'گفتگوی خصوصی آماده است', 201);
  }
  if (path === '/chat/rooms/private/' && method === 'DELETE') {
    db.rooms = db.rooms.filter((r) => r.id !== body.room_id); saveDb();
    return okEnvelope(op, null, 'گفتگوی خصوصی حذف شد');
  }
  if (path === '/chat/messages/' && method === 'POST') {
    if (!body.room_id || !body.content?.trim()) fail('متن پیام نمی‌تواند خالی باشد.', 400, { content: ['پیام خود را بنویسید.'] });
    const u = currentUser(db);
    const msg = { id: newUuid(), room_id: body.room_id, sender: { id: u.id, first_name: u.first_name, last_name: u.last_name, avatar: u.avatar || null }, content: String(body.content), attachment: null, created_at: now() };
    db.messages.push(msg);
    const room = db.rooms.find((r) => r.id === body.room_id);
    if (room) { room.last_message = msg; room.updated_at = now(); }
    saveDb();
    notifyListeners({ type: 'message', message: msg });
    return okEnvelope(op, msg, 'پیام ارسال شد', 201);
  }
  if (path === '/chat/messages/' && method === 'DELETE') {
    const ids = body.message_ids || [];
    db.messages = db.messages.filter((m) => !(ids.includes(m.id) && m.sender?.id === currentUser(db).id));
    saveDb();
    return okEnvelope(op, null, 'پیام‌های انتخابی پاک شدند');
  }
  if (path === '/chat/attachments/' && method === 'POST') {
    const parsed = await parseMultipartBody(args.body);
    const roomId = parsed.room_id || pathParams.room_id;
    if (!roomId || !parsed.file) fail('فایل و اتاق گفتگو الزامی است.', 400);
    const u = currentUser(db);
    const msg = { id: newUuid(), room_id: roomId, sender: { id: u.id, first_name: u.first_name, last_name: u.last_name, avatar: u.avatar || null }, content: body.content || '', attachment: parsed.file, attachment_name: parsed.file_name || 'فایل پیوست', created_at: now() };
    db.messages.push(msg);
    const room = db.rooms.find((r) => r.id === roomId);
    if (room) { room.last_message = { ...msg, content: '📎 فایل پیوست' }; room.updated_at = now(); }
    saveDb();
    notifyListeners({ type: 'message', message: msg });
    return okEnvelope(op, msg, 'فایل ارسال شد', 201);
  }
  m = path.match(/^\/chat\/rooms\/([^/]+)(?:\/(messages|info|private))?\/?$/);
  if (m) {
    const id = pathParams.id || m[1];
    const sub = m[2];
    const r = db.rooms.find((x) => x.id === id);
    if (sub === 'messages' && method === 'GET') return okEnvelope(op, db.messages.filter((msg) => msg.room_id === id), 'تاریخچه پیام‌ها دریافت شد');
    if (sub === 'info' && method === 'GET') return okEnvelope(op, { ...(r || { id }), members_count: 12 }, 'اطلاعات گفتگو دریافت شد');
    if (sub === 'private' && method === 'GET') return okEnvelope(op, r || { id }, 'جزئیات گفتگوی خصوصی دریافت شد');
    if (method === 'GET') return okEnvelope(op, r || { id }, 'جزئیات اتاق دریافت شد');
    if (method === 'DELETE') { db.rooms = db.rooms.filter((x) => x.id !== id); saveDb(); return okEnvelope(op, null, 'گروه حذف شد'); }
  }

  // Global search.
  if (path === '/search/' && method === 'GET') {
    const q = query.q || '';
    const scope = reportScope(db, claims);
    const scoped = (rows, pathForScope = path) => filterScopeRecords(db, rows, scope, pathForScope);
    return okEnvelope(op, {
      units: scoped(unitsForContext(db, claims), '/units/').filter((u) => matchesQuery(u, q)).slice(0, 6),
      bills: scoped(db.bills, '/bills/').filter((b) => matchesQuery(b, q)).slice(0, 5),
      charges: scoped(db.charges, '/charges/').filter((c) => matchesQuery(c, q)).slice(0, 5),
      services: [
        ...scoped(db.vendors, '/vendors/'),
        ...scoped(db.tickets, '/maintenance/tickets/'),
        ...scoped(db.amenities, '/amenities/'),
      ].filter((x) => matchesQuery(x, q)).slice(0, 5),
    }, 'نتایج جست‌وجو دریافت شد');
  }

  // Roles-based generic fallback for any remaining exact collection GET/POST/PUT/DELETE in OpenAPI.
  const collectionKey = findCollectionKey(path);
  if (collectionKey) {
    const key = COLLECTIONS[collectionKey];
    db[key] = db[key] || [];
    const arr = db[key];
    const idParam = pathParams.id || pathParams.unit_id || pathParams.complex_id;
    if (!idParam || path === `${collectionKey}/`) {
      if (method === 'GET') return okEnvelope(op, arr.filter((x) => !x._deleted), 'فهرست دریافت شد');
      if (method === 'POST') { const item = { id: newUuid(), ...body, created_at: now() }; arr.unshift(item); saveDb(); return okEnvelope(op, item, 'ثبت انجام شد', 201); }
    } else {
      const item = arr.find((x) => x.id === idParam);
      if (item && method === 'GET') return okEnvelope(op, item);
      if (item && (method === 'PUT' || method === 'PATCH')) { Object.assign(item, body); saveDb(); return okEnvelope(op, item, 'ویرایش انجام شد'); }
      if (method === 'DELETE') { db[key] = arr.filter((x) => x.id !== idParam); saveDb(); return okEnvelope(op, null, 'حذف انجام شد'); }
    }
  }

  // Safe contract-aware fallback for operation families not handled by bespoke logic above.
  if (method === 'GET') { if (op.response.dataShape === 'poll') return okEnvelope(op, cleanPoll(db.polls[0])); if (op.response.dataShape === 'user') return okEnvelope(op, cleanUser(currentUser(db))); return okEnvelope(op, op.response.dataShape === 'items' || op.response.dataShape === 'drf' ? [] : (op.pathParams.length ? {} : []), 'داده‌ها دریافت شدند'); }
  return okEnvelope(op, op.body ? body : null, 'عملیات با موفقیت انجام شد');
}

export async function handleMockRequest(op, args = {}, helpers) {
  const db = loadDb();
  const claims = requireAuth(op, helpers, db);
  if (claims) assertApartmentPathScope(db, op, args, claims);
  // Public authentication/health routes and global account/role resources do
  // not have an apartment scope. Authenticated building routes receive a
  // per-request scope on a cloned operation object, so concurrent requests
  // cannot leak one another's context through module-level state.
  if (!claims || !shouldScopeList(op.path)) return handleMockRequestUnscoped(op, args, helpers);
  const scope = reportScope(db, claims);
  const scopedOp = Object.create(op);
  scopedOp.__mockScope = { db, claims, scope, method: op.method };
  scopedOp.__mockQuery = args.query || {};
  assertRequestTargetScope(db, scopedOp, args, scope);
  if (op.method !== 'GET') {
    assertBodyScope(db, scopedOp, args, scope);
    assertManagerWriteRole(scopedOp, scope);
  }
  const before = op.method === 'GET' ? null : snapshotBuildingIds(db);
  const result = await handleMockRequestUnscoped(scopedOp, args, helpers);
  if (before) stampBuildingWrites(db, before, scope);
  return result;
}

function toArraySafe(v) { return Array.isArray(v) ? v : toArray(v); }

function scopeFilter(list, query) { return list; }

function unitsForContext(db, claims) { return reportScope(db, claims).units; }

function unitsForOwnerContext() { return []; }

function updateUnitRole(u, body) {
  if (body.phone_number || body.mobile) {
    if (body.role === 'owner') u.owner_phone = body.phone_number || body.mobile;
    else u.resident_phone = body.phone_number || body.mobile;
  }
  const name = body.full_name || [body.first_name, body.last_name].filter(Boolean).join(' ');
  if (body.role === 'owner') { if (name) u.owner_name = name; }
  else { if (name) u.resident_name = name; if (u.status === 'vacant') u.status = 'occupied'; }
  if (body.status) u.status = body.status;
  if (body.role) u.role = body.role;
}

function residentBills(db, claims) {
  const scope = reportScope(db, claims);
  return db.bills.filter((bill) => scope.unitIds.has(bill.unit_id));
}

function enrichAssetList(db, arr) {
  return arr.map((x) => ({ ...x, unit_title: db.units.find((u) => u.id === x.unit_id)?.title || x.unit_title, parking_code: db.parkingSpots.find((p) => p.id === x.parking_id)?.code, storage_code: db.storageUnits.find((s) => s.id === x.storage_id)?.code }));
}

function calcFundBalance(db, fund) {
  let sum = moneyInput(fund.opening_balance) || '0';
  for (const e of db.fundEntries.filter((x) => x.fund_id === fund.id)) {
    const amount = moneyInput(e.amount);
    if (amount === null) continue;
    sum = sumMoney([sum, e.direction === 'debit' ? negateMoney(amount) : amount]);
  }
  return sum;
}

function walletDebit(db, op, helpers, type, body, message) {
  const amount = moneyInput(body.amount);
  if (amount === null || compareMoney(amount, 0) <= 0) fail('مبلغ باید بزرگ‌تر از صفر باشد.', 400, { amount: ['مبلغ معتبر وارد کنید.'] });
  if (compareMoney(db.walletBalance, amount) < 0) fail('موجودی کیف پول برای این پرداخت کافی نیست. ابتدا کیف پول خود را شارژ کنید.', 400, { amount: ['موجودی کافی نیست.'] });
  db.walletBalance = sumMoney([db.walletBalance, negateMoney(amount)]);
  const tx = { id: newUuid(), amount, transaction_type: type, status: 'SUCCESS', description: body.description || '', created_at: now() };
  db.walletTransactions.unshift(tx); saveDb();
  return okEnvelope(op, cleanWalletTx(tx), message);
}

function buildOwnerData(db, claims) {
  const scope = reportScope(db, claims);
  const units = scope.units;
  const ids = new Set(units.map((unit) => unit.id));
  const bills = db.bills.filter((bill) => ids.has(bill.unit_id));
  const debt = sumMoney(bills.filter((bill) => bill.status !== 'paid').map((bill) => moneyInput(bill.amount) || '0'));
  return { units, bills, summary: { total_units: units.length, unpaid_bills: bills.filter((bill) => bill.status !== 'paid').length, total_debt: debt, active_residents: units.filter((unit) => unit.status !== 'vacant').length } };
}

function moneyOrZero(value) {
  if (value === undefined || value === null || value === '') return '0';
  return moneyInput(value) || '0';
}

function jalaliMonth(value) {
  if (!value) return null;
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const jalali = toJalali(date);
  if (!jalali) return null;
  return { key: `${jalali.jy}-${jalali.jm}`, label: JALALI_MONTHS[jalali.jm - 1] || String(jalali.jm), jy: jalali.jy, jm: jalali.jm };
}

function recentJalaliMonths(count) {
  const current = jalaliMonth(new Date());
  if (!current) return [];
  return Array.from({ length: count }, (_, index) => {
    const absolute = current.jy * 12 + current.jm - 1 - (count - index - 1);
    const jy = Math.floor(absolute / 12);
    const jm = ((absolute % 12) + 12) % 12 + 1;
    return { key: `${jy}-${jm}`, label: JALALI_MONTHS[jm - 1], jy, jm };
  });
}

function recordMonth(record, fields) {
  for (const field of fields) {
    const month = jalaliMonth(record?.[field]);
    if (month) return month;
  }
  return null;
}

function buildFinancialReport(db, claims, apartmentId) {
  const scope = reportScope(db, claims, apartmentId);
  const bills = db.bills.filter((bill) => scope.unitIds.has(bill.unit_id));
  const paidBills = bills.filter((bill) => bill.status === 'paid');
  const collectedTotal = sumMoney(paidBills.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));
  const totalCharge = sumMoney(bills.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));

  const scopedIncomes = filterScopeRecords(db, db.incomes, scope);
  const scopedExpenses = filterScopeRecords(db, db.expenses, scope);
  const scopedFundEntries = filterScopeRecords(db, db.fundEntries, scope);
  const scopedFunds = filterScopeRecords(db, db.funds, scope);

  // Incomes without an amount are represented by cash-book credit entries.
  // Internal transfers and opening deposits are balance movements, not income.
  const amountIncomes = scopedIncomes.filter((entry) => entry.amount !== undefined && entry.amount !== null && moneyInput(entry.amount) !== null);
  const incomeEntries = amountIncomes.length
    ? amountIncomes
    : scopedFundEntries.filter((entry) => entry.direction === 'credit' && !['transfer_in', 'deposit'].includes(entry.entry_type));
  // Expenses are the accounting source; cash-book debits are the fallback when
  // no expense records have been entered yet.
  const expenseEntries = scopedExpenses.length
    ? scopedExpenses
    : scopedFundEntries.filter((entry) => entry.direction === 'debit' && entry.entry_type !== 'transfer_out');
  const incomeTotal = sumMoney(incomeEntries.map((entry) => moneyOrZero(entry.amount)));
  const expenseTotal = sumMoney(expenseEntries.map((entry) => moneyOrZero(entry.amount)));
  const balance = sumMoney(scopedFunds.map((fund) => calcFundBalance(db, fund)));

  const categoryTotals = new Map();
  for (const entry of expenseEntries) {
    const label = entry.category || entry.title || 'سایر هزینه‌ها';
    categoryTotals.set(label, sumMoney([categoryTotals.get(label) || '0', moneyOrZero(entry.amount)]));
  }
  const items = [...categoryTotals.entries()]
    .map(([label, amount]) => ({
      label,
      amount,
      value: compareMoney(expenseTotal, 0) > 0 ? divideMoney(multiplyMoney(amount, '100'), expenseTotal, 2) : '0',
    }))
    .filter((item) => compareMoney(item.amount, 0) > 0);

  const monthly = recentJalaliMonths(3).map((month) => {
    const monthIncome = sumMoney(incomeEntries
      .filter((entry) => recordMonth(entry, ['income_date', 'occurred_at', 'created_at'])?.key === month.key)
      .map((entry) => moneyOrZero(entry.amount)));
    const monthExpense = sumMoney(expenseEntries
      .filter((entry) => recordMonth(entry, ['expense_date', 'occurred_at', 'created_at'])?.key === month.key)
      .map((entry) => moneyOrZero(entry.amount)));
    const monthBills = bills.filter((bill) => recordMonth(bill, ['due_date', 'created_at'])?.key === month.key);
    const monthPaid = monthBills.filter((bill) => bill.status === 'paid');
    const monthTotal = sumMoney(monthBills.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));
    const monthCollected = sumMoney(monthPaid.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));
    return {
      label: month.label,
      income: monthIncome,
      expense: monthExpense,
      collected: compareMoney(monthTotal, 0) > 0 ? divideMoney(multiplyMoney(monthCollected, '100'), monthTotal, 0) : '0',
    };
  });

  return {
    currency: 'IRR', income_total: incomeTotal, expense_total: expenseTotal,
    collected_total: collectedTotal, total_charge: totalCharge, balance, items, monthly,
  };
}

function buildOccupancyReport(db, claims, apartmentId) {
  const units = reportScope(db, claims, apartmentId).units;
  const isOccupied = (unit) => unit.status !== 'vacant' && unit.status !== 'inactive';
  const occupied = units.filter(isOccupied).length;
  const occupancyRate = units.length
    ? divideMoney(multiplyMoney(String(occupied), '100'), String(units.length), 1)
    : '0';
  const floors = new Map();
  for (const unit of units) {
    const profile = db.unitProfiles.find((item) => item.unit_id === unit.id);
    const floor = Number(unit.floor ?? profile?.floor ?? 0);
    if (!floors.has(floor)) floors.set(floor, { total: 0, occupied: 0 });
    const row = floors.get(floor);
    row.total += 1;
    if (isOccupied(unit)) row.occupied += 1;
  }
  const byFloor = [...floors.entries()]
    .sort(([left], [right]) => left - right)
    .map(([floor, row]) => ({ label: `طبقه ${toFaDigits(floor + 1)}`, ...row }));
  // The mock has no historical occupancy snapshots; use the current measured
  // rate rather than inventing a separate trend for each month.
  const monthly = recentJalaliMonths(6).map((month) => ({ label: month.label, value: occupancyRate }));
  return {
    total_units: units.length,
    occupied_units: occupied,
    vacant_units: units.length - occupied,
    occupancy_rate: occupancyRate,
    monthly,
    by_floor: byFloor,
  };
}

function buildManagerMetrics(db, claims, apartmentId) {
  const scope = reportScope(db, claims, apartmentId);
  const list = scope.units;
  const occupancy = buildOccupancyReport(db, claims, apartmentId);
  const total = list.length;
  const occupied = occupancy.occupied_units;
  const bills = db.bills.filter((bill) => scope.unitIds.has(bill.unit_id));
  const unpaid = bills.filter((bill) => bill.status !== 'paid');
  const paid = bills.filter((bill) => bill.status === 'paid');
  const collected = sumMoney(paid.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));
  const totalCharge = sumMoney(bills.map((bill) => moneyOrZero(bill.amount ?? bill.total_amount)));
  const collectionRate = compareMoney(totalCharge, 0) > 0
    ? divideMoney(multiplyMoney(collected, '100'), totalCharge, 0)
    : '0';
  const propertyIds = new Set(list.map((unit) => unit.apartment_id).filter(Boolean));
  const propertyCount = propertyIds.size || (scope.apartment_id ? 1 : db.apartments.length || 1);
  const tickets = db.tickets.filter((ticket) => scope.unitIds.has(ticket.unit_id));
  const settlements = db.settlements.filter((settlement) => scope.unitIds.has(settlement.unit || settlement.unit_id));
  return {
    currency: 'IRR', properties: propertyCount, total_properties: propertyCount, total_units: total, units: total,
    occupied_units: occupied, occupied, vacant_units: occupancy.vacant_units, occupancy_rate: occupancy.occupancy_rate,
    rent_collected: collected, collected_amount: collected, total_charge: totalCharge, collection_rate: collectionRate,
    collected_count: paid.length, rent_target_count: Math.max(paid.length, total), total_bills_count: bills.length,
    maintenance_open: tickets.filter((ticket) => ['open', 'in_progress', 'waiting'].includes(ticket.status)).length,
    maint_request: tickets.length,
    monthly_occupancy: occupancy.monthly.map(({ label, value }) => ({ label, value })),
    recent_activity: [
      ...settlements.slice(0, 3).map((settlement) => ({ id: settlement.id, title: `پرداخت شارژ ثبت شد برای ${db.units.find((unit) => unit.id === settlement.unit)?.title || 'یک واحد'}`, amount: settlement.amount, type: 'payment', created_at: settlement.created_at, status: 'paid' })),
      ...tickets.slice(0, 3).map((ticket) => ({ id: ticket.id, title: ticket.title, type: 'ticket', status: ticket.status, created_at: ticket.created_at })),
    ].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)),
  };
}
