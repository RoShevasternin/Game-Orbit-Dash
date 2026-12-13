// ─────────────────────────────────────────────────────────────────────────────
//  [ABRACADABRA] ФОРМА ОРБІТ — геометрія виду (власник 24.11.2026: «скажається м'яч і все, а не тільки орбіти — зроби якісно й іграбельно»).
//  Рушій живе в колах: кут м'яча, двері, суддя тапу не знають про форму. Тут — лише де ПОКАЗАТИ точку поля (кут θ, радіус r): на фігурі
//    P(θ, r) = центр + r · k(θ, r) · (cos θ, sin θ),   k = f(θ − φ − τ · r / R0)
//  де f — «радіус форми» (коло 1, еліпс, трикутник, квадрат, зірка — суміш вагами), φ — оберт фігури, τ — перекрут (зовнішні кільця повернуті
//  більше за внутрішні). М'яч, шипи, геми, хвіст лишаються самі собою (круглий м'яч, ті самі фігури) — міняється лише ДЕ вони стоять і якої
//  форми лінія кілець. Поза рівнем із формою OS.on = false і k ≡ 1 (жодної зміни для інших рівнів).
//  Стан — один модульний об'єкт (кадр пише шар рівня levelfx-abra, рамка гри скидає перед шаром); 0 алокацій на виклик.
// ─────────────────────────────────────────────────────────────────────────────

const TAU = Math.PI * 2;

/** Числа фігур (спільні з тлом шейдера levelfx-abra.mjs — той самий f). */
export const OS_K = Object.freeze({
  POLY_K: 0.8,       // гострота многокутника: 0 — коло, 1 — справжній (ребро трикутника 0.5 від вершини)
  STAR_K: 0.3,       // глибина променів зірки
  STAR_N: 5,
  PATH_N: 240,       // вершин лінії кільця (кути трикутника / зірки — гострі)
  // [ЩЕДРИК, 03.12.2026] Різдвяна зірка (STAR8) і ДЗВІН (BELL) — як у КІТ зимових рівнів (docs/levels/winter-2026/kit/sketch.js SHAPES):
  //   star8 — многокутник-зірка з 16 вершин від 12-ї години (θ = −π/2, екран y униз), радіуси вершин по черзі S8_R / S8_r (промінь / западина);
  //   bell  — дзвін: 1 + B_K3 · max(0, sin θ)³ + B_K1 · max(0, sin θ) − B_KU · max(0, −sin θ)² (низ розширюється, верх — звужений купол).
  //   Без нормування середнього (вигляд КІТу, який схвалив власник): вписування в кадр — norm кадру (ABRA.KMAX / maxF).
  S8_N: 8, S8_R: 1.2, S8_r: 0.84,
  // [631 · SNOWGLOBE, 05.12.2026] СНІЖИНКА (SNOW6) — форма КІТу (sketch.js SHAPES.snowflake = polyFn(12, −π/2, [1.1, 0.95])): шестипроменева зірка
  //   з 12 вершин від 12-ї години, радіуси по черзі SN_R / SN_r (промінь / западина); той самий многокутник-зірка, що star8F. Числа ГЛИБШІ за КІТ
  //   (1.16 / 0.84 замість 1.1 / 0.95): на кадрах прототипу 1.1 / 0.95 читалось як шестикутник, а не сніжинка (обидва кільця — «шестипроменева сніжинка»)
  SN_N: 6, SN_R: 1.16, SN_r: 0.84,
  B_K3: 0.15, B_K1: 0.06, B_KU: 0.07,
  // [KRAMPUS, 05.12.2026] РОГИ (HORNS, ключ wh): голова Крампуса — два гострі роги вгорі (о 10:30 і 1:30), що хиляться НАЗОВНІ (внутрішній схил
  //   крутий H_WI, зовнішній пологий H_WO), між ними — западина тімені H_D, внизу — видовжене підборіддя H_J. φ = θ + π/2 (0 — 12-та година, екран y униз).
  //   f = 1 + H_H · Σ max(0, 1 − |x| / w)^H_P − H_D · e^(−(φ / H_DW)²) + H_J · e^(−((|φ| − π) / H_JW)²); вписування — norm кадру (ABRA.KMAX / maxF).
  // [SONAR, 09.12.2026] SIGNAL (ключ zz): зубчасте кільце-сигнал екрана гідролокатора (кадр-орієнтир власника SLEIGH SIGNAL): трикутна хвиля
  //   ZZ_N зубців амплітудою ZZ_A, середнє не змінюється: f += zz · ZZ_A · tri(θ · ZZ_N). Без zz — гілки немає (старі форми ті самі).
  ZZ_N: 18, ZZ_A: 0.07,
  H_C: 0.52, H_H: 0.75, H_WI: 0.09, H_WO: 0.24, H_P: 1.6, H_D: 0.04, H_DW: 0.3, H_J: 0.08, H_JW: 0.7,
  // [SIROCCO, 05.12.2026] ДЮНА — коло з горбами-хвилями: d3 — 3 горби (вершини там, де вершини трикутника w3: «піраміда в дюнах»),
  //   d6 — 6 дрібних горбів (міраж / оаза). f += d3 · D3_A · cos 3θ + d6 · D6_A · cos 6θ (середнє не змінюється).
  D3_A: 0.2, D6_A: 0.1,
});

