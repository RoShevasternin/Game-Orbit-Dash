// ─────────────────────────────────────────────────────────────────────────────
// [CHRISTMAS] [800] trail-garland.mjs — хвіст GARLAND, ПОДАРУНОК СВЯТА всім гравцям (власник 08.12.2026: «тему й хвіст теж зимову різдвяну придумай,
// що б всім юзерам безкоштовно дати на оновленні, як і хелловінську тему й хвіст»). Гірлянда: темний скручений дріт, лампочки п'ятьох барв;
// на кожну долю вогники біжать (chase). Вигляд — 1:1 зі святкового GARLAND (792, власник бачив у КІТі; у грі був — TrailXmas, Redmi + XR ✓;
// прибраний 794 разом з видачею за рівні) — тут лише маляр; видача й зникнення — xmas-gift.mjs (сезонний подарунок, як WISP 2026).
// Межі — як у решти хвостів (trails.test: конверт, ≤ 4 заливання з ореолом, ≤ 30 малювань). Без імпорту з trails.mjs — помічники у фабрику.
// Після свята: файл видалити; id "garland" лишається в ORB.TRAILS (код орбіти лише дописується) і в сейвах — як WISP (REMOVAL.md, «Зимова тема»).
// ─────────────────────────────────────────────────────────────────────────────

/** Числа вигляду (ім'я XMAS і вкладене GARLAND — як у порті 793: TrailXmas / constants.XMAS). */
export const XMAS = Object.freeze({
  BEAT_T: 0.5, STILL_U: 0.22, MARGIN: 0.15, N: 28, FLASH_K: 5,
  GARLAND: Object.freeze({
    WIRE: "#3d8a52", GLOW: "#ffd27a", BULBS: Object.freeze(["#ff3b4d", "#ffd23f", "#3dff7a", "#3db8ff", "#ff5ad1"]), SOCKET: "#1d3a26",
    // дріт: дві скручені жили (амплітуда TWIST, крок TWIST_L юн. дуги)
    TWIST: 0.9, TWIST_L: 9, WIRE_W: 1.2, WIRE_A: 0.95, WIRE_MIX: 0.12,
    // лампочки: сітка STEP_BEATS / STEP_T (стоять у світі), ≤ BULB_N, по черзі з боків на OFF від дроту; радіус BULB_R; цоколь — прямокутник SOCK_L × SOCK_W
    STEP_BEATS: 1 / 16, STEP_T: 0.045, BULB_N: 10, OFF: 2.8, BULB_R: 2.2, BULB_MIX: 0.25, SOCK_L: 1.3, SOCK_W: 0.8, SOCK_A: 0.9,
    // біжучі вогні: на кожну долю темна лампочка зсувається (CHASE — кожна CHASE-та темна); світна — ореол HALO_R, α HALO_A (поза пеленою), гасне DIM між долями
    CHASE: 3, LIT_A: 0.95, DARK_A: 0.32, HALO_R: 4.2, HALO_A: 0.42, HALO_MIX: 0.1, HALO_N: 6, DIM: 0.15,
    GLOW_W: 5.2, GLOW_HEAD_K: 0.9, GLOW_A: 0.24, GLOW_FLASH: 0.5,
    // [805 · власник 10.12: «хвіст ніби відривається від м'яча»] голова: лампочки сітки стоять у світі з кроком STEP_T — на швидкому прев'ю
    //   (емблема меню, 240 °/с) найближча була за 11–20 ° позаду м'яча, і гірлянда «висіла» окремо. ВЕДУЧА лампочка — на дузі LEAD від голови
    //   (тримається за м'яч, не в світі), коли найближча лампочка сітки далі за LEAD × LEAD_GAP; дріт біля голови світліший (WIRE_HEAD, HEAD_L)
    LEAD: 7, LEAD_GAP: 1.7, WIRE_HEAD: "#5cc27a", HEAD_L: 16,
  }),
});

/** Рядок каталогу TRAILS: season — подарунок свята (не продається, без рівня, сферами не випадає; shop.mjs isGift). Назва ≤ 8 знаків. */
export const GARLAND_DEF = Object.freeze({ id: "garland", name: "GARLAND", season: "christmas", desc: "A string of Christmas lights · they chase the beat" });

const MODE_LEVEL = "level", EPS_T = 1e-9, TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Дробова частина хешу — рецепт h01 trails.mjs (стала «випадковість» від індексу сітки, без rng і годинника стіни). */
const hash01 = (x) => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v); };

/** Доля хвоста, с: рівень — доля треку, ∞ — BEAT_T. */
export const xmasBeatT = (F) => (F.mode === MODE_LEVEL ? F.unit : XMAS.BEAT_T);
/** Фаза долі кадру u ∈ [0, 1) (знімок — STILL_U). */
export const xmasBeatU = (F, still = false) => {
  if (still) return XMAS.STILL_U;
  const x = (F.tH - F.t0) / xmasBeatT(F) + EPS_T;
  return x - Math.floor(x);
};
/** Номер долі кадру (біжучі вогні GARLAND; знімок — 0). */
export const xmasBeatIdx = (F, still = false) => (still ? 0 : Math.floor((F.tH - F.t0) / xmasBeatT(F) + EPS_T));

