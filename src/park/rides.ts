import { Brush, colors, cream, gold, ink, red, tau, teal, type Point } from "./paint";
import { bush, tree } from "./landscape";

function beam(b: Brush, points: Point[], width = 6, color = "#3eabb7") {
  b.line(points, ink, width + 2.8);
  b.line(points, color, width);
  b.line(
    points.map(([x, y]) => [x - 1.3, y - 1.5]),
    "#fff7da",
    width * 0.28,
  );
}
function bulbs(b: Brush, x: number, y: number, w: number, h: number, n: number) {
  for (let i = 0; i < n; ++i) {
    const a = (i * tau) / n;
    b.dot(x + Math.cos(a) * w, y + Math.sin(a) * h, 2.2, "#fff9ab", "#b86823", 0.7);
  }
}
function platform(b: Brush, r: number) {
  b.shadow(0, 1, r * 1.12, r * 0.5);
  b.drum(0, -6, r, r * 0.45, 6, "#f6d899", "#b87746", "#754117");
  b.oval(0, -6, r - 5, r * 0.45 - 3, "#e2b577", cream, 2);
}
export function wheel(b: Brush, t: number) {
  platform(b, 99);
  b.local(0, -128, () => {
    const p = (a: number, r = 1, offset = 0): Point => [
      91 * Math.cos(a) * r + offset,
      (Math.sin(a) * 105 + Math.cos(a) * 26) * r - offset * 0.4,
    ];
    const ring = (r: number, o: number) => Array.from({ length: 81 }, (_, i) => p((i * tau) / 80, r, o));
    beam(
      b,
      [
        [-74, 125],
        [8, -3],
        [87, 118],
      ],
      10,
      teal,
    );
    for (const d of [9, 0]) {
      b.line(ring(1, d), ink, 7);
      b.line(ring(1, d), d ? "#aa362d" : red, 4.5);
      b.line(ring(0.85, d), ink, 4);
      b.line(ring(0.85, d), cream, 2);
      for (let i = 0; i < 16; i++) {
        const a = t * 0.16 + (i * tau) / 16;
        b.line([p(a, 1, d), p(a + tau / 32, 0.85, d), p(a + tau / 16, 1, d)], d ? "#90412b" : "#fdac30", 2.5);
        b.line([p(a, 0, d), p(a, 0.99, d)], d ? "#276678" : "#f8f0c6", d ? 3.5 : 2.5);
        if (!d) b.line([p(a, 0), p(a + tau / 32, 0.85)], "#3f7c8a", 1.2);
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = t * 0.16 + (i * tau) / 16,
        [x, y] = p(a);
      b.local(x, y, () => {
        const color = colors[i % 4];
        b.dot(0, 0, 4.5, gold, ink, 1.5);
        b.rect(-9, 5, 18, 16, cream, ink, 3, 2);
        b.rect(-7, 7, 14, 7, "#244961", ink, 2);
        b.rect(-8, 14, 16, 8, color, ink, 2, 1.2);
        b.rect(-11, 3, 22, 5, color, ink, 2, 1.4);
        b.line(
          [
            [-7, 4],
            [4, 4],
          ],
          "#fff5cc",
          1.3,
        );
        b.dot(-4, 11, 2.4, "#efb577");
        b.dot(3, 11, 2.5, "#eb9463");
        b.line(
          [
            [0, 7],
            [0, 14],
          ],
          cream,
          1.3,
        );
      });
    }
    beam(
      b,
      [
        [-85, 135],
        [-8, 2],
        [59, 147],
      ],
      11,
      "#318fac",
    );
    beam(
      b,
      [
        [-63, 99],
        [32, 115],
      ],
      5,
    );
    for (const [x, y] of [
      [-84, 135],
      [59, 147],
    ])
      b.drum(x, y - 4, 10, 4, 4, cream, "#b57d54");
    b.dot(-6, 1, 21, red, ink, 2.8);
    b.dot(-6, 1, 16, gold, cream, 2.5);
    b.dot(-6, 1, 10, "#1897ae", ink, 2);
    b.dot(-6, 1, 5, cream);
  });
  for (const d of [-1, 1]) bush(b, d * 86, 12, 13, 0);
}

type Knot = [number, number, number];
const track: Knot[] = [
  [-169, -22, 23],
  [-138, -58, 69],
  [-80, -78, 116],
  [-38, -82, 107],
  [24, -71, 30],
  [74, -63, 17],
  [133, -40, 72],
  [176, -13, 71],
  [193, 17, 32],
  [152, 45, 19],
  [94, 54, 32],
  [37, 51, 87],
  [-7, 52, 95],
  [-68, 56, 35],
  [-104, 46, 20],
  [-142, 27, 29],
  [-125, 8, 44],
  [-61, -7, 31],
  [11, -12, 19],
  [80, 0, 28],
  [119, 13, 22],
  [94, 24, 14],
  [21, 25, 15],
  [-91, 18, 14],
  [-156, 12, 14],
  [-180, -2, 16],
];
function spline(points: Knot[], u: number): Knot {
  const n = points.length,
    i = Math.floor(u),
    f = u - i;
  const value = (j: number) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(n + i + k) % n][j]);
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  };
  return [value(0), value(1), value(2)];
}
export function coaster(b: Brush, t: number, mega = false, train = false, water = false) {
  const paint = mega ? "#915ddc" : water ? "#0c9cdf" : train ? "#71452f" : "#ef3d2d";
  const rail = (u: number): Knot => {
    const [x, y, h] = spline(track, u);
    return [x, y, train ? 5 : water ? h * 0.55 : mega ? h * 1.3 : h];
  };
  const point = (u: number, d = 0): Point => {
    const [x, y, h] = rail(u);
    return [x, y - h + d];
  };
  const n = track.length;
  if (train || water) b.c.scale(0.68, 0.68);
  b.shadow(0, -6, 189, 65);
  b.oval(0, -12, 182, 68, water ? "#50cfea" : "#83be3d", "#649137", 3);
  for (let i = 0; i < n; i += 0.5) {
    const [x, y, h] = rail(i),
      [x2, y2, h2] = rail(i + 0.5);
    if (!train) {
      b.oval(x + 6, y, 11, 4, "#39503966");
      b.drum(x, y - 2, 6, 3, 3, cream, "#917755");
      if (h > 40) {
        b.line(
          [
            [x, y - 3],
            [x2, y2 - h2 + 6],
            [x2, y2 - 3],
            [x, y - h + 6],
          ],
          "#26626d",
          2.2,
        );
        b.line(
          [
            [x, y - h * 0.54],
            [x2, y2 - h2 * 0.54],
          ],
          "#174758",
          3,
        );
      }
      beam(
        b,
        [
          [x, y - 4],
          [x, y - h + 3],
        ],
        4,
        "#4e9e9c",
      );
    }
  }
  for (const [x, y] of [
    [-94, -30],
    [134, -19],
    [31, 4],
    [-32, 25],
    [-151, 11],
    [65, -42],
  ])
    tree(b, x, y, 0.62, 4);
  function segment(a: number, end: number) {
    const pts: Point[] = [];
    for (let j = a * 12; j <= end * 12; j++) pts.push(point(j / 12));
    const lower = pts.map(([x, y]): Point => [x, y + 9]);
    b.line(lower, ink, 6);
    b.line(lower, paint, 3.6);
    for (let j = a * 6; j <= end * 6; j++) {
      const [x, y] = point(j / 6);
      b.line(
        [
          [x, y - 2],
          [x + 1, y + 10],
        ],
        "#742e26",
        3.8,
      );
      b.line(
        [
          [x, y],
          [x + 1, y + 8],
        ],
        cream,
        1.9,
      );
    }
    b.line(pts, ink, 6.6);
    b.line(pts, paint, 4.3);
    b.line(
      pts.map(([x, y]) => [x, y - 1.8]),
      train ? "#f2cf8d" : "#ffae5b",
      1.4,
    );
    if (water) b.line(pts, "#aaf1fa", 5);
    for (let k = 4; k >= 0; k--) {
      const u = (n + t * 1.4 - k * 0.305) % n;
      if (u < a || u >= end) continue;
      const [x, y] = point(u),
        [v, w] = point(u + 0.02);
      b.local(x, y, () => {
        let angle = Math.atan2(w - y, v - x);
        if (Math.abs(angle) > Math.PI / 2) angle += Math.PI;
        b.c.rotate(angle);
        b.dot(-5, -3, 3.5, ink);
        b.dot(5, -3, 3.5, ink);
        b.rect(-7, -16, 14, 10, "#104253", ink, 2);
        b.dot(0, -17, 4.4, "#ffb879", ink, 1.5);
        b.rect(-4, -22, 8, 4, "#513631", ink, 2);
        b.rect(-9, -13, 18, 9, k === 0 ? red : gold, ink, 2, 1.7);
        b.line(
          [
            [-7, -11],
            [6, -11],
          ],
          cream,
          1.8,
        );
      });
    }
  }
  segment(0, 8);
  segment(16, 26);
  segment(8, 16);
  for (let i = -2; i <= 2; i++) bush(b, i * 18 - 55, 69 - Math.abs(i) * 2, 11, i % 2 ? 0 : 1);
  b.pole(121, 45, 60);
}
function canopy(b: Brush, y: number, r: number, h: number, col: string, alt: string, t: number) {
  const n = 20;
  const edge = (i: number): Point => [
    Math.cos((i * tau) / n + t) * r,
    y + Math.sin((i * tau) / n + t) * r * 0.32,
  ];
  const panels = Array.from({ length: n }, (_, i) => i).sort((i, j) => edge(i + 0.5)[1] - edge(j + 0.5)[1]);
  for (const i of panels) {
    const a = edge(i),
      d = edge(i + 1),
      color = i % 2 ? col : alt;
    b.poly([[0, y - h], a, d], color, "#773b2d", 0.85);
    if (edge(i + 0.5)[1] >= y) {
      const c = b.c;
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...d);
      c.quadraticCurveTo((a[0] + d[0]) / 2, (a[1] + d[1]) / 2 + 18, ...a);
      b.finish(color, ink, 1.5);
      b.dot(a[0], a[1] + 2, 2, gold, ink, 0.7);
    }
  }
  b.dot(0, y - h, 6, gold, ink, 1.8);
}
export function carousel(b: Brush, t: number) {
  platform(b, 83);
  b.drum(0, -11, 73, 30, 7, cream, "#d8342d");
  bulbs(b, 0, -7, 71, 28, 30);
  b.rect(-15, -85, 30, 77, red, ink, 3, 2);
  b.rect(-8, -77, 16, 64, gold, ink, 2);
  for (let i = 0; i < 10; i++) {
    const a = t * 0.49 + (i * tau) / 10,
      x = 58 * Math.cos(a),
      y = 24 * Math.sin(a) - 13;
    b.line(
      [
        [x, y],
        [x, y - 59],
      ],
      ink,
      3.5,
    );
    b.line(
      [
        [x, y],
        [x, y - 59],
      ],
      gold,
      1.9,
    );
    b.local(x, y - 13 + 3 * Math.cos(t * 2 + i), () => {
      b.c.scale(Math.sin(a) > 0 ? -1 : 1, 1);
      const color = i % 2 ? cream : "#f29547";
      for (const d of [-1, 1])
        b.line(
          [
            [d * 6, 0],
            [d * 10, 7],
            [d * 12, 7],
          ],
          "#793930",
          3.3,
        );
      b.oval(0, 0, 11, 5.5, color, "#71452e", 1.4);
      b.poly(
        [
          [4, 1],
          [6, -13],
          [10, -16],
          [11, -12],
          [17, -9],
          [16, -5],
          [11, -6],
          [10, 1],
        ],
        color,
        "#71452e",
        1.4,
      );
      b.dot(11, -10, 1.1, ink);
      b.rect(-5, -6, 9, 6, colors[(i + 2) % 6], ink, 1);
    });
  }
  b.drum(0, -72, 78, 25, 7, gold, "#c4402d");
  canopy(b, -77, 82, 43, red, cream, t * 0.07);
  b.pole(0, -122, 25);
}
export function swing(b: Brush, t: number, drop = false) {
  platform(b, 72);
  const h = drop ? 204 : 105;
  beam(
    b,
    [
      [0, -8],
      [0, -h],
    ],
    20,
    "#ee763b",
  );
  for (let y = 18; y < h; y += 16) b.rect(-9, -y, 18, 5, gold, ink);
  if (drop) {
    b.pole(0, -h, 29);
    const y = -28 - (0.5 + 0.5 * Math.sin(t * 1.6)) ** 0.35 * 155;
    b.drum(0, y, 39, 17, 11, gold, red);
    for (let i = 0; i <= 8; i++) {
      const a = (tau * i) / 16;
      b.dot(Math.cos(a) * 32, y + Math.sin(a) * 13 - 3, 5, "#e9955a", ink);
    }
    return;
  }
  const chairs = (front: boolean) => {
    for (let i = 0; i < 12; i++) {
      const a = t * 1.15 + (i * tau) / 12;
      if (Math.sin(a) >= 0 !== front) continue;
      const x = Math.cos(a) * 86,
        y = Math.sin(a) * 34 - 51;
      for (const d of [-1, 1])
        b.line(
          [
            [Math.cos(a) * 47 + d * 3, Math.sin(a) * 18 - h],
            [x + d * 4, y],
          ],
          ink,
          1.55,
        );
      b.dot(x, y - 8, 4.4, "#f5ae6b", ink, 1.4);
      b.rect(x - 7, y - 5, 14, 10, colors[i % 6], ink, 2, 1.7);
      b.line(
        [
          [x - 3, y + 5],
          [x - 2, y + 9],
        ],
        ink,
        2,
      );
    }
  };
  chairs(false);
  b.drum(0, -h, 55, 21, 7, "#33afb9", gold);
  chairs(true);
  canopy(b, -h - 3, 58, 31, "#168bae", gold, t * 0.32);
  b.pole(0, -h - 35, 20);
}
