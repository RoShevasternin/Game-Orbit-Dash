// ─────────────────────────────────────────────────────────────────────────────
// [6.0.0] Бліп на Різдво — той самий костюм, що в грі (до 20.02.2027): шапка Санти з помпоном на пружині (стрибає в біт), в'язаний шарф (кінчик
// гойдається), сніжинка-супутник навколо тіла, сніжинки на тап. МАЛЮНОК і ЧИСЛА — копія прототипу без змін: prototype/xmas-blip.mjs (XMAS_COL, flake,
// fluffPath, fluffBall, santa, scarfEnd, scarf) і prototype/blip-costume.mjs (COSTUME); рух — makeCostumeRig звідти ж, лише частини «вдягнене» +
// сніжинка й сніг (без меню гри). Вантажить src/blip.mjs лише в свято (клас .xmas). Після свята — файл геть разом з рядком у build.py і blip.mjs.
// ─────────────────────────────────────────────────────────────────────────────
import { glow } from "./blip-art.mjs";

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const TAU = Math.PI * 2;

const COSTUME = Object.freeze({
  HAT: Object.freeze({ X: 0.08, Y: -0.72, ROT: 0.16, K: 1.38, SWAY: 0.03, SWAY_W: 1.3, LAG: 0.06, LIFT_K: 0.5, LIFT: 0.16, LIFT_TILT: -0.08,
    BOX: Object.freeze([-23.1, -33.9, 23, 3.3]), GLOW: Object.freeze([0.04, -0.53, 1.1, 0.22]) }),
  SANTA: Object.freeze({ X: 0.04, Y: -0.74, ROT: -0.06, SWAY: 0.025, SWAY_W: 1.1, BOX: Object.freeze([-0.62, -0.98, 0.7, 0.15]),
    POM: Object.freeze([0.66, -0.30, 0.17]), POM_K: 150, POM_C: 11, POM_BEAT: 0.07, POM_LAG: 0.35, POM_MAX: 0.2 }),
  // [800] товстий в'язаний шарф (було — тонка смужка 0.5–0.68, у меню читалась як пасок): смуга 0.36–0.66, вузол KNOT (x, y, радіус) праворуч
  //   спереду, з нього звисають два кінці — TAIL (x, y верху, довжина, ширина) спереду й TAIL2 (те саме + кут від вертикалі) коротший позаду.
  SCARF: Object.freeze({ TOP: 0.36, TOP_B: 0.13, BOT: 0.66, BOT_B: 0.13, HALF: 1.0, KNOT: Object.freeze([0.42, 0.6, 0.15]),
    TAIL: Object.freeze([0.4, 0.62, 0.42, 0.24]), TAIL2: Object.freeze([0.5, 0.6, 0.3, 0.2, -0.5]), FRINGE: 0.08,
    SWING_K: 90, SWING_C: 9, SWING_LAG: 0.015, SWING_MAX: 0.45, IDLE: 0.05 }),
  BAT: Object.freeze({ DX: 1.26, DY: -0.58, K: 0.9, HOVER: Object.freeze([0.06, 0.1]), FLAP: 15, FLAP_CALM: 6, JUMP_H: 0.9, JUMP_DX: 0.06, JUMP_S: 0.9,
    BOX: Object.freeze([-22.6, -11, 22.6, 9.2]) }),
  LANTERN: Object.freeze({ DX: -0.92, W: 0.55, RIM: Object.freeze([150, "#FF9A3A", 0.75]), BOX: Object.freeze([-32, -55, 32, 1]) }),
  FLAKE: Object.freeze({ RX: 1.12, RY: 0.3, DY: -0.05, BEATS: 4, S: 0.2, SPIN: 0.8, REDUCED_A: 0.6 }),
  TAP_SNOW: Object.freeze({ N: 6, LIFE: 1.6, FALL: 1.6, SPREAD: 0.36, FROM: -1.25, S: 0.12, DRIFT: 0.12 }),
  MENU: Object.freeze({ DOTS_DY: -14, CALM: Object.freeze([-1.1, -1.3]) }),
  HAT_TILT: 40,
});


const XMAS_COL = Object.freeze({ RED: "#F0445C", RED_D: "#A61E38", RED_HI: "#FF8A98", FUR: "#F6FCFF", FUR_SH: "#C9E3F0", INK: "rgba(11,16,48,0.55)",
  SNOW: "#EEF9FF", ICE: "#9FD3FF" });
const INK_W = 0.03;   // обвід чорнилом — частка r (як канон)

