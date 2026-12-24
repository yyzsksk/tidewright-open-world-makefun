// Rendering the nine districts: ground that changes with the tide, avenues
// that become canals, rooftop plank streets, houses, trees, market stalls,
// landmarks you navigate by, neighbours, vehicles and the tidewright.

import { DISTRICTS, LANDMARKS, WORLD, districtOrigin } from "./world-data-districts-landmarks.js";
import { isRoad, isRoofWalk } from "./tide-rewrites-the-world.js";

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDecor() {
  const rand = seededRandom(20261224);
  const houses = [], trees = [], stalls = [], lamps = [], reeds = [], pearls = [];
  DISTRICTS.forEach((district, di) => {
    const origin = districtOrigin(di);
    for (let i = 0; i < 86; i++) {
      const x = origin.x + 40 + rand() * (WORLD.districtW - 80);
      const y = origin.y + 36 + rand() * (WORLD.districtH - 72);
      if (isRoad(x, y) || isRoofWalk(x, y)) continue;
      if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 95)) continue;
      houses.push({ x, y, w: 44 + rand() * 42, h: 34 + rand() * 30, district: di, tone: rand(), chimney: rand() > 0.45 });
    }
    for (let i = 0; i < 110; i++) {
      const x = origin.x + 24 + rand() * (WORLD.districtW - 48);
      const y = origin.y + 24 + rand() * (WORLD.districtH - 48);
      if (isRoad(x, y)) continue;
      trees.push({ x, y, r: 13 + rand() * 15, district: di, tone: rand() });
    }
    for (let i = 0; i < 16; i++) {
      const along = rand();
      const vertical = rand() > 0.5;
      const x = origin.x + (vertical ? WORLD.districtW / 2 + (rand() > 0.5 ? 78 : -78) : 90 + along * (WORLD.districtW - 180));
      const y = origin.y + (vertical ? 70 + along * (WORLD.districtH - 140) : WORLD.districtH / 2 + (rand() > 0.5 ? 68 : -68));
      stalls.push({ x, y, district: di, tone: rand() });
    }
    for (let i = 0; i < 14; i++) {
      lamps.push({ x: origin.x + 90 + (i % 7) * 120, y: origin.y + (i < 7 ? WORLD.districtH / 2 - 52 : WORLD.districtH / 2 + 52), district: di });
    }
    for (let i = 0; i < 60; i++) {
      reeds.push({ x: origin.x + rand() * WORLD.districtW, y: origin.y + rand() * WORLD.districtH, district: di, sway: rand() * 6.28 });
    }
    for (let i = 0; i < 10; i++) {
      pearls.push({ id: di * 10 + i, x: origin.x + 60 + rand() * (WORLD.districtW - 120), y: origin.y + 50 + rand() * (WORLD.districtH - 100), taken: false });
    }
  });
  return { houses, trees, stalls, lamps, reeds, pearls };
}

export function drawWorld(ctx, state, cam, view) {
  const toScreen = (x, y) => ({ x: (x - cam.x) * cam.zoom + view.w / 2, y: (y - cam.y) * cam.zoom + view.h / 2 });
  const visible = (x, y, pad = 140) => {
    const s = toScreen(x, y);
    return s.x > -pad && s.x < view.w + pad && s.y > -pad && s.y < view.h + pad;
  };
  drawDistricts(ctx, state, cam, view, toScreen);
  drawDecor(ctx, state, toScreen, visible);
  drawPearls(ctx, state, toScreen, visible);
  for (const landmark of LANDMARKS) if (visible(landmark.x, landmark.y, 220)) drawLandmark(ctx, state, landmark, toScreen);
  for (const vehicle of state.vehicles) if (visible(vehicle.x, vehicle.y)) drawVehicle(ctx, vehicle, toScreen, state);
  for (const npc of state.npcs) if (visible(npc.x, npc.y)) drawNeighbour(ctx, npc, toScreen, state.time);
  for (const crab of state.crabs) if (visible(crab.x, crab.y)) drawCrab(ctx, crab, toScreen, state.time);
  drawPlayer(ctx, state, toScreen);
  drawParticles(ctx, state, toScreen);
  return toScreen;
}

