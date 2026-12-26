import { useEffect, useState } from "react";
import {
  eventAt,
  jobs,
  perks,
  settings,
  shift,
  setPace,
  deploy,
  usePerk,
  shiftIndex,
  withShift,
  type Perk,
  type Job,
} from "../game/events";
import type { Park } from "../game/grounds";
import type { previewShift } from "../game/shifts";
import { formatMoney as money, formatNumber as number } from "../utils/format";
import { Icon } from "./Icon";
import { project, scale, type Camera } from "./view";

type Stats = ReturnType<typeof previewShift>;
type LiveProps = { park: Park; current: Stats };
type Actions = LiveProps & { apply: (action: (p: Park) => Park, message?: string) => boolean };

export function LiveCard({ park, current, open }: LiveProps & { open: () => void }) {
  const { daysLeft, event, met, bounty, queues } = current;
  const live = shift(park);
  return (
    <button
      className={"box liveCard" + (met ? " achieved" : "")}
      onClick={open}
      aria-label={"Live event · " + event.name}
    >
      <span className="strip">
        <b>{met ? "✓ Ready" : "Live event"}</b>
        <span>
          {daysLeft} {daysLeft === 1 ? "day" : "days"} left
        </span>
      </span>
      <span className="eventBody">
        <Icon name={event.icon} />
        <span>
          <strong>{event.name}</strong>
          <small>{!queues.length ? "Open a connected ride to join in." : event.goal}</small>
        </span>
      </span>
      <span className="payout">
        <b>{money(bounty)} bonus</b>
        <span>
          {live.balloons}/3 <Icon name="balloon" />
        </span>
        <em>{met ? "Review" : "Play"} ›</em>
      </span>
    </button>
  );
}
export function RideControls({ park, current, id, apply }: Actions & { id: string }) {
  const { mode, job, wear, next, repair } = settings(park, id);
  const queue = current.queues.find((q) => q.id === id);
  if (!queue) return null;
  return (
    <div className="rideControls">
      <div className="wear">
        <span>{queue.wait} min wait</span>
        <span className={next >= 75 ? "urgent" : ""}>
          Wear {wear}% → {next}%
        </span>
      </div>
      <div className="group">
        {(["Gentle", "Regular", "Turbo"] as const).map((m) => (
          <button
            key={m}
            className={mode === m ? "active" : ""}
            onClick={() => apply((p) => setPace(p, id, m))}
          >
            {m}
          </button>
        ))}
      </div>
      <small>
        {mode === "Gentle"
          ? "Slower cycles improve ratings and reduce wear."
          : mode === "Turbo"
            ? "Faster cycles boost demand but add 27 wear."
            : "Steady appeal and 10 wear per shift."}
      </small>
      <h3>One crew this shift</h3>
      <div className="group">
        {(Object.keys(jobs) as Job[]).map((j) => (
          <button
            key={j}
            className={job === j ? "active" : ""}
            onClick={() => apply((p) => (job === j ? withShift(p, { crew: undefined }) : deploy(p, id, j)))}
          >
            {j}
          </button>
        ))}
      </div>
      <small>{job ? jobs[job] : "Host draws visitors. Dispatch cuts waits. Service reduces wear."}</small>
      {repair && <strong className="urgent">Repair due at closing. Assign Service to avoid the bill.</strong>}
    </div>
  );
}
export function LivePanel({
  park,
  current,
  apply,
  open,
  finish,
  close,
}: Actions & { open: (name: string) => void; finish: () => void; close: () => void }) {
  const { event, met, bounty, report, queues, daysLeft } = current;
  const live = shift(park);
  const [choice, choose] = useState("");
  const [initialRide] = useState(() => [...queues].sort((a, b) => b.wait - a.wait)[0]?.id);
  const id =
    [choice, live.crew?.ride, initialRide].find((candidate) => queues.some((q) => q.id === candidate)) ??
    queues[0]?.id;
  return (
    <>
      <div className="shiftHead">
        <Icon name={event.icon} />
        <span>
          {event.name}
          <small>
            {daysLeft} {daysLeft === 1 ? "day" : "days"} left · {Math.round(event.demand * 100)}% demand
          </small>
        </span>
        <button aria-label="Fan rewards" className="fanShortcut" onClick={() => open("Fan rewards")}>
          {live.fans} ★
        </button>
      </div>
      <div className={"request" + (met ? " done" : "")}>
        <strong>{met ? "✓ Ready for " + money(bounty) : event.goal}</strong>
        <small>{met ? event.goal : event.detail}</small>
      </div>
      {!queues.length ? (
        <button
          onClick={() => open(!park.open ? "Manage" : park.activeRides.length ? "Attractions" : "Rides")}
        >
          {!park.open
            ? "Open the park"
            : park.activeRides.length
              ? "Check idle rides"
              : "Build your first ride"}{" "}
          ›
        </button>
      ) : (
        <>
          {event.rule === "locals" && park.ticketPrice !== 10 && (
            <button onClick={() => open("Manage")}>Change admission · {money(park.ticketPrice)} ›</button>
          )}
          {(event.rule === "heat" || event.rule === "garden") && !met && (
            <button onClick={() => open("Scenery")}>Choose scenery ›</button>
          )}
          {event.rule === "market" && !met && <button onClick={() => open("Shops")}>Choose a stall ›</button>}
          {(event.rule === "birthday" || event.rule === "late") && !met && (
            <button onClick={close}>Find striped balloons · {live.balloons}/3</button>
          )}
          <select aria-label="Choose ride for crew" value={id} onChange={(e) => choose(e.target.value)}>
            {queues.map((q, i) => (
              <option key={q.id} value={q.id}>
                {i + 1}. {q.name} · {q.wait} min{q.id === live.crew?.ride ? " · " + live.crew.job : ""}
              </option>
            ))}
          </select>
          {id && <RideControls {...{ park, current, apply, id }} />}
        </>
      )}
      {(queues.length > 0 || live.bus) && (
        <button
          className={"booking" + (live.bus ? " booked" : "")}
          aria-pressed={!!live.bus}
          onClick={() => apply((p) => withShift(p, { bus: !live.bus }))}
        >
          <strong>
            {live.bus ? "Bus booked" : "Take a tour bus"} ·{" "}
            {live.bus ? money(report.busFee ?? 0) : "+35% demand"}
          </strong>
          <small>
            {live.bus ? "Tap to cancel. Longest wait " + current.maxWait + " min. " : ""}Keep waits at 18 min
            or less for ₹3,500. If a queue runs longer or the park has no guests, pay ₹8,500.
          </small>
        </button>
      )}
      <div className="closeShift">
        <div className="shiftSummary">
          <b>{number(report.visitors)} guests</b>
          <b>{money(report.netProfit)} net</b>
        </div>
        <button className="primary" onClick={finish}>
          Finish shift{met ? " · collect " + money(bounty) : ""}
        </button>
      </div>
      <small>
        Next up · {eventAt(park, 1).name}. Ride speeds carry over. Crew assignments and bus bookings last one
        shift.
      </small>
      <button onClick={() => open("Fan rewards")}>
        Fan rewards · {live.fans} {live.fans === 1 ? "point" : "points"} · {live.streak} in a row ›
      </button>
      <p>Each returned balloon earns ₹500 at closing. Catch all three for one extra fan point.</p>
      {live.last && (
        <>
          <h3>Last shift · {live.last.name}</h3>
          <p>
            {live.last.met ? "Request met" : "Request missed"} · {money(live.last.reward)} in bonuses ·{" "}
            {money(live.last.profit)} net
          </p>
        </>
      )}
    </>
  );
}
export function FanPanel({ park, apply, open }: Actions & { open: (s: string) => void }) {
  const live = shift(park);
  return (
    <>
      <h3>
        {live.fans} fan points · {live.streak} in a row
      </h3>
      <p>
        Earn a point for each guest request and another for returning all three balloons. Consecutive requests
        raise the next bonus by ₹1,500, up to ₹12,000.
      </p>
      <p>Spend 3 points for one special this shift. Unused points carry over.</p>
      {(Object.keys(perks) as Perk[]).map((perk) => (
        <button
          key={perk}
          className={live.perk === perk ? "active" : ""}
          disabled={!!live.perk || live.fans < 3}
          onClick={() => apply((p) => usePerk(p, perk), perk + " booked")}
        >
          {perk}
          {live.perk === perk ? " · Active" : " · 3 points"}
          <small>{perks[perk]}</small>
        </button>
      ))}
      <button onClick={() => open("Park live")}>Back to live event</button>
    </>
  );
}

