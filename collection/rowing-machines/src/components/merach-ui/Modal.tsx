import { useLayoutEffect, useRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

// Shared native dialog behavior for Dialog and Drawer.
type ModalEntry = { dialog: HTMLDialogElement; opener: HTMLElement | null };
type ModalStack = { entries: ModalEntry[]; restoreScroll: () => void };
const stacks = new WeakMap<Document, ModalStack>();
const TABBABLE = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]';

function tabStops(dialog: HTMLDialogElement) {
  const stops = [...dialog.querySelectorAll<HTMLElement>(TABBABLE)].filter((element) =>
    element.tabIndex >= 0 && element.closest('dialog') === dialog && !element.matches(':disabled') &&
    !element.closest('[inert]') && element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible',
  );
  return stops.filter((element) => {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) return true;
    const group = stops.filter((candidate) => candidate instanceof HTMLInputElement && candidate.type === 'radio' &&
      candidate.name === element.name && candidate.form === element.form);
    return element === (group.find((candidate) => candidate instanceof HTMLInputElement && candidate.checked) ?? group[0]);
  }).sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

function openModal(dialog: HTMLDialogElement) {
  const doc = dialog.ownerDocument;
  const active = doc.activeElement;
  const entry: ModalEntry = { dialog, opener: active instanceof HTMLElement ? active : null };
  dialog.showModal();

  let stack = stacks.get(doc);
  if (!stack) {
    const style = doc.body.style;
    const overflow = ['overflow-x', 'overflow-y'].map((property) => ({
      property,
      value: style.getPropertyValue(property),
      priority: style.getPropertyPriority(property),
    }));
    for (const { property } of overflow) style.setProperty(property, 'hidden', 'important');
    stack = {
      entries: [],
      restoreScroll: () => {
        for (const { property, value, priority } of overflow) {
          style.setProperty(property, value, priority);
        }
      },
    };
    stacks.set(doc, stack);
  }

  const { entries, restoreScroll } = stack;
  entries.push(entry);

  return () => {
    const wasTop = entries.at(-1) === entry;
    for (const other of entries) {
      if (dialog.contains(other.opener)) other.opener = entry.opener;
    }
    entries.splice(entries.indexOf(entry), 1);
    dialog.close();
    if (wasTop && entry.opener?.isConnected && !entry.opener.closest('dialog:not([open]), [inert]')) {
      entry.opener.focus({ preventScroll: true });
    }
    if (entries.length === 0) {
      restoreScroll();
      stacks.delete(doc);
    }
  };
}

type ModalProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open' | 'onClose'> & {
  open: boolean;
  onDismiss: () => void;
};

export function Modal({ open, ...props }: ModalProps) {
  return open ? <OpenModal {...props} /> : null;
}

Modal.displayName = 'Merach.Modal';

function OpenModal({ onDismiss, children, ...props }: Omit<ModalProps, 'open'>) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPointer = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.parentElement?.closest('dialog:not([open])')) return openModal(dialog);

    // A nested modal can mount in the same commit as its parent.
    let cleanup: (() => void) | undefined;
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) cleanup = openModal(dialog);
    });
    return () => {
      mounted = false;
      cleanup?.();
    };
  }, []);

  return (
    <dialog
      {...props}
      ref={ref}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }}
      onKeyDown={(event) => {
        const dialog = event.currentTarget;
        if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target instanceof Element && event.target.closest('dialog') !== dialog) return;
        const stops = tabStops(dialog);
        const active = dialog.ownerDocument.activeElement;
        if (!stops.length) {
          event.preventDefault();
          dialog.focus();
        } else if (active === dialog || active === (event.shiftKey ? stops[0] : stops.at(-1))) {
          event.preventDefault();
          (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
        }
      }}
      onPointerDown={(event) => {
        backdropPointer.current = event.button === 0 && event.target === event.currentTarget;
      }}
      onClick={(event) => {
        const fromBackdrop = backdropPointer.current;
        backdropPointer.current = false;
        if (fromBackdrop && event.target === event.currentTarget) onDismiss();
      }}
      onSubmit={(event) => {
        const form = event.target;
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        if (!(form instanceof HTMLFormElement) || form.closest('dialog') !== event.currentTarget) return;
        const method = submitter?.getAttribute('formmethod') ?? form.method;
        if (method.toLowerCase() === 'dialog') {
          event.preventDefault();
          onDismiss();
        }
      }}
    >
      {children}
    </dialog>
  );
}
