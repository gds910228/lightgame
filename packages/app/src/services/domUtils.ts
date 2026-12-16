/**
 * DOM helpers used by global keyboard shortcuts. Kept dependency-free and
 * testable in a node environment.
 */

interface EditableLike {
  tagName?: string;
  isContentEditable?: boolean;
  getAttribute?: (name: string) => string | null;
}

/**
 * Returns true when a keyboard event starts inside a control that should own
 * the keystroke (text input, textarea, select, contenteditable, ARIA textbox).
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const element = target as EditableLike;
  const tag = element.tagName?.toLowerCase();

  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (element.isContentEditable === true) return true;

  const role = element.getAttribute?.('role');
  return role === 'textbox' || role === 'searchbox' || role === 'combobox';
}

/**
 * Matches the global search hotkey ("/" without modifiers). Returns false for
 * modified keystrokes and when the user is already typing.
 */
export function isSearchHotkey(event: {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  target?: EventTarget | null;
}): boolean {
  if (event.key !== '/') return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  return !isEditableTarget(event.target ?? null);
}
