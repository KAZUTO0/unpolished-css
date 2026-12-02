// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enhance, toast, type Dispose } from '../../src/javascript/index.js';

let dispose: Dispose | undefined;
const key = (element: Element, value: string, extras: KeyboardEventInit = {}) =>
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...extras }),
  );
const query = <T extends HTMLElement = HTMLElement>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing fixture element: ${selector}`);
  return element;
};
const setup = (html: string) => {
  document.body.innerHTML = html;
  dispose = enhance(document.body);
};

beforeEach(() => {
  document.body.innerHTML = '';
  // jsdom does not implement the native dialog APIs. Browser tests verify modal behavior.
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement, value?: string) {
      this.open = false;
      this.returnValue = value ?? '';
      this.dispatchEvent(new Event('close'));
    },
  });
});
afterEach(() => {
  dispose?.();
  dispose = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

const tabs = `<section data-up-tabs>
<div role="tablist" aria-label="Sections">
<button id="tab-a" role="tab" aria-controls="panel-a" aria-selected="true">Overview</button>
<button id="tab-b" role="tab" aria-controls="panel-b" disabled>Unavailable</button>
<button id="tab-c" role="tab" aria-controls="panel-c">Details</button>
</div>
<div id="panel-a" role="tabpanel" aria-labelledby="tab-a">Overview text</div>
<div id="panel-b" role="tabpanel" aria-labelledby="tab-b">Unavailable text</div>
<div id="panel-c" role="tabpanel" aria-labelledby="tab-c">Details text</div>
</section>`;

describe('enhancement lifecycle', () => {
  it('returns one disposer per root without duplicate controllers', () => {
    setup(tabs);
    expect(enhance(document.body)).toBe(dispose);
    const change = vi.fn();
    query('[data-up-tabs]').addEventListener('up:tabchange', change);
    query('#tab-c').click();
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('disposes listeners, exposes tab content and permits remounting', () => {
    setup(tabs);
    dispose?.();
    query('#tab-c').click();
    expect(query('#tab-a').getAttribute('aria-selected')).toBe('true');
    expect(query('#panel-c').hidden).toBe(false);
    dispose = enhance(document.body);
    query('#tab-c').click();
    expect(query('#tab-c').getAttribute('aria-selected')).toBe('true');
  });

  it('supports absent DOM during server rendering', () => {
    vi.stubGlobal('document', undefined);
    expect(() => enhance()()).not.toThrow();
    expect(() => toast('No DOM')()).not.toThrow();
  });
});

describe('tabs', () => {
  it('skips disabled tabs, wraps and keeps panel state in sync', () => {
    setup(tabs);
    query('#tab-a').focus();
    key(query('#tab-a'), 'ArrowRight');
    expect(document.activeElement).toBe(query('#tab-c'));
    expect(query('#tab-c').tabIndex).toBe(0);
    expect(query('#panel-a').hidden).toBe(true);
    expect(query('#panel-c').hidden).toBe(false);
    key(query('#tab-c'), 'ArrowRight');
    expect(document.activeElement).toBe(query('#tab-a'));
    key(query('#tab-a'), 'End');
    expect(document.activeElement).toBe(query('#tab-c'));
    key(query('#tab-c'), 'Home');
    expect(document.activeElement).toBe(query('#tab-a'));
  });

  it('supports manual activation without hiding content on focus alone', () => {
    setup(tabs.replace('data-up-tabs', 'data-up-tabs data-up-activation="manual"'));
    key(query('#tab-a'), 'ArrowRight');
    expect(document.activeElement).toBe(query('#tab-c'));
    expect(query('#panel-a').hidden).toBe(false);
    key(query('#tab-c'), 'Enter');
    expect(query('#panel-c').hidden).toBe(false);
  });

  it('reverses horizontal arrow direction in RTL', () => {
    setup(tabs.replace('data-up-tabs', 'data-up-tabs style="direction:rtl"'));
    key(query('#tab-a'), 'ArrowLeft');
    expect(document.activeElement).toBe(query('#tab-c'));
  });

  it('uses up/down arrows for a vertical tablist', () => {
    setup(tabs.replace('role="tablist"', 'role="tablist" aria-orientation="vertical"'));
    key(query('#tab-a'), 'ArrowDown');
    expect(document.activeElement).toBe(query('#tab-c'));
  });
});

describe('dialogs and command palette', () => {
  it('opens natively and restores focus on close', () => {
    setup(`<button id="open" data-up-open="dialog">Open</button>
    <dialog id="dialog" aria-label="Settings"><button data-up-close="done">Done</button></dialog>`);
    query('#open').focus();
    query('#open').click();
    expect(query<HTMLDialogElement>('#dialog').open).toBe(true);
    query('[data-up-close]').click();
    expect(query<HTMLDialogElement>('#dialog').returnValue).toBe('done');
    expect(document.activeElement).toBe(query('#open'));
  });

  it('does not open dialogs from aria-disabled triggers', () => {
    setup(
      '<button data-up-open="dialog" aria-disabled="true">Open</button><dialog id="dialog"></dialog>',
    );
    query('button').click();
    expect(query<HTMLDialogElement>('dialog').open).toBe(false);
  });

  it('wraps Tab at each dialog boundary while leaving interior navigation native', () => {
    setup(`<button data-up-open="dialog">Open</button><dialog id="dialog">
      <input id="first" aria-label="Name"><button id="middle">Save</button>
      <button id="last" data-up-close>Cancel</button></dialog>`);
    query('[data-up-open]').click();
    query('#last').focus();
    expect(key(query('#last'), 'Tab')).toBe(false);
    expect(document.activeElement).toBe(query('#first'));
    expect(key(query('#first'), 'Tab', { shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(query('#last'));
    query('#middle').focus();
    expect(key(query('#middle'), 'Tab')).toBe(true);
    expect(document.activeElement).toBe(query('#middle'));
  });

  it('recalculates dialog boundaries after controls become unavailable', () => {
    setup(`<button data-up-open="dialog">Open</button><dialog id="dialog">
      <input type="hidden"><button tabindex="-1">Programmatic</button>
      <button hidden>Hidden</button><div style="display:none"><button>Invisible</button></div>
      <button id="first">First</button><button id="last">Last</button>
      <button disabled>Disabled</button><button aria-disabled="true">Unavailable</button></dialog>`);
    query('[data-up-open]').click();
    query('#last').focus();
    key(query('#last'), 'Tab');
    expect(document.activeElement).toBe(query('#first'));
    query<HTMLButtonElement>('#last').disabled = true;
    expect(key(query('#first'), 'Tab')).toBe(false);
    expect(document.activeElement).toBe(query('#first'));
  });

  it('does not intercept Tab in independently opened dialogs or after disposal', () => {
    setup(`<button data-up-open="owned">Open</button><dialog id="owned"><button>Owned</button></dialog>
      <dialog open id="independent"><button>Independent</button></dialog>`);
    query('#independent button').focus();
    expect(key(query('#independent button'), 'Tab')).toBe(true);
    query('[data-up-open]').click();
    dispose?.();
    query<HTMLDialogElement>('#owned').showModal();
    query('#owned button').focus();
    expect(key(query('#owned button'), 'Tab')).toBe(true);
  });

  it('wraps dialog focus within an enhanced shadow root', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<button data-up-open="dialog">Open</button><dialog id="dialog">
      <input id="first" aria-label="Name"><button id="last">Cancel</button></dialog>`;
    dispose = enhance(shadow);
    shadow.querySelector<HTMLElement>('[data-up-open]')!.click();
    const first = shadow.querySelector<HTMLElement>('#first')!;
    const last = shadow.querySelector<HTMLElement>('#last')!;
    last.focus();
    expect(key(last, 'Tab', { composed: true })).toBe(false);
    expect(shadow.activeElement).toBe(first);
    expect(key(first, 'Tab', { shiftKey: true, composed: true })).toBe(false);
    expect(shadow.activeElement).toBe(last);
  });

  it('prevents navigation from an aria-disabled dialog link', () => {
    setup(
      '<a href="/settings" data-up-open="dialog" aria-disabled="true">Open</a><dialog id="dialog"></dialog>',
    );
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    query('a').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(query<HTMLDialogElement>('dialog').open).toBe(false);
  });

  it('prevents a dialog close button from also submitting its form', () => {
    setup(
      '<button data-up-open="dialog">Open</button><dialog id="dialog"><form><button data-up-close="cancel">Cancel</button></form></dialog>',
    );
    query('[data-up-open]').click();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    query('[data-up-close]').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(query<HTMLDialogElement>('dialog').open).toBe(false);
    expect(query<HTMLDialogElement>('dialog').returnValue).toBe('cancel');
  });

  it('leaves independently opened native dialogs open when disposed', () => {
    setup('<dialog open aria-label="Independent dialog"></dialog>');
    dispose?.();
    expect(query<HTMLDialogElement>('dialog').open).toBe(true);
  });

  it('restores focus during disposal even when the native close event is queued', () => {
    vi.useFakeTimers();
    setup(
      '<button id="open" data-up-open="dialog">Open</button><dialog id="dialog"><input aria-label="Name"></dialog>',
    );
    Object.defineProperty(query('dialog'), 'close', {
      value: function (this: HTMLDialogElement) {
        this.open = false;
        setTimeout(() => this.dispatchEvent(new Event('close')), 0);
      },
    });
    query('#open').click();
    query('input').focus();
    dispose?.();
    expect(query<HTMLDialogElement>('dialog').open).toBe(false);
    expect(document.activeElement).toBe(query('#open'));
    vi.runAllTimers();
    expect(document.activeElement).toBe(query('#open'));
  });

  it('filters commands and supports keyboard entry into results', () => {
    setup(`<dialog data-up-command aria-label="Commands"><input data-up-command-search aria-label="Search">
    <button data-up-command-item>New project</button><button data-up-command-item>Account settings</button>
    <p data-up-command-empty hidden>No results</p></dialog>`);
    key(document.body, 'k', { ctrlKey: true });
    expect(query<HTMLDialogElement>('dialog').open).toBe(true);
    const input = query<HTMLInputElement>('input');
    input.value = 'account';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(query('[data-up-command-item]').hidden).toBe(true);
    key(input, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Account settings');
    key(document.activeElement!, 'ArrowUp');
    expect(document.activeElement).toBe(input);
    input.value = 'no match';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(query('[data-up-command-empty]').hidden).toBe(false);
  });
});

