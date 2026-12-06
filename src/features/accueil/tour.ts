export const TOUR_TARGETS = ["parcours", "missions", "agenda", "qui-fait-quoi"] as const;

export type TourTargetId = (typeof TOUR_TARGETS)[number];

export function tourTargetForStep(step: number): TourTargetId | null {
  if (!Number.isInteger(step)) return null;
  return TOUR_TARGETS[step - 1] ?? null;
}

export type BubbleSide = "above" | "below";

export function bubbleSideFor(target: TourTargetId): BubbleSide {
  return target === "parcours" ? "below" : "above";
}
