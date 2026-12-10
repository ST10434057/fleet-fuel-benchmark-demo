# Fleet Fuel Benchmark Demo

A runnable example of the fill-to-fill benchmarking used in a fleet fuel monitoring project at Emeris. It highlights a fuel result that differs from the same vehicle’s route history. All events, vehicle labels and route labels are synthetic.

## Run the benchmark

Use Node.js 20 or later. From the repository root:

```bash
node benchmark.mjs
```

The first two cycles on Route A return 3 km/L and establish the benchmark. The third completes at 2 km/L and is marked for review. The next cycle runs on Route B and has insufficient matching history.

## How the example works

1. A full refuel at the depot opens a cycle. The next full depot refuel closes it. Litres from intervening top-ups and the closing refuel count toward the cycle.
2. Divide the distance driven by those litres. Incomplete cycles and cycles without positive distance and litres are excluded.
3. Compare the result with the median of at least two earlier completed cycles on the same vehicle and route. This example flags a result more than 20% below that median for review.

[benchmark.mjs](benchmark.mjs) accepts events in chronological order for each vehicle. It expects the route on the closing event and models one route per cycle.
