import React, { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FormField } from './form.jsx';
import { cx } from './primitives.jsx';
import {
  toJalali, fromJalali, jalaliMonthLength, JALALI_MONTHS, JALALI_WEEKDAYS,
  formatJalali, formatDateTime, toPersianDigits,
} from '../utils/format.js';

const GREGORIAN_MONTHS = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'آگوست', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'];
const pad = (n) => String(n).padStart(2, '0');

function dateToIsoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parse ISO date-only values in local time so the displayed day is not shifted. */
function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : new Date(value);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function atMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isDateInRange(date, minDate, maxDate) {
  if (!date) return false;
  const day = atMidnight(date);
  return (!minDate || day >= atMidnight(minDate)) && (!maxDate || day <= atMidnight(maxDate));
}

function hasTimeComponent(value) {
  return value instanceof Date || (typeof value === 'string' && (value.includes('T') || /\d{2}:\d{2}/.test(value)));
}

function validTimeParts(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(value || '');
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59 ? { hours, minutes } : null;
}

function applyTime(date, value) {
  const parts = validTimeParts(value);
  if (!parts) return null;
  const next = new Date(date);
  next.setHours(parts.hours, parts.minutes, 0, 0);
  return next;
}

function isDateTimeInRange(date, min, max) {
  if (!date) return false;
  const minDate = parseDateValue(min);
  const maxDate = parseDateValue(max);
  const minimum = minDate ? (hasTimeComponent(min) ? minDate : atMidnight(minDate)) : null;
  const maximum = maxDate ? (hasTimeComponent(max) ? maxDate : new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate(), 23, 59, 59, 999)) : null;
  return (!minimum || date >= minimum) && (!maximum || date <= maximum);
}

function makeView(date) {
  const jalali = toJalali(date) || { jy: 1404, jm: 1, jd: 1 };
  return { jy: jalali.jy, jm: jalali.jm, gy: date.getFullYear(), gm: date.getMonth() + 1 };
}

function gregorianMonthLength(year, month) {
  return new Date(year, month, 0).getDate();
}

function viewDateForDay(view, calendar, day) {
  return calendar === 'jalali'
    ? fromJalali(view.jy, view.jm, day)
    : new Date(view.gy, view.gm - 1, day);
}

function formatGregorian(date, withTime = false) {
  const time = `${toPersianDigits(pad(date.getHours()))}:${toPersianDigits(pad(date.getMinutes()))}`;
  return `${toPersianDigits(date.getDate())} ${GREGORIAN_MONTHS[date.getMonth()]} ${toPersianDigits(date.getFullYear())}${withTime ? ` - ${time}` : ''}`;
}