/** Стан кадру: on, ваги форми [еліпс, aspect, трикутник, квадрат, зірка], φ, τ, r0 (од. поля — радіус зовнішнього кільця), norm — вписування в кадр. */
export const OS = { on: false, we: 0, asp: 0, w3: 0, w4: 0, ws: 0, w8: 0, wb: 0, w6: 0, d3: 0, d6: 0, wh: 0, zz: 0, phi: 0, tw: 0, r0: 300, norm: 1,   // [ЩЕДРИК] w8 — STAR8, wb — BELL; [631] w6 — SNOW6
  // [SIROCCO, 05.12.2026] РІЗНІ ФОРМИ ВНУТРІШНЬОГО Й ЗОВНІШНЬОГО КІЛЬЦЯ (власник 05.12: «щоб внутрішня і зовнішня були різних форм»):
  //   split — увімкнено; ваги вище — зовнішнє кільце (r ≥ ro), IN — внутрішнє (r ≤ ri), між ними (м'яч у стрибку, геми між рейками) —
  //   плавна суміш за r. Знята 24.11 ідея (нижче) впиралась у зустрічні вершини; тут фігури ВКЛАДЕНІ — вершини на тих самих кутах
  //   (трикутник усередині, 3 горби дюни зовні), щілина між рейками ≥ ABRA.GAP перевіряє рівень (levelfx-sirocco.mjs sirGap) і тест.
  split: false, ri: 190, ro: 320,
  IN: { we: 0, asp: 0, w3: 0, w4: 0, ws: 0, w8: 0, wb: 0, w6: 0, d3: 0, d6: 0, wh: 0, zz: 0 } };
// [24.11, ідея «різні фігури на різних кільцях» — знято]: вершина внутрішньої фігури впирається в ребро зовнішньої — кільця сходяться до 14 од.
// (м'яч 22; навіть 35 % суміші — 41 од. < 52): рейки 130 / 225 / 320 (крок × 1.42) витримують лише однакову фігуру на всіх кільцях.

/** Середній радіус правильного n-кутника з вершиною 1 — нормування (фігура в середньому не росте й не меншає). */
export function polyMean(n) {
  const a = Math.PI / n;
  return (Math.cos(a) / a) * Math.log(Math.tan(Math.PI / 4 + a / 2));
}
const M3 = polyMean(3), M4 = polyMean(4);
const S8_STEP = Math.PI / OS_K.S8_N, S8_SIN = Math.sin(S8_STEP);
const SN_STEP = Math.PI / OS_K.SN_N, SN_SIN = Math.sin(SN_STEP);

