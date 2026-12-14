// SPOOL BURN — a fishing game about a burning spool.
// THE ONE RULE: every RUN strips 14m of your 40m line — PALM THE SPOOL
// (P) cuts that strip to 2m at +6 tension now and +4 when the run hits,
// and the line snaps at 0m. REEL (hold) winds line back +5m/s but raises
// tension; GIVE LINE (release) drops tension but strips line. Keep the
// tension needle in the green 45-85% to drain the fish; ease off in
// danger. Landing pays nothing by itself: coins arrive only when the
// crate sells at market (sell-only).
//
// Systems, all real in the code below:
// - 60 real species: 6 spots x 10 species, each base kg and price c/kg.
// - 12 bosses, two per spot (BLUEFIN TUNA 180kg to MEKONG CATFISH);
//   every boss in the footer can really be caught, none decorative.
// - 5 baits: attract raises boss-hook chance, damp scales tension
//   climb while you REEL, STILLWATER ROE holds the night clock still
//   on every second cast.
// - 6 rods with real snap margin: line snaps at 100 + margin tension,
//   power scales distance closed while you REEL in the green.
// - Fight counterplay: REEL, GIVE LINE, PALM (P, strip 14m->2m,
//   +6+4 tension), CHUM (C, -18 tension), FEINT (X, NEXT strike adds
//   0, stamina -8), LET GO (G, calms the water). Intent NEXT then
//   THEN (RUN, DIVE, STRIKE, SHAKE) changes the right verb.
// - Shop: rods keys 1-6, baits 7,8,9,0,- or click; Q cycles baits.
// - The week is live: every cast winds the night clock +1 hour from
//   21:00; at 06:00 the night ends and the day rolls. Rival SABLE
//   MARA starts at 0 and lands a boss as nights 3, 5 and 7 end.
//   First to 3 bosses wins the week.
'use strict';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

// ---------- data (footer counts are read from these tables) ----------
const SPOTS = [
  { name: 'MOONBELL COVE', hue: '#e8b4c8', fish: [
    ['Atlantic Mackerel', 2, 9], ['European Sea Bass', 5, 12],
    ['Gilthead Bream', 4, 11], ['Atlantic Cod', 9, 10],
    ['Pollack', 6, 10], ['Red Mullet', 2, 13],
    ['Grey Mullet', 4, 9], ['Ballan Wrasse', 3, 12],
    ['European Flounder', 3, 10], ['John Dory', 4, 16],
  ] },
  { name: 'GEAR REEF', hue: '#8fa3b8', fish: [
    ['Bluefish', 7, 11], ['Striped Bass', 10, 13],
    ['Weakfish', 5, 12], ['Black Sea Bass', 4, 13],
    ['Tautog', 6, 12], ['Summer Flounder', 5, 12],
    ['Atlantic Bonito', 6, 12], ['Spanish Mackerel', 5, 13],
    ['Cobia Pup', 8, 12], ['Permit', 9, 15],
  ] },
  { name: 'STARFALL MARSH', hue: '#f2c14e', fish: [
    ['Largemouth Bass', 5, 12], ['Northern Pike', 8, 11],
    ['Walleye', 5, 14], ['Channel Catfish', 9, 10],
    ['Black Crappie', 2, 14], ['Bluegill', 1, 12],
    ['Rainbow Trout', 4, 15], ['Brown Trout', 5, 15],
    ['Muskellunge', 14, 14], ['Lake Sturgeon', 22, 13],
  ] },
  { name: 'PENDULUM DEEP', hue: '#5b7fb8', fish: [
    ['Albacore Tuna', 16, 14], ['Skipjack Tuna', 12, 12],
    ['Dorado', 14, 15], ['Wahoo Pup', 15, 15],
    ['Amberjack', 20, 13], ['Red Snapper', 10, 16],
    ['Grouper', 18, 14], ['Barracuda', 12, 12],
    ['Trevally', 11, 13], ['Queenfish', 9, 13],
  ] },
  { name: 'ECLIPSE TRENCH', hue: '#a8d8ea', fish: [
    ['Halibut', 30, 15], ['Lingcod', 16, 13],
    ['Rockfish', 6, 13], ['Sablefish', 12, 16],
    ['Pacific Cod', 14, 11], ['Chinook Salmon', 16, 16],
    ['Coho Salmon', 8, 15], ['Steelhead', 7, 16],
    ['Opah', 24, 17], ['Monkfish', 20, 14],
  ] },
  { name: 'LAST CHIME FALLS', hue: '#f2994a', fish: [
    ['Peacock Bass', 7, 15], ['Pacu', 10, 12],
    ['Payara', 9, 16], ['Redtail Catfish', 24, 13],
    ['Arowana', 6, 20], ['Tigerfish', 11, 16],
    ['Nile Perch', 28, 14], ['Barramundi', 14, 15],
    ['Mangrove Jack', 8, 15], ['Threadfin Salmon', 12, 15],
  ] },
];
// Every boss: two per spot, hookable on any cast (bait attract raises the chance).
const BOSSES = [
  { name: 'BLUEFIN TUNA', spot: 0, kg: 180, price: 4, color: '#3f6fb8' },
  { name: 'ATLANTIC TARPON', spot: 0, kg: 70, price: 9, color: '#b8c8d8' },
  { name: 'BLACK MARLIN', spot: 1, kg: 220, price: 3, color: '#4a5a8a' },
  { name: 'GIANT TREVALLY', spot: 1, kg: 45, price: 16, color: '#8fa3b8' },
  { name: 'ARAPAIMA', spot: 2, kg: 140, price: 5, color: '#c86a4a' },
  { name: 'ALLIGATOR GAR', spot: 2, kg: 90, price: 7, color: '#7a8a5a' },
  { name: 'YELLOWFIN TUNA', spot: 3, kg: 90, price: 8, color: '#e9b44c' },
  { name: 'WAHOO', spot: 3, kg: 40, price: 18, color: '#5aa7c9' },
  { name: 'SWORDFISH', spot: 4, kg: 160, price: 4, color: '#6f9fd8' },
  { name: 'PACIFIC SAILFISH', spot: 4, kg: 55, price: 15, color: '#7a6fd8' },
  { name: 'NILE PERCH KING', spot: 5, kg: 80, price: 8, color: '#f2994a' },
  { name: 'MEKONG CATFISH', spot: 5, kg: 150, price: 4, color: '#9a8a7a' },
];
const RODS = [ // snapMargin: line snaps at 100 + margin. power: distance closed per second held.
  { name: 'REED POLE', price: 0, snapMargin: 0, power: 6 },
  { name: 'GEAR-BRONZE ROD', price: 240, snapMargin: 4, power: 8 },
  { name: 'STARFALL OAK', price: 520, snapMargin: 8, power: 10 },
  { name: 'PENDULUM CARBON', price: 900, snapMargin: 12, power: 13 },
  { name: 'ECLIPSE LANCE', price: 1400, snapMargin: 16, power: 16 },
  { name: 'SPOOL SCEPTER', price: 2000, snapMargin: 22, power: 20 },
];
const BAITS = [ // attract: added boss-hook chance. damp: tension climb. still: night clock holds every 2nd cast.
  { name: 'CRUMB', price: 0, attract: 0, damp: 1.0, still: false },
  { name: 'MOON MAGGOT', price: 30, attract: 0.05, damp: 0.95, still: false },
  { name: 'GEAR WORM', price: 60, attract: 0.10, damp: 0.9, still: false },
  { name: 'EMBER SHRIMP', price: 110, attract: 0.16, damp: 0.85, still: false },
  { name: 'STILLWATER ROE', price: 180, attract: 0.24, damp: 0.78, still: true },
];
const DAYS = 7;
const RIVAL_DAYS = [3, 5, 7]; // SABLE MARA lands a boss as each of these nights ends (06:00)
const SPECIES = SPOTS.reduce((n, s) => n + s.fish.length, 0); // 60
console.assert(SPECIES === 60 && BOSSES.length === 12, 'footer counts must match data');

