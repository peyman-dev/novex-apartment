import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, AlertTriangle } from 'lucide-react';
import { cx, Button, IconButton } from './primitives.jsx';

const modalStack = [];
let bodyLockCount = 0;
function lockBody() {
  if (typeof document === 'undefined') return;
  bodyLockCount += 1;
  document.body.style.overflow = 'hidden';
}
function unlockBody() {
  if (typeof document === 'undefined') return;
  bodyLockCount = Math.max(0, bodyLockCount - 1);
  if (!bodyLockCount) document.body.style.overflow = '';
}

function useDialogLifecycle(open, onClose, closeOnBackdrop = true) {
  const ref = useRef(null);
  const idRef = useRef(Symbol('modal'));
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const id = idRef.current;
    modalStack.push(id);
    lockBody();
    const prevActive = document.activeElement;
    const timer = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const auto = el.querySelector('[autofocus], [data-autofocus]');
      const target = auto || el.querySelector('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])');
      target?.focus?.({ preventScroll: true });
    }, 40);
    const onKey = (e) => {
      if (modalStack[modalStack.length - 1] !== id) return;
      if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current?.(); }
      if (e.key === 'Tab' && ref.current) {
        const focusables = [...ref.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null || n === document.activeElement);
        if (!focusables.length) { e.preventDefault(); return; }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      const idx = modalStack.lastIndexOf(id);
      if (idx >= 0) modalStack.splice(idx, 1);
      unlockBody();
      prevActive?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const backdrop = (e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose?.(); };
  return { ref, backdrop };
}

function Portal({ children }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', className, closeOnBackdrop = true, hideClose = false }) {
  const { ref, backdrop } = useDialogLifecycle(open, onClose, closeOnBackdrop);
  if (!open) return null;
  return (
    <Portal>
      <div className={cx('modal-backdrop', size === 'sheet' && 'sheet-backdrop')} onMouseDown={backdrop}>
        <div ref={ref} className={cx('modal-card', `modal-${size}`, className)} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'پنجره'}>
          <span className="sheet-handle" />
          {(title || onClose) && (
            <header className="modal-head">
              <div className="modal-head-copy">
                {title && <h2>{title}</h2>}
                {description && <p>{description}</p>}
              </div>
              {!hideClose && onClose && <IconButton icon={X} size="sm" label="بستن پنجره" onClick={onClose} variant="soft" />}
            </header>
          )}
          <div className="modal-body">{children}</div>
          {footer && <footer className="modal-footer">{footer}</footer>}
        </div>
      </div>
    </Portal>
  );
}

export function Drawer({ open, onClose, title, description, children, footer, size = 'md', side = 'left', className }) {
  const { ref, backdrop } = useDialogLifecycle(open, onClose, true);
  if (!open) return null;
  return (
    <Portal>
      <div className="drawer-backdrop" onMouseDown={backdrop}>
        <aside ref={ref} className={cx('drawer-panel', `drawer-${size}`, `drawer-from-${side}`, className)} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'پنل جزئیات'}>
          <header className="drawer-head">
            <div className="modal-head-copy">{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>
            {onClose && <IconButton icon={X} size="sm" label="بستن" onClick={onClose} variant="soft" />}
          </header>
          <div className="drawer-body">{children}</div>
          {footer && <footer className="modal-footer">{footer}</footer>}
        </aside>
      </div>
    </Portal>
  );
}

export function Dropdown({ trigger, items = [], align = 'right', className, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const focusTrigger = () => triggerRef.current?.querySelector('button, a[href], [tabindex]:not([tabindex="-1"])')?.focus?.({ preventScroll: true });
  const menuItems = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || [])];

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const onEsc = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation?.();
      setOpen(false);
      setTimeout(focusTrigger, 0);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc, true);
    const timer = setTimeout(() => menuItems()[0]?.focus?.({ preventScroll: true }), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc, true);
    };
    // The menu ref is populated when the open render commits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onMenuKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = menuItems();
    if (!buttons.length) return;
    event.preventDefault();
    const current = buttons.indexOf(document.activeElement);
    let next = current < 0 ? 0 : current;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key === 'ArrowDown') next = (current + 1 + buttons.length) % buttons.length;
    else if (event.key === 'ArrowUp') next = (current - 1 + buttons.length) % buttons.length;
    else {
      const rtl = document.documentElement.dir === 'rtl';
      const direction = event.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
      next = (current + direction + buttons.length) % buttons.length;
    }
    buttons[next]?.focus();
  };

  const renderedTrigger = React.isValidElement(trigger)
    ? React.cloneElement(trigger, {
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': open ? `${id}-menu` : undefined,
      onClick: (event) => {
        event.preventDefault();
        trigger.props.onClick?.(event);
        setOpen((current) => !current);
      },
    })
    : trigger;

  return (
    <div className={cx('dropdown', className)} ref={ref}>
      <div ref={triggerRef} className="dropdown-trigger" onClick={!React.isValidElement(trigger) ? (event) => { event.preventDefault(); setOpen((current) => !current); } : undefined}>
        {renderedTrigger}
      </div>
      {open && (
        <div id={`${id}-menu`} ref={menuRef} className={cx('dropdown-menu', `dropdown-${align}`)} role="menu" aria-label="منوی موارد" onKeyDown={onMenuKeyDown}>
          {items.map((it, i) => it.divider ? <hr className="dropdown-divider" key={`d-${i}`} /> : (
            <button type="button" key={it.label || i} className={cx('dropdown-item', it.danger && 'danger')} disabled={it.disabled} onClick={() => { setOpen(false); it.onClick?.(); }} role="menuitem">
              {it.icon && <it.icon size={16} aria-hidden="true" />}<span>{it.label}</span>{it.badge && <span className="dropdown-badge">{it.badge}</span>}
            </button>
          ))}
          {children}
        </div>
      )}
    </div>
  );
}

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const [typed, setTyped] = useState('');
  const resolverRef = useRef(null);

  const confirm = useCallback((options = {}) => new Promise((resolve) => {
    resolverRef.current = resolve;
    setTyped('');
    setState(typeof options === 'string' ? { message: options } : options);
  }), []);

  const close = (value) => {
    setState(null);
    resolverRef.current?.(value);
    resolverRef.current = null;
  };

  const canConfirm = !state?.requireText || typed.trim() === state.requireText;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={Boolean(state)} onClose={() => close(false)} title={state?.title || 'تأیید عملیات'} size="sm">
        <div className="confirm-content">
          <div className={cx('confirm-icon', state?.tone === 'danger' && 'danger')}><AlertTriangle size={26} /></div>
          <p className="confirm-message">{state?.message || state?.description || 'آیا از انجام این عملیات مطمئن هستید؟'}</p>
          {state?.requireText && (
            <label className="confirm-type-box">
              <span>برای تأیید، عبارت «{state.requireText}» را بنویسید:</span>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={state.requireText} className="input-control ltr-input" autoFocus />
            </label>
          )}
        </div>
        <div className="modal-footer-inline">
          <Button variant="soft" onClick={() => close(false)}>{state?.cancelText || 'انصراف'}</Button>
          <Button variant={state?.tone === 'danger' || !state?.tone ? 'danger' : 'primary'} disabled={!canConfirm} onClick={() => close(true)}>{state?.confirmText || (state?.tone === 'danger' ? 'بله، حذف شود' : 'تأیید و ادامه')}</Button>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) return async () => false;
  return ctx;
}
