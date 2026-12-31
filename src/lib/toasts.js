/** Small confirmations. */
let toasts = [];
let nextId = 1;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

export function notify(toast) {
  const id = nextId++;
  toasts = [...toasts.slice(-2), { id, ...toast }];
  emit();
  window.setTimeout(() => dismiss(id), 3000);
}

function dismiss(id) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export const toastStore = {
  get: () => toasts,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
