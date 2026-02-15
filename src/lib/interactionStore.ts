// ============================================================
//  INTERACTION STORE — Global site telemetry singleton
//
//  Tracks real-time interaction state:
//    - scrollDepth     — percentage of page scrolled (0–100)
//    - projectsExpanded — count of unique projects inspected
//    - commandOpenCount — how many times ⌘K has been invoked
//    - timeOnSite       — seconds since first load
//    - darkMode         — current theme state
//
//  Provides subscribe() for React components to re-render
//  on state change without context/provider overhead.
//
//  Singleton — imported and mutated from anywhere.
// ============================================================

export interface InteractionState {
  scrollDepth: number;
  projectsExpanded: number;
  commandOpenCount: number;
  timeOnSite: number;
  darkMode: boolean;
}

type Listener = () => void;

const listeners = new Set<Listener>();
const expandedProjects = new Set<number>();
let startTime = Date.now();
let timerInterval: ReturnType<typeof setInterval> | null = null;

const state: InteractionState = {
  scrollDepth: 0,
  projectsExpanded: 0,
  commandOpenCount: 0,
  timeOnSite: 0,
  darkMode: false,
};

const notify = () => {
  listeners.forEach((fn) => fn());
};

// ---- Scroll depth tracker ----
const updateScrollDepth = () => {
  const scrollY = window.scrollY || window.pageYOffset;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (docHeight <= 0) {
    state.scrollDepth = 0;
  } else {
    state.scrollDepth = Math.min(100, Math.round((scrollY / docHeight) * 100));
  }
  notify();
};

// ---- Dark mode observer ----
const updateDarkMode = () => {
  state.darkMode = document.documentElement.getAttribute("data-theme") === "dark";
  notify();
};

// ---- Timer ----
const startTimer = () => {
  if (timerInterval) return;
  startTime = Date.now();
  timerInterval = setInterval(() => {
    state.timeOnSite = Math.floor((Date.now() - startTime) / 1000);
    // Don't notify every second — only notify on demand via getSnapshot
  }, 1000);
};

// ---- Init (called once on import, safe for SSR guard) ----
let initialized = false;

const init = () => {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  // Scroll
  window.addEventListener("scroll", updateScrollDepth, { passive: true });
  updateScrollDepth();

  // Dark mode — observe data-theme attribute changes on <html>
  updateDarkMode();
  const observer = new MutationObserver(() => updateDarkMode());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  // Timer
  startTimer();
};

// ============================================================
//  PUBLIC API
// ============================================================

export const interactionStore = {
  /** Get current snapshot (always fresh timeOnSite) */
  getSnapshot(): InteractionState {
    state.timeOnSite = Math.floor((Date.now() - startTime) / 1000);
    return { ...state };
  },

  /** Subscribe to state changes. Returns unsubscribe function. */
  subscribe(listener: Listener): () => void {
    init(); // lazy init on first subscriber
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /** Increment command open count */
  incrementCommandOpen() {
    state.commandOpenCount++;
    notify();
  },

  /** Record a project expansion */
  recordProjectExpand(index: number) {
    expandedProjects.add(index);
    state.projectsExpanded = expandedProjects.size;
    notify();
  },

  /** Compute stability index from interaction patterns */
  getStabilityIndex(): string {
    const { scrollDepth, projectsExpanded, commandOpenCount } = state;
    const score =
      (scrollDepth > 50 ? 1 : 0) +
      (projectsExpanded >= 2 ? 1 : 0) +
      (commandOpenCount >= 3 ? 1 : 0);

    if (score >= 3) return "OPTIMAL";
    if (score >= 2) return "HIGH";
    if (score >= 1) return "NOMINAL";
    return "INITIALIZING";
  },

  /** Format timeOnSite as mm:ss */
  formatTime(): string {
    const s = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  },
};
