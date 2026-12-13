// ─────────────────────────────────────────────────────────────────────────────
// trail-ping.mjs — [SONAR, 09.12.2026] PING — хвіст рівня SONAR (id sonar, 4★ INSANE; світ — екран гідролокатора підводного човна:
// зелена сітка, промінь розгортки, пінги; темний фонк 130 BPM, тап гравця = пінг сонара). Відкривається проходом (купівля 3 000 ◆).
// Той самий конверт, що решта хвостів (9 від осі, ≤ 4 заливання, ≤ 30 малювань, ≤ 14 частинок; голова — під м'ячем).
//
// [v2 «СКАНЕР», власник 10.12.2026: «хвіст має бути як з сканера, може якісь зелені лінії чи квадратна сітка, як в сканері, щоб це було
//   з темою рівня пов'язано»] ОБРАЗ — за м'ячем тягнеться СТРІЧКА СКАНЕРА: темно-зелена смуга, на ній КВАДРАТНА СІТКА яскравих зелених ліній —
//   дві по краях, одна по осі й поперечні риски на кожну 16-ту (стоять у світі: м'яч «прокреслює» сітку). На кожну долю від голови до хвоста
//   пробігає ПРОМІНЬ СКАНУВАННЯ — широка яскрава поперечна смуга; усе гасне до хвоста.
// БАРВА — своя, ФОСФОРНО-ЗЕЛЕНА (HUE, як екран рівня); біля голови — домішка барви м'яча (BALL_HEAD), щоб хвіст «починався» м'ячем.
// ШАРИ (4 заливання з ореолом): ореол (lighter) · темна смуга екрана · лінії сітки (inner) · промінь (inner).
// «Менше руху»: без променя й спалаху — сітка тліє рівно. still (картки SHOP, орбіта RANKS): промінь посередині сліду (STILL_SWEEP).
// ЛЕГКІСТЬ: 4 заливання (ореол — одне з них), ≤ TICKS_MAX рисок; без шейдерів; виділяються лише примітиви, які повертає build (контракт trails.mjs).
// Без імпорту з trails.mjs (циклу немає): помічники — у фабрику pingMaker(H), як DUNE / CHAINS.
// ─────────────────────────────────────────────────────────────────────────────

export const PING = Object.freeze({
  N: 32,
  // барви: лінії — фосфор HUE (біля голови — частка барви м'яча BALL_HEAD·f^2), смуга — темний екран SCREEN_HUE
  HUE: "#6FE08A", SCREEN_HUE: "#0A2614", BALL_HEAD: 0.3,
  // смуга екрана: півширина W_TAIL + (W_HEAD − W_TAIL)·f^W_EXP; α BAND_A·f^BAND_EXP
  W_HEAD: 4.2, W_TAIL: 0.35, W_EXP: 0.9, BAND_A: 0.9, BAND_EXP: 0.7,
  // лінії сітки: рейки (краї й вісь) півшириною RAIL_W/2; поперечні риски товщини TICK_W у миті сітки часу T / 2^k (стоять у світі):
  //   k — найбільше з 0 … TICK_K_MAX, за якого риски не густіші за TICK_GAP од. дуги при нинішній швидкості сліду (len / span) — клітинки
  //   майже квадратні; ≤ TICKS_MAX; хвостик f < TICK_MIN_F — без рисок; α LINE_A·f^LINE_EXP, світло LINE_MIX (+ FLASH_MIX на долю)
  RAIL_W: 0.36, TICK_W: 0.32, TICK_GAP: 3.4, TICK_K_MAX: 7, TICKS_MAX: 40, TICK_MIN_F: 0.08,
  LINE_A: 0.95, LINE_EXP: 0.75, LINE_MIX: 0.15, FLASH_MIX: 0.25,
  // промінь сканування: на кожну долю від голови до хвоста за SWEEP_K долі; поперечна смуга товщини BAR_W;
  //   сила — сильна доля 1, слабка WEAK_K, гасне (1 − u)^BAR_EXP; світло BAR_MIX
  SWEEP_K: 0.8, BAR_W: 0.9, BAR_EXP: 0.6, BAR_A: 0.95, BAR_MIX: 0.55,
  BEAT_T: 0.5, BAR: 4, DROP_LEVEL: 3, FLASH_K: 5, WEAK_K: 0.6,
  // ореол: слід ×GLOW_MUL (+ PAD; у голові ×GLOW_HEAD_K — під м'ячем), α GLOW_A·f^GLOW_EXP (на долю ×(1 + GLOW_FLASH))
  GLOW_MUL: 1.4, GLOW_HEAD_K: 1.0, GLOW_PAD: 0.8, GLOW_A: 0.26, GLOW_EXP: 0.6, GLOW_FLASH: 0.6,
  // знімок: промінь на STILL_SWEEP частці шляху від голови, спалах — STILL_FLASH_U долі тому
  STILL_SWEEP: 0.4, STILL_FLASH_U: 0.25, MARGIN: 0.15,
});
/** Рядок каталогу (поля — рівно ті, що вимагає trails.test: desc, id, level, name). */
export const PING_DEF = Object.freeze({ id: "ping", name: "PING", level: "sonar", desc: "A green scanner grid · a scan line sweeps it on every beat" });

