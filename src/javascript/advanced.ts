import {
  all,
  byId,
  disabled,
  emit,
  ensureId,
  listen,
  owner,
  type Dispose,
  type EnhancementRoot,
} from './shared.js';

/** A manual carousel: no autoplay and no motion-dependent controls. */
export function mountCarousels(root: EnhancementRoot, cleanups: Dispose[]): void {
  for (const carousel of all<HTMLElement>(root, '[data-up-carousel]')) {
    const slides = Array.from(carousel.querySelectorAll<HTMLElement>('[data-up-slide]'));
    if (!slides.length) continue;
    const previous = carousel.querySelector<HTMLButtonElement>('[data-up-prev]');
    const next = carousel.querySelector<HTMLButtonElement>('[data-up-next]');
    const status = carousel.querySelector<HTMLElement>('[data-up-carousel-status]');
    const indicators = Array.from(carousel.querySelectorAll<HTMLElement>('[data-up-slide-to]'));
    const loop = carousel.dataset.upLoop !== 'false';
    let current = Math.max(
      0,
      slides.findIndex((slide) => slide.dataset.upSelected === 'true'),
    );
    carousel.setAttribute('aria-roledescription', 'carousel');
    if (status) {
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
    }
    function render(): void {
      slides.forEach((slide, index) => {
        slide.hidden = index !== current;
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        if (!slide.hasAttribute('aria-label'))
          slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`);
      });
      indicators.forEach((indicator) =>
        indicator.setAttribute(
          'aria-current',
          String(Number(indicator.dataset.upSlideTo) === current),
        ),
      );
      if (previous) previous.disabled = slides.length < 2 || (!loop && current === 0);
      if (next) next.disabled = slides.length < 2 || (!loop && current === slides.length - 1);
      if (status) status.textContent = `${current + 1} / ${slides.length}`;
      emit(carousel, 'up:slidechange', { index: current });
    }
    function go(index: number): void {
      current = loop
        ? (index + slides.length) % slides.length
        : Math.min(slides.length - 1, Math.max(0, index));
      render();
    }
    if (previous)
      listen(
        previous,
        'click',
        () => {
          if (!disabled(previous)) go(current - 1);
        },
        cleanups,
      );
    if (next)
      listen(
        next,
        'click',
        () => {
          if (!disabled(next)) go(current + 1);
        },
        cleanups,
      );
    indicators.forEach((indicator) =>
      listen(
        indicator,
        'click',
        () => {
          const index = Number(indicator.dataset.upSlideTo);
          if (
            !disabled(indicator) &&
            Number.isInteger(index) &&
            index >= 0 &&
            index < slides.length
          )
            go(index);
        },
        cleanups,
      ),
    );
    render();
    cleanups.push(() => {
      slides.forEach((slide) => {
        slide.hidden = false;
      });
    });
  }
}

/** Two-panel separator with pointer and keyboard resizing, stored as a CSS percentage. */
export function mountResizable(root: EnhancementRoot, cleanups: Dispose[]): void {
  const document = owner(root);
  for (const container of all<HTMLElement>(root, '[data-up-resizable]')) {
    const handle = container.querySelector<HTMLElement>('[data-up-resize-handle]');
    if (!handle) continue;
    const minValue = Number(container.dataset.upMin ?? 20);
    const maxValue = Number(container.dataset.upMax ?? 80);
    const min = Number.isFinite(minValue) ? Math.max(0, Math.min(100, minValue)) : 20;
    const max = Number.isFinite(maxValue) ? Math.max(min, Math.min(100, maxValue)) : 80;
    let value = Number.parseFloat(container.style.getPropertyValue('--up-panel-size')) || 50;
    let dragging = false;
    const rtl = () => document.defaultView?.getComputedStyle(container).direction === 'rtl';
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-valuemin', String(min));
    handle.setAttribute('aria-valuemax', String(max));
    handle.tabIndex = 0;
    const panel =
      container.querySelector<HTMLElement>('[data-up-panel]') || container.firstElementChild;
    if (panel && panel !== handle) handle.setAttribute('aria-controls', ensureId(panel, 'panel'));
    function update(next: number): void {
      value = Math.min(max, Math.max(min, next));
      container.style.setProperty('--up-panel-size', `${value}%`);
      handle!.setAttribute('aria-valuenow', String(Math.round(value)));
      handle!.setAttribute('aria-valuetext', `${Math.round(value)} percent`);
      emit(container, 'up:resize', { value });
    }
    listen(
      handle,
      'keydown',
      (event) => {
        const keyboard = event as KeyboardEvent;
        const step = keyboard.shiftKey ? 10 : 1;
        let next: number | undefined;
        if (keyboard.key === 'ArrowLeft') next = value + (rtl() ? step : -step);
        if (keyboard.key === 'ArrowRight') next = value + (rtl() ? -step : step);
        if (keyboard.key === 'Home') next = min;
        if (keyboard.key === 'End') next = max;
        if (next !== undefined) {
          event.preventDefault();
          update(next);
        }
      },
      cleanups,
    );
    listen(
      handle,
      'pointerdown',
      (event) => {
        const pointer = event as PointerEvent;
        if (pointer.button !== 0 || disabled(handle)) return;
        dragging = true;
        handle.focus();
        handle.setPointerCapture?.(pointer.pointerId);
        event.preventDefault();
      },
      cleanups,
    );
    listen(
      document,
      'pointermove',
      (event) => {
        if (!dragging) return;
        const box = container.getBoundingClientRect();
        if (!box.width) return;
        const ratio = ((event as PointerEvent).clientX - box.left) / box.width;
        update((rtl() ? 1 - ratio : ratio) * 100);
      },
      cleanups,
    );
    listen(
      document,
      'pointerup',
      () => {
        dragging = false;
      },
      cleanups,
    );
    listen(
      document,
      'pointercancel',
      () => {
        dragging = false;
      },
      cleanups,
    );
    update(value);
    cleanups.push(() => {
      dragging = false;
    });
  }
}

/** Numeric OTP group with paste, auto-advance and single-field autofill support. */
export function mountOTP(root: EnhancementRoot, cleanups: Dispose[]): void {
  for (const group of all<HTMLElement>(root, '[data-up-otp]')) {
    const inputs = Array.from(
      group.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'),
    );
    const valueInput = group.querySelector<HTMLInputElement>('input[type="hidden"]');
    const alphanumeric = group.dataset.upOtpMode === 'alphanumeric';
    const normalize = (value: string) =>
      value.replace(alphanumeric ? /[^a-z0-9]/gi : /\D/g, '').toUpperCase();
    const unavailable = (input: HTMLInputElement) => disabled(input) || input.readOnly;
    function announce(): void {
      const value = inputs.map((input) => input.value).join('');
      if (valueInput) valueInput.value = value;
      emit(group, 'up:otpchange', {
        value,
        complete: inputs.every((input) => input.value.length === 1),
      });
    }
    function fill(index: number, text: string): void {
      const chars = [...normalize(text)].slice(0, inputs.length - index);
      chars.forEach((char, offset) => {
        const input = inputs[index + offset];
        if (input && !unavailable(input)) input.value = char;
      });
      const next = inputs[Math.min(inputs.length - 1, index + chars.length)];
      if (chars.length) {
        next?.focus();
        next?.select();
      }
      announce();
    }
    inputs.forEach((input, index) => {
      listen(
        input,
        'input',
        () => {
          if (unavailable(input)) return;
          const text = normalize(input.value);
          input.value = text.slice(0, 1);
          if (text) fill(index, text);
          else announce();
        },
        cleanups,
      );
      listen(
        input,
        'paste',
        (event) => {
          if (unavailable(input)) return;
          const text = (event as ClipboardEvent).clipboardData?.getData('text');
          if (text) {
            event.preventDefault();
            fill(index, text);
          }
        },
        cleanups,
      );
      listen(
        input,
        'keydown',
        (event) => {
          const key = (event as KeyboardEvent).key;
          if (key === 'Backspace' && !unavailable(input) && !input.value && index > 0) {
            const previous = inputs[index - 1];
            if (previous && !unavailable(previous)) {
              event.preventDefault();
              previous.value = '';
              previous.focus();
              announce();
            }
          }
          const rtl = input.ownerDocument.defaultView?.getComputedStyle(group).direction === 'rtl';
          const previousKey = rtl ? 'ArrowRight' : 'ArrowLeft';
          const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
          if (key === previousKey || key === nextKey) {
            const target = inputs[index + (key === previousKey ? -1 : 1)];
            if (target && !disabled(target)) {
              event.preventDefault();
              target.focus();
              target.select();
            }
          }
        },
        cleanups,
      );
    });
  }
}

/** Descriptive tooltips remain open while their trigger or content is hovered. */
export function mountTooltips(root: EnhancementRoot, cleanups: Dispose[]): void {
  const document = owner(root);
  for (const trigger of all<HTMLElement>(root, '[data-up-tooltip]')) {
    const tooltip = byId(trigger, trigger.dataset.upTooltip || '');
    if (!tooltip) continue;
    const original = trigger.getAttribute('aria-describedby');
    const descriptions = new Set((original || '').split(/\s+/).filter(Boolean));
    descriptions.add(tooltip.id);
    trigger.setAttribute('aria-describedby', [...descriptions].join(' '));
    tooltip.setAttribute('role', 'tooltip');
    tooltip.hidden = true;
    const show = () => {
      tooltip.hidden = false;
    };
    const hide = () => {
      tooltip.hidden = true;
    };
    const leave = (event: Event) => {
      const related = (event as MouseEvent).relatedTarget as Node | null;
      if (
        !tooltip.contains(related) &&
        !trigger.contains(related) &&
        document.activeElement !== trigger
      )
        hide();
    };
    listen(trigger, 'mouseenter', show, cleanups);
    listen(trigger, 'mouseleave', leave, cleanups);
    listen(tooltip, 'mouseenter', show, cleanups);
    listen(tooltip, 'mouseleave', leave, cleanups);
    listen(trigger, 'focus', show, cleanups);
    listen(trigger, 'blur', hide, cleanups);
    listen(
      document,
      'keydown',
      (event) => {
        if ((event as KeyboardEvent).key === 'Escape') hide();
      },
      cleanups,
    );
    cleanups.push(() => {
      hide();
      if (original === null) trigger.removeAttribute('aria-describedby');
      else trigger.setAttribute('aria-describedby', original);
    });
  }
}
