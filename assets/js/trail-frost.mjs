// ─────────────────────────────────────────────────────────────────────────────
// trail-frost.mjs — [ICEBREAKER, 01.12.2026] FROSTBITE — легендарний хвіст рівня ICEBREAKER (id icebreaker, DEMON, зимовий бос: звір під кригою
// озера посеред орбіти; легендарний — сам, бо рівень DEMON: legendTrail JSX рахує його з полиці, не полем каталогу). Палітра — рівня
// (prototype/levels/icebreaker.json: глибокий синій, білий лід, бірюза сяйва); бриф рівня — Orbit Dash/docs/levels/ice-giant/BRIEF-R9.md.
// Назва — «обмороження» (і «укус» звіра: frost + bite).
//
// ОБРАЗ — м'яч заморожує свій слід: за ним тягнеться КРИЖАНИЙ ХРЕБЕТ — холодне біло-блакитне ЯДРО, з якого ростуть гострі ГРАНЕНІ КРИСТАЛИ
//   криги, відкинуті назад (швидкість) і в боки (не скло й не блискітки — щільний лід з темним кантом, як крига озера). Кристали ПРИМЕРЗАЮТЬ
//   ДО ШЛЯХУ: стоять у світі там, де пролетів м'яч, і РОСТУТЬ, поки м'яч від них відлітає (іній, що повільно наростає вздовж сліду). На кожну
//   долю крига ТРІСКАЄ — тріщина біжить ядром від місця удару назад, кристали там «хрускають» (поп), від них відколюються скалки; довкола —
//   холодна імла (ореол бірюзово-блакитний).
//   [v1 → v3, кадри 01.12] v1 — ланцюг шестикутників, прив'язаний до м'яча: читався «блискавкою-застібкою» і стосом плиток, не кригою; v2 — ядро +
//   кристали, прив'язані до м'яча: крига, але між долями нерухома, а голки інею ховались у кристалах; v3 — кристали прив'язані до світу й ростуть.
//
//   ЯДРО (по шляху): смуга півширини frostCoreW(f) (CORE_HEAD → CORE_TAIL), біла біля м'яча (CORE_MIX — «холодне ядро»), у канті DEEP.
//   КРИСТАЛИ (frostCrystals): основа — зразок шляху F.at(t) у мить сітки GRID_BEATS долі / GRID_T с (кадр у кадр на місці, як намистини BEADS),
//     кристал ПРЯМИЙ (лід не гнеться) — витягнута біпіраміда довжиною ℓ і півшириною ℓ·ASPECT, вісь — «назад» уздовж шляху в мить основи,
//     відхилена в бік side на кут φ = ANG[0] + (ANG[1] − ANG[0])·h^ANG_EXP (здебільшого полого, зрідка круто — не «перо»); ℓ = LEN_MAX·ріст(дуга від м'яча / GROW_D)·(LEN_TAIL … 1 за f)·hash ∈ LEN_VAR; бік — почергово за номером
//     сітки, з хешем FLIP (ряд не «ялинка»); частка TWIN основ — ДРУЗА: ще один кристал з тієї самої основи, коротший (TWIN_LEN) і крутіший
//     (+TWIN_ANG) — ряд не «колосок» і не папороть (FERN). Тони (3 заливання):
//       КАНТ DEEP — ядро й кристали, ширші на KANT (лід видно і на білих кільцях ICEBREAKER, і на темному небі);
//       ТІЛО BODY — увесь кристал (тіньова грань; до голови — біліше);
//       ГРАНЬ LIGHT — освітлена грань (зовнішня половина, від LIT_IN її ширини до краю) і ЯДРО поверх основ кристалів (вони ростуть із ядра).
//     Межа: кристал масштабується так, щоб вістря й плечі з кантом лежали ≤ env − MARGIN від осі (та сама міра, що trailMetrics) і не за кінцем сліду.
//   НА ДОЛЮ (рівень — доля треку, сітка частини, як решта; ∞ — BEAT_T; не частіше FLICKER_HZ_MAX) — усе прив'язане до МІСЦЯ УДАРУ (зразок шляху в мить tB):
//     ТРІЩИНА — ламана ядром від tB назад (злами ±JAG·півширини ядра на сітці кристалів, не густіше CRACK_STEP од.), біжить за RUN долі (ease-out)
//       на span, живе LIFE долі й гасне ТОНШАННЯМ (α ≥ A_MIN — не пелена); тріснута крига лишається позаду — у рівні слід завдовжки ½ долі, тож
//       тріщина сходить зі сліду раніше за LIFE; біла лінія на темній підкладці (CRACK_UNDER); ≤ FORK_N відгалужень —
//       «шпора» тієї самої ламаної вздовж кристала.
//     ПОП — кристали з основою в [tB − POP_T долі, tB] на мить довші ×(1 + POP·e^(−POP_K·u)); СПАЛАХ — грань, тіло й ядро біліші (FLASH·e^(−FLASH_K·u)),
//       ореол яскравіший.
//     СКАЛКИ — ≤ SH_N вузьких ромбів відколюються від вістер кристалів з основою до tB, летять назовні до SH_OUT і назад SH_BACK (рамка свого кристала),
//       крутяться (SH_SPIN), МАЛІЮТЬ до нуля за SH_LIFE долі (не гаснуть — не пелена); у конверті — відтягуються до вістря. У канті й у грані.
//   ОРЕОЛ — гладка смуга довкола ядра й кристалів ×GLOW_MUL (у голові ×GLOW_HEAD_K — під м'ячем), бірюзово-блакитна імла, адитивно; на долю +GLOW_FLASH.
//   ЗНІМОК still (картки SHOP, орбіта RANKS без годинника): удар — STILL_U долі тому (тріщина пробігла, скалки летять) — легендарний хвіст
//     впізнається й на нерухомому кадрі.
//   «Менше руху»: без тріщини, скалок, попу й спалаху (кристали — ті самі, вони стоять у світі).
//   МАЛИЙ ВИГЛЯД (λ = frostSmall(S): орба RANKS, рядок таблиці, мала картка): сітка кристалів рідша (×(1 + SM_GRID·λ)), кристали довші (×(1 + SM_LEN·λ)),
//     ядро ширше (×(1 + SM_CORE·λ)), кант товщий (×(1 + SM_KANT·λ)), конверт кристала ×(1 + SM_ENV·λ) — лише прев'ю (метрики — кадру без масштабу, λ = 0).
//     Кількість ШАРІВ і штрихів та сама (тест прев'ю).
//   ПРЕВ'Ю (S.sm / S.pm > 1): ріст кристала — дуга GROW_D·us (us = sm / pm, як MESMER); розміри — ×sm, позиції — ×pm.
// МЕЖІ (ворота трейлів, як решта стилів, trailEnvOf — БЕЗ винятку): усе намальоване ≤ env − dev від осі (конверт 9, на екрані ×min(1, z)), голова —
//   під м'ячем; заливань 4 (ореол, кант, тіло, грань); малювань — 2 штрихи тріщини (темна підкладка й біла лінія) ≤ 30; частинок 0;
//   α усіх заливань ≥ A_TAIL·… > пелени (0.35) — пелена 0. Барви — свої (OWN_HUE trails.test); голова — частка барви м'яча HEAD_BALL.
// [576] Порт — TrailFrost (game/actors/fx/trail): ті самі числа FROST (TrailStyleTest рефлексією), вектори — trail-vectors.mjs (cases + stills still).
// Без імпорту з trails.mjs (циклу немає): trails.mjs передає свої помічники у фабрику frostMaker(H), як MESMER, PRISM і BARB.
// ─────────────────────────────────────────────────────────────────────────────

