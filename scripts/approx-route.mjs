#!/usr/bin/env node
// Approximate a race course on OpenStreetMap roads from an ordered list of waypoints (official map / traffic-control km table).
//   node scripts/approx-route.mjs <waypoints.json> --out data/races/<slug>/course.gpx [--name "..."] [--tol 10] [--step 25] [--no-ele]
// waypoints.json: { "roads": "trunk|primary|secondary|tertiary|unclassified|residential|..._link",  (optional regex of highway=*)
//                   "pad": 0.01,  (bbox padding in degrees, optional)
//                   "points": [ { "lat": .., "lon": .., "name": "..", "km": 1.4 }, ... ],
//                   "bridges": [[fromKm, toKm], ...],  (optional: elevation interpolated across, DEM reads water)
//                   "links": [[[lat, lon], ..., [lat, lon]], ...] }  (optional: join two road nodes across an OSM gap, or add a footpath
//                            the race uses; the ends snap to the nearest road nodes, points in between are used as given)
// Steps: Overpass road graph → shortest path between consecutive waypoints (undirected, so U-turns work)
//        → racing line (shortest line within --tol m of the centreline) → resample every --step m
//        → elevation = mean of Open Topo Data SRTM30m + ASTER30m, rolling 30th percentile ±250 m, Gaussian σ 200 m.
// Road geometry © OpenStreetMap contributors (ODbL). Prints km of every waypoint along the result for checking.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const cfg = JSON.parse(readFileSync(args[0], 'utf8'));
const OUT = opt('--out');
const TOL = Number(opt('--tol', 10)), STEP = Number(opt('--step', 25));
const roads = cfg.roads ?? 'motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential';
const R = 6371008.8, rad = Math.PI / 180;
const hav = (a, b) => { const dLa = (b[0] - a[0]) * rad, dLo = (b[1] - a[1]) * rad; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cacheDir = '.cache/osm'; mkdirSync(cacheDir, { recursive: true });

// ---------- 1. road graph ----------
const pts = cfg.points;
const pad = cfg.pad ?? 0.012;
const bb = [Math.min(...pts.map((p) => p.lat)) - pad, Math.min(...pts.map((p) => p.lon)) - pad, Math.max(...pts.map((p) => p.lat)) + pad, Math.max(...pts.map((p) => p.lon)) + pad];
const query = `[out:json][timeout:120];way["highway"~"^(${roads})$"](${bb.map((x) => x.toFixed(5)).join(',')});(._;>;);out body;`;
const cacheFile = `${cacheDir}/${Buffer.from(query).toString('base64url').slice(0, 60)}-${query.length}.json`;
let osm;
if (existsSync(cacheFile)) osm = JSON.parse(readFileSync(cacheFile, 'utf8'));
else {
  for (const ep of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
    try {
      const r = await fetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(query), headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'k-tracker-course-builder' } });
      if (!r.ok) throw new Error(String(r.status));
      osm = await r.json(); writeFileSync(cacheFile, JSON.stringify(osm)); break;
    } catch (e) { console.error(`overpass ${ep}: ${e.message}`); }
  }
  if (!osm) process.exit(1);
}
const node = new Map(), adj = new Map();
for (const e of osm.elements) if (e.type === 'node') node.set(e.id, [e.lat, e.lon]);
const link = (a, b) => { const w = hav(node.get(a), node.get(b)); (adj.get(a) ?? adj.set(a, []).get(a)).push([b, w]); (adj.get(b) ?? adj.set(b, []).get(b)).push([a, w]); };
for (const e of osm.elements) if (e.type === 'way') for (let i = 1; i < e.nodes.length; i++) if (node.has(e.nodes[i - 1]) && node.has(e.nodes[i])) link(e.nodes[i - 1], e.nodes[i]);
let ids = [...adj.keys()];
const snap = (p) => { let best = null, bd = Infinity; for (const id of ids) { const d = hav([p.lat, p.lon], node.get(id)); if (d < bd) { bd = d; best = id; } } return [best, bd]; };
// links: join the nearest road nodes of the two ends (OSM gap), through any points given in between (footpath not in the road query)
(cfg.links ?? []).forEach((l, li) => {
  const at = (p) => snap({ lat: p[0], lon: p[1] });
  const [x, dx] = at(l[0]), [y, dy] = at(l.at(-1));
  const chain = [x, ...l.slice(1, -1).map((p, k) => { const id = `link${li}-${k}`; node.set(id, p); return id; }), y];
  let m = 0;
  for (let k = 1; k < chain.length; k++) { link(chain[k - 1], chain[k]); m += hav(node.get(chain[k - 1]), node.get(chain[k])); }
  console.log(`link ${m.toFixed(0)} m (snap ${dx.toFixed(0)} / ${dy.toFixed(0)} m)`);
});
ids = [...adj.keys()];

