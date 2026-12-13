// ─────────────────────────────────────────────────────────────────────────────
// trail-swallow.mjs — [ЩЕДРИК, 03.12.2026] SWALLOW («ЛАСТІВКА») — ОСОБЛИВИЙ хвіст святкового рівня ЩЕДРИК (id shchedryk, колекція CHRISTMAS 2026,
// HARD). Виняток власника (02.12, коло 4: «особливий хвіст рівня ЩЕДРИК — в окремій формочці в магазині»; Orbit Dash/docs/levels/winter-2026/LEVEL.md)
// із правила «святкові рівні без хвоста». Не легендарний (рівень HARD). Еталон вигляду — КІТ Orbit Dash/docs/levels/winter-2026/kit/trail-swallow.js
// (drawSwallowTrail), тут — тими самими межами, що решта хвостів (конверт 9 від осі, ≤ 4 заливання, ≤ 30 малювань, ≤ 14 частинок).
//
// ОБРАЗ — за м'ячем-ластівкою в'ється СТРІЧКА-ПРАПОРЕЦЬ: синє над жовтим (на екрані синя смуга завжди зверху — де шлях іде прямовисно, стрічка
//   ПЕРЕКРУЧУЄТЬСЯ ребром, як справжня стрічка), по шву — ЗОЛОТА НИТКА; хвилею від м'яча назад (до голови хвиля гасне — голова під м'ячем);
//   зі стрічки злітають ПІР'ЇНКИ кремово-сніжні (зрідка — СНІЖИНКА), блимають ЗОЛОТІ ІСКОРКИ (рідко — біля шипів не шумить). На кожну долю
//   (рівень — доля треку, ∞ — BEAT_T) нитка спалахує, а з шва злітає пара пір'їнок (по одній на бік).
//   Пір'їнки, сніжинки й іскорки прив'язані до СВІТУ (мить сітки часу → зразок шляху F.at(t)): стоять там, де пролетів м'яч, і тануть, поки
//   хвіст їх не мине (живуть не довше за span хвоста).
//
// ШАРИ (≤ 4 заливання): ореол (lighter, блакитна імла) · СИНЯ смуга · ЖОВТА смуга · ПІР'Я (кремове, кожна пір'їнка — один підшлях додатного обходу);
//   штрихи: золота нитка (1) + сніжинки (≤ SNOW_N, кожна — одна ламана через центр) + хрестики-відблиски найяскравіших іскор (≤ GLINT_N);
//   крапки: іскорки (spark, ≤ SPARK_N, r ≤ 2.4 од. екрана).
// МЕЖІ: усе намальоване ≤ env − dev від осі (хвиля + смуга обрізаються, пір'я й іскри відтягуються до осі); голова — під м'ячем (хвиля 0, ореол
//   ×GLOW_HEAD_K); пелена — тонкий кінчик хвоста й пір'я, що тануть (тест — ≤ 800).
// «Менше руху»: хвиля стоїть, без спалаху на долю, пір'я не крутиться, іскорки не блимають. still (картки SHOP, орбіта RANKS): кадр-знімок —
//   фаза хвилі STILL_PH, удар — STILL_U долі тому.
// Порт — з рівнем (PORT_PENDING trail-vectors.mjs): TrailSwallow (game/actors/fx/trail) ті самі числа SWALLOW.
// Без імпорту з trails.mjs (циклу немає): trails.mjs передає помічники у фабрику swallowMaker(H), як FROST / MESMER / PRISM.
// ─────────────────────────────────────────────────────────────────────────────

