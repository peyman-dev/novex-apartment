export const ROLE_LABELS = {
  manager: 'مدیر ساختمان',
  owner: 'مالک',
  resident: 'ساکن',
  super_admin: 'مدیر کل سامانه',
};

export const FIELD_LABELS = {
  id: 'شناسه', uid: 'شناسه کاربر', name: 'نام', title: 'عنوان', full_name: 'نام کامل', first_name: 'نام', last_name: 'نام خانوادگی',
  description: 'توضیحات', body: 'متن', note: 'یادداشت', notes: 'یادداشت‌ها', phone: 'شماره تماس', mobile: 'شماره همراه', phone_number: 'شماره همراه',
  resident_phone: 'شماره همراه ساکن', owner_phone: 'شماره تماس مالک', target_phone: 'شماره همراه دریافت‌کننده',
  resident_name: 'نام ساکن', owner_name: 'نام مالک', payer_name: 'نام پرداخت‌کننده', vendor_name: 'نام پیمانکار / فروشنده',
  account_holder: 'صاحب حساب', national_id: 'شناسه / کد ملی', username: 'نام کاربری', password: 'رمز عبور', password_confirm: 'تکرار رمز عبور',
  otp_code: 'کد یکبارمصرف', captcha_token: 'توکن کپچا', answer: 'پاسخ کپچا', token: 'توکن', purpose: 'هدف / موضوع',
  email: 'ایمیل', address: 'نشانی', city: 'شهر', location: 'مکان', lat: 'عرض جغرافیایی', lng: 'طول جغرافیایی',
  role: 'نقش', role_id: 'نقش', status: 'وضعیت', is_active: 'فعال', active: 'فعال', is_locked: 'قفل شده', lock_on_debt: 'قفل بدهکار',
  reason: 'دلیل', identifier: 'شناسه کارت / کلید', credential_type: 'نوع اعتبار تردد', point_type: 'نوع نقطه تردد',
  access_point_id: 'نقطه تردد', hardware_ref: 'شناسه سخت‌افزاری', event_type: 'نوع رویداد', lock_on_debt: 'وضعیت قفل بدهی',
  user_id: 'کاربر / مسئول', unit_id: 'واحد', unit_ids: 'واحدها', unit: 'واحد', unit_title: 'عنوان واحد', selected_units: 'واحدهای منتخب',
  all_units: 'همه واحدها', audience: 'مخاطبان', audience_type: 'مخاطبان رأی‌گیری', apartment_id: 'ساختمان', apartment: 'ساختمان',
  title_number: 'شماره واحد', units: 'واحدها', floor: 'طبقه', floors: 'تعداد طبقه‌ها', area: 'متراژ (متر مربع)', area_sqm: 'متراژ (متر مربع)',
  occupants: 'تعداد ساکنین', vacant: 'خالی', is_vacant: 'واحد خالی', details: 'جزئیات تکمیلی', options: 'امکانات ساختمان',
  residents: 'ساکنین', resident: 'ساکن', complex_id: 'مجتمع', apartment_title: 'ساختمان', contract_end_date: 'تاریخ پایان قرارداد',
  amount: 'مبلغ', total_amount: 'مبلغ کل', opening_balance: 'موجودی اولیه', balance: 'موجودی', currency: 'واحد ارز', cost: 'هزینه تقریبی',
  fee_amount: 'هزینه استفاده', price: 'مبلغ', fee: 'کارمزد', charge_coefficient: 'ضریب تسهیم', coefficient_type: 'نوع ضریب تسهیم',
  coefficient: 'ضریب', charge: 'شارژ', apartment_charge: 'شارژ ساختمان', unit_charge_id: 'ردیف شارژ واحد',
  due_date: 'مهلت پرداخت', expense_date: 'تاریخ هزینه', income_date: 'تاریخ درآمد', starts_on: 'شروع اعتبار', ends_on: 'پایان اعتبار',
  occurred_at: 'تاریخ تراکنش', created_at: 'زمان ثبت', updated_at: 'آخرین تغییر', starts_at: 'شروع', ends_at: 'پایان',
  start_date: 'تاریخ شروع', end_date: 'تاریخ پایان', deadline: 'مهلت', deadline_jalali: 'مهلت (شمسی)', read_on: 'تاریخ قرائت', happened_on: 'تاریخ وقوع',
  value: 'مقدار / قرائت', meter_type: 'نوع کنتور', code: 'کد', tracking_code: 'کد رهگیری', barcode: 'کد بلیط / رهگیری',
  category: 'دسته‌بندی', category_id: 'دسته‌بندی', charge_type: 'نوع شارژ', kind: 'نوع', spot_type: 'نوع جایگاه',
  parking_id: 'جایگاه پارکینگ', storage_id: 'انباری', assigned_to_role: 'نقش دریافت‌کننده', amenity_id: 'امکان رفاهی',
  amenity: 'امکان رفاهی', fee_currency: 'واحد هزینه', fund_id: 'صندوق', fund_type: 'نوع صندوق', direction: 'جهت تراکنش', entry_type: 'نوع سند مالی',
  bank_name: 'نام بانک', iban: 'شماره شبا', method: 'روش پرداخت', applies_to: 'بابت', method_type: 'نوع تراکنش',
  payer: 'پرداخت‌کننده', vacant_payer: 'پرداخت‌کننده واحد خالی', owner_share_percent: 'سهم مالک (٪)', owner_share: 'سهم مالک',
  include_all_units: 'شامل همه واحدها', is_recurring: 'تکرارشونده', repeat_frequency: 'دوره تکرار',
  payment_deadline_days: 'مهلت پرداخت (روز)', late_penalty_type: 'نوع جریمه دیرکرد', late_penalty_percentage: 'درصد جریمه دیرکرد',
  late_penalty_fixed_amount: 'مبلغ ثابت جریمه', days_after_deadline: 'شروع جریمه پس از (روز)',
  is_24h: 'شبانه‌روزی (۲۴ ساعته)', shift: 'شیفت کاری', seat: 'عنوان سمت', sort_order: 'ترتیب نمایش', can_manage: 'مجوز مدیریت',
  channel: 'کانال ارسال', is_pinned: 'سنجاق‌شده', items: 'اقلام', checklist: 'چک‌لیست تحویل', received_by: 'تحویل‌گیرنده / دریافت‌کننده',
  carrier: 'شرکت پست / پیک', resident_user_id: 'حساب کاربری ساکن', agenda: 'دستور جلسه', attendances: 'حاضران (شناسه)',
  priority: 'اولویت', category_name: 'دسته‌بندی', comments: 'دیدگاه‌ها', attachments: 'پیوست‌ها', rules: 'قوانین استفاده',
  allow_change_vote: 'امکان تغییر رأی', is_secret: 'رأی مخفیانه', vote_type: 'نوع رأی‌گیری',
  notify_start: 'اطلاع‌رسانی شروع', notify_reminder: 'یادآوری قبل از پایان', notify_result: 'اطلاع نتیجه',
  options: 'گزینه‌ها', option_ids: 'گزینه‌های انتخابی', participation: 'مشارکت', is_voted: 'رأی داده شده', vote_count: 'تعداد آرا',
  transaction_type: 'نوع تراکنش', created_by: 'ثبت‌کننده', ip: 'نشانی IP', online: 'آنلاین', last_seen: 'آخرین بازدید',
  room_id: 'اتاق گفتگو', message_ids: 'شناسه پیام‌ها', content: 'متن پیام', file: 'فایل', avatar: 'تصویر پروفایل', url: 'نشانی فایل',
  message: 'پیام', error: 'خطا', success: 'موفق', count: 'تعداد', next: 'بعدی', previous: 'قبلی', page: 'صفحه', limit: 'تعداد در صفحه', page_size: 'تعداد در صفحه',
  refresh: 'توکن تازه‌سازی نشست', send_invitation: 'ارسال دعوت‌نامه', vehicle_plate: 'شماره پلاک خودرو',
  total: 'مجموع', per_page: 'در هر صفحه', total_pages: 'تعداد صفحات', q: 'عبارت جست‌وجو', manager: 'مدیر',
  access: 'دسترسی', captcha_data: 'دادهٔ کد امنیتی', context: 'زمینهٔ حساب', data: 'اطلاعات', in_app: 'داخل برنامه', ok: 'وضعیت',
  pages: 'صفحات', pagination: 'اطلاعات صفحه‌بندی', remaining_time: 'زمان باقی‌مانده', remaining_time_text: 'زمان باقی‌مانده',
  results: 'نتایج', results_detail: 'جزئیات نتایج', results_summary: 'خلاصهٔ نتایج', sms: 'پیامک', status_code: 'کد وضعیت',
  total_units: 'کل واحدها', occupied_units: 'واحدهای مستقر', vacant_units: 'واحدهای خالی', occupancy_rate: 'نرخ اشغال (٪)',
  occupied: 'اشغال‌شده', vacant: 'خالی', unit_count: 'تعداد واحدها', units_count: 'تعداد واحدها', member_count: 'تعداد اعضا',
  members_count: 'تعداد اعضا', unread_count: 'پیام خوانده‌نشده', has_receipt: 'دارای رسید', room_type: 'نوع گفتگو',
  amenity_title: 'نام امکان رفاهی', amount_paid: 'مبلغ پرداختی',
  owner_user_id: 'شناسه کاربری مالک', resident_user_id: 'شناسه کاربری ساکن', peer_id: 'طرف گفتگو',
  is_platform_admin: 'مدیر کل پلتفرم', is_verified: 'تأییدشده', expires_in_seconds: 'مهلت اعتبار (ثانیه)', image_url: 'تصویر کپچا',
  maintenance_open: 'درخواست‌های باز تعمیرات', maint_request: 'درخواست‌های تعمیرات', rent_collected: 'مبلغ وصول‌شده', collected_amount: 'مبلغ جمع‌آوری‌شده',
  collected_count: 'تعداد پرداخت‌شده', total_bills_count: 'تعداد کل صورتحساب‌ها', rent_target_count: 'هدف تعداد پرداخت',
  total_users: 'کل کاربران', active_users: 'کاربران فعال', total_apartments: 'کل ساختمان‌ها', active_managers: 'مدیران فعال',
  new_this_month: 'کاربران جدید این ماه', income_total: 'مجموع درآمد', expense_total: 'مجموع هزینه', collected_total: 'مجموع وصولی',
  total_charge: 'مجموع شارژ صادرشده', unit_count_text: 'تعداد واحدها',
};

