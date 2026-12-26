import { rideCatalog } from "../data/rides";
import type { BuiltRide, GameState } from "./types";
import { generateId } from "../utils/format";
import { getRideDepreciatedValue } from "./mechanics";

export type Tile = { x: number; y: number };
export type Site = Tile & { kind: string; key: string; closed?: boolean; level?: number };
export type Park = GameState &
  typeof import("./challenges").campaignStart & {
    pocket?: boolean;
    live?: import("./events").Shift;
    sites: Site[];
    name: string;
    day: number;
    open: boolean;
  };
export const gate = { x: 3, y: 9 };
export const extras = [
  { id: "path", name: "Footpath", buildCost: 500, description: "Connect rides and shops to the park gate." },
  { id: "food", name: "Burger bar", buildCost: 35000, description: "Adds up to ₹3 per guest in food sales." },
  {
    id: "ice",
    name: "Ice cream",
    buildCost: 24000,
    description: "Adds up to ₹2 per guest in dessert sales.",
  },
  {
    id: "trees",
    name: "Tree grove",
    buildCost: 3500,
    description: "Adds shade and improves the guest rating.",
  },
  {
    id: "flowers",
    name: "Flower bed",
    buildCost: 2000,
    description: "Brightens the park and improves its rating.",
  },
  {
    id: "fountain",
    name: "Fountain",
    buildCost: 18000,
    description: "A landmark worth three planted tiles.",
  },
];
export const catalog = [...rideCatalog, ...extras];
export const item = (kind: string) => catalog.find((r) => r.id === kind)!;
export const isRide = (kind: string) => rideCatalog.some((r) => r.id === kind);
export const size = (kind: string) =>
  kind.includes("coaster")
    ? 3
    : ["ferris_wheel", "mini_train", "water_ride"].includes(kind)
      ? 2
      : isRide(kind)
        ? 1
        : 0;
export const key = ({ x, y }: Tile) => x + "," + y;
export function footprint(p: Tile, kind: string) {
  const tiles: Tile[] = [],
    r = size(kind);
  for (let x = p.x - r; x <= p.x + r; x++) {
    for (let y = p.y - r; y <= p.y + r; y++) tiles.push({ x, y });
  }
  return tiles;
}
export function at(sites: Site[], p: Tile) {
  return sites.find((s) => Math.max(Math.abs(s.x - p.x), Math.abs(s.y - p.y)) <= size(s.kind));
}
export function water({ x, y }: Tile) {
  const u = x - y,
    v = x + y;
  return (
    u < -15 + 1.9 * Math.sin(v * 0.37) + 1.8 * Math.cos(v * 0.21) ||
    ((u - 15) / 5.6) ** 2 + ((v - 7) / 6.6) ** 2 < 1 ||
    v < -19 + 1.6 * Math.cos(u * 0.45)
  );
}
export const inside = (p: Tile) => !water(p) && Math.max(Math.abs(p.x), Math.abs(p.y)) <= 14;
export function problem(park: Park, kind: string, p: Tile) {
  if (park.pocket && isRide(kind) && park.activeRides.length >= 2)
    return "Pocket Park has room for two rides. Sell a ride to swap it.";
  const cells = footprint(p, kind);
  if (cells.some((t) => !inside(t))) return "Choose dry land inside the park.";
  if (cells.some((t) => at(park.sites, t))) return "That space is occupied.";
  const def = item(kind);
  if (park.cash - park.reservedCash < def.buildCost) return "Not enough cash. Check Finances for a loan.";
  if ("areaRequired" in def && park.areaUsed + park.reservedArea + def.areaRequired > park.areaCapacity)
    return "Buy more ride permits in Finances.";
  return "";
}

