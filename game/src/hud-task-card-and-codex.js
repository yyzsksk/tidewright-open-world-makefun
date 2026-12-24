// HUD: title and hook, the errand task card, district banner, controls,
// toasts and the codex. A screenshot should explain the game without a caption,
// so the first frame carries the hook, the task, the map and the counts.

import { COUNTS, DISTRICTS, ERRANDS, LANDMARKS, NEIGHBOURS, TIDE_NAMES, TIDE_RULES } from "./world-data-districts-landmarks.js";
import { panel } from "./route-ribbon-and-minimap.js";
import { terrainLabel, tideSummary } from "./tide-rewrites-the-world.js";
import { WEATHERS } from "./weather-and-coupled-flood.js";

export function drawHud(ctx, state, view) {
  drawTitleCard(ctx, state);
  drawTaskCard(ctx, state, view);
  drawControlsCard(ctx, state, view);
  if (state.banner && state.time < state.banner.until) drawBanner(ctx, state, view);
  if (state.toast && state.time < state.toast.until) drawToast(ctx, state, view);
  if (state.prompt) drawPrompt(ctx, state, view);
  if (state.showCodex) drawCodex(ctx, state, view);
  if (state.won) drawWinCard(ctx, state, view);
}

function drawTitleCard(ctx, state) {
  ctx.save();
  panel(ctx, 14, 14, 492, 122, "rgba(10,32,44,0.92)");
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe66d";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("🔔 TIDEWRIGHT", 30, 52);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16.5px system-ui, sans-serif";
  ctx.fillText("The flood never leaves: ring a bell to move it —", 30, 77);
  ctx.fillText("roads become canals, roofs become streets.", 30, 98);
  ctx.fillStyle = "#9fd8e8";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.fillText(`${COUNTS.districts} districts × 3 tides × 4 weathers = ${COUNTS.worldStates} rewrites · ${COUNTS.landmarks} landmarks · ${COUNTS.errands} errands`, 30, 121);
  ctx.fillText(tideSummary(state.tides), 330, 52);
  ctx.restore();
}

function drawTaskCard(ctx, state, view) {
  const district = DISTRICTS[state.playerDistrict];
  const tide = state.tides[state.playerDistrict];
  ctx.save();
  panel(ctx, 14, view.h - 148, 500, 134, "rgba(10,32,44,0.92)");
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "900 19px system-ui, sans-serif";
  const sky = WEATHERS[state.weather[state.playerDistrict]];
  ctx.fillText(`📍 ${district.name} — ${TIDE_NAMES[tide]} ${sky.icon} ${sky.name}`, 30, view.h - 116);
  ctx.fillStyle = "#bfe7ef";
  ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText(`${TIDE_RULES[tide]} · ${sky.effect}`, 30, view.h - 94);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15.5px system-ui, sans-serif";
  if (state.activeErrand) {
    const errand = ERRANDS[state.activeErrand];
    const landmark = LANDMARKS[errand.landmark];
    const need = errand.tideNeed === -1 ? "any tide" : `needs ${TIDE_NAMES[errand.tideNeed]}`;
    wrapText(ctx, `★ ERRAND: ${errand.title} (${DISTRICTS[landmark.district].name}, ${need}) · reward ${errand.reward} shells`, 30, view.h - 66, 468, 20, 2);
  } else {
    wrapText(ctx, "★ Talk to a neighbour (E) or press Q for the next chalked errand.", 30, view.h - 66, 468, 20, 2);
  }
  ctx.fillStyle = "#ffd166";
  ctx.font = "800 14.5px system-ui, sans-serif";
  ctx.fillText(`🐚 ${state.shells} shells · errands ${state.doneErrands.size}/${COUNTS.errands} · landmarks ${state.discovered.size}/${COUNTS.landmarks} · pearls ${state.pearlsFound}/90`, 30, view.h - 24);
  ctx.restore();
}

function drawControlsCard(ctx, state, view) {
  ctx.save();
  const w = 392;
  panel(ctx, view.w - w - 14, view.h - 118, w, 104, "rgba(10,32,44,0.88)");
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("WASD walk · Shift hurry · click = chime pulse", view.w - w + 2, view.h - 86);
  ctx.fillText("E ring bell / talk / deliver · F ride vehicle", view.w - w + 2, view.h - 62);
  ctx.fillText("M map · C codex · Q errand · wheel zoom", view.w - w + 2, view.h - 38);
  ctx.fillStyle = "#9fd8e8";
  ctx.font = "700 13.5px system-ui, sans-serif";
  ctx.fillText(`Ground under you: ${terrainLabel(state.playerTerrain)}`, view.w - w + 2, view.h - 17);
  ctx.restore();
}

