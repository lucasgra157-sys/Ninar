import type {
  AnimalPalette,
  CompanionKey,
  CreatureSpecies,
  CreatureVariant,
  UnicornConfig,
  UnicornPalette,
} from './types';
import { drawSpark, P, rgba, strokeP, TAU, withRot } from './utils';

/* ==================== UNICÓRNIO (original) ==================== */
interface ManeChunk {
  p: Path2D;
  m: 'm1' | 'm2' | 'm3';
  y0: number;
  y1: number;
  op?: number;
}
interface LegDef {
  hip: [number, number];
  knee: [number, number];
  dl: number;
  far: number;
  upP: Path2D;
  lowP: Path2D;
  hoofP: Path2D;
  lnP?: Path2D;
}

const U_TAIL: ManeChunk[] = [
  { p: P('M130 140 Q60 150 25 235 Q70 205 125 190Z'), m: 'm3', y0: 140, y1: 235 },
  { p: P('M130 138 Q50 120 10 190 Q60 165 125 175Z'), m: 'm2', y0: 118, y1: 190 },
  { p: P('M132 134 Q70 85 30 135 Q75 120 128 158Z'), m: 'm1', y0: 85, y1: 158 },
  { p: P('M132 146 Q85 190 70 270 Q110 225 130 195Z'), m: 'm1', y0: 146, y1: 270, op: 0.9 },
];
const U_MANE: ManeChunk[] = [
  { p: P('M350 50 Q298 44 276 100 Q312 86 346 100Z'), m: 'm1', y0: 44, y1: 100 },
  { p: P('M352 66 Q308 84 296 146 Q330 120 354 118Z'), m: 'm2', y0: 66, y1: 146 },
  { p: P('M358 84 Q326 120 322 178 Q356 146 368 112Z'), m: 'm3', y0: 84, y1: 178 },
  { p: P('M348 44 Q326 20 300 30 Q318 48 348 62Z'), m: 'm2', y0: 20, y1: 62 },
];
const U_LEGS: LegDef[] = [
  {
    hip: [300, 185], knee: [300, 250], dl: -1.2, far: 1,
    upP: P('M284 180 Q280 225 290 252 L312 252 Q320 215 318 180Z'),
    lowP: P('M291 250 L293 302 L311 302 L311 250Z'),
    hoofP: P('M291 300 h20 v9 q-10 3 -20 0z'),
  },
  {
    hip: [150, 185], knee: [150, 250], dl: 0, far: 1,
    upP: P('M134 180 Q128 225 140 252 L162 252 Q170 215 168 180Z'),
    lowP: P('M141 250 L143 302 L161 302 L161 250Z'),
    hoofP: P('M141 300 h20 v9 q-10 3 -20 0z'),
  },
  {
    hip: [318, 185], knee: [318, 250], dl: 0, far: 0,
    upP: P('M300 180 Q296 225 306 252 L330 252 Q338 215 334 180Z'),
    lowP: P('M308 250 L310 302 L329 302 L329 250Z'),
    hoofP: P('M308 300 h21 v9 q-10 3 -21 0z'),
    lnP: P('M308 266 h21'),
  },
  {
    hip: [166, 185], knee: [166, 250], dl: -1.2, far: 0,
    upP: P('M148 180 Q142 225 154 252 L178 252 Q186 215 182 180Z'),
    lowP: P('M156 250 L158 302 L177 302 L177 250Z'),
    hoofP: P('M156 300 h21 v9 q-10 3 -21 0z'),
    lnP: P('M156 266 h21'),
  },
];

const U_PATHS = {
  body: P('M112 168 Q120 120 215 118 Q318 116 340 165 Q348 232 262 236 Q190 242 130 232 Q104 214 112 168Z'),
  d1: P('M126 200 Q215 228 328 196'),
  d2: P('M140 150 Q215 128 310 148'),
  d3: P('M150 215 Q215 232 290 218'),
  starD: P('M170 170 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z'),
  moonD: P('M200 190 a14 14 0 1 0 8 -22 a11 11 0 1 1 -8 22z'),
  neck: P('M282 150 Q300 92 336 52 L378 82 Q376 128 346 176 L305 205Z'),
  neckD: P('M300 140 Q322 100 346 76'),
  head: P('M338 62 Q356 34 392 44 Q424 58 428 92 Q432 114 412 120 Q384 128 364 112 Q340 96 338 62Z'),
  muzzle: P('M400 112 Q424 112 428 94 Q428 124 394 124Z'),
  ear: P('M346 56 L350 20 L368 48Z'),
  earIn: P('M352 50 L354 32 L362 48Z'),
  forelock: P('M364 50 Q392 36 408 56 Q386 48 368 62Z'),
  hornP: P('M366 48 L394 -26 L384 54Z'),
  hornL: P('M368 40 L388 30 M371 28 L389 20 M374 16 L391 8 M378 3 L393 -4 M383 -10 L394 -15'),
  lash: P('M376 72 Q387 62 399 72'),
  lashL: P('M377 71 l-6 -3 M382 66 l-4 -6 M389 64 l-1 -7 M396 67 l3 -6'),
  mouth: P('M408 110 Q416 114 424 108'),
  wing: [
    P('M300 152 Q252 128 200 128 Q232 152 248 176 Q272 158 300 162Z'),
    P('M300 148 Q258 106 214 78 Q238 122 250 158 Q274 138 300 154Z'),
    P('M302 144 Q280 88 250 44 Q258 104 262 150 Q282 132 302 150Z'),
  ],
  spk: [
    P('M410 -10 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z'),
    P('M362 -14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z'),
    P('M420 -36 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z'),
  ],
};

function mg(
  g: CanvasRenderingContext2D,
  key: 'm1' | 'm2' | 'm3',
  y0: number,
  y1: number,
  u: UnicornPalette
): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, u[`u${key}a`]);
  gr.addColorStop(1, u[`u${key}b`]);
  return gr;
}

function drawWing(
  g: CanvasRenderingContext2D,
  u: UnicornPalette,
  paths: Path2D[],
  scale: number,
  flip: boolean,
  alpha: number,
  tint: boolean
): void {
  g.save();
  g.globalAlpha = alpha;
  g.translate(300, 150);
  g.scale(scale * (flip ? -1 : 1), scale);
  g.translate(-300, -150);
  paths.forEach((pd, i) => {
    const gr = g.createLinearGradient(200, 40, 310, 180);
    gr.addColorStop(0, tint ? u.ufar : u.ub1);
    const key = (`um${(i % 3) + 1}a`) as keyof UnicornPalette;
    gr.addColorStop(1, tint ? u.ufar : u[key]);
    g.fillStyle = gr;
    g.fill(pd);
    g.save();
    g.globalAlpha = alpha * 0.5;
    strokeP(g, pd, u.uline, 1.2);
    g.restore();
  });
  g.restore();
}

export function drawUnicorn(
  g: CanvasRenderingContext2D,
  t: number,
  u: UnicornPalette,
  uc: UnicornConfig
): void {
  const fly = !!uc.fly;
  const chibi = !!uc.chibi;
  const p24 = (t % 2.4) / 2.4;
  const pm5 = (t % 5) / 5;
  const tailA = 1 - 6 * Math.cos(TAU * p24);
  const headA = 0.5 - 2.5 * Math.cos(TAU * p24);
  const maneA = -2 * Math.cos(TAU * pm5);
  const bobA = fly ? 13 : 7.6;
  const bobP = fly ? 4.2 : 6;
  const bobS = -bobA * Math.sin(Math.PI * ((t % bobP) / bobP));
  const bodyY = fly ? 0 : -3.8 * Math.abs(Math.sin(TAU * ((t % 1.2) / 1.2)));
  const flap = 13 * Math.sin(TAU * (t / 2.6));
  const bg = (() => {
    const gr = g.createLinearGradient(112, 116, 348, 242);
    gr.addColorStop(0, u.ub1);
    gr.addColorStop(0.6, u.ub2);
    gr.addColorStop(1, u.ub3);
    return gr;
  })();

  function leg(L: LegDef) {
    const tt = t + L.dl;
    const pl = (((tt % 2.4) + 2.4) % 2.4) / 2.4;
    let a1: number;
    let kang: number;
    if (fly) {
      a1 = -7 * Math.cos(TAU * pl);
      kang = 8 + 5 * Math.sin(TAU * pl);
    } else {
      a1 = -22 * Math.cos(TAU * pl);
      kang = pl < 0.55 ? -34 * Math.sin((Math.PI * pl) / 0.55) : 0;
    }
    g.save();
    if (chibi) {
      g.translate(L.hip[0], L.hip[1]);
      g.scale(1, 0.8);
      g.translate(-L.hip[0], -L.hip[1]);
    }
    withRot(g, L.hip[0], L.hip[1], a1, () => {
      g.fillStyle = L.far ? u.ufar : bg;
      g.fill(L.upP);
      withRot(g, L.knee[0], L.knee[1], kang, () => {
        g.fillStyle = L.far ? u.ufar : u.uhead2;
        g.fill(L.lowP);
        g.fillStyle = L.far ? u.uhoof2 : u.uhoof;
        g.fill(L.hoofP);
        if (L.lnP) strokeP(g, L.lnP, u.uline, 1.5);
      });
    });
    g.restore();
  }

  g.save();
  g.save();
  g.globalAlpha = fly ? 0.22 : 0.5;
  g.fillStyle = '#0a1f19';
  g.beginPath();
  g.ellipse(225, 314, fly ? 140 : 190, fly ? 7 : 11, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bobS + (chibi ? 6 : 0));
  if (chibi) {
    g.translate(230, 300);
    g.scale(0.85, 0.85);
    g.translate(-230, -300);
  }
  if (uc.wings) {
    g.save();
    withRot(g, 300, 150, -flap * 0.7, () => drawWing(g, u, U_PATHS.wing, 0.92, false, 0.95, true));
    g.restore();
  }
  withRot(g, 128, 150, tailA, () => {
    U_TAIL.forEach((o) => {
      g.save();
      if (o.op) g.globalAlpha = o.op;
      if (uc.glowMane) {
        g.shadowColor = u[`u${o.m}b`];
        g.shadowBlur = 12;
      }
      g.fillStyle = mg(g, o.m, o.y0, o.y1, u);
      g.fill(o.p);
      g.restore();
    });
  });

  leg(U_LEGS[0]);
  leg(U_LEGS[1]);

  g.save();
  g.translate(0, bodyY);
  if (chibi) {
    g.translate(225, 190);
    g.scale(0.97, 0.95);
    g.translate(-225, -190);
  }
  g.save();
  g.globalAlpha = 0.7;
  g.translate(-3, 4);
  g.fillStyle = u.ublush;
  g.fill(U_PATHS.body);
  g.restore();
  g.fillStyle = bg;
  g.fill(U_PATHS.body);
  strokeP(g, U_PATHS.d1, u.ub3, 2, [3, 4]);
  g.save();
  g.globalAlpha = 0.8;
  strokeP(g, U_PATHS.d2, u.ublush, 2);
  g.restore();
  strokeP(g, U_PATHS.d3, u.uline, 1.5);
  g.save();
  g.globalAlpha = 0.22;
  g.fillStyle = u.ublush;
  g.beginPath();
  g.ellipse(270, 185, 28, 20, 0, 0, TAU);
  g.fill();
  g.restore();
  g.fillStyle = u.uhoof;
  g.fill(U_PATHS.starD);
  g.save();
  g.globalAlpha = 0.85;
  g.translate(-20, 8);
  g.scale(0.8, 0.8);
  g.fillStyle = u.uhoof;
  g.fill(U_PATHS.moonD);
  g.restore();

  if (uc.freckles) {
    [
      [232, 168],
      [252, 182],
      [212, 192],
      [268, 158],
      [196, 172],
    ].forEach((f, i) => {
      const al = 0.4 + 0.6 * (0.5 - 0.5 * Math.cos(TAU * (((t + i * 0.7) % 4) / 4)));
      drawSpark(g, f[0], f[1], 9, u.uhoof, al);
    });
  }
  if (uc.crystals) {
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = '#ffffff';
    [
      [176, 150, 16],
      [214, 138, 12],
      [256, 142, 14],
    ].forEach((c) => {
      g.beginPath();
      g.moveTo(c[0], c[1] - c[2]);
      g.lineTo(c[0] + c[2] * 0.5, c[1]);
      g.lineTo(c[0], c[1] + c[2] * 0.5);
      g.lineTo(c[0] - c[2] * 0.5, c[1]);
      g.closePath();
      g.fill();
    });
    g.restore();
  }
  g.fillStyle = bg;
  g.fill(U_PATHS.neck);
  strokeP(g, U_PATHS.neckD, u.uline, 1.5, [3, 3]);

  const hs = chibi ? 1.3 : 1;
  g.save();
  if (chibi) {
    g.translate(348, 118);
    g.scale(hs, hs);
    g.translate(-348, -118);
  }
  withRot(g, 340, 90, headA, () => {
    withRot(g, 352, 60, maneA, () => {
      U_MANE.forEach((o) => {
        g.save();
        if (uc.glowMane) {
          g.shadowColor = u[`u${o.m}b`];
          g.shadowBlur = 14;
        }
        g.fillStyle = mg(g, o.m, o.y0, o.y1, u);
        g.fill(o.p);
        g.restore();
      });
      if (uc.crystals) {
        g.save();
        g.globalAlpha = 0.75;
        g.fillStyle = '#ffffff';
        [
          [326, 74, 12],
          [340, 112, 10],
          [348, 150, 9],
        ].forEach((c) => {
          g.beginPath();
          g.moveTo(c[0], c[1] - c[2]);
          g.lineTo(c[0] + c[2] * 0.5, c[1]);
          g.lineTo(c[0], c[1] + c[2] * 0.6);
          g.lineTo(c[0] - c[2] * 0.5, c[1]);
          g.closePath();
          g.fill();
        });
        g.restore();
      }
    });
    g.fillStyle = u.uhead;
    g.fill(U_PATHS.head);
    g.fillStyle = u.ublush;
    g.fill(U_PATHS.muzzle);
    g.fillStyle = u.uhead2;
    g.fill(U_PATHS.ear);
    g.fillStyle = u.ublush;
    g.fill(U_PATHS.earIn);
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(386, 76, 9, 7, 0, 0, TAU);
    g.fill();
    g.fillStyle = u.ueye;
    g.beginPath();
    g.arc(388, 77, 5.2, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(390, 75, 1.8, 0, TAU);
    g.fill();
    strokeP(g, U_PATHS.lash, u.ueye, 2.6);
    strokeP(g, U_PATHS.lashL, u.ueye, 1.6);
    g.save();
    g.globalAlpha = 0.6;
    g.fillStyle = u.ublush;
    g.beginPath();
    g.arc(374, 98, 9, 0, TAU);
    g.fill();
    g.restore();
    g.fillStyle = u.unostril;
    g.beginPath();
    g.arc(419, 98, 2, 0, TAU);
    g.fill();
    strokeP(g, U_PATHS.mouth, u.unostril, 1.8);
    g.fillStyle = mg(g, 'm1', 36, 62, u);
    g.fill(U_PATHS.forelock);
    if (uc.crown) {
      const fls: [number, number, number, string][] = [
        [352, 42, 7, u.um1a],
        [368, 32, 6, u.um2a],
        [344, 58, 5.5, u.um3a],
        [382, 30, 5, u.um1b],
      ];
      fls.forEach((f, i) => {
        g.save();
        g.translate(f[0], f[1] + Math.sin(TAU * (t / 4 + i * 0.2)) * 1.2);
        g.fillStyle = f[3];
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * TAU;
          g.beginPath();
          g.ellipse(
            Math.cos(a) * f[2] * 0.72,
            Math.sin(a) * f[2] * 0.72,
            f[2] * 0.62,
            f[2] * 0.42,
            a,
            0,
            TAU
          );
          g.fill();
        }
        g.fillStyle = u.uhn2;
        g.beginPath();
        g.arc(0, 0, f[2] * 0.42, 0, TAU);
        g.fill();
        g.restore();
      });
    }
    const glow = 4 + 13 * (0.5 - 0.5 * Math.cos(TAU * ((t % 3) / 3)));
    g.save();
    g.shadowColor = uc.crystals ? '#cfeaff' : '#ffe9a0';
    g.shadowBlur = glow;
    const hgg = g.createLinearGradient(0, 54, 0, -26);
    hgg.addColorStop(0, u.uhn1);
    hgg.addColorStop(1, u.uhn2);
    g.fillStyle = hgg;
    g.fill(U_PATHS.hornP);
    g.restore();
    strokeP(g, U_PATHS.hornL, u.uhoof2, 2.2);
    if (uc.crystals) {
      g.save();
      g.globalAlpha = 0.55;
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(372, 44);
      g.lineTo(388, -14);
      g.lineTo(382, 48);
      g.closePath();
      g.fill();
      g.restore();
    }
    U_PATHS.spk.forEach((sp, i) => {
      const al = 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(TAU * (((t + i) % 5) / 5)));
      g.save();
      g.globalAlpha = al;
      g.fillStyle = '#ffe9a0';
      g.fill(sp);
      g.restore();
    });
  });
  g.restore();
  g.restore();

  leg(U_LEGS[2]);
  leg(U_LEGS[3]);

  if (uc.wings) {
    g.save();
    withRot(g, 300, 150, flap, () => drawWing(g, u, U_PATHS.wing, 1, false, 1, false));
    g.restore();
  }
  if (uc.butterflies) {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.55 + i * 2.1;
      const bx = 180 + Math.cos(a) * 150 + i * 30;
      const by = 60 + Math.sin(a * 1.35 + i) * 70;
      const wf = Math.abs(Math.sin(t * 9 + i * 2));
      g.save();
      g.translate(bx, by);
      g.fillStyle = [u.um1a, u.um2a, u.um3a][i];
      g.globalAlpha = 0.92;
      g.beginPath();
      g.ellipse(-6, -1, 8 * wf + 1.5, 6, -0.5, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(6, -1, 8 * wf + 1.5, 6, 0.5, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = u.ueye;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(0, 5);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}

/* ==================== HELPERS PARA NOVAS CRIATURAS ==================== */
function bodyGrad(
  g: CanvasRenderingContext2D,
  p: AnimalPalette,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, p.body1);
  gr.addColorStop(0.55, p.body2);
  gr.addColorStop(1, p.body3);
  return gr;
}

function accGrad(
  g: CanvasRenderingContext2D,
  a: string,
  b: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  return gr;
}

function drawSleepyEye(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  eyeColor: string,
  t: number,
  rx = 8.5,
  ry = 6.5
): void {
  const blink = (t % 5.4) > 5.15;
  if (blink) {
    g.strokeStyle = eyeColor;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y + 1, rx * 0.85, 0.15, Math.PI - 0.15);
    g.stroke();
    return;
  }
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
  g.fillStyle = eyeColor;
  g.beginPath();
  g.arc(x + 1.4, y + 0.6, ry * 0.72, 0, TAU);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(x + 3, y - 1.5, ry * 0.25, 0, TAU);
  g.fill();
  g.strokeStyle = eyeColor;
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - rx * 1.05, y - 2);
  g.quadraticCurveTo(x, y - ry * 1.55, x + rx * 1.05, y - 1.5);
  g.stroke();
}