/** [ЩЕДРИК] Радіус Різдвяної зірки-восьмипроменевої (КІТ polyFn(16, −π/2, [1.2, 0.84])) на куті θ (рад, у системі фігури). */
export function star8F(th) {
  let phi = (th + Math.PI / 2) % TAU; if (phi < 0) phi += TAU;
  const i = Math.floor(phi / S8_STEP), u = phi - i * S8_STEP;
  const r1 = i % 2 ? OS_K.S8_r : OS_K.S8_R, r2 = i % 2 ? OS_K.S8_R : OS_K.S8_r;
  return (r1 * r2 * S8_SIN) / (r1 * Math.sin(u) + r2 * Math.sin(S8_STEP - u));
}
/** [631 · SNOWGLOBE] Радіус сніжинки (polyFn(12, −π/2, [SN_R, SN_r])) на куті θ (рад, у системі фігури): промінь угору (12-та година). */
export function snow6F(th) {
  let phi = (th + Math.PI / 2) % TAU; if (phi < 0) phi += TAU;
  const i = Math.floor(phi / SN_STEP), u = phi - i * SN_STEP;
  const r1 = i % 2 ? OS_K.SN_r : OS_K.SN_R, r2 = i % 2 ? OS_K.SN_R : OS_K.SN_r;
  return (r1 * r2 * SN_SIN) / (r1 * Math.sin(u) + r2 * Math.sin(SN_STEP - u));
}
/** [ЩЕДРИК] Радіус дзвона (КІТ bell) на куті θ (рад; екран y униз — низ дзвона ширший). */
export function bellF(th) {
  const s = Math.sin(th), d = s > 0 ? s : 0, up = s < 0 ? -s : 0;
  return 1 + OS_K.B_K3 * d * d * d + OS_K.B_K1 * d - OS_K.B_KU * up * up;
}

/** [KRAMPUS] Радіус фігури «роги» на куті θ (рад; екран y униз — роги вгорі). */
export function hornF(th) {
  let phi = (th + Math.PI / 2) % TAU; if (phi > Math.PI) phi -= TAU; else if (phi < -Math.PI) phi += TAU;
  const K = OS_K;
  let g = 0;
  for (let s = -1; s <= 1; s += 2) {
    const x = phi - s * K.H_C, w = x * s > 0 ? K.H_WO : K.H_WI, u = 1 - Math.abs(x) / w;
    if (u > 0) g += Math.pow(u, K.H_P);
  }
  const top = phi / K.H_DW, chin = (Math.abs(phi) - Math.PI) / K.H_JW;
  return 1 + K.H_H * g - K.H_D * Math.exp(-top * top) + K.H_J * Math.exp(-chin * chin);
}

/** f(θ) — радіус форми в системі фігури (θ — рад). S — { we, asp, w3, w4, ws, w8?, wb?, w6?, wh?, zz? }. */
export function shapeF(S, th) {
  let f = 1;
  if (S.we) {
    const a = 1 + S.asp, c = Math.cos(th), s = Math.sin(th);
    f += S.we * (1 / Math.sqrt((c / a) * (c / a) + (s * a) * (s * a)) - 1);
  }
  if (S.w3) { const a = TAU / 3, x = ((th % a) + a) % a - a / 2; f += S.w3 * OS_K.POLY_K * (Math.cos(Math.PI / 3) / Math.cos(x) / M3 - 1); }
  if (S.w4) { const a = TAU / 4, x = ((th % a) + a) % a - a / 2; f += S.w4 * OS_K.POLY_K * (Math.cos(Math.PI / 4) / Math.cos(x) / M4 - 1); }
  if (S.ws) { const x = (((th * OS_K.STAR_N) / TAU) % 1 + 1) % 1; f += S.ws * OS_K.STAR_K * (Math.abs(x - 0.5) * 2 - 0.5); }
  if (S.w8) f += S.w8 * (star8F(th) - 1);   // [ЩЕДРИК] старі фігури — ті самі числа (w8 / wb = 0 чи немає — гілки немає)
  if (S.wb) f += S.wb * (bellF(th) - 1);
  if (S.w6) f += S.w6 * (snow6F(th) - 1);   // [631] сніжинка (w6 = 0 чи немає — гілки немає: старі й зимові фігури — ті самі числа)
  if (S.d3) f += S.d3 * OS_K.D3_A * Math.cos(3 * th);   // [SIROCCO] дюна (без d3 / d6 — гілки немає, старі форми ті самі)
  if (S.d6) f += S.d6 * OS_K.D6_A * Math.cos(6 * th);
  if (S.wh) f += S.wh * (hornF(th) - 1);   // [KRAMPUS] старі фігури без wh — ті самі числа
  if (S.zz) { const u = (((th * OS_K.ZZ_N) / TAU) % 1 + 1) % 1; f += S.zz * OS_K.ZZ_A * (1 - 4 * Math.abs(u - 0.5)); }   // [SONAR] SIGNAL
  return f;
}

