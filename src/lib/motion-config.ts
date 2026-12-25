/**
 * Centralized VELORA motion choreography configuration.
 * Distinct natural easing curves tuned per element role — zero generic presets.
 */

export const EASE_FILM = [0.16, 1, 0.3, 1] as const; // Camera glides & full-bleed reveals
export const EASE_TITLE = [0.22, 1, 0.36, 1] as const; // Editorial title sequences
export const EASE_MASK = [0.76, 0, 0.24, 1] as const; // Architectural clip-path wipes
export const EASE_UI = [0.25, 0.46, 0.45, 0.94] as const; // Micro-interactions & controls

export const SPRING_MAGNET = {
  stiffness: 260,
  damping: 22,
  mass: 0.4,
};

export const SPRING_CURSOR = {
  stiffness: 380,
  damping: 32,
  mass: 0.35,
};

export const SPRING_LENS = {
  stiffness: 110,
  damping: 24,
  mass: 0.8,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

export const DURATION = {
  instant: 0.2,
  fast: 0.38,
  medium: 0.65,
  cinematic: 0.95,
  camera: 1.35,
};
