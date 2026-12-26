import { useEffect, useRef, type PointerEvent } from "react";
import { type Tile, type Park, type Site, at, pathRun } from "../game/grounds";
import { pick, scale, screenPoint, unproject, type Camera } from "./view";
import { render } from "./render";

type Props = {
  park: Park;
  tool: string;
  speed: number;
  population: number;
  queues: { id: string; wait: number }[];
  camera: Camera;
  move: (c: Camera) => void;
  onSelect: (p: Tile, s?: Site) => void;
  onPath: (run: Tile[]) => void;
  cancel: () => void;
};
export function ParkMap(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const drag = useRef<{ point: Tile; from: Tile; cam: Camera; moved: boolean } | null>(null);
  const hover = useRef<Tile | null>(null);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d")!;
    let frame = 0,
      last = 0,
      time = 0;
    let prior: Props | undefined,
      lastHover: Tile | null = null,
      lastDrag: typeof drag.current = null;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      const { park, tool, speed, population, camera } = latest.current;
      time += (Math.min(80, now - last) * speed) / 1000;
      last = now;
      const width = c.clientWidth,
        height = c.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(width * ratio) || c.height !== Math.round(height * ratio)) {
        c.width = Math.round(width * ratio);
        c.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      } else if (
        !speed &&
        prior === latest.current &&
        (!tool || (lastHover === hover.current && lastDrag === drag.current))
      )
        return;
      prior = latest.current;
      lastHover = hover.current;
      lastDrag = drag.current;
      render(ctx, {
        park,
        tool,
        time,
        population,
        queues: latest.current.queues,
        camera,
        width,
        height,
        hover: hover.current,
        paving: drag.current?.from,
      });
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  function world(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return screenPoint(
      { x: e.clientX - rect.left, y: e.clientY - rect.top },
      rect.width,
      rect.height,
      props.camera,
    );
  }
  return (
    <canvas
      ref={canvas}
      aria-label="Interactive park. Drag to pan, scroll to zoom, click a ride to inspect."
      onContextMenu={(e) => {
        e.preventDefault();
        props.cancel();
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        hover.current = unproject(world(e));
        drag.current = {
          from: hover.current,
          point: { x: e.clientX, y: e.clientY },
          cam: props.camera,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        hover.current = unproject(world(e));
        const start = drag.current;
        if (!start) return;
        const dx = e.clientX - start.point.x,
          dy = e.clientY - start.point.y;
        if (Math.hypot(dx, dy) < 5 && !start.moved) return;
        start.moved = true;
        if (props.tool === "path") return;
        const z = scale(e.currentTarget.clientWidth, e.currentTarget.clientHeight, start.cam.zoom);
        props.move({ ...start.cam, x: start.cam.x + dx / z, y: start.cam.y + dy / z });
      }}
      onPointerLeave={() => (hover.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onPointerUp={(e) => {
        const start = drag.current;
        drag.current = null;
        if (!start) return;
        if (props.tool === "path") {
          props.onPath(pathRun(start.from, unproject(world(e))));
          return;
        }
        if (start.moved) return;
        const point = world(e),
          p = unproject(point);
        props.onSelect(p, pick(props.park, point) ?? at(props.park.sites, p));
      }}
      onWheel={(e) => props.move({ ...props.camera, zoom: props.camera.zoom * Math.exp(-e.deltaY * 0.002) })}
    />
  );
}
