// ============================================================
//  CENTRALIZED MOTION INTENSITY STORE
//
//  motionIntensity: 0.6 → 1.4
//  Default: 1.0 (Standard)
//
//  Calibrated multiplier table (from tokens.ts):
//
//  Multiplier          | 0.6    | 1.0    | 1.4
//  --------------------|--------|--------|--------
//  parallax            | 0.50   | 1.00   | 1.50
//  blobAmplitude       | 0.65   | 1.00   | 1.35
//  nodeElastic         | 0.55   | 1.00   | 1.45
//  tiltIntensity       | 0.40   | 0.70   | 1.00
//  depthScale          | 0.80   | 1.00   | 1.20
//  entranceMagnitude   | 0.60   | 1.00   | 1.40
//
//  Architecture:
//    - Vanilla store (no React state, no re-renders)
//    - Subscribers pattern for imperative animation reads
//    - GSAP animations read from getter, never from React state
// ============================================================

import { MOTION_FORMULAS } from "@/lib/tokens";

type MotionSubscriber = (intensity: number) => void;

interface MotionStore {
  get: () => number;
  set: (value: number) => void;
  subscribe: (fn: MotionSubscriber) => () => void;
  // Derived multipliers — read imperatively inside RAF / GSAP callbacks
  parallax: () => number;
  blobAmplitude: () => number;
  nodeElastic: () => number;
  tiltIntensity: () => number;
  depthScale: () => number;
  entranceMagnitude: () => number;
}

const createMotionStore = (): MotionStore => {
  let intensity = 1.0;
  const subscribers = new Set<MotionSubscriber>();

  return {
    get: () => intensity,

    set: (value: number) => {
      // Clamp to 0.6 – 1.4
      intensity = Math.max(0.6, Math.min(1.4, value));
      subscribers.forEach((fn) => fn(intensity));
    },

    subscribe: (fn: MotionSubscriber) => {
      subscribers.add(fn);
      return () => {
        subscribers.delete(fn);
      };
    },

    // Derived multipliers — calibrated via MOTION_FORMULAS
    parallax:          () => MOTION_FORMULAS.parallax(intensity),
    blobAmplitude:     () => MOTION_FORMULAS.blobAmplitude(intensity),
    nodeElastic:       () => MOTION_FORMULAS.nodeElastic(intensity),
    tiltIntensity:     () => MOTION_FORMULAS.tiltIntensity(intensity),
    depthScale:        () => MOTION_FORMULAS.depthScale(intensity),
    entranceMagnitude: () => MOTION_FORMULAS.entranceMagnitude(intensity),
  };
};

// Singleton — shared across all components
export const motionStore = createMotionStore();

// React hook for components that need to read intensity reactively
// (only CalibrationSection UI needs this — animation consumers read imperatively)
import { useSyncExternalStore } from "react";

export const useMotionIntensity = (): [number, (v: number) => void] => {
  const value = useSyncExternalStore(
    motionStore.subscribe,
    motionStore.get,
    motionStore.get
  );
  return [value, motionStore.set];
};
