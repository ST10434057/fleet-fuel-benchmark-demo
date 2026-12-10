import { pathToFileURL } from 'node:url';

export function completedCycles(events) {
  const activeByVehicle = new Map();
  const cycles = [];

  for (const event of events) {
    const active = activeByVehicle.get(event.vehicle);
    if (active) active.litres += event.litres;

    if (!event.fullAtDepot) continue;

    if (active && event.odometerKm > active.odometerKm && active.litres > 0 && event.route) {
      const distanceKm = event.odometerKm - active.odometerKm;
      cycles.push({
        vehicle: event.vehicle,
        route: event.route,
        distanceKm,
        litres: active.litres,
        kmPerLitre: distanceKm / active.litres,
      });
    }

    activeByVehicle.set(event.vehicle, { odometerKm: event.odometerKm, litres: 0 });
  }

  return cycles;
}

function median(values) {
  const ordered = [...values].sort((left, right) => left - right);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2
    ? ordered[middle]
    : (ordered[middle - 1] + ordered[middle]) / 2;
}

export function assessCycles(cycles) {
  const historyByVehicle = new Map();

  return cycles.map((cycle) => {
    if (!historyByVehicle.has(cycle.vehicle)) historyByVehicle.set(cycle.vehicle, new Map());
    const historyByRoute = historyByVehicle.get(cycle.vehicle);
    if (!historyByRoute.has(cycle.route)) historyByRoute.set(cycle.route, []);
    const matchingHistory = historyByRoute.get(cycle.route);

    const benchmark = matchingHistory.length >= 2 ? median(matchingHistory) : null;
    const review = benchmark !== null && cycle.kmPerLitre < benchmark * 0.8;
    matchingHistory.push(cycle.kmPerLitre);

    return { ...cycle, benchmark, review };
  });
}

const demo = [
  { vehicle: 'Truck A', odometerKm: 1000, litres: 50, fullAtDepot: true },
  { vehicle: 'Truck A', odometerKm: 1100, litres: 20, fullAtDepot: false },
  { vehicle: 'Truck A', odometerKm: 1300, litres: 80, fullAtDepot: true, route: 'Route A' },
  { vehicle: 'Truck A', odometerKm: 1600, litres: 100, fullAtDepot: true, route: 'Route A' },
  { vehicle: 'Truck A', odometerKm: 1900, litres: 150, fullAtDepot: true, route: 'Route A' },
  { vehicle: 'Truck A', odometerKm: 2200, litres: 150, fullAtDepot: true, route: 'Route B' },
];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.table(assessCycles(completedCycles(demo)));
}