export function DatePicker({
  label, required, hint, error, value, onChange, withTime = false,
  placeholder = 'انتخاب تاریخ', disabled, className, min, max, name,
  initialCalendar = 'jalali',
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [calendar, setCalendar] = useState(initialCalendar === 'gregorian' ? 'gregorian' : 'jalali');
  const initialDate = parseDateValue(value) || new Date();
  const [view, setView] = useState(() => makeView(initialDate));
  const [pendingDate, setPendingDate] = useState(() => parseDateValue(value));
  const [time, setTime] = useState(() => `${pad(initialDate.getHours())}:${pad(initialDate.getMinutes())}`);
  const [focusDay, setFocusDay] = useState(() => {
    const date = parseDateValue(value) || new Date();
    return calendar === 'gregorian' ? date.getDate() : (toJalali(date)?.jd || 1);
  });
  const hostRef = useRef(null);
  const popoverRef = useRef(null);
  const triggerRef = useRef(null);

  function focusDayElement(day) {
    const root = popoverRef.current;
    const target = root?.querySelector(`[data-day="${day}"]:not(:disabled)`)
      || root?.querySelector('.dp-day[data-day]:not(:disabled)')
      || root?.querySelector('.dp-month-selects select, .dp-nav, button:not([disabled]), input:not([disabled])');
    target?.focus?.({ preventScroll: true });
  }

  function syncDraft(date) {
    const next = date || new Date();
    const jalali = toJalali(next);
    setPendingDate(date);
    setView(makeView(next));
    setTime(`${pad(next.getHours())}:${pad(next.getMinutes())}`);
    setFocusDay(calendar === 'jalali' ? (jalali?.jd || 1) : next.getDate());
  }

  function closePicker(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) setTimeout(() => triggerRef.current?.focus?.({ preventScroll: true }), 0);
  }

  function openPicker() {
    // A closed datetime picker always starts from its committed value.
    syncDraft(parseDateValue(value));
    setOpen(true);
  }

  useEffect(() => {
    syncDraft(parseDateValue(value));
    // The view contains both calendars, so a value update is safe in either mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      if (hostRef.current && !hostRef.current.contains(event.target)) setOpen(false);
    };
    const onEsc = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation?.();
      closePicker();
    };
    document.addEventListener('mousedown', onDoc);
    // Capture Escape before a parent modal's document listener.
    document.addEventListener('keydown', onEsc, true);
    const timer = setTimeout(() => focusDayElement(focusableDay), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc, true);
    };
    // The current focusable day is intentionally captured when the popover opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function updateDraft(date, syncTime = false) {
    const next = new Date(date);
    if (syncTime) setTime(`${pad(next.getHours())}:${pad(next.getMinutes())}`);
    setPendingDate(next);
    setView(makeView(next));
    const jalali = toJalali(next);
    setFocusDay(calendar === 'jalali' ? (jalali?.jd || 1) : next.getDate());
  }

  function selectDate(date, syncTime = false) {
    if (!date || !isDateInRange(date, parseDateValue(min), parseDateValue(max))) return;
    updateDraft(date, syncTime);
  }

  function commitDate(date) {
    if (!date) return false;
    let next = new Date(date);
    if (withTime) {
      next = applyTime(next, time);
      if (!next || !isDateTimeInRange(next, min, max)) return false;
    } else if (!isDateInRange(next, parseDateValue(min), parseDateValue(max))) return false;
    updateDraft(next);
    onChange?.(withTime ? next.toISOString() : dateToIsoDate(next));
    closePicker();
    return true;
  }

  const isJalali = calendar === 'jalali';
  const year = isJalali ? view.jy : view.gy;
  const month = isJalali ? view.jm : view.gm;
  const days = isJalali ? jalaliMonthLength(view.jy, view.jm) : gregorianMonthLength(view.gy, view.gm);
  const firstDate = viewDateForDay(view, calendar, 1);
  const startOffset = (firstDate.getDay() + 1) % 7; // Saturday-first week.
  const selectedDate = parseDateValue(value);
  const highlightDate = withTime && pendingDate ? pendingDate : selectedDate;
  const highlightJalali = highlightDate ? toJalali(highlightDate) : null;
  const pendingJalali = pendingDate ? toJalali(pendingDate) : null;
  const pendingInView = Boolean(pendingDate && (isJalali
    ? pendingJalali?.jy === year && pendingJalali?.jm === month
    : pendingDate.getFullYear() === year && pendingDate.getMonth() + 1 === month));
  const today = new Date();
  const minDate = parseDateValue(min);
  const maxDate = parseDateValue(max);
  const enabledDays = Array.from({ length: days }, (_, index) => index + 1).filter((day) => (
    isDateInRange(viewDateForDay(view, calendar, day), minDate, maxDate)
  ));
  const focusableDay = enabledDays.includes(focusDay) ? focusDay : enabledDays[0] || 1;
  const years = Array.from({ length: 41 }, (_, index) => year - 20 + index);
  const monthNames = isJalali ? JALALI_MONTHS : GREGORIAN_MONTHS;
  const parsedValue = parseDateValue(value);
  const display = value && parsedValue
    ? (isJalali ? (withTime ? formatDateTime(parsedValue) : formatJalali(parsedValue)) : formatGregorian(parsedValue, withTime))
    : '';

  function navigateMonth(delta, focusAfter = false) {
    let nextYear = year;
    let nextMonth = month + delta;
    if (nextMonth < 1) { nextMonth = 12; nextYear -= 1; }
    if (nextMonth > 12) { nextMonth = 1; nextYear += 1; }
    const nextDays = isJalali ? jalaliMonthLength(nextYear, nextMonth) : gregorianMonthLength(nextYear, nextMonth);
    setView((previous) => isJalali
      ? { ...previous, jy: nextYear, jm: nextMonth }
      : { ...previous, gy: nextYear, gm: nextMonth });
    const nextFocus = Math.min(focusDay, nextDays);
    setFocusDay(nextFocus);
    if (focusAfter) setTimeout(() => focusDayElement(nextFocus), 0);
  }

  function navigateYear(delta, focusAfter = false) {
    const nextYear = year + delta;
    const nextDays = isJalali ? jalaliMonthLength(nextYear, month) : gregorianMonthLength(nextYear, month);
    setView((previous) => isJalali
      ? { ...previous, jy: nextYear }
      : { ...previous, gy: nextYear });
    const nextFocus = Math.min(focusDay, nextDays);
    setFocusDay(nextFocus);
    if (focusAfter) setTimeout(() => focusDayElement(nextFocus), 0);
  }

  function changeMonth(nextMonth) {
    setView((previous) => isJalali
      ? { ...previous, jm: nextMonth }
      : { ...previous, gm: nextMonth });
    const nextDays = isJalali ? jalaliMonthLength(year, nextMonth) : gregorianMonthLength(year, nextMonth);
    setFocusDay((current) => Math.min(current, nextDays));
  }

  function changeYear(nextYear) {
    navigateYear(nextYear - year);
  }

  function toggleCalendar() {
    const current = pendingDate || viewDateForDay(view, calendar, focusableDay);
    const nextCalendar = isJalali ? 'gregorian' : 'jalali';
    setView(makeView(current));
    setCalendar(nextCalendar);
    const jalali = toJalali(current);
    setFocusDay(nextCalendar === 'jalali' ? (jalali?.jd || 1) : current.getDate());
  }

  function focusDate(date) {
    const nextView = makeView(date);
    const nextDay = isJalali ? (toJalali(date)?.jd || 1) : date.getDate();
    setView(nextView);
    setFocusDay(nextDay);
    setTimeout(() => focusDayElement(nextDay), 0);
  }

  function moveFocusByDays(delta, currentDay = focusableDay) {
    if (!delta || !enabledDays.length) return;
    let target = viewDateForDay(view, calendar, currentDay);
    target.setDate(target.getDate() + delta);
    // Clamp to the nearest enabled boundary instead of walking beyond min/max.
    // This also handles a seven-day jump over a partially enabled week.
    if (minDate && target < atMidnight(minDate)) target = atMidnight(minDate);
    if (maxDate && target > atMidnight(maxDate)) target = atMidnight(maxDate);
    if (isDateInRange(target, minDate, maxDate)) focusDate(target);
  }

  function moveFocusToWeekEdge(end, currentDay = focusableDay) {
    const current = viewDateForDay(view, calendar, currentDay);
    const weekPosition = (startOffset + currentDay - 1) % 7;
    const weekStart = new Date(current);
    weekStart.setDate(current.getDate() - weekPosition);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const target = new Date(end ? weekEnd : weekStart);
    const step = end ? -1 : 1;
    const last = end ? weekStart : weekEnd;
    // Clamp to the first/last enabled day in this week, including a week that
    // crosses a month boundary or is only partially inside min/max.
    while ((step > 0 ? target <= last : target >= last)) {
      if (isDateInRange(target, minDate, maxDate)) { focusDate(target); return; }
      target.setDate(target.getDate() + step);
    }
  }

  function onGridKeyDown(event) {
    const currentDay = Number(event.target?.dataset?.day) || focusableDay;
    const direction = hostRef.current?.closest('[dir]')?.getAttribute('dir') || document.documentElement.dir || 'rtl';
    const rtl = direction !== 'ltr';
    let delta = 0;
    if (event.key === 'ArrowRight') delta = rtl ? -1 : 1;
    else if (event.key === 'ArrowLeft') delta = rtl ? 1 : -1;
    else if (event.key === 'ArrowDown') delta = 7;
    else if (event.key === 'ArrowUp') delta = -7;
    else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      if (event.shiftKey) navigateYear(event.key === 'PageUp' ? -1 : 1, true);
      else navigateMonth(event.key === 'PageUp' ? -1 : 1, true);
      return;
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      moveFocusToWeekEdge(event.key === 'End', currentDay);
      return;
    } else return;
    event.preventDefault();
    moveFocusByDays(delta, currentDay);
  }

  function onPopoverKeyDown(event) {
    if (event.key !== 'Tab' || !popoverRef.current) return;
    const focusables = [...popoverRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.tabIndex >= 0 && (element.offsetParent !== null || element === document.activeElement));
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const outside = !popoverRef.current.contains(active);
    if ((event.shiftKey && (active === first || outside)) || (!event.shiftKey && (active === last || outside))) {
      event.preventDefault();
      event.stopPropagation();
      (event.shiftKey ? last : first)?.focus?.({ preventScroll: true });
    } else {
      // Keep the parent modal's focus trap from taking over this nested popup.
      event.stopPropagation();
    }
  }

  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const commitDraftDate = pendingInView && isDateInRange(pendingDate, minDate, maxDate)
    ? pendingDate
    : viewDateForDay(view, calendar, focusableDay);
  const commitCandidate = withTime && commitDraftDate ? applyTime(commitDraftDate, time) : commitDraftDate;
  const canCommit = Boolean(commitDraftDate && isDateInRange(commitDraftDate, minDate, maxDate)
    && (!withTime || (commitCandidate && isDateTimeInRange(commitCandidate, min, max))));
  const todayCandidate = withTime ? applyTime(today, time) : today;
  const canUseToday = isDateInRange(today, minDate, maxDate)
    && (!withTime || (todayCandidate && isDateTimeInRange(todayCandidate, min, max)));

  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className} htmlFor={id}>
      <div className="date-picker-host" ref={hostRef}>
        <div className={cx('date-input-shell', error && 'invalid', open && 'open')}>
          <button
            ref={triggerRef}
            id={id}
            name={name || id}
            type="button"
            disabled={disabled}
            className="date-trigger"
            onClick={() => (open ? closePicker() : openPicker())}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? `${id}-popover` : undefined}
            aria-required={required || undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
          >
            <CalendarDays size={17} className="date-icon" aria-hidden="true" />
            <span className={display ? '' : 'placeholder-text'}>{display || placeholder}</span>
          </button>
          {value && !disabled && <button type="button" className="date-clear" aria-label="پاک کردن تاریخ" onClick={() => { setPendingDate(null); onChange?.(''); }}><X size={14} aria-hidden="true" /></button>}
        </div>
        {open && (
          <div id={`${id}-popover`} className="date-popover" role="dialog" aria-modal="true" aria-label={isJalali ? 'تقویم شمسی' : 'تقویم میلادی'} ref={popoverRef} onKeyDown={onPopoverKeyDown}>
            <div className="dp-head">
              <button type="button" className="dp-nav" onClick={() => navigateMonth(1)} aria-label="ماه بعد"><ChevronLeft size={17} aria-hidden="true" /></button>
              <div className="dp-month-selects">
                <select value={month} onChange={(event) => changeMonth(Number(event.target.value))} aria-label="ماه">
                  {monthNames.map((monthName, index) => <option key={monthName} value={index + 1}>{monthName}</option>)}
                </select>
                <select value={year} onChange={(event) => changeYear(Number(event.target.value))} aria-label="سال">
                  {years.map((optionYear) => <option key={optionYear} value={optionYear}>{toPersianDigits(optionYear)}</option>)}
                </select>
              </div>
              <button type="button" className="dp-nav" onClick={() => navigateMonth(-1)} aria-label="ماه قبل"><ChevronRight size={17} aria-hidden="true" /></button>
            </div>
            <div className="dp-calendar-switch">
              <button type="button" className="link-btn" onClick={toggleCalendar}>{isJalali ? 'نمایش تقویم میلادی' : 'نمایش تقویم شمسی'}</button>
            </div>
            <div className="dp-weekdays" aria-hidden="true">{JALALI_WEEKDAYS.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
            <div className="dp-grid" role="group" aria-label={`${monthNames[month - 1]} ${toPersianDigits(year)}`} onKeyDown={onGridKeyDown}>
              {Array.from({ length: startOffset }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
              {Array.from({ length: days }, (_, index) => index + 1).map((day) => {
                const date = viewDateForDay(view, calendar, day);
                const enabled = enabledDays.includes(day);
                const jalali = toJalali(date);
                const isSelected = highlightDate && (isJalali
                  ? highlightJalali?.jy === year && highlightJalali?.jm === month && highlightJalali?.jd === day
                  : highlightDate.getFullYear() === year && highlightDate.getMonth() + 1 === month && highlightDate.getDate() === day);
                const isToday = today && (isJalali
                  ? (() => { const j = toJalali(today); return j?.jy === year && j?.jm === month && j?.jd === day; })()
                  : today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day);
                const fullLabel = isJalali && jalali
                  ? `${toPersianDigits(jalali.jd)} ${JALALI_MONTHS[jalali.jm - 1]} ${toPersianDigits(jalali.jy)}`
                  : formatGregorian(date);
                return (
                  <button
                    type="button"
                    key={day}
                    data-day={day}
                    className={cx('dp-day', isSelected && 'selected', isToday && 'today')}
                    disabled={!enabled}
                    tabIndex={enabled && focusableDay === day ? 0 : -1}
                    aria-label={fullLabel}
                    aria-pressed={Boolean(isSelected)}
                    aria-current={isToday ? 'date' : undefined}
                    onFocus={() => setFocusDay(day)}
                    onClick={() => (withTime ? selectDate(date) : commitDate(date))}
                  >{toPersianDigits(day)}</button>
                );
              })}
            </div>
            {withTime && (
              <div className="dp-time-row">
                <label htmlFor={`${id}-time`}>ساعت</label>
                <input id={`${id}-time`} type="time" value={time} required onChange={(event) => setTime(event.target.value)} dir="ltr" aria-invalid={!validTimeParts(time)} />
                <button type="button" className="btn btn-sm btn-primary" disabled={!canCommit} onClick={() => commitDate(commitDraftDate)}>ثبت تاریخ و ساعت</button>
              </div>
            )}
            {!canCommit && <p className="field-error" role="alert" style={{ marginTop: 8 }}>{withTime ? 'تاریخ و ساعت انتخاب‌شده در بازه مجاز نیست.' : 'تاریخ انتخاب‌شده در بازه مجاز نیست.'}</p>}
            <div className="dp-foot">
              <button type="button" className="link-btn" disabled={!canUseToday} onClick={() => (withTime ? selectDate(new Date(), true) : commitDate(new Date()))}>امروز</button>
              <button type="button" className="link-btn muted" onClick={() => closePicker()}>بستن</button>
            </div>
          </div>
        )}
      </div>
    </FormField>
  );
}