const menu = `<div data-up-menu><button data-up-menu-trigger>Actions</button>
<div role="menu" aria-label="Actions"><button role="menuitem">Archive</button>
<button role="menuitem" disabled>Disabled</button><button role="menuitem">Rename</button></div></div>
<button id="outside">Outside</button>`;

describe('menus', () => {
  it('focuses items, skips disabled choices and restores trigger on Escape', () => {
    setup(menu);
    const trigger = query('[data-up-menu-trigger]');
    trigger.click();
    expect(document.activeElement?.textContent).toBe('Archive');
    key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Rename');
    key(document.activeElement!, 'Escape');
    expect(query('[role="menu"]').hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes after outside focus and supports typeahead', () => {
    setup(menu);
    query('[data-up-menu-trigger]').click();
    key(document.activeElement!, 'r');
    expect(document.activeElement?.textContent).toBe('Rename');
    query('#outside').focus();
    expect(query('[role="menu"]').hidden).toBe(true);
  });

  it('lets Tab continue from the trigger instead of a hidden menu item', () => {
    setup(menu);
    const trigger = query('[data-up-menu-trigger]');
    trigger.click();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(tab);
    expect(query('[role="menu"]').hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(tab.defaultPrevented).toBe(false);
    trigger.click();
    const backwards = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.activeElement!.dispatchEvent(backwards);
    expect(document.activeElement).toBe(trigger);
    expect(backwards.defaultPrevented).toBe(true);
  });

  it('keeps shadow-tree menus open on internal focus and supports their arrow keys', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = menu;
    dispose = enhance(shadow);
    const trigger = shadow.querySelector<HTMLElement>('[data-up-menu-trigger]')!;
    const popup = shadow.querySelector<HTMLElement>('[role="menu"]')!;
    trigger.click();
    expect(popup.hidden).toBe(false);
    expect(shadow.activeElement?.textContent).toBe('Archive');
    key(shadow.activeElement!, 'ArrowDown');
    expect(shadow.activeElement?.textContent).toBe('Rename');
    popup.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect(popup.hidden).toBe(false);
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    expect(popup.hidden).toBe(true);
  });

  it('prevents navigation from an aria-disabled menu trigger', () => {
    setup(
      menu.replace(
        '<button data-up-menu-trigger>Actions</button>',
        '<a href="/actions" data-up-menu-trigger aria-disabled="true">Actions</a>',
      ),
    );
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    query('[data-up-menu-trigger]').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(query('[role="menu"]').hidden).toBe(true);
  });

  it('emits a value on selection and updates checkbox menu state', () => {
    setup(
      menu.replace(
        'role="menuitem">Archive',
        'role="menuitemcheckbox" aria-checked="false" data-value="archive">Archive',
      ),
    );
    const select = vi.fn();
    query('[data-up-menu]').addEventListener('up:menuselect', select);
    query('[data-up-menu-trigger]').click();
    query('[role="menuitemcheckbox"]').click();
    expect(query('[role="menuitemcheckbox"]').getAttribute('aria-checked')).toBe('true');
    expect(select.mock.calls[0]?.[0].detail.value).toBe('archive');
  });
});

const combobox = `<div data-up-combobox><label for="city">City</label><input id="city" role="combobox">
<input type="hidden" data-up-combobox-value><div role="listbox" aria-label="Cities">
<div role="option" data-value="ldn">London</div><div role="option" data-value="lis">Lisbon</div>
<div role="option" data-value="par" aria-disabled="true">Paris</div></div><p data-up-combobox-empty hidden>No cities</p></div>`;

describe('combobox', () => {
  it('filters, navigates and commits the machine-readable value', () => {
    setup(combobox);
    const input = query<HTMLInputElement>('#city');
    input.value = 'lis';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    key(input, 'ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe(query('[data-value="lis"]').id);
    key(input, 'Enter');
    expect(input.value).toBe('Lisbon');
    expect(query<HTMLInputElement>('[data-up-combobox-value]').value).toBe('lis');
    expect(query('[role="listbox"]').hidden).toBe(true);
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(query('[data-value="lis"]').getAttribute('aria-selected')).toBe('true');
  });

  it('handles empty results and Escape without changing typed text', () => {
    setup(combobox);
    const input = query<HTMLInputElement>('#city');
    input.value = 'unknown';
    input.dispatchEvent(new Event('input'));
    key(input, 'ArrowDown');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(query('[data-up-combobox-empty]').hidden).toBe(false);
    key(input, 'Escape');
    expect(query('[role="listbox"]').hidden).toBe(true);
    expect(input.value).toBe('unknown');
  });

  it('does not select disabled options', () => {
    setup(combobox);
    query('[data-value="par"]').click();
    expect(query<HTMLInputElement>('#city').value).toBe('');
  });

  it.each(['disabled', 'readOnly'] as const)(
    'does not commit options when the input becomes %s',
    (state) => {
      setup(combobox);
      const input = query<HTMLInputElement>('#city');
      input.click();
      input[state] = true;
      query('[data-value="lis"]').click();
      expect(input.value).toBe('');
      expect(query<HTMLInputElement>('[data-up-combobox-value]').value).toBe('');
    },
  );

  it('does not intercept Enter while an input method is composing text', () => {
    setup(combobox);
    const input = query<HTMLInputElement>('#city');
    input.value = 'lis';
    input.dispatchEvent(new Event('input'));
    key(input, 'ArrowDown');
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      isComposing: true,
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
    expect(input.value).toBe('lis');
    expect(query<HTMLInputElement>('[data-up-combobox-value]').value).toBe('');
  });

  it('refreshes disabled options when reopening the list', () => {
    setup(combobox);
    const input = query<HTMLInputElement>('#city');
    query('[data-value="ldn"]').setAttribute('aria-disabled', 'true');
    key(input, 'ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe(query('[data-value="lis"]').id);
  });
});

describe('advanced controls', () => {
  it('changes carousel slides with explicit non-looping bounds', () => {
    setup(`<section data-up-carousel data-up-loop="false" aria-label="Stories">
    <article data-up-slide>A</article><article data-up-slide>B</article>
    <button data-up-prev>Previous</button><button data-up-next>Next</button>
    <span data-up-carousel-status></span></section>`);
    expect(query<HTMLButtonElement>('[data-up-prev]').disabled).toBe(true);
    query('[data-up-next]').click();
    expect(query('[data-up-slide]').hidden).toBe(true);
    expect(query('[data-up-carousel-status]').textContent).toBe('2 / 2');
    expect(query<HTMLButtonElement>('[data-up-next]').disabled).toBe(true);
  });

  it('resizes with keyboard while enforcing bounds', () => {
    setup(`<div data-up-resizable data-up-min="30" data-up-max="70"><div data-up-panel>Left</div>
    <div data-up-resize-handle aria-label="Resize panels"></div><div>Right</div></div>`);
    const handle = query('[data-up-resize-handle]');
    key(handle, 'End');
    key(handle, 'ArrowRight');
    expect(handle.getAttribute('aria-valuenow')).toBe('70');
    expect(query('[data-up-resizable]').style.getPropertyValue('--up-panel-size')).toBe('70%');
    key(handle, 'Home');
    expect(handle.getAttribute('aria-valuenow')).toBe('30');
    key(handle, 'ArrowRight', { shiftKey: true });
    expect(handle.getAttribute('aria-valuenow')).toBe('40');
  });

  it('fills an OTP from autofill and emits completion, then backspaces', () => {
    setup(`<div data-up-otp><input aria-label="Digit 1"><input aria-label="Digit 2"><input aria-label="Digit 3">
    <input type="hidden" name="code"></div>`);
    const change = vi.fn();
    query('[data-up-otp]').addEventListener('up:otpchange', change);
    const inputs = Array.from(
      document.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'),
    );
    inputs[0]!.value = '1x23';
    inputs[0]!.dispatchEvent(new Event('input'));
    expect(inputs.map((input) => input.value)).toEqual(['1', '2', '3']);
    expect(query<HTMLInputElement>('input[type="hidden"]').value).toBe('123');
    expect(change.mock.calls.at(-1)?.[0].detail.complete).toBe(true);
    inputs[2]!.value = '';
    key(inputs[2]!, 'Backspace');
    expect(document.activeElement).toBe(inputs[1]);
    expect(inputs[1]!.value).toBe('');
  });

  it.each(['input', 'paste'])('ignores OTP %s from a readonly field', (type) => {
    setup(`<div data-up-otp><input id="first" value="1"><input value="2"><input value="3">
    <input type="hidden" name="code" value="123"></div>`);
    const input = query<HTMLInputElement>('#first');
    input.readOnly = true;
    input.focus();
    const change = vi.fn();
    query('[data-up-otp]').addEventListener('up:otpchange', change);
    const event = new Event(type, { bubbles: true, cancelable: true });
    if (type === 'paste')
      Object.defineProperty(event, 'clipboardData', { value: { getData: () => '987' } });
    input.dispatchEvent(event);
    expect(Array.from(document.querySelectorAll('input'), (field) => field.value)).toEqual([
      '1',
      '2',
      '3',
      '123',
    ]);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(input);
    expect(change).not.toHaveBeenCalled();
  });

  it.each(['input', 'paste'])('preserves readonly OTP destinations during %s', (type) => {
    setup(`<div data-up-otp><input id="first"><input readonly value="9"><input>
    <input type="hidden" name="code"></div>`);
    const input = query<HTMLInputElement>('#first');
    const event = new Event(type, { bubbles: true, cancelable: true });
    if (type === 'paste')
      Object.defineProperty(event, 'clipboardData', { value: { getData: () => '123' } });
    else input.value = '123';
    input.dispatchEvent(event);
    expect(Array.from(document.querySelectorAll('input'), (field) => field.value)).toEqual([
      '1',
      '9',
      '3',
      '193',
    ]);
  });

  it.each(['source', 'previous'])('does not backspace across a readonly OTP %s field', (field) => {
    setup(`<div data-up-otp><input id="previous" value="9"><input id="source">
    <input type="hidden" name="code" value="9"></div>`);
    query<HTMLInputElement>('#' + field).readOnly = true;
    const source = query<HTMLInputElement>('#source');
    const previous = query<HTMLInputElement>('#previous');
    const change = vi.fn();
    query('[data-up-otp]').addEventListener('up:otpchange', change);
    source.focus();
    key(source, 'Backspace');
    expect(previous.value).toBe('9');
    expect(query<HTMLInputElement>('input[type="hidden"]').value).toBe('9');
    expect(document.activeElement).toBe(source);
    expect(change).not.toHaveBeenCalled();
    key(source, 'ArrowLeft');
    expect(document.activeElement).toBe(previous);
    key(previous, 'ArrowRight');
    expect(document.activeElement).toBe(source);
  });

  it('shows descriptive tooltip on focus and dismisses it with Escape', () => {
    setup(`<button data-up-tooltip="tip" aria-describedby="existing">Help</button>
    <span id="existing">Existing description</span><span id="tip" role="tooltip">Extra information</span>`);
    query('button').focus();
    expect(query('#tip').hidden).toBe(false);
    expect(query('button').getAttribute('aria-describedby')).toBe('existing tip');
    key(query('button'), 'Escape');
    expect(query('#tip').hidden).toBe(true);
    dispose?.();
    expect(query('button').getAttribute('aria-describedby')).toBe('existing');
  });
});

describe('toast', () => {
  it('renders text safely and can be manually dismissed', () => {
    const dismiss = toast('<img src=x onerror=alert(1)>', { duration: 0, tone: 'success' });
    expect(query('.up-toast').textContent).toContain('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img')).toBeNull();
    query('.up-toast-close').click();
    expect(document.querySelector('.up-toast')).toBeNull();
    expect(() => dismiss()).not.toThrow();
  });

  it('pauses expiration while hovered and resumes the remaining duration', () => {
    vi.useFakeTimers();
    toast('Saved', { duration: 1000 });
    vi.advanceTimersByTime(400);
    query('.up-toast').dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(1000);
    expect(document.querySelector('.up-toast')).not.toBeNull();
    query('.up-toast').dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(599);
    expect(document.querySelector('.up-toast')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.querySelector('.up-toast')).toBeNull();
  });

  it('keeps focused notifications available until focus leaves', () => {
    vi.useFakeTimers();
    toast('Review this update', { duration: 1000 });
    query('.up-toast-close').focus();
    vi.advanceTimersByTime(3000);
    expect(document.querySelector('.up-toast')).not.toBeNull();
    query('.up-toast-close').blur();
    vi.advanceTimersByTime(1000);
    expect(document.querySelector('.up-toast')).toBeNull();
  });
});