// Pin the collectible to an accessible footpath, including on tiny starter plots.
export function Balloon({
  park,
  camera,
  paths,
  grab,
  paused,
}: {
  park: Park;
  camera: Camera;
  paths: Set<string>;
  grab: () => void;
  paused: boolean;
}) {
  const [viewport, resize] = useState(() => [window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const onResize = () => resize([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const [w, h] = viewport,
    z = scale(w, h, camera.zoom);
  const live = shift(park);
  if (live.balloons >= 3) return null;
  const points = [...paths]
    .map((k) => {
      const [x, y] = k.split(",").map(Number);
      const p = project({ x, y });
      return { x: w / 2 + (p.x + camera.x) * z, y: h * 0.51 + (p.y + camera.y) * z - 42 };
    })
    .filter((p) => p.x > 26 && p.x < w - 30 && p.y > Math.min(h * 0.41, 230) && p.y < h - 137);
  if (!points.length) return null;
  const i =
    (shiftIndex(park) * 7 + live.seed + live.balloons * Math.max(1, Math.floor(points.length * 0.42))) %
    points.length;
  const point = points[i];
  return (
    <button
      key={live.balloons}
      aria-label={"Return striped balloon " + (live.balloons + 1) + " of 3"}
      title="Return balloon · ₹500 at closing"
      className={"lostBalloon" + (paused ? " still" : "")}
      style={{ left: point.x, top: point.y }}
      onClick={grab}
    >
      <Icon name="balloon" />
    </button>
  );
}