/* ==================== 2. DRAGÃOZINHO ==================== */
export function drawDragon(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 120, 110, 340, 240);
  const p24 = (t % 2.4) / 2.4;
  const bob = -7 * Math.sin(Math.PI * ((t % 3.6) / 3.6));
  const flap = 18 * Math.sin(TAU * (t / 2.4));
  const tailWave = 8 * Math.sin(TAU * (t / 2.6));
  const headA = 1.5 - 2.5 * Math.cos(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.42;
  g.fillStyle = '#09181c';
  g.beginPath();
  g.ellipse(225, 314, 178, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  const drawDragonWing = (isBack: boolean) => {
    g.save();
    withRot(g, 268, 154, isBack ? -flap * 0.7 - 8 : flap, () => {
      if (isBack) {
        g.translate(10, -8);
        g.scale(0.9, 0.9);
      }
      g.fillStyle = isBack
        ? p.far
        : accGrad(g, rgba(p.accent1a, 0.92), rgba(p.accent2b, 0.88), 160, 40, 290, 175);
      g.beginPath();
      g.moveTo(268, 152);
      g.quadraticCurveTo(222, 68, 150, 46);
      g.quadraticCurveTo(174, 92, 166, 126);
      g.quadraticCurveTo(192, 124, 196, 158);
      g.quadraticCurveTo(226, 144, 236, 176);
      g.quadraticCurveTo(254, 158, 268, 162);
      g.closePath();
      g.fill();

      g.strokeStyle = isBack ? p.far : p.accent1b;
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(268, 152);
      g.quadraticCurveTo(220, 74, 150, 46);
      g.moveTo(240, 106);
      g.quadraticCurveTo(196, 108, 166, 126);
      g.moveTo(246, 124);
      g.quadraticCurveTo(212, 134, 196, 158);
      g.stroke();
    });
    g.restore();
  };

  drawDragonWing(true);

  /* Cauda sinuosa com pontas dorsais e coração luminoso */
  g.save();
  withRot(g, 130, 190, tailWave, () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(142, 178);
    g.bezierCurveTo(85, 198, 56, 250, 22, 202);
    g.bezierCurveTo(6, 178, 34, 152, 46, 168);
    g.bezierCurveTo(34, 178, 32, 202, 54, 210);
    g.bezierCurveTo(82, 218, 102, 180, 144, 212);
    g.closePath();
    g.fill();

    /* cristas da cauda */
    g.fillStyle = p.accent1a;
    [
      [114, 186, -0.3],
      [92, 200, -0.5],
      [68, 214, -0.9],
    ].forEach((sp) => {
      g.save();
      g.translate(sp[0], sp[1]);
      g.rotate(sp[2]);
      g.beginPath();
      g.moveTo(-7, 0);
      g.lineTo(0, -14);
      g.lineTo(7, 0);
      g.closePath();
      g.fill();
      g.restore();
    });

    /* ponta brilhante */
    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 12;
    g.fillStyle = p.accent1a;
    g.beginPath();
    g.moveTo(46, 168);
    g.lineTo(26, 154);
    g.lineTo(36, 178);
    g.lineTo(54, 176);
    g.closePath();
    g.fill();
    g.restore();
  });
  g.restore();

  const dragonLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -16 * Math.cos(TAU * pl);
    const kang = pl < 0.55 ? -24 * Math.sin((Math.PI * pl) / 0.55) : 0;
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.ellipse(hx, hy + 28, 16, 32, 0, 0, TAU);
      g.fill();
      withRot(g, hx, hy + 56, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.beginPath();
        g.ellipse(hx + 2, hy + 78, 11, 24, 0, 0, TAU);
        g.fill();
        g.fillStyle = p.belly;
        g.beginPath();
        g.ellipse(hx + 7, hy + 100, 15, 7.5, 0, 0, TAU);
        g.fill();
        g.fillStyle = p.accent1a;
        for (let c = 0; c < 3; c++) {
          g.beginPath();
          g.arc(hx + 16 + c * 3, hy + 101, 2.2, 0, TAU);
          g.fill();
        }
      });
    });
  };

  dragonLeg(292, 200, -1.2, true);
  dragonLeg(162, 200, 0, true);

  /* Corpo e barriguinha com gomos */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(225, 192, 102, 54, -0.05, 0, TAU);
  g.fill();

  /* Cristas dorsais */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 140, 120, 320, 160);
  [
    [152, 154, -0.4],
    [176, 144, -0.25],
    [202, 138, -0.1],
    [228, 138, 0.05],
    [254, 142, 0.2],
  ].forEach((sp) => {
    g.save();
    g.translate(sp[0], sp[1]);
    g.rotate(sp[2]);
    g.beginPath();
    g.moveTo(-9, 6);
    g.lineTo(0, -14);
    g.lineTo(9, 6);
    g.closePath();
    g.fill();
    g.restore();
  });

  /* Placas da barriga */
  g.save();
  g.beginPath();
  g.ellipse(225, 192, 102, 54, -0.05, 0, TAU);
  g.clip();
  g.fillStyle = p.belly;
  g.beginPath();
  g.ellipse(234, 224, 92, 34, -0.05, 0, TAU);
  g.fill();
  g.strokeStyle = rgba(p.body3, 0.25);
  g.lineWidth = 2;
  for (let x = 165; x <= 300; x += 22) {
    g.beginPath();
    g.moveTo(x, 198);
    g.quadraticCurveTo(x + 6, 224, x - 2, 248);
    g.stroke();
  }
  g.restore();

  /* Pescoço e Cabeça */
  withRot(g, 304, 154, headA, () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(286, 166);
    g.quadraticCurveTo(304, 108, 336, 78);
    g.lineTo(366, 98);
    g.quadraticCurveTo(344, 144, 320, 194);
    g.closePath();
    g.fill();

    /* Barriga no pescoço */
    g.fillStyle = p.belly;
    g.beginPath();
    g.moveTo(318, 188);
    g.quadraticCurveTo(342, 142, 364, 104);
    g.lineTo(352, 98);
    g.quadraticCurveTo(332, 134, 308, 178);
    g.closePath();
    g.fill();

    /* Chifres curvos */
    g.fillStyle = accGrad(g, p.accent1b, p.accent1a, 340, 20, 360, 64);
    g.beginPath();
    g.moveTo(342, 58);
    g.quadraticCurveTo(324, 22, 302, 28);
    g.quadraticCurveTo(324, 42, 332, 66);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(356, 56);
    g.quadraticCurveTo(348, 18, 328, 18);
    g.quadraticCurveTo(342, 36, 346, 60);
    g.closePath();
    g.fill();

    /* Orelha-barbatana */
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 320, 58, 355, 92);
    g.beginPath();
    g.moveTo(342, 72);
    g.quadraticCurveTo(304, 62, 294, 84);
    g.quadraticCurveTo(314, 90, 338, 86);
    g.closePath();
    g.fill();

    /* Cabeça arredondada e focinho suave */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(332, 64);
    g.quadraticCurveTo(354, 44, 386, 56);
    g.quadraticCurveTo(426, 68, 428, 94);
    g.quadraticCurveTo(426, 118, 392, 120);
    g.quadraticCurveTo(352, 122, 334, 96);
    g.closePath();
    g.fill();

    /* Bochecha rosada & sorriso */
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.ellipse(370, 98, 10, 7, 0, 0, TAU);
    g.fill();
    g.restore();

    drawSleepyEye(g, 376, 78, p.eye, t, 8.5, 6.8);

    g.fillStyle = p.detail;
    g.beginPath();
    g.arc(416, 86, 2.3, 0, TAU);
    g.fill();
    g.strokeStyle = p.eye;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(398, 106);
    g.quadraticCurveTo(410, 110, 422, 102);
    g.stroke();

    /* Baforada suave de estrelinhas */
    const puffP = (t % 4.5) / 4.5;
    if (puffP < 0.65) {
      const a = Math.sin((puffP / 0.65) * Math.PI);
      const px = 426 + puffP * 42;
      const py = 84 - puffP * 24;
      g.save();
      g.globalAlpha = a * 0.75;
      g.fillStyle = p.glow1;
      g.shadowColor = p.glow1;
      g.shadowBlur = 10;
      g.beginPath();
      g.arc(px, py, 3 + puffP * 5, 0, TAU);
      g.fill();
      drawSpark(g, px + 8, py - 8, 9, p.glow2, a);
      g.restore();
    }
  });

  dragonLeg(308, 200, 0, false);
  dragonLeg(178, 200, -1.2, false);
  drawDragonWing(false);

  /* Pequenas brasas de luz ao redor */
  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.35 + i * 0.25) % 1);
    const sx = 120 + i * 75 + Math.sin(t * 1.4 + i) * 16;
    const sy = 250 - ph * 110;
    drawSpark(g, sx, sy, 8, i % 2 ? p.glow1 : p.glow2, Math.sin(ph * Math.PI) * 0.85);
  }
  g.restore();
}