export const FROST = Object.freeze({
  // барви: кант — чорнило криги, тіло — синій лід, грань — білий лід, ореол — бірюзова імла; тріщина — білий (LIGHT + CRACK_MIX)
  DEEP: "#06183a", BODY: "#2f8ad8", LIGHT: "#d9f2ff", GLOW: "#3fc8f0", HEAD_BALL: 0.35, HEAD_LEN: 0.12,
  // ядро (од. кадру вигляду; м'яч — r 10, конверт 9)
  CORE_HEAD: 1.8, CORE_TAIL: 0.55, CORE_EXP: 0.8,
  // кристали (прив'язані до СВІТУ: сітка часу GRID_BEATS долі / GRID_T с)
  GRID_BEATS: 1 / 44, GRID_T: 1 / 110, LEN_MAX: 15.5, CLUSTER_P: 0.82, LEN_TAIL: 0.45, LEN_VAR: Object.freeze([0.5, 1.2]), GROW_D: 13, ASPECT: 0.27, SHOULDER: 0.3,
  BASE_OFF: 0.35, LIT_IN: 0.3, ANG: Object.freeze([0.18, 0.8]), ANG_EXP: 1.4, ANG_MAX: 1.15, FLIP: 0.25, TWIN: 0.55, TWIN_LEN: 0.6, TWIN_ANG: 0.5, CROSS: 0.22, CROSS_LEN: 0.55, MARGIN: 0.12, CRYS_MAX: 64,
  KANT: 0.7,
  // тони й α уздовж (A_TAIL на хвості → 1 до A_FULL f): усе ≥ 0.5 — пелени немає
  A_TAIL: 0.62, A_FULL: 0.45, KANT_A: 0.92, BODY_A: 0.95, LIGHT_A: 0.95, BODY_MIX: 0.0, CORE_MIX: 0.55, CORE_LEN: 0.3, LIGHT_MIX: 0.1,
  // доля: тріщина (сітка CRACK_K кроку кристалів, не густіше CRACK_STEP од.), поп, спалах, скалки
  BEAT_T: 0.5, RUN: 0.32, LIFE: 0.7, A_MIN: 0.55, CRACK_A: 0.95, CRACK_MIX: 0.9, CRACK_W: 0.75, CRACK_UNDER: 1.9, CRACK_FADE: 0.8, CRACK_STEP: 2.6,
  JAG: 0.75, FORK_N: 4, FORK_P: 0.35, CRACK_EPS: 0.06,
  POP: 0.25, POP_K: 6, POP_T: 0.25, FLASH: 0.45, FLASH_K: 5, GLOW_FLASH: 0.8,
  SH_N: 5, SH_P: 0.6, SH_LIFE: 0.8, SH_OUT: 3, SH_BACK: 7, SH_LEN: 4.4, SH_W: 1.5, SH_SPIN: 2.4, SH_EPS: 0.08,
  // ореол
  GLOW_MUL: 1.2, GLOW_HEAD_K: 1.1, GLOW_A: 0.18, N: 40,
  // знімок і малий вигляд
  STILL_U: 0.24, STILL_G: 3, SM_LO: 0.45, SM_HI: 1.0, SM_GRID: 0.8, SM_KANT: 0.6, SM_LEN: 0.4, SM_CORE: 0.7, SM_ENV: 0.3,
});
/** Рядок каталогу (поля — рівно ті, що вимагає trails.test: desc, id, level, name). Легендарний — автоматично (рівень DEMON, dots 5). */
export const FROST_DEF = Object.freeze({ id: "frostbite", name: "FROSTBITE", level: "icebreaker", desc: "A chain of ice crystals · it cracks on every beat" });

