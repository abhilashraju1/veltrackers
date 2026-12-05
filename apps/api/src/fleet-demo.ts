/**
 * Isolated Synthetic 10-Truck Public Demonstration Fleet Dataset
 * Never reads from D1 `trucks` or `truck_locations` tables.
 */

export interface DemoTruckSeed {
  id: string;
  unitCode: string;
  reg: string;
  driver: string;
  route: string;
  locationName: string;
  lat: number;
  lng: number;
  speedMph: number;
  status: 'Moving' | 'Idle' | 'Stopped';
  imei: string;
  fuelPct: number;
  trail: Array<[number, number]>;
}

const DEMO_SEED_TRUCKS: DemoTruckSeed[] = [
  { id: 'demo-01', unitCode: 'DEMO-TRK-01', reg: 'DEMO 01', driver: 'Demo Driver #1', route: 'M62 Corridor (Demo)', locationName: 'Bradford Interchange (Demo)', lat: 53.758, lng: -1.724, speedMph: 56, status: 'Moving', imei: 'DEMO-UNIT-01', fuelPct: 84, trail: [[53.742, -1.78], [53.751, -1.752]] },
  { id: 'demo-02', unitCode: 'DEMO-TRK-02', reg: 'DEMO 02', driver: 'Demo Driver #2', route: 'M1 Northbound (Demo)', locationName: 'Leeds Ring Road (Demo)', lat: 53.796, lng: -1.549, speedMph: 54, status: 'Moving', imei: 'DEMO-UNIT-02', fuelPct: 76, trail: [[53.775, -1.57], [53.788, -1.558]] },
  { id: 'demo-03', unitCode: 'DEMO-TRK-03', reg: 'DEMO 03', driver: 'Demo Driver #3', route: 'M60 Orbital (Demo)', locationName: 'Manchester East (Demo)', lat: 53.481, lng: -2.18, speedMph: 52, status: 'Moving', imei: 'DEMO-UNIT-03', fuelPct: 68, trail: [[53.465, -2.21], [53.474, -2.195]] },
  { id: 'demo-04', unitCode: 'DEMO-TRK-04', reg: 'DEMO 04', driver: 'Demo Driver #4', route: 'A1(M) South (Demo)', locationName: 'Wakefield Services (Demo)', lat: 53.683, lng: -1.497, speedMph: 0, status: 'Idle', imei: 'DEMO-UNIT-04', fuelPct: 61, trail: [[53.69, -1.51], [53.683, -1.497]] },
  { id: 'demo-05', unitCode: 'DEMO-TRK-05', reg: 'DEMO 05', driver: 'Demo Driver #5', route: 'M62 West (Demo)', locationName: 'Huddersfield Junction (Demo)', lat: 53.645, lng: -1.785, speedMph: 58, status: 'Moving', imei: 'DEMO-UNIT-05', fuelPct: 90, trail: [[53.635, -1.81], [53.64, -1.798]] },
  { id: 'demo-06', unitCode: 'DEMO-TRK-06', reg: 'DEMO 06', driver: 'Demo Driver #6', route: 'M18 Freight (Demo)', locationName: 'Doncaster Hub (Demo)', lat: 53.522, lng: -1.128, speedMph: 55, status: 'Moving', imei: 'DEMO-UNIT-06', fuelPct: 73, trail: [[53.51, -1.16], [53.517, -1.142]] },
  { id: 'demo-07', unitCode: 'DEMO-TRK-07', reg: 'DEMO 07', driver: 'Demo Driver #7', route: 'M6 Midlands (Demo)', locationName: 'Birmingham North (Demo)', lat: 52.532, lng: -1.89, speedMph: 53, status: 'Moving', imei: 'DEMO-UNIT-07', fuelPct: 65, trail: [[52.515, -1.91], [52.524, -1.9]] },
  { id: 'demo-08', unitCode: 'DEMO-TRK-08', reg: 'DEMO 08', driver: 'Demo Driver #8', route: 'M25 West (Demo)', locationName: 'Heathrow Cargo (Demo)', lat: 51.47, lng: -0.454, speedMph: 0, status: 'Stopped', imei: 'DEMO-UNIT-08', fuelPct: 92, trail: [[51.482, -0.47], [51.47, -0.454]] },
  { id: 'demo-09', unitCode: 'DEMO-TRK-09', reg: 'DEMO 09', driver: 'Demo Driver #9', route: 'A64 East (Demo)', locationName: 'York Bypass (Demo)', lat: 53.959, lng: -1.081, speedMph: 51, status: 'Moving', imei: 'DEMO-UNIT-09', fuelPct: 79, trail: [[53.945, -1.11], [53.952, -1.095]] },
  { id: 'demo-10', unitCode: 'DEMO-TRK-10', reg: 'DEMO 10', driver: 'Demo Driver #10', route: 'M621 Link (Demo)', locationName: 'Halifax Depot (Demo)', lat: 53.724, lng: -1.863, speedMph: 50, status: 'Moving', imei: 'DEMO-UNIT-10', fuelPct: 87, trail: [[53.715, -1.88], [53.72, -1.871]] },
];

export function buildSyntheticDemoTelemetry() {
  const trucks = DEMO_SEED_TRUCKS.map((t) => {
    const isMoving = t.status === 'Moving';
    const delta = isMoving ? (Math.random() - 0.5) * 0.003 : 0;
    const speedMph = isMoving
      ? Math.max(48, Math.min(60, t.speedMph + Math.round((Math.random() - 0.5) * 4)))
      : 0;
    const lat = Number((t.lat + delta).toFixed(4));
    const lng = Number((t.lng + delta).toFixed(4));
    return {
      ...t,
      lat,
      lng,
      speedMph,
      lastPing: 'Demo (Simulated 5s)',
      trail: [...t.trail, [lat, lng]],
    };
  });

  return {
    mode: 'demo' as const,
    isDemo: true,
    totalTrucks: trucks.length,
    movingCount: trucks.filter((t) => t.status === 'Moving').length,
    idleCount: trucks.filter((t) => t.status === 'Idle').length,
    stoppedCount: trucks.filter((t) => t.status === 'Stopped').length,
    trucks,
  };
}
