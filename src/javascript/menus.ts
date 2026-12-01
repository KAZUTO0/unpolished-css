import {
  all,
  activeElement,
  containsEvent,
  disabled,
  emit,
  ensureId,
  listen,
  owner,
  type Dispose,
  type EnhancementRoot,
} from './shared.js';

/** Accessible action menus. Navigation lists can use ordinary details/summary instead. */
export function mountMenus(root: EnhancementRoot, cleanups: Dispose[]): void {
  const document = owner(root);
  for (const container of all<HTMLElement>(root, '[data-up-menu]')) {
    const trigger = container.querySelector<HTMLElement>('[data-up-menu-trigger]');
    const menu = container.querySelector<HTMLElement>('[role="menu"]');
    if (!trigger || !menu) continue;
    const items = () =>
      Array.from(
        menu.querySelectorAll<HTMLElement>(
          '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
        ),
      ).filter((item) => !disabled(item) && !item.hidden);
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-controls', ensureId(menu, 'menu'));
    function close(restoreFocus = false): void {
      menu!.hidden = true;
      trigger!.setAttribute('aria-expanded', 'false');
      if (restoreFocus) trigger!.focus();
    }
    function open(last = false): void {
      if (disabled(trigger!)) return;
      menu!.hidden = false;
      trigger!.setAttribute('aria-expanded', 'true');
      items().forEach((item) => {
        item.tabIndex = -1;
      });
      (last ? items().at(-1) : items()[0])?.focus();
    }
    close();
    listen(
      trigger,
      'click',
      (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (disabled(trigger)) return;
        if (menu.hidden) open();
        else close(true);
      },
      cleanups,
    );
    listen(
      trigger,
      'keydown',
      (event) => {
        const key = (event as KeyboardEvent).key;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          event.preventDefault();
          open(key === 'ArrowUp');
        }
      },
      cleanups,
    );
    listen(
      menu,
      'keydown',
      (event) => {
        const keyboard = event as KeyboardEvent;
        if (keyboard.isComposing || keyboard.defaultPrevented) return;
        const list = items();
        const index = list.indexOf(activeElement(menu) as HTMLElement);
        let target: HTMLElement | undefined;
        if (keyboard.key === 'ArrowDown') target = list[(index + 1) % list.length];
        if (keyboard.key === 'ArrowUp') target = list[(index - 1 + list.length) % list.length];
        if (keyboard.key === 'Home') target = list[0];
        if (keyboard.key === 'End') target = list.at(-1);
        if (
          keyboard.key.length === 1 &&
          !keyboard.ctrlKey &&
          !keyboard.metaKey &&
          keyboard.key !== ' '
        ) {
          const ordered = [...list.slice(index + 1), ...list.slice(0, index + 1)];
          target = ordered.find((item) =>
            item.textContent
              ?.trim()
              .toLocaleLowerCase()
              .startsWith(keyboard.key.toLocaleLowerCase()),
          );
        }
        if (target) {
          event.preventDefault();
          target.focus();
        }
        if ((keyboard.key === 'Enter' || keyboard.key === ' ') && index >= 0) {
          event.preventDefault();
          list[index]?.click();
        }
        if (keyboard.key === 'Escape') {
          event.preventDefault();
          close(true);
        }
        // Forward Tab continues after the trigger; backward Tab returns to the trigger.
        if (keyboard.key === 'Tab') {
          close(true);
          if (keyboard.shiftKey) event.preventDefault();
        }
      },
      cleanups,
    );
    listen(
      menu,
      'click',
      (event) => {
        const item = (event.target as Element).closest<HTMLElement>('[role^="menuitem"]');
        if (!item || !menu.contains(item)) return;
        if (disabled(item)) {
          event.preventDefault();
          return;
        }
        if (item.getAttribute('role') === 'menuitemcheckbox') {
          item.setAttribute('aria-checked', String(item.getAttribute('aria-checked') !== 'true'));
        }
        if (item.getAttribute('role') === 'menuitemradio') {
          menu
            .querySelectorAll('[role="menuitemradio"]')
            .forEach((radio) => radio.setAttribute('aria-checked', String(radio === item)));
        }
        emit(container, 'up:menuselect', {
          item,
          value: item.dataset.value ?? item.textContent?.trim(),
        });
        close(true);
      },
      cleanups,
    );
    listen(
      document,
      'pointerdown',
      (event) => {
        if (!containsEvent(container, event)) close();
      },
      cleanups,
    );
    listen(
      document,
      'focusin',
      (event) => {
        if (!containsEvent(container, event)) close();
      },
      cleanups,
    );
    cleanups.push(() => close());
  }
}

