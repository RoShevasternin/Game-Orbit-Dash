// ─────────────────────────────────────────────────────────────────────────────
// trail-chains.mjs — [KRAMPUS, 05.12.2026] CHAINS («ЛАНЦЮГ») — ОСОБЛИВИЙ хвіст святкового рівня KRAMPUS (id krampus, колекція CHRISTMAS 2026, DEMON):
// «бос Різдва» лишає гравцеві свій ланцюг. Виняток із правила «святкові рівні без хвоста» — як ЛАСТІВКА ЩЕДРИКА (SPECIAL_TRAILS). Той самий конверт,
// що решта хвостів (9 від осі, ≤ 4 заливання, ≤ 30 малювань, ≤ 14 частинок).
//
// [КОЛО 2 · власник 09.12: «треба ланки що б прямо видно було що це ЦЕП металевий ЦІПОК»] Коло 1 (смуга, що «дихала» плазом / ребром) на швидкості
// зливалась у димчасту стрічку. Тепер за м'ячем — СПРАВЖНІ ЛАНКИ:
//   • ланки по черзі ПЛАЗОМ (овал-кільце з діркою — видно отвір) і РЕБРОМ (брусок дроту, що проходить крізь дірки сусідніх плаських);
//     крок ланки = внутрішня довжина 2(A − T) — ланки зачеплені одна за одну; ланки прив'язані до м'яча (ланцюг тягнеться, а не ковзає),
//     кожна ланка — вздовж хорди своєї дуги; до хвоста ланки дрібнішають (SC_TAIL) і гаснуть (A_EXP);
//   • МЕТАЛ: темна сталь (IRON плазом, IRON_EDGE ребром — чергування тону читає ланцюг), ВІДБЛИСК — дуга світла на верхньому (до світла
//     екрана) боці кожної ланки-плазом і риска на ланці-ребром;
//   • ЖАР: біля голови ланки розжарені (HOT, гасне за HOT_L од. дуги), на кожну долю спалах біжить ланками назад (RUN од. за долю);
//   • ЖАРИНКИ з ланцюга (≤ EMBER_N; прив'язані до світу — стоять, де пролетів м'яч, і тліють); червона імла-ореол під ланками.
// Ланка-плазом — один підшлях «замкова щілина» у вигляді смуги [зовнішній овал L0…Ln, внутрішній Rn…R0] (обхід протилежний — дірка nonzero;
// маляр гри — квади між зовнішнім і внутрішнім овалом, як смугу); ланка-ребром і відблиски — смуги вздовж осі ланки.
// ШАРИ (порядок): ореол (lighter) · ПЛАЗОМ · РЕБРОМ (поверх — дріт іде крізь отвір) · ВІДБЛИСК (inner) · жаринки (spark). 4 заливання.
// «Менше руху»: без спалаху на долю, жаринки не мерехтять. still (картки SHOP, орбіта RANKS): знімок — удар STILL_U долі тому.
// Без імпорту з trails.mjs (циклу немає): помічники — у фабрику chainsMaker(H), як SWALLOW.
// ─────────────────────────────────────────────────────────────────────────────

