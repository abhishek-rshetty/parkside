import { gate, key, type Tile, type Park, type Site } from "../game/grounds";

export const project = (p: Tile) => ({ x: (p.x - p.y) * 38, y: (p.x + p.y) * 19 });
export const unproject = (p: Tile) => ({
  x: Math.round(p.x / 76 + p.y / 38),
  y: Math.round(p.y / 38 - p.x / 76),
});
export type Camera = Tile & { zoom: number };
export type Scene = {
  park: Park;
  tool: string;
  hover: Tile | null;
  paving?: Tile;
  time: number;
  width: number;
  height: number;
  camera: Camera;
  population: number;
  queues: { id: string; wait: number }[];
};
export function scale(width: number, height: number, zoom: number) {
  return (
    Math.max(width < 600 ? Math.min(0.64, width / 755) : 0.66, Math.min(width / 1220, height / 805)) * zoom
  );
}
export function screenPoint(point: Tile, w: number, h: number, cam: Camera) {
  const s = scale(w, h, cam.zoom);
  return { x: (point.x - w / 2) / s - cam.x, y: (point.y - h * 0.51) / s - cam.y };
}
export function pick(park: Park, world: Tile): Site | undefined {
  const g = project(gate);
  if (Math.abs(world.x - g.x) < 64 && world.y > g.y - 84 && world.y < g.y + 8)
    return park.sites.find((s) => key(s) === key(gate));
  const rp = project;
  return park.sites
    .filter((s) => s.kind !== "path")
    .sort((a, b) => rp(b).y - rp(a).y)
    .find((site) => {
      const p = rp(site);
      const [w, h] = site.kind.includes("coaster")
        ? [203, 195]
        : site.kind === "ferris_wheel"
          ? [105, 212]
          : site.kind === "drop_tower"
            ? [37, 205]
            : ["carousel", "swing_ride"].includes(site.kind)
              ? [80, 132]
              : ["water_ride", "mini_train"].includes(site.kind)
                ? [127, 104]
                : [27, 42];
      return ((world.x - p.x) / w) ** 2 + ((world.y - p.y + h * 0.4) / (h * 0.65)) ** 2 < 1;
    });
}
