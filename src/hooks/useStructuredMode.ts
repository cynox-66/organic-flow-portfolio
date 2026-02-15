// ============================================================
//  STRUCTURED MODE STORE
//
//  Lightweight pub/sub to communicate About section's
//  structured mode state to the navigation rail.
//
//  Architecture: vanilla store, no React re-renders.
//  Components subscribe imperatively via refs.
// ============================================================

type Listener = (active: boolean) => void;

let _active = false;
const _listeners = new Set<Listener>();

export const structuredModeStore = {
  get: () => _active,
  set: (value: boolean) => {
    if (_active === value) return;
    _active = value;
    _listeners.forEach((fn) => fn(value));
  },
  subscribe: (fn: Listener) => {
    _listeners.add(fn);
    return () => { _listeners.delete(fn); };
  },
};