function drawDistricts(ctx, state, cam, view, toScreen) {
  DISTRICTS.forEach((district, i) => {
    const origin = districtOrigin(i);
    const tide = state.tides[i];
    const a = toScreen(origin.x, origin.y);
    const w = WORLD.districtW * cam.zoom;
    const h = WORLD.districtH * cam.zoom;
    if (a.x + w < 0 || a.y + h < 0 || a.x > view.w || a.y > view.h) return;
    ctx.fillStyle = tide === 0 ? "#a98a5b" : district.ground;
    ctx.fillRect(a.x, a.y, w, h);
    // Checker of garden plots so ground reads as tended, not empty.
    ctx.globalAlpha = 0.13;
    for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 4; gy++) {
      if ((gx + gy) % 2) continue;
      ctx.fillStyle = gx % 2 ? "#ffffff" : "#1d4d33";
      ctx.fillRect(a.x + gx * w / 6, a.y + gy * h / 4, w / 6, h / 4);
    }
    ctx.globalAlpha = 1;
    if (tide === 2) {
      ctx.fillStyle = "rgba(62,140,180,0.5)";
      ctx.fillRect(a.x, a.y, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 2;
      for (let k = 0; k < 9; k++) {
        const wy = a.y + ((k * 97 + state.time * 26) % h);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 34) ctx.lineTo(a.x + x, wy + Math.sin(x * 0.05 + state.time * 2 + k) * 3);
        ctx.stroke();
      }
    }
    if (tide === 0) {
      ctx.fillStyle = "rgba(90,64,36,0.35)";
      for (let k = 0; k < 12; k++) {
        const px = a.x + ((k * 173) % Math.max(1, w));
        const py = a.y + ((k * 211) % Math.max(1, h));
        ctx.beginPath(); ctx.ellipse(px, py, 54 * cam.zoom, 17 * cam.zoom, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    drawAvenues(ctx, state, i, origin, tide, cam, toScreen);
    // District name carved on a sign at the plaza edge.
    const sign = toScreen(origin.x + WORLD.districtW / 2, origin.y + 44);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(15, 25 * cam.zoom)}px system-ui, sans-serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(16,42,52,0.85)";
    const label = `${district.name.toUpperCase()} · ${["DRAINED 🌵", "STREET TIDE 🛒", "FLOODED ⛵"][tide]}`;
    ctx.strokeText(label, sign.x, sign.y);
    ctx.fillStyle = "#fff7d6";
    ctx.fillText(label, sign.x, sign.y);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,247,214,0.5)";
    ctx.lineWidth = 3;
    ctx.strokeRect(a.x + 2, a.y + 2, w - 4, h - 4);
  });
}