/* ==================== 3. FÊNIX ==================== */
export function drawPhoenix(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const hoverY = -12 * Math.sin(TAU * (t / 3.4));
  const flap = 22 * Math.sin(TAU * (t / 2.2));

  g.save();
  g.save();
  g.globalAlpha = 0.28;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(225, 314, 118, 7, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY - 26);

  /* Fitas da cauda ondulantes */
  [
    { dy: -10, amp: 24, ph: 0, col1: p.accent1a, col2: p.accent1b, w: 12 },
    { dy: 4, amp: 28, ph: 1.2, col1: p.accent2a, col2: p.accent2b, w: 14 },
    { dy: 16, amp: 20, ph: 2.3, col1: p.accent3a, col2: p.accent3b, w: 10 },
  ].forEach((rib) => {
    const w1 = Math.sin(t * 2.4 + rib.ph) * rib.amp;
    const w2 = Math.cos(t * 2.4 + rib.ph) * rib.amp;
    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 10;
    g.strokeStyle = accGrad(g, rib.col1, rib.col2, 10, 140, 210, 240);
    g.lineWidth = rib.w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(196, 186 + rib.dy);
    g.bezierCurveTo(136, 198 + w1, 82, 168 + w2, 24, 192 + rib.dy + w1 * 0.7);
    g.stroke();

    /* olho brilhante na ponta da pena */
    const tx = 24;
    const ty = 192 + rib.dy + w1 * 0.7;
    g.fillStyle = p.glow1;
    g.beginPath();
    g.ellipse(tx, ty, 11, 6.5, -0.2, 0, TAU);
    g.fill();
    g.fillStyle = rib.col2;
    g.beginPath();
    g.arc(tx, ty, 3.2, 0, TAU);
    g.fill();
    g.restore();
  });

  const drawPhoenixWing = (isBack: boolean) => {
    g.save();
    withRot(g, 266, 152, isBack ? -flap * 0.72 - 12 : flap, () => {
      if (isBack) {
        g.translate(10, -8);
        g.scale(0.88, 0.88);
      }
      const feathers = [
        'M266 154 Q202 88 122 50 Q168 112 204 150 Q238 148 266 158Z',
        'M264 160 Q204 118 134 102 Q178 146 218 168Z',
        'M260 166 Q216 146 164 152 Q204 176 244 178Z',
      ];
      feathers.forEach((d, idx) => {
        const pd = P(d);
        g.fillStyle = isBack
          ? p.far
          : accGrad(
              g,
              [p.accent1a, p.accent2a, p.accent3a][idx],
              [p.accent1b, p.accent2b, p.accent3b][idx],
              130,
              50,
              270,
              180
            );
        if (!isBack) {
          g.shadowColor = p.glow2;
          g.shadowBlur = 10;
        }
        g.fill(pd);
        g.shadowBlur = 0;
        strokeP(g, pd, isBack ? p.far : p.line, 1.3);
      });
    });
    g.restore();
  };

  drawPhoenixWing(true);

  /* Corpo elegante de ave */
  const bg = bodyGrad(g, p, 180, 120, 320, 230);
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(244, 182, 68, 42, -0.25, 0, TAU);
  g.fill();

  /* Peito luminoso */
  g.fillStyle = p.belly;
  g.beginPath();
  g.ellipse(268, 192, 42, 26, -0.25, 0, TAU);
  g.fill();

  /* Patinhas douradas recolhidas */
  g.strokeStyle = p.detail;
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(222, 222);
  g.lineTo(208, 240);
  g.moveTo(240, 224);
  g.lineTo(226, 242);
  g.stroke();

  /* Pescoço e Cabeça */
  withRot(g, 286, 152, 2 * Math.sin(t * 2), () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(266, 168);
    g.quadraticCurveTo(286, 114, 322, 86);
    g.lineTo(348, 104);
    g.quadraticCurveTo(324, 148, 294, 192);
    g.closePath();
    g.fill();

    /* Crista de 3 plumas */
    [
      'M324 72 Q290 36 254 46 Q288 64 318 82Z',
      'M332 68 Q308 26 276 26 Q304 52 326 78Z',
      'M340 70 Q328 36 306 24 Q324 52 336 78Z',
    ].forEach((d, idx) => {
      g.fillStyle = accGrad(g, p.glow1, idx % 2 ? p.accent2b : p.accent1b, 260, 24, 340, 82);
      g.fill(P(d));
    });

    /* Cabeça */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(344, 88, 30, 24, 0, 0, TAU);
    g.fill();

    /* Bico curvo dourado */
    g.fillStyle = p.detail;
    g.beginPath();
    g.moveTo(368, 82);
    g.quadraticCurveTo(394, 84, 396, 98);
    g.quadraticCurveTo(378, 96, 366, 94);
    g.closePath();
    g.fill();

    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(348, 98, 7, 0, TAU);
    g.fill();
    g.restore();

    drawSleepyEye(g, 352, 84, p.eye, t, 7.5, 6);
  });

  drawPhoenixWing(false);

  /* Centelhas douradas subindo */
  for (let i = 0; i < 6; i++) {
    const ph = ((t * 0.4 + i * 0.17) % 1);
    const sx = 60 + i * 58 + Math.sin(t * 2 + i) * 18;
    const sy = 220 - ph * 130;
    drawSpark(g, sx, sy, 7 + (i % 3) * 2, i % 2 ? p.glow1 : p.glow2, Math.sin(ph * Math.PI) * 0.9);
  }
  g.restore();
}

/* ==================== 4. RAPOSA CELESTIAL (Kitsune) ==================== */
export function drawFox(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 120, 120, 340, 240);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6 * Math.sin(Math.PI * ((t % 3.2) / 3.2));
  const headA = 1 - 2.2 * Math.cos(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#091418';
  g.beginPath();
  g.ellipse(225, 314, 174, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Leque de 5 caudas felpudas luminosas */
  const tailConfigs = [
    { ang: -38, sc: 0.9, ph: 0.0, colA: p.accent3a, colB: p.accent3b },
    { ang: -18, sc: 1.0, ph: 0.7, colA: p.accent2a, colB: p.accent2b },
    { ang: 4, sc: 1.06, ph: 1.4, colA: p.accent1a, colB: p.accent1b },
    { ang: 24, sc: 0.95, ph: 2.1, colA: p.accent2a, colB: p.accent2b },
    { ang: 42, sc: 0.85, ph: 2.8, colA: p.accent3a, colB: p.accent3b },
  ];
  tailConfigs.forEach((tc) => {
    const sw = 5.5 * Math.sin(t * 2.1 + tc.ph);
    withRot(g, 146, 182, tc.ang + sw, () => {
      g.save();
      g.translate(146, 182);
      g.scale(tc.sc, tc.sc);
      g.translate(-146, -182);
      g.fillStyle = accGrad(g, tc.colA, tc.colB, 40, 110, 146, 185);
      g.beginPath();
      g.moveTo(146, 182);
      g.bezierCurveTo(96, 134, 42, 132, 24, 166);
      g.bezierCurveTo(44, 198, 98, 206, 146, 188);
      g.closePath();
      g.fill();

      /* Ponta brilhante da cauda */
      g.save();
      g.shadowColor = p.glow1;
      g.shadowBlur = 10;
      g.fillStyle = p.belly;
      g.beginPath();
      g.ellipse(38, 168, 16, 11, -0.2, 0, TAU);
      g.fill();
      g.restore();
      g.restore();
    });
  });

  const foxLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -20 * Math.cos(TAU * pl);
    const kang = pl < 0.55 ? -28 * Math.sin((Math.PI * pl) / 0.55) : 0;
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.moveTo(hx - 12, hy);
      g.quadraticCurveTo(hx - 14, hy + 34, hx - 7, hy + 56);
      g.lineTo(hx + 7, hy + 56);
      g.quadraticCurveTo(hx + 14, hy + 30, hx + 12, hy);
      g.closePath();
      g.fill();
      withRot(g, hx, hy + 56, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.fillRect(hx - 6, hy + 54, 12, 42);
        g.fillStyle = far ? p.body3 : p.detail;
        g.beginPath();
        g.ellipse(hx + 3, hy + 98, 10, 6, 0, 0, TAU);
        g.fill();
      });
    });
  };

  foxLeg(294, 200, -1.2, true);
  foxLeg(170, 200, 0, true);

  /* Corpo esguio de raposa */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(234, 190, 92, 42, -0.04, 0, TAU);
  g.fill();

  /* Gola fofa no peito */
  g.fillStyle = p.belly;
  g.beginPath();
  g.moveTo(286, 152);
  g.quadraticCurveTo(334, 166, 324, 212);
  g.quadraticCurveTo(298, 232, 276, 212);
  g.quadraticCurveTo(284, 180, 286, 152);
  g.closePath();
  g.fill();

  /* Espiral celestial no flanco */
  g.save();
  g.globalAlpha = 0.7;
  g.strokeStyle = p.glow1;
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(198, 188, 14, 0, Math.PI * 1.65);
  g.stroke();
  g.restore();

  /* Pescoço e Cabeça de raposa */
  withRot(g, 308, 152, headA, () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(286, 162);
    g.quadraticCurveTo(304, 114, 330, 82);
    g.lineTo(364, 100);
    g.quadraticCurveTo(346, 144, 324, 178);
    g.closePath();
    g.fill();

    /* Orelha de trás */
    g.fillStyle = p.far;
    g.beginPath();
    g.moveTo(338, 66);
    g.lineTo(332, 22);
    g.lineTo(360, 56);
    g.closePath();
    g.fill();

    /* Cabeça + focinho fino */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(324, 72);
    g.quadraticCurveTo(348, 48, 384, 62);
    g.quadraticCurveTo(418, 78, 434, 96);
    g.quadraticCurveTo(418, 114, 382, 114);
    g.quadraticCurveTo(340, 116, 324, 90);
    g.closePath();
    g.fill();

    /* Bochecha clara da raposa */
    g.fillStyle = p.belly;
    g.beginPath();
    g.moveTo(346, 98);
    g.quadraticCurveTo(384, 90, 428, 98);
    g.quadraticCurveTo(404, 116, 362, 114);
    g.closePath();
    g.fill();

    /* Orelha da frente */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(322, 72);
    g.lineTo(312, 20);
    g.lineTo(350, 58);
    g.closePath();
    g.fill();
    g.fillStyle = p.blush;
    g.beginPath();
    g.moveTo(324, 66);
    g.lineTo(318, 32);
    g.lineTo(344, 58);
    g.closePath();
    g.fill();

    /* Narizinho + olho sereno */
    g.fillStyle = p.detail;
    g.beginPath();
    g.arc(432, 95, 4.2, 0, TAU);
    g.fill();

    drawSleepyEye(g, 376, 82, p.eye, t, 8, 5.5);

    /* Joia mística na testa */
    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 8;
    g.fillStyle = p.glow1;
    g.beginPath();
    g.arc(364, 64, 4, 0, TAU);
    g.fill();
    g.restore();
  });

  foxLeg(308, 200, 0, false);
  foxLeg(186, 200, -1.2, false);

  /* Foguinhos fátuos (kitsunebi) flutuando */
  for (let i = 0; i < 3; i++) {
    const a = t * 0.9 + i * 2.1;
    const fx = 92 + Math.cos(a) * 62;
    const fy = 128 + Math.sin(a * 1.4) * 34;
    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 14;
    g.fillStyle = i % 2 ? p.glow1 : p.glow2;
    g.beginPath();
    g.moveTo(fx, fy - 12);
    g.quadraticCurveTo(fx + 9, fy, fx, fy + 8);
    g.quadraticCurveTo(fx - 9, fy, fx, fy - 12);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(fx, fy + 1, 3, 0, TAU);
    g.fill();
    g.restore();
  }
  g.restore();
}

/* ==================== 5. CERVO MÍSTICO ==================== */
export function drawStag(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 120, 110, 340, 230);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6.5 * Math.sin(Math.PI * ((t % 4.2) / 4.2));
  const headA = 0.8 - 2 * Math.cos(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#091814';
  g.beginPath();
  g.ellipse(225, 314, 178, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Rabinho fofo de cervo */
  withRot(g, 134, 162, 6 * Math.sin(t * 3), () => {
    g.fillStyle = p.belly;
    g.beginPath();
    g.ellipse(122, 160, 16, 10, -0.5, 0, TAU);
    g.fill();
  });

  const stagLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -20 * Math.cos(TAU * pl);
    const kang = pl < 0.55 ? -30 * Math.sin((Math.PI * pl) / 0.55) : 0;
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.moveTo(hx - 11, hy);
      g.lineTo(hx - 6, hy + 56);
      g.lineTo(hx + 7, hy + 56);
      g.lineTo(hx + 12, hy);
      g.closePath();
      g.fill();
      withRot(g, hx, hy + 56, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.fillRect(hx - 5, hy + 55, 10, 48);
        g.fillStyle = p.detail;
        g.fillRect(hx - 5, hy + 102, 10, 8);
      });
    });
  };

  stagLeg(292, 198, -1.2, true);
  stagLeg(162, 198, 0, true);

  /* Corpo elegante */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(228, 178, 96, 46, -0.04, 0, TAU);
  g.fill();

  /* Pintinhas luminosas de cervo */
  g.save();
  g.globalAlpha = 0.7;
  g.fillStyle = p.belly;
  [
    [176, 168, 4.5],
    [194, 158, 3.8],
    [206, 174, 4.2],
    [224, 164, 3.6],
    [164, 182, 3.2],
  ].forEach((d) => {
    g.beginPath();
    g.arc(d[0], d[1], d[2], 0, TAU);
    g.fill();
  });
  g.restore();

  /* Juba / colar de musgo ou folhagem no peito */
  g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 270, 140, 326, 215);
  g.beginPath();
  g.moveTo(286, 140);
  g.quadraticCurveTo(334, 158, 322, 206);
  g.quadraticCurveTo(298, 224, 276, 204);
  g.closePath();
  g.fill();

  /* Pescoço esguio, Cabeça e Galhada Florida */
  withRot(g, 304, 146, headA, () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(284, 156);
    g.quadraticCurveTo(304, 96, 336, 62);
    g.lineTo(366, 82);
    g.quadraticCurveTo(346, 128, 318, 176);
    g.closePath();
    g.fill();

    /* Galhada (esquerda/fundo + direita/frente) */
    const drawAntler = (ox: number, oy: number, back: boolean) => {
      g.save();
      g.translate(ox, oy);
      if (back) g.scale(0.88, 0.92);
      g.strokeStyle = back ? p.far : p.accent1b;
      g.lineWidth = 5;
      g.lineCap = 'round';
      if (!back) {
        g.shadowColor = p.glow1;
        g.shadowBlur = 10;
      }
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-18, -46, -54, -74);
      g.moveTo(-16, -34);
      g.quadraticCurveTo(-2, -62, 10, -82);
      g.moveTo(-36, -56);
      g.quadraticCurveTo(-34, -84, -22, -98);
      g.moveTo(-42, -64);
      g.quadraticCurveTo(-72, -66, -86, -54);
      g.stroke();

      /* Florzinhas e lanternas nas hastes */
      if (!back) {
        g.shadowBlur = 0;
        const blooms: [number, number, string][] = [
          [-54, -74, p.accent3a],
          [10, -82, p.accent1a],
          [-22, -98, p.accent3b],
        ];
        blooms.forEach((b) => {
          g.fillStyle = b[2];
          g.beginPath();
          g.arc(b[0], b[1], 6, 0, TAU);
          g.fill();
        });
        /* Lanterninha pendurada oscilando */
        const sw = Math.sin(t * 2.2) * 3;
        g.strokeStyle = p.line;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(-66, -63);
        g.lineTo(-66 + sw, -40);
        g.stroke();
        g.save();
        g.shadowColor = p.glow1;
        g.shadowBlur = 14;
        g.fillStyle = p.glow1;
        g.beginPath();
        g.arc(-66 + sw, -36, 5.5, 0, TAU);
        g.fill();
        g.restore();
      }
      g.restore();
    };

    drawAntler(358, 56, true);
    drawAntler(342, 58, false);

    /* Orelha */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(324, 66, 20, 8, -0.5, 0, TAU);
    g.fill();
    g.fillStyle = p.blush;
    g.beginPath();
    g.ellipse(324, 67, 13, 4.5, -0.5, 0, TAU);
    g.fill();

    /* Cabeça */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(332, 62);
    g.quadraticCurveTo(354, 42, 386, 56);
    g.quadraticCurveTo(418, 72, 422, 92);
    g.quadraticCurveTo(416, 110, 386, 110);
    g.quadraticCurveTo(348, 108, 332, 82);
    g.closePath();
    g.fill();

    g.fillStyle = p.detail;
    g.beginPath();
    g.arc(418, 90, 4, 0, TAU);
    g.fill();

    drawSleepyEye(g, 376, 76, p.eye, t, 8, 6);

    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(366, 92, 7.5, 0, TAU);
    g.fill();
    g.restore();
  });

  stagLeg(308, 198, 0, false);
  stagLeg(178, 198, -1.2, false);
  g.restore();
}

