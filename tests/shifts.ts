import assert from "node:assert/strict";
import { advance, forecast, pocketPark, resumePark, newPark } from "../src/game/park";
import { place, changeSite } from "../src/game/grounds";
import {
  eventAt,
  shift,
  deploy,
  setPace,
  withShift,
  usePerk,
  catchBalloon,
  startShifts,
} from "../src/game/events";
import { previewShift } from "../src/game/shifts";
import { saveGame, loadGame } from "../src/game/storage";
const p = pocketPark();
const ride = p.activeRides[0].instanceId;
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.001, a + " vs " + b);
assert.equal(p.activeRides.length, 1);
assert.equal(previewShift(p).queues.length, 1);
for (let seed = 0; seed < 48; seed++) {
  const run = { ...p, live: startShifts(seed) };
  assert.equal(new Set(Array.from({ length: 12 }, (_, i) => eventAt(run, i).rule)).size, 12);
  assert.equal(eventAt(run, 1).rule, eventAt(advance(run, 6)).rule);
}
let daily = p;
for (let i = 0; i < 30; i++) daily = advance(daily);
assert.deepEqual(advance(p, 30), daily);
assert.deepEqual(daily.latestReport, forecast(p));
const payout = advance(p, 6);
assert.equal(advance(p, 5).cash, p.cash);
close(payout.cash, p.cash + previewShift(p).report.netProfit);
const closed = advance({ ...payout, open: false }, 30);
assert.equal(closed.latestReport!.visitors, previewShift(p).report.visitors);
close(closed.cash, p.cash + closed.latestReport!.netProfit);
const midway = resumePark({ ...p, day: 21, live: undefined } as typeof p);
assert.ok(advance(midway, 30).latestReport!.visitors > 0);
console.log(
  "21–22: 48 event schedules, six-day earnings, mid-month closures, skip parity and migration passed",
);

const school = deploy(setPace(p, ride, "Gentle"), ride, "Host");
assert.equal(previewShift(school).met, true);
assert.equal(previewShift(p).met, false);
const speed = advance(school, 6);
assert.equal(shift(speed).fans, 1);
assert.equal(shift(speed).wear[ride], 4);
assert.equal(shift(speed).crew, undefined);
assert.equal(shift(speed).modes[ride], "Gentle");
const fast = setPace(speed, ride, "Turbo");
assert.ok(previewShift(fast).report.visitors > previewShift(speed).report.visitors);
const rush = advance(fast, 6);
const dispatch = deploy(rush, ride, "Dispatch");
assert.ok(previewShift(dispatch).maxWait < previewShift(rush).maxWait);
assert.ok(previewShift(dispatch).report.satisfaction > previewShift(rush).report.satisfaction);
assert.ok(previewShift(dispatch).met);
const rain = advance(dispatch, 6);
assert.equal(shift(rain).fans, 3);
const serviced = deploy(rain, ride, "Service");
const birthday = advance(serviced, 6);
assert.ok(shift(birthday).wear[ride] < shift(rain).wear[ride]);
assert.ok(previewShift(birthday).report.visitors > previewShift(serviced).report.visitors);
const worn = withShift(fast, { wear: { [ride]: 85 } });
assert.ok(previewShift(worn).report.repairs! > 0);
assert.equal(shift(advance(worn, 6)).wear[ride], 15);
assert.equal(previewShift(deploy(worn, ride, "Service")).report.repairs, 0);
const idle = changeSite(
  worn,
  worn.sites.find((t) => t.key === ride)!,
  { closed: true },
);
assert.ok(!previewShift(idle).met);
assert.equal(shift(advance(idle, 6)).wear[ride], 77);
const two = place(p, "carousel", { x: -1, y: 5 });
const other = two.activeRides[1].instanceId;
const moved = deploy(deploy(two, ride, "Host"), other, "Service");
assert.equal(shift(moved).crew?.ride, other);
assert.throws(() => place(two, "carousel", { x: 8, y: 8 }), /two rides/);
console.log("23–26: speed, single crew reassignment, queue pressure, repairs, downtime and service passed");

const caught = catchBalloon(catchBalloon(catchBalloon(birthday)));
assert.throws(() => catchBalloon(caught));
assert.ok(previewShift(caught).met);
const gold = advance(caught, 6);
assert.equal(shift(gold).fans, 6);
assert.equal(shift(gold).streak, 5);
assert.equal(shift(gold).balloons, 0);
assert.equal(gold.latestReport!.shifts!.filter((r) => r.met).length, 5);
close(gold.cash, p.cash + gold.latestReport!.netProfit);
close(gold.latestReport!.rewards!, 6000 + 7500 + 9000 + 10500 + 12000 + 1500);
assert.throws(() => usePerk(p, "Parade"));
const parade = usePerk(gold, "Parade");
assert.throws(() => usePerk(parade, "Market"));
assert.ok(previewShift(parade).report.visitors > previewShift(gold).report.visitors);
assert.equal(shift(advance(parade, 6)).perk, undefined);
assert.ok(
  previewShift(usePerk(gold, "Market")).report.inParkRevenue > previewShift(gold).report.inParkRevenue,
);
assert.equal(previewShift(usePerk(withShift(worn, { fans: 3 }), "Workshop")).report.repairs, 0);
const store = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: { setItem: (k: string, v: string) => store.set(k, v), getItem: (k: string) => store.get(k) },
});
const main = newPark();
saveGame(main);
saveGame(caught, true);
assert.equal(resumePark(loadGame()).name, main.name);
assert.equal(shift(resumePark(loadGame(true))).balloons, 3);
assert.deepEqual(advance(resumePark(loadGame(true)), 6).latestReport, gold.latestReport);
assert.ok(gold.cash > daily.cash);
console.log("27–30: balloons, streaks, all three specials, gold cup, isolated saves and reload passed");
console.log(
  "One carousel, opening month: idle",
  Math.round(daily.cash - p.cash),
  "active",
  Math.round(gold.cash - p.cash),
  "requests",
  shift(gold).streak,
);
const booked = withShift(p, { bus: true });
const managed = deploy(booked, ride, "Dispatch");
assert.ok(previewShift(booked).report.visitors > previewShift(p).report.visitors);
assert.equal(previewShift(booked).report.busFee, -8500);
assert.equal(previewShift(managed).report.busFee, 3500);
assert.ok(previewShift(booked).report.netProfit < previewShift(p).report.netProfit);
assert.ok(previewShift(managed).report.netProfit > previewShift(p).report.netProfit);
assert.equal(shift(advance(managed, 6)).bus, false);
assert.equal(forecast(managed).busFee, 3500);
console.log("Tour bookings: delays trigger refunds, dispatch earns the fee, booking expires");