/** Filtered single-select combobox. Use native <select multiple> for multi-select forms. */
export function mountComboboxes(root: EnhancementRoot, cleanups: Dispose[]): void {
  const document = owner(root);
  for (const container of all<HTMLElement>(root, '[data-up-combobox]')) {
    const input = container.querySelector<HTMLInputElement>('input[role="combobox"]');
    const listbox = container.querySelector<HTMLElement>('[role="listbox"]');
    if (!input || !listbox) continue;
    const options = Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'));
    const valueInput = container.querySelector<HTMLInputElement>('[data-up-combobox-value]');
    const empty = container.querySelector<HTMLElement>('[data-up-combobox-empty]');
    const unavailable = () => disabled(input) || input.readOnly;
    let active = -1;
    let filtered = options.filter((option) => !disabled(option));
    input.setAttribute('aria-controls', ensureId(listbox, 'listbox'));
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-haspopup', 'listbox');
    options.forEach((option) => {
      ensureId(option, 'option');
      option.tabIndex = -1;
      if (!option.hasAttribute('aria-selected')) option.setAttribute('aria-selected', 'false');
    });
    function activate(index: number): void {
      active = index;
      options.forEach((option) => option.removeAttribute('data-up-active'));
      const option = filtered[index];
      if (option) {
        input!.setAttribute('aria-activedescendant', option.id);
        option.setAttribute('data-up-active', '');
        option.scrollIntoView?.({ block: 'nearest' });
      } else input!.removeAttribute('aria-activedescendant');
    }
    function close(): void {
      listbox!.hidden = true;
      input!.setAttribute('aria-expanded', 'false');
      activate(-1);
      if (empty) empty.hidden = true;
    }
    function open(): void {
      if (unavailable()) return;
      filtered = options.filter((option) => !option.hidden && !disabled(option));
      listbox!.hidden = false;
      input!.setAttribute('aria-expanded', 'true');
      if (empty) empty.hidden = filtered.length > 0;
    }
    function filter(): void {
      if (unavailable()) return;
      const query = input!.value.trim().toLocaleLowerCase();
      options.forEach((option) => {
        option.hidden = !option.textContent?.toLocaleLowerCase().includes(query);
      });
      filtered = options.filter((option) => !option.hidden && !disabled(option));
      if (valueInput) valueInput.value = '';
      options.forEach((option) => option.setAttribute('aria-selected', 'false'));
      activate(-1);
      open();
    }
    function select(option: HTMLElement): void {
      if (unavailable() || disabled(option) || option.hidden || listbox!.hidden) return;
      input!.value = option.textContent?.trim() || '';
      const value = option.dataset.value ?? input!.value;
      if (valueInput) valueInput.value = value;
      options.forEach((item) => item.setAttribute('aria-selected', String(item === option)));
      close();
      input!.focus();
      const EventClass = document.defaultView?.Event;
      if (EventClass) input!.dispatchEvent(new EventClass('change', { bubbles: true }));
      emit(container, 'up:comboboxchange', { value, label: input!.value, option });
    }
    close();
    listen(input, 'input', filter, cleanups);
    listen(
      input,
      'click',
      () => {
        open();
      },
      cleanups,
    );
    listen(
      input,
      'keydown',
      (event) => {
        const keyboard = event as KeyboardEvent;
        if (unavailable() || keyboard.isComposing || keyboard.defaultPrevented) return;
        const key = keyboard.key;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          event.preventDefault();
          open();
          if (!filtered.length) return;
          const index =
            active < 0
              ? key === 'ArrowDown'
                ? 0
                : filtered.length - 1
              : (active + (key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
          activate(index);
        }
        if (key === 'Enter' && !listbox.hidden && active >= 0) {
          event.preventDefault();
          const option = filtered[active];
          if (option) select(option);
        }
        if (key === 'Escape') {
          event.preventDefault();
          close();
        }
        if (key === 'Tab') close();
      },
      cleanups,
    );
    listen(
      listbox,
      'pointerdown',
      (event) => {
        event.preventDefault();
      },
      cleanups,
    );
    listen(
      listbox,
      'click',
      (event) => {
        const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
        if (option && listbox.contains(option)) select(option);
      },
      cleanups,
    );
    listen(
      document,
      'pointerdown',
      (event) => {
        if (!containsEvent(container, event)) close();
      },
      cleanups,
    );
    listen(
      container,
      'focusout',
      (event) => {
        if (!container.contains((event as FocusEvent).relatedTarget as Node | null)) close();
      },
      cleanups,
    );
    cleanups.push(() => close());
  }
}