/* ==================== 6. CORUJA LUNAR ==================== */
export function drawOwl(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const hoverY = -12 * Math.sin(TAU * (t / 3.2));
  const flap = 22 * Math.sin(TAU * (t / 2.4));

  g.save();
  g.save();
  g.globalAlpha = 0.28;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(230, 314, 112, 7, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY - 24);

  /* Leque da cauda */
  g.fillStyle = accGrad(g, p.body2, p.body3, 140, 210, 200, 260);
  g.beginPath();
  g.moveTo(190, 204);
  g.lineTo(132, 232);
  g.quadraticCurveTo(148, 256, 194, 240);
  g.closePath();
  g.fill();

  const drawOwlWing = (isBack: boolean) => {
    g.save();
    withRot(g, 240, 148, isBack ? -flap * 0.7 - 12 : flap, () => {
      if (isBack) {
        g.translate(10, -8);
        g.scale(0.9, 0.9);
      }
      g.fillStyle = isBack
        ? p.far
        : accGrad(g, p.body1, p.accent1b, 110, 70, 250, 190);
      g.beginPath();
      g.moveTo(240, 148);
      g.quadraticCurveTo(188, 66, 102, 74);
      g.quadraticCurveTo(116, 118, 134, 134);
      g.quadraticCurveTo(126, 152, 150, 162);
      g.quadraticCurveTo(162, 178, 196, 178);
      g.quadraticCurveTo(220, 174, 240, 164);
      g.closePath();
      g.fill();
      if (!isBack) {
        g.strokeStyle = p.line;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(210, 134);
        g.quadraticCurveTo(168, 108, 128, 104);
        g.moveTo(206, 148);
        g.quadraticCurveTo(172, 136, 144, 140);
        g.stroke();
      }
    });
    g.restore();
  };

  drawOwlWing(true);

  /* Corpo rechonchudo de coruja */
  const bg = bodyGrad(g, p, 180, 100, 280, 240);
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(234, 186, 56, 62, 0.12, 0, TAU);
  g.fill();

  /* Peito claro com marquinhas lunares */
  g.fillStyle = p.belly;
  g.beginPath();
  g.ellipse(246, 194, 38, 46, 0.12, 0, TAU);
  g.fill();
  g.strokeStyle = rgba(p.body3, 0.35);
  g.lineWidth = 2;
  [
    [234, 182],
    [252, 184],
    [242, 202],
    [260, 204],
    [236, 218],
  ].forEach((m) => {
    g.beginPath();
    g.arc(m[0], m[1], 6, 0.2, Math.PI - 0.2);
    g.stroke();
  });

  /* Patinhas */
  g.fillStyle = p.accent2b;
  g.beginPath();
  g.ellipse(226, 248, 10, 5, 0, 0, TAU);
  g.ellipse(252, 248, 10, 5, 0, 0, TAU);
  g.fill();

  /* Cabeça redonda + disco facial + tufos de orelha */
  withRot(g, 246, 120, 2.5 * Math.sin(t * 1.8), () => {
    /* Tufos das orelhas */
    g.fillStyle = p.body2;
    g.beginPath();
    g.moveTo(212, 92);
    g.quadraticCurveTo(188, 56, 174, 54);
    g.quadraticCurveTo(192, 78, 204, 104);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(272, 88);
    g.quadraticCurveTo(294, 54, 308, 56);
    g.quadraticCurveTo(292, 78, 280, 102);
    g.closePath();
    g.fill();

    /* Cabeça */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(246, 114, 48, 40, 0, 0, TAU);
    g.fill();

    /* Disco facial em coração */
    g.fillStyle = p.belly;
    g.beginPath();
    g.ellipse(234, 116, 20, 22, 0, 0, TAU);
    g.ellipse(264, 116, 20, 22, 0, 0, TAU);
    g.fill();

    /* Olhos grandes e luminosos com piscada */
    const blink = (t % 5.6) > 5.35;
    [234, 264].forEach((ex) => {
      if (blink) {
        g.strokeStyle = p.detail;
        g.lineWidth = 2.8;
        g.beginPath();
        g.arc(ex, 116, 9, 0.1, Math.PI - 0.1);
        g.stroke();
      } else {
        g.save();
        g.shadowColor = p.glow1;
        g.shadowBlur = 10;
        g.fillStyle = p.eye;
        g.beginPath();
        g.arc(ex, 116, 11, 0, TAU);
        g.fill();
        g.restore();
        g.fillStyle = '#1b1636';
        g.beginPath();
        g.arc(ex + 1, 116, 6.2, 0, TAU);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(ex + 3, 113, 2.5, 0, TAU);
        g.fill();
      }
    });

    /* Biquinho */
    g.fillStyle = p.accent2b;
    g.beginPath();
    g.moveTo(245, 118);
    g.lineTo(255, 118);
    g.lineTo(250, 130);
    g.closePath();
    g.fill();

    /* Bochechas */
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(220, 128, 6, 0, TAU);
    g.arc(278, 128, 6, 0, TAU);
    g.fill();
    g.restore();

    /* Lua crescente na testa */
    g.fillStyle = p.glow1;
    g.beginPath();
    g.arc(249, 94, 6, 0.6, TAU - 0.6);
    g.arc(252, 94, 4.5, TAU - 0.6, 0.6, true);
    g.fill();
  });

  drawOwlWing(false);

  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.3 + i * 0.25) % 1);
    drawSpark(
      g,
      120 + i * 56,
      210 - ph * 100,
      9,
      i % 2 ? p.glow1 : p.glow2,
      Math.sin(ph * Math.PI) * 0.85
    );
  }
  g.restore();
}

/* ==================== 7. LOBO ESTELAR ==================== */
export function drawWolf(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 115, 120, 345, 240);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6.5 * Math.sin(Math.PI * ((t % 4.0) / 4.0));
  const headA = 1 - 2.2 * Math.cos(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#091418';
  g.beginPath();
  g.ellipse(225, 314, 184, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Fitas de aurora nos ombros */
  for (let r = 0; r < 2; r++) {
    const w = 16 * Math.sin(t * 1.9 + r * 1.5);
    g.save();
    g.globalAlpha = 0.55;
    g.shadowColor = p.glow1;
    g.shadowBlur = 12;
    g.strokeStyle = accGrad(g, p.glow1, p.accent2b, 90, 90, 290, 180);
    g.lineWidth = r ? 6 : 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(286, 152 + r * 14);
    g.bezierCurveTo(212, 104 + w, 146, 168 - w, 62, 134 + w * 0.5);
    g.stroke();
    g.restore();
  }

  /* Cauda espessa */
  withRot(g, 136, 174, 5 * Math.sin(t * 2.1), () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(140, 168);
    g.bezierCurveTo(86, 156, 36, 198, 28, 240);
    g.bezierCurveTo(64, 244, 114, 216, 140, 190);
    g.closePath();
    g.fill();
    g.fillStyle = p.belly;
    g.beginPath();
    g.ellipse(44, 228, 16, 10, -0.6, 0, TAU);
    g.fill();
  });

  const wolfLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -20 * Math.cos(TAU * pl);
    const kang = pl < 0.55 ? -28 * Math.sin((Math.PI * pl) / 0.55) : 0;
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.moveTo(hx - 14, hy);
      g.lineTo(hx - 8, hy + 58);
      g.lineTo(hx + 10, hy + 58);
      g.lineTo(hx + 16, hy);
      g.closePath();
      g.fill();
      withRot(g, hx, hy + 58, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.fillRect(hx - 7, hy + 56, 14, 42);
        g.fillStyle = p.belly;
        g.beginPath();
        g.ellipse(hx + 4, hy + 100, 12, 7, 0, 0, TAU);
        g.fill();
      });
    });
  };

  wolfLeg(294, 198, -1.2, true);
  wolfLeg(162, 198, 0, true);

  /* Corpo lupino */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(228, 182, 98, 48, -0.04, 0, TAU);
  g.fill();

  /* Juba espessa no peito/ombros */
  g.fillStyle = p.belly;
  g.beginPath();
  g.moveTo(278, 134);
  g.lineTo(318, 144);
  g.lineTo(334, 178);
  g.lineTo(314, 212);
  g.lineTo(294, 198);
  g.lineTo(280, 216);
  g.lineTo(268, 180);
  g.closePath();
  g.fill();

  /* Constelação no flanco */
  g.save();
  g.globalAlpha = 0.75;
  g.strokeStyle = p.glow1;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(176, 174);
  g.lineTo(194, 164);
  g.lineTo(212, 180);
  g.lineTo(196, 194);
  g.stroke();
  [
    [176, 174],
    [194, 164],
    [212, 180],
    [196, 194],
  ].forEach((pt) => drawSpark(g, pt[0], pt[1], 7, p.glow1, 0.9));
  g.restore();

  /* Pescoço e Cabeça */
  withRot(g, 306, 144, headA, () => {
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(280, 152);
    g.quadraticCurveTo(304, 96, 336, 62);
    g.lineTo(372, 86);
    g.quadraticCurveTo(352, 132, 324, 172);
    g.closePath();
    g.fill();

    /* Orelha trás */
    g.fillStyle = p.far;
    g.beginPath();
    g.moveTo(342, 60);
    g.lineTo(342, 22);
    g.lineTo(366, 52);
    g.closePath();
    g.fill();

    /* Cabeça + focinho nobre */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(324, 68);
    g.quadraticCurveTo(352, 46, 386, 58);
    g.quadraticCurveTo(426, 74, 434, 94);
    g.quadraticCurveTo(422, 114, 386, 114);
    g.quadraticCurveTo(344, 114, 324, 88);
    g.closePath();
    g.fill();

    /* Orelha frente */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(328, 66);
    g.lineTo(324, 20);
    g.lineTo(356, 54);
    g.closePath();
    g.fill();
    g.fillStyle = p.blush;
    g.beginPath();
    g.moveTo(332, 62);
    g.lineTo(329, 32);
    g.lineTo(350, 56);
    g.closePath();
    g.fill();

    g.fillStyle = p.detail;
    g.beginPath();
    g.arc(431, 92, 4.5, 0, TAU);
    g.fill();

    drawSleepyEye(g, 378, 78, p.eye, t, 8, 5.8);

    /* Lua na testa */
    g.fillStyle = p.glow1;
    g.beginPath();
    g.arc(366, 60, 5.5, 0.5, TAU - 0.5);
    g.arc(369, 60, 4, TAU - 0.5, 0.5, true);
    g.fill();
  });

  wolfLeg(308, 198, 0, false);
  wolfLeg(178, 198, -1.2, false);
  g.restore();
}

