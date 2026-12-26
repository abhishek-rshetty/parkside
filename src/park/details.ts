import { Brush, ink, cream, gold, colors, red, teal, tau, type Point } from "./paint";

export function kiosk(b: Brush, ice: boolean) {
  const color = ice ? "#f0608d" : red,
    dark = ice ? "#ab3e71" : "#b43b23";
  b.shadow(0, 2, 35, 14);
  b.poly(
    [
      [-29, -34],
      [29, -34],
      [29, 1],
      [0, 15],
      [-29, 1],
    ],
    cream,
    ink,
    2,
  );
  b.poly(
    [
      [0, -20],
      [29, -34],
      [29, 1],
      [0, 15],
    ],
    dark,
    ink,
    1.6,
  );
  b.poly(
    [
      [-28, -13],
      [0, 0],
      [0, 14],
      [-28, 1],
    ],
    color,
    ink,
    1.4,
  );
  for (const d of [-1, 1]) {
    b.poly(
      [
        [d * 4, -17],
        [d * 25, -27],
        [d * 25, -14],
        [d * 4, -4],
      ],
      "#284657",
      ink,
      2,
    );
    b.poly(
      [
        [0, -4],
        [d * 30, -18],
        [d * 36, -15],
        [d * 4, 1],
      ],
      gold,
      ink,
      1.4,
    );
    for (let j = 0; j < 5; j++) {
      const x = d * j * 6.7,
        y = -22 - j * 3.25;
      b.poly(
        [
          [x, y],
          [x + d * 6.7, y - 3.25],
          [x + d * 5 - 3 * d, -45 - j * 2.5],
          [x - 4 * d, -42 - j * 2.5],
        ],
        j % 2 ? color : cream,
        ink,
        0.9,
      );
      b.oval(x + d * 3, y, 4, 4, j % 2 ? color : cream, ink, 0.9);
    }
  }
  b.diamond(0, -48, 27, color, ink, 1.5);
  if (ice) {
    b.poly(
      [
        [-9, -57],
        [9, -57],
        [0, -39],
      ],
      "#ffa83e",
      ink,
      1.7,
    );
    b.dot(-5, -59, 8, cream, ink, 1.6);
    b.dot(5, -59, 8, "#fa87ac", ink, 1.6);
    b.dot(0, -68, 7, "#88e4c6", ink, 1.6);
    b.dot(0, -76, 3, red, ink);
  } else {
    b.rect(-16, -53, 32, 8, "#ee912a", ink, 4, 1.5);
    b.rect(-18, -60, 36, 9, "#754024", ink, 4, 1.7);
    b.poly(
      [
        [-18, -62],
        [18, -62],
        [10, -54],
        [3, -58],
        [-5, -54],
      ],
      "#99d036",
      ink,
    );
    b.rect(-17, -71, 34, 12, "#ffad38", ink, 6, 1.8);
    for (const x of [-8, -2, 7]) b.dot(x, -67, 1.4, cream);
  }
}
export function fountain(b: Brush, t: number) {
  b.shadow(0, 3, 42, 16);
  b.drum(0, -4, 40, 18, 6, cream, "#ca926e");
  b.oval(0, -4, 35, 14, "#39cfe7", "#438799", 2);
  b.oval(0, -4, 27, 10, "", "#91fffd", 2);
  b.rect(-5, -34, 10, 32, cream, ink, 3);
  b.drum(0, -28, 18, 8, 4, "#4cd6f2", "#ffc56d");
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    const x = 27 * Math.cos(a),
      y = -5 + Math.sin(a) * 10;
    b.c.beginPath();
    b.c.moveTo(0, -29);
    b.c.quadraticCurveTo(x, -45, x, y);
    b.finish("", "#d8ffff", 2);
    b.dot(x, y + Math.sin(t * 5 + i) * 2, 2.5, "white");
    b.dot(Math.cos(a) * 6, -41 + Math.sin(t * 4 + i) * 8, 2, "#f6fffe");
  }
  b.line(
    [
      [0, -30],
      [0, -53],
    ],
    "#89ecff",
    5,
  );
  b.line(
    [
      [0, -31],
      [0, -55],
    ],
    "#e0ffff",
    2,
  );
}
export function entrance(b: Brush) {
  b.shadow(0, 3, 79, 20);
  for (const d of [-1, 1]) {
    const x = d * 48;
    b.rect(x - 14, -55, 28, 56, "#ef9a48", ink, 3, 2);
    b.rect(x - 10, -52, 17, 52, cream);
    b.rect(x - 8, -34, 16, 23, teal, ink, 2, 1.6);
    b.rect(x - 16, -10, 32, 12, red, ink, 2, 1.8);
    b.poly(
      [
        [x - 21, -48],
        [x, -80],
        [x + 21, -48],
      ],
      red,
      ink,
      2,
    );
    b.poly(
      [
        [x - 16, -50],
        [x, -76],
        [x - 4, -50],
      ],
      "#ffa443",
    );
    b.pole(x, -77, 21);
  }
  const arch = (y: number): Point[] =>
    Array.from({ length: 25 }, (_, i) => [(i - 12) * 4, y + 19 * (i / 12 - 1) ** 2]);
  b.line(arch(-54), ink, 24);
  b.line(arch(-54), gold, 20);
  b.line(arch(-54), red, 15);
  for (const [x, y] of arch(-54).filter((_, i) => i % 2 === 0)) b.dot(x, y - 7, 1.9, "#fff9b6");
  b.c.textAlign = "center";
  b.c.fillStyle = cream;
  b.c.font = "bold 13px sans-serif";
  b.c.fillText("P A R K", 0, -48);
}
export function lamp(b: Brush, x: number, y: number) {
  b.oval(x + 3, y, 7, 2, "#43512873");
  b.line(
    [
      [x, y],
      [x, y - 25],
    ],
    ink,
    3.4,
  );
  b.rect(x - 3, y - 6, 6, 7, ink);
  b.rect(x - 4, y - 31, 8, 9, "#ffec85", ink, 2, 1.6);
  b.poly(
    [
      [x - 6, y - 31],
      [x, y - 37],
      [x + 6, y - 31],
    ],
    "#345568",
    ink,
  );
}
export function guest(b: Brush, x: number, y: number, i: number, t: number) {
  const stride = Math.sin(t * 8 + i) * 2.1,
    coat = colors[i % 6],
    skin = ["#ffbc80", "#d08756", "#9e5331", "#f6a06a"][i % 4];
  b.oval(x + 2, y + 1, 5, 2.2, "#53352768");
  b.line(
    [
      [x - 1, y - 5],
      [x - 1.6 + stride, y],
    ],
    ink,
    2.2,
  );
  b.line(
    [
      [x + 1, y - 5],
      [x + 1.6 - stride, y],
    ],
    ink,
    2.2,
  );
  y -= Math.abs(stride) * 0.4;
  b.rect(x - 3.6, y - 12, 7.2, 8, coat, "#473937", 2, 1.25);
  b.line(
    [
      [x - 3.5, y - 9],
      [x - 4.5, y - 6],
    ],
    skin,
    2.2,
  );
  b.dot(x, y - 14.3, 4.4, skin, "#483231", 1.05);
  b.oval(x - 0.6, y - 16.5, 4.5, 2.8, i % 5 === 1 ? "#eab349" : "#52332b");
  if (i % 3 === 0) b.rect(x - 4.8, y - 19, 10.8, 4, coat, ink, 2);
  if (i % 13 === 0) {
    const u = x + 8 + Math.sin(t * 2 + i) * 3;
    b.line(
      [
        [x + 3, y - 8],
        [u, y - 31],
      ],
      "#615557",
      0.9,
    );
    b.oval(u, y - 35, 5.5, 7, colors[(i + 1) % 6], ink, 1.1);
    b.dot(u - 2, y - 37, 1.5, cream);
  }
}

export function ducks(b: Brush, t: number, x: number, y: number) {
  const phase = t * 0.12,
    dir = Math.cos(phase) > 0 ? 1 : -1;
  b.local(x + Math.sin(phase) * 48, y + Math.cos(phase) * 13, () => {
    b.c.scale(dir, 1);
    for (let i = 0; i < 4; i++)
      b.local(
        -i * 20,
        (i % 2) * 7 + Math.sin(t * 2 + i) * 2,
        () => {
          b.oval(-3, 3, 15, 4, "", "#adf5eb", 1.7);
          b.oval(0, 0, 10, 5, i ? gold : cream, "#455743", 1.1);
          b.dot(6, -6, 5, i ? gold : "#197451", "#435744", 1);
          b.dot(8, -7, 1, ink);
          b.poly(
            [
              [10, -6],
              [16, -4],
              [10, -3],
            ],
            "#ed8d22",
            "#ad5717",
            0.8,
          );
        },
        i ? 0.7 : 1,
      );
  });
}
