export const CAMP_DAYS = [1, 2, 3, 4, 5] as const;
export const ROTATION_SLOTS = 6;
export const COMPETITION_SCORE_MIN = 1;
export const COMPETITION_SCORE_MAX = 5;

export type CampDay = (typeof CAMP_DAYS)[number];

export function dayLabel(day: number): string {
  return `День ${day}`;
}

export function rotationLabel(slot: number): string {
  return `Ротація ${slot}`;
}
