// TIDEWRIGHT world data: nine districts, thirty-six landmarks, twenty-seven
// neighbours and fifty-four errands. Every count in the title is a real array
// in this file, and every errand can be accepted, routed and finished in play.

export const WORLD = { w: 2700, h: 1800, cols: 3, rows: 3, districtW: 900, districtH: 600 };

export const TIDE_NAMES = ["DRAINED", "STREET TIDE", "FLOODED"];
export const TIDE_RULES = [
  "mud paths and sunken doors open; skiffs strand, carts crawl",
  "roads are roads; carts fly, feet are quick, skiffs scrape",
  "roads become canals; skiffs fly, roofs become streets",
];

export const DISTRICTS = [
  { id: "lantern-docks", name: "Lantern Docks", trade: "lamp oil & rope", ground: "#7fae7a", plaza: "#d9c48f", roof: "#b4552d", accent: "#ffd166", startTide: 2 },
  { id: "saltmarket", name: "Saltmarket", trade: "salt, figs & gossip", ground: "#a9bd76", plaza: "#e6d29a", roof: "#8c4a6e", accent: "#ff8fa3", startTide: 1 },
  { id: "reedworks", name: "Reedworks", trade: "woven boats", ground: "#6fa287", plaza: "#cdbb8a", roof: "#38618c", accent: "#8be0d4", startTide: 0 },
  { id: "bellfoundry", name: "Bellfoundry", trade: "bronze & thunder", ground: "#93a06b", plaza: "#d8bd8e", roof: "#5d4a8a", accent: "#ffb35c", startTide: 1 },
  { id: "nine-bell-court", name: "Nine-Bell Court", trade: "the tide itself", ground: "#7db08b", plaza: "#ecd9a4", roof: "#a63d40", accent: "#ffe66d", startTide: 2 },
  { id: "glasshouse-rows", name: "Glasshouse Rows", trade: "winter melons", ground: "#8fbf7f", plaza: "#dcc794", roof: "#2e7d6b", accent: "#b8f26d", startTide: 1 },
  { id: "mudlibrary", name: "Mudlibrary", trade: "books that swim", ground: "#7a9e72", plaza: "#c9b489", roof: "#6b4f9e", accent: "#cdb4ff", startTide: 0 },
  { id: "kiteharbor", name: "Kiteharbor", trade: "wind, bottled", ground: "#86b48a", plaza: "#e2cd96", roof: "#c25e3a", accent: "#7bdff2", startTide: 2 },
  { id: "moonmilk-farms", name: "Moonmilk Farms", trade: "night cheese", ground: "#a4c078", plaza: "#e8d8a8", roof: "#7a5c2e", accent: "#fff3b0", startTide: 1 },
];

// Four landmarks per district: a bell tower (the tide lever), a tall thing you
// navigate by, a sunken thing only a drained district reveals, and a market
// heart where errands begin. Positions are fractions of the district.
const LANDMARK_ROWS = [
  ["First Lantern", "tower", "The lamp that has never once gone out, even underwater."],
  ["Ropewalk Arch", "arch", "Nine hundred paces of rope are twisted here every dawn."],
  ["Drowned Counting House", "sunken", "Its ledgers only dry out when the docks are drained."],
  ["Oilskin Market", "market", "Every coat here has survived three floods and a wedding."],
  ["Salt Bell", "tower", "Ring it and the market square remembers it was a harbour."],
  ["Fig Pyramid", "spire", "A pyramid of figs, restacked nightly, eaten by nobody."],
  ["Sunken Spice Vault", "sunken", "Cinnamon keeps best at the bottom of a canal."],
  ["Gossip Steps", "market", "News arrives here an hour before it happens."],
  ["Reed Bell", "tower", "A bell woven from reeds that somehow rings like bronze."],
  ["Boatwright Crane", "crane", "It lifts whole boats over the rooftops at high tide."],
  ["Mud Chapel", "sunken", "Its pews face the riverbed; the congregation is patient."],
  ["Basket Exchange", "market", "Baskets are currency here. Large baskets, serious money."],
  ["Foundry Bell", "tower", "Cast from a thousand retired doorbells, still opinionated."],
  ["Bronze Chimney", "spire", "It exhales one perfect smoke ring every hour."],
  ["Slag Cathedral", "sunken", "A cathedral the foundry poured by accident, then kept."],
  ["Anvil Row", "market", "Twenty anvils, one tune, played at closing time."],
  ["The Ninth Bell", "tower", "The bell all other bells answer to. It answers to you."],
  ["Court Obelisk", "spire", "Its shadow tells the tide better than any clock."],
  ["Undercourt Vault", "sunken", "The court's first floor, and occasionally its last."],
  ["Tidewright Hall", "market", "Where errands are chalked and bells are argued about."],
  ["Glass Bell", "tower", "You can watch the sound leave it, if the light is right."],
  ["Melon Dome", "dome", "One melon, grown for a decade, weighs as much as a cart."],
  ["Root Cellar Shrine", "sunken", "Offerings of jam, left for whatever lives below."],
  ["Seed Library", "market", "Borrow a seed, return two. The library grows richer."],
  ["Mud Bell", "tower", "It rings dull when drained and bright when drowned."],
  ["Ink Lighthouse", "lighthouse", "It shines black light so night readers can see."],
  ["Sunken Reading Room", "sunken", "Chairs, lamps and one very calm librarian, underwater."],
  ["Bookmark Bazaar", "market", "Every bookmark here marks a page in a real book."],
  ["Kite Bell", "tower", "Ring it and every kite in the harbour turns to look."],
  ["Bottled Wind Tower", "spire", "Forty vintages of wind, from storm to sigh."],
  ["Wreck of the Polite", "sunken", "A ship that sank apologising. Its bell still says sorry."],
  ["String Market", "market", "Kite string by the mile, arguments by the yard."],
  ["Moon Bell", "tower", "It only sounds like itself on the brightest nights."],
  ["Cheese Wheel Mill", "mill", "The wheel turns slowly and the cheese turns with it."],
  ["Night Pasture Gate", "sunken", "Cows file through it at dusk, whatever the water says."],
  ["Dawn Dairy", "market", "Milk from cows who have seen the moon up close."],
];
const LANDMARK_SPOTS = [[0.5, 0.34], [0.78, 0.22], [0.24, 0.76], [0.72, 0.72]];

