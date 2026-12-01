import type { Dispose } from './shared.js';

export interface ToastOptions {
  /** Append to this container. Defaults to document.body. */
  root?: HTMLElement;
  /** Milliseconds before dismissing; 0 keeps the message until explicitly dismissed. */
  duration?: number;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

/** Create a text-only, dismissible notification. Timers pause on hover and focus. */
export function toast(message: string, options: ToastOptions = {}): Dispose {
  const root = options.root ?? globalThis.document?.body;
  if (!root) return () => {};
  const document = root.ownerDocument;
  const window = document.defaultView;
  if (!window) return () => {};
  let region = root.querySelector<HTMLElement>(':scope > .up-toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'up-toast-region';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-relevant', 'additions text');
    root.append(region);
  }
  const notification = document.createElement('div');
  notification.className = `up-toast up-toast-${options.tone ?? 'neutral'}`;
  notification.setAttribute('aria-atomic', 'true');
  const content = document.createElement('span');
  content.textContent = message;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'up-toast-close';
  close.setAttribute('aria-label', 'Dismiss notification');
  close.textContent = '×';
  notification.append(content, close);
  region.append(notification);
  let timer: number | undefined;
  let remaining = Math.max(0, options.duration ?? 5000);
  let started = 0;
  let hovered = false;
  let focused = false;
  let dismissed = false;
  function pause(): void {
    if (timer !== undefined) {
      window!.clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (Date.now() - started));
    }
  }
  function resume(): void {
    if (dismissed || hovered || focused || remaining <= 0 || timer !== undefined) return;
    started = Date.now();
    timer = window!.setTimeout(dismiss, remaining);
  }
  function onEnter(): void {
    hovered = true;
    pause();
  }
  function onLeave(): void {
    hovered = false;
    resume();
  }
  function onFocus(): void {
    focused = true;
    pause();
  }
  function onBlur(event: FocusEvent): void {
    focused = notification.contains(event.relatedTarget as Node | null);
    resume();
  }
  function dismiss(): void {
    if (dismissed) return;
    dismissed = true;
    pause();
    close.removeEventListener('click', dismiss);
    notification.removeEventListener('mouseenter', onEnter);
    notification.removeEventListener('mouseleave', onLeave);
    notification.removeEventListener('focusin', onFocus);
    notification.removeEventListener('focusout', onBlur);
    notification.remove();
  }
  close.addEventListener('click', dismiss);
  notification.addEventListener('mouseenter', onEnter);
  notification.addEventListener('mouseleave', onLeave);
  notification.addEventListener('focusin', onFocus);
  notification.addEventListener('focusout', onBlur);
  resume();
  return dismiss;
}