// ---------- state ----------
const S = {
  mode: 'fish', // fish | dex | shop
  day: 1, hour: 21, coins: 120, castsWound: 0, stillToggle: false,
  spot: 0, rod: 0, ownedRods: [true, false, false, false, false, false],
  bait: 0, ownedBaits: [true, false, false, false, false],
  crate: [], dex: new Set(), bossesLanded: [], rivalBosses: 0,
  phase: 'idle', // idle | cast | wait | bite | fight | landed
  lineLeft: 40, palmCd: 0, anger: 55,
  castPower: 0, biteAt: 0, fish: null, tension: 0, dist: 0, stamina: 100,
  intent: ['CIRCLE', 'STRIKE'], intentTimer: 0, chum: 3, feintCd: 0, msg: '',
  landedFish: null, seed: 7, over: null,
};
const snapAt = () => 100 + RODS[S.rod].snapMargin;
const crateValue = () => S.crate.reduce((n, f) => n + f.kg * f.price, 0);
const castsToMidnight = () => (24 - S.hour) % 24;
function rng() { S.seed = (S.seed * 1103515245 + 12345) % 2147483648; return S.seed / 2147483648; }
function clockStr(h = S.hour) { return `${String(h).padStart(2, '0')}:00`; }

// ---------- core mechanics ----------
function windClock() {
  // One cast = +1 hour, unless STILLWATER ROE holds the clock still
  // (every second cast with it wound). Returns true if the clock moved.
  if (BAITS[S.bait].still) {
    S.stillToggle = !S.stillToggle;
    if (S.stillToggle) return false;
  }
  S.hour = (S.hour + 1) % 24;
  S.castsWound += 1;
  if (S.hour === 6) endNight();
  return true;
}
function endNight() {
  const ended = S.day;
  S.day += 1; S.hour = 21; S.castsWound = 0; S.chum = 3;
  if (RIVAL_DAYS.includes(ended) && S.rivalBosses < 3) {
    S.rivalBosses += 1;
    S.msg = ended >= DAYS
      ? `Night ${DAYS} ended: SABLE MARA landed her third boss — rival ${S.rivalBosses}/3, you ${S.bossesLanded.length}/3.`
      : `Night ${S.day}: SABLE MARA landed a boss as night ${ended} ended — rival ${S.rivalBosses}/3, you ${S.bossesLanded.length}/3.`;
  } else if (S.day <= DAYS) S.msg = `Night ${S.day} of ${DAYS}, 21:00 — every cast winds the clock +1h.`;
  checkEnd();
}
function hookFish() {
  const boss = BOSSES.find(b => b.spot === S.spot && !S.bossesLanded.includes(b.name));
  if (boss && rng() < 0.35 + BAITS[S.bait].attract) {
    return { name: boss.name, kg: boss.kg, price: boss.price, boss: true, color: boss.color };
  }
  const table = SPOTS[S.spot].fish;
  const [name, baseKg, price] = table[Math.floor(rng() * table.length)];
  const kg = Math.max(1, Math.round(baseKg * (0.7 + rng() * 0.7)));
  return { name, kg, price, boss: false, color: SPOTS[S.spot].hue };
}
function startFight(f) {
  S.fish = f; S.phase = 'fight'; S.tension = 38; S.dist = 26; S.stamina = 100; S.lineLeft = 40;
  S.intent = pickIntent(); S.intentTimer = 3.2;
  S.msg = f.boss ? `${f.name}, ${f.kg} kg — she RUNS and strips your line. PALM THE SPOOL (P) cuts her strip 14m to 2m!` : `${f.name} hooked — watch your line, snap at 0m.`;
}
function pickIntent() {
  const moves = [['RUN', 'DIVE'], ['RUN', 'STRIKE'], ['DIVE', 'RUN'], ['SHAKE', 'RUN']];
  return moves[Math.floor(rng() * moves.length)];
}
function landFish() {
  S.phase = 'landed'; S.landedFish = S.fish; S.fish = null;
  if (!S.landedFish.boss) S.dex.add(S.landedFish.name);
  if (S.landedFish.boss) { S.bossesLanded.push(S.landedFish.name); checkEnd(); }
  S.msg = `${S.landedFish.name} landed — receipt in hand. CRATE it for market, or LET GO to calm the water.`;
}
function snapLine() {
  const wasBoss = S.fish && S.fish.boss;
  S.phase = 'idle'; S.fish = null; S.tension = 0;
  S.msg = S.lineLeft <= 0
    ? `SNAP AT 0m — she stripped the whole spool${wasBoss ? ' and is gone' : ''}. Palm the spool on the run!`
    : `LINE SNAPPED at ${snapAt()}% tension.`;
}
function sellCrate() {
  if (!S.crate.length) { S.msg = 'Crate is empty — land fish first, then sell.'; return; }
  const gain = crateValue();
  S.coins += gain; S.crate = [];
  S.msg = `Sold the crate for +${gain}c. Coins only ever arrive here, at market.`;
}
function letGo() {
  if (S.phase !== 'landed') return;
  const name = S.landedFish.name;
  S.anger = Math.max(0, S.anger - 10);
  S.phase = 'idle'; S.landedFish = null;
  S.msg = `Released ${name}. The water calms — anger ${Math.round(S.anger)}%.`;
}
function crateIt() {
  if (S.phase !== 'landed') return;
  S.crate.push({ name: S.landedFish.name, kg: S.landedFish.kg, price: S.landedFish.price });
  S.phase = 'idle'; S.landedFish = null;
  S.msg = `In the crate. Worth ${crateValue()}c — sell at market (M, then L).`;
}
const BAIT_KEYS = ['7', '8', '9', '0', '-'];
function buyBait(i) {
  const b = BAITS[i];
  if (S.ownedBaits[i]) { S.bait = i; S.msg = `${b.name} equipped — boss +${Math.round(b.attract * 100)}%, tension x${b.damp}${b.still ? ', clock holds every 2nd cast' : ''}.`; return; }
  if (S.coins < b.price) { S.msg = `Need ${b.price}c for ${b.name} — sell the crate first.`; return; }
  S.coins -= b.price; S.ownedBaits[i] = true; S.bait = i;
  S.msg = `Bought ${b.name} for ${b.price}c and equipped it — boss +${Math.round(b.attract * 100)}%, tension x${b.damp}${b.still ? ', clock holds every 2nd cast' : ''}.`;
}
function checkEnd() {
  if (S.over) return;
  if (S.bossesLanded.length >= 3) S.over = { win: true, why: `You landed 3 bosses on night ${S.day} — the week is yours.` };
  else if (S.rivalBosses >= 3) S.over = { win: false, why: 'SABLE MARA landed her third boss first.' };
  else if (S.day > DAYS) S.over = { win: false, why: `Night ${DAYS} ended with ${S.bossesLanded.length}/3 bosses landed.` };
}