export const SWALLOW = Object.freeze({
  // барви: стрічка вночі (КІТ ribBlue / ribYellow — трохи світліші за прапор, щоб читались на індиго), нитка й іскри — золото, пір'я — крем зі снігом
  BLUE: "#2f86ff", YELLOW: "#ffd84a", GOLD: "#ffd76a", FEATHER: "#fff4df", SNOW: "#eef5ff", GLOW: "#8fbaff", SPARK: "#ffe7a0",
  N: 36,
  // стрічка: повна ширина W(f) = W_TAIL + (W_HEAD − W_TAIL)·f^W_EXP (обидві смуги разом); хвиля центру — WAVE·(1 − f)^WAVE_EXP, довжина хвилі WAVE_L од.,
  //   біжить WAVE_HZ; перекрут — c = clamp(−n_y·TWIST_K, −1, 1) (n_y — нормаль на екрані: синє зверху), |c| ≥ 0 (ребром — нитка)
  //   [820 · власник 09.12.2026: «тут має літати з хвостиком ластівки на прев'ю»] TWIST_K 2.4 → 8: при 2.4 стрічка вужчала вже за 25° від прямовиси
  //   (на картці рівня м'яч на 3-й і 9-й годині летів з ниткою замість ластівки); тепер ребром — лише ±7° біля прямовиси: швидкий перекрут-згин
  W_HEAD: 10.4, W_TAIL: 0.8, W_EXP: 0.75, WAVE: 2.6, WAVE_EXP: 0.9, WAVE_L: 64, WAVE_HZ: 1.4, TWIST_K: 8, HEAD_CALM: 14,
  A_HEAD: 0.95, A_EXP: 0.7, BALL: 0,
  // золота нитка по шву
  THREAD_W: 1.3, THREAD_A: 0.9, THREAD_MIX: 0.35, THREAD_FLASH: 0.5,
  // доля: спалах нитки й ореолу
  BEAT_T: 0.5, FLASH_K: 5, GLOW_FLASH: 0.7,
  // пір'я: сітка FEATHER_BEATS долі / FEATHER_T с, пропуск SKIP; пара на долю; розмір FEATHER_L (пів довжини) × FEATHER_W; відлітає FEATHER_OUT
  FEATHER_BEATS: 1 / 8, FEATHER_T: 0.07, SKIP: 0.45, FEATHER_L: 3.1, FEATHER_W: 1.15, FEATHER_OUT: 3.5, FEATHER_SPIN: 2.2, FEATHER_N: 7, FEATHER_A: 0.92,
  SNOW_P: 0.3, SNOW_N: 2, SNOW_R: 2.2, SNOW_W: 0.45, SNOW_A: 0.9,
  // іскорки: сітка SPARK_BEATS / SPARK_T, розкид SPARK_OFF від осі, радіус SPARK_R, мерехтіння TWINKLE_HZ (≤ 6); відблиск — найяскравіші
  SPARK_BEATS: 1 / 16, SPARK_T: 0.04, SPARK_N: 9, SPARK_OFF: 7, SPARK_R: [1.0, 2.2], SPARK_SKIP: 0.35, SPARK_A: 0.92, SPARK_MIX: 0.35, TWINKLE_HZ: 4.5, GLINT_N: 2, GLINT_TW: 0.75, GLINT_L: 3.2, GLINT_W: 0.4,
  // ореол
  GLOW_MUL: 1.35, GLOW_HEAD_K: 0.9, GLOW_A: 0.24, GLOW_PAD: 1.2,
  // знімок
  STILL_PH: 0.35, STILL_U: 0.2, MARGIN: 0.15,
});
/** Рядок каталогу (поля — рівно ті, що вимагає trails.test: desc, id, level, name). Особливий — SPECIAL_TRAILS (trails.mjs), секція SHOP своя. */
export const SWALLOW_DEF = Object.freeze({ id: "swallow", name: "ЛАСТІВКА", level: "shchedryk", desc: "A blue-and-yellow ribbon · feathers fly off on every beat" });

const MODE_LEVEL = "level", EPS_T = 1e-9;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Дробова частина хешу — рецепт h01 trails.mjs (стала «випадковість» від індексу сітки, без rng і годинника стіни). */
const hash01 = (x) => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v); };

/** Доля хвоста, с: рівень — доля треку, ∞ — BEAT_T. */
export const swallowBeatT = (F) => (F.mode === MODE_LEVEL ? F.unit : SWALLOW.BEAT_T);
/** Фаза долі кадру u ∈ [0, 1) (знімок — STILL_U). */
export const swallowBeatU = (F, still = false) => {
  if (still) return SWALLOW.STILL_U;
  const x = (F.tH - F.t0) / swallowBeatT(F) + EPS_T;
  return x - Math.floor(x);
};
/** Повна ширина стрічки (обидві смуги) на частці f (0 хвіст … 1 голова), од. кадру. */
export const swallowW = (f) => SWALLOW.W_TAIL + (SWALLOW.W_HEAD - SWALLOW.W_TAIL) * Math.pow(clamp(f, 0, 1), SWALLOW.W_EXP);
/** Перекрут: частка ширини синьої смуги на боці +n (−1 … 1): синє — на екрані зверху (y канви вниз). */
export const swallowTwist = (p) => clamp(-p.ny * SWALLOW.TWIST_K, -1, 1);