function drawBanner(ctx, state, view) {
  const banner = state.banner;
  ctx.save();
  ctx.textAlign = "center";
  const w = Math.min(view.w - 80, 840);
  panel(ctx, (view.w - w) / 2, 142, w, 74, "rgba(120,74,8,0.94)");
  ctx.fillStyle = "#fff7d6";
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText(banner.title, view.w / 2, 176);
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillStyle = "#ffe9a8";
  ctx.fillText(banner.sub, view.w / 2, 201);
  ctx.restore();
}

function drawToast(ctx, state, view) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "800 17px system-ui, sans-serif";
  const w = ctx.measureText(state.toast.text).width + 44;
  panel(ctx, (view.w - w) / 2, view.h - 196, w, 42, "rgba(10,32,44,0.94)");
  ctx.fillStyle = "#ffffff";
  ctx.fillText(state.toast.text, view.w / 2, view.h - 196 + 28);
  ctx.restore();
}

function drawPrompt(ctx, state, view) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "900 19px system-ui, sans-serif";
  const w = ctx.measureText(state.prompt).width + 48;
  panel(ctx, (view.w - w) / 2, view.h - 248, w, 46, "rgba(255,209,102,0.96)");
  ctx.fillStyle = "#4a2f04";
  ctx.fillText(state.prompt, view.w / 2, view.h - 248 + 30);
  ctx.restore();
}

function drawCodex(ctx, state, view) {
  ctx.save();
  ctx.fillStyle = "rgba(6,20,28,0.72)";
  ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(920, view.w - 60);
  const h = Math.min(600, view.h - 60);
  const x = (view.w - w) / 2;
  const y = (view.h - h) / 2;
  panel(ctx, x, y, w, h, "rgba(10,32,44,0.98)");
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe66d";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("TIDEWRIGHT CODEX", x + 28, y + 46);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText(`9 districts × 3 tides = 27 rewrites · 36 landmarks (${state.discovered.size} found) · 54 errands (${state.doneErrands.size} done)`, x + 28, y + 76);
  ctx.fillText(`27 neighbours · 12 vehicles (skiffs, reed carts, kite gliders) · 90 tide pearls (${state.pearlsFound} found) · 18 silt crabs`, x + 28, y + 100);
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillStyle = "#bfe7ef";
  const lines = [
    "🌵 DRAINED: mud paths and sunken doors open. Carts crawl, skiffs strand, feet pick through.",
    "🛒 STREET TIDE: roads are roads. Reed carts are fastest; the city behaves itself.",
    "⛵ FLOODED: roads become canals and roofs become streets. Skiffs fly; swimmers regret.",
    "",
    "Errands name a tide for a reason: a sunken reading room only receives parcels when drained,",
    "a harbour market only when flooded. Choose your route, then choose which bells to ring.",
    "",
    "Silt crabs nip at your ankles in the mud. A chime pulse (mouse click) sends them scuttling.",
    "Finish errands to earn shells. Discover all 36 landmarks to be named Keeper of the Ninth Bell.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + 28, y + 138 + i * 24));
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText("DISTRICTS NOW", x + 28, y + 138 + lines.length * 24 + 14);
  ctx.font = "700 15px system-ui, sans-serif";
  DISTRICTS.forEach((district, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${district.name}: ${TIDE_NAMES[state.tides[i]]}`, x + 28 + col * (w / 3), y + 138 + lines.length * 24 + 44 + row * 24);
  });
  ctx.fillStyle = "#9fd8e8";
  ctx.fillText("C closes the codex", x + 28, y + h - 22);
  ctx.restore();
}

function drawWinCard(ctx, state, view) {
  ctx.save();
  ctx.textAlign = "center";
  const w = 760;
  panel(ctx, (view.w - w) / 2, view.h / 2 - 110, w, 220, "rgba(120,74,8,0.97)");
  ctx.fillStyle = "#fff7d6";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText("🔔 KEEPER OF THE NINTH BELL 🔔", view.w / 2, view.h / 2 - 38);
  ctx.font = "800 19px system-ui, sans-serif";
  ctx.fillText(`All 36 landmarks discovered · ${state.doneErrands.size} errands done · ${state.shells} shells earned`, view.w / 2, view.h / 2 + 4);
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText("The nine districts ring in whatever order you leave them. Keep wandering — Q chalks another errand.", view.w / 2, view.h / 2 + 40);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  let line = "";
  let drawn = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + drawn * lineHeight);
      drawn++;
      if (drawn >= maxLines) return;
      line = word;
    } else line = trial;
  }
  if (line && drawn < maxLines) ctx.fillText(line, x, y + drawn * lineHeight);
}

export function errandBrief(errand) {
  const landmark = LANDMARKS[errand.landmark];
  const giver = NEIGHBOURS[errand.giver];
  const need = errand.tideNeed === -1 ? "any tide" : TIDE_NAMES[errand.tideNeed];
  return `${giver.name} the ${giver.role}: carry ${errand.cargo} to ${landmark.name} (${need})`;
}