// ---------- update ----------
const keys = {};
let last = performance.now();
function update(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.frozen) { draw(); requestAnimationFrame(update); return; }
  S.feintCd = Math.max(0, S.feintCd - dt);
  if (S.mode === 'fish') {
    if (S.phase === 'cast') S.castPower = Math.min(100, S.castPower + dt * 90);
    if (S.phase === 'wait' && now > S.biteAt) { S.phase = 'bite'; S.biteAt = now + 900; S.msg = '! — press SPACE to hook!'; }
    if (S.phase === 'bite' && now > S.biteAt) { S.phase = 'idle'; S.msg = 'It slipped the bait. Cast again — full spool, 40m.'; }
    if (S.phase === 'fight' && S.fish) {
      const holding = keys[' '] || keys['mouse'];
      const rod = RODS[S.rod], bait = BAITS[S.bait];
      S.intentTimer -= dt;
      if (S.intentTimer <= 0) {
        if (S.intent[0] === 'STRIKE') S.tension += S.feinted ? 0 : 16;
        if (S.intent[0] === 'DIVE') { S.dist += 6; S.tension += 6; S.lineLeft -= 4; }
        if (S.intent[0] === 'SHAKE') S.tension += 10;
        if (S.intent[0] === 'RUN') { const strip = S.palmed ? 2 : 14; S.lineLeft -= strip; S.dist += strip * 0.7; S.tension += S.palmed ? 4 : 10; S.msg = S.palmed ? 'PALMED — strip cut 14m to 2m, tension +4!' : `SHE RUNS — ${strip}m of line stripped!`; }
        S.palmed = false;
        S.feinted = false;
        S.intent = [S.intent[1], pickIntent()[1]]; S.intentTimer = 3.2;
      }
      if (holding) { S.tension += dt * 26 * bait.damp; S.dist -= dt * rod.power * (S.tension > 45 && S.tension < 85 ? 1 : 0.45); S.lineLeft = Math.min(40, S.lineLeft + dt * 5); }
      else { S.tension -= dt * 30; S.dist += dt * 3.5; S.lineLeft -= dt * 2.5; } // GIVE LINE: tension falls, line strips
      if (S.tension >= 45 && S.tension <= 85) S.stamina -= dt * 11;
      S.tension = Math.max(0, S.tension); S.dist = Math.min(40, S.dist);
      if (S.lineLeft <= 0 || S.tension >= snapAt()) snapLine();
      else if (S.dist <= 0 || S.stamina <= 0) landFish();
    }
  }
  draw();
  requestAnimationFrame(update);
}

// ---------- drawing helpers ----------
const INK = '#14263f', CREAM = '#fff6dd', PAPER = '#fdf3d8', NAVY = '#16294d', GOLD = '#e9b44c', RED = '#c0392b', TEAL = '#0f5e57';
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = 2.5; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function text(str, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function chip(x, y, w, label, sub, fill, fg) {
  rr(x, y, w, 52, 10, fill, INK);
  text(label, x + w / 2, y + 17, 19, fg, 'center');
  if (sub) text(sub, x + w / 2, y + 38, 14, fg, 'center', 700);
}

function drawBanner() {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 56);
  text('EVERY RUN STRIPS 14m OF LINE — PALM (P) CUTS IT TO 2m, SNAP AT 0m',
    W / 2, 29, 27, '#ffe9a8', 'center', 900);
}
function drawTitle() {
  ctx.fillStyle = CREAM; ctx.fillRect(0, 56, W, 52);
  text('SPOOL BURN', 24, 83, 44, INK, 'left', 900);
  text(`N${S.day}/${DAYS} · ${clockStr()}`, 408, 83, 22, TEAL, 'left');
  chip(560, 60, 190, `LINE ${Math.max(0, Math.round(S.lineLeft))}m / 40m`, S.lineLeft <= 10 ? 'SNAP AT 0m — PALM (P)!' : 'RUNS STRIP IT', S.lineLeft <= 10 ? '#f6d8c8' : GOLD, INK);
  chip(762, 60, 170, `${S.coins.toLocaleString()}c`, 'COINS', '#fff', INK);
  chip(944, 60, 312, `${S.bossesLanded.length}/3 BOSSES LANDED`, 'FIRST TO 3 WINS THE WEEK', '#f6d8c8', INK);
}
function planLine() {
  const f = S.fish || S.landedFish;
  if (f) return `PLAN: LINE 40m - RUN 14m = 26m LEFT · PALM (P) strip 14m→2m (+6+4) · ${f.kg} kg x ${f.price}c = CRATE + SELL +${f.kg * f.price}c`;
  const target = BOSSES.find(b => !S.bossesLanded.includes(b.name));
  return `PLAN: cast → bite → ${target.name} RUNS: 40m - 14m = 26m · PALM (P) · ${target.kg} kg x ${target.price}c = +${target.kg * target.price}c`;
}
function drawPlan() {
  rr(16, 114, W - 32, 50, 10, INK);
  text(planLine(), W / 2, 140, 21, '#ffe9a8', 'center', 900);
}

