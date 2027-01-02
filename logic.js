// Check Détroit — logique partagée par la page (navigateur) et le robot d'alertes (Node 20+).
// Données : Open-Meteo (usage non commercial, attribution DWD / Météo-France / ECMWF / NOAA).

export const SPOTS = [
  { id: "hardelot", name: "Hardelot", short: "Hardelot", lat: 50.635, lon: 1.54, facing: 275, current: { flood: 0, lagH: 2 } },
  { id: "equihen", name: "Équihen · Le Portel", short: "Équihen", lat: 50.68, lon: 1.53, facing: 270, current: { flood: 0, lagH: 2 } },
  { id: "boulogne", name: "Boulogne-sur-Mer", short: "Boulogne", lat: 50.735, lon: 1.55, facing: 290, current: { flood: 0, lagH: 2 } },
  // La Crèche (rade de Boulogne, connaissance locale de Henry, 17/11/2026) : capte la houle d'ouest, marche surtout sur la
  // deuxième partie du descendant ; abritée du vent de NW par la digue nord. Surf foil uniquement.
  { id: "creche", name: "Boulogne · La Crèche (rade)", short: "La Crèche", lat: 50.745, lon: 1.57, facing: 270, proneOnly: true,
    current: { flood: 0, lagH: 2 }, shelter: { wind: [285, 350], label: "abrité par la digue nord" },
    tideProne: { from: 180, to: 400, label: "deuxième partie du descendant (PM +3 h → BM)" },
    longSwell: { minT: 9, maybeHs: 0.15, goHs: 0.4 },
    swellSector: [255, 290] }, // uniquement par houle d'OUEST (Henry, 19/11/2026)
  // Rade de Boulogne : plan B de Henry par vent d'W plein onshore et grosse mer (barre infranchissable sur les plages).
  // Plan d'eau abrité derrière les digues : wing / parawing / kite, pas de vagues.
  { id: "rade", name: "Boulogne · rade (plan B vent d'ouest)", short: "Rade Boulogne", lat: 50.727, lon: 1.585, facing: 280,
    flat: true, shelter: { wind: [200, 330], label: "abrité dans la rade" }, kinds: ["wing", "kite"] },
  // Prone : à Wimereux, une petite houle longue suffit avec vent de terre (sessions du 31/10 : 0,15 m / 11,6 s et du 11/11 : ~0,35 m / 11-12 s).
  { id: "wimereux", name: "Wimereux · La Rochette · Pointe aux Oies", short: "Wimereux", lat: 50.81, lon: 1.54, facing: 270, current: { flood: 0, lagH: 2 },
    longSwell: { minT: 9, maybeHs: 0.15, goHs: 0.4 },
    // Sous-spots (Henry, 03/12/2026) : par vent de SE, très propre au club de voile et surtout à La Rochette,
    // mais la Pointe aux Oies prend le vent de travers. Elle ne marche que si le vent y est bien de terre (E-ESE).
    sub: { name: "Pointe aux Oies", offshore: [60, 120], best: "La Rochette ou le club de voile" },
    // Marée (Henry, 19/11/2026) : priorité à la fin du montant et surtout au début du descendant. Fenêtre « douce » :
    // hors de la fenêtre, le GO est ramené à Limite (pas exclu).
    tideProne: { from: -120, to: 150, soft: true, label: "fin du montant et début du descendant (PM −2 h → PM +2 h 30)",
      // 23/11/2026, coef. 85, PM 10 h 39 : parfait 11 h → 12 h (PM +20 min → +1 h 20), puis plus assez d'eau
      vives: { range: 6, to: 90, label: "fin du montant et début du descendant, grande marée (PM −2 h → PM +1 h 30)" } },
    // Lendemain de coup de vent d'W : mer du vent résiduelle (5-8 s) quand le vent retombe. Cas du 16/11/2026 : Hastings 0,8-0,9 m,
    // vent d'W/WNW tombé à 8-13 nds, « sympa sur le début du descendant ». Calage sur un seul cas : à affiner.
    windseaAlso: { sector: [200, 320], goHs: 0.8, goT: 5, maybeHs: 0.5, maybeT: 4.5, windMax: 11 } },
  { id: "wissant", name: "Wissant · Tardinghen", short: "Wissant", lat: 50.92, lon: 1.64, facing: 315 },
  { id: "sangatte", name: "Sangatte · Blériot", short: "Sangatte", lat: 50.98, lon: 1.78, facing: 335 },
  // Calais vit de la mer du vent de mer du Nord (N à E), pas de la houle atlantique, et marche en fin de montant.
  // Calage : jeudi 05/11/2026 8 h, ça surfait (Sandettie 0,9 m · West Gabbard 1,7 m / 6 s ENE · Hastings 0,9 m / 6,3 s ENE · vent E 5-10 nds).
  { id: "calais", name: "Calais · digue et plage", short: "Calais", lat: 50.985, lon: 1.84, facing: 345,
    windsea: { sector: [300, 95], goHs: 0.7, goT: 4.5, maybeHs: 0.5, maybeT: 4, sideMax: 14 },
    tide: { from: -240, to: 60, label: "mi-marée montante à la pleine mer (PM −4 h → PM +1 h)" } },
];

// Parcours de downwind : sens du vent acceptable (provenance, degrés) et côte longée.
export const RUNS = [
  { id: "gn-sangatte", name: "Gris-Nez → Sangatte", spot: "wissant", facing: 315, wind: [195, 285], ideal: [215, 255], km: 14, line: [[50.872, 1.575], [50.93, 1.70], [50.962, 1.76]] },
  { id: "sangatte-wissant", name: "Sangatte / Escalles → Wissant", spot: "wissant", facing: 315, wind: [320, 50], ideal: [340, 25], km: 10, line: [[50.94, 1.725], [50.915, 1.68], [50.895, 1.645]] },
  { id: "wimereux-audresselles", name: "Wimereux → Audresselles", spot: "wimereux", facing: 270, wind: [165, 235], ideal: [180, 215], km: 8, line: [[50.77, 1.592], [50.80, 1.588], [50.826, 1.583]] },
  { id: "hardelot-portel", name: "Hardelot → Le Portel", spot: "equihen", facing: 270, wind: [165, 235], ideal: [180, 215], km: 8, line: [[50.635, 1.565], [50.675, 1.555], [50.708, 1.555]] },
  { id: "portel-hardelot", name: "Le Portel → Hardelot", spot: "equihen", facing: 270, wind: [310, 20], ideal: [330, 5], km: 8, line: [[50.708, 1.555], [50.675, 1.555], [50.635, 1.565]] },
  { id: "audresselles-wimereux", name: "Audresselles → Wimereux", spot: "wimereux", facing: 270, wind: [310, 20], ideal: [330, 5], km: 8, line: [[50.826, 1.583], [50.80, 1.588], [50.77, 1.592]] },
];