/** Зразки шляху рівно по дузі (n), або null (кадр ще не має шляху). */
const samples = (F, n) => {
  const s = [];
  for (let i = 0; i < n; i++) s.push(F.atS((F.len * i) / (n - 1)));
  return s.some((p) => !p) ? null : s;
};
/**
 * Сітка часу від голови назад (новіші першими): крок step с, не довше span хвоста й не раніше початку обрізаного шляху; fn(g, age, u, q) —
 * мить g, вік, частка віку 0 (голова) … 1 (кінчик), зразок шляху в ту мить (стоїть у світі). fn → false — досить. Ліміт ітерацій — cap.
 */
const walk = (F, step, cap, fn) => {
  const span = Math.max(1e-6, F.span);
  if (!(step > 0)) return;
  for (let g = Math.floor((F.tH - F.t0) / step + EPS_T), n = 0; n < cap; g--, n++) {
    const t = F.t0 + g * step, age = F.tH - t;
    if (age < 0) continue;
    if (age > span + EPS_T || t < F.tLo[0] - EPS_T) break;
    const q = F.at(t);
    if (!q) continue;
    if (fn(g, age, clamp(age / span, 0, 1), q) === false) break;
  }
};
/** Коло-многокутник (парна кількість вершин, додатний обхід — pos). */
const ring = (cx, cy, r, n, rot = 0) => { const out = []; for (let k = 0; k < n; k++) { const a = rot + (k / n) * TAU; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; };

/** Маляр GARLAND (помічники trails.mjs). */
export const garlandMaker = ({ ribbon, chordGrad, chordU, empty, LOOK_E, pos }) => {
  const X = LOOK_E;
  /** Стопи градієнта хорди по зразках (неспадні): fn(p, i) → [mixK, α, hue, ball]. */
  const stopsOf = (F, smp, fn) => { const st = []; let last = 0; smp.forEach((p, i) => { last = Math.max(last, chordU(F, p.x, p.y)); st.push([last, ...fn(p, i)]); }); return st; };
  /** Стопи за точками (u хорди, α) однієї барви — для заливання з багатьох предметів (найсвіжіший на своєму місці хорди). */
  const pointStops = (F, list, mixK, hue) => {
    const st = list.map(([x, y, a]) => [chordU(F, x, y), mixK, a, hue, 0]).sort((p, q) => p[0] - q[0]);
    if (st.length === 1) st.push([Math.min(1, st[0][0] + 1e-6), mixK, st[0][2], hue, 0]);
    return st;
  };
  const lim = (F, p) => Math.max(0, F.env - p.dev - XMAS.MARGIN);
  const flashOf = (F, still) => (!F.reduced || still ? Math.exp(-XMAS.FLASH_K * xmasBeatU(F, still)) : 0);
  /** Ореол уздовж осі: півширина wOf(p) у межах конверта, у голові ×headK (під м'ячем); α aOf(p). */
  const halo = (F, S, smp, wOf, headK, hue, aOf) => {
    const poly = ribbon(S, smp, (p) => Math.max(0.05, Math.min(lim(F, p), wOf(p) * X.pk(1, headK, F, p))));
    return { paths: [pos(poly)], grad: chordGrad(F, S, stopsOf(F, smp, (p) => [0, Math.min(0.95, aOf(p)), hue, 0])) };
  };
  const P = (S, p, o) => [p.x * S.pm + p.nx * o * S.sm, p.y * S.pm + p.ny * o * S.sm];
  const solidGrad = (F, S, mixK, a, hue) => chordGrad(F, S, [[0, mixK, a, hue, 0], [1, mixK, a, hue, 0]]);

  // ═════════════════════════════════════════════════ GARLAND — гірлянда з біжучими вогниками (MIDNIGHT LIGHTS)
  const garland = (F, S) => {
    const C = XMAS.GARLAND, out = empty();
    if (!(F.len > 0)) return out;
    const smp = samples(F, XMAS.N + 4);
    if (!smp) return out;
    const still = !!S.still, live = !F.reduced, T = xmasBeatT(F), flash = flashOf(F, still);
    out.glow = halo(F, S, smp, () => C.GLOW_W, C.GLOW_HEAD_K, C.GLOW, (p) => C.GLOW_A * (1 + C.GLOW_FLASH * flash) * Math.max(0.3, Math.pow(p.f, 0.8)));
    // дріт — дві скручені жили; біля голови скрутка гасне (голова під м'ячем)
    for (const sgn of [1, -1]) {
      const pts = [], st = [];
      let last = 0;
      smp.forEach((p) => {
        const calm = smooth01((F.len - p.s) / 5), L = lim(F, p);
        const o = clamp(sgn * C.TWIST * calm * Math.sin(((F.len - p.s) / C.TWIST_L) * TAU), -(L - C.WIRE_W / 2), L - C.WIRE_W / 2);
        pts.push(P(S, p, o));
        last = Math.max(last, chordU(F, p.x, p.y));
        st.push([last, C.WIRE_MIX, C.WIRE_A * Math.pow(clamp(p.f, 0, 1), 0.7), F.len - p.s < C.HEAD_L ? C.WIRE_HEAD : C.WIRE, 0]);
      });
      out.strokes.push({ pts, w: C.WIRE_W * S.sm, grad: chordGrad(F, S, st) });
    }
    // лампочки — у світі, по черзі з боків; барва — за індексом сітки (стала); біжучі вогні — темна кожна CHASE-та, зсув на кожну долю
    const step = F.mode === MODE_LEVEL ? C.STEP_BEATS * T : C.STEP_T, k0 = live ? xmasBeatIdx(F, still) : 0;
    const bulbs = [];
    walk(F, step, 3 * C.BULB_N, (g, age, u, q) => {
      const side = ((g % 2) + 2) % 2 ? 1 : -1, L = lim(F, q);
      const r = Math.min(C.BULB_R * (1 - 0.3 * u), 2.4 * (F.scr || 1)), o = side * Math.min(C.OFF, Math.max(0, L - r));
      if (L < r + 0.4) return true;                                        // [805] пропуск «перші 2 % span» прибрано: ближче до м'яча — ведуча нижче
      const lit = !live ? true : ((((g + k0) % C.CHASE) + C.CHASE) % C.CHASE) !== 0;
      bulbs.push({ g, u, q, r, o, side, lit, L });
      return bulbs.length < C.BULB_N;
    });
    // [805] ведуча лампочка: найближча лампочка сітки далі за LEAD × LEAD_GAP дугою від голови (або її немає) — ще одна на дузі LEAD, «тримається»
    //   за м'яч; барва й біг вогнів — як у наступної за сіткою (g голови + 1); ставиться першою (найсвіжіша)
    {
      const near = bulbs.length ? F.len - bulbs[0].q.s : Infinity;
      if (F.len > C.LEAD * 1.2 && near > C.LEAD * C.LEAD_GAP) {
        const q = F.atS(F.len - C.LEAD);
        if (q) {
          const gL = Math.floor((F.tH - F.t0) / step + EPS_T) + 1, side = ((gL % 2) + 2) % 2 ? 1 : -1, L = lim(F, q);
          const r = Math.min(C.BULB_R, 2.4 * (F.scr || 1)), o = side * Math.min(C.OFF, Math.max(0, L - r));
          if (L >= r + 0.4) bulbs.unshift({ g: gL, u: 0, q, r, o, side, lit: !live ? true : ((((gL + k0) % C.CHASE) + C.CHASE) % C.CHASE) !== 0, L });
        }
      }
    }
    if (!bulbs.length) return out;
    // цоколі — одне заливання (темна зелень), між дротом і лампочкою
    const socks = [], sockA = [];
    for (const b of bulbs) {
      const tx = -b.q.ny, ty = b.q.nx, oc = b.o - b.side * (b.r + 0.35 * C.SOCK_L), c = P(S, b.q, oc);
      const hl = 0.5 * C.SOCK_L * S.sm, hw = 0.5 * C.SOCK_W * S.sm, nx = b.q.nx, ny = b.q.ny;
      socks.push(pos([[c[0] - tx * hw - nx * hl, c[1] - ty * hw - ny * hl], [c[0] + tx * hw - nx * hl, c[1] + ty * hw - ny * hl], [c[0] + tx * hw + nx * hl, c[1] + ty * hw + ny * hl], [c[0] - tx * hw + nx * hl, c[1] - ty * hw + ny * hl]]));
      sockA.push([b.q.x, b.q.y, C.SOCK_A * (1 - 0.5 * b.u)]);
    }
    out.fills.push({ paths: socks, grad: chordGrad(F, S, pointStops(F, sockA, 0.05, C.SOCKET)) });
    // ореоли світних (≤ HALO_N найсвіжіших) — під лампочками; між долями пригасають DIM
    const dim = live || still ? 1 - C.DIM * (1 - flash) : 0.9;
    let nh = 0;
    for (const b of bulbs) {
      if (!b.lit || nh >= C.HALO_N) continue;
      const hr = Math.min(C.HALO_R * (1 - 0.3 * b.u), b.L - Math.abs(b.o));
      if (hr <= b.r) continue;
      nh++;
      const c = P(S, b.q, b.o), hue = C.BULBS[((b.g % C.BULBS.length) + C.BULBS.length) % C.BULBS.length];
      out.dots.push({ x: c[0], y: c[1], r: hr * S.sm, mixK: C.HALO_MIX, alpha: Math.max(0.36, C.HALO_A * dim * (1 - 0.15 * b.u)), hue, ball: 0 });
    }
    for (const b of bulbs) {
      const c = P(S, b.q, b.o), hue = C.BULBS[((b.g % C.BULBS.length) + C.BULBS.length) % C.BULBS.length];
      out.dots.push({ x: c[0], y: c[1], r: b.r * S.sm, mixK: b.lit ? C.BULB_MIX : 0, alpha: (b.lit ? C.LIT_A * dim : C.DARK_A) * (1 - 0.3 * b.u), hue, ball: 0, spark: true });
    }
    return out;
  };

  return garland;
};
