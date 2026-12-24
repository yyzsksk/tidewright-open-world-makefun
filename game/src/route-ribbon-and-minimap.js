// Route ribbon and maps: the dashed gold route in the world, the corner
// minimap, and the full nine-district map. All three read the same tides, so
// the map always matches the world the bells have made.

import { DISTRICTS, LANDMARKS, WORLD, districtOrigin } from "./world-data-districts-landmarks.js";
import { WEATHERS } from "./weather-and-coupled-flood.js";

const TIDE_FILL = ["#b08954", "#8fbf7f", "#3d7ea6"];

// A route that prefers avenues: leave by the nearest avenue, cross the
// district centres, arrive down the destination avenue. It reads at a glance
// in a screenshot and it is the route a cart or skiff actually wants.
export function avenueRoute(from, to) {
  if (Math.hypot(to.x - from.x, to.y - from.y) < 430) {
    return [{ x: from.x, y: from.y }, { x: to.x, y: to.y }];
  }
  const points = [
    { x: from.x, y: from.y },
    { x: avenueX(from.x), y: from.y },
    { x: avenueX(from.x), y: avenueY(to.y) },
    { x: to.x, y: avenueY(to.y) },
    { x: to.x, y: to.y },
  ];
  return points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) > 8);
}
function avenueX(x) {
  return Math.floor(x / WORLD.districtW) * WORLD.districtW + WORLD.districtW / 2;
}
function avenueY(y) {
  return Math.floor(y / WORLD.districtH) * WORLD.districtH + WORLD.districtH / 2;
}

export function drawRouteRibbon(ctx, route, time, toScreen) {
  if (!route || route.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [width, style, dash] of [[13, "rgba(60,35,5,0.55)", []], [8, "#ffd166", [22, 15]]]) {
    ctx.beginPath();
    route.forEach((p, i) => {
      const s = toScreen(p.x, p.y);
      if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
    });
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    ctx.setLineDash(dash);
    ctx.lineDashOffset = -time * 55;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const end = toScreen(route[route.length - 1].x, route[route.length - 1].y);
  const pulse = 16 + Math.sin(time * 4) * 4;
  ctx.beginPath();
  ctx.arc(end.x, end.y, pulse, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#fff3b0";
  ctx.stroke();
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff3b0";
  ctx.strokeStyle = "rgba(40,25,0,0.9)";
  ctx.lineWidth = 6;
  ctx.strokeText("★", end.x, end.y - pulse - 6);
  ctx.fillText("★", end.x, end.y - pulse - 6);
  ctx.restore();
}

export function drawMinimap(ctx, state, x, y, w, h) {
  const sx = w / WORLD.w;
  const sy = h / WORLD.h;
  ctx.save();
  panel(ctx, x - 6, y - 26, w + 12, h + 34, "rgba(10,28,38,0.88)");
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MAP · 9 districts · M for full map", x, y - 9);
  DISTRICTS.forEach((district, i) => {
    const origin = districtOrigin(i);
    ctx.fillStyle = TIDE_FILL[state.tides[i]];
    ctx.globalAlpha = 0.92;
    ctx.fillRect(x + origin.x * sx, y + origin.y * sy, WORLD.districtW * sx - 2, WORLD.districtH * sy - 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(x + (origin.x + WORLD.districtW / 2) * sx - 1, y + origin.y * sy, 2, WORLD.districtH * sy - 2);
    ctx.fillRect(x + origin.x * sx, y + (origin.y + WORLD.districtH / 2) * sy - 1, WORLD.districtW * sx - 2, 2);
  });
  for (const landmark of LANDMARKS) {
    ctx.fillStyle = landmark.isBell ? "#ffe66d" : state.discovered.has(landmark.id) ? "#ffffff" : "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(x + landmark.x * sx, y + landmark.y * sy, landmark.isBell ? 3.4 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.route) {
    ctx.beginPath();
    state.route.forEach((p, i) => {
      if (i === 0) ctx.moveTo(x + p.x * sx, y + p.y * sy);
      else ctx.lineTo(x + p.x * sx, y + p.y * sy);
    });
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#ffd166";
    ctx.stroke();
  }
  const px = x + state.player.x * sx;
  const py = y + state.player.y * sy;
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#ff5964";
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.restore();
}

export function drawFullMap(ctx, state, width, height) {
  const h = Math.min(height - 176, 560);
  const w = h * (WORLD.w / WORLD.h);
  const x = (width - w) / 2;
  const y = (height - h) / 2 + 24;
  const sx = w / WORLD.w;
  const sy = h / WORLD.h;
  ctx.save();
  ctx.fillStyle = "rgba(6,20,28,0.72)";
  ctx.fillRect(0, 0, width, height);
  panel(ctx, x - 18, y - 58, w + 36, h + 118, "rgba(10,32,44,0.97)");
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("THE NINE TIDE DISTRICTS", x, y - 24);
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillStyle = "#bfe7ef";
  ctx.fillText("drained mud · street tide · flooded canals", x + 455, y - 24);
  DISTRICTS.forEach((district, i) => {
    const origin = districtOrigin(i);
    const dx = x + origin.x * sx;
    const dy = y + origin.y * sy;
    const dw = WORLD.districtW * sx;
    const dh = WORLD.districtH * sy;
    ctx.fillStyle = TIDE_FILL[state.tides[i]];
    ctx.fillRect(dx + 2, dy + 2, dw - 4, dh - 4);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx + dw / 2, dy + 4); ctx.lineTo(dx + dw / 2, dy + dh - 4);
    ctx.moveTo(dx + 4, dy + dh / 2); ctx.lineTo(dx + dw - 4, dy + dh / 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(8,30,40,0.88)";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(district.name.toUpperCase(), dx + 12, dy + 26);
    ctx.font = "800 13px system-ui, sans-serif";
    const sky = WEATHERS[state.weather[i]];
    ctx.fillText(`${["🌵 DRAINED · mud+doors", "🛒 STREET · carts fly", "⛵ FLOODED · canals+roofs"][state.tides[i]]} · ${sky.icon} ${sky.name}`, dx + 12, dy + 47);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(district.trade, dx + 12, dy + dh - 12);
  });
  for (const landmark of LANDMARKS) {
    const lx = x + landmark.x * sx;
    const ly = y + landmark.y * sy;
    ctx.fillStyle = landmark.isBell ? "#ffe66d" : "#ffffff";
    ctx.beginPath();
    ctx.arc(lx, ly, landmark.isBell ? 6 : 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(8,30,40,0.8)";
    ctx.stroke();
    if (landmark.isBell) {
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.fillStyle = "#10303f";
      ctx.fillText("🔔", lx - 7, ly - 9);
    }
  }
  if (state.route) {
    ctx.beginPath();
    state.route.forEach((p, i) => {
      if (i === 0) ctx.moveTo(x + p.x * sx, y + p.y * sy);
      else ctx.lineTo(x + p.x * sx, y + p.y * sy);
    });
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 9]);
    ctx.strokeStyle = "#ffd166";
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const px = x + state.player.x * sx;
  const py = y + state.player.y * sy;
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#ff5964";
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.font = "900 15px system-ui, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("YOU", px + 14, py + 5);
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillStyle = "#bfe7ef";
  ctx.fillText("Gold dots are bells · white dots are landmarks · dashed gold is your errand route · M closes", x, y + h + 34);
  ctx.restore();
}

export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,233,168,0.55)";
  ctx.stroke();
  ctx.restore();
}