// Modèles et poids (tirés des comparaisons avec la bouée d'Ambleteuse, octobre 2026).
export const WIND_MODELS = [
  { key: "arome", label: "AROME HD", ids: ["meteofrance_arome_france_hd", "meteofrance_arome_france"], weight: 2.0 },
  { key: "icond2", label: "ICON-D2", ids: ["icon_d2", "dwd_icon_d2"], weight: 1.4 },
  { key: "ecmwf", label: "ECMWF", ids: ["ecmwf_ifs025", "ecmwf_ifs"], weight: 1.0 },
  { key: "gfs", label: "GFS", ids: ["gfs_seamless", "ncep_gfs_seamless"], weight: 0.6 },
];
export const WAVE_MODELS = [
  { key: "ewam", label: "ICON-EWAM", ids: ["ewam", "dwd_ewam"], weight: 2.0 },
  // MARC (Ifremer, WW3 NORGAS 2') : relevé par le robot marc.mjs dans marc.json. À égalité avec EWAM (choix de Henry, 23/11/2026).
  { key: "marc", label: "MARC Ifremer", ids: [], file: "marc.json", weight: 2.0 },
  { key: "mfwam", label: "MFWAM", ids: ["meteofrance_wave"], weight: 1.4 },
  { key: "ecwam", label: "ECMWF-WAM", ids: ["ecmwf_wam", "ecmwf_wam025"], weight: 1.0 },
  { key: "gfswave", label: "GFS-Wave", ids: ["ncep_gfswave025", "ncep_gfswave016"], weight: 0.4 },
];

export const THRESHOLDS = {
  prone: { goPower: 1.5, goPeriod: 8, maybePower: 0.8, maybePeriod: 6.5, maxHs: 2.2 },
  // Surf (planche classique, 02/01/2027) : il faut plus de taille et de tenue qu'en surf foil, qui se contente de petites
  // vagues molles. Seuils de départ, à caler sur les sessions notées dans « Ma session ».
  surf: { goPower: 2.5, goPeriod: 8, goHs: 0.7, maybePower: 1.2, maybePeriod: 6.5, maybeHs: 0.45, maxHs: 2.8,
    longSwell: { goHs: 0.6, maybeHs: 0.4 }, windseaAlso: { goHs: 1.0, maybeHs: 0.7 }, windsea: { goHs: 1.0, goT: 5.5, maybeHs: 0.7, maybeT: 5 } },
  downwind: { paddle: 18, wing: 15, maxMean: 28, maxGust: 32, bumpsHs: 0.6, bumpsT: 4.5 },
  wing: { min: 12, max: 28, maxGust: 34 },
  kite: { min: 18, max: 35, maxGust: 42, minHs: 0.8 }, // surf kite, Cabrinha Drifter 5 m² : 20 à 35 nds (Henry, 19/11/2026)
};
// Barre : par vent plein onshore et grosse mer, impassable en wing / parawing, pénible en kite (Henry, 18-19/11/2026).
const barre = (st, c) => (st.key === "on" && (c.hs ?? 0) >= 1.5) ? "full" : (st.key === "sideon" && (c.hs ?? 0) >= 1.8) ? "hard" : null;

const WIND_VARS = "wind_speed_10m,wind_direction_10m,wind_gusts_10m";
const WAVE_VARS = "wave_height,wave_period,wave_direction,wind_wave_height,wind_wave_period,wind_wave_direction,swell_wave_height,swell_wave_period,swell_wave_direction";
const SEA_VARS = "sea_level_height_msl,sea_surface_temperature";

// ---------- utilitaires ----------
export const angDiff = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
export const inRange = (dir, [a, b]) => (a <= b ? dir >= a && dir <= b : dir >= a || dir <= b);
export const SWP_BIAS = 2.5; // s, correction de période de houle EWAM (houle d'ouest)
export const power = (hs, t) => 0.49 * hs * hs * t; // kW/m
const round = (x, n = 1) => (x == null || Number.isNaN(x) ? null : Math.round(x * 10 ** n) / 10 ** n);
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
export const compass = (d) => (d == null ? "—" : COMPASS[Math.round(((d % 360) + 360) % 360 / 22.5) % 16]);

// Type de vent par rapport à la côte : facing = direction vers le large.
export function shoreType(windFrom, facing) {
  const d = angDiff(windFrom, facing); // 0 = plein onshore (le vent vient du large)
  if (d <= 35) return { key: "on", label: "onshore" };
  if (d <= 75) return { key: "sideon", label: "side-onshore" };
  if (d <= 105) return { key: "side", label: "side-shore" };
  if (d <= 145) return { key: "sideoff", label: "side-offshore" };
  return { key: "off", label: "offshore" };
}

// ---------- récupération ----------
async function getJSON(url) {
  const r = await fetch(url);
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.error) throw new Error((j && j.reason) || `HTTP ${r.status}`);
  return j;
}

// Une requête par modèle, toutes les positions à la fois ; essaie les identifiants de secours.
async function fetchModel(base, vars, model, extra) {
  const lat = SPOTS.map((s) => s.lat).join(","), lon = SPOTS.map((s) => s.lon).join(",");
  let lastErr;
  for (const id of model.ids) {
    const url = `${base}?latitude=${lat}&longitude=${lon}&hourly=${vars}&models=${id}&timezone=Europe%2FParis&forecast_days=4${extra || ""}`;
    try {
      const j = await getJSON(url);
      const arr = Array.isArray(j) ? j : [j];
      return { model, id, data: arr };
    } catch (e) { lastErr = e; }
  }
  return { model, error: String(lastErr && lastErr.message || lastErr) };
}

// Fichier publié dans le dépôt par un robot (marc.json) : lu sur le site par l'URL, et par le robot d'alertes sur le disque.
async function fetchLocal(model) {
  try {
    let j;
    if (typeof window === "undefined") { const fs = await import("node:fs/promises"); j = JSON.parse(await fs.readFile(model.file, "utf8")); }
    else j = await getJSON(`./${model.file}?t=${Date.now()}`);
    if (!j.spots || Date.now() - Date.parse(j.generatedAt) > 36 * 3600e3) throw new Error("fichier absent ou trop ancien");
    return { model, id: model.file, local: j, data: true };
  } catch (e) { return { model, error: String(e.message || e) }; }
}