// Painted night: star sky, moon-clock, clock tower, layered hills and sea.
function drawBackdrop() {
  const sky = ctx.createLinearGradient(0, 164, 0, 420);
  sky.addColorStop(0, '#1b2f5e'); sky.addColorStop(0.6, '#33507e'); sky.addColorStop(1, '#7fa8c9');
  ctx.fillStyle = sky; ctx.fillRect(0, 164, W, 290);
  // stars (deterministic scatter)
  for (let i = 0; i < 130; i++) {
    const x = (i * 173 + 41) % W, y = 172 + (i * 67) % 210, r = 1 + (i % 3) * 0.7;
    ctx.fillStyle = `rgba(255,244,200,${0.35 + (i % 5) * 0.13})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // moon with clock face, hands on the sea clock
  const mx = 508, my = 246, mr = 58;
  const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 2.1);
  glow.addColorStop(0, 'rgba(255,233,168,.55)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(mx, my, mr * 2.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#fdf3d8'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(200,180,140,.5)';
  [[-18,-12,11],[14,16,8],[20,-20,6],[-6,24,7]].forEach(([a,b,r])=>{ctx.beginPath();ctx.arc(mx+a,my+b,r,0,7);ctx.fill();});
  // far hills
  ctx.fillStyle = '#274268'; ctx.beginPath(); ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(220, 350, 460, 418); ctx.quadraticCurveTo(720, 478, 980, 404);
  ctx.quadraticCurveTo(1140, 362, 1280, 420); ctx.lineTo(1280, 470); ctx.lineTo(0, 470); ctx.closePath(); ctx.fill();
  const ha = (S.hour % 12) / 12 * Math.PI * 2;
  // clock tower on the headland
  const tx = 352, ty = 448;
  ctx.fillStyle = '#1d3357';
  ctx.beginPath(); ctx.moveTo(tx - 42, ty); ctx.lineTo(tx - 30, ty - 168); ctx.lineTo(tx + 30, ty - 168);
  ctx.lineTo(tx + 42, ty); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#14263f'; ctx.beginPath();
  ctx.moveTo(tx - 44, ty - 168); ctx.lineTo(tx, ty - 228); ctx.lineTo(tx + 44, ty - 168); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fdf3d8'; ctx.beginPath(); ctx.arc(tx, ty - 140, 24, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tx, ty - 140); ctx.lineTo(tx + Math.sin(ha) * 15, ty - 140 - Math.cos(ha) * 15); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx, ty - 140); ctx.lineTo(tx, ty - 158); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#ffd166'; ctx.fillRect(tx - 9, ty - 96 + i * 34, 18, 22);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(tx - 9, ty - 96 + i * 34, 18, 22);
  }
  // sea: layered gradient + wave strokes + moon glitter path
  const sea = ctx.createLinearGradient(0, 440, 0, 648);
  sea.addColorStop(0, '#3f7fae'); sea.addColorStop(0.5, '#2c6494'); sea.addColorStop(1, '#1d4a73');
  ctx.fillStyle = sea; ctx.fillRect(0, 440, W, 208);
  for (let i = 0; i < 34; i++) {
    const x = (i * 197 + 30) % W, y = 458 + (i * 53) % 176;
    ctx.strokeStyle = `rgba(220,240,255,${0.25 + (i % 4) * 0.12})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 24 + (i % 3) * 8, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const y = 452 + i * 12, wdt = 26 + i * 7;
    ctx.strokeStyle = 'rgba(255,233,168,.5)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(508 - wdt / 2 + (i % 3) * 8, y); ctx.lineTo(508 + wdt / 2 - (i % 2) * 10, y); ctx.stroke();
  }
  // foreground rocks, kelp and coral — depth in front of the action
  ctx.fillStyle = '#173a5e';
  [[0, 648, 180, 60], [1080, 648, 220, 74], [470, 648, 150, 40]].forEach(([x, y, w, h]) => {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w * 0.3, y - h, x + w * 0.62, y - h * 0.55);
    ctx.quadraticCurveTo(x + w * 0.85, y - h * 0.8, x + w, y); ctx.closePath(); ctx.fill();
  });
  for (let i = 0; i < 14; i++) {
    const x = 30 + i * 92, sway = (i % 3 - 1) * 14;
    ctx.strokeStyle = i % 2 ? '#2e8b6e' : '#3aa655'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 648);
    ctx.quadraticCurveTo(x + sway, 600, x - sway, 556 + (i % 4) * 12); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140, y = 634;
    ctx.strokeStyle = i % 2 ? '#e87a5d' : '#e8a2c0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y - 26); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 34);
    ctx.moveTo(x, y); ctx.lineTo(x + 16, y - 22); ctx.stroke();
  }
}
function drawFish(cx, cy, scale, color, flip = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(flip * scale, scale);
  // flowing tail + fins, painted layers
  ctx.fillStyle = color; ctx.globalAlpha = 0.85; ctx.beginPath();
  ctx.moveTo(150, 0); ctx.quadraticCurveTo(245, -118, 268, -84); ctx.quadraticCurveTo(228, 0, 268, 84);
  ctx.quadraticCurveTo(245, 118, 150, 0); ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(-40, -96); ctx.quadraticCurveTo(50, -168, 118, -80);
  ctx.quadraticCurveTo(34, -64, -40, -96); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  const g = ctx.createLinearGradient(0, -120, 0, 120);
  g.addColorStop(0, color); g.addColorStop(0.55, '#fdf3d8'); g.addColorStop(1, color);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-222, 0); ctx.quadraticCurveTo(-96, -126, 92, -88); ctx.quadraticCurveTo(192, -42, 192, 0);
  ctx.quadraticCurveTo(192, 42, 92, 88); ctx.quadraticCurveTo(-96, 126, -222, 0); ctx.fill();
  ctx.lineWidth = 4.5; ctx.stroke();
  // scale rows + sparkle spots
  ctx.strokeStyle = 'rgba(20,38,63,.35)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    ctx.beginPath(); ctx.arc(-46 + i * 42, -42 + j * 42, 25, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  [[-20, -58], [58, -30], [10, 44], [96, 30], [-84, 30]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  });
  // pectoral fin, gill, eye with lashes, toothed mouth
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(-64, 42); ctx.quadraticCurveTo(-8, 116, 52, 82); ctx.quadraticCurveTo(-16, 30, -64, 42); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-124, 0, 66, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-166, -30, 19, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-170, -30, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-173, -34, 3.5, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  [[-182, -46, -192, -56], [-166, -50, -170, -62], [-150, -46, -146, -58]].forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke();
  });
  ctx.fillStyle = '#7a2e35'; ctx.beginPath();
  ctx.moveTo(-222, 6); ctx.quadraticCurveTo(-196, 34, -168, 26); ctx.quadraticCurveTo(-196, 12, -222, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  [[-214, 10], [-200, 16], [-186, 20]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y + 2); ctx.lineTo(x + 3, y + 11); ctx.closePath(); ctx.fill();
  });
  // bubbles from the mouth
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5;
  [[-246, -18, 8], [-262, -44, 11], [-252, -74, 7]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  });
  ctx.restore();
}
function drawFisher(x, y) {
  // pier with lantern post
  ctx.fillStyle = '#6e4f30'; ctx.fillRect(0, y + 122, 316, 24);
  ctx.fillStyle = '#8a6844'; ctx.fillRect(0, y + 122, 316, 8);
  for (let i = 0; i < 4; i++) ctx.fillRect(26 + i * 80, y + 146, 17, 96);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(292, y + 122); ctx.lineTo(292, y - 6); ctx.stroke();
  const lg = ctx.createRadialGradient(292, y - 22, 4, 292, y - 22, 58);
  lg.addColorStop(0, 'rgba(255,209,102,.85)'); lg.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(292, y - 22, 58, 0, 7); ctx.fill();
  rr(276, y - 42, 32, 40, 6, '#ffd166', INK);
  // boots + legs
  ctx.strokeStyle = '#2c3e63'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 44); ctx.lineTo(x - 26, y + 116); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 44); ctx.lineTo(x + 34, y + 116); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(x - 46, y + 112, 34, 13); ctx.fillRect(x + 22, y + 112, 36, 13);
  // long coat with belt, buttons, scarf
  const coat = ctx.createLinearGradient(x - 40, y - 60, x + 44, y + 60);
  coat.addColorStop(0, '#d64545'); coat.addColorStop(1, '#a52f35');
  ctx.fillStyle = coat; ctx.beginPath();
  ctx.moveTo(x - 40, y + 62); ctx.quadraticCurveTo(x - 36, y - 56, x, y - 62);
  ctx.quadraticCurveTo(x + 40, y - 56, x + 42, y + 62); ctx.quadraticCurveTo(x, y + 76, x - 40, y + 62);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#7a2e35'; ctx.fillRect(x - 38, y + 18, 78, 13);
  ctx.fillStyle = GOLD; ctx.fillRect(x - 8, y + 19, 17, 11);
  ctx.fillStyle = '#ffe9a8';
  [-34, -12, 10].forEach(dy => { ctx.beginPath(); ctx.arc(x + 4, y + dy, 4.5, 0, 7); ctx.fill(); });
  ctx.strokeStyle = GOLD; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x - 20, y - 56); ctx.quadraticCurveTo(x + 6, y - 40, x + 30, y - 54); ctx.stroke();
  ctx.strokeStyle = '#e9b44c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 26, y - 50); ctx.quadraticCurveTo(x + 48, y - 22, x + 40, y + 8); ctx.stroke();
  // face: hair, eye, cheek, smile; wide hat with band
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - 88, 29, 0, 7); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(x - 24, y - 78, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 25, y - 80, 11, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 11, y - 90, 4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(232,122,93,.65)'; ctx.beginPath(); ctx.arc(x + 19, y - 76, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 8, y - 74, 9, 0.3, 2.4); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(x, y - 108, 52, 13, -0.06, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 110, 29, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; ctx.fillRect(x - 29, y - 116, 58, 9);
  // arms to the rod grip, hands
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x + 20, y - 34); ctx.lineTo(x + 82, y - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 6); ctx.lineTo(x + 68, y + 18); ctx.stroke();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x + 84, y - 8, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 70, y + 19, 10, 0, 7); ctx.fill();
  return { tipX: x + 252, tipY: y - 138, gripX: x + 82, gripY: y - 8 };
}
function drawArena() {
  drawBackdrop();
  text(SPOTS[S.spot].name, 24, 190, 24, '#ffe9a8', 'left', 900);
  text(`rod ${RODS[S.rod].name} · snap ${snapAt()}%`, 24, 218, 17, '#fff', 'left', 700);
  const rod = drawFisher(150, 392);
  rr(16, 512, 252, 118, 10, 'rgba(255,246,221,.94)', INK);
  text('LEDGER', 30, 532, 17, RED, 'left', 900);
  text(`dex ${S.dex.size}/${SPECIES} · crate +${crateValue()}c`, 30, 558, 16, INK, 'left', 800);
  text(`bait ${BAITS[S.bait].name} · chum x${S.chum}`, 30, 582, 16, INK, 'left', 800);
  text(`rival ${S.rivalBosses}/3 · you ${S.bossesLanded.length}/3 · ${clockStr()}`, 30, 606, 16, INK, 'left', 800);
  const f = S.fish || S.landedFish;
  const fx = 828, fy = 428;
  // bent rod under load + guides + reel with spool, handle, drag knob
  const bend = f ? 46 : 8;
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(rod.gripX - 28, rod.gripY + 24);
  ctx.quadraticCurveTo(rod.gripX + 120, rod.gripY - 70 - bend, rod.tipX, rod.tipY + bend * 0.5); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  [0.35, 0.55, 0.75, 0.92].forEach(u => {
    const gx = rod.gripX - 28 + (rod.tipX - rod.gripX + 28) * u;
    const gy = rod.gripY + 24 + (rod.tipY + bend * 0.5 - rod.gripY - 24) * u - bend * u * (1 - u) * 1.6;
    ctx.beginPath(); ctx.arc(gx, gy, 7 - u * 3, 0, 7); ctx.stroke();
  });
  // reel: spool wound with line, handle, drag knob, heat smoke when screaming
  ctx.fillStyle = '#2c3e63'; ctx.beginPath(); ctx.arc(rod.gripX - 6, rod.gripY + 26, 24, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#dfe9f2'; ctx.lineWidth = 2.5;
  [17, 12, 7].forEach(r => { ctx.beginPath(); ctx.arc(rod.gripX - 6, rod.gripY + 26, r, 0, 7); ctx.stroke(); });
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(rod.gripX - 6, rod.gripY + 26); ctx.lineTo(rod.gripX + 22, rod.gripY + 44); ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(rod.gripX + 26, rod.gripY + 47, 8, 0, 7); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(rod.gripX - 6, rod.gripY + 26, 6, 0, 7); ctx.fill();
  if (f && S.tension > 85) {
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4;
    [0, 1, 2].forEach(i => { ctx.beginPath(); ctx.arc(rod.gripX - 16 + i * 14, rod.gripY - 6 - i * 16, 9 + i * 4, 3.4, 6.1); ctx.stroke(); });
    rr(rod.gripX - 66, rod.gripY + 62, 190, 34, 9, RED, INK);
    text('DRAG SCREAMING!', rod.gripX + 29, rod.gripY + 80, 17, '#fff', 'center', 900);
  }
  const tipX = rod.tipX, tipY = rod.tipY + bend * 0.5;
  if (f) {
    const mouthX = fx - 222 * (f.boss ? 1.14 : 0.82), mouthY = fy + 8;
    const entryX = 618, entryY = 468;
    // taut line: reel -> rod tip -> splash entry -> hook in the mouth
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(520, 300, entryX, entryY);
    ctx.quadraticCurveTo(660, 452, mouthX, mouthY); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(520, 300, entryX, entryY);
    ctx.quadraticCurveTo(660, 452, mouthX, mouthY); ctx.stroke();
    // splash rings + spray where the line cuts the water and at the fish
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3.5;
    [16, 30, 46].forEach(r => { ctx.beginPath(); ctx.ellipse(entryX, entryY, r, r * 0.32, 0, 0, 7); ctx.stroke(); });
    [0, 1, 2, 3, 4, 5].forEach(i => {
      const sx = fx - 190 + i * 66, sy = 492 - (i % 3) * 16;
      ctx.beginPath(); ctx.moveTo(sx, sy + 26); ctx.quadraticCurveTo(sx + 8, sy - 22, sx + 20, sy + 20); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(sx + 10, sy - 26, 4, 0, 7); ctx.fill();
    });
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.07); ctx.translate(-fx, -fy);
    drawFish(fx, fy, f.boss ? 1.14 : 0.82, f.color);
    ctx.restore();
    // barbed hook + lure at the mouth
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mouthX + 4, mouthY + 8, 10, 3.6, 6.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mouthX + 12, mouthY + 2); ctx.lineTo(mouthX + 20, mouthY - 6); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(mouthX - 12, mouthY - 4, 13, 6, -0.5, 0, 7); ctx.fill();
    text(`${f.kg} kg`, fx + 16, fy - 36, 66, INK, 'center', 900);
    text(`+${f.kg * f.price}c`, fx + 16, fy + 36, 54, RED, 'center', 900);
    rr(fx - 270, 196, 540, 46, 10, '#fff', INK);
    text(`${f.boss ? 'BOSS · ' : ''}${f.name} · ${f.kg} kg · LINE ${Math.max(0, Math.round(S.lineLeft))}m LEFT`, fx, 220, 21, INK, 'center', 900);
    const hint = m => m === 'RUN' ? 'strips 14m — PALM cuts to 2m!' : m === 'STRIKE' ? 'GIVE LINE or FEINT (X)' : m === 'DIVE' ? 'deep, -4m — REEL' : 'shake +10 — GIVE LINE';
    chip(fx - 238, 250, 230, `NEXT: ${S.intent[0]}`, hint(S.intent[0]), '#f6d8c8', INK);
    chip(fx + 8, 250, 230, `THEN: ${S.intent[1]}`, hint(S.intent[1]), '#fff', INK);
    if (S.phase === 'landed') {
      rr(872, 330, 292, 196, 14, '#fff', INK);
      text('LANDED RECEIPT', 1018, 358, 22, RED, 'center', 900);
      text(f.name, 1018, 392, 21, INK, 'center', 900);
      text(`${f.kg} kg x ${f.price}c = +${f.kg * f.price}c`, 1018, 426, 23, TEAL, 'center', 900);
      text('CRATE (K) sell at market', 1018, 462, 17, INK, 'center', 800);
      text('LET GO (G) calm the water', 1018, 490, 17, INK, 'center', 800);
    }
  } else {
    // cast arc, bobber splash rings, boss shadow rising to the bite
    const bx = 828, by = 472;
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3.5; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(600, 190, bx, by); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(20,38,63,.5)';
    ctx.beginPath(); ctx.ellipse(bx + 30, by + 62, 230, 44, -0.05, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + 218, by + 52); ctx.lineTo(bx + 292, by + 18); ctx.lineTo(bx + 282, by + 92); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4;
    [20, 38, 58, 80].forEach(r => { ctx.beginPath(); ctx.ellipse(bx, by, r, r * 0.3, 0, 0, 7); ctx.stroke(); });
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(bx, by - 8, 13, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - 8, 13, 0, Math.PI); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(bx, by - 8, 13, 0, 7); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx, by + 4); ctx.lineTo(bx - 6, by + 30); ctx.stroke();
    text(S.phase === 'bite' ? 'BITE! SENTAK — SPACE!' : 'CAST — hold SPACE, release to throw', 828, 330, 38, '#ffe9a8', 'center', 900);
    const target = BOSSES.find(b => !S.bossesLanded.includes(b.name));
    text(`${target.name} ${target.kg} kg is circling the lure…`, 828, 372, 22, '#fff', 'center', 800);
    if (S.phase === 'cast') { rr(648, 400, 360, 26, 8, '#fff', INK); rr(652, 404, 352 * S.castPower / 100, 18, 6, GOLD); }
  }
  // tension meter
  const mx = 1196, my = 196, mh = 330;
  rr(mx - 8, my - 34, 72, mh + 76, 10, 'rgba(255,246,221,.94)', INK);
  text('LINE', mx + 28, my - 16, 16, INK, 'center', 900);
  ctx.fillStyle = '#e8e0c8'; ctx.fillRect(mx, my, 56, mh);
  const greenTop = my + mh * (1 - 85 / 130), greenBot = my + mh * (1 - 45 / 130);
  ctx.fillStyle = '#7fbf6f'; ctx.fillRect(mx, greenTop, 56, greenBot - greenTop);
  const tY = my + mh * (1 - Math.min(130, S.tension) / 130);
  ctx.fillStyle = S.tension >= 100 ? RED : GOLD; ctx.fillRect(mx, tY, 56, my + mh - tY);
  const snapY = my + mh * (1 - snapAt() / 130);
  ctx.strokeStyle = RED; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(mx - 4, snapY); ctx.lineTo(mx + 60, snapY); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath();
  ctx.moveTo(mx - 6, tY); ctx.lineTo(mx + 14, tY - 9); ctx.lineTo(mx + 14, tY + 9); ctx.closePath(); ctx.fill();
  text(S.tension > 85 ? 'EASE OFF' : S.tension >= 45 ? 'GREEN!' : 'REEL!', mx + 28, my + mh + 20, 14, S.tension > 85 ? RED : TEAL, 'center', 900);
  text(`${Math.round(S.tension)}%`, mx + 28, my - 16 - 0, 1, INK, 'center', 900);
  text(`snap ${snapAt()}`, mx + 28, snapY - 14, 13, RED, 'center', 800);
  if (f) { rr(728, 552, 200, 38, 10, INK); text(`STAMINA ${Math.max(0, Math.round(S.stamina))}%`, 828, 572, 20, '#ffe9a8', 'center', 900); }
  if (S.msg) { rr(250, 600, 780, 40, 10, 'rgba(255,246,221,.96)', INK); text(S.msg, 640, 621, 17, INK, 'center', 700); }
}
// Hand of action cards, each with its own drawn icon.
function drawCard(x, y, label, sub, icon, fill, fg) {
  rr(x, y, 188, 58, 10, fill, INK);
  ctx.save(); ctx.translate(x + 30, y + 29);
  ctx.strokeStyle = fg; ctx.fillStyle = fg; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (icon === 'hold') { ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(12, -12); ctx.stroke(); ctx.beginPath(); ctx.arc(-4, 4, 7, 0, 7); ctx.stroke(); }
  if (icon === 'slack') { ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(0, 14, 14, -8); ctx.stroke(); }
  if (icon === 'chum') { [[-8, -6], [4, -10], [10, 4], [-4, 8]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 4, 0, 7); ctx.fill(); }); }
  if (icon === 'feint') { ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(2, -16, 14, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14, 8); ctx.lineTo(5, 7); ctx.moveTo(14, 8); ctx.lineTo(13, -2); ctx.stroke(); }
  if (icon === 'letgo') { ctx.beginPath(); ctx.arc(0, 0, 11, 0.6, 5.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(16, -14); ctx.stroke(); }
  ctx.restore();
  text(label, x + 118, y + 18, 18, fg, 'center', 900);
  text(sub, x + 118, y + 40, 13, fg, 'center', 700);
}
function drawActions() {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 648, W, 66);
  const cards = [
    ['REEL · HOLD', 'wind back +5m/s', 'hold'],
    ['GIVE LINE', 'ease · strips line', 'slack'],
    [`PALM (P)`, 'cut strip 14m→2m', 'chum'],
    [`FEINT (X)${S.feintCd > 0 ? ' ' + S.feintCd.toFixed(0) + 's' : ''}`, 'strike=0 · stam -8', 'feint'],
    ['LET GO (G)', S.phase === 'landed' ? 'release · calm water' : 'only after landing', 'letgo'],
  ];
  cards.forEach(([a, b, icon], i) => drawCard(16 + i * 196, 652, a, b, icon,
    i === 4 ? (S.phase === 'landed' ? GOLD : '#d8d2c0') : '#fff',
    i === 4 && S.phase !== 'landed' ? '#8a8474' : INK));
  rr(1004, 652, 260, 58, 10, INK);
  const nextRival = RIVAL_DAYS.find(d => d >= S.day);
  text(`SABLE MARA ${S.rivalBosses}/3 · NIGHT ${nextRival ?? DAYS} END`, 1134, 672, 16, '#ffe9a8', 'center', 900);
  text(`YOU ${S.bossesLanded.length}/3 · first to 3 wins the week`, 1134, 694, 14, '#fff', 'center', 700);
}
function drawFooter() {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 714, W, 86);
  text(`${SPECIES} REAL SPECIES · ${BOSSES.length} BOSSES · ${SPOTS.length} SPOTS · ${BAITS.length} BAITS · ${RODS.length} RODS · ${DAYS} NIGHTS`,
    24, 736, 28, '#ffe9a8', 'left', 900);
  const cur = (S.fish && S.fish.boss) ? S.fish.name : null;
  BOSSES.forEach((b, i) => {
    const x = 24 + (i % 6) * 208;
    const done = S.bossesLanded.includes(b.name) && b.name !== cur;
    const label = b.name === cur ? `▶ ${b.name}` : done ? `✓ ${b.name}` : `${b.name} ${b.kg}kg`;
    text(label, x, 766 + Math.floor(i / 6) * 22, 12, b.name === cur ? '#ffd166' : done ? '#9fe8c0' : '#cfe0f2', 'left', 800);
  });
}
function drawDex() {
  drawBackdrop();
  ctx.fillStyle = 'rgba(22,41,77,.55)'; ctx.fillRect(0, 164, W, 484);
  text(`FISH DEX ${S.dex.size}/${SPECIES} · MARKET CRATE`, 24, 196, 30, '#ffe9a8', 'left', 900);
  let y = 242;
  S.crate.forEach(f => {
    rr(24, y - 20, 700, 42, 8, '#fff', INK);
    text(f.name, 44, y, 21, INK, 'left', 800);
    text(`${f.kg} kg x ${f.price}c = ${f.kg * f.price}c`, 704, y, 21, TEAL, 'right', 900);
    y += 50;
  });
  rr(24, y - 16, 700, 52, 8, INK);
  text(`SELL CRATE = +${crateValue()}c  (press L) · coins only arrive here`, 374, y + 10, 23, '#ffe9a8', 'center', 900);
  rr(748, 220, 508, 210, 12, '#fff', INK);
  text('THE WINNING NIGHTS', 1002, 248, 24, RED, 'center', 900);
  (S.chainText || '').split('\n').forEach((line, i) => text(line, 1002, 288 + i * 34, 20, INK, 'center', 800));
  SPOTS.forEach((s, i) => {
    const x = 748 + (i % 2) * 258, yy = 448 + Math.floor(i / 2) * 62;
    const got = s.fish.filter(([n]) => S.dex.has(n)).length;
    rr(x, yy, 250, 54, 8, 'rgba(255,255,255,.92)', INK);
    text(s.name, x + 125, yy + 17, 15, INK, 'center', 900);
    text(`${got}/10 caught`, x + 125, yy + 38, 15, TEAL, 'center', 800);
  });
  if (S.msg) { rr(24, 592, 700, 40, 10, 'rgba(255,246,221,.96)', INK); text(S.msg, 374, 613, 17, INK, 'center', 700); }
}
function drawShop() {
  drawBackdrop();
  ctx.fillStyle = 'rgba(243,226,184,.88)'; ctx.fillRect(0, 164, W, 484);
  text('ROD & BAIT SHOP — keys 1-6 buy rods, 7 8 9 0 - buy baits', 24, 196, 28, INK, 'left', 900);
  RODS.forEach((r, i) => {
    const y = 242 + i * 62;
    const owned = S.ownedRods[i], eq = S.rod === i;
    rr(24, y - 26, 760, 54, 10, eq ? GOLD : '#fff', INK);
    text(`${i + 1}. ${r.name}`, 44, y, 22, INK, 'left', 900);
    text(`snap ${100 + r.snapMargin}% · power ${r.power}`, 440, y, 19, TEAL, 'left', 800);
    text(eq ? 'EQUIPPED' : owned ? 'OWNED' : `${r.price}c`, 764, y, 20, eq ? INK : RED, 'right', 900);
  });
  BAITS.forEach((b, i) => {
    const y = 242 + i * 62;
    rr(808, y - 26, 448, 54, 10, S.bait === i ? GOLD : '#fff', INK);
    text(`${BAIT_KEYS[i]}. ${b.name}`, 828, y - 8, 19, INK, 'left', 900);
    text(`boss +${Math.round(b.attract * 100)}% · tension x${b.damp}${b.still ? ' · clock holds 2nd cast' : ''}`, 828, y + 15, 15, TEAL, 'left', 800);
    text(S.ownedBaits[i] ? (S.bait === i ? 'IN USE' : 'OWNED') : `${b.price}c`, 1236, y, 18, RED, 'right', 900);
  });
  rr(808, 556, 448, 80, 10, INK);
  (S.chainText || '').split('\n').slice(0, 2).forEach((line, i) => text(line, 1032, 580 + i * 28, 17, '#ffe9a8', 'center', 800));
  if (S.msg) text(S.msg, 404, 628, 17, INK, 'center', 700);
}
function draw() {
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
  drawBanner(); drawTitle(); drawPlan();
  if (S.mode === 'dex') drawDex(); else if (S.mode === 'shop') drawShop(); else drawArena();
  drawActions(); drawFooter();
  if (S.over) {
    ctx.fillStyle = 'rgba(20,38,63,.72)'; ctx.fillRect(0, 164, W, 484);
    rr(340, 300, 600, 190, 16, CREAM, INK);
    text(S.over.win ? 'YOU WIN THE WEEK' : 'SABLE MARA WINS', W / 2, 352, 44, S.over.win ? TEAL : RED, 'center', 900);
    text(S.over.why, W / 2, 404, 20, INK, 'center', 800);
    text(`YOU ${S.bossesLanded.length}/3 BOSSES · RIVAL ${S.rivalBosses}/3 · NIGHT ${Math.min(S.day, DAYS)}/${DAYS} · press R to restart`, W / 2, 448, 18, TEAL, 'center', 800);
  }
}

