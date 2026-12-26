import { atmosphere, placard } from "./atmosphere";
import { settings, eventAt } from "../game/events";
import {
  at,
  connected,
  footprint,
  gate,
  inside,
  isRide,
  key,
  neighbors,
  operations,
  pathRun,
  problem,
  type Site,
  type Tile,
} from "../game/grounds";
import { project, scale, type Scene } from "./view";
import { Brush, cream, ink, random } from "./paint";
import { landscape, tree, flowers } from "./landscape";
import { wheel, carousel, swing, coaster } from "./rides";
import { ducks, entrance, kiosk, fountain, guest, lamp } from "./details";

export function object(b: Brush, kind: string, t: number) {
  switch (kind) {
    case "carousel":
      return carousel(b, t);
    case "ferris_wheel":
      return b.local(0, 15, () => wheel(b, t), 0.91);
    case "drop_tower":
    case "swing_ride":
      return swing(b, t, kind === "drop_tower");
    case "roller_coaster":
    case "mega_coaster":
    case "mini_train":
    case "water_ride":
      return coaster(b, t, kind === "mega_coaster", kind === "mini_train", kind === "water_ride");
    case "ice":
    case "food":
      return kiosk(b, kind === "ice");
    case "fountain":
      return fountain(b, t);
    case "trees":
      return tree(b, 0, 0, 1.1, 1);
    case "flowers":
      return flowers(b, 0, 0);
  }
}
function prepare(sites: Site[], paths: Set<string>) {
  const rand = random(8673);
  const streets = sites.filter((s) => s.kind === "path" && paths.has(key(s)));

  const lamps = streets
    .filter(() => rand() < 0.19)
    .flatMap((s) => {
      const n = neighbors(s).find((p) => !at(sites, p));
      if (!n) return [];
      const p = project(s),
        q = project(n);
      return [{ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }];
    });
  // Continuous walks across the entrance-connected path network.
  const walks = Array.from({ length: 170 }, () => {
    let s: Tile = streets[Math.floor(rand() * streets.length)],
      last = "";
    const route = [project(s)];
    for (let j = 0; j < 30; j++) {
      const choices = neighbors(s).filter((n) => paths.has(key(n)) && key(n) !== last);
      if (!choices.length) break;
      last = key(s);
      s = choices[Math.floor(rand() * choices.length)];
      route.push(project(s));
    }
    return {
      route,
      offset: rand() * 44,
      speed: 0.33 + rand() * 0.37,
      x: rand() * 18 - 9,
      y: rand() * 9 - 4.5,
    };
  });
  return { sites, paths, land: landscape(sites, paths), lamps, walks };
}
let cache: ReturnType<typeof prepare> | undefined;
export function render(ctx: CanvasRenderingContext2D, s: Scene) {
  const { park, tool, hover, time: t, width, height, camera } = s;
  const z = scale(width, height, camera.zoom),
    b = new Brush(ctx);
  ctx.save();
  ctx.translate(width / 2, height * 0.51);
  ctx.scale(z, z);
  ctx.translate(camera.x, camera.y);
  const ox = -camera.x - width / 2 / z,
    oy = -camera.y - (height * 0.51) / z;
  if (!cache || cache.sites !== park.sites) cache = prepare(park.sites, operations(park).paths);
  const ops = cache;
  b.rect(ox, oy, width / z, height / z, "#33bdc9");
  ctx.drawImage(cache.land, -1800, -1030);
  ducks(b, t, 564, 127);
  ducks(b, t + 21, -651, 52);
  if (tool) {
    for (let x = -14; x <= 14; x++)
      for (let y = -14; y <= 14; y++) {
        if (!inside({ x, y })) continue;
        const p = project({ x, y });
        b.diamond(p.x, p.y, 38, "", "#fff9be63", 1.1);
      }
  }
  const queues = s.queues;
  const night = eventAt(park).rule === "market";
  const markers: (() => void)[] = [];
  const objects: { y: number; draw: () => void }[] = [];
  for (const s of park.sites) {
    if (["path", "flowers", "trees"].includes(s.kind)) continue;
    const p = project(s);
    const idle =
      (!park.open || s.closed || !connected(s, ops.paths)) &&
      (isRide(s.kind) || ["ice", "food"].includes(s.kind));
    const q = queues.find((row) => row.id === s.key);
    const control = settings(park, s.key);
    if (q) {
      if (!tool && (control.job || control.next >= 75 || q.wait > 16 || park.pocket)) {
        const urgent = control.next >= 75;
        const text =
          (control.job ? control.job + " · " : "") +
          q.wait +
          " min" +
          (urgent ? " · " + (control.repair ? "Repair due" : control.wear + "% wear") : "");
        markers.push(() => b.local(p.x, p.y + 38, () => placard(b, 0, 0, text, urgent), 1 / z));
      }
      const path = footprint(s, s.kind)
        .flatMap(neighbors)
        .filter((t) => ops.paths.has(key(t)))
        .sort((a, b) => b.x + b.y - (a.x + a.y))[0];
      if (path) {
        const line = project(path);
        for (let k = 0; k < Math.min(9, Math.ceil(q.wait / 5)); k++) {
          const dx = ((k % 5) - 2) * 8,
            dy = dx / 2 + Math.floor(k / 5) * 9;
          objects.push({ y: line.y + dy, draw: () => guest(b, line.x + dx, line.y + dy, 5 + k, 0) });
        }
      }
    }
    objects.push({
      y: p.y + 8,
      draw: () =>
        b.local(p.x, p.y, () => {
          object(
            b,
            s.kind,
            idle
              ? 0
              : t *
                  (control.job === "Service"
                    ? 0.4
                    : control.mode === "Turbo"
                      ? 1.6
                      : control.mode === "Gentle"
                        ? 0.68
                        : 1),
          );
          if (idle || s.level) {
            b.dot(0, 2, 11, idle ? "#db5041" : "#287875", cream, 2);
            ctx.font = "bold 14px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "white";
            ctx.fillText(idle ? "!" : "↑", 0, 7);
          }
        }),
    });
  }
  for (const l of cache.lamps) objects.push({ y: l.y, draw: () => lamp(b, l.x, l.y) });
  const g = project(gate);
  objects.push({ y: g.y, draw: () => b.local(g.x, g.y, () => entrance(b)) });
  const count = Math.min(170, Math.ceil(s.population / 43), cache.paths.size * 3);
  for (let i = 0; i < count; i++) {
    const w = cache.walks[i],
      n = w.route.length - 1;
    if (!n) continue;
    const u = n - Math.abs(((t * w.speed + w.offset) % (2 * n)) - n);
    const p = w.route[Math.floor(u)],
      q = w.route[Math.ceil(u)],
      f = u % 1;
    const x = p.x + (q.x - p.x) * f + w.x,
      y = p.y + (q.y - p.y) * f + w.y;
    objects.push({ y, draw: () => guest(b, x, y, i, t) });
  }
  objects.sort((a, d) => a.y - d.y).forEach((o) => o.draw());
  if (!tool) {
    b.local(ox, oy, () => atmosphere(b, s), 1 / z);
    if (night)
      for (const l of cache.lamps) {
        b.dot(l.x, l.y - 27, 19, "#ffe78c4d");
        b.dot(l.x, l.y - 27, 7, "#fff6b3c7");
      }
    markers.forEach((draw) => draw());
  }
  if (hover && tool) {
    if (tool === "path" && s.paving) {
      const run = pathRun(s.paving, hover).filter((p) => at(park.sites, p)?.kind !== "path");
      const valid = run.length * 500 <= park.cash && run.every((p) => !problem(park, tool, p));
      for (const tile of run) {
        const q = project(tile);
        b.diamond(q.x, q.y, 38, valid ? "#ffdc92da" : "#f25b5589", cream, 2);
      }
      const end = project(hover);
      b.rect(end.x - 42, end.y - 54, 84, 27, ink, cream, 8);
      ctx.textAlign = "center";
      ctx.font = "bold 15px sans-serif";
      ctx.fillStyle = cream;
      ctx.fillText(valid ? "₹" + run.length * 500 : "Blocked", end.x, end.y - 35);
      ctx.restore();
      return;
    }
    const selling = tool === "Remove",
      target = at(park.sites, hover);
    const valid = selling ? target && key(target) !== key(gate) : !problem(park, tool, hover);
    const p = project(hover);
    for (const tile of selling && target ? footprint(target, target.kind) : footprint(hover, tool)) {
      const q = project(tile);
      b.diamond(q.x, q.y, 38, valid && !selling ? "#46fdaf77" : "#ff343483", valid ? cream : "#ec321e", 2);
    }
    if (!selling && valid) {
      ctx.globalAlpha = 0.65;
      b.local(p.x, p.y, () => object(b, tool, 0));
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