/** Сніжинка: 6 променів із гілочками, s — радіус (u); у світлі криги. */
function flake(ctx, x, y, s, rot, a) {
  if (a <= 0.01 || s < 0.5) return;
  glow(ctx, x, y, s * 2.2, XMAS_COL.ICE, 0.35 * a * ctx.globalAlpha);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = XMAS_COL.SNOW; ctx.lineCap = "round"; ctx.lineWidth = Math.max(0.6, s * 0.17);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const c = Math.cos((i * Math.PI) / 3), sn = Math.sin((i * Math.PI) / 3), px = (u, v) => [u * c - v * sn, u * sn + v * c];
    ctx.moveTo(0, 0); ctx.lineTo(...px(s, 0));
    for (const [u, v] of [[0.55, 0.26], [0.55, -0.26]]) { ctx.moveTo(...px(s * 0.42, 0)); ctx.lineTo(...px(s * u + s * 0.06, s * v)); }
  }
  ctx.stroke();
  ctx.restore();
}

/** [800] Пухнастий контур: еліпс-«капсула» (x0..x1, y0..y1) з горбиками хутра по всьому краю (n — скільки, amp — висота, частки r). */
function fluffPath(x0, y0, x1, y1, n, amp) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, p = new Path2D();
  // супереліпс (майже прямокутник із круглими кінцями) + синус горбиків; 96 точок — гладко й на 3x
  for (let i = 0; i <= 96; i++) {
    const th = (i / 96) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.45), ey = Math.sign(sn) * Math.pow(Math.abs(sn), 0.8);
    const b = amp * (0.5 + 0.5 * Math.cos(th * n)), x = cx + ex * hw + c * b, y = cy + ey * hh + sn * b;
    if (i) p.lineTo(x, y); else p.moveTo(x, y);
  }
  p.closePath();
  return p;
}
/** [800] Пухнасте коло (помпон): радіус з легкими горбиками. */
function fluffBall(x, y, rr, n = 11, amp = 0.09) {
  const p = new Path2D();
  for (let i = 0; i <= 72; i++) {
    const th = (i / 72) * Math.PI * 2, k = rr * (1 + amp * Math.cos(th * n) * 0.5 + amp * 0.5), px = x + Math.cos(th) * k, py = y + Math.sin(th) * k;
    if (i) p.lineTo(px, py); else p.moveTo(px, py);
  }
  p.closePath();
  return p;
}