/** Множник радіуса точки поля (θ — рад, r — од. поля); поза формою — 1. */
export function osK(th, r) {
  if (!OS.on) return 1;
  const q = th - OS.phi - (OS.tw * Math.min(r, OS.r0)) / OS.r0;
  if (!OS.split) return shapeF(OS, q) * OS.norm;
  let u = (r - OS.ri) / (OS.ro - OS.ri); u = u < 0 ? 0 : u > 1 ? 1 : u; u = u * u * (3 - 2 * u);   // [SIROCCO] внутрішнє → зовнішнє
  const fi = shapeF(OS.IN, q);
  return (fi + (shapeF(OS, q) - fi) * u) * OS.norm;
}

/** Точка поля на фігурі: out[0], out[1] (центр cx, cy; θ — рад). */
export function osXY(cx, cy, th, r, out) {
  const k = osK(th, r);
  out[0] = cx + Math.cos(th) * r * k; out[1] = cy + Math.sin(th) * r * k;
  return out;
}

/** Контур кільця радіуса R замість ctx.arc (поточний шлях: beginPath — у того, хто кличе). */
export function osPath(ctx, cx, cy, R) {
  if (!OS.on) { ctx.arc(cx, cy, R, 0, TAU); return; }
  const n = OS_K.PATH_N;
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * TAU, k = osK(th, R);
    const x = cx + Math.cos(th) * R * k, y = cy + Math.sin(th) * R * k;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Дуга кільця радіуса R від a0 до a1 (рад) у системі, повернутій на rot (центр — 0, 0): замість ctx.arc(0, 0, R, a0, a1). */
export function osArc(ctx, R, a0, a1, rot) {
  if (!OS.on) { ctx.arc(0, 0, R, a0, a1); return; }
  const n = Math.max(4, Math.ceil((Math.abs(a1 - a0) / TAU) * OS_K.PATH_N));
  for (let i = 0; i <= n; i++) {
    const u = a0 + ((a1 - a0) * i) / n, k = osK(u + rot, R);
    const x = Math.cos(u) * R * k, y = Math.sin(u) * R * k;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
}

/** Скинути форму (рамка гри — щокадру перед шаром рівня; інший рівень / меню — коло). */
export function osReset() { OS.on = false; OS.split = false; }

// ── [495c] Ефекти на лінії (власник 26.11: «хвиля-брижа з'являється десь не на орбіті, де м'яча не було») ─────────────────────
// Разові ефекти (хвиля, розліт, напис, удар, мітка смерті, світло приземлення) ставились у точку фігури МИТІ народження й стояли там,
// а фігура далі морфиться, крутиться (φ) і перекручується (τ) — ефект «з'їжджав» з лінії. Точка поля (θ, r) на фігурі лежить на тому
// самому промені θ (k множить лише радіус), тож ефект їде за лінією зсувом уздовж променя: (k зараз − k минулого кадру) · r.
// Без форми зсув рівно 0 (k ≡ 1), і рамка гри прохід зсувів пропускає зовсім (OS.on і кадр після — щоб повернутись на коло).

/** Якір точки поля (θ — рад, r — од. поля): k цієї миті; зсув кадру — osPinStep. */
export function osPin(th, r) {
  return { th, r, k: osK(th, r), dx: 0, dy: 0, f: -1 };
}

/** Зсув якоря [p] за кадр [f] (раз на кадр, хоч би скільки ефектів його ділили): p.dx, p.dy — куди за цей кадр зсунулась точка лінії. */
export function osPinStep(p, f) {
  if (p.f === f) return p;
  p.f = f;
  const k = osK(p.th, p.r), d = (k - p.k) * p.r;
  p.k = k;
  p.dx = Math.cos(p.th) * d; p.dy = Math.sin(p.th) * d;
  return p;
}