const MODE_LEVEL = "level", EPS_T = 1e-9, FLICKER_HZ = 6;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const easeOut3 = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
/** Дробова частина хешу — той самий рецепт, що h01 trails.mjs (стала «випадковість» від індексу, без rng). */
const hash01 = (x) => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v); };
const lerp = (a, b, t) => a + (b - a) * t;

/** Частка малого вигляду прев'ю (0…1, smoothstep, як mesmerSmall): у грі (S.sm = S.pm) — 0. */
export const frostSmall = (S) => (S.sm / S.pm > 1 + 1e-9 ? smooth01((FROST.SM_HI - S.sm) / (FROST.SM_HI - FROST.SM_LO)) : 0);
/** Множник довжин уздовж у прев'ю: us = S.sm / S.pm (ширини там ×sm, позиції ×pm — кристали тих самих пропорцій). */
export const frostUs = (S) => (S.sm / S.pm > 1 + 1e-9 ? S.sm / S.pm : 1);
/** Доля хвоста, с: рівень — доля треку (сітка частини), ∞ — BEAT_T. */
export const frostBeatT = (F) => (F.mode === MODE_LEVEL ? F.unit : FROST.BEAT_T);
/**
 * Доля кадру: { g — номер удару, u — долі від нього }; знімок still — STILL_G / STILL_U. Удар — на кожну долю, але не частіше FLICKER_HZ
 * (на 200+ BPM доля коротша за 1/6 с — тоді на кожну другу).
 */
