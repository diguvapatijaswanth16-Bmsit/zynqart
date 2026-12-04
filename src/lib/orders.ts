import type { Order, OrderStage } from "@shared/types";
import { tr } from "@shared/l10n";
import { shortDay } from "@/lib/utils";

export interface DeliveryCity {
  id: string;
  name: string;
  /** Road distance from the Bengaluru warehouse, in kilometres. */
  km: number;
}

/** Delivery cities, ordered by distance from the Bengaluru warehouse. */
export const ORDER_CITIES: DeliveryCity[] = [
  { id: "bengaluru", name: "Bengaluru", km: 8 },
  { id: "mysuru", name: "Mysuru", km: 145 },
  { id: "chennai", name: "Chennai", km: 350 },
  { id: "kochi", name: "Kochi", km: 540 },
  { id: "hyderabad", name: "Hyderabad", km: 570 },
  { id: "visakhapatnam", name: "Visakhapatnam", km: 800 },
  { id: "pune", name: "Pune", km: 840 },
  { id: "mumbai", name: "Mumbai", km: 980 },
  { id: "kolkata", name: "Kolkata", km: 1870 },
  { id: "delhi", name: "Delhi", km: 2150 },
];

export function cityOf(id: string): DeliveryCity {
  const key = id.trim().toLowerCase();
  return ORDER_CITIES.find((city) => city.id === key || city.name.toLowerCase() === key) ?? ORDER_CITIES[0];
}

/** The city name in the selected language; falls back to the English name. */
export function cityLabel(id: string, lang: string): string {
  const city = cityOf(id);
  return tr(lang, `city.${city.id}`, undefined, city.name);
}

/** Estimated hours from checkout to delivery, from the road distance. */
export function deliveryHours(km: number): number {
  return 10 + km / 45;
}

export function etaDays(hours: number): number {
  return Math.max(1, Math.ceil(hours / 24));
}

/** "Same day" close to the warehouse, otherwise a day count. */
export function etaText(hours: number, lang: string): string {
  const days = etaDays(hours);
  if (days <= 1 && hours <= 14) return tr(lang, "cart.sameDay");
  return tr(lang, days === 1 ? "cart.day" : "cart.days", { n: days });
}

/** The five delivery stages, in order. */
export const STAGES = ["placed", "packed", "shipped", "out", "delivered"] as const;

export function orderCode(): string {
  return `ZY-${Math.random().toString(36).slice(2, 7).toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

/**
 * Demo timeline in milliseconds. The tracker walks through the five stages in
 * about a minute so the animation is visible; the real ETA is still shown from
 * the distance.
 */
const STAGE_AT_MS = [0, 12_000, 32_000, 62_000, 92_000];

function stageIndexAt(placedAt: number, now: number): number {
  const elapsed = Math.max(0, now - placedAt);
  let index = 0;
  for (let i = 0; i < STAGE_AT_MS.length; i += 1) if (elapsed >= STAGE_AT_MS[i]) index = i;
  return index;
}

export function stageIndex(order: Order, now: number): number {
  return stageIndexAt(order.placedAt, order.cancelledAt ?? now);
}

export function stageKey(index: number): OrderStage {
  return STAGES[Math.min(index, STAGES.length - 1)];
}

export function stageLabel(stage: OrderStage, lang: string): string {
  return tr(lang, `orders.stage.${stage}`);
}

/** How far along the route the truck is, 0..1, with a little motion inside each stage. */
export function routeProgress(order: Order, now: number): number {
  const last = STAGE_AT_MS.length - 1;
  if (order.cancelledAt) return Math.min(1, (stageIndex(order, now) + 0.4) / last);
  const elapsed = Math.max(0, now - order.placedAt);
  for (let i = 0; i < last; i += 1) {
    if (elapsed < STAGE_AT_MS[i + 1]) {
      const within = (elapsed - STAGE_AT_MS[i]) / (STAGE_AT_MS[i + 1] - STAGE_AT_MS[i]);
      return (i + Math.min(0.94, within)) / last;
    }
  }
  return 1;
}

export function placedDate(ts: number, lang: string): string {
  const day = new Date(ts).toISOString().slice(0, 10);
  return `${shortDay(day, lang)} ${day.slice(0, 4)}`;
}