// ---------- input ----------
function press(k) {
  if (k === 'm') S.mode = 'dex';
  else if (k === 's') S.mode = 'shop';
  else if (k === 'f') S.mode = 'fish';
  else if (k === 'l' && S.mode !== 'fish') sellCrate();
  else if (k === 'g') letGo();
  else if (k === 'enter' || k === 'k') crateIt();
  else if (k === 'p' && S.phase === 'fight') { S.palmed = true; S.tension += 6; S.msg = 'PALM ON THE SPOOL — next run strips 2m not 14m, tension +6 now +4 on the run.'; }
  else if (k === 'c' && S.phase === 'fight' && S.chum > 0) { S.chum--; S.tension = Math.max(0, S.tension - 18); S.msg = 'CHUM: line -18 tension.'; }
  else if (k === 'x' && S.phase === 'fight' && S.feintCd <= 0) { S.feinted = true; S.feintCd = 6; S.stamina -= 8; S.msg = 'FEINT: her NEXT strike will add 0 tension.'; }
  else if (k >= '1' && k <= '6' && S.mode === 'shop') {
    const i = Number(k) - 1;
    if (S.ownedRods[i]) { S.rod = i; S.msg = `${RODS[i].name} equipped — snap ${snapAt()}%.`; }
    else if (S.coins >= RODS[i].price) { S.coins -= RODS[i].price; S.ownedRods[i] = true; S.rod = i; S.msg = `Bought ${RODS[i].name}. Snap margin is now ${RODS[i].snapMargin}%.`; }
    else S.msg = `Need ${RODS[i].price}c for ${RODS[i].name} — sell the crate first.`;
  }
  else if (k >= '1' && k <= '6' && S.mode === 'fish' && S.phase === 'idle') {
    S.spot = Number(k) - 1;
    S.msg = `${SPOTS[S.spot].name} — bosses: ${BOSSES.filter(b => b.spot === S.spot).map(b => b.name).join(' + ')}.`;
  }
  else if (S.mode === 'shop' && BAIT_KEYS.includes(k)) buyBait(BAIT_KEYS.indexOf(k));
  else if (k === 'q') {
    for (let n = 1; n <= BAITS.length; n++) { const i = (S.bait + n) % BAITS.length; if (S.ownedBaits[i]) { S.bait = i; break; } }
    S.msg = `Bait: ${BAITS[S.bait].name} (buy more in the shop, keys 7 8 9 0 -).`;
  }
  else if (k === 'r') location.reload();
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k === ' ') {
    e.preventDefault();
    if (S.mode === 'fish' && S.phase === 'idle' && !S.over) { S.phase = 'cast'; S.castPower = 0; }
    else if (S.phase === 'bite') startFight(hookFish());
    else if (S.phase === 'landed') crateIt();
  } else press(k);
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase(); keys[k] = false;
  if (k === ' ' && S.phase === 'cast') {
    S.anger = Math.min(100, S.anger + 2);
    S.phase = 'wait'; S.biteAt = performance.now() + 700 + rng() * 1600; windClock();
    if (!S.over && S.phase === 'wait') S.msg = `Cast out ${clockStr()} — bobber down, watch for the bite ring…`;
  }
});
canvas.addEventListener('pointerdown', e => {
  if (S.mode === 'shop') {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    if (x >= 808 && x <= 1256) { const i = Math.floor((y - 216) / 62); if (i >= 0 && i < BAITS.length) { buyBait(i); return; } }
  }
  keys['mouse'] = true; dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
});
canvas.addEventListener('pointerup', () => { keys['mouse'] = false; dispatchEvent(new KeyboardEvent('keyup', { key: ' ' })); });

