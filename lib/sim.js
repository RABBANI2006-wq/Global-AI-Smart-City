// Simulated live data computed from the clock, so every serverless instance agrees
const CITIES = [['blr','Bengaluru',12.97,77.59],['nyc','New York',40.71,-74],['lon','London',51.5,-0.12],
  ['tyo','Tokyo',35.68,139.69],['dxb','Dubai',25.2,55.27],['sin','Singapore',1.35,103.82],
  ['syd','Sydney',-33.87,151.2],['sao','São Paulo',-23.55,-46.63],['cpt','Cape Town',-33.92,18.42]];
const wave = (t, seed, min, max) => {
  const n = (Math.sin(t / 47000 + seed) + 0.6 * Math.sin(t / 13000 + seed * 2.3) + 0.3 * Math.sin(t / 5000 + seed * 4.1)) / 1.9;
  return min + (max - min) * (n + 1) / 2;
};
export const snapshot = (t = Date.now()) => CITIES.map(([id, name, lat, lng], i) => ({
  id, name, lat, lng,
  traffic: wave(t, i + 1, 10, 100), aqi: wave(t, i * 2 + 5, 20, 270), energy: wave(t, i * 3 + 2, 30, 100),
  transit: wave(t, i * 5 + 3, 45, 100), temp: wave(t / 20, i + 9, 8, 36),
  history: Array.from({ length: 30 }, (_, k) => Math.round(wave(t - (29 - k) * 2000, i + 1, 10, 100))),
}));
const RULES = [
  ['aqi', 200, 'critical', v => `Hazardous air quality (AQI ${v})`],
  ['traffic', 90, 'warning', v => `Gridlock: congestion at ${v}%`],
  ['energy', 95, 'warning', () => 'Grid load near capacity'],
];
// Threshold crossings in the last 5 minutes, newest first
export function incidents(now = Date.now()) {
  const out = []; const end = Math.floor(now / 10000) * 10000;
  let prev = snapshot(end - 300000);
  for (let t = end - 290000; t <= end; t += 10000) {
    const cur = snapshot(t);
    cur.forEach((c, i) => RULES.forEach(([k, limit, severity, msg]) => {
      if (c[k] > limit && prev[i][k] <= limit)
        out.unshift({ id: `${c.id}-${k}-${t}`, city: c.name, severity, message: msg(Math.round(c[k])), at: t });
    }));
    prev = cur;
  }
  return out.slice(0, 30);
}
