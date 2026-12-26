import { LivePanel, LiveCard, RideControls, FanPanel, Balloon } from "./park/Live";
import { previewShift } from "./game/shifts";
import { shift, shiftIndex, startShifts, catchBalloon } from "./game/events";
import { missions, campaigns, season, recordKey } from "./game/challenges";
import { useEffect, useMemo, useState, useRef, type ReactNode } from "react";
import { repayLoan, setTicketPrice, takeLoan } from "./game/actions";
import { loadGame, saveGame } from "./game/storage";
import { ALLOWED_TICKET_PRICES } from "./game/constants";
import { advance, expand, forecast, label, newPark, pocketPark, resumePark } from "./game/park";
import {
  at,
  catalog,
  changeSite,
  connected,
  gate,
  isRide,
  item,
  key,
  operations,
  pave,
  place,
  refund,
  remove,
  size,
  upgrade,
  type Park,
  type Site,
  type Tile,
} from "./game/grounds";
import { formatMoney as money, formatNumber as number, formatPercent as pct } from "./utils/format";
import { locations } from "./data/locations";
import { ParkMap } from "./park/Map";
import { Thumbnail } from "./park/Thumbnail";
import { Icon } from "./park/Icon";
import { type Camera } from "./park/view";
import { clamp } from "./utils/math";