export const CHAINS = Object.freeze({
  // барви: сталь ланок плазом / ребром, відблиск, жар (біля голови / на долю), жаринки, ореол
  IRON: "#878192", IRON_EDGE: "#5d5868", STEEL: "#f4efe6", HOT: "#ff5a1e", EMBER: "#ffb057", GLOW: "#ff3b1f",
  N: 40,
  // ланка в голові (од. кадру): півдовжина A, півширина B, товщина дроту T; ребром — півтовщина бруска EDGE_H·T; овал — LOOP_N вершин
  A: 8.0, B: 5.6, T: 2.3, EDGE_H: 1.25, LOOP_N: 14, EDGE_N: 6,   // [689g] вершини — під ціну малювання (Redmi DROP 1): овал 14, брусок 6
  // масштаб ланки вздовж хвоста: sc(f) = SC_TAIL + (1 − SC_TAIL)·f^SC_EXP; дріт не тонший за T_MIN; перша ланка — D0 від голови (під м'ячем)
  SC_TAIL: 0.4, SC_EXP: 0.75, T_MIN: 0.55, D0: 5, AXIS_MIN: 0.25,   // AXIS_MIN — хорда ланки, од.: коротша — вісь з нормалі шляху (без ділення на ~0)
  // прозорість: α = A_HEAD·f^A_EXP; барва м'яча в металі — BALL
  A_HEAD: 0.95, A_EXP: 0.42, BALL: 0,
  // відблиск: дуга ±SHINE_SPAN рад довкола найвищої точки овалу, на SHINE_IN товщини дроту від краю, півтовщина SHINE_K·T, α SHINE_A
  SHINE_SPAN: 1.15, SHINE_IN: 0.42, SHINE_K: 0.27, SHINE_A: 0.8, SHINE_N: 6, EDGE_SHINE_K: 0.2, EDGE_SHINE_OFF: 0.42,
  // жар: від голови назад HOT_L од. дуги; на долю — спалах FLASH (доля BEAT_T у безкінечному), біжить назад RUN од./долю, ширина хвилі WAVE
  HOT_L: 22, HOT_MIX: 0.18, BEAT_T: 0.5, FLASH_K: 4, FLASH: 0.9, RUN: 70, WAVE: 9,
  // жаринки: сітка EMBER_BEATS долі / EMBER_T с, пропуск SKIP, розкид OFF від осі, радіус R, мерехтіння TWINKLE_HZ (≤ 6), підйом RISE од.
  EMBER_BEATS: 1 / 8, EMBER_T: 0.06, EMBER_N: 9, SKIP: 0.4, OFF: 6.5, R: [0.9, 2.1], EMBER_A: 0.9, EMBER_MIX: 0.3, TWINKLE_HZ: 5, RISE: 4,
  // ореол — червона імла під ланками
  GLOW_MUL: 1.25, GLOW_HEAD_K: 0.9, GLOW_A: 0.2, GLOW_PAD: 1.0, GLOW_FLASH: 0.7,
  // [689g · власник 09.12: «якась же анімація хвоста є … достойно демон рівня»] РУХ ланок:
  //   перекрут — ланки повільно котяться навколо осі (плазом вужчає до 1 − TWIST_K, ребром товщає на TWIST_EDGE), TWIST_HZ оберти/с,
  //   зсув фази TWIST_STEP від ланки до ланки — по ланцюгу біжить хвиля перекруту; «менше руху» — нерухомий візерунок;
  //   ривок на долю — разом із жаром по ланцюгу біжить бокова хвиля (амплітуда WHIP од., довжина WHIP_L, ширина пакета WHIP_W), ланки бряжчать
  TWIST_HZ: 0.7, TWIST_K: 0.34, TWIST_STEP: 1.1, TWIST_EDGE: 0.5, WHIP: 1.8, WHIP_L: 24, WHIP_W: 16,
  // знімок; запас від конверта
  STILL_U: 0.15, MARGIN: 0.15,
});
/** Рядок каталогу (поля — рівно ті, що вимагає trails.test: desc, id, level, name). Особливий — SPECIAL_TRAILS (trails.mjs). */
export const CHAINS_DEF = Object.freeze({ id: "chains", name: "CHAINS", level: "krampus", desc: "Krampus's iron chain · its links glow on every beat" });

const MODE_LEVEL = "level", EPS_T = 1e-9;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const hash01 = (x) => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v); };
/** Змішування барв #rrggbb (частка t від a до b) — барва стопу металу між сталлю й жаром. */
const mixHue = (a, b, t) => {
  const h = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  let o = "#";
  for (let i = 0; i < 3; i++) o += Math.round(h(a, i) + (h(b, i) - h(a, i)) * t).toString(16).padStart(2, "0");
  return o;
};

/** Доля хвоста, с: рівень — доля треку, ∞ — BEAT_T. */
export const chainsBeatT = (F) => (F.mode === MODE_LEVEL ? F.unit : CHAINS.BEAT_T);
/** Фаза долі кадру u ∈ [0, 1) (знімок — STILL_U). */
export const chainsBeatU = (F, still = false) => {
  if (still) return CHAINS.STILL_U;
  const x = (F.tH - F.t0) / chainsBeatT(F) + EPS_T;
  return x - Math.floor(x);
};
/** Масштаб ланки на частці f (0 хвіст … 1 голова). */
export const chainsScale = (f) => CHAINS.SC_TAIL + (1 - CHAINS.SC_TAIL) * Math.pow(clamp(f, 0, 1), CHAINS.SC_EXP);
/** Крок ланки (центр → центр, од. дуги) при масштабі sc: внутрішня довжина 2(A − T) — ланки зачеплені. */
export const chainsPitch = (sc) => 2 * (CHAINS.A - CHAINS.T) * sc;

