import type { Park } from "./grounds";
import type { MonthlyReport } from "./types";
import { clamp } from "../utils/math";

export type Pace = "Gentle" | "Regular" | "Turbo";
export type Job = "Host" | "Dispatch" | "Service";
export type Perk = "Parade" | "Workshop" | "Market";
export type Shift = {
  seed: number;
  bus?: boolean;
  crew?: { ride: string; job: Job };
  modes: Record<string, Pace>;
  wear: Record<string, number>;
  ledger: MonthlyReport[];
  last?: { name: string; met: boolean; reward: number; profit: number; balloons: number; repairs: string[] };
  streak: number;
  fans: number;
  perk?: Perk;
  balloons: number;
};
export function startShifts(seed = 0): Shift {
  return { seed, modes: {}, wear: {}, ledger: [], streak: 0, fans: 0, balloons: 0 };
}
export const dayInShift = (p: Park) => (p.day - 1) % 6;
export const shiftIndex = (p: Park) => (p.month - 1) * 5 + Math.floor((p.day - 1) / 6);
export const events = [
  {
    name: "School trip",
    icon: "guests",
    demand: 1.15,
    goal: "Send a host to a Gentle ride.",
    detail: "The youngest visitors are trying a ride for the first time. A host can help them settle in.",
    rule: "school",
  },
  {
    name: "Speed club",
    icon: "fast",
    demand: 1.18,
    goal: "Run a ride on Turbo.",
    detail: "The speed club wants a faster cycle. Watch the wear gauge before you push the machinery.",
    rule: "speed",
  },
  {
    name: "Rush hour",
    icon: "park",
    demand: 1.38,
    goal: "Dispatch a ride to get its wait below 15 min.",
    detail: "Buses just arrived. Dispatch cuts waits at one ride. Higher admission also thins the crowd.",
    rule: "queue",
  },
  {
    name: "Rain showers",
    icon: "rain",
    demand: 0.76,
    goal: "Service a ride during the rain.",
    detail:
      "A quiet spell is a good time for maintenance. Your service team keeps the ride operating at reduced speed.",
    rule: "service",
  },
  {
    name: "Birthday party",
    icon: "balloon",
    demand: 1.05,
    goal: "Catch all 3 striped balloons.",
    detail:
      "Birthday balloons escaped along the paths. Tap each floating balloon on the map before this group leaves.",
    rule: "birthday",
  },
  {
    name: "Heatwave",
    icon: "sun",
    demand: 0.88,
    goal: "Open an ice cream shop or plant 2 groves.",
    detail: "Cool down the visitors. An open ice cream shop earns an extra ₹4 per guest this shift.",
    rule: "heat",
  },
  {
    name: "Local families",
    icon: "guests",
    demand: 1.12,
    goal: "Offer ₹10 admission and a Gentle ride.",
    detail:
      "Give neighbours a low-cost day out. Compare the extra attendance and bonus with the ticket revenue you give up.",
    rule: "locals",
  },
  {
    name: "Night market",
    icon: "Shops",
    demand: 1.08,
    goal: "Open a food stall or hire market vendors.",
    detail:
      "Burger bars earn an extra ₹4 per visitor. You can also spend fan points to bring in a temporary market.",
    rule: "market",
  },
  {
    name: "Safety visit",
    icon: "Manage",
    demand: 0.93,
    goal: "Finish with all running rides below 45% wear.",
    detail:
      "Pick Service on the most worn ride, slow the others or give them time off. An emergency repair fails the inspection.",
    rule: "safety",
  },
  {
    name: "TV crew",
    icon: "rating",
    demand: 1.25,
    goal: "Host a Turbo ride with wear below 85%.",
    detail: "Put on a show for a film crew. The ride must finish below 85% wear without needing a repair.",
    rule: "film",
  },
  {
    name: "Garden tour",
    icon: "Scenery",
    demand: 1,
    goal: "Add a fountain or have 3 flower beds.",
    detail: "The horticulture club wants a colourful stop. Existing scenery counts for this group.",
    rule: "garden",
  },
  {
    name: "Late arrivals",
    icon: "park",
    demand: 1.23,
    goal: "Dispatch a ride and catch 1 balloon.",
    detail:
      "Give the last bus a quick turn on the rides and return a lost balloon before the group heads home.",
    rule: "late",
  },
] as const;

