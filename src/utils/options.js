import { statusLabel, PRIORITY_LABELS, WALLET_TYPES } from './labels.js';
import { toPersianDigits } from './format.js';

export const VALUE_LABELS = {
  // status & general
  active: 'فعال', inactive: 'غیرفعال', pending: 'در انتظار تأیید', pending_verification: 'در انتظار تأیید', approved: 'تأیید شده', rejected: 'رد شده',
  cancelled: 'لغو شده', canceled: 'لغو شده', open: 'باز', in_progress: 'در حال انجام', waiting: 'در انتظار',
  resolved: 'حل شده', closed: 'بسته شده', paid: 'پرداخت شده', unpaid: 'پرداخت نشده', overdue: 'سررسید گذشته',
  received: 'تحویل در نگهبانی', delivered: 'تحویل به ساکن', inside: 'حاضر در ساختمان', exited: 'خارج شده',
  locked: 'قفل شده', unlocked: 'باز', vacant: 'خالی', occupied: 'مستقر', available: 'آماده',
  suspended: 'متوقف', revoked: 'لغو اعتبار', sent: 'ارسال شده', completed: 'تکمیل شده', found: 'یافت شده',
  done: 'انجام شده', scheduled: 'برنامه‌ریزی شده', on_leave: 'مرخصی', ended: 'پایان یافته',
  message: 'پیام', payment: 'پرداخت', reset: 'بازنشانی', ticket: 'تیکت', bulletin: 'اطلاعیه', charge: 'شارژ',
  single: 'انتخاب تکی', multiple: 'انتخاب چندتایی', '24h': 'شبانه‌روزی',
  group: 'گروهی', private: 'خصوصی', covered: 'مسقف',
  has_elevator: 'آسانسور', has_parking: 'پارکینگ', has_storage: 'انباری', has_lobby: 'لابی', has_roof: 'بام',
  // roles / payer
  manager: 'مدیر ساختمان', owner: 'مالک', resident: 'ساکن', super_admin: 'مدیر کل سامانه',
  // fund & ledger
  operating: 'صندوق جاری', reserve: 'صندوق ذخیره', project: 'صندوق پروژه / تعمیرات', general: 'صندوق عمومی',
  credit: 'واریز (بستانکار)', debit: 'برداشت (بدهکار)', income: 'درآمد', expense: 'هزینه', deposit: 'واریز اولیه',
  transfer_in: 'انتقال ورودی', transfer_out: 'انتقال خروجی', manual: 'سند دستی',
  // charges & policies
  monthly: 'شارژ ماهانه', common: 'شارژ مشاعات', parking: 'شارژ پارکینگ', maintenance: 'تعمیرات دوره‌ای', elevator: 'شارژ آسانسور',
  area: 'بر مبنای متراژ', equal: 'سهم مساوی', percentage: 'درصدی', fixed: 'مبلغ ثابت',
  card: 'کارت‌به‌کارت', cash: 'پرداخت نقدی', direct_debit: 'برداشت مستقیم',
  // building life
  morning: 'شیفت صبح', day: 'شیفت روز', night: 'شیفت شب',
  water: 'کنتور آب', electricity: 'کنتور برق', gas: 'کنتور گاز',
  move_in: 'ورود و سکونت جدید', move_out: 'تخلیه و تحویل ساختمان', handover: 'تحویل واحد',
  // access
  gate: 'درب اصلی ورودی', door: 'درب عبور', lobby: 'لابی ورودی',
  remote: 'ریموت کنترل', entry: 'ورود', exit: 'خروج', denied: 'تردد غیرمجاز',
  // organisation / announcements
  all: 'همه اعضا', in_app: 'داخل اپلیکیشن', sms: 'پیامک', email: 'ایمیل',
  selected: 'واحدهای منتخب',
};

export function valueLabel(v) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'بله' : 'خیر';
  const text = String(v);
  return VALUE_LABELS[v] || WALLET_TYPES[v] || VALUE_LABELS[text.toLowerCase()] || PRIORITY_LABELS[v] || PRIORITY_LABELS[text.toLowerCase()] || statusLabel(v);
}