function dijkstra(s, t) {
  const dist = new Map([[s, 0]]), prev = new Map(), heap = [[0, s]];
  const push = (x) => { heap.push(x); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) {
    const [d, u] = pop();
    if (u === t) break;
    if (d > (dist.get(u) ?? Infinity)) continue;
    for (const [v, w] of adj.get(u) ?? []) { const nd = d + w; if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, u); push([nd, v]); } }
  }
  if (!dist.has(t)) return null;
  const path = [t]; while (path[0] !== s) path.unshift(prev.get(path[0]));
  return path;
}

let line = [];
const snapped = pts.map((p) => { const [id, d] = snap(p); if (d > 60) console.warn(`! waypoint ${p.name ?? ''} is ${d.toFixed(0)} m from the nearest road node`); return id; });
for (let i = 1; i < snapped.length; i++) {
  if (snapped[i] === snapped[i - 1]) continue;
  const p = dijkstra(snapped[i - 1], snapped[i]);
  if (!p) { console.error(`no road path between waypoint ${i - 1} (${pts[i - 1].name ?? ''}) and ${i} (${pts[i].name ?? ''})`); process.exit(1); }
  line.push(...(line.length ? p.slice(1) : p).map((id) => node.get(id)));
}
if (cfg.startExact) line.unshift([pts[0].lat, pts[0].lon]);
if (cfg.finishExact) line.push([pts.at(-1).lat, pts.at(-1).lon]);
const length = (l) => l.reduce((s, p, i) => (i ? s + hav(l[i - 1], p) : 0), 0);
console.log(`centreline ${(length(line) / 1000).toFixed(3)} km, ${line.length} nodes`);

// ---------- 2. racing line ----------
// local metric projection
const lat0 = line[0][0] * rad;
const xy = (p) => [p[1] * rad * R * Math.cos(lat0), p[0] * rad * R];
const segDist = (p, a, b) => { const [px, py] = xy(p), [ax, ay] = xy(a), [bx, by] = xy(b); const dx = bx - ax, dy = by - ay; const L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
// densify so tolerance checks are meaningful
const dense = [line[0]];
for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], n = Math.ceil(hav(a, b) / 5); for (let k = 1; k <= n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
const pulled = [dense[0]];
let i = 0;
while (i < dense.length - 1) {
  let j = i + 1;
  // extend as far as every skipped point stays within TOL of the chord (binary-ish growth, then linear back-off)
  let step = 1;
  while (j + step < dense.length) {
    const cand = j + step;
    let ok = true;
    for (let k = i + 1; k < cand; k++) if (segDist(dense[k], dense[i], dense[cand]) > TOL) { ok = false; break; }
    if (!ok) break;
    j = cand; step = Math.min(step * 2, 64);
  }
  while (j + 1 < dense.length) {
    let ok = true;
    for (let k = i + 1; k <= j; k++) if (segDist(dense[k], dense[i], dense[j + 1]) > TOL) { ok = false; break; }
    if (!ok) break;
    j++;
  }
  pulled.push(dense[j]); i = j;
}
console.log(`racing line ${(length(pulled) / 1000).toFixed(3)} km (tol ${TOL} m)`);

// ---------- 3. resample ----------
const total = length(pulled);
const out = [pulled[0]];
{ let acc = 0, next = STEP;
  for (let k = 1; k < pulled.length; k++) {
    const a = pulled[k - 1], b = pulled[k], d = hav(a, b);
    while (acc + d >= next) { const t = (next - acc) / d; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); next += STEP; }
    acc += d;
  }
  out.push(pulled.at(-1)); }
const cum = out.map((_, k) => (k ? 0 : 0)); for (let k = 1; k < out.length; k++) cum[k] = cum[k - 1] + hav(out[k - 1], out[k]);
console.log(`resampled ${out.length} points, ${(cum.at(-1) / 1000).toFixed(3)} km`);