// A block is a permutation, so every visitor group appears before a new block.
export function eventAt(p: Park, offset = 0) {
  const index = shiftIndex(p) + offset,
    block = Math.floor(index / events.length);
  const seed = (p.live?.seed ?? 0) + block * 17;
  const step = [1, 5, 7, 11][seed % 4];
  return events[((index % events.length) * step + Math.floor(seed / 4)) % events.length];
}
export const perks: Record<Perk, string> = {
  Parade: "+30% demand and +5 rating points",
  Workshop: "Remove 45 wear points from every running ride",
  Market: "Travelling stalls add ₹9 per visitor",
};
export const jobs: Record<Job, string> = {
  Host: "+15% appeal and +5 rating points",
  Dispatch: "Cut this queue by 65% and increase capacity by 40%",
  Service: "Remove 46 wear points but halve ride appeal",
};
export function shift(p: Park) {
  return p.live ?? startShifts();
}
export function withShift(p: Park, patch: Partial<Shift>): Park {
  return { ...p, live: { ...shift(p), ...patch } };
}
export function setPace(p: Park, id: string, mode: Pace) {
  if (!p.activeRides.some((r) => r.instanceId === id)) throw Error("Choose an existing ride.");
  return withShift(p, { modes: { ...shift(p).modes, [id]: mode } });
}
export function deploy(p: Park, id: string, job: Job) {
  if (!p.activeRides.some((r) => r.instanceId === id)) throw Error("Choose an existing ride.");
  return withShift(p, { crew: { ride: id, job } });
}
export function usePerk(p: Park, perk: Perk) {
  const s = shift(p);
  if (s.perk || s.fans < 3) throw Error("Save 3 fan points for your next special.");
  return withShift(p, { perk, fans: s.fans - 3 });
}
export function catchBalloon(p: Park) {
  const s = shift(p);
  if (s.balloons >= 3) throw Error("All balloons returned.");
  return withShift(p, { balloons: s.balloons + 1 });
}
export function settings(p: Park, id: string) {
  const s = shift(p),
    mode = s.modes[id] ?? "Regular",
    job = s.crew?.ride === id ? s.crew.job : undefined;
  const wear = s.wear[id] ?? 0;
  const next = Math.max(
    0,
    wear +
      (job === "Service" ? -46 : mode === "Turbo" ? 27 : mode === "Gentle" ? 4 : 10) -
      (s.perk === "Workshop" ? 45 : 0),
  );
  return {
    mode,
    job,
    wear,
    next,
    repair: next >= 100,
    appeal:
      (mode === "Turbo" ? 1.28 : mode === "Gentle" ? 0.88 : 1) *
      (job === "Host" ? 1.15 : job === "Service" ? 0.5 : 1) *
      (wear >= 75 ? 0.8 : 1),
    capacity:
      (job === "Dispatch" ? 1.4 : job === "Service" ? 0.72 : 1) *
      (mode === "Turbo" ? 1.22 : mode === "Gentle" ? 0.84 : 1),
  };
}

export function conditions(p: Park, ops: ReturnType<typeof import("./grounds").operations>) {
  const s = shift(p),
    event = eventAt(p);
  const rides = ops.rides.map((r) => {
    const tuning = settings(p, r.instanceId);
    const audience =
      event.rule === "school" || event.rule === "locals"
        ? r.familyAppeal
        : event.rule === "speed" || event.rule === "film"
          ? r.thrillAppeal
          : 3;
    const interest = (1 + (audience - 3) * 0.09) * tuning.appeal;
    return {
      ...r,
      baseAttraction: r.baseAttraction * interest,
      monthlyCapacity: r.monthlyCapacity * tuning.capacity,
    };
  });
  const count = (kind: string) => ops.operating.filter((a) => a.kind === kind).length;
  const states = rides.map((r) => settings(p, r.instanceId));
  const extraSpend =
    (s.perk === "Market" ? 9 : 0) +
    ((event.rule === "heat" && count("ice")) || (event.rule === "market" && count("food")) ? 4 : 0);
  const rating =
    (states.some((a) => a.job === "Host") ? 0.05 : 0) +
    (s.perk === "Parade" ? 0.05 : 0) +
    (states.length
      ? states.reduce((sum, a) => sum + (a.mode === "Gentle" ? 0.07 : a.mode === "Turbo" ? -0.04 : 0), 0) /
        states.length
      : 0);
  return {
    rides,
    event,
    states,
    extraSpend,
    rating,
    demand: event.demand * (s.perk === "Parade" ? 1.3 : 1) * (s.bus ? 1.35 : 1),
  };
}
export function lines(
  p: Park,
  rides: ReturnType<typeof conditions>["rides"],
  performance: MonthlyReport["ridePerformance"],
) {
  return rides.map((r, i) => {
    const { job, mode } = settings(p, r.instanceId);
    const peak = eventAt(p).rule === "queue" ? 12 : 0;
    const wait = Math.round(
      clamp(
        (4 + peak + performance[i].utilizationRate * 65 + (mode === "Gentle" ? 4 : 0)) *
          (job === "Dispatch" ? 0.35 : 1),
        0,
        90,
      ),
    );
    return { id: r.instanceId, name: r.name, wait };
  });
}
export function fulfilled(
  p: Park,
  ops: ReturnType<typeof import("./grounds").operations>,
  c: ReturnType<typeof conditions>,
  queues: ReturnType<typeof lines>,
) {
  const { states, event } = c;
  if (!states.length) return false;
  const s = shift(p);
  const has = (kind: string, n = 1) => p.sites.filter((t) => t.kind === kind).length >= n;
  switch (event.rule) {
    case "school":
      return states.some((a) => a.job === "Host" && a.mode === "Gentle");
    case "speed":
      return states.some((a) => a.mode === "Turbo" && a.job !== "Service");
    case "queue":
      return queues.some((q, i) => q.wait < 15 && states[i].job === "Dispatch");
    case "service":
      return states.some((a) => a.job === "Service");
    case "birthday":
      return s.balloons === 3;
    case "heat":
      return has("trees", 2) || ops.operating.some((a) => a.kind === "ice");
    case "locals":
      return p.ticketPrice === 10 && states.some((a) => a.mode === "Gentle");
    case "market":
      return s.perk === "Market" || ops.operating.some((a) => a.kind === "food");
    case "safety":
      return states.every((a) => a.next < 45);
    case "film":
      return states.some((a) => a.mode === "Turbo" && a.job === "Host" && a.next < 85);
    case "garden":
      return has("fountain") || has("flowers", 3);
    case "late":
      return states.some((a) => a.job === "Dispatch") && s.balloons >= 1;
  }
}
