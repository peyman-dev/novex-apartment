import React from 'react';
import { Input } from './form.jsx';
import { DatePicker } from './DatePicker.jsx';
import { cleanMoneyString, formatMoney } from '../utils/format.js';

/**
 * Financial input keeps its value as an exact decimal string. API serialization
 * remains the only place where a contract-required numeric type is applied.
 */
export function MoneyInput({
  value = '', onChange, currency = 'IRR', precision = 2, suffix, hint, ...props
}) {
  const unit = suffix || (currency === 'IRT' || currency === 'TOMAN' ? 'تومان' : 'ریال');
  const preview = value !== undefined && value !== null && value !== ''
    ? formatMoney(value, currency, false)
    : '';
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      ltr
      value={value ?? ''}
      suffix={unit}
      onChange={(event) => onChange?.(cleanMoneyString(event.target.value, precision))}
      hint={hint || (preview ? `مبلغ: ${preview} ${unit}` : undefined)}
    />
  );
}

/** Domain name for the existing Jalali date primitive. */
export function PersianDatePicker(props) {
  return <DatePicker {...props} />;
}

export { StatCard as MetricCard } from './primitives.jsx';
