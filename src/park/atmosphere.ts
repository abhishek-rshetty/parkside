import { eventAt, shift } from "../game/events";
import type { Scene } from "./view";
import { Brush, cream, ink, random, colors } from "./paint";

export function atmosphere(b: Brush, s: Scene) {
  const rule = eventAt(s.park).rule;
  const { width: w, height: h, time: t } = s;
  const rand = random(42);
  if (rule === "market" || rule === "late") {
    b.rect(0, 0, w, h, rule === "market" ? "#2a23565e" : "#ed854d27");
  }
  if (rule === "heat") b.rect(0, 0, w, h, "#ffba4323");
  if (rule === "service") {
    b.rect(0, 0, w, h, "#28486836");
    for (let i = 0; i < (w * h) / 4100; i++) {
      const x = (rand() * w + w - ((t * 36) % w)) % w,
        y = (rand() * h + t * 255) % h;
      b.line(
        [
          [x, y],
          [x - 3, y + 13],
        ],
        "#e3f7ff98",
        1.3,
      );
    }
  }
  if (shift(s.park).perk === "Parade" || rule === "birthday") {
    for (let i = 0; i < 65; i++) {
      const x = rand() * w + Math.sin(i + t * 2) * 19,
        y = (rand() * h + t * 66) % h;
      b.rect(x, y, 3, Math.cos(t * 4 + i) * 3 + 4, colors[i % colors.length]);
    }
  }
}

export function placard(b: Brush, x: number, y: number, text: string, alert: boolean) {
  const ctx = b.c;
  ctx.font = "900 12px Nunito, sans-serif";
  ctx.textAlign = "center";
  const width = ctx.measureText(text).width + 17;
  b.rect(x - width / 2, y - 13, width, 23, alert ? "#af432f" : ink, cream, 9, 1.7);
  ctx.fillStyle = cream;
  ctx.fillText(text, x, y + 3);
}