/**
 * Ланки ланцюга кадру: [{ k, d — від голови «у ланках» (од. кадру, для жару / ривка), s — від хвоста по дузі, sc, flat, p — зразок центру,
 * ux, uy — вісь ланки (до голови) }], від голови до хвоста. Ланка вміщається, поки її задній кінець не виходить за хвіст.
 * [689h · власник 10.12: «на превю цепочка ніби відривається від мяча»] g — у скільки разів розміри прев'ю більші за позиції (S.sm / S.pm:
 * картка рівня, SHOP — 2): відступ від м'яча, крок і хорда ланки — × g, щоб на екрані ланки лягали впритул одна до одної й з-під м'яча, як у полі.
 */
export const chainsLinks = (F, g = 1) => {
  const C = CHAINS, out = [];
  if (!(F.len > 0)) return out;
  let d = C.D0 * g;
  for (let k = 0; k < 64; k++) {
    const s = F.len - d;
    if (s < 0) break;
    const p = F.atS(s);
    if (!p) break;
    const sc = chainsScale(p.f), a = C.A * sc * g;
    if (s - a < -1e-9 && k > 0) break;
    // вісь — хорда дуги ланки (задній кінець → передній), щоб ланка лягала на вигин
    const q0 = F.atS(Math.max(0, s - a)), q1 = F.atS(Math.min(F.len, s + a));
    let ux = -p.ny, uy = p.nx;
    if (q0 && q1) { const dx = q1.x - q0.x, dy = q1.y - q0.y, l = Math.hypot(dx, dy); if (l > C.AXIS_MIN) { ux = dx / l; uy = dy / l; } }   // коротша хорда (кінчик короткого хвоста) — нормаль шляху
    out.push({ k, d: d / g, s, sc, flat: k % 2 === 0, p, ux, uy });
    const pg = chainsPitch(sc) * g;
    d += chainsPitch(chainsScale(F.atS(Math.max(0, s - 0.5 * pg))?.f ?? p.f)) * g;
  }
  return out;
};