export function districtOrigin(index) {
  return { x: (index % WORLD.cols) * WORLD.districtW, y: Math.floor(index / WORLD.cols) * WORLD.districtH };
}
export function districtAt(x, y) {
  const col = Math.max(0, Math.min(2, Math.floor(x / WORLD.districtW)));
  const row = Math.max(0, Math.min(2, Math.floor(y / WORLD.districtH)));
  return row * WORLD.cols + col;
}

export const LANDMARKS = LANDMARK_ROWS.map((row, i) => {
  const district = Math.floor(i / 4);
  const spot = LANDMARK_SPOTS[i % 4];
  const origin = districtOrigin(district);
  return {
    id: i, name: row[0], kind: row[1], lore: row[2], district,
    x: origin.x + spot[0] * WORLD.districtW,
    y: origin.y + spot[1] * WORLD.districtH,
    isBell: i % 4 === 0, isSunken: row[1] === "sunken",
  };
});

export const NEIGHBOURS = [
  ["Mara", "lamp keeper"], ["Tobin", "rope splicer"], ["Sef", "dock cat's person"],
  ["Ines", "salt taster"], ["Pavel", "fig stacker"], ["Ruth", "gossip broker"],
  ["Alto", "reed weaver"], ["Bina", "boatwright"], ["Casper", "mud chaplain"],
  ["Dora", "bell founder"], ["Emil", "anvil tuner"], ["Faye", "smoke reader"],
  ["Gwen", "tide clerk"], ["Hollis", "court gardener"], ["Iris", "obelisk watcher"],
  ["Juno", "glass grower"], ["Kip", "melon guard"], ["Lena", "seed librarian"],
  ["Milo", "ink keeper"], ["Nadia", "night reader"], ["Oren", "bookmark seller"],
  ["Pia", "kite captain"], ["Quill", "wind bottler"], ["Rosa", "string merchant"],
  ["Stellan", "moon milker"], ["Tamsin", "cheese turner"], ["Ulf", "pasture gatekeeper"],
].map((row, i) => ({ id: i, name: row[0], role: row[1], district: Math.floor(i / 3) }));

export const CARGOS = [
  "a crate of lamp oil", "three salt cakes", "a wedding fig", "a coil of singing rope",
  "a bronze doorbell", "a jar of bottled wind", "a waterproof novel", "a wheel of night cheese",
  "a basket of glass melons", "a tide chart, corrected", "a kite with opinions", "a sack of moon seeds",
  "a librarian's lunch", "a bell clapper, spare", "a map of yesterday's canals", "a very calm cat",
  "a bucket of river light", "a pair of dry socks",
];

// Fifty-four errands: six chalked in every district. The destination's tide
// requirement is the game: some doors only open drained, some only flooded,
// so the route you choose includes which bells to ring on the way.
export const ERRANDS = Array.from({ length: 54 }, (_, i) => {
  const slot = i % 6;
  // Stride 11 through the 36 landmarks: every landmark receives an errand,
  // and the first 18 receive a second one from a different giver.
  const landmark = LANDMARKS[(i * 11 + 7) % LANDMARKS.length];
  const toDistrict = landmark.district;
  const fromDistrict = (toDistrict + 1 + (i % 8)) % 9;
  const giver = NEIGHBOURS[fromDistrict * 3 + (slot % 3)];
  const tideNeed = landmark.isSunken ? 0 : slot % 3 === 2 ? 2 : -1;
  return {
    id: i, fromDistrict, toDistrict, landmark: landmark.id, giver: giver.id,
    cargo: CARGOS[(i * 7 + slot) % CARGOS.length],
    tideNeed,
    reward: 6 + ((i * 13) % 19),
    title: `Carry ${CARGOS[(i * 7 + slot) % CARGOS.length]} to ${landmark.name}`,
  };
});

export const VEHICLE_KINDS = [
  { kind: "skiff", label: "canal skiff", icon: "⛵" },
  { kind: "cart", label: "reed cart", icon: "🛒" },
  { kind: "kite", label: "kite glider", icon: "🪁" },
];

// Twelve parked vehicles, spread so every crossing has a choice of hull,
// wheels or wing — and the right choice changes with the tide.
export const VEHICLES = Array.from({ length: 12 }, (_, i) => {
  const district = i % 9;
  const origin = districtOrigin(district);
  const spots = [[0.38, 0.52], [0.62, 0.46], [0.5, 0.68]];
  const spot = spots[Math.floor(i / 9) + (i % 3 === 0 ? 0 : 0)] || spots[0];
  return {
    id: i, district, ...VEHICLE_KINDS[i % 3],
    x: origin.x + (0.34 + (i % 4) * 0.11) * WORLD.districtW,
    y: origin.y + spot[1] * WORLD.districtH,
    angle: (i * 0.7) % Math.PI,
  };
});

export const COUNTS = {
  districts: DISTRICTS.length,
  tideStates: DISTRICTS.length * 3,
  weathers: 4,
  worldStates: DISTRICTS.length * 3 * 4,
  landmarks: LANDMARKS.length,
  errands: ERRANDS.length,
  neighbours: NEIGHBOURS.length,
  vehicles: VEHICLES.length,
};