export const frostBeat = (F, still = false) => {
  if (still) return { g: FROST.STILL_G, u: FROST.STILL_U };
  const T = frostBeatT(F), k = Math.max(1, Math.ceil(1 / (FLICKER_HZ * T) - 1e-9)), x = (F.tH - F.t0) / (T * k), g = Math.floor(x + EPS_T);
  return { g, u: clamp01(x - g) * k };
};
/** Півширина ядра на частці f (0 хвіст … 1 голова). */
export const frostCoreW = (f) => FROST.CORE_TAIL + (FROST.CORE_HEAD - FROST.CORE_TAIL) * Math.pow(clamp01(f), FROST.CORE_EXP);

/** Крок сітки кристалів, с: рівень — GRID_BEATS долі, ∞ — GRID_T; малий вигляд — рідше (×(1 + SM_GRID·λ)). */
export const frostStep = (F, S) => (F.mode === MODE_LEVEL ? FROST.GRID_BEATS * F.unit : FROST.GRID_T) * (1 + FROST.SM_GRID * frostSmall(S));
/** Мить удару, с (знімок still — STILL_U долі тому): тріщина, поп і скалки прив'язані до місця, де м'яч був на ударі. */
export const frostBeatAt = (F, bt, still = false) => (still ? F.tH - FROST.STILL_U * frostBeatT(F) : F.tH - bt.u * frostBeatT(F));

/**
 * Кристали кадру, новіші першими: [{ g, t — мить сітки, q — зразок шляху в ту мить (позиція зі світу), side ±1, ang — відхил осі від «назад»,
 * len, w — півширина, twin }] (од. кадру вигляду). Кристал росте, поки м'яч від нього відлітає (дуга від голови до GROW_D, ease-out), до хвоста меншає (LEN_TAIL).
 * popAt(t) — множник довжини на ударі (кристали біля місця удару «хрускають»).
 */
