import { all, byId, disabled, emit, listen, type Dispose, type EnhancementRoot } from './shared.js';

/** Enhance ARIA tabs. Arrow keys wrap; Home/End jump; manual activation is opt-in. */
export function mountTabs(root: EnhancementRoot, cleanups: Dispose[]): void {
  for (const group of all<HTMLElement>(root, '[data-up-tabs]')) {
    const tabs = Array.from(group.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
      (tab) => tab.closest('[data-up-tabs]') === group,
    );
    const enabled = () => tabs.filter((tab) => !disabled(tab));
    function select(tab: HTMLElement, focus = false): void {
      if (disabled(tab)) return;
      for (const item of tabs) {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = byId(item, item.getAttribute('aria-controls') || '');
        if (panel) panel.hidden = !selected;
      }
      if (focus) tab.focus();
      emit(group, 'up:tabchange', { tab, id: tab.getAttribute('aria-controls') });
    }
    const initial =
      enabled().find((tab) => tab.getAttribute('aria-selected') === 'true') || enabled()[0];
    if (initial) select(initial);
    for (const tab of tabs) {
      listen(tab, 'click', () => select(tab), cleanups);
      listen(
        tab,
        'keydown',
        (event) => {
          const key = (event as KeyboardEvent).key;
          const list = enabled();
          const index = list.indexOf(tab);
          const tablist = tab.closest('[role="tablist"]');
          const vertical = tablist?.getAttribute('aria-orientation') === 'vertical';
          const rtl = tab.ownerDocument.defaultView?.getComputedStyle(group).direction === 'rtl';
          const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
          const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
          let target: HTMLElement | undefined;
          if (key === previous) target = list[(index - 1 + list.length) % list.length];
          if (key === next) target = list[(index + 1) % list.length];
          if (key === 'Home') target = list[0];
          if (key === 'End') target = list.at(-1);
          if (target) {
            event.preventDefault();
            if (group.dataset.upActivation === 'manual') {
              tabs.forEach((item) => {
                item.tabIndex = item === target ? 0 : -1;
              });
              target.focus();
            } else select(target, true);
          }
          if (key === 'Enter' || key === ' ') {
            event.preventDefault();
            select(tab);
          }
        },
        cleanups,
      );
    }
    cleanups.push(() => {
      // Progressive fallback exposes all content after removing JavaScript behavior.
      tabs.forEach((tab) => {
        tab.tabIndex = 0;
        const panel = byId(tab, tab.getAttribute('aria-controls') || '');
        if (panel) panel.hidden = false;
      });
    });
  }
}
