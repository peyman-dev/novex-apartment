import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FormField } from './form.jsx';
import { cx } from './primitives.jsx';
import { toJalali, fromJalali, jalaliMonthLength, JALALI_MONTHS, JALALI_WEEKDAYS, formatJalali, formatJalali as fmtJ, toPersianDigits } from '../utils/format.js';

function pad(n) { return String(n).padStart(2, '0'); }
function dateToIsoDate(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

export function DatePicker({ label, required, hint, error, value, onChange, withTime = false, placeholder = 'انتخاب تاریخ', disabled, className, min, max }) {
  const [open, setOpen] = useState(false);
  const initial = value ? new Date(value) : new Date();
  const safeInitial = Number.isNaN(initial.getTime()) ? new Date() : initial;
  const initialJ = toJalali(safeInitial) || { jy: 1404, jm: 1, jd: 1 };
  const [view, setView] = useState({ jy: initialJ.jy, jm: initialJ.jm });
  const [time, setTime] = useState(() => `${pad(safeInitial.getHours())}:${pad(safeInitial.getMinutes())}`);
  const ref = useRef(null);

  useEffect(() => {
    if (!value) return;
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      const j = toJalali(d);
      if (j) setView({ jy: j.jy, jm: j.jm });
      setTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onEsc); };
  }, [open]);

  const commit = (jy, jm, jd) => {
    const d = fromJalali(jy, jm, jd);
    if (withTime) {
      const [hh, mm] = (time || '09:00').split(':').map(Number);
      d.setHours(hh || 0, mm || 0, 0, 0);
      onChange?.(d.toISOString());
    } else {
      onChange?.(dateToIsoDate(d));
      setOpen(false);
    }
  };

  const prevMonth = () => setView((v) => v.jm === 1 ? { jy: v.jy - 1, jm: 12 } : { ...v, jm: v.jm - 1 });
  const nextMonth = () => setView((v) => v.jm === 12 ? { jy: v.jy + 1, jm: 1 } : { ...v, jm: v.jm + 1 });
  const days = jalaliMonthLength(view.jy, view.jm);
  const firstDate = fromJalali(view.jy, view.jm, 1);
  const startOffset = (firstDate.getDay() + 1) % 7; // Saturday first (JS Sunday=0 -> index 1)
  const todayJ = toJalali(new Date());
  const selectedJ = value ? toJalali(value) : null;

  const display = value ? (withTime ? fmtJ(value) : formatJalali(value)) : '';
  const years = Array.from({ length: 41 }, (_, i) => view.jy - 20 + i);

  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className}>
      <div className="date-picker-host" ref={ref}>
        <div className={cx('date-input-shell', error && 'invalid', open && 'open')}>
          <button type="button" disabled={disabled} className="date-trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <CalendarDays size={17} className="date-icon" />
            <span className={display ? '' : 'placeholder-text'}>{display || placeholder}</span>
          </button>
          {value && !disabled && <button type="button" className="date-clear" aria-label="پاک کردن تاریخ" onClick={() => onChange?.('')}><X size={14} /></button>}
        </div>
        {open && (
          <div className="date-popover" role="dialog" aria-label="تقویم شمسی">
            <div className="dp-head">
              <button type="button" className="dp-nav" onClick={nextMonth} aria-label="ماه بعد"><ChevronLeft size={17} /></button>
              <div className="dp-month-selects">
                <select value={view.jm} onChange={(e) => setView((v) => ({ ...v, jm: Number(e.target.value) }))} aria-label="ماه">
                  {JALALI_MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
                <select value={view.jy} onChange={(e) => setView((v) => ({ ...v, jy: Number(e.target.value) }))} aria-label="سال">
                  {years.map((y) => <option key={y} value={y}>{toPersianDigits(y)}</option>)}
                </select>
              </div>
              <button type="button" className="dp-nav" onClick={prevMonth} aria-label="ماه قبل"><ChevronRight size={17} /></button>
            </div>
            <div className="dp-weekdays">{JALALI_WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>
            <div className="dp-grid">
              {Array.from({ length: startOffset }, (_, i) => <span key={`e-${i}`} />)}
              {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
                const isSel = selectedJ && selectedJ.jy === view.jy && selectedJ.jm === view.jm && selectedJ.jd === day;
                const isToday = todayJ && todayJ.jy === view.jy && todayJ.jm === view.jm && todayJ.jd === day;
                return <button type="button" key={day} className={cx('dp-day', isSel && 'selected', isToday && 'today')} onClick={() => commit(view.jy, view.jm, day)}>{toPersianDigits(day)}</button>;
              })}
            </div>
            {withTime && (
              <div className="dp-time-row">
                <span>ساعت</span>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} dir="ltr" />
                <button type="button" className="btn btn-sm btn-primary" onClick={() => {
                  if (!selectedJ || selectedJ.jy !== view.jy || selectedJ.jm !== view.jm) {
                    // If month changed before choosing day, keep current selected day if still in view, else day 1.
                    commit(view.jy, view.jm, Math.min(selectedJ?.jd || 1, days));
                  } else commit(selectedJ.jy, selectedJ.jm, selectedJ.jd);
                }}>ثبت تاریخ و ساعت</button>
              </div>
            )}
            <div className="dp-foot">
              <button type="button" className="link-btn" onClick={() => { const j = toJalali(new Date()); if (j) { setView({ jy: j.jy, jm: j.jm }); commit(j.jy, j.jm, j.jd); } }}>امروز</button>
              <button type="button" className="link-btn muted" onClick={() => setOpen(false)}>بستن</button>
            </div>
          </div>
        )}
      </div>
    </FormField>
  );
}
