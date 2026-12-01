import {
  all,
  activeElement,
  byId,
  disabled,
  emit,
  focusable,
  listen,
  owner,
  type Dispose,
  type EnhancementRoot,
} from './shared.js';

/** Native modal dialogs provide an inert background; boundary keys keep focus in the dialog. */
export function mountDialogs(root: EnhancementRoot, cleanups: Dispose[]): void {
  const document = owner(root);
  const previous = new Map<HTMLDialogElement, HTMLElement | null>();
  const managed = new Set<HTMLDialogElement>();
  const opened = new Set<HTMLDialogElement>();
  function tabStops(dialog: HTMLDialogElement): HTMLElement[] {
    const view = document.defaultView;
    return focusable(dialog)
      .filter((element) => {
        if (element.tabIndex < 0 || element.matches('input[type="hidden"]')) return false;
        if (element.closest('dialog') !== dialog) return false;
        for (
          let ancestor: HTMLElement | null = element;
          ancestor;
          ancestor = ancestor.parentElement
        ) {
          const style = view?.getComputedStyle(ancestor);
          if (style?.display === 'none' || style?.visibility === 'hidden') return false;
          if (ancestor === dialog) break;
          if (
            ancestor.matches('details:not([open])') &&
            !ancestor.querySelector('summary')?.contains(element)
          )
            return false;
        }
        return true;
      })
      .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
  }
  function restoreFocus(dialog: HTMLDialogElement): void {
    const trigger = previous.get(dialog);
    previous.delete(dialog);
    opened.delete(dialog);
    if (trigger?.isConnected && !disabled(trigger) && !trigger.closest('[hidden], [inert]'))
      trigger.focus();
  }
  function register(dialog: HTMLDialogElement): void {
    if (managed.has(dialog)) return;
    managed.add(dialog);
    listen(
      dialog,
      'keydown',
      (event) => {
        const keyboard = event as KeyboardEvent;
        if (
          keyboard.key !== 'Tab' ||
          keyboard.defaultPrevented ||
          keyboard.altKey ||
          keyboard.ctrlKey ||
          keyboard.metaKey ||
          !dialog.open ||
          !opened.has(dialog)
        )
          return;
        // Ignore bubbled keys from another dialog, including one in a shadow tree.
        if (event.composedPath().find((node) => (node as Element).tagName === 'DIALOG') !== dialog)
          return;
        const stops = tabStops(dialog);
        const current = activeElement(dialog);
        const boundary = keyboard.shiftKey ? stops[0] : stops.at(-1);
        if (!stops.length || current === dialog || current === boundary) {
          event.preventDefault();
          (keyboard.shiftKey ? stops.at(-1) : stops[0])?.focus();
        }
      },
      cleanups,
    );
    listen(
      dialog,
      'close',
      () => {
        // A queued close event from a previous opening must not close a new session.
        if (dialog.open) return;
        restoreFocus(dialog);
        emit(dialog, 'up:dialogclose', { value: dialog.returnValue });
      },
      cleanups,
    );
    listen(
      dialog,
      'click',
      (event) => {
        const target = event.target as Element;
        const closer = target.closest<HTMLElement>('[data-up-close]');
        if (!closer || closer.closest('dialog') !== dialog || event.defaultPrevented) return;
        // A close button inside a form must not also submit that form.
        event.preventDefault();
        if (!disabled(closer)) dialog.close(closer.dataset.upClose || '');
      },
      cleanups,
    );
  }
  function open(dialog: HTMLDialogElement, trigger: HTMLElement | null): void {
    if (dialog.open || typeof dialog.showModal !== 'function') return;
    register(dialog);
    previous.set(dialog, trigger);
    try {
      dialog.showModal();
      opened.add(dialog);
    } catch (error) {
      previous.delete(dialog);
      throw error;
    }
    emit(dialog, 'up:dialogopen');
  }
  for (const trigger of all<HTMLElement>(root, '[data-up-open]')) {
    listen(
      trigger,
      'click',
      (event) => {
        if (event.defaultPrevented) return;
        if (disabled(trigger)) {
          event.preventDefault();
          return;
        }
        const dialog = byId(trigger, trigger.dataset.upOpen || '');
        if (dialog?.tagName !== 'DIALOG') return;
        event.preventDefault();
        open(dialog as HTMLDialogElement, trigger);
      },
      cleanups,
    );
  }
  for (const dialog of all<HTMLDialogElement>(root, 'dialog')) register(dialog);
  for (const palette of all<HTMLDialogElement>(root, 'dialog[data-up-command]')) {
    const input = palette.querySelector<HTMLInputElement>('[data-up-command-search]');
    const items = Array.from(palette.querySelectorAll<HTMLElement>('[data-up-command-item]'));
    const visible = () => items.filter((item) => !item.hidden && !disabled(item));
    if (input) {
      listen(
        input,
        'input',
        () => {
          const query = input.value.trim().toLocaleLowerCase();
          items.forEach((item) => {
            item.hidden = !item.textContent?.toLocaleLowerCase().includes(query);
          });
          const empty = palette.querySelector<HTMLElement>('[data-up-command-empty]');
          if (empty) empty.hidden = visible().length > 0;
        },
        cleanups,
      );
      listen(
        input,
        'keydown',
        (event) => {
          if ((event as KeyboardEvent).key === 'ArrowDown') {
            event.preventDefault();
            visible()[0]?.focus();
          }
        },
        cleanups,
      );
    }
    listen(
      palette,
      'keydown',
      (event) => {
        const key = (event as KeyboardEvent).key;
        const list = visible();
        const index = list.indexOf(activeElement(palette) as HTMLElement);
        if (index < 0) return;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          event.preventDefault();
          const next = index + (key === 'ArrowDown' ? 1 : -1);
          if (next < 0) input?.focus();
          else list[next % list.length]?.focus();
        }
        if (key === 'Home' || key === 'End') {
          event.preventDefault();
          (key === 'Home' ? list[0] : list.at(-1))?.focus();
        }
      },
      cleanups,
    );
    listen(
      document,
      'keydown',
      (event) => {
        const keyboard = event as KeyboardEvent;
        if (
          !keyboard.defaultPrevented &&
          (keyboard.ctrlKey || keyboard.metaKey) &&
          keyboard.key.toLowerCase() === 'k' &&
          !keyboard.repeat
        ) {
          event.preventDefault();
          if (palette.open) palette.close();
          else open(palette, activeElement(palette) as HTMLElement | null);
        }
      },
      cleanups,
    );
  }
  cleanups.push(() => {
    // Only close dialogs opened by this enhancement; unrelated native dialogs stay open.
    for (const dialog of opened) {
      if (dialog.open) dialog.close();
      // Native close events are queued, so restore before their listener is removed.
      restoreFocus(dialog);
    }
    previous.clear();
  });
}
