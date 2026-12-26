import { campaignStart, challenges, season, recordKey } from "../src/game/challenges";
import assert from "node:assert/strict";
import { createNewGame } from "../src/game/actions";
import {
  place,
  remove,
  pathsFromGate,
  gate,
  connected,
  starterPaths,
  problem,
  at,
  type Park,
} from "../src/game/grounds";
const base: Park = {
  ...campaignStart,
  ...createNewGame("indore"),
  sites: starterPaths(),
  day: 1,
  open: true,
  name: "Test",
};
const built = place(base, "carousel", { x: -1, y: 6 });
assert.equal(built.cash, 420000);
assert.equal(built.areaUsed, 3);
assert.throws(() => place(built, "carousel", { x: 0, y: 7 }));
assert.ok(problem(base, "path", { x: 21, y: 0 }));
const cleared = remove(built, built.sites.at(-1)!);
assert.equal(cleared.cash, 492000);
assert.equal(cleared.areaUsed, 0);
assert.throws(() => remove(cleared, at(cleared.sites, gate)!));
assert.equal(pathsFromGate(base.sites).size, base.sites.length);
assert.ok(connected(built.sites.at(-1)!, pathsFromGate(base.sites)));
console.log("01–03: footprints, purchases, removal and gate routing passed");
import { newPark, forecast, advance, resumePark } from "../src/game/park";
import { changeSite, operations, upgrade } from "../src/game/grounds";
const park = newPark();
assert.equal(operations(park).rides.length, 4);
assert.equal(operations(park).spend, 8);
const wheel = park.sites.find((s) => s.kind === "ferris_wheel")!;
const shut = changeSite(park, wheel, { closed: true });
assert.equal(operations(shut).rides.length, 3);
assert.ok(forecast(shut).visitors < forecast(park).visitors);
assert.equal(forecast({ ...park, open: false }).visitors, 0);
assert.ok(forecast(upgrade(park, wheel)).visitors > forecast(park).visitors);
assert.ok(
  forecast({ ...park, sites: park.sites.filter((s) => s.kind !== "food") }).netProfit <
    forecast(park).netProfit,
);
assert.equal(advance(park, 30).cash, forecast(park).cash);
assert.equal(advance(park, 30).day, 1);
assert.equal(advance(park, 7).day, 8);
const legacy = resumePark({ ...createNewGame("goa"), activeRides: park.activeRides });
assert.equal(operations(legacy).rides.length, 4);
console.log("04–07: operations, shops, upgrades, calendar and migration passed");
import { project, unproject, screenPoint, pick } from "../src/park/view";
import { setTicketPrice, repayLoan, takeLoan } from "../src/game/actions";
for (const s of park.sites) assert.deepEqual(unproject(project(s)), { x: s.x, y: s.y });
assert.equal(pick(park, project(wheel))?.key, wheel.key);
assert.equal(screenPoint({ x: 600, y: 400 }, 1200, 800, { x: 0, y: 0, zoom: 1 }).x, 0);
assert.ok(forecast({ ...park, ...setTicketPrice(park, 40) }).visitors < forecast(park).visitors);
assert.equal(repayLoan(takeLoan(park, 50000), 50000).cash, park.cash);
assert.equal(advance(park, 30).monthlyHistory[0].visitors, forecast(park).visitors);
console.log("08–10: map selection, pricing, debt and reports passed");

assert.equal(challenges.length, 4);
assert.ok(season({ ...park, month: 7 }).demand < season(park).demand);
assert.ok(forecast({ ...park, campaign: 1 }).visitors > forecast(park).visitors);
assert.equal(advance({ ...park, campaign: 2 }, 30).campaign, 0);
assert.equal(advance({ ...park, month: 12, open: false }, 30).outcome, "Deadline passed");
assert.equal(advance({ ...park, month: 12, challenge: 3 }, 30).outcome, "");
const winner = advance({ ...park, month: 4, reputation: 0.85, campaign: 2, ticketPrice: 10 }, 30);
assert.equal(winner.outcome, "Goal achieved");
assert.equal(winner.records[recordKey(park)], winner.peak);
assert.equal(advance({ ...winner, open: false }, 30).outcome, "Goal achieved");
for (const city of ["goa", "indore"]) {
  let run = newPark(city);
  for (let i = 0; i < 130; i++) run = advance(run, 30);
  assert.equal(run.monthlyHistory.length, 120);
  assert.ok(Number.isFinite(run.cash));
}
console.log("11–15: challenges, seasons, marketing, deadlines and records passed");
for (const city of ["indore", "goa"]) {
  let a = newPark(city);
  const months = [];
  for (let i = 0; i < 12; i++) {
    a = advance(a, 30);
    months.push(a.latestReport?.visitors);
  }
  assert.equal(a.outcome, "Deadline passed");
}
import { pathRun, pave } from "../src/game/grounds";
const blank = newPark("goa", true);
const road = pathRun(gate, { x: 1, y: 5 });
const extended = pave(blank, road);
assert.equal(extended.cash, blank.cash - 3000);
assert.equal(pathsFromGate(extended.sites).size, extended.sites.length);
assert.throws(() => pave({ ...blank, cash: 1000 }, road));
assert.equal(blank.cash, 500000);
console.log("Path drag, gate connectivity and insufficient funds passed");
const spend = forecast({ ...park, campaign: 2 });
assert.ok(Math.abs(spend.cash - (park.cash + spend.totalRevenue - spend.maintenanceCost - 42000)) < 0.01);
assert.equal(operations(newPark("indore", true)).rides.length, 0);
assert.equal(operations(park).paths.size, park.sites.filter((s) => s.kind === "path").length);
const isolated = remove(remove(park, at(park.sites, { x: 4, y: 9 })!), at(park.sites, { x: 2, y: 9 })!);
assert.equal(forecast(isolated).visitors, 0);
import "./shifts";
