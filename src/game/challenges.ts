import type { Park } from "./grounds";
import type { MonthlyReport } from "./types";
import { formatMoney, formatNumber } from "../utils/format";

export const challenges = [
  {
    title: "Crowd favourite",
    goal: "Welcome 11,000 guests",
    limit: 12,
    target: 11000,
    unit: formatNumber,
    tip: "Reach 11,000 visits in a single month. New rides, lower admission and advertising can all attract more guests.",
    score: (r: MonthlyReport) => r.visitors,
  },
  {
    title: "Profit pursuit",
    goal: "Earn ₹3,00,000 profit",
    limit: 9,
    target: 300000,
    unit: formatMoney,
    tip: "Earn ₹3 lakh net profit in one month. Find a profitable ticket price and build shops. Loans and ride sales don’t count.",
    score: (r: MonthlyReport) => Math.round(r.netProfit),
  },
  {
    title: "Variety show",
    goal: "Run 7 different rides",
    limit: 8,
    target: 7,
    unit: formatNumber,
    tip: "Operate seven different ride types together with a guest rating of at least 85%. Only connected rides count.",
    score: (r: MonthlyReport) =>
      r.satisfaction >= 0.85 ? new Set(r.ridePerformance.map((a) => a.name)).size : 0,
  },
  {
    title: "Free play",
    goal: "Build at your pace",
    limit: 0,
    target: 0,
    unit: formatNumber,
    tip: "No deadline. Experiment with different layouts, markets and admission prices.",
    score: (r: MonthlyReport) => r.visitors,
  },
];
export function missions(city: string) {
  if (city !== "goa") return challenges;
  return [
    {
      ...challenges[0],
      target: 18000,
      goal: "Welcome 18,000 guests",
      tip: challenges[0].tip.replace("11,000", "18,000"),
    },
    {
      ...challenges[1],
      target: 650000,
      goal: "Earn ₹6,50,000 profit",
      tip: challenges[1].tip.replace("3 lakh", "6.5 lakh"),
    },
    ...challenges.slice(2),
  ];
}
export const campaigns = [
  { name: "No advertising", cost: 0, demand: 1 },
  { name: "Local flyers", cost: 9000, demand: 1.1 },
  { name: "Travel campaign", cost: 42000, demand: 1.28 },
];
export function season(park: Park, offset = 0) {
  const month = (park.month - 1 + offset) % 12;
  if ([3, 4, 9, 11].includes(month)) return { title: "Holiday rush", demand: 1.2 };
  if ([5, 6, 7].includes(month))
    return { title: "Monsoon", demand: park.selectedLocation.id === "goa" ? 0.65 : 0.8 };
  return { title: "Fair weather", demand: 1 };
}
export function recordKey(p: Park) {
  return [p.selectedLocation.id, p.challenge, p.empty ? "empty" : "starter"].join("-");
}
export function evaluate(p: Park, r: MonthlyReport) {
  const c = missions(p.selectedLocation.id)[p.challenge],
    k = recordKey(p);
  const score = c.score(r),
    best = Math.max(score, p.records[k] ?? 0);
  const outcome =
    p.outcome ||
    (!c.limit ? "" : score >= c.target ? "Goal achieved" : p.month >= c.limit ? "Deadline passed" : "");
  return { records: { ...p.records, [k]: best }, outcome, peak: Math.max(p.peak, score) };
}
export const campaignStart = {
  challenge: 0,
  campaign: 0,
  empty: false,
  outcome: "",
  peak: 0,
  records: {} as Record<string, number>,
};
