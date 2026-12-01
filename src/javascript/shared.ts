/** A DOM subtree to enhance. Importing the package is safe in server rendering. */
export type EnhancementRoot = Document | HTMLElement | ShadowRoot;
export type Dispose = () => void;

export function all<T extends Element>(root: ParentNode, selector: string): T[] {
  const found = Array.from(root.querySelectorAll<T>(selector));
  if ('matches' in root && typeof root.matches === 'function' && root.matches(selector)) {
    found.unshift(root as unknown as T);
  }
  return found;
}

export function owner(root: EnhancementRoot): Document {
  return root.nodeType === 9 ? (root as Document) : root.ownerDocument!;
}

/** Document.activeElement is the host when focus is inside a shadow tree. */
export function activeElement(node: Node): Element | null {
  const tree = node.getRootNode();
  return 'activeElement' in tree
    ? (tree as Document | ShadowRoot).activeElement
    : (node.ownerDocument?.activeElement ?? null);
}

/** Composed events are retargeted to their host outside a shadow tree. */
export function containsEvent(element: Element, event: Event): boolean {
  return event.composedPath().includes(element) || element.contains(event.target as Node | null);
}

export function disabled(element: Element): boolean {
  return element.matches(':disabled, [aria-disabled="true"], [aria-busy="true"]');
}

export function listen(
  target: EventTarget,
  type: string,
  callback: (event: Event) => void,
  cleanups: Dispose[],
): void {
  target.addEventListener(type, callback);
  cleanups.push(() => target.removeEventListener(type, callback));
}

export function emit(element: Element, type: string, detail?: unknown): void {
  const EventClass = element.ownerDocument.defaultView?.CustomEvent;
  if (EventClass) element.dispatchEvent(new EventClass(type, { bubbles: true, detail }));
}

/** Resolve IDs in the component's tree, including a ShadowRoot. */
export function byId(node: Node, id: string): HTMLElement | null {
  const tree = node.getRootNode();
  if ('getElementById' in tree && typeof tree.getElementById === 'function') {
    return tree.getElementById(id) as HTMLElement | null;
  }
  return node.ownerDocument?.getElementById(id) ?? null;
}

let sequence = 0;
export function ensureId(element: Element, prefix: string): string {
  if (!element.id) {
    do {
      sequence += 1;
      element.id = `up-${prefix}-${sequence}`;
    } while (element.ownerDocument.querySelectorAll(`[id="${element.id}"]`).length > 1);
  }
  return element.id;
}

export function focusable(root: Element): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !disabled(element) && !element.closest('[hidden], [inert]'));
}