/** Маляр CHAINS (помічники trails.mjs). */
export const chainsMaker = ({ ribbon, chordGrad, chordU, empty, LOOK_E, pos }) => (F, S) => {
  const C = CHAINS, X = LOOK_E, out = empty(), env = F.env;
  if (!(F.len > 0)) return out;
  const still = !!S.still, live = !F.reduced, T = chainsBeatT(F);
  const smp = [];
  for (let i = 0; i < C.N; i++) smp.push(F.atS((F.len * i) / (C.N - 1)));
  if (smp.some((p) => !p)) return out;
  const lim = (p) => Math.max(0, env - p.dev - C.MARGIN);
  const uB = chainsBeatU(F, still), flash = live || still ? Math.exp(-C.FLASH_K * uB) : 0;
  const run = (still ? C.STILL_U : uB) * C.RUN;
  const hotAt = (d) => clamp(Math.exp(-d / C.HOT_L) + flash * C.FLASH * Math.exp(-Math.abs(d - run) / C.WAVE), 0, 1);
  const aOf = (f) => C.A_HEAD * Math.pow(clamp(f, 0, 1), C.A_EXP);
  const g = S.sm / S.pm, links = chainsLinks(F, g);   // [689h] прев'ю: розкладка ланок — у масштабі їхніх розмірів
  // рух ланки: перекрут tw (1 — плазом повністю … 1 − TWIST_K) і бокова хвиля ривка w (од. кадру, уздовж нормалі ланки)
  const tSec = still || !live ? 0 : F.tH;
  for (const L of links) {
    const psi = 2 * Math.PI * C.TWIST_HZ * tSec + L.k * C.TWIST_STEP;
    L.tw = 1 - C.TWIST_K * (0.5 - 0.5 * Math.cos(psi));
    L.w = live || still ? flash * C.WHIP * Math.exp(-Math.abs(L.d - run) / C.WHIP_W) * Math.sin((2 * Math.PI * L.d) / C.WHIP_L) : 0;
  }
  // точка ланки: центр c (кадр) + вісь u · x + нормаль v · (y + w) (од. кадру) — у масштабі прев'ю
  const at = (L, x, y) => [L.p.x * S.pm + (L.ux * x - L.uy * (y + L.w)) * S.sm, L.p.y * S.pm + (L.uy * x + L.ux * (y + L.w)) * S.sm];
  // розміри ланки з конвертом: півширина ≤ lim − |w| (ривок у конверті), дріт ≤ 0.42 півширини; перекрут — плазом вужчає, ребром товщає
  const dims = (L) => {
    const lm0 = lim(L.p), b0 = Math.min(C.B * L.sc, lm0);
    L.w = clamp(L.w, -Math.max(0, lm0 - b0), Math.max(0, lm0 - b0));
    const lm = lm0 - Math.abs(L.w), bf = Math.min(C.B * L.sc, lm), b = L.flat ? bf * L.tw : bf;
    const t = Math.max(Math.min(C.T * L.sc, 0.42 * bf), Math.min(C.T_MIN, 0.42 * bf));
    const h = Math.min(C.EDGE_H * t * (L.flat ? 1 : 1 + (C.TWIST_EDGE * (1 - L.tw)) / C.TWIST_K), lm);
    return { a: C.A * L.sc, b, t: Math.min(t, 0.5 * b), h };
  };
  // «вгору» екрана в осях ланки (u, v): для відблиску — бік до світла
  const upOf = (L) => [-L.uy, -L.ux];   // (u·(0,−1), v·(0,−1)), v = (−uy, ux)
  const flatP = [], edgeP = [], shineP = [];
  for (const L of links) {
    const { a, b, t, h } = dims(L);
    if (b < 0.25 || a < 0.5) continue;
    if (L.flat) {
      // овал-кільце: зовнішній (a, b) і внутрішній (a − t, b − t) — смуга «замкова щілина» (дірка — протилежний обхід)
      const n = C.LOOP_N, Lp = [], Rp = [];
      for (let k = 0; k <= n; k++) {
        const th = (2 * Math.PI * k) / n, c = Math.cos(th), s = Math.sin(th);
        Lp.push(at(L, a * c, b * s));
        Rp.push(at(L, Math.max(0, a - t) * c, Math.max(0, b - t) * s));
      }
      for (let k = Rp.length - 1; k >= 0; k--) Lp.push(Rp[k]);
      flatP.push(Lp);
      // відблиск: дуга довкола найвищої точки овалу (нормаль еліпса ∥ «вгору»)
      const [Uu, Uv] = upOf(L), th0 = Math.atan2(b * Uv, a * Uu), ra = a - C.SHINE_IN * t, rb = b - C.SHINE_IN * t, hw = C.SHINE_K * t, Sl = [], Sr = [];
      for (let k = 0; k <= C.SHINE_N; k++) {
        const th = th0 + C.SHINE_SPAN * (2 * k / C.SHINE_N - 1), c = Math.cos(th), s = Math.sin(th);
        let nu = c / Math.max(1e-6, ra), nv = s / Math.max(1e-6, rb);
        const nl = Math.hypot(nu, nv) || 1; nu /= nl; nv /= nl;
        const taper = Math.sin((Math.PI * k) / C.SHINE_N), w = hw * (0.35 + 0.65 * taper);
        Sl.push(at(L, ra * c + nu * w, rb * s + nv * w));
        Sr.push(at(L, ra * c - nu * w, rb * s - nv * w));
      }
      for (let k = Sr.length - 1; k >= 0; k--) Sl.push(Sr[k]);
      shineP.push({ poly: Sl, L });
    } else {
      // ребром: брусок дроту вздовж осі, закруглені кінці (півтовщина h)
      const m = C.EDGE_N, Lp = [], Rp = [];
      for (let k = 0; k <= m; k++) {
        const x = -a + (2 * a * k) / m, e = Math.max(0, Math.abs(x) - (a - h)), q = 1 - (e / h) * (e / h), w = q > 1e-9 ? h * Math.sqrt(q) : 0;   // кінчик — рівно 0 (√ майже нуля роздуває ulp JVM / V8)
        Lp.push(at(L, x, w)); Rp.push(at(L, x, -w));
      }
      for (let k = Rp.length - 1; k >= 0; k--) Lp.push(Rp[k]);
      edgeP.push(Lp);
      // риска світла вздовж бруска з боку світла
      const sv = upOf(L)[1] >= 0 ? 1 : -1, o = sv * C.EDGE_SHINE_OFF * h, hw = C.EDGE_SHINE_K * h, xa = Math.max(0, a - 1.2 * h), Sl = [], Sr = [];
      for (let k = 0; k <= 4; k++) {
        const x = -xa + (2 * xa * k) / 4, w = hw * (0.4 + 0.6 * Math.sin((Math.PI * k) / 4));
        Sl.push(at(L, x, o + w)); Sr.push(at(L, x, o - w));
      }
      for (let k = Sr.length - 1; k >= 0; k--) Sl.push(Sr[k]);
      shineP.push({ poly: Sl, L });
    }
  }
  // стопи хорди — по центрах ланок від хвоста до голови (неспадно), барва — сталь → жар
  const stopsOf = (pick, fn) => {
    const st = [];
    let last = 0;
    for (let i = links.length - 1; i >= 0; i--) {
      const L = links[i];
      if (!pick(L)) continue;
      last = Math.max(last, chordU(F, L.p.x, L.p.y));
      st.push([last, ...fn(L)]);
    }
    if (!st.length) st.push([0, 0, 0, C.IRON, 0]);
    // крайні стопи 0 і 1 — барвою крайніх ланок (маляру — щонайменше 2 стопи)
    if (st[0][0] > 0) st.unshift([0, ...st[0].slice(1)]);
    if (st[st.length - 1][0] < 1) st.push([1, ...st[st.length - 1].slice(1)]);
    return st;
  };
  // ореол — червона імла довкола ланцюга (у голові ×GLOW_HEAD_K — під м'ячем); на долю яскравіший
  const hotS = (p) => hotAt((F.len - p.s) / g);
  const halo = ribbon(S, smp, (p) => Math.max(0.05, Math.min(lim(p), (C.B * chainsScale(p.f) + C.GLOW_PAD) * X.pk(C.GLOW_MUL, C.GLOW_HEAD_K, F, p))), () => 0);
  const gst = [];
  { let last = 0; smp.forEach((p) => { last = Math.max(last, chordU(F, p.x, p.y)); gst.push([last, 0, Math.min(0.95, C.GLOW_A * (0.35 + 0.65 * hotS(p)) * (1 + C.GLOW_FLASH * flash)) * Math.max(0.3, aOf(p.f)), C.GLOW, 0]); }); }
  out.glow = { paths: [pos(halo)], grad: chordGrad(F, S, gst) };
  // ланки плазом і ребром — метал, біля голови й на хвилі долі — жар
  const metal = (base) => (L) => { const h = hotAt(L.d); return [h * C.HOT_MIX, aOf(L.p.f), mixHue(base, C.HOT, Math.pow(h, 1.3)), C.BALL]; };
  out.fills.push({ paths: flatP, grad: chordGrad(F, S, stopsOf((L) => L.flat, metal(C.IRON))) });
  out.fills.push({ paths: edgeP, grad: chordGrad(F, S, stopsOf((L) => !L.flat, metal(C.IRON_EDGE))) });
  // відблиск сталі (над жаром — теплішає)
  out.fills.push({ paths: shineP.map((x) => x.poly), inner: true,
    grad: chordGrad(F, S, stopsOf(() => true, (L) => { const h = hotAt(L.d); return [0, C.SHINE_A * aOf(L.p.f), mixHue(C.STEEL, C.EMBER, 0.6 * h), 0]; })) });
  // ── ЖАРИНКИ: сітка часу (мить — зразок шляху F.at(t), стоять у світі), тліють і мерехтять, трохи здіймаються від осі
  const span = Math.max(1e-6, F.span), step = F.mode === MODE_LEVEL ? C.EMBER_BEATS * T : C.EMBER_T;
  let ns = 0;
  for (let g = Math.floor((F.tH - F.t0) / step + EPS_T), n = 0; n < 4 * C.EMBER_N && ns < C.EMBER_N; g--, n++) {
    const t = F.t0 + g * step, age = F.tH - t;
    if (age < 0) continue;
    if (age > span + EPS_T || t < F.tLo[0] - EPS_T) break;
    if (hash01(g * 9.31 + 4.4) < C.SKIP) continue;
    const q = F.at(t);
    if (!q) continue;
    const u = clamp(age / span, 0, 1), h1 = hash01(g * 3.3 + 1.7), h2 = hash01(g * 7.7 + 2.1);
    const r = Math.min(2.4 * (F.scr || 1), (C.R[0] + (C.R[1] - C.R[0]) * h2) * (1 - 0.5 * u));
    const Lq = lim(q);
    if (Lq < r + 0.3) continue;
    const o = clamp((h1 - 0.5) * 2 * C.OFF - Math.sign(q.ny || 1) * C.RISE * u, -(Lq - r), Lq - r);
    const tw = live && !still ? 0.5 + 0.5 * Math.sin(age * C.TWINKLE_HZ * 2 * Math.PI + g * 2.3) : 0.8;
    const a = Math.min(0.95, C.EMBER_A * Math.pow(1 - u, 0.7) * (0.5 + 0.5 * tw) * Math.min(1, age / (0.05 * span + 1e-6)));
    if (a < 0.04) continue;
    ns++;
    out.dots.push({ x: q.x * S.pm + q.nx * o * S.sm, y: q.y * S.pm + q.ny * o * S.sm, r: r * S.sm, mixK: C.EMBER_MIX, alpha: a, hue: h1 < 0.5 ? C.EMBER : C.HOT, ball: 0, spark: true });
  }
  return out;
};