function drawAvenues(ctx, state, districtIndex, origin, tide, cam, toScreen) {
  const roadFill = tide === 2 ? "#2f7fab" : tide === 0 ? "#8a6a42" : "#e8d8a8";
  const edge = tide === 2 ? "#bfe9f7" : tide === 0 ? "#6e5230" : "#b49b62";
  const avenues = [
    [origin.x + WORLD.districtW / 2 - 46, origin.y, 92, WORLD.districtH],
    [origin.x, origin.y + WORLD.districtH / 2 - 40, WORLD.districtW, 80],
    [origin.x + 64, origin.y, 52, WORLD.districtH],
    [origin.x + WORLD.districtW - 116, origin.y, 52, WORLD.districtH],
    [origin.x, origin.y + 56, WORLD.districtW, 48],
    [origin.x, origin.y + WORLD.districtH - 104, WORLD.districtW, 48],
  ];
  for (const [x, y, w, h] of avenues) {
    const s = toScreen(x, y);
    ctx.fillStyle = roadFill;
    ctx.fillRect(s.x, s.y, w * cam.zoom, h * cam.zoom);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 3;
    ctx.strokeRect(s.x, s.y, w * cam.zoom, h * cam.zoom);
    if (tide === 2) {
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([16, 20]);
      ctx.lineDashOffset = -state.time * 40;
      ctx.beginPath();
      if (w < h) { ctx.moveTo(s.x + w * cam.zoom / 2, s.y); ctx.lineTo(s.x + w * cam.zoom / 2, s.y + h * cam.zoom); }
      else { ctx.moveTo(s.x, s.y + h * cam.zoom / 2); ctx.lineTo(s.x + w * cam.zoom, s.y + h * cam.zoom / 2); }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Rooftop plank streets: always built, only vital when flooded.
  ctx.save();
  ctx.globalAlpha = tide === 2 ? 1 : 0.42;
  const skyY = toScreen(origin.x, origin.y + WORLD.districtH * 0.3 - 17);
  const skyX = toScreen(origin.x + WORLD.districtW * 0.68 - 17, origin.y);
  ctx.fillStyle = "#9a6a3f";
  ctx.fillRect(skyY.x, skyY.y, WORLD.districtW * cam.zoom, 34 * cam.zoom);
  ctx.fillRect(skyX.x, skyX.y, 34 * cam.zoom, WORLD.districtH * cam.zoom);
  ctx.strokeStyle = "#5e3d1e";
  ctx.lineWidth = 2;
  for (let x = 0; x < WORLD.districtW; x += 42) {
    const p = toScreen(origin.x + x, origin.y + WORLD.districtH * 0.3 - 17);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + 34 * cam.zoom); ctx.stroke();
  }
  if (tide === 2) {
    const label = toScreen(origin.x + WORLD.districtW * 0.3, origin.y + WORLD.districtH * 0.3 - 28);
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(16,42,52,0.9)";
    ctx.strokeText("ROOFTOP STREET", label.x, label.y);
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText("ROOFTOP STREET", label.x, label.y);
  }
  ctx.restore();
}

function drawDecor(ctx, state, toScreen, visible) {
  const { houses, trees, stalls, lamps, reeds } = state.decor;
  for (const house of houses) {
    if (!visible(house.x, house.y)) continue;
    const s = toScreen(house.x, house.y);
    const zoom = state.cam.zoom;
    const w = house.w * zoom, h = house.h * zoom;
    const flooded = state.tides[house.district] === 2;
    ctx.fillStyle = "rgba(20,40,40,0.28)";
    ctx.beginPath(); ctx.ellipse(s.x + 8, s.y + h * 0.62, w * 0.58, h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flooded ? "#d8c9a8" : "#f2e3bd";
    ctx.fillRect(s.x - w / 2, s.y - h / 2 + (flooded ? 5 : 12) * zoom, w, h * 0.72);
    ctx.fillStyle = DISTRICTS[house.district].roof;
    ctx.beginPath();
    ctx.moveTo(s.x - w * 0.62, s.y - h * 0.18);
    ctx.lineTo(s.x, s.y - h * 0.78);
    ctx.lineTo(s.x + w * 0.62, s.y - h * 0.18);
    ctx.lineTo(s.x + w * 0.42, s.y + h * 0.1);
    ctx.lineTo(s.x - w * 0.42, s.y + h * 0.1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s.x, s.y - h * 0.78); ctx.lineTo(s.x, s.y + h * 0.1); ctx.stroke();
    if (house.chimney) {
      ctx.fillStyle = "#7a4a35";
      ctx.fillRect(s.x + w * 0.24, s.y - h * 0.72, 9 * zoom, 18 * zoom);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.arc(s.x + w * 0.28 + Math.sin(state.time + house.x) * 3, s.y - h * 0.86, 6 * zoom, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(s.x - w * 0.28, s.y + h * 0.12, 9 * zoom, 11 * zoom);
    ctx.fillRect(s.x + w * 0.16, s.y + h * 0.12, 9 * zoom, 11 * zoom);
  }
  for (const stall of stalls) {
    if (!visible(stall.x, stall.y)) continue;
    const s = toScreen(stall.x, stall.y);
    const zoom = state.cam.zoom;
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(s.x - 24 * zoom, s.y - 6 * zoom, 48 * zoom, 24 * zoom);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff" : DISTRICTS[stall.district].accent;
      ctx.beginPath();
      ctx.moveTo(s.x - 30 * zoom + i * 12 * zoom, s.y - 8 * zoom);
      ctx.lineTo(s.x - 24 * zoom + i * 12 * zoom, s.y - 28 * zoom);
      ctx.lineTo(s.x - 18 * zoom + i * 12 * zoom, s.y - 8 * zoom);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#ff8fa3";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(s.x - 16 * zoom + i * 11 * zoom, s.y + 5 * zoom, 4.6 * zoom, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const tree of trees) {
    if (!visible(tree.x, tree.y)) continue;
    const s = toScreen(tree.x, tree.y);
    const zoom = state.cam.zoom;
    ctx.fillStyle = "rgba(20,50,35,0.3)";
    ctx.beginPath(); ctx.ellipse(s.x + 6, s.y + tree.r * zoom * 0.7, tree.r * zoom, tree.r * zoom * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e4a2a";
    ctx.fillRect(s.x - 3 * zoom, s.y, 6 * zoom, 16 * zoom);
    const greens = ["#2e7d4f", "#3f9e5f", "#57b06a", "#2a6e63"];
    ctx.fillStyle = greens[Math.floor(tree.tone * greens.length)];
    for (const [dx, dy, r] of [[0, -14, 1], [-13, -4, 0.72], [13, -4, 0.72]]) {
      ctx.beginPath(); ctx.arc(s.x + dx * zoom, s.y + dy * zoom, tree.r * r * zoom, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,220,120,0.8)";
    ctx.beginPath(); ctx.arc(s.x - tree.r * 0.35 * zoom, s.y - tree.r * 0.8 * zoom, 3.4 * zoom, 0, Math.PI * 2); ctx.fill();
  }
  for (const lamp of lamps) {
    if (!visible(lamp.x, lamp.y)) continue;
    const s = toScreen(lamp.x, lamp.y);
    const zoom = state.cam.zoom;
    ctx.strokeStyle = "#33424d"; ctx.lineWidth = 3.4 * zoom;
    ctx.beginPath(); ctx.moveTo(s.x, s.y + 16 * zoom); ctx.lineTo(s.x, s.y - 20 * zoom); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(s.x, s.y - 25 * zoom, 8 * zoom, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,209,102,0.25)";
    ctx.beginPath(); ctx.arc(s.x, s.y - 25 * zoom, 17 * zoom, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(46,110,80,0.75)";
  ctx.lineWidth = 2.4;
  for (const reed of reeds) {
    if (state.tides[reed.district] === 1 || !visible(reed.x, reed.y, 60)) continue;
    const s = toScreen(reed.x, reed.y);
    const sway = Math.sin(state.time * 1.7 + reed.sway) * 4;
    ctx.beginPath(); ctx.moveTo(s.x, s.y + 10); ctx.quadraticCurveTo(s.x + sway, s.y - 8, s.x + sway * 1.6, s.y - 22); ctx.stroke();
  }
}

function drawPearls(ctx, state, toScreen, visible) {
  for (const pearl of state.decor.pearls) {
    if (pearl.taken || !visible(pearl.x, pearl.y, 60)) continue;
    const s = toScreen(pearl.x, pearl.y + Math.sin(state.time * 3 + pearl.id) * 3);
    ctx.fillStyle = "rgba(255,240,180,0.35)";
    ctx.beginPath(); ctx.arc(s.x, s.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff7d6";
    ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 2; ctx.stroke();
  }
}

const LANDMARK_ICONS = { tower: "🔔", arch: "🌉", sunken: "🗝️", market: "🧺", spire: "🗼", crane: "🏗️", dome: "🍈", lighthouse: "🔦", mill: "🎡" };

function drawLandmark(ctx, state, landmark, toScreen) {
  const s = toScreen(landmark.x, landmark.y);
  const zoom = state.cam.zoom;
  const tide = state.tides[landmark.district];
  const district = DISTRICTS[landmark.district];
  ctx.save();
  ctx.fillStyle = "rgba(16,42,52,0.3)";
  ctx.beginPath(); ctx.ellipse(s.x + 10, s.y + 42 * zoom, 58 * zoom, 17 * zoom, 0, 0, Math.PI * 2); ctx.fill();
  if (landmark.isSunken && tide !== 0) {
    // Submerged: a dome, bubbles and a promise. Drain the district to enter.
    ctx.fillStyle = "rgba(70,150,190,0.75)";
    ctx.beginPath(); ctx.arc(s.x, s.y + 26 * zoom, 52 * zoom, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 6; i++) {
      const bx = s.x + Math.sin(state.time * 1.4 + i * 2.1) * 34 * zoom;
      const by = s.y - ((state.time * 22 + i * 17) % 52) * zoom;
      ctx.beginPath(); ctx.arc(bx, by, 3.6 * zoom, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Stone base and a tall readable silhouette per kind.
    ctx.fillStyle = "#e9dcba";
    ctx.fillRect(s.x - 42 * zoom, s.y - 6 * zoom, 84 * zoom, 48 * zoom);
    ctx.fillStyle = district.roof;
    if (landmark.kind === "arch") {
      ctx.fillRect(s.x - 52 * zoom, s.y - 78 * zoom, 20 * zoom, 84 * zoom);
      ctx.fillRect(s.x + 32 * zoom, s.y - 78 * zoom, 20 * zoom, 84 * zoom);
      ctx.beginPath(); ctx.arc(s.x, s.y - 78 * zoom, 52 * zoom, Math.PI, 0); ctx.lineTo(s.x + 32 * zoom, s.y - 78 * zoom); ctx.arc(s.x, s.y - 78 * zoom, 32 * zoom, 0, Math.PI, true); ctx.closePath(); ctx.fill();
    } else if (landmark.kind === "dome" || landmark.kind === "market" || landmark.kind === "sunken") {
      ctx.beginPath(); ctx.arc(s.x, s.y - 6 * zoom, 56 * zoom, Math.PI, 0); ctx.fill();
      ctx.fillStyle = district.accent;
      ctx.beginPath(); ctx.arc(s.x, s.y - 66 * zoom, 10 * zoom, 0, Math.PI * 2); ctx.fill();
    } else if (landmark.kind === "crane") {
      ctx.fillRect(s.x - 8 * zoom, s.y - 118 * zoom, 16 * zoom, 124 * zoom);
      ctx.fillRect(s.x - 8 * zoom, s.y - 118 * zoom, 92 * zoom, 13 * zoom);
      ctx.strokeStyle = "#33424d"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(s.x + 76 * zoom, s.y - 105 * zoom); ctx.lineTo(s.x + 76 * zoom, s.y - 52 * zoom); ctx.stroke();
      ctx.fillStyle = "#8a5a33"; ctx.fillRect(s.x + 56 * zoom, s.y - 52 * zoom, 40 * zoom, 22 * zoom);
    } else if (landmark.kind === "mill") {
      ctx.fillRect(s.x - 30 * zoom, s.y - 96 * zoom, 60 * zoom, 102 * zoom);
      ctx.strokeStyle = district.accent; ctx.lineWidth = 7 * zoom;
      for (let i = 0; i < 4; i++) {
        const a = state.time * 0.35 + i * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 92 * zoom);
        ctx.lineTo(s.x + Math.cos(a) * 54 * zoom, s.y - 92 * zoom + Math.sin(a) * 54 * zoom); ctx.stroke();
      }
    } else {
      // Towers, spires, lighthouses and the bell towers themselves.
      const tall = landmark.isBell ? 132 : 104;
      ctx.fillRect(s.x - 27 * zoom, s.y - tall * zoom, 54 * zoom, (tall + 6) * zoom);
      ctx.fillStyle = "#f4e8c8";
      for (let i = 0; i < 4; i++) ctx.fillRect(s.x - 27 * zoom, s.y - (tall - 18 - i * 26) * zoom, 54 * zoom, 9 * zoom);
      ctx.fillStyle = district.roof;
      ctx.beginPath();
      ctx.moveTo(s.x - 40 * zoom, s.y - tall * zoom);
      ctx.lineTo(s.x, s.y - (tall + 44) * zoom);
      ctx.lineTo(s.x + 40 * zoom, s.y - tall * zoom);
      ctx.closePath(); ctx.fill();
      if (landmark.isBell) {
        const swing = Math.sin(state.time * 2.2 + landmark.id) * 0.16;
        ctx.save();
        ctx.translate(s.x, s.y - (tall - 6) * zoom);
        ctx.rotate(swing);
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(-17 * zoom, 22 * zoom); ctx.quadraticCurveTo(-15 * zoom, -12 * zoom, 0, -16 * zoom);
        ctx.quadraticCurveTo(15 * zoom, -12 * zoom, 17 * zoom, 22 * zoom); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#b97e1e";
        ctx.beginPath(); ctx.arc(0, 27 * zoom, 6 * zoom, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = "rgba(255,209,102,0.65)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(s.x, s.y - (tall - 6) * zoom, (34 + ((state.time * 30 + i * 26) % 52)) * zoom, -0.7, 0.7);
          ctx.stroke();
        }
      }
    }
    // Door: glowing when this landmark can receive an errand right now.
    ctx.fillStyle = "#5e3d1e";
    ctx.beginPath(); ctx.roundRect(s.x - 13 * zoom, s.y + 8 * zoom, 26 * zoom, 34 * zoom, 12 * zoom); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.arc(s.x + 7 * zoom, s.y + 26 * zoom, 3 * zoom, 0, Math.PI * 2); ctx.fill();
  }
  // Name plate: landmarks are how you navigate, so they are always labelled.
  const near = Math.hypot(state.player.x - landmark.x, state.player.y - landmark.y) < 335;
  if (landmark.isBell || near) {
    ctx.textAlign = "center";
    ctx.font = `900 ${landmark.isBell ? 19 : 16}px system-ui, sans-serif`;
    const text = `${LANDMARK_ICONS[landmark.kind] || "◆"} ${landmark.name}${landmark.isSunken && tide !== 0 ? " · sunken — drain to enter" : ""}`;
    const w = ctx.measureText(text).width + 22;
    ctx.fillStyle = landmark.isBell ? "rgba(120,74,8,0.92)" : "rgba(10,36,48,0.88)";
    ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y - (landmark.isBell ? 205 : 150) * zoom, w, 30, 9); ctx.fill();
    ctx.fillStyle = "#fff7d6";
    ctx.fillText(text, s.x, s.y - (landmark.isBell ? 205 : 150) * zoom + 21);
  }
  ctx.restore();
}

export function drawVehicle(ctx, vehicle, toScreen, state) {
  const s = toScreen(vehicle.x, vehicle.y);
  const zoom = state.cam.zoom;
  const riding = state.player.vehicle === vehicle.id;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(vehicle.angle);
  const vehicleScale = zoom * (riding ? 1.38 : 1.12);
  ctx.scale(vehicleScale, vehicleScale);
  ctx.fillStyle = "rgba(16,42,52,0.3)";
  ctx.beginPath(); ctx.ellipse(4, 16, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
  if (vehicle.kind === "skiff") {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-30, 20, 8, 20); ctx.quadraticCurveTo(38, 18, 50, -4);
    ctx.quadraticCurveTo(20, -14, -20, -13); ctx.quadraticCurveTo(-42, -12, -46, 0); ctx.fill();
    ctx.fillStyle = "#c98d54";
    ctx.fillRect(-30, -9, 58, 7);
    ctx.strokeStyle = "#5e3d1e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(4, -52); ctx.stroke();
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6, -14); ctx.lineTo(34, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff5964";
    ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(24, -46); ctx.lineTo(4, -40); ctx.closePath(); ctx.fill();
  } else if (vehicle.kind === "cart") {
    ctx.fillStyle = "#a9743f";
    ctx.fillRect(-36, -18, 72, 36);
    ctx.fillStyle = "#7db08b";
    for (let i = 0; i < 5; i++) ctx.fillRect(-34 + i * 14, -24, 9, 12);
    ctx.fillStyle = "#33424d";
    for (const [wx, wy] of [[-24, 22], [24, 22], [-24, -22], [24, -22]]) {
      ctx.beginPath(); ctx.arc(wx, wy, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#33424d";
    }
    ctx.strokeStyle = "#5e3d1e"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(36, -8); ctx.lineTo(62, -14); ctx.moveTo(36, 8); ctx.lineTo(62, 14); ctx.stroke();
  } else {
    // Kite glider: a bright wing on a harness, parked nose into the wind.
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath();
    ctx.moveTo(-58, 8); ctx.quadraticCurveTo(0, -46, 58, 8); ctx.quadraticCurveTo(0, -12, -58, 8); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-34, -2); ctx.quadraticCurveTo(0, -34, 34, -2); ctx.quadraticCurveTo(0, -14, -34, -2); ctx.fill();
    ctx.strokeStyle = "#33424d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(0, 26); ctx.moveTo(30, 2); ctx.lineTo(0, 26); ctx.stroke();
    ctx.fillStyle = "#38618c";
    ctx.beginPath(); ctx.ellipse(0, 30, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (!riding && Math.hypot(state.player.x - vehicle.x, state.player.y - vehicle.y) < 225) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "800 14px system-ui, sans-serif";
    const text = `${vehicle.icon} ${vehicle.label} · F to ride`;
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = "rgba(10,36,48,0.85)";
    ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y - 74 * zoom, w, 25, 8); ctx.fill();
    ctx.fillStyle = "#dff6fb";
    ctx.fillText(text, s.x, s.y - 74 * zoom + 17);
    ctx.restore();
  }
}

function drawNeighbour(ctx, npc, toScreen, time) {
  const s = toScreen(npc.x, npc.y + Math.sin(time * 3 + npc.id * 1.7) * 2);
  const colors = ["#c25e3a", "#38618c", "#7a5c9e", "#2e7d6b", "#b4552d", "#8c4a6e"];
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = "rgba(16,42,52,0.3)";
  ctx.beginPath(); ctx.ellipse(0, 20, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colors[npc.id % colors.length];
  ctx.beginPath(); ctx.roundRect(-11, -8, 22, 28, 9); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(0, -18, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33424d";
  ctx.beginPath(); ctx.arc(0, -23, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -24, 28, 4);
  ctx.restore();
}

function drawCrab(ctx, crab, toScreen, time) {
  const s = toScreen(crab.x, crab.y);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.strokeStyle = "#8c4a2d"; ctx.lineWidth = 3.4;
  for (let i = -1; i <= 1; i++) {
    const wiggle = Math.sin(time * 9 + crab.id + i) * 4;
    ctx.beginPath(); ctx.moveTo(-12, i * 6); ctx.lineTo(-24, i * 10 + wiggle); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, i * 6); ctx.lineTo(24, i * 10 - wiggle); ctx.stroke();
  }
  ctx.fillStyle = "#c96f3b";
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#a6532a";
  ctx.beginPath(); ctx.arc(-19, -12, 8, 0, Math.PI * 2); ctx.arc(19, -12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(-6, -10, 4, 0, Math.PI * 2); ctx.arc(6, -10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#20303a";
  ctx.beginPath(); ctx.arc(-6, -10, 2, 0, Math.PI * 2); ctx.arc(6, -10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, state, toScreen) {
  const player = state.player;
  const s = toScreen(player.x, player.y);
  const bob = player.moving ? Math.abs(Math.sin(state.time * 9)) * 4 : Math.sin(state.time * 2) * 1.5;
  ctx.save();
  ctx.translate(s.x, s.y - bob);
  ctx.scale(1.58, 1.58);
  ctx.fillStyle = "rgba(16,42,52,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 26 + bob, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak, scarf and a bell-keeper's hat: readable at thumbnail size.
  ctx.fillStyle = "#14505e";
  ctx.beginPath();
  ctx.moveTo(-15, 24); ctx.quadraticCurveTo(-19, -12, 0, -16);
  ctx.quadraticCurveTo(19, -12, 15, 24); ctx.quadraticCurveTo(0, 30, -15, 24); ctx.fill();
  ctx.fillStyle = "#1d7a8c";
  ctx.beginPath(); ctx.roundRect(-12, -12, 24, 34, 10); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-12, 8, 24, 6);
  const scarfWave = Math.sin(state.time * 6) * 5;
  ctx.strokeStyle = "#ff5964"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-player.faceX * 8, -14);
  ctx.quadraticCurveTo(-player.faceX * 26, -8 + scarfWave, -player.faceX * 38, 2 + scarfWave);
  ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(player.faceX * 3, -24, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#20303a";
  ctx.beginPath(); ctx.arc(player.faceX * 7 - 4, -25, 1.9, 0, Math.PI * 2); ctx.arc(player.faceX * 7 + 4, -25, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b97e1e";
  ctx.beginPath(); ctx.ellipse(0, -33, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.roundRect(-11, -48, 22, 17, 6); ctx.fill();
  ctx.fillStyle = "#ff5964";
  ctx.fillRect(-11, -36, 22, 5);
  // The hand bell: the tool that rewrites districts.
  const hx = player.faceX * 20 + 12;
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(hx - 8, 8); ctx.quadraticCurveTo(hx - 7, -8, hx, -10);
  ctx.quadraticCurveTo(hx + 7, -8, hx + 8, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b97e1e";
  ctx.beginPath(); ctx.arc(hx, 11, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Name and current ride, so a still frame says who and how you travel.
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "900 15px system-ui, sans-serif";
  const ride = player.vehicleKind ? ` · riding ${player.vehicleKind}` : " · on foot";
  const text = `🔔 YOU, THE TIDEWRIGHT${ride}`;
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = "rgba(120,40,40,0.92)";
  ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y - 112, w, 27, 9); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, s.x, s.y - 112 + 19);
  ctx.restore();
}

function drawParticles(ctx, state, toScreen) {
  for (const p of state.particles) {
    const s = toScreen(p.x, p.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(s.x, s.y, p.size, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