const pocket = new URLSearchParams(location.search).get("park") === "pocket";
const home = pocket ? { x: 30, y: -115, zoom: 1.48 } : { x: 0, y: 0, zoom: 1 };
const tools = ["Rides", "Paths", "Shops", "Scenery", "Manage", "Remove"];
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
function row(title: string, value: ReactNode) {
  return (
    <div className="row" key={title}>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}
function App() {
  const [park, set] = useState(() => {
    const game = loadGame(pocket);
    return pocket && !game ? pocketPark() : resumePark(game);
  });
  const [panel, show] = useState("");
  const [tool, select] = useState("");
  const [selected, inspect] = useState("");
  const [speed, play] = useState(1);
  const [camera, moveCamera] = useState<Camera>(home);
  const [toast, tell] = useState("");
  const [history, saveUndo] = useState<Park[]>([]);
  const [month, view] = useState(0);
  const [challenge, goal] = useState(0);
  const mission = missions(park.selectedLocation.id)[park.challenge];
  const wins = shift(park).ledger.filter((r) => r.shifts?.[0]?.met).length;
  const [city, choose] = useState("indore");
  const [empty, clear] = useState(false);
  const [saveError, warning] = useState(false);
  const saved = useRef(park);
  const lastMonth = useRef(park.month);
  const lastShift = useRef(shiftIndex(park));
  const lastOutcome = useRef(park.outcome);
  useEffect(() => {
    if (park.outcome && park.outcome !== lastOutcome.current) {
      show("Park goal");
      select("");
    }
    lastOutcome.current = park.outcome;
  }, [park.outcome]);
  const site = park.sites.find((s) => s.key === selected);
  const [info, ops, current] = useMemo(
    () => [forecast(park), operations(park), previewShift(park)] as const,
    [park],
  );
  const live = shift(park);
  const shiftId = shiftIndex(park);
  useEffect(() => {
    if (lastShift.current === shiftId) return;
    lastShift.current = shiftId;
    saveUndo([]);
    if (live.last && park.day > 1)
      tell(
        live.last.name +
          " · " +
          money(live.last.profit) +
          " net" +
          (live.last.met ? " · Request met" : "") +
          (live.last.repairs.length ? " · Repaired " + live.last.repairs.join(", ") : ""),
      );
  }, [shiftId]);
  const moving = panel ? 0 : speed;
  const report = park.monthlyHistory.find((r) => r.month === month) ?? park.latestReport;
  const temp = tool && tool !== "Remove" ? item(tool) : null;
  function move(c: Camera) {
    moveCamera({ zoom: clamp(c.zoom, 0.6, 2.5), x: clamp(c.x, -920, 920), y: clamp(c.y, -470, 470) });
  }
  function open(name = "") {
    show(name);
    select("");
    tell("");
    view(0);
  }
  function apply(action: (p: Park) => Park, message = "", undoable = true) {
    try {
      const next = action(park);
      saveUndo(undoable ? [...history.slice(-19), park] : []);
      set(next);
      tell(message);
      return true;
    } catch (e) {
      tell((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    if (park === saved.current) return;
    try {
      saveGame(park, pocket);
      warning(false);
    } catch {
      warning(true);
    }
    saved.current = park;
  }, [park]);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((p) => advance(p));
    }, 2500 / moving);
    return () => clearInterval(timer);
  }, [moving]);
  useEffect(() => {
    if (park.month === lastMonth.current) return;
    lastMonth.current = park.month;
    saveUndo([]);
    if (park.latestReport) {
      const n = park.latestReport.shifts?.filter((s) => s.met).length ?? 0;
      const medal = pocket && n >= 3 ? ["Bronze cup · ", "Silver cup · ", "Gold cup · "][n - 3] : "";
      tell(
        medal +
          "Month " +
          park.latestReport.month +
          " complete   ·   " +
          money(Math.abs(park.latestReport.netProfit)) +
          (park.latestReport.netProfit < 0 ? " loss" : " profit"),
      );
    }
  }, [park.month]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => tell(""), 3400);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    function down(e: KeyboardEvent) {
      if (e.key === "Escape") open();
      if ((e.target as HTMLElement).matches("input,select,textarea")) return;
      if (e.key === " " && !panel) {
        e.preventDefault();
        play((s) => (s ? 0 : 1));
      }
      if (e.key === "Home") move(home);
      if (e.key === "+" || e.key === "-")
        move({ ...camera, zoom: camera.zoom * (e.key === "+" ? 1.2 : 1 / 1.2) });
      const pan = (
        { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowDown: [0, -60], ArrowUp: [0, 60] } as Record<
          string,
          number[]
        >
      )[e.key];
      if (pan) move({ ...camera, x: camera.x + pan[0], y: camera.y + pan[1] });
    }
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [camera, panel]);
  function chooseTool(name: string) {
    open();
    if (name !== tool) select(name);
  }
  function click(p: Tile, s?: Site) {
    if (panel) {
      open();
      return;
    }
    if (temp) {
      const linked = connected({ ...p, kind: tool, key: "preview" }, ops.paths);
      const needsPath = !linked && (isRide(tool) || ["food", "ice"].includes(tool));
      if (
        apply((a) => place(a, tool, p), temp.name + (needsPath ? " needs a path to the gate." : " built")) &&
        isRide(tool)
      )
        select("");
      return;
    }
    if (tool === "Remove") {
      const target = s && isRide(s.kind) ? s : (at(park.sites, p) ?? s);
      if (!target || key(target) === key(gate)) {
        tell("Choose a ride, path, shop or decoration.");
        return;
      }
      if (isRide(target.kind)) {
        inspect(target.key);
        open("Sell ride");
        return;
      }
      apply((a) => remove(a, target), label(target) + " removed");
      return;
    }
    if (!s || (s.kind === "path" && key(s) !== key(gate))) return;
    inspect(s.key);
    open(key(s) === key(gate) ? "Manage" : "Inspect");
  }
  function undo() {
    const before = history.at(-1);
    if (before) {
      set({ ...before, name: park.name, day: park.day });
      saveUndo(history.slice(0, -1));
      tell("Change undone");
    }
  }
  function displaySite(s: Site) {
    const def = item(s.kind);
    const running = ops.operating.includes(s);
    const linked = connected(s, ops.paths);
    const ride = info.ridePerformance.find((r) => r.instanceId === s.key);
    return (
      <>
        <div className="feature">
          <Thumbnail kind={s.kind} />
          <b>
            {isRide(s.kind) || ["ice", "food"].includes(s.kind)
              ? !linked
                ? "Needs a path to the gate"
                : !park.open
                  ? "Park closed"
                  : running
                    ? "Open"
                    : "Closed"
              : "Landscaping"}
          </b>
        </div>
        {"category" in def ? (
          <>
            {running && <RideControls park={park} current={current} id={s.key} apply={apply} />}
            <button onClick={() => open("Park live")}>{current.event.name} · Live event ›</button>
            {row("Monthly riders", number(ride?.estimatedVisitors ?? 0))}
            {row("Base capacity", number(def.monthlyCapacity * (s.level ? 1.4 : 1)))}
            {row("Monthly upkeep", money(def.monthlyMaintenance * (running ? (s.level ? 1.2 : 1) : 0.25)))}
            {row("Excitement", def.excitement + " / 5")}
            <p>{ride?.comment}</p>
            {!s.level ? (
              <button onClick={() => apply((p) => upgrade(p, s), "Ride upgraded")}>
                Upgrade · {money(def.buildCost * 0.4)}
                <small>+30% appeal, +40% capacity, +20% upkeep</small>
              </button>
            ) : (
              <p>Upgraded ride</p>
            )}
          </>
        ) : (
          <p>{def.description}</p>
        )}
        {(isRide(s.kind) || ["food", "ice"].includes(s.kind)) && (
          <button onClick={() => apply((p) => changeSite(p, s, { closed: !s.closed }))}>
            {s.closed ? "Open" : "Close"} {isRide(s.kind) ? "ride" : "shop"}
          </button>
        )}
        <button
          className="danger"
          onClick={() => {
            if (apply((a) => remove(a, s))) open();
          }}
        >
          Sell for {money(refund(park, s))}
        </button>
      </>
    );
  }
  function content() {
    switch (panel) {
      case "Park live":
        return (
          <LivePanel
            key={shiftId}
            park={park}
            current={current}
            open={open}
            close={() => open()}
            apply={apply}
            finish={() => {
              apply((p) => advance(p, current.daysLeft), "", false);
              view(0);
            }}
          />
        );
      case "Fan rewards":
        return <FanPanel park={park} current={current} open={open} apply={apply} />;
      case "Rides":
      case "Shops":
      case "Scenery":
        return (
          <div className="catalog">
            {pocket && panel === "Rides" && (
              <p>
                Pocket Park · {park.activeRides.length} of 2 rides. Sell a ride to swap it when both slots are
                full.
              </p>
            )}
            {catalog
              .filter((d) =>
                panel === "Rides"
                  ? isRide(d.id)
                  : panel === "Shops"
                    ? ["food", "ice"].includes(d.id)
                    : ["flowers", "trees", "fountain"].includes(d.id),
              )
              .map((d) => (
                <button key={d.id} onClick={() => chooseTool(d.id)}>
                  <Thumbnail kind={d.id} />
                  <span>
                    {d.name}
                    <small>
                      {"category" in d ? d.category + " · " + d.areaRequired + " permits" : d.description}
                    </small>
                  </span>
                  <b>{money(d.buildCost)}</b>
                </button>
              ))}
          </div>
        );
      case "Inspect":
      case "Sell ride":
        return site && displaySite(site);
      case "Park goal":
        if (pocket)
          return (
            <>
              <h3>Monthly cup</h3>
              <p>
                Keep Marigold Park at one or two rides. Meet three guest requests in one month for bronze,
                four for silver or all five for gold. A new cup starts each month.
              </p>
              {row("Requests met", wins + " / 5")}
              {["Gold", "Silver", "Bronze"].map((medal, i) =>
                row(
                  medal + " cups",
                  park.monthlyHistory.filter((r) => r.shifts?.filter((s) => s.met).length === 5 - i).length,
                ),
              )}
              <button onClick={() => open("Park live")}>Play this shift ›</button>
              <button onClick={() => open("Menu")}>Switch parks ›</button>
            </>
          );
        return (
          <>
            <h3>{mission.title}</h3>
            <p>{mission.tip}</p>
            {mission.limit > 0 && row("Deadline", "End of month " + mission.limit)}
            {row("Month", park.month)}
            {row("Forecast", mission.unit(mission.score(info)))}
            {row("Best this run", mission.unit(park.peak))}
            {row("Personal best", mission.unit(park.records[recordKey(park)] ?? 0))}
            {park.outcome && <p>{park.outcome}. You can keep building or try a new challenge.</p>}
            <button onClick={() => open("Marketing")}>Season &amp; marketing</button>
            <a className="switchPark" href="?park=pocket">
              Try Pocket Park · separate save ›
            </a>
            <button onClick={() => open("New park")}>Choose a new challenge</button>
          </>
        );
      case "Marketing":
        return (
          <>
            {[0, 1, 2].map((n) =>
              row(
                months[(park.month - 1 + n) % 12],
                season(park, n).title + " · " + pct(season(park, n).demand),
              ),
            )}
            <h3>This month’s campaign</h3>
            {campaigns.map((c, i) => (
              <button
                key={i}
                className={park.campaign === i ? "active" : ""}
                onClick={() => apply((p) => ({ ...p, campaign: i }))}
              >
                {c.name}
                {i > 0 && (
                  <small>
                    {money(c.cost)} · +{Math.round((c.demand - 1) * 100)}% demand
                  </small>
                )}
              </button>
            ))}
            {row("Forecast visits", number(info.visitors))}
            {row("Forecast profit", money(info.netProfit))}
            <p>
              One fifth of the listed price is charged each remaining shift. Campaigns end at month close.
            </p>
          </>
        );
      case "Manage":
        return (
          <>
            {row("Park entrance", park.open ? "Open" : "Closed")}
            <button onClick={() => apply((p) => ({ ...p, open: !p.open }))}>
              {park.open ? "Close" : "Open"} park
            </button>
            <h3>Admission</h3>
            <div className="group">
              {ALLOWED_TICKET_PRICES.map((price) => (
                <button
                  key={price}
                  className={park.ticketPrice === price ? "active" : ""}
                  onClick={() => apply((p) => ({ ...p, ...setTicketPrice(p, price) }))}
                >
                  ₹{price}
                </button>
              ))}
            </div>
            {row("Forecast guests", number(info.visitors))}
            {row("Forecast profit", money(info.netProfit))}
            {[
              "Park live",
              "Fan rewards",
              "Finances",
              "Marketing",
              "Guests",
              "Reports",
              "Attractions",
              "Park goal",
            ].map((p) => (
              <button key={p} onClick={() => open(p)}>
                {p} ›
              </button>
            ))}
          </>
        );
      case "Attractions":
        return (
          <>
            {park.activeRides.length === 0 && <p>Place your first ride beside a path.</p>}
            {park.activeRides.map((r) => (
              <button
                key={r.instanceId}
                onClick={() => {
                  inspect(r.instanceId);
                  open("Inspect");
                }}
              >
                {r.name} · {ops.rides.some((a) => a.instanceId === r.instanceId) ? "Open" : "Idle"}
              </button>
            ))}
          </>
        );
      case "Guests":
        return (
          <>
            <h3>{current.event.name}</h3>
            <p>{current.event.goal}</p>
            {row("This shift", number(current.report.visitors) + " visitors")}
            {row("Longest wait", current.maxWait + " min")}
            {current.penalty > 0 && (
              <p>
                Long queues cost {Math.round(current.penalty * 100)} rating points. Send Dispatch to your
                busiest ride.
              </p>
            )}
            <button onClick={() => open("Park live")}>Manage this shift ›</button>
            {row("Monthly visitors", number(info.visitors))}
            {row("Satisfaction", pct(info.satisfaction))}
            {row("Spending inside", money(info.averageGuestSpend))}
            {row("Rides open", ops.rides.length + " / " + park.activeRides.length)}
            <h3>Guest feedback</h3>
            <p>
              {!park.open
                ? "The gates are shut."
                : !ops.rides.length
                  ? "We need a ride connected to the entrance!"
                  : info.satisfaction < 0.7
                    ? "I wish there was more to do for the ticket price."
                    : "I’d love to come back here!"}
            </p>
            <p>{ops.spend < 5 ? "Can we get something to eat?" : "Plenty of places to grab a snack."}</p>
            <p>{ops.bonus < 0.12 ? "A few more gardens would be nice." : "The gardens are beautiful!"}</p>
            <button onClick={() => open("Manage")}>Manage park</button>
          </>
        );
      case "Finances":
        return (
          <>
            {row("Cash", money(park.cash))}
            {row("Debt", money(park.debt))}
            {row("Monthly interest", money(info.loanInterest))}
            <div className="group">
              <button onClick={() => apply((p) => ({ ...p, ...takeLoan(p, 50000) }))}>Borrow ₹50k</button>
              <button onClick={() => apply((p) => ({ ...p, ...repayLoan(p, 50000) }))}>Repay ₹50k</button>
            </div>
            {row("Ride permits", park.areaUsed + " / " + park.areaCapacity)}
            {!pocket && <button onClick={() => apply(expand)}>Buy 10 permits · ₹1,25,000</button>}
            <h3>This month’s forecast</h3>
            {row("Ticket sales", money(info.ticketRevenue))}
            {row("In-park sales", money(info.inParkRevenue))}
            {row("Upkeep", money(info.maintenanceCost))}
            {row("Marketing", money(info.advertising ?? 0))}
            {row("Guest bonuses", money(info.rewards ?? 0))}
            {row("Tour bus fees", money(info.busFee ?? 0))}
            {row("Emergency repairs", money(info.repairs ?? 0))}

            {row("Net profit", money(info.netProfit))}
            <button onClick={() => open("Reports")}>Monthly reports</button>
          </>
        );
      case "Reports":
        return (
          <>
            {report ? (
              <>
                <select
                  aria-label="Statement month"
                  value={report.month}
                  onChange={(e) => view(+e.target.value)}
                >
                  {park.monthlyHistory
                    .slice()
                    .reverse()
                    .map((m) => (
                      <option key={m.month} value={m.month}>
                        Month {m.month}
                      </option>
                    ))}
                </select>
                {row("Guests", number(report.visitors))}
                {row("Satisfaction", pct(report.satisfaction))}
                {row("Sales", money(report.totalRevenue))}
                {row("Upkeep", money(report.maintenanceCost))}
                {row("Interest", money(report.loanInterest))}
                {row("Marketing", money(report.advertising ?? 0))}
                {row("Guest bonuses", money(report.rewards ?? 0))}
                {row("Tour bus fees", money(report.busFee ?? 0))}
                {row("Emergency repairs", money(report.repairs ?? 0))}
                {row("Net profit", money(report.netProfit))}
                {row("Closing cash", money(report.cash))}
                {row("Park value", money(report.parkValue))}
                {report.messages.map((m) => (
                  <p key={m}>{m}</p>
                ))}
                {report.shifts && (
                  <>
                    <h3>Shift profits</h3>
                    {report.shifts.map((r) => row((r.met ? "✓ " : "") + r.name, money(r.profit)))}
                  </>
                )}
                <h3>Riders</h3>
                {report.ridePerformance.map((r) => (
                  <div key={r.instanceId}>{row(r.name, number(r.estimatedVisitors))}</div>
                ))}
              </>
            ) : (
              <p>Your first statement arrives at the end of January.</p>
            )}
            <button className="primary" onClick={() => apply((p) => advance(p, 30), "", false)}>
              Finish current month
            </button>
          </>
        );
      case "Menu":
        return (
          <>
            <label>
              Park name
              <input
                value={park.name}
                maxLength={22}
                onChange={(e) => set({ ...park, name: e.target.value })}
              />
            </label>
            <p>
              {park.selectedLocation.name} · {saveError ? "Unable to save" : "Autosave on this device"}
            </p>
            <a className="switchPark" href={pocket ? "?park=main" : "?park=pocket"}>
              {pocket ? "Back to main park" : "Play Pocket Park"} ›
              <small>
                {pocket
                  ? "Your small park saves separately."
                  : "One carousel, two rides maximum and a monthly cup. Separate save."}
              </small>
            </a>
            {!pocket && <button onClick={() => open("New park")}>New park</button>}
            <button onClick={() => open("How to play")}>How to play</button>
            <button
              onClick={() => {
                move(home);
                open();
              }}
            >
              Reset camera
            </button>
          </>
        );
      case "How to play":
        return (
          <>
            <p>
              Choose a build tool, then click grass to place it. Drag with Paths to build several tiles at
              once. Drag the map to move. Scroll to zoom. Right-click or press Esc to cancel.
            </p>
            <p>
              Connect each attraction to the entrance with a continuous footpath. Click a ride to upgrade,
              close or sell it.
            </p>
            <p>
              Press Space to pause. Each month has five 6-day shifts. Select the live event to see what this
              group wants and assign your crew. Panels pause time. Every shift pays out separately.
            </p>
            <p>
              Catch the striped balloons on the paths for extra cash and fan points. Spend 3 points on a
              special in Fan rewards. Ride wear at 100% triggers a paid repair. Use Service before closing to
              avoid the bill.
            </p>
            <button onClick={() => open("Manage")}>Manage park</button>
          </>
        );
      case "New park":
        return (
          <>
            {locations.map((l) => (
              <button key={l.id} className={city === l.id ? "active" : ""} onClick={() => choose(l.id)}>
                {l.name}
                <small>{l.description}</small>
              </button>
            ))}
            <h3>Challenge</h3>
            <select aria-label="Challenge" value={challenge} onChange={(e) => goal(+e.target.value)}>
              {missions(city).map((c, i) => (
                <option value={i} key={i}>
                  {c.title}
                  {c.limit ? " · " + c.limit + " months" : ""}
                </option>
              ))}
            </select>
            <p>{missions(city)[challenge].tip}</p>
            <label>
              <input type="checkbox" checked={empty} onChange={(e) => clear(e.target.checked)} /> Start with
              empty land
            </label>
            <p>Starting a park replaces your current save.</p>
            <button
              className="primary"
              onClick={() => {
                apply(
                  () => ({
                    ...newPark(city, empty, challenge),
                    live: startShifts(Math.floor(Math.random() * 48)),
                    records: park.records,
                  }),
                  "",
                  false,
                );
                move(home);
                open();
                play(1);
              }}
            >
              Start new park
            </button>
          </>
        );
    }
  }
  return (
    <main>
      <ParkMap
        park={park}
        tool={tool}
        speed={moving}
        population={current.report.visitors * 5}
        queues={current.queues}
        camera={camera}
        move={move}
        onSelect={click}
        onPath={(run) => apply((p) => pave(p, run), "Path built")}
        cancel={() => open()}
      />
      {!panel && !tool && current.queues.length > 0 && (
        <Balloon
          park={park}
          paths={ops.paths}
          paused={!moving}
          camera={camera}
          grab={() => {
            apply(catchBalloon, "Balloon returned · " + (live.balloons + 1) + "/3 · ₹500 at closing");
          }}
        />
      )}
      <header>
        <button className="brand box" onClick={() => open("Menu")}>
          <Icon name="park" />
          <span>
            {park.name || "My park"}
            <small>
              {park.selectedLocation.name} · {park.open ? "Open" : "Closed"}
            </small>
          </span>
          ⌄
        </button>
        <div className="stats box">
          {[
            ["cash", "Cash", money(park.cash), "Finances"],
            ["guests", "Guests", number(info.visitors), "Guests"],
            ["rating", "Rating", pct(info.satisfaction), "Guests"],
          ].map(([i, n, v, p]) => (
            <button
              key={i}
              title={n + " · " + (i === "cash" ? "available funds" : "monthly forecast")}
              onClick={() => open(p)}
            >
              <Icon name={i} />
              <span>
                <small>{n}</small>
                {v}
              </span>
            </button>
          ))}
        </div>
        <div className="clock box">
          <button onClick={() => open("Reports")}>
            <Icon name="sun" />
            <span>
              {months[(park.month - 1) % 12]} {park.day}
              <small>Year {1 + Math.floor((park.month - 1) / 12)}</small>
            </span>
          </button>
          {[0, 1, 3].map((s, i) => (
            <button
              key={s}
              className={moving === s ? "active" : ""}
              aria-label={["Pause", "Play", "Fast forward"][i]}
              onClick={() => {
                show("");
                play(s);
              }}
            >
              <Icon name={["pause", "play", "fast"][i]} />
            </button>
          ))}
        </div>
        <button aria-label="Game menu" className="box menu" onClick={() => open("Menu")}>
          <Icon name="menu" />
        </button>
      </header>
      <button className="goal box" onClick={() => open("Park goal")}>
        <Icon name="trophy" />
        <span>
          <small>{pocket ? "Monthly cup" : park.outcome || "Park goal"}</small>
          {pocket ? wins + " / 5 requests met" : mission.goal}
          {(pocket || !!mission.target) && (
            <i>
              <i
                style={{
                  width: pocket
                    ? wins * 20 + "%"
                    : clamp(
                        ((park.outcome ? park.peak : mission.score(info)) / mission.target) * 100,
                        0,
                        100,
                      ) + "%",
                }}
              />
            </i>
          )}
        </span>
      </button>
      {!tool && <LiveCard park={park} current={current} open={() => open("Park live")} />}
      <nav className="box">
        {tools.map((t) => (
          <button
            key={t}
            className={
              panel === t ||
              tool === t ||
              (tool === "path" && t === "Paths") ||
              (temp && t === (isRide(tool) ? "Rides" : ["food", "ice"].includes(tool) ? "Shops" : "Scenery"))
                ? "active"
                : ""
            }
            onClick={() =>
              t === "Paths" ? chooseTool("path") : t === "Remove" ? chooseTool(t) : open(panel === t ? "" : t)
            }
          >
            <Icon name={t} />
            {t}
          </button>
        ))}
      </nav>
      <aside className="zoom box">
        {[
          ["plus", "Zoom in", 1.2],
          ["center", "Center park", 0],
          ["minus", "Zoom out", 1 / 1.2],
        ].map(([icon, title, k]) => (
          <button
            key={icon}
            title={String(title)}
            aria-label={String(title)}
            onClick={() => move(k ? { ...camera, zoom: camera.zoom * Number(k) } : home)}
          >
            <Icon name={String(icon)} />
          </button>
        ))}
      </aside>
      {history.length > 0 && (
        <button className="undo box" onClick={undo}>
          ↶ Undo
        </button>
      )}
      {tool && (
        <div className="hint box">
          {tool === "path"
            ? "Drag a path · ₹500 per tile"
            : temp
              ? temp.name +
                " · " +
                money(temp.buildCost) +
                " · " +
                (size(tool) * 2 + 1) +
                "×" +
                (size(tool) * 2 + 1)
              : "Click to remove"}
          <button aria-label="Cancel tool" onClick={() => open()}>
            ×
          </button>
        </div>
      )}
      {panel && (
        <section role="dialog" aria-label={panel} className="box drawer">
          <div className="heading">
            <h2>{site && panel === "Inspect" ? label(site) : panel}</h2>
            <button aria-label="Close panel" onClick={() => open()}>
              ×
            </button>
          </div>
          <div key={panel === "Park live" ? panel + shiftId : panel} className="content">
            {content()}
          </div>
        </section>
      )}
      {(toast || saveError) && (
        <div role="status" className="toast">
          {saveError ? "Autosave unavailable. Keep this window open." : toast}
        </div>
      )}
    </main>
  );
}
export default App;