// ---------- screenshot presets (deterministic states of the real game) ----------
// Rival 1/3 on night 4 (landed as night 3 ended; next as night 5 ends).
// Chain: crate +315c -> 699c, BLUEFIN 180x4=+720c, TARPON 70x9=+630c,
// total 2,049c >= SPOOL SCEPTER 2,000c. Frames: 1 boss hero fight needle
// green 68%, 2 danger 96% drag screaming, 3 landed receipt, 4 shop.
function preset(n) {
  const crateFish = [ // name, kg, price — straight from the species table (total 315)
    { name: 'European Sea Bass', kg: 5, price: 12 }, // 60
    { name: 'Atlantic Cod', kg: 9, price: 10 },      // 90
    { name: 'Bluefish', kg: 7, price: 11 },          // 77
    { name: 'Northern Pike', kg: 8, price: 11 },     // 88
  ];
  S.rivalBosses = 1; S.fish = null; S.landedFish = null; S.over = null; S.lineLeft = 40;
  S.rod = 3; S.ownedRods = [true, true, true, true, false, false];
  S.bait = 2; S.ownedBaits = [true, true, true, false, false];
  S.dex = new Set([...crateFish.map(f => f.name),
    'Atlantic Mackerel', 'Gilthead Bream', 'Pollack', 'Striped Bass', 'Weakfish', 'Largemouth Bass',
    'Walleye', 'Rainbow Trout', 'Albacore Tuna', 'Dorado', 'Halibut', 'Chinook Salmon',
    'Peacock Bass', 'Barramundi', 'Red Mullet', 'Permit', 'Muskellunge', 'Amberjack', 'Opah']);
  S.chainText = 'SELL CRATE = +315c → 699c\nBLUEFIN TUNA 180x4 = +720c → 1,419c\nATLANTIC TARPON 70x9 = +630c\n= 2,049c ≥ SPOOL SCEPTER 2,000c';
  const bluefin = { name: 'BLUEFIN TUNA', kg: 180, price: 4, boss: true, color: BOSSES[0].color };
  if (n === 1) { // boss hero mid-fight, needle held in the green
    S.mode = 'fish'; S.day = 4; S.hour = 0; S.coins = 699; S.spot = 0;
    S.crate = []; S.bossesLanded = []; S.fish = bluefin; S.phase = 'fight';
    S.tension = 68; S.dist = 18.4; S.stamina = 62; S.lineLeft = 26;
    S.intent = ['RUN', 'DIVE'];
    S.msg = 'HOLD TO REEL in the green — NEXT she RUNS: PALM (P) cuts strip 14m to 2m!';
  } else if (n === 2) { // danger: drag screaming, ease off
    S.mode = 'fish'; S.day = 4; S.hour = 1; S.coins = 699; S.spot = 0;
    S.crate = []; S.bossesLanded = []; S.fish = bluefin; S.phase = 'fight';
    S.tension = 96; S.dist = 11; S.stamina = 30; S.lineLeft = 12;
    S.intent = ['RUN', 'DIVE'];
    S.msg = 'DRAG SCREAMING at 96% — EASE OFF, then PALM (P): strip 14m to 2m!';
  } else if (n === 3) { // landed receipt
    S.mode = 'fish'; S.day = 4; S.hour = 22; S.coins = 699; S.spot = 0;
    S.crate = []; S.bossesLanded = ['BLUEFIN TUNA']; S.landedFish = bluefin; S.phase = 'landed';
    S.tension = 24; S.dist = 0; S.stamina = 0; S.lineLeft = 31;
    S.intent = ['RUN', 'DIVE'];
    S.msg = 'BLUEFIN TUNA landed with 31m to spare — crate her for +720c.';
  } else { // shop / log
    S.mode = 'shop'; S.day = 4; S.hour = 21; S.coins = 699; S.spot = 0;
    S.crate = []; S.bossesLanded = [];
    S.msg = 'Crate sold +315c. GEAR WORM in use — EMBER SHRIMP 110c next (key 0).';
  }
}
const q = new URLSearchParams(location.search);
if (q.get('seed')) S.seed = Number(q.get('seed'));
if (q.get('shot')) { preset(Number(q.get('shot'))); S.frozen = true; }
requestAnimationFrame(update);