/* ==================== 8. BALEIA CELESTE ==================== */
export function drawWhale(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const swimY = -12 * Math.sin(TAU * (t / 4.2));
  const tailPitch = 14 * Math.sin(TAU * (t / 2.8));
  const finWave = 10 * Math.sin(TAU * (t / 2.8) + 0.8);

  g.save();
  g.save();
  g.globalAlpha = 0.25;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(225, 314, 165, 8, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, swimY - 18);

  /* Nadadeira distante */
  withRot(g, 286, 208, -finWave * 0.7, () => {
    g.fillStyle = p.far;
    g.beginPath();
    g.moveTo(286, 204);
    g.quadraticCurveTo(260, 250, 224, 260);
    g.quadraticCurveTo(262, 232, 272, 202);
    g.closePath();
    g.fill();
  });

  /* Cauda da baleia */
  withRot(g, 118, 174, tailPitch, () => {
    const bg = bodyGrad(g, p, 30, 120, 140, 210);
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(132, 166);
    g.quadraticCurveTo(86, 174, 60, 178);
    g.quadraticCurveTo(40, 134, 16, 124);
    g.quadraticCurveTo(36, 162, 46, 178);
    g.quadraticCurveTo(28, 204, 18, 228);
    g.quadraticCurveTo(46, 212, 62, 190);
    g.quadraticCurveTo(90, 194, 134, 192);
    g.closePath();
    g.fill();
  });

  /* Corpo arqueado majestoso */
  const bg = bodyGrad(g, p, 120, 100, 410, 225);
  g.fillStyle = bg;
  g.beginPath();
  g.moveTo(124, 178);
  g.bezierCurveTo(164, 114, 294, 96, 386, 138);
  g.bezierCurveTo(426, 156, 434, 196, 404, 212);
  g.bezierCurveTo(334, 240, 202, 228, 124, 184);
  g.closePath();
  g.fill();

  /* Barriga clara com sulcos suaves */
  g.save();
  g.beginPath();
  g.moveTo(124, 178);
  g.bezierCurveTo(164, 114, 294, 96, 386, 138);
  g.bezierCurveTo(426, 156, 434, 196, 404, 212);
  g.bezierCurveTo(334, 240, 202, 228, 124, 184);
  g.closePath();
  g.clip();

  g.fillStyle = p.belly;
  g.beginPath();
  g.moveTo(156, 196);
  g.quadraticCurveTo(288, 182, 420, 192);
  g.lineTo(420, 246);
  g.lineTo(156, 246);
  g.closePath();
  g.fill();

  g.strokeStyle = rgba(p.body2, 0.3);
  g.lineWidth = 2;
  for (let y = 202; y <= 220; y += 8) {
    g.beginPath();
    g.moveTo(220, y);
    g.quadraticCurveTo(320, y - 6, 408, y + 2);
    g.stroke();
  }
  g.restore();

  /* Constelação bioluminescente nas costas */
  g.save();
  g.globalAlpha = 0.8;
  g.strokeStyle = p.glow1;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(206, 152);
  g.lineTo(240, 140);
  g.lineTo(276, 148);
  g.lineTo(310, 138);
  g.stroke();
  [
    [206, 152],
    [240, 140],
    [276, 148],
    [310, 138],
    [258, 166],
  ].forEach((pt, i) => {
    const al = 0.4 + 0.6 * (0.5 - 0.5 * Math.cos(TAU * (((t + i * 0.6) % 3) / 3)));
    drawSpark(g, pt[0], pt[1], 8, p.glow1, al);
  });
  g.restore();

  /* Olhinho doce & sorriso */
  drawSleepyEye(g, 376, 174, p.eye, t, 8, 6);
  g.save();
  g.globalAlpha = 0.55;
  g.fillStyle = p.blush;
  g.beginPath();
  g.arc(362, 188, 8, 0, TAU);
  g.fill();
  g.restore();
  g.strokeStyle = p.eye;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(392, 198);
  g.quadraticCurveTo(408, 202, 418, 190);
  g.stroke();

  /* Nadadeira peitoral da frente */
  withRot(g, 294, 202, finWave, () => {
    g.fillStyle = accGrad(g, p.body1, p.accent2b, 220, 200, 300, 268);
    g.beginPath();
    g.moveTo(298, 198);
    g.quadraticCurveTo(266, 256, 218, 272);
    g.quadraticCurveTo(260, 232, 274, 198);
    g.closePath();
    g.fill();
  });

  /* Esguicho de poeira estelar */
  for (let i = 0; i < 6; i++) {
    const ph = ((t * 0.45 + i * 0.16) % 1);
    const side = i % 2 ? 1 : -1;
    const sx = 352 + side * ph * 38;
    const sy = 124 - Math.sin(ph * Math.PI) * 54 + ph * 14;
    const al = Math.sin(ph * Math.PI) * 0.9;
    drawSpark(g, sx, sy, 8 + (i % 2) * 3, i % 2 ? p.glow1 : p.glow2, al);
  }
  g.restore();
}

/* ==================== 9. CENTAURO ==================== */
export function drawCentaur(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 110, 140, 340, 260);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6 * Math.sin(Math.PI * ((t % 3.6) / 3.6));
  const headA = 1 - 2 * Math.cos(TAU * p24);
  const tailA = 2 - 6 * Math.cos(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#091418';
  g.beginPath();
  g.ellipse(225, 314, 184, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Cauda equina ondulante */
  withRot(g, 134, 174, tailA, () => {
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 30, 150, 134, 240);
    g.beginPath();
    g.moveTo(136, 170);
    g.bezierCurveTo(76, 164, 42, 206, 26, 256);
    g.quadraticCurveTo(76, 236, 128, 198);
    g.closePath();
    g.fill();
  });

  const horseLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -20 * Math.cos(TAU * pl);
    const kang = pl < 0.55 ? -30 * Math.sin((Math.PI * pl) / 0.55) : 0;
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.moveTo(hx - 13, hy);
      g.lineTo(hx - 8, hy + 56);
      g.lineTo(hx + 8, hy + 56);
      g.lineTo(hx + 14, hy);
      g.closePath();
      g.fill();
      withRot(g, hx, hy + 56, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.fillRect(hx - 7, hy + 54, 14, 46);
        g.fillStyle = p.accent2b;
        g.fillRect(hx - 7, hy + 98, 14, 10);
      });
    });
  };

  horseLeg(288, 198, -1.2, true);
  horseLeg(158, 198, 0, true);

  /* Corpo equino */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(224, 184, 96, 46, -0.02, 0, TAU);
  g.fill();

  /* Capa estrelada esvoaçante nas costas */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 140, 100, 290, 195);
  g.beginPath();
  g.moveTo(274, 106);
  g.quadraticCurveTo(212, 126 + Math.sin(t * 2.2) * 8, 146, 152 + Math.cos(t * 2.2) * 8);
  g.quadraticCurveTo(192, 186, 266, 168);
  g.closePath();
  g.fill();

  /* Tronco superior, braços e arco lunar */
  withRot(g, 286, 154, headA, () => {
    /* Tronco + túnica */
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 260, 88, 314, 166);
    g.beginPath();
    g.moveTo(266, 160);
    g.lineTo(270, 96);
    g.quadraticCurveTo(288, 86, 308, 96);
    g.lineTo(312, 160);
    g.closePath();
    g.fill();

    /* Faixa dourada no peito */
    g.strokeStyle = p.accent2a;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(272, 98);
    g.lineTo(310, 152);
    g.stroke();

    /* Braço esquerdo segurando o arco */
    g.strokeStyle = p.belly;
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(304, 104);
    g.quadraticCurveTo(334, 114, 358, 106);
    g.stroke();

    /* Arco lunar luminoso */
    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 10;
    g.strokeStyle = p.accent2a;
    g.lineWidth = 4.5;
    g.beginPath();
    g.arc(336, 104, 40, -1.15, 1.15);
    g.stroke();
    g.strokeStyle = rgba(p.glow2, 0.7);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(352, 68);
    g.lineTo(352, 140);
    g.stroke();
    g.restore();

    /* Cabeça & cabelos longos */
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 240, 32, 294, 110);
    g.beginPath();
    g.moveTo(278, 48);
    g.quadraticCurveTo(246, 62, 242, 104 + Math.sin(t * 2) * 4);
    g.quadraticCurveTo(264, 98, 280, 82);
    g.closePath();
    g.fill();

    g.fillStyle = p.belly;
    g.beginPath();
    g.ellipse(292, 62, 22, 25, 0, 0, TAU);
    g.fill();

    /* Franja e tiara */
    g.fillStyle = p.accent1b;
    g.beginPath();
    g.moveTo(270, 56);
    g.quadraticCurveTo(292, 30, 314, 54);
    g.quadraticCurveTo(294, 46, 270, 56);
    g.closePath();
    g.fill();

    g.fillStyle = p.accent2a;
    g.beginPath();
    g.arc(306, 48, 3.5, 0, TAU);
    g.fill();

    drawSleepyEye(g, 302, 62, p.eye, t, 5.5, 4.5);
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(294, 71, 5, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.detail;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(306, 74, 5, 0.2, 1.8);
    g.stroke();
  });

  horseLeg(304, 198, 0, false);
  horseLeg(174, 198, -1.2, false);

  drawSpark(g, 386, 98 + Math.sin(t * 2.5) * 6, 11, p.glow1, 0.9);
  g.restore();
}

/* ==================== 10. FADA ==================== */
export function drawFairy(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const hoverY = -16 * Math.sin(TAU * (t / 3.4));
  const flap = 18 * Math.sin(TAU * (t / 1.4));

  g.save();
  g.save();
  g.globalAlpha = 0.24;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(230, 314, 92, 6, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY - 22);

  const drawFairyWing = (isBack: boolean) => {
    g.save();
    withRot(g, 212, 148, isBack ? -flap * 0.7 - 10 : flap, () => {
      if (isBack) {
        g.translate(10, -6);
        g.scale(0.9, 0.9);
      }
      g.save();
      g.globalAlpha = isBack ? 0.55 : 0.78;
      g.shadowColor = p.glow2;
      g.shadowBlur = 12;
      g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 100, 60, 220, 210);
      /* Asa superior */
      g.beginPath();
      g.moveTo(214, 144);
      g.bezierCurveTo(176, 62, 102, 54, 106, 106);
      g.bezierCurveTo(110, 142, 166, 154, 214, 152);
      g.closePath();
      g.fill();
      /* Asa inferior */
      g.beginPath();
      g.moveTo(214, 154);
      g.bezierCurveTo(176, 156, 128, 178, 138, 214);
      g.bezierCurveTo(154, 232, 198, 198, 214, 162);
      g.closePath();
      g.fill();
      g.restore();
    });
    g.restore();
  };

  drawFairyWing(true);

  /* Perninhas delicadas flutuando */
  g.strokeStyle = p.body1;
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(222, 206);
  g.quadraticCurveTo(212, 240, 204, 266);
  g.moveTo(238, 206);
  g.quadraticCurveTo(234, 242, 228, 268);
  g.stroke();

  /* Sapatilhas luminosas */
  g.fillStyle = p.accent3a;
  g.beginPath();
  g.ellipse(206, 270, 8, 4.5, 0.2, 0, TAU);
  g.ellipse(230, 272, 8, 4.5, 0.2, 0, TAU);
  g.fill();

  /* Vestidinho de pétalas em camadas */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 200, 130, 260, 225);
  g.beginPath();
  g.moveTo(216, 134);
  g.lineTo(246, 134);
  g.quadraticCurveTo(270, 186, 274, 214);
  g.quadraticCurveTo(248, 224, 230, 212);
  g.quadraticCurveTo(212, 226, 188, 212);
  g.quadraticCurveTo(198, 178, 216, 134);
  g.closePath();
  g.fill();

  /* Brilho no cinto */
  g.fillStyle = p.accent3a;
  g.beginPath();
  g.ellipse(231, 160, 16, 4.5, 0, 0, TAU);
  g.fill();

  /* Braço e varinha mágica */
  g.strokeStyle = p.body1;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(244, 142);
  g.quadraticCurveTo(274, 150, 294, 134);
  g.stroke();

  g.strokeStyle = p.accent3b;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(292, 138);
  g.lineTo(324, 102);
  g.stroke();
  g.save();
  g.shadowColor = p.glow1;
  g.shadowBlur = 16;
  drawSpark(g, 326, 100, 20, p.glow1, 1);
  g.restore();

  /* Cabeça & cabelos */
  withRot(g, 230, 114, 3 * Math.sin(t * 2), () => {
    g.fillStyle = accGrad(g, p.accent3b, p.accent1b, 180, 60, 240, 140);
    g.beginPath();
    g.moveTo(212, 82);
    g.quadraticCurveTo(176, 102, 178, 144 + Math.sin(t * 2.5) * 4);
    g.quadraticCurveTo(202, 132, 218, 114);
    g.closePath();
    g.fill();

    /* Orelha de fada */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(208, 104);
    g.lineTo(188, 96);
    g.lineTo(206, 114);
    g.closePath();
    g.fill();

    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(234, 104, 24, 25, 0, 0, TAU);
    g.fill();

    /* Franja & coroa de flores */
    g.fillStyle = p.accent3b;
    g.beginPath();
    g.moveTo(208, 96);
    g.quadraticCurveTo(234, 68, 258, 94);
    g.quadraticCurveTo(234, 86, 208, 96);
    g.closePath();
    g.fill();

    [216, 232, 248].forEach((fx, idx) => {
      g.fillStyle = idx === 1 ? p.glow1 : p.accent1a;
      g.beginPath();
      g.arc(fx, 80 + Math.abs(idx - 1) * 4, 5.5, 0, TAU);
      g.fill();
    });

    drawSleepyEye(g, 244, 104, p.eye, t, 6.2, 5);
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(234, 114, 5.5, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.detail;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(248, 116, 4.5, 0.2, 2);
    g.stroke();
  });

  drawFairyWing(false);

  /* Pózinho de fada */
  for (let i = 0; i < 6; i++) {
    const ph = ((t * 0.45 + i * 0.17) % 1);
    const sx = 326 + Math.sin(t * 2 + i) * 24 - ph * 45;
    const sy = 100 + ph * 95;
    drawSpark(g, sx, sy, 8 + (i % 2) * 3, i % 2 ? p.glow1 : p.glow2, Math.sin(ph * Math.PI) * 0.9);
  }
  g.restore();
}

