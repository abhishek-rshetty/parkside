import { campaigns, season } from "./challenges";
import { operations, type Park } from "./grounds";
import { conditions, fulfilled, lines, shift, withShift, dayInShift } from "./events";
import { simulateMonth, buildMonthlyReport } from "./simulation";
import { clamp } from "../utils/math";
import type { MonthlyReport, RidePerformanceReport } from "./types";

export function previewShift(p: Park) {
  const live = shift(p),
    ops = operations(p),
    c = conditions(p, ops);
  const campaign = campaigns[p.campaign];
  const state = { ...p, activeRides: c.rides };
  const options = {
    spend: ops.spend + c.extraSpend,
    bonus: ops.bonus + c.rating,
    upkeep: ops.upkeep,
    advertising: campaign.cost,
    assets: p.activeRides,
    demand: season(p).demand * campaign.demand * c.demand,
  };
  const initial = simulateMonth(state, options);
  const queues = lines(p, c.rides, initial.ridePerformance);
  const maxWait = Math.max(0, ...queues.map((q) => q.wait));
  const penalty = Math.min(0.18, Math.max(0, maxWait - 15) * 0.005);
  const snap = penalty ? simulateMonth(state, { ...options, bonus: options.bonus - penalty }) : initial;
  const met = fulfilled(p, ops, c, queues);
  const bounty = 6000 + Math.min(4, live.streak) * 1500;
  const reward = (met ? bounty : 0) + (c.rides.length ? live.balloons * 500 : 0);
  const wear: Record<string, number> = {};
  const repairs: string[] = [];
  let repairCost = 0;
  for (const ride of p.activeRides) {
    const i = c.rides.findIndex((r) => r.instanceId === ride.instanceId);
    const target = c.states[i];
    if (target?.repair) {
      repairs.push(ride.name);
      repairCost += Math.round(ride.monthlyMaintenance * 0.65) + 2000;
    }
    wear[ride.instanceId] = target
      ? target.repair
        ? 15
        : target.next
      : Math.max(0, (live.wear[ride.instanceId] ?? 0) - 8);
  }
  // A pre-shift save can already be partway through the month. Its first
  // settlement includes the previously unbooked days, without extra prizes.
  const weight = (Math.floor((p.day - 1) / 6) + 1 - live.ledger.length) / 5;
  const visitors = Math.round(snap.visitors * weight);
  const ticketRevenue = visitors * p.ticketPrice;
  const inParkRevenue = visitors * snap.averageGuestSpend;
  const totalRevenue = ticketRevenue + inParkRevenue;
  const maintenanceCost = snap.maintenanceCost * weight,
    loanInterest = snap.loanInterest * weight,
    advertising = campaign.cost * weight;
  // Group organisers require short waits, even if demand surges after booking.
  const busFee = live.bus ? (visitors > 0 && maxWait <= 18 ? 3500 : -8500) : 0;
  const netProfit =
    totalRevenue - maintenanceCost - loanInterest - advertising + reward - repairCost + busFee;
  const summary = { name: c.event.name, profit: netProfit, met, reward };
  const report: MonthlyReport = {
    ...buildMonthlyReport(p, snap),
    visitors,
    ticketRevenue,
    inParkRevenue,
    totalRevenue,
    maintenanceCost,
    loanInterest,
    busFee,
    advertising,
    netProfit,
    rewards: reward,
    repairs: repairCost,
    cash: p.cash + netProfit,
    shifts: [summary],
    satisfaction: p.open ? snap.satisfaction : p.satisfaction,
    ridePerformance: snap.ridePerformance.map((r) => ({
      ...r,
      estimatedVisitors: Math.round(r.estimatedVisitors * weight),
      maintenanceCost: r.maintenanceCost * weight,
    })),
  };
  return {
    report,
    summary,
    met,
    bounty,
    wear,
    repairs,
    queues,
    maxWait,
    penalty,
    event: c.event,
    daysLeft: 6 - dayInShift(p),
  };
}
export function settleShift(p: Park) {
  const live = shift(p);
  const { report, summary, met, wear, repairs } = previewShift(p);
  const ledger = [...live.ledger, report];
  const modes = Object.fromEntries(Object.entries(live.modes).filter(([id]) => id in wear));
  return withShift(
    { ...p, day: p.day + 6 - dayInShift(p), cash: report.cash },
    {
      wear,
      modes,
      bus: false,
      crew: undefined,
      perk: undefined,
      balloons: 0,
      ledger,
      last: { ...summary, balloons: live.balloons, repairs },
      streak: met ? live.streak + 1 : 0,
      fans: live.fans + (met ? 1 : 0) + (live.balloons === 3 && report.visitors > 0 ? 1 : 0),
    },
  );
}