export function priorityLabel(v) { return PRIORITY_LABELS[v] || valueLabel(v); }

export const opts = (map) => Object.entries(map).map(([value, label]) => ({ value, label }));

export const PRIORITY_OPTS = [
  { value: 'low', label: 'کم' }, { value: 'medium', label: 'متوسط' },
  { value: 'high', label: 'زیاد' }, { value: 'urgent', label: 'فوری' },
];
export const ROLE_OPTS = [
  { value: 'resident', label: 'ساکن' }, { value: 'owner', label: 'مالک' },
  { value: 'manager', label: 'مدیر ساختمان' }, { value: 'super_admin', label: 'مدیر کل سامانه' },
];
export const ACTIVE_STATUS_OPTS = [{ value: 'active', label: 'فعال' }, { value: 'inactive', label: 'غیرفعال' }];
export const PAYER_OPTS = [{ value: 'owner', label: 'مالک' }, { value: 'resident', label: 'ساکن / مستأجر' }];
export const CHARGE_TYPE_OPTS = [
  { value: 'monthly', label: 'شارژ ماهانه' }, { value: 'common', label: 'شارژ مشاعات' }, { value: 'parking', label: 'شارژ پارکینگ' },
];
export const DIRECTION_OPTS = [{ value: 'credit', label: 'واریز (افزایش موجودی صندوق)' }, { value: 'debit', label: 'برداشت (کاهش موجودی صندوق)' }];
export const FUND_TYPE_OPTS = [
  { value: 'operating', label: 'صندوق جاری / عملیاتی' }, { value: 'reserve', label: 'صندوق ذخیره' }, { value: 'project', label: 'صندوق پروژه / تعمیرات' },
];
export const METER_TYPE_OPTS = [{ value: 'electricity', label: 'کنتور برق' }, { value: 'water', label: 'کنتور آب' }, { value: 'gas', label: 'کنتور گاز' }];
export const POINT_TYPE_OPTS = [{ value: 'gate', label: 'درب اصلی ورودی' }, { value: 'door', label: 'درب عبور' }, { value: 'parking', label: 'پارکینگ' }];
export const CREDENTIAL_TYPE_OPTS = [{ value: 'card', label: 'کارت تردد' }, { value: 'remote', label: 'ریموت کنترل' }];
export const SHIFT_OPTS = [{ value: 'morning', label: 'شیفت صبح' }, { value: 'day', label: 'شیفت روز' }, { value: 'night', label: 'شیفت شب' }];
export const LATE_PENALTY_TYPE_OPTS = [{ value: 'percentage', label: 'درصدی از مبلغ شارژ' }, { value: 'fixed', label: 'مبلغ ثابت' }];
export const COEFFICIENT_OPTS = [{ value: 'area', label: 'بر مبنای متراژ واحد' }, { value: 'equal', label: 'سهم مساوی برای همه' }];
export const PAYMENT_METHOD_OPTS = [{ value: 'card', label: 'کارت‌به‌کارت' }, { value: 'cash', label: 'پرداخت نقدی' }];
export const UNIT_STATUS_OPTS = [{ value: 'occupied', label: 'مستقر (پر)' }, { value: 'vacant', label: 'خالی' }];
export const TICKET_STATUS_OPTS = [
  { value: 'open', label: 'باز / جدید' }, { value: 'in_progress', label: 'در حال انجام' },
  { value: 'waiting', label: 'در انتظار پیمانکار' }, { value: 'resolved', label: 'حل شده' }, { value: 'closed', label: 'بسته شده' },
];
export const APT_STATUS_OPTS = [{ value: 'active', label: 'فعال' }, { value: 'inactive', label: 'غیرفعال' }];
export const VACANT_PAYER_OPTS = [{ value: 'owner', label: 'مالک' }, { value: 'resident', label: 'ساکن' }];

export const pctLabel = (v) => `${toPersianDigits(Number(v || 0))}٪`;