/* ==================== 11. BAKU DOS SONHOS ==================== */
export function drawBaku(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 120, 120, 340, 250);
  const p24 = (t % 2.4) / 2.4;
  const bob = -5.5 * Math.sin(Math.PI * ((t % 3.6) / 3.6));
  const headA = 1 - 2 * Math.cos(TAU * p24);
  const trunkWave = 6 * Math.sin(TAU * (t / 2.6));

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#091418';
  g.beginPath();
  g.ellipse(225, 314, 174, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Rabinho fofo */
  withRot(g, 134, 186, 7 * Math.sin(t * 3), () => {
    g.strokeStyle = p.body2;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(136, 186);
    g.quadraticCurveTo(114, 200, 108, 222);
    g.stroke();
    g.fillStyle = p.accent1a;
    g.beginPath();
    g.ellipse(106, 226, 11, 8, -0.4, 0, TAU);
    g.fill();
  });

  const bakuLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -14 * Math.cos(TAU * pl);
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.roundRect(hx - 15, hy, 30, 82, 14);
      g.fill();
      g.fillStyle = p.belly;
      g.beginPath();
      g.ellipse(hx + 3, hy + 80, 16, 8, 0, 0, TAU);
      g.fill();
    });
  };

  bakuLeg(282, 224, -1.2, true);
  bakuLeg(168, 224, 0, true);

  /* Corpo arredondado estilo tapir mágico */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(226, 198, 98, 60, -0.02, 0, TAU);
  g.fill();

  /* Manta de nuvem estrelada nas costas */
  g.fillStyle = accGrad(g, p.belly, p.accent2a, 140, 136, 300, 215);
  g.beginPath();
  g.moveTo(148, 164);
  g.quadraticCurveTo(226, 128, 302, 164);
  g.quadraticCurveTo(298, 210, 266, 214);
  g.quadraticCurveTo(246, 226, 226, 214);
  g.quadraticCurveTo(204, 226, 184, 214);
  g.quadraticCurveTo(154, 212, 148, 164);
  g.closePath();
  g.fill();

  drawSpark(g, 200, 174, 11, p.accent1a, 0.9);
  drawSpark(g, 248, 176, 9, p.accent1b, 0.85);

  /* Juba macia no pescoço */
  g.fillStyle = p.accent2a;
  [
    [290, 144, 18],
    [304, 158, 18],
    [308, 178, 16],
  ].forEach((c) => {
    g.beginPath();
    g.arc(c[0], c[1], c[2], 0, TAU);
    g.fill();
  });

  /* Cabeça & tromba curva serena */
  withRot(g, 310, 152, headA, () => {
    /* Orelha trás */
    g.fillStyle = p.far;
    g.beginPath();
    g.ellipse(336, 98, 14, 22, 0.3, 0, TAU);
    g.fill();

    /* Cabeça fofa */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(342, 132, 46, 38, 0, 0, TAU);
    g.fill();

    /* Tromba curva de baku */
    withRot(g, 376, 134, trunkWave, () => {
      g.fillStyle = p.body1;
      g.beginPath();
      g.moveTo(372, 118);
      g.bezierCurveTo(418, 122, 428, 166, 402, 174);
      g.bezierCurveTo(392, 176, 388, 164, 396, 156);
      g.bezierCurveTo(404, 148, 394, 140, 370, 144);
      g.closePath();
      g.fill();
    });

    /* Orelha frente */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(314, 102, 15, 24, -0.35, 0, TAU);
    g.fill();
    g.fillStyle = p.blush;
    g.beginPath();
    g.ellipse(314, 104, 8, 14, -0.35, 0, TAU);
    g.fill();

    drawSleepyEye(g, 348, 124, p.eye, t, 8.5, 6.5);

    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(336, 142, 8.5, 0, TAU);
    g.fill();
    g.restore();

    /* Lua na testa */
    g.fillStyle = p.glow1;
    g.beginPath();
    g.arc(342, 104, 6, 0.6, TAU - 0.6);
    g.arc(345, 104, 4.5, TAU - 0.6, 0.6, true);
    g.fill();
  });

  bakuLeg(294, 224, 0, false);
  bakuLeg(184, 224, -1.2, false);

  /* Bolhas de sonhos flutuantes */
  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.35 + i * 0.25) % 1);
    const bx = 398 + Math.sin(t * 1.5 + i) * 18;
    const by = 132 - ph * 86;
    const al = Math.sin(ph * Math.PI) * 0.78;
    g.save();
    g.globalAlpha = al;
    g.strokeStyle = p.glow2;
    g.fillStyle = rgba(p.glow1, 0.22);
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(bx, by, 5 + i * 2.2, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}

/* ==================== 12. DUENDE ==================== */
export function drawDuende(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const p24 = (t % 2.4) / 2.4;
  const bob = -7 * Math.abs(Math.sin(TAU * (t / 1.8)));
  const sway = 2.5 * Math.sin(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.4;
  g.fillStyle = '#091812';
  g.beginPath();
  g.ellipse(230, 314, 96, 9, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  const duendeLeg = (hx: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -18 * Math.cos(TAU * pl);
    withRot(g, hx, 240, a1, () => {
      g.fillStyle = far ? p.far : p.accent1b;
      g.fillRect(hx - 7, 238, 14, 48);
      /* Botinha pontuda */
      g.fillStyle = p.detail;
      g.beginPath();
      g.moveTo(hx - 8, 282);
      g.lineTo(hx + 16, 286);
      g.quadraticCurveTo(hx + 24, 278, hx + 18, 272);
      g.quadraticCurveTo(hx + 8, 282, hx - 8, 278);
      g.closePath();
      g.fill();
    });
  };

  duendeLeg(218, -1.2, true);
  duendeLeg(244, 0, false);

  /* Túnica de folhas */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 190, 150, 270, 246);
  g.beginPath();
  g.moveTo(206, 154);
  g.lineTo(254, 154);
  g.lineTo(272, 238);
  g.lineTo(252, 248);
  g.lineTo(232, 236);
  g.lineTo(212, 248);
  g.lineTo(190, 238);
  g.closePath();
  g.fill();

  /* Cinto dourado */
  g.fillStyle = p.accent2a;
  g.fillRect(200, 200, 62, 7);

  /* Braço estendido com lanterna mágica */
  const armSway = 5 * Math.sin(t * 2.2);
  withRot(g, 252, 166, armSway, () => {
    g.strokeStyle = p.accent1a;
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(252, 166);
    g.quadraticCurveTo(278, 176, 296, 160);
    g.stroke();

    /* Corda & lanterninha */
    g.strokeStyle = p.detail;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(296, 160);
    g.lineTo(296, 192);
    g.stroke();

    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 18;
    g.fillStyle = p.glow1;
    g.beginPath();
    g.ellipse(296, 202, 10, 13, 0, 0, TAU);
    g.fill();
    g.restore();
    g.strokeStyle = p.detail;
    g.lineWidth = 2;
    g.strokeRect(288, 190, 16, 22);
  });

  /* Cabeça, orelhas pontudas & gorro mágico */
  withRot(g, 230, 148, sway, () => {
    /* Orelha de trás */
    g.fillStyle = p.body2;
    g.beginPath();
    g.moveTo(254, 124);
    g.lineTo(282, 114);
    g.lineTo(256, 136);
    g.closePath();
    g.fill();

    /* Rosto */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(232, 124, 28, 26, 0, 0, TAU);
    g.fill();

    /* Orelha da frente */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(206, 122);
    g.lineTo(176, 110);
    g.lineTo(204, 136);
    g.closePath();
    g.fill();

    drawSleepyEye(g, 242, 122, p.eye, t, 6.2, 5);
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(232, 132, 6, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.detail;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(246, 134, 5, 0.2, 2.2);
    g.stroke();

    /* Gorro pontudo caído com sininho */
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 180, 50, 260, 115);
    g.beginPath();
    g.moveTo(198, 110);
    g.quadraticCurveTo(230, 52, 264, 108);
    g.quadraticCurveTo(232, 100, 198, 110);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(212, 86);
    g.quadraticCurveTo(186, 62, 166, 86);
    g.quadraticCurveTo(194, 88, 218, 96);
    g.closePath();
    g.fill();

    g.save();
    g.shadowColor = p.glow1;
    g.shadowBlur = 10;
    g.fillStyle = p.accent2a;
    g.beginPath();
    g.arc(164, 88, 6, 0, TAU);
    g.fill();
    g.restore();
  });

  drawSpark(g, 164, 180 + Math.sin(t * 2) * 8, 9, p.glow2, 0.85);
  drawSpark(g, 316, 152 + Math.cos(t * 2) * 8, 10, p.glow1, 0.9);
  g.restore();
}

/* ==================== 13. CICLOPE GENTIL ==================== */
export function drawCyclops(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 150, 90, 310, 250);
  const p24 = (t % 2.4) / 2.4;
  const bob = -5.5 * Math.sin(Math.PI * ((t % 3.6) / 3.6));
  const headA = 1.2 * Math.sin(TAU * p24);

  g.save();
  g.save();
  g.globalAlpha = 0.45;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(225, 314, 134, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  const cyLeg = (hx: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -13 * Math.cos(TAU * pl);
    withRot(g, hx, 240, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.roundRect(hx - 16, 236, 32, 66, 14);
      g.fill();
      g.fillStyle = p.accent2b;
      g.beginPath();
      g.ellipse(hx + 4, 302, 18, 9, 0, 0, TAU);
      g.fill();
    });
  };

  cyLeg(196, -1.2, true);
  cyLeg(252, 0, false);

  /* Corpo acolhedor arredondado */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(225, 206, 68, 62, 0, 0, TAU);
  g.fill();

  /* Túnica estrelada & faixa fofa de pastor */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 165, 160, 285, 260);
  g.beginPath();
  g.moveTo(172, 174);
  g.lineTo(278, 174);
  g.quadraticCurveTo(290, 224, 280, 258);
  g.quadraticCurveTo(225, 270, 170, 258);
  g.quadraticCurveTo(160, 224, 172, 174);
  g.closePath();
  g.fill();

  /* Faixa felpuda no ombro */
  g.fillStyle = p.belly;
  g.beginPath();
  g.moveTo(176, 162);
  g.quadraticCurveTo(225, 198, 280, 228);
  g.lineTo(266, 242);
  g.quadraticCurveTo(212, 212, 166, 176);
  g.closePath();
  g.fill();

  /* Cajado com lanterna estelar */
  g.save();
  g.strokeStyle = p.detail;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(304, 298);
  g.lineTo(304, 118);
  g.arc(316, 118, 12, Math.PI, 0);
  g.stroke();
  g.shadowColor = p.glow1;
  g.shadowBlur = 16;
  drawSpark(g, 328, 134, 16, p.glow1, 0.95);
  g.restore();

  /* Braço amigável */
  g.strokeStyle = p.body1;
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(274, 176);
  g.quadraticCurveTo(292, 194, 302, 186);
  g.stroke();

  /* Cabeça grande & único olho estrelado */
  withRot(g, 225, 138, headA, () => {
    /* Orelhinhas fofas */
    g.fillStyle = p.body2;
    g.beginPath();
    g.ellipse(174, 118, 10, 15, -0.2, 0, TAU);
    g.ellipse(276, 118, 10, 15, 0.2, 0, TAU);
    g.fill();

    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(225, 118, 52, 48, 0, 0, TAU);
    g.fill();

    /* Cabelo cacheado no topo & chifrinho */
    g.fillStyle = p.accent2b;
    [
      [204, 74, 15],
      [225, 68, 17],
      [246, 74, 15],
    ].forEach((c) => {
      g.beginPath();
      g.arc(c[0], c[1], c[2], 0, TAU);
      g.fill();
    });

    g.fillStyle = p.glow1;
    g.beginPath();
    g.moveTo(218, 64);
    g.lineTo(225, 42);
    g.lineTo(232, 64);
    g.closePath();
    g.fill();

    /* Grande olho central sereno com piscada */
    const blink = (t % 5.5) > 5.25;
    if (blink) {
      g.strokeStyle = p.eye;
      g.lineWidth = 3.5;
      g.beginPath();
      g.arc(225, 114, 18, 0.15, Math.PI - 0.15);
      g.stroke();
    } else {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(225, 112, 22, 17, 0, 0, TAU);
      g.fill();
      g.fillStyle = p.eye;
      g.beginPath();
      g.arc(225, 112, 11.5, 0, TAU);
      g.fill();
      g.fillStyle = p.glow1;
      drawSpark(g, 229, 108, 7, '#ffffff', 0.95);
      g.strokeStyle = p.eye;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(225, 112, 24, Math.PI + 0.3, -0.3);
      g.stroke();
    }

    /* Bochechas & sorriso gentil */
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(194, 132, 9, 0, TAU);
    g.arc(256, 132, 9, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.eye;
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(225, 138, 12, 0.2, Math.PI - 0.2);
    g.stroke();
  });
  g.restore();
}

/* ==================== 14. PÉGASO ==================== */
export function drawPegasus(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 118, 120, 345, 240);
  const p24 = (t % 2.4) / 2.4;
  const hoverY = -12 * Math.sin(TAU * (t / 3.6)) - 12;
  const tailA = 2 - 6 * Math.cos(TAU * p24);
  const headA = 0.6 - 2.2 * Math.cos(TAU * p24);
  const flap = 16 * Math.sin(TAU * (t / 2.5));

  const drawPegWing = (isBack: boolean) => {
    g.save();
    withRot(g, 286, 150, isBack ? -flap * 0.72 - 8 : flap, () => {
      if (isBack) {
        g.translate(12, -10);
        g.scale(0.92, 0.92);
      }
      const wg = isBack ? p.far : accGrad(g, p.accent1a, p.accent1b, 175, 42, 305, 175);
      const layers = [
        P('M292 154 Q236 130 184 134 Q220 158 242 182 Q268 164 292 166Z'),
        P('M294 148 Q246 102 194 72 Q226 120 244 160 Q270 140 294 156Z'),
        P('M296 144 Q266 78 230 30 Q246 98 256 150 Q278 132 296 150Z'),
      ];
      layers.forEach((pd, idx) => {
        g.fillStyle = isBack ? wg : idx === 2 ? p.belly : wg;
        g.globalAlpha = isBack ? 0.88 : 0.96;
        g.fill(pd);
        if (!isBack) {
          g.save();
          g.globalAlpha = 0.6;
          strokeP(g, pd, p.line, 1.4);
          g.restore();
        }
      });
    });
    g.restore();
  };

  const pegLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -9 * Math.cos(TAU * pl);
    const kang = 12 + 7 * Math.sin(TAU * pl);
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.moveTo(hx - 12, hy);
      g.lineTo(hx - 8, hy + 50);
      g.lineTo(hx + 9, hy + 50);
      g.lineTo(hx + 13, hy);
      g.closePath();
      g.fill();
      withRot(g, hx, hy + 50, kang, () => {
        g.fillStyle = far ? p.far : p.body2;
        g.fillRect(hx - 6, hy + 49, 13, 44);
        g.fillStyle = far ? p.detail : p.accent2a;
        g.beginPath();
        g.roundRect(hx - 7, hy + 91, 15, 10, 4);
        g.fill();
      });
    });
  };

  g.save();
  g.save();
  g.globalAlpha = 0.25;
  g.fillStyle = '#09141a';
  g.beginPath();
  g.ellipse(225, 314, 150, 8, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY);

  /* Asa distante */
  drawPegWing(true);

  /* Cauda esvoaçante */
  withRot(g, 130, 154, tailA, () => {
    g.fillStyle = accGrad(g, p.accent3a, p.accent3b, 30, 130, 135, 235);
    g.beginPath();
    g.moveTo(132, 148);
    g.quadraticCurveTo(54, 128, 22, 198);
    g.quadraticCurveTo(72, 182, 128, 192);
    g.closePath();
    g.fill();
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 50, 150, 130, 260);
    g.beginPath();
    g.moveTo(132, 158);
    g.quadraticCurveTo(74, 184, 58, 258);
    g.quadraticCurveTo(106, 222, 128, 194);
    g.closePath();
    g.fill();
  });

  pegLeg(298, 192, -1.2, true);
  pegLeg(156, 192, 0, true);

  /* Corpo equino */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(226, 178, 102, 54, -0.02, 0, TAU);
  g.fill();

  /* Marca de constelação brilhante no flanco */
  drawSpark(g, 176, 172, 14, p.glow1, 0.85);
  drawSpark(g, 200, 184, 8, p.glow2, 0.7);

  /* Pescoço e cabeça */
  withRot(g, 304, 146, headA, () => {
    /* Crina em camadas */
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 285, 50, 355, 165);
    g.beginPath();
    g.moveTo(342, 52);
    g.quadraticCurveTo(286, 56, 272, 114);
    g.quadraticCurveTo(308, 106, 336, 132);
    g.quadraticCurveTo(308, 148, 304, 176);
    g.quadraticCurveTo(342, 148, 360, 102);
    g.closePath();
    g.fill();

    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(282, 156);
    g.quadraticCurveTo(304, 92, 338, 56);
    g.lineTo(372, 82);
    g.quadraticCurveTo(354, 134, 322, 184);
    g.closePath();
    g.fill();

    /* Orelha */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(344, 58);
    g.lineTo(348, 24);
    g.lineTo(366, 50);
    g.closePath();
    g.fill();
    g.fillStyle = p.blush;
    g.beginPath();
    g.moveTo(349, 52);
    g.lineTo(351, 34);
    g.lineTo(361, 50);
    g.closePath();
    g.fill();

    /* Cabeça (sem chifre) */
    g.fillStyle = p.body1;
    g.beginPath();
    g.moveTo(336, 62);
    g.quadraticCurveTo(356, 36, 392, 46);
    g.quadraticCurveTo(424, 62, 426, 94);
    g.quadraticCurveTo(424, 114, 404, 118);
    g.quadraticCurveTo(376, 124, 356, 108);
    g.quadraticCurveTo(336, 94, 336, 62);
    g.closePath();
    g.fill();

    /* Topete fofo */
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 355, 34, 405, 68);
    g.beginPath();
    g.moveTo(358, 48);
    g.quadraticCurveTo(384, 32, 406, 56);
    g.quadraticCurveTo(384, 50, 364, 62);
    g.closePath();
    g.fill();

    drawSleepyEye(g, 384, 76, p.eye, t, 8.5, 6.5);

    g.save();
    g.globalAlpha = 0.58;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(372, 96, 8.5, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.detail;
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(412, 102, 7, 0.2, Math.PI - 0.3);
    g.stroke();
  });

  pegLeg(314, 192, 0, false);
  pegLeg(172, 192, -1.2, false);

  /* Asa principal na frente */
  drawPegWing(false);

  /* Partículas estelares suaves */
  drawSpark(g, 204, 54, 11, p.glow1, 0.75 + 0.25 * Math.sin(t * 2));
  drawSpark(g, 342, 26, 9, p.glow2, 0.65 + 0.3 * Math.cos(t * 2.4));
  g.restore();
}

