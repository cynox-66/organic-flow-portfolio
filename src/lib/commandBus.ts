
// ============================================================
//  COMMAND BUS — Lightweight cross-component event system
//
//  Used by CommandPalette to trigger state changes in
//  section components (ProjectsSection, EducationSection)
//  without lifting state or prop drilling.
//
//  Pattern: CustomEvent dispatch on window.
//  Consumers subscribe via useEffect + addEventListener.
// ============================================================

export const commandBus = {
  /** Dispatch a command event */
  emit(type: string, detail?: unknown) {
    window.dispatchEvent(new CustomEvent(`cmd:${type}`, { detail }));
  },

  /** Subscribe to a command event. Returns cleanup function. */
  on(type: string, handler: (detail: unknown) => void): () => void {
    const listener = (e: Event) => {
      handler((e as CustomEvent).detail);
    };
    window.addEventListener(`cmd:${type}`, listener);
    return () => window.removeEventListener(`cmd:${type}`, listener);
  },
};