export function frostCrystals(F, S, popAt = () => 1) {
  const C = FROST, step = frostStep(F, S), span = Math.max(1e-6, F.span), out = [];
  if (!(step > 0) || !F.ok) return out;
  for (let g = Math.floor((F.tH - F.t0) / step + EPS_T), n = 0; n < C.CRYS_MAX; g--, n++) {
    const t = F.t0 + g * step, age = F.tH - t;
    if (age > span + EPS_T || t < F.tLo[0] - EPS_T) break;
    const q = F.at(t);
    if (!q) continue;
    const h1 = hash01(g * 12.9898 + 4.1), h2 = hash01(g * 78.233 + 1.7), h3 = hash01(g * 37.719 + 9.3), h4 = hash01(g * 5.913 + 2.9), h5 = hash01(g * 91.7 + 3.3);
    if (h5 > C.CLUSTER_P) continue;                                              // проміжки між друзами — ряд не «перо»
    const side = (((g % 2) + 2) % 2 ? 1 : -1) * (h3 < C.FLIP ? -1 : 1);
    const grow = easeOut3(clamp01((F.len - q.s) / (C.GROW_D * frostUs(S))));   // росте, поки м'яч відлітає: кристал стоїть у світі, а більшає
    const len = C.LEN_MAX * (1 + C.SM_LEN * frostSmall(S)) * grow * (C.LEN_TAIL + (1 - C.LEN_TAIL) * smooth01(q.f / 0.6)) * lerp(C.LEN_VAR[0], C.LEN_VAR[1], h1) * popAt(t);
    const ang = lerp(C.ANG[0], C.ANG[1], Math.pow(h2, C.ANG_EXP));             // здебільшого полого, зрідка — круто вбік
    out.push({ g, t, q, side, ang, len, w: len * C.ASPECT, twin: 0 });
    // ДРУЗА з тієї самої основи: ще кристал крутіше в той самий бік (TWIN), іноді — і в протилежний (CROSS): віяло, не «колосок»
    if (h4 < C.TWIN) out.push({ g, t, q, side, ang: Math.min(C.ANG_MAX, ang + C.TWIN_ANG), len: len * C.TWIN_LEN, w: len * C.TWIN_LEN * C.ASPECT * 1.1, twin: 1 });
    if (h4 < C.CROSS) out.push({ g, t, q, side: -side, ang: lerp(C.ANG[0], C.ANG[1], h1 * 0.7), len: len * C.CROSS_LEN, w: len * C.CROSS_LEN * C.ASPECT, twin: 2 });
  }
  return out;
}