/* ==================== 15. GRIFO ==================== */
export function drawGriffin(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 125, 130, 330, 240);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6 * Math.sin(Math.PI * ((t % 4) / 4));
  const headA = 0.7 - 2 * Math.cos(TAU * p24);
  const flap = 14 * Math.sin(TAU * (t / 2.7));
  const tailA = 8 * Math.sin(TAU * (t / 2.6));

  const drawGrifWing = (isBack: boolean) => {
    g.save();
    withRot(g, 265, 152, isBack ? -flap * 0.65 - 8 : flap, () => {
      if (isBack) {
        g.translate(10, -8);
        g.scale(0.9, 0.9);
      }
      g.fillStyle = isBack ? p.far : accGrad(g, p.accent1a, p.accent1b, 145, 50, 275, 175);
      g.beginPath();
      g.moveTo(270, 152);
      g.quadraticCurveTo(222, 62, 148, 56);
      g.quadraticCurveTo(164, 102, 178, 122);
      g.quadraticCurveTo(164, 140, 190, 156);
      g.quadraticCurveTo(206, 172, 236, 172);
      g.closePath();
      g.fill();
      if (!isBack) {
        strokeP(g, P('M250 138 Q208 104 168 92 M242 150 Q206 130 176 132'), p.line, 1.5);
      }
    });
    g.restore();
  };

  const grifLeg = (hx: number, hy: number, dl: number, far: boolean, eagle: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -18 * Math.cos(TAU * pl);
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : eagle ? p.accent2a : bg;
      g.beginPath();
      g.roundRect(hx - 12, hy, 24, 96, 11);
      g.fill();
      if (eagle) {
        g.fillStyle = far ? p.detail : p.accent2b;
        g.beginPath();
        g.ellipse(hx + 4, hy + 96, 15, 7, 0, 0, TAU);
        g.fill();
      } else {
        g.fillStyle = far ? p.far : p.belly;
        g.beginPath();
        g.ellipse(hx + 3, hy + 96, 14, 8, 0, 0, TAU);
        g.fill();
      }
    });
  };

  g.save();
  g.save();
  g.globalAlpha = 0.46;
  g.fillStyle = '#091814';
  g.beginPath();
  g.ellipse(225, 314, 176, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Cauda de leão com tufo macio */
  withRot(g, 134, 172, tailA, () => {
    g.strokeStyle = p.body2;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(134, 172);
    g.quadraticCurveTo(84, 182, 66, 138);
    g.stroke();
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 50, 120, 80, 150);
    g.beginPath();
    g.ellipse(62, 130, 14, 10, -0.5, 0, TAU);
    g.fill();
  });

  drawGrifWing(true);
  grifLeg(292, 200, -1.2, true, true);
  grifLeg(162, 200, 0, true, false);

  /* Corpo de leãozinho robusto */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(226, 186, 94, 52, 0, 0, TAU);
  g.fill();

  /* Gola de penas macias no peito */
  g.fillStyle = accGrad(g, p.accent3a, p.accent3b, 268, 132, 336, 212);
  g.beginPath();
  g.moveTo(278, 134);
  g.quadraticCurveTo(334, 152, 326, 204);
  g.quadraticCurveTo(298, 224, 272, 202);
  g.closePath();
  g.fill();

  /* Cabeça de águia gentil */
  withRot(g, 298, 140, headA, () => {
    /* Tufos das orelhas */
    g.fillStyle = p.accent1b;
    g.beginPath();
    g.moveTo(318, 66);
    g.quadraticCurveTo(286, 34, 272, 38);
    g.quadraticCurveTo(290, 66, 308, 86);
    g.closePath();
    g.fill();

    /* Pescoço e cabeça emplumada */
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 295, 45, 360, 155);
    g.beginPath();
    g.moveTo(282, 150);
    g.quadraticCurveTo(296, 86, 322, 54);
    g.quadraticCurveTo(366, 40, 392, 74);
    g.quadraticCurveTo(394, 112, 356, 126);
    g.quadraticCurveTo(334, 148, 316, 168);
    g.closePath();
    g.fill();

    /* Bico dourado arredondado */
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 378, 72, 422, 108);
    g.beginPath();
    g.moveTo(380, 74);
    g.quadraticCurveTo(416, 76, 418, 102);
    g.quadraticCurveTo(404, 96, 398, 106);
    g.quadraticCurveTo(382, 106, 378, 92);
    g.closePath();
    g.fill();

    drawSleepyEye(g, 358, 78, p.eye, t, 8.5, 6.5);

    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(348, 96, 8, 0, TAU);
    g.fill();
    g.restore();
  });

  grifLeg(308, 200, 0, false, true);
  grifLeg(178, 200, -1.2, false, false);
  drawGrifWing(false);
  g.restore();
}

/* ==================== 16. QUIMERA AMIGA ==================== */
export function drawChimera(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const bg = bodyGrad(g, p, 125, 130, 330, 240);
  const p24 = (t % 2.4) / 2.4;
  const bob = -6 * Math.sin(Math.PI * ((t % 4) / 4));
  const headA = 0.6 - 1.8 * Math.cos(TAU * p24);
  const tailSway = Math.sin(t * 1.9) * 8;
  const flap = 12 * Math.sin(TAU * (t / 2.8));

  const chimLeg = (hx: number, hy: number, dl: number, far: boolean) => {
    const pl = (((t + dl) % 2.4 + 2.4) % 2.4) / 2.4;
    const a1 = -16 * Math.cos(TAU * pl);
    withRot(g, hx, hy, a1, () => {
      g.fillStyle = far ? p.far : bg;
      g.beginPath();
      g.roundRect(hx - 13, hy, 26, 94, 12);
      g.fill();
      g.fillStyle = far ? p.far : p.belly;
      g.beginPath();
      g.ellipse(hx + 3, hy + 94, 14, 8, 0, 0, TAU);
      g.fill();
    });
  };

  g.save();
  g.save();
  g.globalAlpha = 0.46;
  g.fillStyle = '#091814';
  g.beginPath();
  g.ellipse(225, 314, 178, 10, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, bob);

  /* Asinha delicada no dorso */
  withRot(g, 248, 148, flap, () => {
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 180, 75, 255, 155);
    g.beginPath();
    g.moveTo(248, 150);
    g.quadraticCurveTo(212, 82, 168, 86);
    g.quadraticCurveTo(176, 126, 208, 148);
    g.closePath();
    g.fill();
  });

  /* Cauda de serpente amigável sorrindo atrás */
  g.save();
  g.translate(0, tailSway * 0.4);
  g.strokeStyle = accGrad(g, p.accent3a, p.accent3b, 65, 110, 140, 190);
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(140, 178);
  g.bezierCurveTo(86, 196, 62, 148, 92, 114);
  g.stroke();
  /* Cabecinha fofa da serpente */
  g.fillStyle = p.accent3a;
  g.beginPath();
  g.ellipse(94, 110, 16, 13, -0.3, 0, TAU);
  g.fill();
  drawSpark(g, 90, 92, 6, p.glow1, 0.9);
  g.fillStyle = p.eye;
  g.beginPath();
  g.arc(98, 108, 2.2, 0, TAU);
  g.fill();
  g.strokeStyle = p.eye;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(98, 113, 4.5, 0.1, Math.PI - 0.2);
  g.stroke();
  g.restore();

  chimLeg(290, 202, -1.2, true);
  chimLeg(162, 202, 0, true);

  /* Corpo felino fofo */
  g.fillStyle = bg;
  g.beginPath();
  g.ellipse(226, 186, 94, 52, 0, 0, TAU);
  g.fill();
  g.fillStyle = p.belly;
  g.beginPath();
  g.ellipse(244, 210, 56, 20, 0, 0, TAU);
  g.fill();

  /* Juba fofa de nuvens */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 270, 80, 365, 200);
  [
    [300, 126, 30],
    [326, 152, 28],
    [288, 160, 26],
    [304, 184, 26],
  ].forEach((m) => {
    g.beginPath();
    g.arc(m[0], m[1], m[2], 0, TAU);
    g.fill();
  });

  /* Cabeça fofa com chifrinhos de cabra pastel */
  withRot(g, 336, 112, headA, () => {
    /* Chifrinhos curvos */
    g.strokeStyle = p.accent2b;
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(318, 72);
    g.quadraticCurveTo(302, 42, 314, 30);
    g.moveTo(346, 68);
    g.quadraticCurveTo(342, 36, 358, 28);
    g.stroke();

    /* Orelha caída macia */
    g.fillStyle = p.body2;
    g.beginPath();
    g.ellipse(304, 98, 18, 9, -0.45, 0, TAU);
    g.fill();

    /* Rosto arredondado */
    g.fillStyle = p.body1;
    g.beginPath();
    g.ellipse(344, 108, 44, 38, 0, 0, TAU);
    g.fill();

    /* Focinho claro */
    g.fillStyle = p.belly;
    g.beginPath();
    g.ellipse(362, 118, 22, 16, 0, 0, TAU);
    g.fill();

    g.fillStyle = p.blush;
    g.beginPath();
    g.ellipse(368, 112, 6, 4.5, 0, 0, TAU);
    g.fill();

    drawSleepyEye(g, 344, 96, p.eye, t, 8.5, 6.5);

    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(328, 114, 8, 0, TAU);
    g.fill();
    g.restore();

    g.strokeStyle = p.detail;
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(365, 122, 6, 0.1, Math.PI - 0.1);
    g.stroke();
  });

  chimLeg(306, 202, 0, false);
  chimLeg(178, 202, -1.2, false);
  g.restore();
}

/* ==================== 17. SONGBLOOM ==================== */
export function drawSongbloom(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const hoverY = -12 * Math.sin(TAU * (t / 3.4));
  const sway = 4 * Math.sin(TAU * (t / 4.2));

  g.save();
  g.save();
  g.globalAlpha = 0.3;
  g.fillStyle = '#091814';
  g.beginPath();
  g.ellipse(225, 314, 116, 7, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY - 12);

  /* Brilho floral suave */
  const aura = g.createRadialGradient(225, 145, 10, 225, 145, 115);
  aura.addColorStop(0, rgba(p.glow1, 0.25));
  aura.addColorStop(1, rgba(p.glow1, 0));
  g.fillStyle = aura;
  g.beginPath();
  g.arc(225, 145, 115, 0, TAU);
  g.fill();

  /* Pétalas da saia dançante */
  withRot(g, 225, 165, sway * 0.7, () => {
    g.fillStyle = accGrad(g, p.accent2a, p.accent2b, 165, 175, 285, 285);
    for (let i = -2; i <= 2; i++) {
      g.save();
      g.translate(225 + i * 20, 224 + Math.abs(i) * 4);
      g.rotate(i * 0.22);
      g.beginPath();
      g.ellipse(0, 18, 24, 42, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 175, 175, 275, 270);
    for (let i = -1; i <= 1; i++) {
      g.save();
      g.translate(225 + i * 24, 212);
      g.rotate(i * 0.26);
      g.beginPath();
      g.ellipse(0, 14, 22, 34, 0, 0, TAU);
      g.fill();
      g.restore();
    }
  });

  /* Caule / corpinho e bracinhos de folha conduzindo a melodia */
  const armSway = Math.sin(t * 2.1) * 0.22;
  g.strokeStyle = p.body2;
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(202, 184);
  g.quadraticCurveTo(166, 174 + Math.sin(t * 2.1) * 10, 152, 154 + Math.sin(t * 2.1) * 12);
  g.moveTo(248, 184);
  g.quadraticCurveTo(284, 174 - Math.sin(t * 2.1) * 10, 298, 154 - Math.sin(t * 2.1) * 12);
  g.stroke();

  g.fillStyle = p.body1;
  g.save();
  g.translate(152, 154 + Math.sin(t * 2.1) * 12);
  g.rotate(-0.6 + armSway);
  g.beginPath();
  g.ellipse(0, 0, 12, 6, 0, 0, TAU);
  g.fill();
  g.restore();
  g.save();
  g.translate(298, 154 - Math.sin(t * 2.1) * 12);
  g.rotate(0.6 - armSway);
  g.beginPath();
  g.ellipse(0, 0, 12, 6, 0, 0, TAU);
  g.fill();
  g.restore();

  /* Corpinho verde macio */
  g.fillStyle = bodyGrad(g, p, 200, 152, 250, 210);
  g.beginPath();
  g.roundRect(204, 156, 42, 48, 18);
  g.fill();

  /* Cabeça de flor radiante */
  withRot(g, 225, 134, sway * 0.6, () => {
    /* Coroa de pétalas grandes */
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + Math.sin(t * 0.8) * 0.04;
      g.save();
      g.translate(225 + Math.cos(a) * 34, 118 + Math.sin(a) * 30);
      g.rotate(a);
      g.fillStyle = k % 2 === 0 ? accGrad(g, p.accent1a, p.accent1b, -26, 0, 26, 0) : accGrad(g, p.accent2a, p.accent2b, -26, 0, 26, 0);
      g.beginPath();
      g.ellipse(0, 0, 26, 17, 0, 0, TAU);
      g.fill();
      g.restore();
    }

    /* Coroa dourada de estames */
    g.fillStyle = p.accent3a;
    g.shadowColor = p.glow1;
    g.shadowBlur = 10;
    for (let s = -1; s <= 1; s++) {
      g.beginPath();
      g.arc(225 + s * 13, 66 + Math.abs(s) * 4, 4.5, 0, TAU);
      g.fill();
    }
    g.shadowBlur = 0;

    /* Rosto luminoso no miolo */
    g.fillStyle = p.belly;
    g.beginPath();
    g.arc(225, 118, 30, 0, TAU);
    g.fill();

    drawSleepyEye(g, 212, 115, p.eye, t, 6.2, 5);
    drawSleepyEye(g, 238, 115, p.eye, t, 6.2, 5);

    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(204, 125, 5.5, 0, TAU);
    g.arc(246, 125, 5.5, 0, TAU);
    g.fill();
    g.restore();

    /* Boquinha cantando suavemente */
    g.fillStyle = p.blush;
    g.beginPath();
    g.ellipse(225, 129, 4.5, 5.5, 0, 0, TAU);
    g.fill();
  });

  /* Notas musicais e pólen brilhante */
  for (let i = 0; i < 3; i++) {
    const mp = (t * 0.25 + i * 0.33) % 1;
    const mx = 165 + i * 58 + Math.sin(t * 2 + i) * 10;
    const my = 86 - mp * 55;
    g.save();
    g.globalAlpha = Math.sin(Math.PI * mp) * 0.85;
    g.fillStyle = p.glow1;
    g.font = "22px 'Cormorant Garamond', Georgia, serif";
    g.fillText(i % 2 === 0 ? '♪' : '♫', mx, my);
    g.restore();
  }
  g.restore();
}

