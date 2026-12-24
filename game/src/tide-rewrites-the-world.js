// The one strong hook: a district bell rewrites its district. Ringing cycles
// DRAINED -> STREET TIDE -> FLOODED, and the same streets change what they
// are: roads become canals, roofs become streets, sunken doors open in mud.

import { DISTRICTS, WORLD, districtAt } from "./world-data-districts-landmarks.js";

export function createTides() {
  return DISTRICTS.map((d) => d.startTide);
}

export function ringBell(tides, district) {
  tides[district] = (tides[district] + 1) % 3;
  return tides[district];
}

// Roads run through every district centre: one avenue each way, plus the
// ring streets that join district to district.
export function isRoad(x, y) {
  const localX = ((x % WORLD.districtW) + WORLD.districtW) % WORLD.districtW;
  const localY = ((y % WORLD.districtH) + WORLD.districtH) % WORLD.districtH;
  const avenueX = Math.abs(localX - WORLD.districtW / 2) < 46;
  const avenueY = Math.abs(localY - WORLD.districtH / 2) < 40;
  const ringX = Math.abs(localX - 90) < 26 || Math.abs(localX - (WORLD.districtW - 90)) < 26;
  const ringY = Math.abs(localY - 80) < 24 || Math.abs(localY - (WORLD.districtH - 80)) < 24;
  return avenueX || avenueY || ringX || ringY;
}

export function isRoofWalk(x, y) {
  // Plank walks stitch the rooftops together in every district: two crossing
  // sky-streets that only matter when the ground below is a canal.
  const localX = ((x % WORLD.districtW) + WORLD.districtW) % WORLD.districtW;
  const localY = ((y % WORLD.districtH) + WORLD.districtH) % WORLD.districtH;
  const skyX = Math.abs(localY - WORLD.districtH * 0.3) < 17;
  const skyY = Math.abs(localX - WORLD.districtW * 0.68) < 17;
  return skyX || skyY;
}

export function terrainAt(tides, x, y) {
  const district = districtAt(x, y);
  const tide = tides[district];
  if (isRoofWalk(x, y) && tide === 2) return { kind: "roofwalk", district, tide };
  if (isRoad(x, y)) {
    if (tide === 2) return { kind: "canal", district, tide };
    if (tide === 0) return { kind: "mudroad", district, tide };
    return { kind: "road", district, tide };
  }
  if (tide === 2) return { kind: "shallows", district, tide };
  if (tide === 0) return { kind: "mudflat", district, tide };
  return { kind: "ground", district, tide };
}

// Speed is where the hook becomes a decision: the fastest way across a
// district depends on its tide and on what you are riding.
export function speedFactor(terrain, vehicleKind) {
  const table = {
    foot: { road: 1.15, ground: 0.92, mudroad: 0.62, mudflat: 0.5, canal: 0.38, shallows: 0.55, roofwalk: 1.25 },
    skiff: { road: 0.22, ground: 0.16, mudroad: 0.3, mudflat: 0.2, canal: 2.35, shallows: 1.5, roofwalk: 0.2 },
    cart: { road: 2.0, ground: 1.15, mudroad: 0.85, mudflat: 0.65, canal: 0.3, shallows: 0.5, roofwalk: 0.4 },
    kite: { road: 1.55, ground: 1.55, mudroad: 1.55, mudflat: 1.55, canal: 1.55, shallows: 1.55, roofwalk: 1.8 },
  };
  return (table[vehicleKind] || table.foot)[terrain.kind] ?? 0.8;
}

export function terrainLabel(terrain) {
  return {
    road: "dry avenue", ground: "garden ground", mudroad: "mud road", mudflat: "mudflat",
    canal: "canal — skiff water", shallows: "flooded shallows", roofwalk: "rooftop plank street",
  }[terrain.kind];
}

export function tideSummary(tides) {
  const flooded = tides.filter((t) => t === 2).length;
  const drained = tides.filter((t) => t === 0).length;
  return `${flooded} flooded · ${9 - flooded - drained} street · ${drained} drained`;
}
