import { at, gate, inside, key, neighbors, water, type Site, type Tile } from "../game/grounds";
import { project, unproject } from "./view";
import { Brush, cream, ink, random, tau, type Point } from "./paint";

export function bush(b: Brush, x: number, y: number, w: number, palette = 0) {
  const [dark, mid, light, top] = [
    ["#236342", "#388643", "#66b33b", "#a9d946"],
    ["#115d50", "#218354", "#39a859", "#7ed24f"],
    ["#4e7830", "#78aa2b", "#a9cd30", "#d3e751"],
    ["#a84456", "#dc674e", "#fa9355", "#ffbf5a"],
  ][palette];
  b.oval(x, y, w, w * 0.76, dark);
  b.oval(x - w * 0.32, y - w * 0.2, w * 0.77, w * 0.7, mid);
  b.oval(x + w * 0.41, y - w * 0.23, w * 0.52, w * 0.45, mid);
  b.oval(x - w * 0.3, y - w * 0.47, w * 0.69, w * 0.51, light);
  b.oval(x - w * 0.64, y - w * 0.35, w * 0.43, w * 0.34, light);
  b.oval(x + w * 0.21, y - w * 0.56, w * 0.44, w * 0.32, light);
  b.oval(x - w * 0.31, y - w * 0.8, w * 0.37, w * 0.17, top);
  b.oval(x - w * 0.68, y - w * 0.59, w * 0.16, w * 0.11, top);
}
export function tree(b: Brush, x: number, y: number, s: number, type: number) {
  b.local(
    x,
    y,
    () => {
      b.shadow(5, 0, 23, 9);
      b.poly(
        [
          [-5, 1],
          [-3, -32],
          [3, -33],
          [5, 1],
          [0, 3],
        ],
        "#65452b",
        "#423e2d",
      );
      b.line(
        [
          [-2, 0],
          [-1, -24],
        ],
        "#c58846",
        2,
      );
      if (type === 4) {
        for (let i = 0; i < 3; i++) {
          const w = 23 - i * 4,
            h = -14 - i * 15;
          b.poly(
            [
              [-w, h],
              [0, h - 37],
              [w, h],
              [w * 0.65, h - 1],
              [w * 0.64, h + 4],
              [0, h + 7],
              [-w * 0.55, h + 3],
              [-w * 0.52, h - 1],
            ],
            "#175e45",
            "#245b37",
          );
          b.poly(
            [
              [-w, h],
              [0, h - 37],
              [w * 0.77, h - 5],
              [6, h - 7],
              [1, h + 1],
              [-6, h - 3],
              [-14, h + 1],
            ],
            "#31864a",
          );
          b.poly(
            [
              [-w, h],
              [0, h - 37],
              [-3, h - 11],
              [-10, h - 6],
              [-11, h - 10],
            ],
            "#78b737",
          );
        }
      } else {
        bush(b, 0, -28, 21, type);
        bush(b, -9, -32, 15, type);
        bush(b, 10, -34, 13, type);
        bush(b, 0, -47, 17, type);
      }
    },
    s,
  );
}
export function flowers(b: Brush, x: number, y: number, seed = 1) {
  const rand = random(seed);
  b.diamond(x, y + 3, 34, "#775036", "#735234", 1.5);
  b.diamond(x, y, 34, "#458031", "#ffdfa0", 2);
  for (let i = 0; i < 30; i++) {
    const a = rand() * 28 - 14,
      d = rand() * 28 - 14;
    const u = x + a - d,
      v = y + (a + d) / 2 - 3;
    b.dot(u, v + 1, 3.8, "#326c36");
    b.dot(u - 1, v - 1, 3, "#86be38");
    b.dot(u, v - 3, 2 + rand(), ["#fffbcd", "#ff5f83", "#ffc028", "#f54831"][i % 4]);
    b.dot(u - 1, v - 4, 1, "#fff4a4");
  }
}
function shore(b: Brush, points: Point[], fill: string) {
  b.poly(points, fill);
  for (const [w, color] of [
    [24, "#508337"],
    [19, "#dbaf60"],
    [14, "#ffdf88"],
    [10, "#8fe7ce"],
    [6, "#52ced0"],
  ] as const)
    b.line(points, color, w);
}
function waterBody(b: Brush) {
  const left: Point[] = [],
    back: Point[] = [],
    lake: Point[] = [];
  for (let i = -1250; i <= 1250; i += 5) {
    const v = i / 19,
      u = i / 38;
    left.push([38 * (-15 + 1.9 * Math.sin(v * 0.37) + 1.8 * Math.cos(v * 0.21)), i]);
    back.push([i, 19 * (-19 + 1.6 * Math.cos(u * 0.45))]);
  }
  left.push([-2050, 1250], [-2050, -1250]);
  back.push([2050, -450], [2050, -1250], [-2050, -1250], [-2050, -400]);
  for (let i = 0; i <= 96; i++) {
    const a = (tau * i) / 96;
    lake.push([570 + 213 * Math.cos(a) + 5 * Math.sin(a * 6), 133 + 125 * Math.sin(a) + 5 * Math.cos(a * 4)]);
  }
  shore(b, back, "#33bdc9");
  shore(b, left, "#33bdc9");
  shore(b, lake, "#33bdc9");
  const rand = random(819);
  for (let i = 0; i < 9500; i++) {
    const x = rand() * 3400 - 1700,
      y = rand() * 1900 - 950;
    if (!water(unproject({ x, y }))) continue;
    b.oval(x, y, rand() * 12 + 1, rand() * 1.55 + 0.4, ["#aff4d8a0", "#1da8c580", "#e1feeb91"][i % 3]);
  }
}
export function pathTile(b: Brush, t: Tile, paths: Set<string>, linked: boolean) {
  const { x, y } = project(t);
  b.diamond(x, y, 38.8, linked ? "#f3cd87" : "#cbad87");
  const rand = random(93 * t.x + 786 * t.y);
  for (let i = 0; i < 15; i++) {
    const a = rand() * 30 - 15,
      d = rand() * 30 - 15;
    b.oval(x + a - d, y + (a + d) / 2, rand() * 2.4 + 0.6, 1, i % 2 ? "#dfb471" : "#ffe5a9");
  }
  for (const n of neighbors(t)) {
    const q = project(n),
      dx = Math.sign(q.x - x),
      dy = Math.sign(q.y - y);
    const edge = (inset: number): Point[] => [
      [x + dx * (38 - inset), y],
      [x, y + dy * (19 - inset / 2)],
    ];
    if (!paths.has(key(n))) {
      b.line(edge(0), "#906338", 4);
      b.line(edge(2), "#c79155", 3);
      b.line(edge(4), "#fff1ba", 2);
      for (let j = 1; j < 4; j++)
        b.line(
          [
            [x + (dx * 38 * j) / 4, y + dy * 19 * (1 - j / 4)],
            [x + (dx * 38 * j) / 4 - 2 * dx, y + dy * 19 * (1 - j / 4) - 1 * dy],
          ],
          "#9f6c42",
          1.2,
        );
    } else b.line(edge(0), "#d4a15f50", 1);
  }
}
export function landscape(sites: Site[], reached: Set<string>) {
  const canvas = document.createElement("canvas");
  canvas.width = 3600;
  canvas.height = 2060;
  const c = canvas.getContext("2d")!,
    b = new Brush(c);
  c.translate(1800, 1030);
  b.rect(-1800, -1030, 3600, 2060, "#8dcc4a");
  const woodland: { x: number; y: number; s: number; type: number }[] = [];
  for (let i = -53; i <= 53; i++)
    for (let j = -50; j <= 50; j++) {
      const t = { x: i, y: j },
        p = project(t);
      if (Math.abs(p.x) > 1800 || Math.abs(p.y) > 1060) continue;
      const { x, y } = p;
      const rand = random((i + 53) * 8726413 + (j + 50) * 357389);
      b.diamond(x, y, 38.5, ["#90cc4b", "#98d24f", "#8ccb47", "#93ce49", "#96d050"][Math.floor(rand() * 5)]);
      for (let k = 0; k < 19; k++) {
        const a = rand() * 37 - 18.5,
          d = rand() * 37 - 18.5;
        const u = x + a - d,
          v = y + (a + d) / 2;
        b.oval(u, v, rand() * 2.6 + 0.8, rand() + 0.45, k % 2 ? "#beea656e" : "#65ac387d");
        if (!k)
          b.line(
            [
              [u - 3, v - 2],
              [u, v],
              [u + 1, v - 4],
            ],
            "#589d35a0",
            1.3,
          );
      }
      if (water(t) || at(sites, t)) continue;
      const wild = !inside(t) || Math.max(Math.abs(i), Math.abs(j)) >= 10;
      const cover = wild ? 0.85 : Math.abs(x) > 350 || Math.abs(y) > 265 ? 0.47 : 0.1;
      if (rand() < cover) {
        for (let k = 0; k < (wild ? 2 : 1); k++) {
          woodland.push({
            x: x + rand() * 26 - 13,
            y: y + rand() * 12 - 6,
            s: 0.62 + rand() * 0.68,
            type: rand() < 0.3 ? 4 : rand() < 0.05 ? 3 : Math.floor(rand() * 3),
          });
        }
      } else if (rand() < 0.42) {
        for (let k = 0; k < 6; k++) {
          const u = x + rand() * 26 - 13,
            v = y + rand() * 10 - 5;
          b.dot(u, v + 1, 1.9, "#639337");
          b.dot(u, v - 1, 1.75, k % 2 ? "#fff9c8" : "#ffde3f");
        }
      }
    }
  waterBody(b);
  const rand = random(815);
  const paths = new Set(sites.filter((s) => s.kind === "path").map(key));
  for (const t of sites.filter((s) => s.kind === "path")) pathTile(b, t, paths, reached.has(key(t)));
  for (const s of sites) {
    const { x, y } = project(s);
    if (s.kind === "trees")
      woodland.push({ x, y, s: 1.05, type: 1 }, { x: x - 17, y: y + 5, s: 0.68, type: 0 });
    if (s.kind === "flowers") flowers(b, x, y, x + y);
    if (s.kind === "path" && key(s) !== key(gate) && rand() < 0.22) {
      const n = neighbors(s).find((t) => !at(sites, t) && !water(t));
      if (n) {
        const a = project(n);
        for (let k = -1; k <= 1; k++)
          bush(b, (a.x + x) / 2 + k * 10, (a.y + y) / 2 - k * 5 * Math.sign((a.x - x) * (a.y - y)), 8, 1);
      }
    }
  }
  const g = project(gate);
  woodland
    .sort((a, d) => a.y - d.y)
    .forEach((t) => {
      if (Math.abs(t.x - g.x) < 80 && t.y >= g.y && t.y < g.y + 80) return;
      const behind = unproject({ x: t.x, y: t.y - 29 });
      tree(b, t.x, t.y, paths.has(key(behind)) ? t.s * 0.55 : t.s, t.type);
    });
  return canvas;
}