/** Маляр FROSTBITE (помічники trails.mjs — ті самі, що в MESMER). */
export const frostMaker = ({ ribbon, chordGrad, chordU, empty, LOOK_E, headBallOf, pos }) => (F, S) => {
  const C = FROST, X = LOOK_E, out = empty(), env = F.env;
  if (!(F.len > 0)) return out;
  const still = !!S.still, live = !F.reduced;
  const lam = frostSmall(S), kant = C.KANT * (1 + C.SM_KANT * lam), T = frostBeatT(F);
  const bt = frostBeat(F, still), uB = bt.u, tB = frostBeatAt(F, bt, still);
  const flash = live ? Math.exp(-C.FLASH_K * uB) : 0, popK = live ? Math.exp(-C.POP_K * uB) : 0;
  const popAt = (t) => 1 + C.POP * popK * (t <= tB + EPS_T && t >= tB - C.POP_T * T ? 1 : 0);
  const crys = frostCrystals(F, S, popAt);
  const ball = (f) => headBallOf(C, f);
  const lim = (p) => Math.max(0, env - p.dev - 1e-6);
  const P = (p, off) => { const o = Math.max(-lim(p), Math.min(lim(p), off)); return [p.x * S.pm + p.nx * o * S.sm, p.y * S.pm + p.ny * o * S.sm]; };
  // відстань до осі шляху (ламана F.pts — та сама міра, що trailMetrics), од. кадру
  const axis = (x, y) => {
    let best = Infinity;
    for (let i = 1; i < F.M; i++) {
      const a = F.pts[i - 1], b = F.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
      const u = l2 > 0 ? clamp01(((x - a[0]) * dx + (y - a[1]) * dy) / l2) : 0;
      best = Math.min(best, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u));
    }
    return best;
  };
  const kantP = [], bodyP = [], lightP = [];
  // ЯДРО: N зразків рівно по дузі; кант — ширший на KANT
  const smp = [];
  for (let i = 0; i < C.N; i++) smp.push(F.atS((F.len * i) / (C.N - 1)));
  const coreK = 1 + C.SM_CORE * lam, envK = 1 + C.SM_ENV * lam;                // малий вигляд: ядро ширше, кристалам — ширший конверт (лише прев'ю: λ = 0 у грі)
  const coreOf = (p) => Math.min(lim(p) * envK, frostCoreW(p.f) * coreK * (1 + 0.25 * flash * smooth01(p.f)));
  kantP.push(ribbon(S, smp, (p) => Math.min(lim(p), coreOf(p) + kant)));
  // КРИСТАЛИ: прямі біпіраміди від основи на осі (зразок шляху в мить сітки); рамка основи — «назад» t̂ і нормаль n̂
  const crystalOf = (c) => {
    const p = c.q, tx = -p.ny, ty = p.nx;                                       // до хвоста (як flareLoop trails.mjs)
    const ca = Math.cos(c.ang), sa = c.side * Math.sin(c.ang);
    const ux = ca * tx + sa * p.nx, uy = ca * ty + sa * p.ny;                   // вісь кристала (одинична)
    const vx = uy * c.side, vy = -ux * c.side;                                  // поперек осі, назовні (від осі шляху)
    const b0 = c.side * C.BASE_OFF * frostCoreW(p.f);
    const at0 = (u, v) => [p.x + p.nx * b0 + ux * u + vx * v, p.y + p.ny * b0 + uy * u + vy * v];   // кадр без масштабу
    // межа: вістря й плечі (з кантом) — у конверті від осі (та сама міра, що метрики); вістря — не за кінцем сліду
    let k = 1, fits = false;
    const room = env * envK - C.MARGIN;
    for (let it = 0; it < 6 && !fits; it++) {
      const L = c.len * k, W = c.w * k, sk = C.SHOULDER * L;
      const li = C.LIT_IN, far = Math.max(...[[-kant, 0], [L + 1.4 * kant, 0], [sk, W + kant], [sk, -W - kant], [0, 0], [L, 0], [sk, W], [sk, -W], [li * sk, li * W],
        [lerp(sk, L, li), li * W * (1 - li)]].map(([u, v]) => axis(...at0(u, v))));   // усі вершини канту, тіла й грані
      if (far <= room) fits = true;
      else k *= it < 2 ? Math.max(0, (room - Math.abs(b0)) / Math.max(1e-6, far - Math.abs(b0))) : 0.8;   // коліно стрибка нелінійне — далі кроком
    }
    if (!fits) return null;
    if (c.len * ca * k > p.s - 0.4) k = Math.max(0, (p.s - 0.4) / Math.max(1e-6, c.len * ca));
    if (!(k * c.len > 0.6)) return null;
    const L = c.len * k, W = c.w * k, sk = C.SHOULDER * L;
    const pt = (u, v) => [p.x * S.pm + (p.nx * b0 + ux * u + vx * v) * S.sm, p.y * S.pm + (p.ny * b0 + uy * u + vy * v) * S.sm];
    return {
      full: (e) => [pt(-e, 0), pt(sk, W + e), pt(L + 1.4 * e, 0), pt(sk, -W - e)],
      lit: () => [pt(C.LIT_IN * sk, C.LIT_IN * W), pt(sk, W), pt(L, 0), pt(lerp(sk, L, C.LIT_IN), C.LIT_IN * W * (1 - C.LIT_IN))],
      at: (u) => pt(u, 0), at0, ux, uy, vx, vy, L, W, tipLat: b0 + sa * L, d: F.len - p.s,
    };
  };
  const built = [];
  for (const c of crys) { const g = crystalOf(c); if (g) built.push([c, g]); }
  // спершу старші (далі від м'яча), новіші — поверх
  for (let i = built.length - 1; i >= 0; i--) { const [, g] = built[i]; kantP.push(g.full(kant)); bodyP.push(g.full(0)); lightP.push(g.lit()); }
  // ядро — поверх основ кристалів (кристали ростуть із ядра)
  lightP.push(ribbon(S, smp, coreOf));
  // СКАЛКИ на долю: від вістер кристалів біля місця удару, назовні й назад (рамка свого кристала — у світі), крутяться й маліють
  if (live) {
    const qS = uB / C.SH_LIFE;
    if (qS < 1) {
      let n = 0;
      for (const [c, g] of built) {
        if (n >= C.SH_N) break;
        if (c.twin > 0 || c.t > tB + EPS_T || hash01(c.g * 7.7 + bt.g * 1.3) > C.SH_P) continue;
        n++;
        const hA = hash01(bt.g * 12.9898 + c.g * 78.233), hB = hash01(bt.g * 4.1 + c.g * 9.7);
        const e = easeOut3(qS), size = Math.pow(1 - qS, 1.3) * (0.75 + 0.5 * hA);
        if (size < C.SH_EPS) continue;
        const hl = 0.5 * C.SH_LEN * size, hw = 0.5 * C.SH_W * size, th = (hA - 0.5) * 1.2 + c.side * C.SH_SPIN * e;
        // центр: вістря кристала + назовні SH_OUT і назад SH_BACK (у рамці кристала); у конверті — відтягуємо до вістря
        let out0 = C.SH_OUT * (0.6 + 0.4 * hA) * e, back0 = C.SH_BACK * (0.7 + 0.6 * hB) * e, ctr = null;
        for (let it = 0; it < 4; it++) {
          const tp = g.at0(g.L, 0), x = tp[0] + (g.vx * out0 + g.ux * back0), y = tp[1] + (g.vy * out0 + g.uy * back0);
          if (axis(x, y) + hl + kant <= env - C.MARGIN) { ctr = [x, y]; break; }
          out0 *= 0.5; back0 *= 0.6;
        }
        if (!ctr) continue;
        const ax = Math.cos(th) * g.vx + Math.sin(th) * g.ux, ay = Math.cos(th) * g.vy + Math.sin(th) * g.uy;   // довга вісь скалки
        const bx = -ay, by = ax;
        const kite = (k2) => {
          const L2 = hl + k2, W2 = hw + k2;
          // розмір скалки — ширина (×sm у прев'ю), центр — позиція (×pm)
          const Z = (a, b) => [ctr[0] * S.pm + (ax * a + bx * b) * S.sm, ctr[1] * S.pm + (ay * a + by * b) * S.sm];
          return [Z(L2, 0), Z(0, W2), Z(-L2, 0), Z(0, -W2)];
        };
        kantP.push(kite(kant));
        lightP.push(kite(0));
      }
    }
  }
  // стопи шарів уздовж хорди
  const aOf = (f) => C.A_TAIL + (1 - C.A_TAIL) * smooth01(f / C.A_FULL);
  const stops = (fn) => { const st = []; let last = 0; for (const p of smp) { last = Math.max(last, chordU(F, p.x, p.y)); st.push([last, ...fn(p)]); } return st; };
  const hot = (p) => smooth01(1 - (F.len - p.s) / (C.CORE_LEN * Math.max(F.len, 40)));
  // ореол — гладка смуга довкола ядра й кристалів (без зубців), холодна імла; на долю — спалах
  const reach = (d) => {
    let w = 0;
    for (const [, g] of built) { const m = g.d + 0.45 * g.L, x = Math.abs(d - m), r = 0.7 * g.L + 1; if (x < r) w = Math.max(w, Math.abs(g.tipLat) * 0.8 * smooth01(1 - x / r)); }
    return w;
  };
  const halo = ribbon(S, smp, (p) => Math.min(env * 1.05, (Math.max(frostCoreW(p.f), reach(F.len - p.s)) + kant) * X.pk(C.GLOW_MUL, C.GLOW_HEAD_K, F, p)) + 0.3);
  out.glow = { paths: [pos(halo)], grad: chordGrad(F, S, stops((p) => [0, Math.min(0.95, C.GLOW_A * (1 + C.GLOW_FLASH * flash)) * Math.max(0.35, X.a(p.f)), C.GLOW, ball(p.f)])) };
  out.fills.push({ paths: kantP, grad: chordGrad(F, S, stops((p) => [0, C.KANT_A * aOf(p.f), C.DEEP, 0])) });
  if (!bodyP.length) bodyP.push(ribbon(S, smp, (p) => 0.6 * coreOf(p)));          // короткий слід без кристалів — ті самі шари
  out.fills.push({ paths: bodyP, grad: chordGrad(F, S, stops((p) => [Math.min(1, C.BODY_MIX + 0.6 * C.CORE_MIX * hot(p) + 0.5 * C.FLASH * flash), C.BODY_A * aOf(p.f), C.BODY, ball(p.f)])) });
  out.fills.push({ paths: lightP, grad: chordGrad(F, S, stops((p) => [Math.min(1, C.LIGHT_MIX + C.CORE_MIX * hot(p) + C.FLASH * flash), C.LIGHT_A * aOf(p.f), C.LIGHT, ball(p.f)])) });
  // ТРІЩИНА на долю: ламана ядром від місця удару назад (у світі), біжить RUN долі, гасне тоншанням; темна підкладка + біла лінія;
  //   відгалуження — «шпора» вздовж кристала (≤ FORK_N)
  if (live) {
    const q = uB / C.LIFE, thin = Math.pow(1 - q, C.CRACK_FADE);
    if (q < 1 && thin > C.CRACK_EPS) {
      const tFront = tB - F.span * easeOut3(clamp01(uB / C.RUN)), line = [];
      let forks = 0, lastS = Infinity;
      const p0 = F.at(Math.min(tB, F.tH));
      if (p0) { line.push(P(p0, 0)); lastS = p0.s; }
      // злами — на сітці часу тріщини (свій крок: не густіше CRACK_STEP од. дуги)
      const step = frostStep(F, S);
      for (let g = Math.floor((Math.min(tB, F.tH) - F.t0) / step + EPS_T), n = 0; n < 4 * C.CRYS_MAX; g--, n++) {
        const t = F.t0 + g * step;
        if (t < tFront - EPS_T || t < F.tLo[0] - EPS_T) break;
        const p = F.at(t);
        if (!p) continue;
        if (lastS - p.s < C.CRACK_STEP) continue;
        lastS = p.s;
        const here = P(p, (2 * hash01(bt.g * 12.9898 + g * 7.31) - 1) * C.JAG * frostCoreW(p.f));
        line.push(here);
        if (forks < C.FORK_N && hash01(bt.g * 3.3 + g * 1.9) < C.FORK_P) {
          const hit = built.find(([c]) => c.g === g && c.twin === 0);
          if (hit) { const g2 = hit[1], grow = clamp01((p.s - (F.at(tFront) || p).s) / 8); if (grow * g2.L > 1) { line.push(g2.at(0.55 * g2.L * grow), here); forks++; } }
        }
      }
      const pf = F.at(Math.max(tFront, F.tLo[0]));
      if (pf && lastS - pf.s > 0.3) line.push(P(pf, 0));
      if (line.length >= 2) {
        const aC = Math.max(C.A_MIN, C.CRACK_A * (1 - 0.3 * q));
        const flat = (mix, a, hue) => chordGrad(F, S, [[0, mix, a, hue, 0], [1, mix, a, hue, 0]]);
        out.strokes.push({ pts: line, w: C.CRACK_W * C.CRACK_UNDER * thin * S.sm, grad: flat(0, aC, C.DEEP) });
        out.strokes.push({ pts: line, w: C.CRACK_W * thin * S.sm, grad: flat(C.CRACK_MIX, aC, C.LIGHT) });
      }
    }
  }
  return out;
};