export const STATUS_LABELS = {
  active: 'فعال', inactive: 'غیرفعال', pending: 'در انتظار تأیید', approved: 'تأیید شده', rejected: 'رد شده',
  cancelled: 'لغو شده', canceled: 'لغو شده', open: 'باز', new: 'جدید', in_progress: 'در حال انجام', waiting: 'در انتظار پیمانکار',
  pending_verification: 'در انتظار تأیید', done: 'انجام شده', scheduled: 'برنامه‌ریزی شده', on_leave: 'مرخصی',
  resolved: 'حل شده', closed: 'بسته شده', paid: 'پرداخت شده', unpaid: 'پرداخت نشده', overdue: 'سررسید گذشته', draft: 'پیش‌نویس',
  delivered: 'تحویل شده', received: 'دریافت شده', inside: 'حاضر در ساختمان', exited: 'خارج شده', locked: 'قفل شده',
  unlocked: 'باز', vacant: 'خالی', occupied: 'مستقر', available: 'آماده', suspended: 'متوقف', revoked: 'لغو اعتبار',
  SUCCESS: 'موفق', PENDING: 'در انتظار', FAILED: 'ناموفق', CANCELLED: 'لغو شده',
  sent: 'ارسال شده', completed: 'تکمیل شده', published: 'منتشر شده', archived: 'بایگانی شده', ended: 'پایان یافته',
  standard: 'استاندارد', manager: 'مدیر ساختمان', owner: 'مالک', resident: 'ساکن', super_admin: 'مدیر کل سامانه',
};