export function monthlyTotals(p: Park): MonthlyReport {
  const ledger = shift(p).ledger;
  const sum = (f: (r: MonthlyReport) => number) => ledger.reduce((n, r) => n + f(r), 0);
  const visitors = sum((r) => r.visitors),
    netProfit = sum((r) => r.netProfit),
    inParkRevenue = sum((r) => r.inParkRevenue);
  const satisfaction = visitors
    ? sum((r) => r.satisfaction * r.visitors) / visitors
    : ledger.at(-1)!.satisfaction;
  const reputation =
    !visitors && !p.open ? p.reputation : clamp(p.reputation + (satisfaction - 0.7) * 0.15, 0.1, 2);
  const rides = new Map<string, RidePerformanceReport>();
  for (const entry of ledger)
    for (const ride of entry.ridePerformance) {
      const old = rides.get(ride.instanceId);
      rides.set(ride.instanceId, {
        ...ride,
        estimatedVisitors: ride.estimatedVisitors + (old?.estimatedVisitors ?? 0),
        maintenanceCost: ride.maintenanceCost + (old?.maintenanceCost ?? 0),
      });
    }
  const shifts = ledger.flatMap((r) => r.shifts ?? []);
  const wins = shifts.filter((r) => r.met).length;
  const messages = [`You fulfilled ${wins} of ${shifts.length} guest requests.`];
  if (p.pocket && wins >= 3)
    messages.unshift(["Bronze", "Silver", "Gold"][wins - 3] + " cup won this month.");
  if (!visitors)
    messages.push("Open the gate and connect a running ride to a path to start welcoming guests.");
  if (sum((r) => r.repairs ?? 0))
    messages.push("Emergency repairs cost extra. Assign Service before a ride reaches 100% wear.");
  if (satisfaction < 0.7 && visitors)
    messages.push("Try a gentler cycle, shorter waits or lower admission to improve the rating.");
  return {
    ...ledger.at(-1)!,
    visitors,
    shifts,
    netProfit,
    satisfaction,
    reputation,
    inParkRevenue,
    messages,
    averageGuestSpend: visitors ? inParkRevenue / visitors : 0,
    satisfactionRevenueModifier: satisfaction,
    ticketRevenue: sum((r) => r.ticketRevenue),
    totalRevenue: sum((r) => r.totalRevenue),
    maintenanceCost: sum((r) => r.maintenanceCost),
    busFee: sum((r) => r.busFee ?? 0),
    loanInterest: sum((r) => r.loanInterest),
    advertising: sum((r) => r.advertising ?? 0),
    rewards: sum((r) => r.rewards ?? 0),
    repairs: sum((r) => r.repairs ?? 0),
    parkValue:
      p.cash -
      p.debt +
      Math.max(0, netProfit) * 24 +
      p.activeRides.reduce((n, r) => n + r.buildCost * 0.7, 0),
    ridePerformance: [...rides.values()].map((r) => ({
      ...r,
      attractionContribution: r.estimatedVisitors / Math.max(1, visitors),
    })),
  };
}
