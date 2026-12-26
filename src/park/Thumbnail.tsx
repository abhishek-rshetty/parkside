import { useEffect, useRef } from "react";
import { Brush } from "./paint";
import { object } from "./render";

export function Thumbnail({ kind }: { kind: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    const [scale, base] = kind.includes("coaster")
      ? [0.29, 84]
      : kind === "ferris_wheel"
        ? [0.39, 99]
        : kind === "drop_tower"
          ? [0.44, 103]
          : kind === "mini_train" || kind === "water_ride"
            ? [0.42, 74]
            : kind === "carousel" || kind === "swing_ride"
              ? [0.55, 88]
              : [1.1, 93];
    ctx.clearRect(0, 0, 120, 120);
    const b = new Brush(ctx);
    b.local(60, base, () => object(b, kind, 0), scale);
  }, [kind]);
  return <canvas ref={ref} width={120} height={120} className="thumbnail" aria-hidden="true" />;
}