/** Маляр SWALLOW (помічники trails.mjs). */
export const swallowMaker = ({ ribbon, chordGrad, chordU, empty, LOOK_E, pos }) => (F, S) => {
  const C = SWALLOW, X = LOOK_E, out = empty(), env = F.env;
  if (!(F.len > 0)) return out;
  const still = !!S.still, live = !F.reduced, T = swallowBeatT(F);
  const smp = [];
  for (let i = 0; i < C.N; i++) smp.push(F.atS((F.len * i) / (C.N - 1)));
  if (smp.some((p) => !p)) return out;
  const lim = (p) => Math.max(0, env - p.dev - C.MARGIN);
  const uB = swallowBeatU(F, still), flash = live || still ? Math.exp(-C.FLASH_K * uB) : 0;
  // хвиля центру: від м'яча назад; біля голови гасне (HEAD_CALM од. дуги) — голова під м'ячем
  const ph = still ? C.STILL_PH * 2 * Math.PI : live ? (F.tH - F.t0) * C.WAVE_HZ * 2 * Math.PI : 0;
  const waveOf = (p) => {
    const d = F.len - p.s, calm = smooth01(d / C.HEAD_CALM);
    return C.WAVE * Math.pow(1 - clamp(p.f, 0, 1), C.WAVE_EXP) * calm * Math.sin((d / C.WAVE_L) * 2 * Math.PI - ph);
  };
  // на зразок: [хвиля, ширина синьої смуги зі знаком (бік +n), жовтої — протилежний бік] — кожна ½ W, разом із хвилею в конверті
  const G = smp.map((p) => {
    const L = lim(p), wv = clamp(waveOf(p), -0.5 * L, 0.5 * L), Wh = Math.min(0.5 * swallowW(p.f), L - Math.abs(wv)), c = swallowTwist(p);
    return [wv, c * Wh, -c * Wh];
  });
  const off = (i, k) => G[i][0] + 0.5 * G[i][k];
  const half = (i, k) => 0.5 * G[i][k];
  const aOf = (f) => C.A_HEAD * Math.pow(clamp(f, 0, 1), C.A_EXP);
  const stopsOf = (fn) => { const st = []; let last = 0; for (const p of smp) { last = Math.max(last, chordU(F, p.x, p.y)); st.push([last, ...fn(p)]); } return st; };
  const P = (p, o) => [p.x * S.pm + p.nx * o * S.sm, p.y * S.pm + p.ny * o * S.sm];
  // ореол — уздовж хвилі, ширина стрічки + PAD (у голові ×GLOW_HEAD_K — під м'ячем); на долю яскравіший
  const halo = ribbon(S, smp, (p, i) => Math.max(0.05, Math.min(lim(p) - Math.abs(G[i][0]), (Math.max(Math.abs(G[i][1]), 0.2 * swallowW(p.f)) + C.GLOW_PAD) * X.pk(C.GLOW_MUL, C.GLOW_HEAD_K, F, p))), (p, i) => G[i][0]);
  out.glow = { paths: [pos(halo)], grad: chordGrad(F, S, stopsOf((p) => [0, Math.min(0.95, C.GLOW_A * (1 + C.GLOW_FLASH * flash)) * Math.max(0.3, aOf(p.f)), C.GLOW, 0])) };
  // смуги: синя — від хвилі на бік знака c, жовта — на протилежний
  out.fills.push({ paths: [ribbon(S, smp, (p, i) => half(i, 1), (p, i) => off(i, 1))], grad: chordGrad(F, S, stopsOf((p) => [0, aOf(p.f), C.BLUE, C.BALL])) });
  out.fills.push({ paths: [ribbon(S, smp, (p, i) => half(i, 2), (p, i) => off(i, 2))], grad: chordGrad(F, S, stopsOf((p) => [0, aOf(p.f), C.YELLOW, C.BALL])) });
  // золота нитка по шву (хвиля); на долю — спалах до білого
  const thread = smp.map((p, i) => P(p, G[i][0]));
  out.strokes.push({ pts: thread, w: C.THREAD_W * S.sm,
    grad: chordGrad(F, S, stopsOf((p) => [Math.min(1, C.THREAD_MIX + C.THREAD_FLASH * flash), C.THREAD_A * aOf(p.f), C.GOLD, 0])) });
  // ── ПІР'Я і СНІЖИНКИ: сітка часу (мить — зразок шляху F.at(t), стоять у світі); на долю — пара (по одній на бік), між долями — зрідка
  const feathers = [], span = Math.max(1e-6, F.span), stepF = F.mode === MODE_LEVEL ? C.FEATHER_BEATS * T : C.FEATHER_T;
  const perBeat = Math.max(1, Math.round((F.mode === MODE_LEVEL ? T : C.BEAT_T) / stepF));
  let snowN = 0;
  for (let g = Math.floor((F.tH - F.t0) / stepF + EPS_T), n = 0; n < 4 * C.FEATHER_N && feathers.length < C.FEATHER_N; g--, n++) {
    const t = F.t0 + g * stepF, age = F.tH - t;
    if (age < 0) continue;
    if (age > span + EPS_T || t < F.tLo[0] - EPS_T) break;
    const onBeat = ((g % perBeat) + perBeat) % perBeat === 0;
    if (!onBeat && hash01(g * 1.37 + 0.3) < C.SKIP) continue;
    const q = F.at(t);
    if (!q) continue;
    const u = clamp(age / span, 0, 1);
    for (const side of onBeat ? [1, -1] : [hash01(g * 4.1) < 0.5 ? -1 : 1]) {
      if (feathers.length >= C.FEATHER_N) break;
      const h = hash01(g * 12.9898 + side * 7.7), snow = !onBeat && snowN < C.SNOW_N && hash01(g * 3.7 + 1.1) < C.SNOW_P;
      const size = (snow ? C.SNOW_R : C.FEATHER_L) * (0.8 + 0.35 * h) * (1 - 0.4 * u), Lq = lim(q);
      if (Lq < size + 0.5) continue;
      // бік від осі: від краю смуги назовні (FEATHER_OUT·u), не далі конверта мінус розмір; кружляє (SPIN) — у «менше руху» стоїть
      const edge = 0.5 * swallowW(q.f), o = side * Math.min(Lq - size, edge * (0.6 + 0.3 * h) + C.FEATHER_OUT * u * (0.6 + 0.4 * h));
      const rot = (h - 0.5) * 2.4 + (live ? side * C.FEATHER_SPIN * u : 0);
      const a = Math.pow(1 - u, 0.6) * Math.min(1, age / (0.06 * span + 1e-6));
      if (a < 0.04) continue;
      if (snow) snowN++;
      feathers.push({ q, o, size, rot, a, snow });
    }
  }
  const featherP = [];
  for (const fe of feathers) {
    const { q, o, size, rot } = fe, tx = -q.ny, ty = q.nx;                     // уздовж шляху і нормаль
    const ca = Math.cos(rot), sa = Math.sin(rot), ux = ca * tx + sa * q.nx, uy = ca * ty + sa * q.ny, vx = -uy, vy = ux;
    const cx = q.x + q.nx * o, cy = q.y + q.ny * o;
    const Z = (a, b) => [cx * S.pm + (ux * a + vx * b) * S.sm, cy * S.pm + (uy * a + vy * b) * S.sm];
    if (fe.snow) {
      // сніжинка: три прямі через центр однією ламаною (A1 → A4 → центр → A2 → A5 → центр → A3 → A6)
      const pts = [];
      for (let k = 0; k < 3; k++) { const th = (k * Math.PI) / 3; const ex = Math.cos(th) * size, ey = Math.sin(th) * size; if (k) pts.push(Z(0, 0)); pts.push(Z(ex, ey), Z(-ex, -ey)); }
      out.strokes.push({ pts, w: C.SNOW_W * S.sm, grad: chordGrad(F, S, [[0, 0, C.SNOW_A * fe.a, C.SNOW, 0], [1, 0, C.SNOW_A * fe.a, C.SNOW, 0]]) });
    } else {
      // пір'їнка — листок: 8 вершин (парна кількість — форма [L…, R…])
      const L = size, W = C.FEATHER_W * (size / C.FEATHER_L);
      featherP.push(pos([Z(-L, 0), Z(-0.45 * L, 0.8 * W), Z(0.2 * L, W), Z(0.75 * L, 0.55 * W), Z(L, 0), Z(0.75 * L, -0.45 * W), Z(0.2 * L, -0.8 * W), Z(-0.45 * L, -0.6 * W)]));
    }
  }
  // пір'я — одне заливання; α — найсвіжішої пір'їнки на її місці хорди (градієнт хорди: кожна тане, поки хвіст її мине)
  if (featherP.length) {
    const fs = feathers.filter((x) => !x.snow).map((x) => [chordU(F, x.q.x, x.q.y), Math.min(0.95, C.FEATHER_A * x.a)]).sort((a, b) => a[0] - b[0]);
    const st = fs.map(([u, a]) => [u, 0.3, a, C.FEATHER, 0]);
    if (st.length === 1) st.push([Math.min(1, st[0][0] + 1e-6), 0.3, st[0][2], C.FEATHER, 0]);
    out.fills.push({ paths: featherP, grad: chordGrad(F, S, st) });
  }
  // ── ЗОЛОТІ ІСКОРКИ: сітка SPARK_*, мерехтять; найяскравіші — з хрестиком-відблиском
  const stepS = F.mode === MODE_LEVEL ? C.SPARK_BEATS * T : C.SPARK_T;
  let glints = 0, ns = 0;
  for (let g = Math.floor((F.tH - F.t0) / stepS + EPS_T), n = 0; n < 4 * C.SPARK_N && ns < C.SPARK_N; g--, n++) {
    const t = F.t0 + g * stepS, age = F.tH - t;
    if (age < 0) continue;
    if (age > span + EPS_T || t < F.tLo[0] - EPS_T) break;
    if (hash01(g * 9.31 + 2.2) < C.SPARK_SKIP) continue;                               // рідко — біля шипів не шумить
    const q = F.at(t);
    if (!q) continue;
    const u = clamp(age / span, 0, 1), h1 = hash01(g * 3.3 + 0.7), h2 = hash01(g * 7.7 + 5.1);
    const r = Math.min(2.4 * (F.scr || 1), (C.SPARK_R[0] + (C.SPARK_R[1] - C.SPARK_R[0]) * h2) * (1 - 0.45 * u));
    const Lq = lim(q);
    if (Lq < r + 0.3) continue;
    const o = clamp((h1 - 0.5) * 2 * C.SPARK_OFF, -(Lq - r), Lq - r);
    const tw = live && !still ? 0.5 + 0.5 * Math.sin(age * C.TWINKLE_HZ * 2 * Math.PI + g * 1.7) : 0.8;
    const a = Math.min(0.95, C.SPARK_A * Math.pow(1 - u, 0.5) * (0.55 + 0.45 * tw) * Math.min(1, age / (0.05 * span + 1e-6)));
    if (a < 0.04) continue;
    ns++;
    const c = P(q, o);
    out.dots.push({ x: c[0], y: c[1], r: r * S.sm, mixK: C.SPARK_MIX, alpha: a, hue: C.SPARK, ball: 0, spark: true });
    if (glints < C.GLINT_N && tw > C.GLINT_TW && a > 0.45) {
      const gl = Math.min(C.GLINT_L * (1 - 0.4 * u), Lq - Math.abs(o) - C.GLINT_W);
      if (gl > 0.8) {
        glints++;
        const tx = -q.ny, ty = q.nx, Z = (a2, b2) => [c[0] + (tx * a2 + q.nx * b2) * S.sm, c[1] + (ty * a2 + q.ny * b2) * S.sm];
        out.strokes.push({ pts: [Z(-gl, 0), Z(gl, 0), Z(0, 0), Z(0, gl), Z(0, -gl)], w: C.GLINT_W * S.sm,
          grad: chordGrad(F, S, [[0, 0.5, 0.8 * a, C.SPARK, 0], [1, 0.5, 0.8 * a, C.SPARK, 0]]) });
      }
    }
  }
  return out;
};
