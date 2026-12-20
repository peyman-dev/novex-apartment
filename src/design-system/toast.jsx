import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { cx } from './primitives.jsx';

const ToastContext = createContext(null);
let counter = 1;

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const remove = useCallback((id) => setItems((prev) => prev.filter((x) => x.id !== id)), []);

  const push = useCallback((messageOrOptions, type = 'success', duration = 4200) => {
    const opts = typeof messageOrOptions === 'object' && messageOrOptions !== null ? messageOrOptions : { message: messageOrOptions, type };
    if (!opts.message) return null;
    const id = counter++;
    const item = { id, type: opts.type || 'success', title: opts.title, message: String(opts.message) };
    setItems((prev) => [...prev.slice(-4), item]);
    const ttl = opts.duration ?? (item.type === 'error' ? 6500 : duration);
    if (ttl > 0) setTimeout(() => remove(id), ttl);
    return id;
  }, [remove]);

  const value = React.useMemo(() => ({
    toast: push,
    success: (m, opts) => push(typeof opts === 'object' ? { ...opts, message: m, type: 'success' } : { message: m, type: 'success' }),
    error: (m) => push(typeof m === 'object' ? { ...m, type: 'error', message: m.message } : { message: m, type: 'error' }, 'error'),
    info: (m) => push({ message: m, type: 'info' }),
  }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' && createPortal(
        <div className="toast-region" aria-live="polite" aria-atomic="false">
          {items.map((t) => {
            const Icon = t.type === 'error' ? AlertCircle : t.type === 'info' ? Info : CheckCircle2;
            return (
              <div key={t.id} className={cx('toast', `toast-${t.type}`)} role="status">
                <Icon size={20} className="toast-icon" />
                <div className="toast-copy">{t.title && <strong>{t.title}</strong>}<span>{t.message}</span></div>
                <button type="button" className="toast-close" onClick={() => remove(t.id)} aria-label="بستن اعلان"><X size={15} /></button>
              </div>
            );
          })}
        </div>, document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext) || { toast: () => {}, success: () => {}, error: () => {}, info: () => {} };
}