export function place(park: Park, kind: string, p: Tile): Park {
  const reason = problem(park, kind, p);
  if (reason) throw Error(reason);
  const def = item(kind),
    id = generateId();
  const state = {
    ...park,
    cash: park.cash - def.buildCost,
    sites: [...park.sites, { x: p.x, y: p.y, key: id, kind }],
  };
  if (!("areaRequired" in def)) return state;
  const ride: BuiltRide = { ...def, instanceId: id, builtMonth: park.month };
  return { ...state, areaUsed: park.areaUsed + def.areaRequired, activeRides: [...park.activeRides, ride] };
}
export function refund(park: Park, s: Site) {
  const ride = park.activeRides.find((r) => r.instanceId === s.key);
  return Math.floor(ride ? getRideDepreciatedValue(ride, park.month) : item(s.kind).buildCost * 0.5);
}
export function remove(park: Park, s: Site): Park {
  if (key(s) === key(gate)) throw Error("The entrance must stay in place.");
  if (!park.sites.some((a) => a.key === s.key)) throw Error("Already removed.");
  const rides = park.activeRides.filter((r) => r.instanceId !== s.key);
  return {
    ...park,
    cash: park.cash + refund(park, s),
    sites: park.sites.filter((a) => a.key !== s.key),
    activeRides: rides,
    areaUsed: rides.reduce((n, r) => n + r.areaRequired, 0),
  };
}
export const neighbors = ({ x, y }: Tile) => [
  { x: x - 1, y },
  { x: x + 1, y },
  { x, y: y - 1 },
  { x, y: y + 1 },
];
export function pathsFromGate(sites: Site[]) {
  const paths = new Map(sites.filter((s) => s.kind === "path").map((s) => [key(s), s]));
  const queue: Tile[] = [gate],
    reached = new Set([key(gate)]);
  for (const tile of queue) {
    for (const next of neighbors(tile)) {
      const id = key(next);
      if (paths.has(id) && !reached.has(id)) {
        reached.add(id);
        queue.push(next);
      }
    }
  }
  return reached;
}
export function connected(s: Site, paths: Set<string>) {
  return footprint(s, s.kind).some((p) => neighbors(p).some((q) => paths.has(key(q))));
}
export function starterPaths() {
  const paths = new Map<string, Site>();
  function add(x: number, y: number) {
    const id = key({ x, y });
    if (inside({ x, y })) paths.set(id, { x, y, kind: "path", key: id });
  }
  for (let i = -8; i <= 9; i++) {
    add(i, -1);
    add(i, 4);
    if (i >= -3) add(i, 9);
    if (i >= -1) {
      add(-3, i);
      add(4, i);
      add(9, i);
    }
    if (i <= -1) {
      add(-8, i);
      add(4, i);
    }
    if (i >= -1 && i <= 4) add(-8, i);
  }
  for (let x = -8; x <= 4; x++) add(x, -9);
  add(-8, -9);
  add(4, -9);
  for (let j = 5; j < 9; j++) add(1, j);
  for (let j = 10; j <= 14; j++) add(gate.x, j);
  return [...paths.values()];
}

export function changeSite(park: Park, site: Site, update: Partial<Pick<Site, "closed" | "level">>): Park {
  return { ...park, sites: park.sites.map((s) => (s.key === site.key ? { ...s, ...update } : s)) };
}
export function upgrade(park: Park, site: Site): Park {
  if (!isRide(site.kind) || site.level) throw Error("This ride cannot be upgraded.");
  const cost = item(site.kind).buildCost * 0.4;
  if (park.cash - park.reservedCash < cost) throw Error("Not enough available cash.");
  return { ...changeSite(park, site, { level: 1 }), cash: park.cash - cost };
}
export function operations(park: Park) {
  const paths = pathsFromGate(park.sites);
  const operating = park.sites.filter(
    (s) => !s.closed && park.open && s.kind !== "path" && connected(s, paths),
  );
  const rides = park.activeRides.flatMap((r) => {
    const s = operating.find((site) => site.key === r.instanceId);
    if (!s) return [];
    return [
      s.level
        ? {
            ...r,
            monthlyCapacity: r.monthlyCapacity * 1.4,
            baseAttraction: r.baseAttraction * 1.3,
            monthlyMaintenance: r.monthlyMaintenance * 1.2,
          }
        : r,
    ];
  });
  const count = (kind: string) => operating.filter((s) => s.kind === kind).length;
  const gardenPoints = park.sites.reduce(
    (n, s) => n + (s.kind === "fountain" ? 3 : ["trees", "flowers"].includes(s.kind) ? 1 : 0),
    0,
  );
  const food = count("food"),
    ice = count("ice");
  const shops = food + ice;
  const spend = Math.min(3, food) * 3 + Math.min(3, ice) * 2;
  const bonus = Math.min(0.12, gardenPoints * 0.009) + Math.min(0.06, shops * 0.02);
  const upkeep =
    shops * 2800 +
    park.activeRides
      .filter((r) => !rides.some((a) => a.instanceId === r.instanceId))
      .reduce((n, r) => n + r.monthlyMaintenance * 0.25, 0);
  return { rides, paths, operating, spend, bonus, upkeep };
}

// A single drag is one purchase. Existing paths can be crossed at no charge.
export function pathRun(start: Tile, end: Tile) {
  const cells = [start],
    p = { ...start };
  const axes = (Math.abs(end.x - p.x) > Math.abs(end.y - p.y) ? ["x", "y"] : ["y", "x"]) as ("x" | "y")[];
  for (const axis of axes) {
    while (p[axis] !== end[axis]) {
      p[axis] += Math.sign(end[axis] - p[axis]);
      cells.push({ ...p });
    }
  }
  return cells;
}
export function pave(park: Park, run: Tile[]) {
  const additions = run.filter((p) => at(park.sites, p)?.kind !== "path");
  if (!additions.length) throw Error("There’s already a path here.");
  return additions.reduce((p, t) => place(p, "path", t), park);
}