export const PRIORITY_LABELS = { low: 'کم', medium: 'متوسط', high: 'زیاد', urgent: 'فوری' };

export const WALLET_TYPES = {
  DEPOSIT: 'واریز به کیف پول', WITHDRAW: 'برداشت از کیف پول', PAYMENT: 'پرداخت از کیف پول',
  TRANSFER_SENT: 'انتقال به کاربر دیگر', TRANSFER_RECEIVED: 'انتقال دریافتی', REFUND: 'بازگشت وجه',
};

export const PREFERENCE_ITEMS = [
  { key: 'bill_issued', label: 'صدور قبض جدید', description: 'هنگام صدور یا ثبت صورتحساب جدید برای واحد شما' },
  { key: 'payment_reminder', label: 'یادآوری مهلت پرداخت', description: 'پیش از سررسید شدن قبوض و شارژهای ساختمان' },
  { key: 'payment_overdue', label: 'شارژ یا قبض دیرکرد', description: 'زمانی که مهلت پرداخت بدون تسویه سپری شده باشد' },
  { key: 'payment_success', label: 'پرداخت موفق', description: 'رسید و اطلاع پس از ثبت پرداخت موفق' },
  { key: 'poll_started', label: 'شروع نظرسنجی', description: 'فعال‌شدن رأی‌گیری جدید در ساختمان' },
  { key: 'poll_ended', label: 'پایان نظرسنجی و نتیجه', description: 'پایان مهلت رأی‌گیری و انتشار نتیجه' },
  { key: 'management_announcements', label: 'اطلاعیه‌های مدیریت', description: 'اعلان‌های مهم و مصوبات مدیر و هیئت‌مدیره' },
];

export const ROLE_BADGE_TONES = { manager: 'blue', owner: 'amber', resident: 'mint', super_admin: 'dark' };

export function statusLabel(value) {
  if (value === null || value === undefined || value === '') return 'نامشخص';
  const text = String(value);
  return STATUS_LABELS[value] || STATUS_LABELS[text.toLowerCase()] || (/[A-Za-z_]/.test(text) ? 'نامشخص' : text);
}

export function roleLabel(value) {
  if (value === null || value === undefined || value === '') return 'نقش نامشخص';
  const text = String(value);
  return ROLE_LABELS[value] || ROLE_LABELS[text.toLowerCase()] || (/[A-Za-z_]/.test(text) ? 'نقش نامشخص' : text);
}

export function fieldLabel(key) {
  if (!key) return 'مورد';
  return FIELD_LABELS[key] || (/[A-Za-z]/.test(key) ? 'مقدار' : key);
}