const MODE_LEVEL = "level", EPS_T = 1e-9;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Доля хвоста, с: рівень — доля треку, ∞ — BEAT_T. */
export const pingBeatT = (F) => (F.mode === MODE_LEVEL ? F.unit : PING.BEAT_T);
/** Долей у такті: рівень — такт / доля годинника рівня, ∞ — BAR. */
export const pingBar = (F) => (F.mode === MODE_LEVEL && F.L && F.L.bar > 0 && F.unit > 0 ? Math.max(1, Math.round(F.L.bar / F.unit)) : PING.BAR);
/** Сильна доля g (мить t): перша такту або дроп (рівень такту ≥ DROP_LEVEL). */
export const pingStrong = (F, g, t) => (((g % pingBar(F)) + pingBar(F)) % pingBar(F) === 0) || F.level(t) >= PING.DROP_LEVEL;
/** Півширина смуги на частці f (0 хвіст … 1 голова), од. кадру. */
export const pingW = (f) => PING.W_TAIL + (PING.W_HEAD - PING.W_TAIL) * Math.pow(clamp(f, 0, 1), PING.W_EXP);
/** Частка барви м'яча в лініях на частці f. */
export const pingBall = (f) => PING.BALL_HEAD * clamp(f, 0, 1) * clamp(f, 0, 1);

/** Поперечна смуга через точку q шляху: півширина w (поперек), товщина th (уздовж) → чотирикутник кадру (центр ×pm, розміри ×sm — як ribbon). */
const crossQuad = (S, q, w, th) => {
  const cx = q.x * S.pm, cy = q.y * S.pm, k = S.sm, tx = -q.ny * 0.5 * th * k, ty = q.nx * 0.5 * th * k, nx = q.nx * w * k, ny = q.ny * w * k;
  return [[cx + nx - tx, cy + ny - ty], [cx + nx + tx, cy + ny + ty], [cx - nx + tx, cy - ny + ty], [cx - nx - tx, cy - ny - ty]];
};