/** Шапка Санти в частках r: конус із заломом праворуч, пухнасте хутро, пухнастий помпон на кінчику (pom — пружина, u). */
function santa(ctx, h) {
  if (h.a <= 0.01) return;
  const r = h.r, base = ctx.globalAlpha;
  ctx.save(); ctx.globalAlpha = base * h.a;
  ctx.translate(h.x, h.y); ctx.rotate(h.tilt); ctx.translate(h.ox, h.oy); ctx.scale(h.sx, h.sy); ctx.rotate(h.rot); ctx.scale(r, r);
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W;
  // конус: від хутра вгору, кінчик звисає праворуч до помпона
  const cone = new Path2D("M-0.52 0C-0.48 -0.54 -0.18 -0.97 0.2 -0.98C0.5 -0.98 0.72 -0.74 0.7 -0.38C0.6 -0.5 0.47 -0.58 0.33 -0.56C0.42 -0.42 0.52 -0.22 0.52 0Z");
  const g = ctx.createLinearGradient(-0.4, -0.9, 0.5, 0); g.addColorStop(0, XMAS_COL.RED_HI); g.addColorStop(0.35, XMAS_COL.RED); g.addColorStop(1, XMAS_COL.RED_D);
  ctx.fillStyle = g; ctx.fill(cone);
  // складка на заломі — тінь, що робить шапку м'якою (не пластиковою)
  ctx.save(); ctx.clip(cone);
  ctx.fillStyle = "rgba(120,10,40,0.28)"; ctx.beginPath(); ctx.moveTo(0.33, -0.56); ctx.quadraticCurveTo(0.2, -0.62, 0.06, -0.5); ctx.quadraticCurveTo(0.26, -0.48, 0.42, -0.3); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.stroke(cone);
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 0.04;                     // відблиск по лівому схилу
  ctx.beginPath(); ctx.moveTo(-0.38, -0.14); ctx.quadraticCurveTo(-0.32, -0.58, -0.04, -0.84); ctx.stroke();
  // хутро — пухнаста «капсула» з горбиками по всьому краю
  const fur = fluffPath(-0.66, -0.1, 0.66, 0.17, 14, 0.035);
  const fg = ctx.createLinearGradient(0, -0.12, 0, 0.18); fg.addColorStop(0, "#FFFFFF"); fg.addColorStop(0.55, XMAS_COL.FUR); fg.addColorStop(1, XMAS_COL.FUR_SH);
  ctx.fillStyle = fg; ctx.fill(fur);
  ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W; ctx.stroke(fur);
  ctx.strokeStyle = "rgba(111,231,250,.5)"; ctx.lineWidth = 0.03;                        // світло Бліпа знизу на хутрі (як на крисах відьминого)
  ctx.beginPath(); ctx.moveTo(-0.52, 0.17); ctx.quadraticCurveTo(0, 0.22, 0.52, 0.17); ctx.stroke();
  // [800] гілочка остролиста на хутрі ліворуч: два листки й три ягідки
  ctx.save(); ctx.translate(-0.36, 0.02); ctx.rotate(-0.15);
  const leaf = new Path2D("M0 0C0.05 -0.06 0.12 -0.05 0.16 -0.09C0.17 -0.05 0.21 -0.03 0.25 -0.04C0.22 0 0.24 0.03 0.27 0.05C0.2 0.06 0.13 0.07 0.06 0.05C0.04 0.03 0.02 0.02 0 0Z");
  for (const [sx, rot] of [[1, -0.1], [-1, 0.1]]) {
    ctx.save(); ctx.scale(sx, 1); ctx.rotate(rot);
    ctx.fillStyle = "#2E9E5B"; ctx.fill(leaf); ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W * 0.8; ctx.stroke(leaf);
    ctx.strokeStyle = "rgba(200,255,210,0.55)"; ctx.lineWidth = 0.015; ctx.beginPath(); ctx.moveTo(0.02, 0.01); ctx.lineTo(0.22, 0.01); ctx.stroke();
    ctx.restore();
  }
  for (const [bx, by] of [[-0.035, -0.02], [0.035, -0.025], [0, 0.03]]) {
    ctx.fillStyle = "#E8304A"; ctx.beginPath(); ctx.arc(bx, by, 0.042, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W * 0.7; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.beginPath(); ctx.arc(bx - 0.013, by - 0.014, 0.012, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // помпон — пружина (у біт), пухнастий
  const [px, py, pr] = COSTUME.SANTA.POM, qy = py + h.pom / r;
  const pom = fluffBall(px, qy, pr);
  const pg = ctx.createRadialGradient(px - pr * 0.35, qy - pr * 0.4, pr * 0.1, px, qy, pr * 1.1);
  pg.addColorStop(0, "#FFFFFF"); pg.addColorStop(0.65, XMAS_COL.FUR); pg.addColorStop(1, XMAS_COL.FUR_SH);
  ctx.fillStyle = pg; ctx.fill(pom);
  ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W; ctx.stroke(pom);
  ctx.restore();
}

/** Кінець шарфа від точки кріплення (0, 0) вниз: довжина l, ширина w, дві світлі смужки й бахрома; fill — барва полотна. */
function scarfEnd(ctx, l, w, fill, fringe) {
  const p = new Path2D(`M${-w / 2} 0L${w / 2} 0L${w / 2 + 0.025} ${l}L${-w / 2 + 0.025} ${l}Z`);
  ctx.fillStyle = fill; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = XMAS_COL.FUR; for (const k of [0.56, 0.74]) ctx.fillRect(-w, l * k, w * 2, 0.05);
  ctx.strokeStyle = "rgba(90,8,30,0.16)"; ctx.lineWidth = 0.02;                         // в'язка: вертикальні рубчики (ледь — не штрихкод)
  ctx.beginPath(); for (let x = -w / 2 + 0.06; x < w / 2; x += 0.06) { ctx.moveTo(x, 0); ctx.lineTo(x + 0.025, l); } ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W; ctx.stroke(p);
  ctx.strokeStyle = fill; ctx.lineWidth = 0.035;                                        // бахрома
  ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = -w / 2 + 0.03 + 0.025 + (i * (w - 0.05)) / 4; ctx.moveTo(x, l); ctx.lineTo(x + 0.008, l + fringe); } ctx.stroke();
}

/** [800] Шарф у просторі тіла (тисне й крутиться з Бліпом): товста в'язана смуга з двома світлими смужками й рубчиками, вузол праворуч
 *  спереду, два кінці (передній гойдається, задній — коротший, відхилений назовні). */
function scarf(ctx, s) {
  if (s.a <= 0.01) return;
  const r = s.r, C = COSTUME.SCARF, base = ctx.globalAlpha;
  ctx.save(); ctx.globalAlpha = base * s.a;
  ctx.translate(s.x, s.y); ctx.rotate(s.tilt); ctx.scale(s.sx, s.sy); ctx.scale(r, r);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  // задній кінець — за смугою
  const [ux, uy, ul, uw, ua] = C.TAIL2;
  ctx.save(); ctx.translate(ux, uy); ctx.rotate(ua + s.swing * 0.6); scarfEnd(ctx, ul, uw, XMAS_COL.RED_D, C.FRINGE); ctx.restore();
  // смуга — обрізана кулею трохи ширшою за тіло (в'язане «обгортає»)
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 1.04, 0, Math.PI * 2); ctx.clip();
  const H = C.HALF, band = new Path2D(`M${-H} ${C.TOP}Q0 ${C.TOP + 2 * C.TOP_B} ${H} ${C.TOP}L${H} ${C.BOT}Q0 ${C.BOT + 2 * C.BOT_B} ${-H} ${C.BOT}Z`);
  const g = ctx.createLinearGradient(-1, 0, 1, 0); g.addColorStop(0, XMAS_COL.RED_D); g.addColorStop(0.3, XMAS_COL.RED); g.addColorStop(0.62, XMAS_COL.RED); g.addColorStop(1, XMAS_COL.RED_D);
  ctx.fillStyle = g; ctx.fill(band);
  ctx.save(); ctx.clip(band);
  const curve = (k, lw, col) => {                                                        // лінія вздовж смуги на частці k її товщини
    const y = C.TOP + (C.BOT - C.TOP) * k, b = C.TOP_B + (C.BOT_B - C.TOP_B) * k;
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-H, y); ctx.quadraticCurveTo(0, y + 2 * b, H, y); ctx.stroke();
  };
  curve(0.3, 0.05, XMAS_COL.FUR); curve(0.7, 0.05, XMAS_COL.FUR);
  ctx.strokeStyle = "rgba(90,8,30,0.17)"; ctx.lineWidth = 0.022;                         // в'язка: рубчики «ялинкою» поперек смуги (ледь)
  ctx.beginPath();
  for (let x = -0.96; x <= 0.96; x += 0.11) {
    const off = C.TOP_B * (1 - (x / H) * (x / H)) * 1, y0 = C.TOP + off, y1 = C.BOT + off, m = (y0 + y1) / 2;
    ctx.moveTo(x - 0.022, y0); ctx.lineTo(x + 0.01, m); ctx.lineTo(x - 0.022, y1);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-H, C.TOP, 2 * H, 0.05);        // світло згори (від шапки неба)
  ctx.restore();
  ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W; ctx.stroke(band);
  ctx.restore();
  // передній кінець — гойдається
  const [tx, ty, tl, tw] = C.TAIL;
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(s.swing); scarfEnd(ctx, tl, tw, XMAS_COL.RED, C.FRINGE); ctx.restore();
  // вузол
  const [kx, ky, kr] = C.KNOT, knot = new Path2D();
  knot.ellipse(kx, ky, kr * 1.1, kr * 0.9, -0.2, 0, Math.PI * 2);
  const kg = ctx.createRadialGradient(kx - kr * 0.4, ky - kr * 0.4, kr * 0.1, kx, ky, kr * 1.2); kg.addColorStop(0, XMAS_COL.RED_HI); kg.addColorStop(0.5, XMAS_COL.RED); kg.addColorStop(1, XMAS_COL.RED_D);
  ctx.fillStyle = kg; ctx.fill(knot);
  ctx.save(); ctx.clip(knot); ctx.fillStyle = XMAS_COL.FUR; ctx.fillRect(kx - kr * 2, ky - 0.02, kr * 4, 0.045); ctx.restore();
  ctx.strokeStyle = XMAS_COL.INK; ctx.lineWidth = INK_W; ctx.stroke(knot);
  ctx.restore();
}


