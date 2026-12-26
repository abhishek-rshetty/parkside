import { campaignStart, evaluate } from "./challenges";
import { createNewGame } from "./actions";
import { startShifts, dayInShift, withShift } from "./events";
import { settleShift, monthlyTotals } from "./shifts";
import {
  gate,
  inside,
  at,
  item,
  key,
  neighbors,
  place,
  problem,
  starterPaths,
  type Park,
  type Site,
} from "./grounds";
import type { GameState } from "./types";

export function newPark(city = "indore", empty = false, challenge = 0): Park {
  const initial: Park = {
    ...createNewGame(city),
    ...campaignStart,
    live: startShifts(),
    empty,
    challenge,
    sites: starterPaths(),
    open: true,
    day: 1,
    name: city === "goa" ? "Coral Cove" : "Sunnyvale Park",
    areaCapacity: 48,
  };
  if (empty) return { ...initial, sites: initial.sites.filter((s) => s.y === 9 && s.x >= 3 && s.x <= 6) };
  let park = { ...initial, cash: 3000000 };
  park.sites = park.sites.filter((s) => !(s.y >= -1 && s.y <= 3 && s.x <= -4));
  for (let x = -8; x <= -4; x++) if (!at(park.sites, { x, y: -2 })) park = place(park, "path", { x, y: -2 });
  const layout: [string, number, number][] = [
    ["ferris_wheel", -6, 1],
    ["roller_coaster", 0, -5],
    ["carousel", -1, 6],
    ["swing_ride", 6, 1],
    ["fountain", 1, 2],
    ["food", -2, 3],
    ["ice", 5, 5],
    ["food", 3, 0],
    ["flowers", 0, 2],
    ["flowers", 2, 2],
    ["flowers", 1, 1],
    ["flowers", 1, 3],
    ["trees", 6, 6],
    ["flowers", 5, 8],
    ["flowers", 7, 8],
    ["trees", -2, 8],
    ["flowers", 0, 8],
    ["flowers", 8, 1],
    ["trees", -5, -4],
    ["trees", -7, 5],
    ["trees", 3, 6],
    ["trees", 7, -2],
    ["trees", -2, 0],
    ["flowers", -5, 5],
    ["trees", 8, 7],
    ["flowers", 7, 3],
    ["flowers", 5, 3],
  ];
  for (const [id, x, y] of layout) park = place(park, id, { x, y });
  return { ...park, cash: initial.cash };
}

export function resumePark(saved: GameState | null): Park {
  if (!saved) return newPark();
  if ("sites" in saved) return { ...campaignStart, live: startShifts(), ...saved } as Park;
  // Settle outstanding dashboard orders once, then give old rides connected lots.
  const sales = saved.plannedDemolitions;
  const activeRides = [
    ...saved.activeRides.filter((r) => !sales.some((s) => s.instanceId === r.instanceId)),
    ...saved.plannedRides.map((r) => ({ ...r, instanceId: r.planId, builtMonth: saved.month })),
  ];
  let park: Park = {
    ...newPark(saved.selectedLocation.id, true, 3),
    ...saved,
    cash: saved.cash - saved.reservedCash + sales.reduce((n, s) => n + s.refundValue, 0),
    activeRides,
    areaUsed: activeRides.reduce((n, r) => n + r.areaRequired, 0),
    plannedRides: [],
    plannedDemolitions: [],
    reservedArea: 0,
    reservedCash: 0,
  };
  const cells = Array.from({ length: 29 * 29 }, (_, i) => ({
    x: (i % 29) - 14,
    y: Math.floor(i / 29) - 14,
  })).filter(inside);
  const lots = cells.slice().sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  for (const ride of activeRides) {
    const p = lots.find((t) => !problem({ ...park, areaUsed: 0, areaCapacity: 999, cash: 1e9 }, ride.id, t));
    if (!p) throw Error("Unable to assign lots to saved rides.");
    park.sites.push({ ...p, kind: ride.id, key: ride.instanceId });
  }
  // Link each lot to the gate along the shortest available route.
  const occupied = park.sites.filter((s) => s.kind !== "path");
  const routes = new Map([[key(gate), [gate]]]);
  for (const route of routes.values()) {
    for (const n of neighbors(route.at(-1)!)) {
      if (inside(n) && !routes.has(key(n)) && !at(occupied, n)) routes.set(key(n), [...route, n]);
    }
  }
  for (const site of park.sites.filter((s) => s.kind !== "path")) {
    const route = [...routes.values()].find((path) =>
      neighbors(path.at(-1)!).some((t) => at(park.sites, t) === site),
    );
    for (const tile of route ?? [])
      if (!at(park.sites, tile)) park.sites.push({ ...tile, kind: "path", key: key(tile) });
  }
  return park;
}

export function forecast(park: Park) {
  let projection = park;
  while (projection.day <= 30) projection = settleShift(projection);
  return monthlyTotals(projection);
}
export function advance(park: Park, days = 1): Park {
  let next = park;
  // The month skip ends at the next statement, including every intervening shift.
  let remaining = Math.min(days, 31 - park.day);
  while (remaining > 0) {
    const untilClose = 6 - dayInShift(next);
    if (remaining < untilClose) return { ...next, day: next.day + remaining };
    remaining -= untilClose;
    next = settleShift(next);
  }
  if (next.day <= 30) return next;
  const report = monthlyTotals(next);
  const loc = park.selectedLocation;
  return withShift(
    {
      ...next,
      ...evaluate(next, report),
      campaign: 0,
      day: 1,
      month: park.month + 1,
      latestReport: report,
      reputation: report.reputation,
      satisfaction: report.satisfaction,
      monthlyHistory: [...park.monthlyHistory.slice(-119), report],
      selectedLocation: {
        ...loc,
        population: loc.population * (1 + loc.growthRateMonthly),
        touristsPerMonth: loc.touristsPerMonth * (1 + loc.growthRateMonthly),
      },
    },
    { ledger: [] },
  );
}
export function expand(park: Park): Park {
  if (park.cash < 125000) throw Error("More cash is needed to expand.");
  return { ...park, cash: park.cash - 125000, areaCapacity: park.areaCapacity + 10 };
}
export function label(site: Site) {
  return key(site) === key(gate) ? "Park entrance" : item(site.kind).name;
}

// A separate save lets players practise operating a small park without losing their main one.
export function pocketPark(): Park {
  let p: Park = {
    ...newPark("indore", true, 3),
    pocket: true,
    name: "Marigold Park",
    sites: [],
    areaCapacity: 24,
  };
  const path = (x: number, y: number) => {
    if (!at(p.sites, { x, y })) p = place(p, "path", { x, y });
  };
  for (let v = 1; v <= 7; v++) {
    path(v, 1);
    path(v, 7);
    path(1, v);
    path(7, v);
  }
  for (let y = 8; y <= 12; y++) path(3, y);
  const layout: [string, number, number][] = [
    ["carousel", 3, 4],
    ["food", 6, 5],
    ["trees", 0, 3],
    ["flowers", 2, 6],
    ["flowers", 4, 6],
    ["flowers", 6, 6],
    ["trees", 8, 3],
    ["trees", 0, 7],
    ["trees", 7, 8],
    ["trees", 3, 0],
    ["trees", 1, 0],
    ["trees", 6, 0],
    ["trees", 5, 9],
  ];
  for (const [kind, x, y] of layout) p = place(p, kind, { x, y });
  return { ...p, cash: 140000 };
}
