export type Point = [number, number];
export const tau = 2 * Math.PI;
export const ink = "#203a46",
  cream = "#fff4ca",
  red = "#f04437",
  gold = "#ffc532",
  teal = "#0d979c";
export const colors = [red, gold, "#2cb5e4", "#fb7654", "#8f59c5", "#21b689"];
export function random(seed: number) {
  let a = seed | 0;
  return () => {
    a = (Math.imul(1664525, a) + 1013904223) | 0;
    return (a >>> 0) / 4294967296;
  };
}
export class Brush {
  constructor(public c: CanvasRenderingContext2D) {
    c.lineJoin = "round";
    c.lineCap = "round";
  }
  local(x: number, y: number, draw: () => void, s = 1) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    draw();
    c.restore();
  }
  path(pts: Point[], close = false) {
    const c = this.c;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  }
  finish(fill: string, stroke = "", w = 1) {
    const c = this.c;
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  poly(pts: Point[], fill: string, stroke = "", w = 1) {
    this.path(pts, true);
    this.finish(fill, stroke, w);
  }
  line(pts: Point[], stroke: string, w = 1) {
    this.path(pts);
    this.finish("", stroke, w);
  }
  oval(x: number, y: number, rx: number, ry: number, fill: string, stroke = "", w = 1) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    this.finish(fill, stroke, w);
  }
  dot(x: number, y: number, r: number, fill: string, stroke = "", w = 1) {
    this.oval(x, y, r, r, fill, stroke, w);
  }
  rect(x: number, y: number, w: number, h: number, fill: string, stroke = "", r = 0, lw = 1) {
    this.c.beginPath();
    this.c.roundRect(x, y, w, h, r);
    this.finish(fill, stroke, lw);
  }
  diamond(x: number, y: number, w: number, fill: string, stroke = "", lw = 1) {
    this.poly(
      [
        [x - w, y],
        [x, y - w * 0.5],
        [x + w, y],
        [x, y + w * 0.5],
      ],
      fill,
      stroke,
      lw,
    );
  }
  shadow(x: number, y: number, w: number, h: number) {
    this.oval(x + w * 0.18, y + 3, w, h, "#20493446");
  }
  drum(x: number, y: number, w: number, h: number, depth: number, top: string, side: string, stroke = ink) {
    this.oval(x, y + depth, w, h, side, stroke, 1.6);
    this.rect(x - w, y, w * 2, depth, side);
    for (const d of [-1, 1])
      this.line(
        [
          [x + d * w, y],
          [x + d * w, y + depth],
        ],
        stroke,
        1.6,
      );
    this.oval(x, y, w, h, top, stroke, 1.6);
  }
  pole(x: number, y: number, h: number) {
    this.oval(x, y, 4, 2, ink);
    this.line(
      [
        [x, y],
        [x, y - h],
      ],
      ink,
      3.4,
    );
    this.line(
      [
        [x - 1, y - 2],
        [x - 1, y - h],
      ],
      cream,
      1.3,
    );
    this.poly(
      [
        [x, y - h],
        [x + 19, y - h + 4],
        [x + 13, y - h + 8],
        [x + 18, y - h + 12],
        [x, y - h + 11],
      ],
      red,
      "#a83131",
      1,
    );
    this.dot(x, y - h - 1, 2.6, gold, ink);
  }
}
