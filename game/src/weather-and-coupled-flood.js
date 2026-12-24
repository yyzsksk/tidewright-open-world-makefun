// V2 hook, sharpened: the city's water never leaves. Ringing a bell does not
// create a flood, it MOVES one — your district rises one tide and the
// district to its east falls one, so every shortcut you open closes another
// somewhere else. Weather rides on top: 9 districts x 3 tides x 4 weathers
// = 108 different districts to cross, and the weather changes what is fast.

import { DISTRICTS } from "./world-data-districts-landmarks.js";

export const WEATHERS = [
  { kind: "sun", icon: "☀️", name: "SUN", effect: "carts fly" },
  { kind: "rain", icon: "🌧️", name: "RAIN", effect: "skiffs fly, mud drags" },
  { kind: "wind", icon: "🌬️", name: "WIND", effect: "kites soar" },
  { kind: "fog", icon: "🌫️", name: "FOG", effect: "crabs sleep" },
];

export function createWeather() {
  // Each district starts under a different sky; bells push the weather east.
  return DISTRICTS.map((d, i) => (i * 7 + 1) % WEATHERS.length);
}

export function eastNeighbour(district) {
  const col = district % 3;
  const row = Math.floor(district / 3);
  return row * 3 + ((col + 1) % 3);
}

// One ring, two rewrites: this district rises, its eastern neighbour falls,
// and both skies advance. Water is conserved; the route puzzle is not.
export function ringBellAndMoveTheFlood(tides, weather, district) {
  const neighbour = eastNeighbour(district);
  tides[district] = (tides[district] + 1) % 3;
  tides[neighbour] = (tides[neighbour] + 2) % 3;
  weather[district] = (weather[district] + 1) % WEATHERS.length;
  weather[neighbour] = (weather[neighbour] + 1) % WEATHERS.length;
  return {
    tide: tides[district],
    neighbour,
    neighbourTide: tides[neighbour],
    weather: WEATHERS[weather[district]],
    neighbourWeather: WEATHERS[weather[neighbour]],
  };
}

export function weatherSpeedFactor(weatherKind, vehicleKind, terrainKind) {
  if (weatherKind === "sun") {
    if (vehicleKind === "cart" || vehicleKind === "foot") return 1.18;
    return 1.0;
  }
  if (weatherKind === "rain") {
    if (vehicleKind === "skiff") return 1.3;
    if (terrainKind === "mudroad" || terrainKind === "mudflat") return 0.72;
    return 0.95;
  }
  if (weatherKind === "wind") {
    if (vehicleKind === "kite") return 1.45;
    if (vehicleKind === "skiff") return 0.85;
    return 1.02;
  }
  // Fog: nobody is faster, but the crabs sleep through it (see main loop).
  return 0.97;
}

export function weatherSummary(weather) {
  return WEATHERS.map((w) => `${w.icon}${weather.filter((x) => WEATHERS[x] === w).length}`).join(" ");
}

// Screen-space weather over the world, under the HUD: rain you can see,
// fog that eats the edges, wind-blown leaves, sun glare in the corner.
export function drawWeatherOverlay(ctx, state, view) {
  const kind = WEATHERS[state.weather[state.playerDistrict]].kind;
  const t = state.time;
  ctx.save();
  if (kind === "rain") {
    ctx.strokeStyle = "rgba(190,225,245,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 150; i++) {
      const x = ((i * 173 + t * 620) % (view.w + 120)) - 60;
      const y = ((i * 311 + t * 980) % (view.h + 80)) - 40;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(40,80,110,0.16)";
    ctx.fillRect(0, 0, view.w, view.h);
  } else if (kind === "fog") {
    for (let i = 0; i < 26; i++) {
      const x = ((i * 263 + t * 26 * (1 + (i % 3))) % (view.w + 420)) - 210;
      const y = (i * 149) % view.h;
      const r = 130 + (i % 5) * 46;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(235,242,245,0.34)");
      g.addColorStop(1, "rgba(235,242,245,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === "wind") {
    ctx.fillStyle = "rgba(140,200,120,0.85)";
    for (let i = 0; i < 70; i++) {
      const x = ((i * 197 + t * 760) % (view.w + 80)) - 40;
      const y = ((i * 131) % view.h) + Math.sin(t * 3 + i) * 16;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 4 + i);
      ctx.fillRect(-6, -2, 12, 4);
      ctx.restore();
    }
  } else {
    const g = ctx.createRadialGradient(view.w - 60, -40, 0, view.w - 60, -40, 560);
    g.addColorStop(0, "rgba(255,236,160,0.4)");
    g.addColorStop(1, "rgba(255,236,160,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  // Vignette: keeps the eye on the character and the route.
  const v = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  v.addColorStop(0, "rgba(6,18,26,0)");
  v.addColorStop(1, "rgba(6,18,26,0.34)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.restore();
}