/* ==================== 18. BANSHEE SERENA ==================== */
export function drawBanshee(g: CanvasRenderingContext2D, t: number, p: AnimalPalette): void {
  const hoverY = -13 * Math.sin(TAU * (t / 3.8));
  const wave = Math.sin(t * 1.8) * 10;

  g.save();
  g.save();
  g.globalAlpha = 0.24;
  g.fillStyle = p.glow1;
  g.beginPath();
  g.ellipse(225, 314, 122, 8, 0, 0, TAU);
  g.fill();
  g.restore();

  g.translate(0, hoverY - 12);

  /* Névoa suave aos pés */
  for (let i = 0; i < 3; i++) {
    g.save();
    g.globalAlpha = 0.35 - i * 0.08;
    g.fillStyle = p.glow1;
    g.beginPath();
    g.ellipse(225 + Math.sin(t * 1.3 + i) * 16, 286 + i * 10, 56 - i * 10, 11, 0, 0, TAU);
    g.fill();
    g.restore();
  }

  /* Cabelo etéreo esvoaçante atrás */
  g.fillStyle = accGrad(g, p.accent3a, p.accent3b, 150, 75, 295, 270);
  g.beginPath();
  g.moveTo(192, 92);
  g.quadraticCurveTo(148 + wave * 0.7, 175, 138 + wave, 255);
  g.quadraticCurveTo(185, 238, 225, 250);
  g.quadraticCurveTo(265, 238, 312 - wave * 0.7, 255);
  g.quadraticCurveTo(302 - wave * 0.5, 175, 258, 92);
  g.closePath();
  g.fill();

  /* Vestido de luar e mangas de véu */
  g.fillStyle = bodyGrad(g, p, 170, 130, 280, 290);
  g.beginPath();
  g.moveTo(202, 138);
  g.quadraticCurveTo(166, 206, 156 + wave * 0.6, 274);
  g.quadraticCurveTo(192, 262, 225, 282);
  g.quadraticCurveTo(258, 262, 294 + wave * 0.6, 274);
  g.quadraticCurveTo(284, 206, 248, 138);
  g.closePath();
  g.fill();

  /* Véu brilhante no centro */
  g.fillStyle = accGrad(g, p.accent1a, p.accent1b, 205, 140, 245, 270);
  g.globalAlpha = 0.75;
  g.beginPath();
  g.moveTo(212, 146);
  g.quadraticCurveTo(196, 214, 202 + wave * 0.4, 266);
  g.lineTo(248 + wave * 0.4, 266);
  g.quadraticCurveTo(254, 214, 238, 146);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;

  /* Braços flutuando gentilmente */
  const armY = Math.sin(t * 1.9) * 8;
  g.strokeStyle = p.body1;
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(202, 154);
  g.quadraticCurveTo(168, 168, 154, 150 + armY);
  g.moveTo(248, 154);
  g.quadraticCurveTo(282, 168, 296, 150 - armY);
  g.stroke();

  /* Cabeça serena + tiara de lua crescente */
  withRot(g, 225, 128, 2.2 * Math.sin(t * 1.4), () => {
    g.fillStyle = p.body1;
    g.beginPath();
    g.arc(225, 106, 30, 0, TAU);
    g.fill();

    /* Franja leve */
    g.fillStyle = p.accent3a;
    g.beginPath();
    g.moveTo(196, 102);
    g.quadraticCurveTo(212, 74, 225, 84);
    g.quadraticCurveTo(238, 74, 254, 102);
    g.quadraticCurveTo(236, 86, 225, 92);
    g.quadraticCurveTo(214, 86, 196, 102);
    g.closePath();
    g.fill();

    /* Tiara de meia-lua brilhante */
    g.save();
    g.shadowColor = p.glow2;
    g.shadowBlur = 12;
    g.fillStyle = p.accent2a;
    g.beginPath();
    g.arc(225, 76, 8, 0.3, Math.PI - 0.3, false);
    g.arc(225, 73, 6.5, Math.PI - 0.4, 0.4, true);
    g.fill();
    g.restore();

    /* Olhos tranquilos fechados em paz */
    g.strokeStyle = p.eye;
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(213, 106, 6, 0.2, Math.PI - 0.2);
    g.stroke();
    g.beginPath();
    g.arc(237, 106, 6, 0.2, Math.PI - 0.2);
    g.stroke();

    g.save();
    g.globalAlpha = 0.52;
    g.fillStyle = p.blush;
    g.beginPath();
    g.arc(204, 114, 5.5, 0, TAU);
    g.arc(246, 114, 5.5, 0, TAU);
    g.fill();
    g.restore();

    /* Sorriso suave cantarolando */
    g.strokeStyle = p.eye;
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(225, 118, 4.5, 0.15, Math.PI - 0.15);
    g.stroke();
  });

  /* Anéis de som suaves e notas lunares */
  [154, 296].forEach((hx, idx) => {
    const hy = 150 + (idx === 0 ? armY : -armY);
    const rp = (t * 0.45 + idx * 0.5) % 1;
    g.save();
    g.globalAlpha = (1 - rp) * 0.55;
    g.strokeStyle = p.glow1;
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(hx, hy, 8 + rp * 22, 0, TAU);
    g.stroke();
    g.restore();
  });
  drawSpark(g, 148, 92, 9, p.glow2, 0.75);
  drawSpark(g, 304, 88, 9, p.glow1, 0.8);
  g.restore();
}

/* ==================== COMPANHEIROS MÍSTICOS ==================== */
export function drawCompanion(
  g: CanvasRenderingContext2D,
  t: number,
  companion: CompanionKey
): void {
  if (companion === 'nenhum') return;

  if (companion === 'vagalume') {
    const fx = 468 + Math.sin(t * 1.3) * 26;
    const fy = 66 + Math.cos(t * 1.9) * 16;
    const wf = Math.abs(Math.sin(t * 12));
    g.save();
    g.translate(fx, fy);
    g.fillStyle = 'rgba(180,248,255,0.72)';
    g.beginPath();
    g.ellipse(-10, -4, 11 * wf + 3, 6, -0.4, 0, TAU);
    g.ellipse(10, -4, 11 * wf + 3, 6, 0.4, 0, TAU);
    g.fill();
    g.shadowColor = '#ffe9a0';
    g.shadowBlur = 18;
    g.fillStyle = '#fff6c4';
    g.beginPath();
    g.arc(0, 0, 7, 0, TAU);
    g.fill();
    drawSpark(g, -16, 12, 8, '#ffe9a0', 0.8);
    drawSpark(g, 14, -14, 7, '#9effd8', 0.7);
    g.restore();
    return;
  }

  if (companion === 'corujinha') {
    const ox = 472 + Math.sin(t * 0.9) * 18;
    const oy = 74 + Math.sin(t * 1.8) * 12;
    g.save();
    g.translate(ox, oy);
    g.scale(0.32, 0.32);
    g.translate(-235, -170);
    drawOwl(g, t + 0.5, {
      body1: '#ffffff', body2: '#dce9fa', body3: '#9eb8db',
      belly: '#ffffff', far: '#b3c6e0', line: '#dce9fa',
      accent1a: '#ffffff', accent1b: '#a6d2ff',
      accent2a: '#ffe89e', accent2b: '#e3b24b',
      accent3a: '#d9ecff', accent3b: '#8fb4db',
      glow1: '#ffe89e', glow2: '#d9f0ff',
      eye: '#ffd466', blush: '#f7c6d4', detail: '#d4a259',
    });
    g.restore();
    return;
  }

  if (companion === 'dragaozinho') {
    const dx = 468 + Math.sin(t * 0.8) * 20;
    const dy = 72 + Math.cos(t * 1.6) * 14;
    g.save();
    g.translate(dx, dy);
    g.scale(0.3, 0.3);
    g.translate(-225, -180);
    drawDragon(g, t + 0.7, {
      body1: '#7ce0b8', body2: '#4fb08d', body3: '#2c755e',
      belly: '#fff0c4', far: '#316e5a', line: '#aef0d4',
      accent1a: '#ffe8a8', accent1b: '#e5b04f',
      accent2a: '#96ebd0', accent2b: '#4aa186',
      accent3a: '#ffd08f', accent3b: '#d48b45',
      glow1: '#ffe9a0', glow2: '#9effd8',
      eye: '#2c2246', blush: '#f7a8b8', detail: '#e8c86a',
    });
    g.restore();
    return;
  }

  if (companion === 'raposinha') {
    g.save();
    g.translate(446, 232);
    g.scale(0.42, 0.42);
    g.translate(-225, -180);
    drawFox(g, t + 0.35, {
      body1: '#f59c62', body2: '#d46b3b', body3: '#8f3f24',
      belly: '#fff4df', far: '#91482e', line: '#ffd0a6',
      accent1a: '#f7a568', accent1b: '#fff5e3',
      accent2a: '#e88248', accent2b: '#ffe5b0',
      accent3a: '#f5b47a', accent3b: '#fff0d4',
      glow1: '#ffe299', glow2: '#ff9d5c',
      eye: '#361e1a', blush: '#ffb8a8', detail: '#4a2920',
    });
    g.restore();
    return;
  }

  if (companion === 'borboletas') {
    for (let i = 0; i < 4; i++) {
      const a = t * 0.65 + i * 1.57;
      const bx = 225 + Math.cos(a) * 185;
      const by = 84 + Math.sin(a * 1.4 + i) * 58;
      const wf = Math.abs(Math.sin(t * 9.5 + i * 1.7));
      g.save();
      g.translate(bx, by);
      g.fillStyle = ['#f7c2d6', '#b8e0ff', '#ffe6a8', '#d6c2ff'][i];
      g.globalAlpha = 0.92;
      g.beginPath();
      g.ellipse(-6, -1, 8 * wf + 1.5, 6, -0.5, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(6, -1, 8 * wf + 1.5, 6, 0.5, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = '#4a3b6b';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(0, 5);
      g.stroke();
      g.restore();
    }
  }
}

/* ==================== DISPATCHER PRINCIPAL ==================== */
export function drawCreature(
  g: CanvasRenderingContext2D,
  t: number,
  species: CreatureSpecies,
  variant: CreatureVariant,
  companion: CompanionKey
): void {
  g.save();
  g.translate(380, 288.65);
  g.scale(520 / 460, ((430 * 760) / 800) / 380);
  g.translate(0, 40);

  if (species === 'unicornio' && variant.upal) {
    drawUnicorn(g, t, variant.upal, variant.ucfg || {});
  } else if (variant.pal) {
    switch (species) {
      case 'dragao':
        drawDragon(g, t, variant.pal);
        break;
      case 'fenix':
        drawPhoenix(g, t, variant.pal);
        break;
      case 'raposa':
        drawFox(g, t, variant.pal);
        break;
      case 'cervo':
        drawStag(g, t, variant.pal);
        break;
      case 'coruja':
        drawOwl(g, t, variant.pal);
        break;
      case 'lobo':
        drawWolf(g, t, variant.pal);
        break;
      case 'baleia':
        drawWhale(g, t, variant.pal);
        break;
      case 'centauro':
        drawCentaur(g, t, variant.pal);
        break;
      case 'fada':
        drawFairy(g, t, variant.pal);
        break;
      case 'baku':
        drawBaku(g, t, variant.pal);
        break;
      case 'duende':
        drawDuende(g, t, variant.pal);
        break;
      case 'ciclope':
        drawCyclops(g, t, variant.pal);
        break;
      case 'pegaso':
        drawPegasus(g, t, variant.pal);
        break;
      case 'grifo':
        drawGriffin(g, t, variant.pal);
        break;
      case 'quimera':
        drawChimera(g, t, variant.pal);
        break;
      case 'songbloom':
        drawSongbloom(g, t, variant.pal);
        break;
      case 'banshee':
        drawBanshee(g, t, variant.pal);
        break;
      default:
        break;
    }
  }

  drawCompanion(g, t, companion);
  g.restore();
}