/** Рух костюма (makeCostumeRig прототипу, частини Бліпа сайту): f — { x, y, r, sx, sy, tilt (°), beat 0..1, bt (с біту), bpm, reduced, crownA, cx, restY }. */
export function makeXmasRig(rnd = Math.random) {
  const S = { lastT: null, hist: [], pom: { p: 0, v: 0 }, tail: { p: 0, v: 0 }, snow: [] };
  const yAt = (t, lag, y) => {
    const want = t - lag, H = S.hist;
    for (let i = H.length - 1; i > 0; i--) {
      if (H[i - 1][0] <= want) { const [t0, y0] = H[i - 1], [t1, y1] = H[i]; return t1 > t0 ? y0 + (y1 - y0) * clamp((want - t0) / (t1 - t0)) : y1; }
    }
    return H.length ? H[0][1] : y;
  };
  const spring = (s, target, k, c, dt, max) => { s.v += (k * (target - s.p) - c * s.v) * dt; s.p = clamp(s.p + s.v * dt, -max, max); return s.p; };
  return {
    tap(t, f) {
      if (f.reduced) return;
      const T = COSTUME.TAP_SNOW, r = f.r;
      S.snow = S.snow.filter((s) => t - s.t < T.LIFE);
      for (let i = 0; i < T.N; i++) S.snow.push({ t: t + i * 0.05, dx: (i - (T.N - 1) / 2) * T.SPREAD * r / (T.N / 2) + (rnd() - 0.5) * 0.12 * r, ph: rnd() * TAU, s: 0.8 + rnd() * 0.4, rot: rnd() * TAU });
    },
    step(t, f) {
      const r = f.r, reduced = !!f.reduced, sx = f.sx || 1, sy = f.sy || 1, tilt = 0;
      const dt = S.lastT == null ? 0 : clamp(t - S.lastT, 0, 0.05); S.lastT = t;
      S.hist.push([t, f.y]); while (S.hist.length > 2 && S.hist[1][0] < t - 0.25) S.hist.shift();
      const H = COSTUME.HAT, lagY = yAt(t, H.LAG, f.y), crownOff = 1 - clamp(f.crownA || 0);
      const lift = reduced ? 0 : clamp((f.y - lagY) * H.LIFT_K, 0, H.LIFT * r);
      const Z = COSTUME.SANTA, sway = reduced ? 0 : Math.sin(t * Z.SWAY_W) * Z.SWAY;
      const pom = reduced ? 0 : spring(S.pom, -(f.y - lagY) * Z.POM_LAG - Z.POM_BEAT * r * (f.beat || 0), Z.POM_K, Z.POM_C, dt, Z.POM_MAX * r);
      const C = COSTUME.SCARF;
      const swing = reduced ? 0 : spring(S.tail, clamp((f.y - lagY) * C.SWING_LAG, -C.SWING_MAX, C.SWING_MAX) + Math.sin(t * 1.6) * C.IDLE, C.SWING_K, C.SWING_C, dt, C.SWING_MAX);
      const F = COSTUME.FLAKE, beatLen = 60 / (f.bpm || 104), th = reduced ? 0.6 : (TAU * (f.bt == null ? t : f.bt)) / (beatLen * F.BEATS), s = Math.sin(th);
      const P = {
        santa: { x: f.x, y: f.y, tilt, ox: r * Z.X * sx, oy: r * Z.Y * sy - lift, sx, sy, rot: Z.ROT + sway, r, a: crownOff, pom },
        scarf: { x: f.x, y: f.y, tilt, sx, sy, r, swing, a: 1 },
        flake: { x: f.x + Math.cos(th) * F.RX * r, y: f.y + F.DY * r + s * F.RY * r, s: F.S * r * (0.9 + 0.1 * s), rot: reduced ? 0 : t * F.SPIN, back: s < 0, a: reduced ? F.REDUCED_A : 1 },
        snow: [],
      };
      if (!reduced) {
        const T = COSTUME.TAP_SNOW, cx = f.cx == null ? f.x : f.cx, restY = f.restY == null ? f.y : f.restY;
        S.snow = S.snow.filter((q) => t - q.t < T.LIFE);
        for (const q of S.snow) {
          const k = (t - q.t) / T.LIFE; if (k < 0) continue;
          P.snow.push({ x: cx + q.dx + Math.sin(k * 5 + q.ph) * T.DRIFT * r, y: restY + T.FROM * r + k * T.FALL * r, s: T.S * r * q.s, rot: q.rot + k * 2, a: Math.sin(Math.PI * clamp(k * 1.15)) });
        }
      }
      return P;
    },
  };
}
/** За тілом (до Бліпа): сніжинка, коли вона позаду. */
export function xmasBack(ctx, P) { if (P.flake.back) flake(ctx, P.flake.x, P.flake.y, P.flake.s, P.flake.rot, P.flake.a); }
/** Поверх Бліпа: шарф, шапка, сніжинка спереду, сніг на тап. */
export function xmasFront(ctx, P) {
  scarf(ctx, P.scarf); santa(ctx, P.santa);
  if (!P.flake.back) flake(ctx, P.flake.x, P.flake.y, P.flake.s, P.flake.rot, P.flake.a);
  for (const q of P.snow) flake(ctx, q.x, q.y, q.s, q.rot, q.a);
}