// waypoint check: km of nearest track point, searched forward in order
{ let from = 0;
  for (const p of pts) {
    let best = from, bd = Infinity;
    for (let k = from; k < out.length; k++) { const d = hav([p.lat, p.lon], out[k]); if (d < bd) { bd = d; best = k; } if (bd < 150 && d > 800) break; }
    from = best;
    console.log(`  ${(p.name ?? '').padEnd(28)} track ${(cum[best] / 1000).toFixed(2).padStart(6)} km${p.km !== undefined ? `  official ${String(p.km).padStart(6)}  Δ ${((cum[best] / 1000) - p.km).toFixed(2)}` : ''}  (${bd.toFixed(0)} m off)`);
  } }

// ---------- 4. elevation ----------
let ele = null;
if (!args.includes('--no-ele')) {
  const fetchSet = async (ds) => {
    const res = [];
    for (let k = 0; k < out.length; k += 100) {
      const chunk = out.slice(k, k + 100);
      const url = `https://api.opentopodata.org/v1/${ds}?locations=${chunk.map((p) => `${p[0].toFixed(6)},${p[1].toFixed(6)}`).join('|')}`;
      for (let attempt = 0; ; attempt++) {
        const r = await fetch(url, { headers: { 'user-agent': 'k-tracker-course-builder' } });
        if (r.ok) { const j = await r.json(); res.push(...j.results.map((x) => x.elevation ?? NaN)); break; }
        if (attempt > 4) throw new Error(`${ds} ${r.status}`);
        await sleep(2000);
      }
      await sleep(1100);
    }
    return res;
  };
  const a = await fetchSet('srtm30m'), b = await fetchSet('aster30m');
  let e = a.map((x, k) => { const v = [x, b[k]].filter(Number.isFinite); return v.length ? v.reduce((s, y) => s + y, 0) / v.length : NaN; });
  // fill NaN
  for (let k = 0; k < e.length; k++) if (!Number.isFinite(e[k])) e[k] = e[k - 1] ?? e.find(Number.isFinite);
  // bridges: linear across
  for (const [f, t] of cfg.bridges ?? []) {
    const i0 = cum.findIndex((c) => c >= f * 1000), i1 = cum.findIndex((c) => c >= t * 1000);
    if (i0 > 0 && i1 > i0) for (let k = i0; k <= i1; k++) e[k] = e[i0] + (e[i1] - e[i0]) * (cum[k] - cum[i0]) / (cum[i1] - cum[i0]);
  }
  // rolling 30th percentile ±250 m (buildings / trees), then Gaussian σ 200 m
  const W = Math.round(250 / STEP);
  const p30 = e.map((_, k) => { const w = e.slice(Math.max(0, k - W), k + W + 1).sort((x, y) => x - y); return w[Math.floor(w.length * 0.3)]; });
  const S = 200 / STEP, G = Math.ceil(S * 3);
  ele = p30.map((_, k) => { let s = 0, ws = 0; for (let d = -G; d <= G; d++) { const v = p30[k + d]; if (v === undefined) continue; const w = Math.exp(-(d * d) / (2 * S * S)); s += v * w; ws += w; } return s / ws; });
  let gain = 0, loss = 0; for (let k = 1; k < ele.length; k++) { const d = ele[k] - ele[k - 1]; if (d > 0) gain += d; else loss -= d; }
  console.log(`elevation ${Math.min(...ele).toFixed(0)}–${Math.max(...ele).toFixed(0)} m, gain ${gain.toFixed(0)} / loss ${loss.toFixed(0)} m`);
}

// ---------- 5. GPX ----------
if (OUT) {
  mkdirSync(dirname(OUT), { recursive: true });
  const name = opt('--name', 'course');
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="k-tracker approx-route (OSM ODbL)" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${name.replace(/[<&]/g, '')}</name><desc>Approximated from the official course map on OpenStreetMap roads. Not an official GPX.</desc></metadata>
<trk><name>${name.replace(/[<&]/g, '')}</name><trkseg>
${out.map((p, k) => `<trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${ele ? `<ele>${ele[k].toFixed(1)}</ele>` : ''}</trkpt>`).join('\n')}
</trkseg></trk>
</gpx>
`;
  writeFileSync(OUT, gpx);
  console.log(`wrote ${OUT} (${out.length} points, ${(cum.at(-1) / 1000).toFixed(3)} km)`);
}
