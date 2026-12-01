import { mountCarousels, mountOTP, mountResizable, mountTooltips } from './advanced.js';
import { mountDialogs } from './dialogs.js';
import { mountComboboxes, mountMenus } from './menus.js';
import { mountTabs } from './tabs.js';
import type { Dispose, EnhancementRoot } from './shared.js';

export { toast } from './toast.js';
export type { ToastOptions } from './toast.js';
export type { Dispose, EnhancementRoot } from './shared.js';

const mounted = new WeakMap<EnhancementRoot, Dispose>();

/**
 * Opt in to behavior within a document or subtree. Repeated calls with the same root
 * return the same disposer. Dispose before replacing markup or removing the root.
 * Use non-overlapping roots to avoid attaching two controllers to one component.
 * Native details, select, popover and form controls need no enhancement.
 */
export function enhance(root?: EnhancementRoot): Dispose {
  const target = root ?? globalThis.document;
  if (!target) return () => {};
  const previous = mounted.get(target);
  if (previous) return previous;
  const cleanups: Dispose[] = [];
  let active = true;
  const dispose = () => {
    if (!active) return;
    active = false;
    for (const cleanup of cleanups.reverse()) cleanup();
    mounted.delete(target);
  };
  mounted.set(target, dispose);
  try {
    mountTabs(target, cleanups);
    mountDialogs(target, cleanups);
    mountMenus(target, cleanups);
    mountComboboxes(target, cleanups);
    mountCarousels(target, cleanups);
    mountResizable(target, cleanups);
    mountOTP(target, cleanups);
    mountTooltips(target, cleanups);
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