/** Маляр PING «СКАНЕР» (помічники trails.mjs). */
export const pingMaker = ({ ribbon, chordGrad, chordU, empty, LOOK_E, pos }) => (F, S) => {
  const C = PING, X = LOOK_E, out = empty(), env = F.env;
  if (!(F.len > 0)) return out;
  const still = !!S.still, live = !F.reduced, T = pingBeatT(F);
  const smp = [];
  for (let i = 0; i < C.N; i++) smp.push(F.atS((F.len * i) / (C.N - 1)));
  for (let i = 0; i < C.N; i++) if (!smp[i]) return out;
  const wIn = (p) => Math.min(pingW(p.f), Math.max(0.05, env - p.dev - C.MARGIN));
  // ── доля: фаза u кадру, спалах (сильна — повний, слабка — WEAK_K); «менше руху» — без спалаху й променя
  const gH = Math.floor((F.tH - F.t0) / T + EPS_T), uB = still ? C.STILL_FLASH_U : (F.tH - F.t0) / T - gH + EPS_T;
  const kBeat = still ? 1 : live ? (pingStrong(F, gH, F.t0 + gH * T) ? 1 : C.WEAK_K) : 0;
  const flash = kBeat * Math.exp(-C.FLASH_K * uB);
  // ── ОРЕОЛ: слід (у голові — під м'ячем); α уздовж хорди, на долю яскравіший
  const halo = [pos(ribbon(S, smp, (p) => (pingW(p.f) + C.GLOW_PAD) * X.pk(C.GLOW_MUL, C.GLOW_HEAD_K, F, p)))];
  const gst = [], bst = [], lst = [];
  let last = 0;
  for (let i = 0; i < C.N; i++) {
    const p = smp[i], f = clamp(p.f, 0, 1), bl = pingBall(f);
    last = Math.max(last, chordU(F, p.x, p.y));
    gst.push([last, 0, Math.min(0.95, C.GLOW_A * Math.pow(f, C.GLOW_EXP) * (1 + C.GLOW_FLASH * flash)), C.HUE, bl]);
    bst.push([last, 0, Math.min(0.95, C.BAND_A * Math.pow(f, C.BAND_EXP)), C.SCREEN_HUE, 0]);
    lst.push([last, Math.min(0.75, C.LINE_MIX + C.FLASH_MIX * flash), Math.min(0.95, C.LINE_A * Math.pow(f, C.LINE_EXP)), C.HUE, bl]);
  }
  out.glow = { paths: halo, grad: chordGrad(F, S, gst) };
  // ── ТЕМНА СМУГА ЕКРАНА
  out.fills.push({ paths: [ribbon(S, smp, wIn)], grad: chordGrad(F, S, bst) });
  // ── ЛІНІЇ СІТКИ: рейки (краї й вісь) і поперечні риски на кожну GRID_BEATS долі (мить у світі — риска стоїть на місці)
  const rail = 0.5 * C.RAIL_W, lines = [
    ribbon(S, smp, () => rail, (p) => Math.max(0, wIn(p) - rail)),
    ribbon(S, smp, () => rail, (p) => -Math.max(0, wIn(p) - rail)),
    ribbon(S, smp, () => rail),
  ];
  // k — ділимо долю навпіл, доки риски не густіші за TICK_GAP (циклом, не log2: однаково в JS і Kotlin)
  const speed = F.len / Math.max(1e-6, F.span);
  let kT = 0, step = T;
  while (kT < C.TICK_K_MAX && (step / 2) * speed >= C.TICK_GAP) { step /= 2; kT++; }
  const tLo = F.tLo ? F.tLo[0] : -Infinity;
  let prevS = Infinity, nT = 0;
  for (let g = Math.floor((F.tH - F.t0) / step + EPS_T); nT < C.TICKS_MAX; g--) {
    const t = F.t0 + g * step;
    if (t < F.tH - F.span - EPS_T || t < tLo - EPS_T) break;
    if (t > F.tH + EPS_T) continue;
    const q = F.at(t);
    if (!q) continue;
    if (clamp(q.f, 0, 1) < C.TICK_MIN_F) break;
    if (prevS - q.s < 0.5 * C.TICK_GAP) continue;
    prevS = q.s;
    const w = wIn(q);
    if (w > 0.3) { lines.push(crossQuad(S, q, w, C.TICK_W)); nT++; }
  }
  out.fills.push({ paths: lines, grad: chordGrad(F, S, lst), inner: true });
  // ── ПРОМІНЬ СКАНУВАННЯ: від голови до хвоста за SWEEP_K долі (знімок — посередині сліду)
  let sweepS = NaN, barK = 0;
  if (still) { sweepS = F.len * (1 - C.STILL_SWEEP); barK = 1; }
  else if (live && uB < C.SWEEP_K) { sweepS = F.len * (1 - uB / C.SWEEP_K); barK = kBeat * Math.pow(1 - uB / C.SWEEP_K, C.BAR_EXP); }
  if (sweepS === sweepS && barK > 0.02) {
    const q = F.atS(sweepS);
    if (q && wIn(q) > 0.3) out.fills.push({ paths: [crossQuad(S, q, wIn(q), C.BAR_W)], solid: { mixK: C.BAR_MIX, alpha: Math.min(0.95, C.BAR_A * barK), hue: C.HUE, ball: 0 }, inner: true });
  }
  return out;
};