export async function fetchAll() {
  const W = "https://api.open-meteo.com/v1/forecast";
  const M = "https://marine-api.open-meteo.com/v1/marine";
  const jobs = [
    ...WIND_MODELS.map((m) => fetchModel(W, WIND_VARS, m, "&wind_speed_unit=kn")),
    ...WAVE_MODELS.map((m) => (m.file ? fetchLocal(m) : fetchModel(M, WAVE_VARS, m))),
  ];
  const lat = SPOTS.map((s) => s.lat).join(","), lon = SPOTS.map((s) => s.lon).join(",");
  const sea = getJSON(`${M}?latitude=${lat}&longitude=${lon}&hourly=${SEA_VARS}&timezone=Europe%2FParis&forecast_days=4`).catch((e) => ({ error: String(e.message) }));
  const sun = getJSON(`${W}?latitude=${SPOTS[0].lat}&longitude=${SPOTS[0].lon}&daily=sunrise,sunset&timezone=Europe%2FParis&forecast_days=4`).catch(() => null);
  const res = await Promise.all(jobs);
  return { wind: res.slice(0, WIND_MODELS.length), wave: res.slice(WIND_MODELS.length), sea: await sea, sun: await sun, fetchedAt: new Date().toISOString() };
}

// ---------- assemblage ----------
function wmean(items) { // items: [{v, w}]
  const ok = items.filter((x) => x.v != null && !Number.isNaN(x.v));
  if (!ok.length) return null;
  const sw = ok.reduce((a, x) => a + x.w, 0);
  return ok.reduce((a, x) => a + x.v * x.w, 0) / sw;
}
function wdir(items) { // moyenne vectorielle pondérée d'angles (provenance)
  const ok = items.filter((x) => x.v != null);
  if (!ok.length) return null;
  let sx = 0, sy = 0;
  ok.forEach((x) => { const r = (x.v * Math.PI) / 180; sx += Math.sin(r) * x.w; sy += Math.cos(r) * x.w; });
  return ((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360;
}
const spread = (vals) => { const v = vals.filter((x) => x != null); return v.length > 1 ? Math.max(...v) - Math.min(...v) : null; };

// MARC donne deux houles (partitions WW3). On garde celle qui arrive le mieux sur le spot : énergie h²·T
// pondérée par l'orientation de la plage (24/11/2026 : houle d'ouest + petite mer de nord à Wimereux).
function pickSwell(parts, facing) {
  const ok = parts.filter((p) => p && p.h != null);
  if (!ok.length) return { swh: 0, swp: null, swd: null };
  const score = (p) => p.h * p.h * (p.t || 0) * Math.max(0, Math.cos((angDiff(p.d, facing) * Math.PI) / 180));
  const best = ok.reduce((a, b) => (score(b) > score(a) ? b : a));
  return { swh: best.h, swp: best.t, swd: best.d };
}

export function buildHours(raw) {
  const spots = {};
  SPOTS.forEach((s, i) => {
    const byTime = new Map();
    const slot = (t) => { if (!byTime.has(t)) byTime.set(t, { t, wind: {}, wave: {} }); return byTime.get(t); };
    raw.wind.forEach((r) => {
      const d = r.data && r.data[i]; if (!d || !d.hourly) return;
      d.hourly.time.forEach((t, k) => {
        const s_ = d.hourly.wind_speed_10m[k]; if (s_ == null) return;
        slot(t).wind[r.model.key] = { s: s_, d: d.hourly.wind_direction_10m[k], g: d.hourly.wind_gusts_10m[k] };
      });
    });
    raw.wave.forEach((r) => {
      if (r.local) { // MARC : partitions WW3 (ws = mer du vent, sw1 = houle principale)
        (r.local.spots[s.id] || []).forEach((x) => {
          if (x.hs == null) return;
          slot(x.t).wave[r.model.key] = {
            hs: x.hs, t: x.tm, dir: x.dir,
            wwh: x.ws ? x.ws.h : 0, wwp: x.ws ? x.ws.t : null, wwd: x.ws ? x.ws.d : null,
            ...pickSwell([x.sw1, x.sw2], s.facing),
          };
        });
        return;
      }
      const d = r.data && r.data[i]; if (!d || !d.hourly) return;
      const h = d.hourly;
      h.time.forEach((t, k) => {
        if (h.wave_height[k] == null) return;
        slot(t).wave[r.model.key] = {
          hs: h.wave_height[k], t: h.wave_period ? h.wave_period[k] : null, dir: h.wave_direction ? h.wave_direction[k] : null,
          wwh: h.wind_wave_height ? h.wind_wave_height[k] : null, wwp: h.wind_wave_period ? h.wind_wave_period[k] : null, wwd: h.wind_wave_direction ? h.wind_wave_direction[k] : null,
          swh: h.swell_wave_height ? h.swell_wave_height[k] : null, swp: h.swell_wave_period ? h.swell_wave_period[k] : null, swd: h.swell_wave_direction ? h.swell_wave_direction[k] : null,
        };
      });
    });
    const seaArr = raw.sea && !raw.sea.error ? (Array.isArray(raw.sea) ? raw.sea : [raw.sea]) : [];
    const sd = seaArr[i] && seaArr[i].hourly;
    if (sd) sd.time.forEach((t, k) => { const o = slot(t); o.tide = sd.sea_level_height_msl ? sd.sea_level_height_msl[k] : null; o.sst = sd.sea_surface_temperature ? sd.sea_surface_temperature[k] : null; });

    const hours = [...byTime.values()].sort((a, b) => (a.t < b.t ? -1 : 1)).map((h) => {
      // Biais de période d'EWAM sur la houle d'ouest (bouée d'Ambleteuse) : 20/11 7 s prévus contre 12,7 s mesurés,
      // 21/11 6,9 contre 9,9 s, 23/11 7,3 contre 10,0 s → période de houle EWAM + 2,5 s quand elle vient du 200-300°.
      const E = h.wave.ewam;
      if (E && E.swp != null && E.swd != null && inRange(E.swd, [200, 300])) h.wave.ewam = { ...E, swpRaw: E.swp, swp: E.swp + SWP_BIAS };
      let w = WIND_MODELS.filter((m) => h.wind[m.key]);
      let v = WAVE_MODELS.filter((m) => h.wave[m.key]);
      const wAll = w, vAll = v; // la confiance reste calculée sur l'accord entre tous les modèles
      // Poids selon l'échéance (règle de Henry, 19/11/2026) :
      // - vent à moins de 24 h : AROME 1,3 km SEUL (le plus précis d'expérience) ; les autres ne servent que s'il manque ;
      //   24-36 h : AROME dominant ; au-delà : poids de base.
      // - vagues à moins de 24 h : ICON-EWAM SEUL (le plus juste face à la bouée d'Ambleteuse, 5 fois sur 6 en octobre) ;
      //   24-48 h : EWAM dominant ; au-delà : poids de base.
      const leadH = (Date.parse(h.t + ":00") - Date.now()) / 3600e3;
      const only = (list, key) => (list.some((m) => m.key === key) ? list.filter((m) => m.key === key) : list);
      // Vagues à moins de 24 h : ICON-EWAM et MARC Ifremer à égalité (les autres seulement s'ils manquent tous les deux).
      const best = v.filter((m) => m.key === "ewam" || m.key === "marc");
      if (leadH <= 24) { w = only(w, "arome"); if (best.length) v = best; }
      const WSHORT = { arome: 4, icond2: 1.5, ecmwf: 0.7, gfs: 0.2 }, VSHORT = { ewam: 4, marc: 4, mfwam: 1, ecwam: 0.7, gfswave: 0.2 };
      const wW = (m) => (leadH <= 36 ? WSHORT[m.key] ?? m.weight : m.weight);
      const vW = (m) => (leadH <= 48 ? VSHORT[m.key] ?? m.weight : m.weight);
      const W = (f) => w.map((m) => ({ v: h.wind[m.key][f], w: wW(m) }));
      const V = (f) => v.map((m) => ({ v: h.wave[m.key][f], w: vW(m) }));
      // Houle : si les modèles voient des houles de directions différentes (écart > 40°), on ne fait pas la moyenne
      // des directions (elle donnerait une houle qui n'existe pas) : on garde celles qui arrivent face au spot (±75°),
      // et parmi elles les vraies houles (≥ 7 s). 03/12/2026 : EWAM classait en « houle » une mer de N à 5 s,
      // MARC voyait la houle d'OSO à 9,2 s ; Wimereux était très propre.
      let vs = v.filter((m) => h.wave[m.key].swd != null && h.wave[m.key].swh != null);
      const sds = vs.map((m) => h.wave[m.key].swd);
      if (sds.length > 1 && Math.max(...sds.flatMap((a) => sds.map((b) => angDiff(a, b)))) > 40) {
        const faced = vs.filter((m) => angDiff(h.wave[m.key].swd, s.facing) <= 75);
        if (faced.length) vs = faced;
        const longP = vs.filter((m) => (h.wave[m.key].swp ?? 0) >= 7);
        if (longP.length) vs = longP;
      }
      const VS = (f) => vs.map((m) => ({ v: h.wave[m.key][f], w: vW(m) }));
      h.c = {
        wind: wmean(W("s")), gust: wmean(W("g")), wdir: wdir(W("d")),
        hs: wmean(V("hs")), tm: wmean(V("t")), wd: wdir(V("dir")),
        wwh: wmean(V("wwh")), wwp: wmean(V("wwp")), wwd: wdir(V("wwd")),
        swh: wmean(VS("swh")), swp: wmean(VS("swp")), swd: wdir(VS("swd")), swellModels: vs.map((m) => m.key),
        nWind: wAll.length, nWave: vAll.length, windModel: w.length === 1 ? w[0].label : null, waveModel: v.length <= 2 ? v.map((m) => m.label).join(" + ") : null,
        swpBy: Object.fromEntries(best.map((m) => [m.key, h.wave[m.key].swp])),
        windSpread: spread(wAll.map((m) => h.wind[m.key].s)), hsSpread: spread(vAll.map((m) => h.wave[m.key].hs)),
      };
      return h;
    });
    const tides = tideExtremes(hours);
    // Minutes par rapport à la pleine mer la plus proche (négatif = avant la PM, pendant le montant).
    const pms = tides.filter((x) => x.type === "PM").map((x) => Date.parse(x.t + ":00Z"));
    hours.forEach((h) => {
      if (!pms.length) return;
      const t = Date.parse(h.t + ":00Z");
      const near = pms.reduce((m, p) => (Math.abs(p - t) < Math.abs(m - t) ? p : m));
      if (Math.abs(near - t) <= 7 * 3600e3) h.c.pmMin = Math.round((t - near) / 60000);
      // Marnage (modèle) de la marée en cours : PM la plus proche moins la BM qui la suit (ou la précède)
      const pm = tides.find((x) => x.type === "PM" && Date.parse(x.t + ":00Z") === near);
      const i = tides.indexOf(pm), bm = tides[i + 1]?.type === "BM" ? tides[i + 1] : tides[i - 1]?.type === "BM" ? tides[i - 1] : null;
      if (pm && bm) h.c.range = Math.round((pm.h - bm.h) * 10) / 10;
    });
    spots[s.id] = { spot: s, hours, tides };
  });
  return spots;
}

export const TIDE_LAG_MIN = 22; // min, retard de phase de la marée du modèle face à l'annuaire
export function tideExtremes(hours) {
  const out = [];
  for (let k = 1; k < hours.length - 1; k++) {
    const a = hours[k - 1].tide, b = hours[k].tide, c = hours[k + 1].tide;
    if (a == null || b == null || c == null) continue;
    if (!((b > a && b >= c) || (b < a && b <= c))) continue;
    // Heure fine par parabole sur les 3 points horaires, plus le retard de phase du modèle
    // (23/11/2026 : BM 17 h 41 et PM 23 h 02 à Wimereux, modèle interpolé 17 h 17 et 22 h 40 → +22 min)
    const den = a - 2 * b + c, off = den ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0;
    const ms = Date.parse(hours[k].t + ":00Z") + Math.round(off * 60 + TIDE_LAG_MIN) * 60000;
    out.push({ t: new Date(ms).toISOString().slice(0, 16), type: b > a ? "PM" : "BM", h: Math.round((b - (0.25 * (a - c) * off)) * 100) / 100 });
  }
  return out;
}

export function daylight(sun) {
  if (!sun || !sun.daily) return null;
  return sun.daily.time.map((d, k) => ({ day: d, rise: sun.daily.sunrise[k], set: sun.daily.sunset[k] }));
}
export function isDay(t, days) {
  if (!days) { const h = +t.slice(11, 13); return h >= 8 && h <= 18; }
  const d = days.find((x) => x.day === t.slice(0, 10));
  return d ? t >= d.rise.slice(0, 13) && t <= d.set : true;
}

// ---------- évaluations ----------
const confidence = (c) => {
  if (c.nWind < 2 && c.nWave < 2) return "faible";
  const ws = c.windSpread ?? 0, hs = c.hsSpread ?? 0;
  if (ws <= 4 && hs <= 0.3) return "haute";
  if (ws <= 8 && hs <= 0.6) return "moyenne";
  return "faible";
};

// Surf (planche) : mêmes règles de spot (exposition, vent, marée, secteurs) que le surf foil, avec des seuils plus hauts.
export const evalSurf = (c, spot) => evalProne(c, spot, "surf");
// Planche de surf conseillée selon la taille (pas encore de quiver surf renseigné).
export function boardFor(heff) {
  if (heff < 0.8) return { label: "Longboard ou mousse", note: "petit et mou : du volume" };
  if (heff < 1.5) return { label: "Shortboard ou fish", note: null };
  return { label: "Shortboard, step-up si ça cogne", note: null };
}
export function evalProne(c, spot, mode = "prone") {
  const SURF = mode === "surf";
  if (spot.windsea) return evalProneWindsea(c, spot, mode);
  const swh = c.swh ?? 0, swp = c.swp ?? c.tm ?? 0, swd = c.swd ?? c.wwd;
  const outSector = spot.swellSector && swd != null && !inRange(swd, spot.swellSector);
  const exp = outSector ? 0 : swd == null ? 0.6 : (() => { const d = angDiff(swd, spot.facing); return d <= 45 ? 1 : d <= 75 ? 0.6 : d <= 100 ? 0.25 : 0; })();
  const heff = swh * exp, P = power(heff, swp);
  const sheltered = spot.shelter && c.wdir != null && inRange(c.wdir, spot.shelter.wind);
  const st = sheltered ? { key: "off", label: spot.shelter.label } : c.wdir == null ? { key: "side" } : shoreType(c.wdir, spot.facing);
  const w = c.wind ?? 0;
  const clean = w < 8 || ((st.key === "off" || st.key === "sideoff") && w <= 18) || (st.key === "side" && w <= 11);
  const messy = (st.key === "on" || st.key === "sideon") && w >= 12;
  const T = THRESHOLDS[mode];
  let level = "no";
  if (P >= T.goPower && swp >= T.goPeriod && clean && heff <= T.maxHs && heff >= (T.goHs ?? 0)) level = "go";
  else if (P >= T.maybePower && swp >= T.maybePeriod && !messy && heff <= T.maxHs + 0.5 && heff >= (T.maybeHs ?? 0)) level = "maybe";
  // Mer du vent résiduelle (réglage par spot) : mer totale du secteur, vent retombé
  const WA = spot.windseaAlso && (SURF ? { ...spot.windseaAlso, ...T.windseaAlso } : spot.windseaAlso);
  let extraWhy = null;
  if (WA && level !== "go") {
    const hs = c.hs ?? 0, tm = c.tm ?? 0, d = c.wd ?? c.wwd;
    const calm = w <= WA.windMax || ((st.key === "off" || st.key === "sideoff") && w <= 18);
    if (d != null && inRange(d, WA.sector) && calm) {
      const lv = hs >= WA.goHs && tm >= WA.goT && w <= WA.windMax - 2 ? "go" : hs >= WA.maybeHs && tm >= WA.maybeT ? "maybe" : "no";
      if (LV[lv] > LV[level]) { level = lv; extraWhy = `mer du vent résiduelle ${round(hs)} m · ${round(tm, 1)} s ${compass(d)}, vent retombé`; }
    }
  }
  // Petite houle longue + vent propre (réglage par spot)
  const LS = spot.longSwell && (SURF ? { ...spot.longSwell, ...T.longSwell } : spot.longSwell);
  if (LS && clean && swp >= LS.minT) {
    if (heff >= LS.goHs) level = "go";
    else if (heff >= LS.maybeHs && level === "no") { level = "maybe"; }
  }
  const why = [`houle ${round(heff)} m · ${round(swp, 0)} s ${compass(swd)}${c.swpBy && c.swpBy.ewam != null && c.swpBy.marc != null ? (c.swellModels && c.swellModels.length === 1 ? ` (houle vue par ${c.swellModels[0] === "marc" ? "MARC" : "EWAM"} ; l'autre modèle voyait une mer courte de ${round(c.swellModels[0] === "marc" ? c.swpBy.ewam : c.swpBy.marc, 0)} s)` : ` (EWAM ${round(c.swpBy.ewam, 0)} s, MARC ${round(c.swpBy.marc, 0)} s)`) : ""}`, `${round(P)} kW/m`, `vent ${round(w, 0)} nds ${compass(c.wdir)} ${st.label || ""}`.trim()];
  if (extraWhy) why.unshift(extraWhy);
  if (outSector) why.unshift(`houle de ${compass(swd)} : ne rentre pas (houle d'ouest uniquement)`);
  // Mer saturée (Wimereux, 20/11/2026 8 h : 1,7 m dont 1,4 m de mer du vent à 5 s sur 1,1 m de houle à 12,7 s →
  // « ultra brouillon, vagues très rapprochées, déferlent très loin du bord, presque impraticable »).
  if (!spot.windsea && level !== "no" && (c.hs ?? 0) >= 1.5 && (c.wwh ?? 0) >= 0.8 * (c.swh ?? 0)) {
    level = (c.hs ?? 0) >= 2 ? "no" : "maybe";
    why.unshift(`mer saturée : ${round(c.hs)} m dont ${round(c.wwh)} m de mer du vent, vagues rapprochées qui cassent loin`);
  }
  // Fenêtre de marée propre au spot (ex. La Crèche : deuxième partie du descendant)
  if (spot.tideProne && level !== "no") {
    const TP = spot.tideProne.vives && (c.range ?? 0) >= spot.tideProne.vives.range ? { ...spot.tideProne, ...spot.tideProne.vives } : spot.tideProne;
    if (c.pmMin == null) why.push("marée inconnue");
    else if (c.pmMin < TP.from || c.pmMin > TP.to) {
      if (TP.soft) { if (level === "go") level = "maybe"; }
      else level = c.pmMin >= TP.from - 60 && c.pmMin <= TP.to + 30 ? "maybe" : "no";
      why.push(`marée : vise la ${TP.label}`);
    }
    else why.push(`bonne marée : ${TP.label}`);
  }
  if (heff > T.maxHs) why.push("trop gros");
  if (spot.sub && level !== "no" && c.wind >= 5 && c.wdir != null && !inRange(c.wdir, spot.sub.offshore))
    why.push(`${spot.sub.name} : vent de travers, préfère ${spot.sub.best}`);
  const foil = level === "no" || SURF ? null : foilFor("prone", { heff, T: swp });
  const board = level === "no" || !SURF ? null : boardFor(heff);
  if (foil) why.push(`foil ${foil.label}${foil.note ? ` — ${foil.note}` : ""}`);
  if (board) why.push(`${board.label}${board.note ? ` — ${board.note}` : ""}`);
  return { level, score: Math.min(100, Math.round((P / (SURF ? 5 : 3)) * 60 + (clean ? 30 : 0) + Math.min(10, swp))), P: round(P), heff: round(heff), swp: round(swp, 0), foil, board, why };
}

// Spots de mer du vent (Calais) : mer totale (houle + mer du vent) venant du secteur N à E, périodes courtes acceptées,
// et seulement dans la fenêtre de marée du spot.
function evalProneWindsea(c, spot, mode = "prone") {
  const SURF = mode === "surf";
  const Z = SURF ? { ...spot.windsea, ...THRESHOLDS.surf.windsea } : spot.windsea;
  const hs = c.hs ?? 0, tm = c.tm ?? 0, d = c.wd ?? c.wwd ?? c.swd;
  const exp = d == null ? 0.6 : inRange(d, Z.sector) ? 1 : 0.3;
  const heff = hs * exp, P = power(heff, tm);
  const sheltered = spot.shelter && c.wdir != null && inRange(c.wdir, spot.shelter.wind);
  const st = sheltered ? { key: "off", label: spot.shelter.label } : c.wdir == null ? { key: "side" } : shoreType(c.wdir, spot.facing);
  const w = c.wind ?? 0;
  const clean = w < 8 || ((st.key === "off" || st.key === "sideoff") && w <= 18) || (st.key === "side" && w <= Z.sideMax);
  const messy = (st.key === "on" || st.key === "sideon") && w >= 14;
  let level = "no";
  if (heff >= Z.goHs && tm >= Z.goT && clean && heff <= THRESHOLDS[mode].maxHs) level = "go";
  else if (heff >= Z.maybeHs && tm >= Z.maybeT && !messy) level = "maybe";
  const why = [`mer ${round(heff)} m · ${round(tm, 1)} s ${compass(d)}`, `vent ${round(w, 0)} nds ${compass(c.wdir)} ${st.label || ""}`.trim()];
  if (messy) why.push("trop haché");
  if (spot.tide && level !== "no") {
    if (c.pmMin == null) why.push("marée inconnue");
    else if (c.pmMin < spot.tide.from || c.pmMin > spot.tide.to) { level = "no"; why.push(`hors marée : vise la ${spot.tide.label}`); }
    else why.push(c.pmMin < 0 ? `PM dans ${fmtMin(-c.pmMin)}` : `PM il y a ${fmtMin(c.pmMin)}`);
  }
  const score = level === "no" ? 0 : Math.min(100, Math.round(heff * 50 + (clean ? 30 : 0) + Math.min(10, tm)));
  const foil = level === "no" || SURF ? null : foilFor("prone", { heff, T: tm });
  const board = level === "no" || !SURF ? null : boardFor(heff);
  if (foil) why.push(`foil ${foil.label}`);
  if (board) why.push(board.label);
  return { level, score, P: round(P), heff: round(heff), swp: round(tm, 1), foil, board, why };
}
const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);

export function evalDownwind(c, run) {
  const T = THRESHOLDS.downwind;
  const w = c.wind ?? 0, g = c.gust ?? w, d = c.wdir;
  if (d == null) return { level: "no", why: ["vent inconnu"] };
  const st = shoreType(d, run.facing);
  const dirOk = inRange(d, run.wind), ideal = inRange(d, run.ideal);
  const safe = !(st.key === "off" || st.key === "sideoff");
  const bumps = (c.wwh ?? c.hs ?? 0) >= T.bumpsHs && (c.wwp ?? c.tm ?? 0) >= T.bumpsT;
  const weakBumps = (c.wwh ?? c.hs ?? 0) >= 0.4 && (c.wwp ?? c.tm ?? 0) >= 4;
  const tooMuch = w > T.maxMean || g > T.maxGust + 4;
  let level = "no", support = null;
  if (dirOk && safe && !tooMuch && bumps && w >= T.paddle && g <= T.maxGust) { level = "go"; support = "paddle"; }
  else if (dirOk && safe && !tooMuch && weakBumps && w >= T.wing && g <= T.maxGust + 4) { level = w >= T.paddle ? "go" : "maybe"; support = "wing"; }
  const why = [`vent ${round(w, 0)} nds (raf. ${round(g, 0)}) ${compass(d)}`, `bosses ${round(c.wwh ?? c.hs)} m · ${round(c.wwp ?? c.tm, 1)} s`];
  if (!safe) why.push(`${st.label} : dangereux`);
  else if (!dirOk) why.push("mauvais axe");
  if (tooMuch) why.push("trop fort");
  const score = level === "no" ? 0 : Math.min(100, Math.round(40 + (w - T.wing) * 3 + (ideal ? 15 : 0) + (bumps ? 15 : 0)));
  const gear = level === "no" ? null : gearFor(w, g, { parawingOnly: true });
  if (gear) why.push(`départ en ${gear.label.replace("Parawing", "parawing")} puis voile rangée${gear.note ? ` (${gear.note})` : ""}`);
  const foil = level === "no" ? null : foilFor("downwind", { wind: w, heff: c.hs ?? 0 });
  if (foil) why.push(`foil ${foil.label}${foil.note ? ` — ${foil.note}` : ""}`);
  return { level, support, gear, foil, score, why };
}

export function evalWing(c, spot, weight) {
  const T = THRESHOLDS.wing; const w = c.wind ?? 0, g = c.gust ?? w;
  if (c.wdir == null) return { level: "no", why: [] };
  const shel = spot.shelter && inRange(c.wdir, spot.shelter.wind);
  const st = shel ? { key: "side", label: spot.shelter.label } : shoreType(c.wdir, spot.facing);
  const safe = !(st.key === "off" || st.key === "sideoff");
  let level = "no";
  if (safe && w >= T.min + 2 && w <= T.max && g <= T.maxGust) level = "go";
  else if (safe && w >= T.min && w <= T.max + 2 && g <= T.maxGust + 4) level = "maybe";
  const br = spot.flat ? null : barre(st, c);
  const gear = gearFor(w, g, { swell: (c.swh ?? 0) >= 0.4 || (c.hs ?? 0) >= 0.7, kg: weight });
  const why = [`${round(w, 0)} nds (raf. ${round(g, 0)}) ${compass(c.wdir)} ${st.label}`];
  if (gear) why.push(gear.label + (gear.note ? ` (${gear.note})` : ""));
  if (br === "full" && level !== "no") { level = "no"; why.unshift(`barre infranchissable (onshore, mer ${round(c.hs)} m) : plan B rade de Boulogne`); }
  else if (br === "hard" && level === "go") { level = "maybe"; why.unshift(`barre difficile (mer ${round(c.hs)} m)`); }
  const foil = gear ? foilFor(gear.type, { wind: w }) : null;
  if (foil) why.push(`foil ${foil.label}${foil.note ? ` — ${foil.note}` : ""}`);
  return { level, score: level === "no" ? 0 : Math.round(50 + Math.min(30, w)), size: gear?.size ?? wingSize(w, weight), gear, foil, why };
}

// Matériel de Henry : wing Cabrinha Mantis 4 m² (12 à 25 nds, préférée à 12-16 nds) ; au-delà, surtout avec de la houle,
// parawings Cabrinha Nomad 3,8 / 3 / 2,5 m². Le downwind se fait toujours en départ parawing, voile rangée ensuite.
// Le downwind se fait toujours en départ parawing, voile rangée ensuite.
export const QUIVER = {
  wing: { min: 12, max: 16, name: "Mantis", size: 4, upTo: 25 }, // wing Cabrinha Mantis 4 m² : 12 à 25 nds, préférée à 12-16 nds
  parawing: [{ size: 3.8, min: 15, max: 20 }, { size: 3, min: 20, max: 25 }, { size: 2.5, min: 25, max: 40 }],
};
const m2 = (x) => String(x).replace(".", ",") + " m²";
// Surf kite : Cabrinha Drifter 5 m² + surf Skill it 5'3 (Henry). Dans la rade : navigation à plat.
export function evalKite(c, spot) {
  const T = THRESHOLDS.kite, w = c.wind ?? 0, g = c.gust ?? w;
  if (c.wdir == null) return { level: "no", why: [] };
  const shel = spot.shelter && inRange(c.wdir, spot.shelter.wind);
  const st = shel ? { key: "side", label: spot.shelter.label } : shoreType(c.wdir, spot.facing);
  const safe = !(st.key === "off" || st.key === "sideoff");
  const hs = c.hs ?? 0, waves = spot.flat || hs >= T.minHs;
  let level = "no";
  if (safe && waves && w >= T.min + 2 && w <= T.max && g <= T.maxGust) level = "go";
  else if (safe && waves && w >= T.min && w <= T.max + 2 && g <= T.maxGust + 4) level = "maybe";
  const why = [`${round(w, 0)} nds (raf. ${round(g, 0)}) ${compass(c.wdir)} ${st.label}`, spot.flat ? "plan d'eau abrité, sans vagues" : `mer ${round(hs)} m`, "Drifter 5 m² · Skill it 5'3"];
  const br = spot.flat ? null : barre(st, c);
  if (br && level !== "no") { level = br === "full" ? "no" : "maybe"; why.unshift(br === "full" ? `barre très dure (onshore, mer ${round(hs)} m) : peu de plaisir, plan B rade` : "barre difficile"); }
  if (!waves && !spot.flat) why.push("pas assez de vagues pour le surf kite");
  return { level, score: level === "no" ? 0 : Math.round(50 + Math.min(30, w) + hs * 5), why };
}

export function gearFor(w, g, { swell = false, parawingOnly = false, kg = 75 } = {}) {
  if (w == null || w < (parawingOnly ? 13 : QUIVER.wing.min)) return null;
  const Q = QUIVER, gg = g ?? w;
  if (!parawingOnly && (w < Q.parawing[0].min || (w <= Q.wing.max && !swell))) {
    return { type: "wing", size: Q.wing.size, label: `Wing ${Q.wing.name} ${m2(Q.wing.size)}`, note: w > Q.wing.max - 1 && swell ? "ou parawing Nomad 3,8 m² si la houle est là" : null };
  }
  const p = Q.parawing.find((x) => w < x.max) || Q.parawing.at(-1);
  const i = Q.parawing.indexOf(p), smaller = Q.parawing[i + 1];
  const alt = !parawingOnly && !swell && w <= Q.wing.upTo && gg <= Q.wing.upTo + 3 ? `ou wing ${Q.wing.name} ${m2(Q.wing.size)}, sans houle` : null;
  const note0 = w < p.min ? `un peu juste pour la ${m2(p.size)} (${p.min}-${p.max} nds)` :
    // Calage 15/11/2026 (Nomad 3 m², ~20-22 nds, rafales 26-31 de SSW) : bonne taille, mais « à la rue » dans les rafales.
    smaller && gg >= p.max + 8 ? `rafales à ${Math.round(gg)} nds : prends la ${m2(smaller.size)}` :
    gg >= p.max + 3 ? `rafales à ${Math.round(gg)} nds : bonne taille, mais tu seras à la rue dans les rafales${smaller ? ` (la ${m2(smaller.size)} si tu veux du contrôle)` : ""}` : null;
  const note = [note0, alt].filter(Boolean).join(" ; ") || null;
  return { type: "parawing", size: p.size, label: `Parawing Nomad ${m2(p.size)}`, note };
}

// Foils North de Henry (16/11/2026) : SF 1080 / 830 / 680, DW 820 ; stabs S185, S145v2, S122 ; fuselages C600 (court) et C650 (moyen).
const F = {
  big: "SF 1080 · S185 · C650",       // surf foil petit / wing tout petit temps, pumping
  mid: "SF 830 · S145v2 · C600",      // surf foil gros, wing, parawing (garder de la vitesse)
  fast: "SF 680 · S145v2 · C600",     // houle rapide (pas encore essayé)
  dw: "DW 820 · S122",                // downwind (à retester)
};
export function foilFor(kind, c = {}) {
  const w = c.wind ?? 0, h = c.heff ?? 0, T = c.T ?? 0;
  if (kind === "prone") {
    if (h >= 0.8 && T >= 10) return { label: F.mid, note: `ou ${F.fast} pour suivre une houle rapide (à essayer)` };
    if (h >= 0.6) return { label: F.mid, note: null };
    return { label: F.big, note: "pour le pumping entre les vagues" };
  }
  if (kind === "wing") return w < 14 ? { label: F.big, note: "petit temps, pumping" } : { label: F.mid, note: null };
  if (kind === "parawing") return w < 17 ? { label: F.big, note: "bas de plage : plus de portance" } : { label: F.mid, note: "garde de la vitesse" };
  if (kind === "downwind") return { label: F.mid, note: w >= 20 && h >= 0.8 ? `ou ${F.dw} si les bosses sont longues (à retester)` : null };
  return null;
}

export const wingSize = (kt, kg = 75) => {
  if (!kt || kt < 8) return null;
  const a = Math.max(2.5, Math.min(7, (kg * 1.1) / kt));
  return Math.round(a * 2) / 2;
};

// Toutes les disciplines d'un spot pour une heure donnée (homespot, barre des 3 jours, carte).
// Disciplines proposées sur un spot : liste explicite (kinds) ou, par défaut, tout sauf restriction proneOnly.
export const spotHas = (s, k) => (s.kinds ? s.kinds.includes(k) : k === "prone" || k === "surf" || !s.proneOnly);
// Disciplines : le site est centré surf et surf foil ; les autres s'activent dans « Mon compte » (02/01/2027).
export const KINDS = ["surf", "prone", "wing", "downwind", "kite"];
export const KIND_LABEL = { surf: "Surf", prone: "Surf foil", wing: "Wing / parawing", downwind: "Downwind", kite: "Surf kite" };
export const DEFAULT_KINDS = ["surf", "prone"];

export function evalHour(spotId, h, days, weight = 75, kinds = KINDS) {
  const s = SPOTS.find((x) => x.id === spotId);
  const day = isDay(h.t, days);
  const on = (k) => kinds.includes(k) && spotHas(s, k);
  const items = [
    ...(on("surf") ? [{ kind: "surf", label: "Surf", ...evalSurf(h.c, s) }] : []),
    ...(on("prone") ? [{ kind: "prone", label: "Surf foil", ...evalProne(h.c, s) }] : []),
    ...(on("wing") ? [{ kind: "wing", label: "Wing", ...evalWing(h.c, s, weight) }] : []),
    ...(on("kite") ? [{ kind: "kite", label: "Surf kite", ...evalKite(h.c, s) }] : []),
    ...RUNS.filter((r) => r.spot === spotId && kinds.includes("downwind")).map((r) => ({ kind: "downwind", label: `Downwind ${r.name}`, run: r.id, ...evalDownwind(h.c, r) })),
  ].map((x) => (day ? x : { ...x, level: "no" }));
  if (!items.length) items.push({ kind: kinds[0] || "surf", label: KIND_LABEL[kinds[0]] || "Surf", level: "no", score: 0, why: [] });
  const best = items.reduce((m, x) => (LV[x.level] > LV[m.level] || (LV[x.level] === LV[m.level] && (x.score ?? 0) > (m.score ?? 0)) ? x : m), items[0]);
  return { day, items, best, level: best.level };
}

// ---------- fenêtres ----------
export const LV = { no: 0, maybe: 1, go: 2 };
function windowsFrom(hours, evalFn, meta, days, nowIso, endIso) {
  const out = []; let cur = null;
  const end = endIso.slice(0, 13);
  hours.forEach((h) => {
    if (h.t.slice(0, 13) < nowIso.slice(0, 13) || h.t.slice(0, 13) > end) return;
    const e = isDay(h.t, days) ? evalFn(h.c) : { level: "no" };
    if (e.level !== "no") {
      if (!cur) cur = { ...meta, start: h.t, end: h.t, best: e, level: e.level, conf: confidence(h.c), hours: 0, wdirs: [] };
      if (h.c.wdir != null) cur.wdirs.push(h.c.wdir);
      cur.end = h.t; cur.hours++;
      if (LV[e.level] > LV[cur.level]) cur.level = e.level;
      if ((e.score ?? 0) > (cur.best.score ?? 0)) { cur.best = e; cur.conf = confidence(h.c); cur.peak = h.t; }
    } else if (cur) { out.push(cur); cur = null; }
  });
  if (cur) out.push(cur);
  return out.filter((w) => w.hours >= 2 || w.level === "go");
}

export function analyse(spots, days, { now = new Date(), weight = 75, horizonH = 78, kinds = KINDS } = {}) {
  const nowIso = toLocalIso(now), endIso = toLocalIso(new Date(now.getTime() + horizonH * 3600e3));
  const wins = [];
  SPOTS.forEach((s) => {
    const hrs = spots[s.id].hours;
    const on = (k) => kinds.includes(k) && spotHas(s, k);
    if (on("surf")) wins.push(...windowsFrom(hrs, (c) => evalSurf(c, s), { kind: "surf", label: "Surf", where: s.short, spot: s.id }, days, nowIso, endIso));
    if (on("prone")) wins.push(...windowsFrom(hrs, (c) => evalProne(c, s), { kind: "prone", label: "Surf foil", where: s.short, spot: s.id }, days, nowIso, endIso));
    if (on("wing")) wins.push(...windowsFrom(hrs, (c) => evalWing(c, s, weight), { kind: "wing", label: "Wing", where: s.short, spot: s.id }, days, nowIso, endIso));
    if (on("kite")) wins.push(...windowsFrom(hrs, (c) => evalKite(c, s), { kind: "kite", label: "Surf kite", where: s.short, spot: s.id }, days, nowIso, endIso));
  });
  if (kinds.includes("downwind")) RUNS.forEach((r) => {
    wins.push(...windowsFrom(spots[r.spot].hours, (c) => evalDownwind(c, r), { kind: "downwind", label: "Downwind", where: r.name, run: r.id, spot: r.spot }, days, nowIso, endIso));
  });
  wins.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : LV[b.level] - LV[a.level]));
  return wins;
}

// Heure locale Europe/Paris au format « 2026-10-25T07:00 » (comme les réponses Open-Meteo).
export function toLocalIso(d) {
  const p = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  return p.replace(" ", "T");
}

export function nowHour(spots, spotId, now = new Date()) {
  const iso = toLocalIso(now).slice(0, 13);
  return spots[spotId].hours.find((h) => h.t.slice(0, 13) === iso) || spots[spotId].hours[0];
}
