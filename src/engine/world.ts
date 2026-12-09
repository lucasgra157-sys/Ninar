import { drawCreature } from './creatures';
import type { LayoutKey, RenderOptions, SceneConfig, ScenePalette } from './types';
import { capsule, drawSpark, P, pr, puff, rgba, rr, strokeP, T1280, TAU, tile } from './utils';

/* ==================== FORMAS DO MUNDO ==================== */
const MTN_B = P(
  'M0 470 L90 400 L150 440 L260 330 L350 430 L430 380 L540 470 L640 350 L740 450 L840 370 L960 460 L1070 380 L1180 450 L1280 470 L1280 760 L0 760Z'
);
const MTN_F = P(
  'M0 520 L120 450 L210 500 L330 400 L450 510 L560 440 L700 530 L820 430 L950 520 L1080 450 L1200 510 L1280 520 L1280 760 L0 760Z'
);
const CAPS = P(
  'M260 330 L298 374 L279 365 L262 380 L245 363 L226 374Z M640 350 L678 394 L659 385 L642 400 L625 383 L606 394Z M1070 380 L1104 420 L1087 411 L1072 424 L1055 409 L1040 418Z M840 370 L870 406 L855 399 L841 411 L827 397 L812 406Z M90 400 L120 434 L106 428 L92 440 L78 426 L64 434Z'
);
const MESA = P(
  'M0 500 L90 500 L120 424 L300 424 L330 500 L470 500 L500 452 L660 452 L690 500 L860 500 L890 410 L1080 410 L1110 500 L1280 500 L1280 760 L0 760Z'
);
const MESAF = P(
  'M0 520 L160 520 L190 470 L360 470 L390 520 L620 520 L650 486 L800 486 L830 520 L1000 520 L1030 462 L1180 462 L1210 520 L1280 520 L1280 760 L0 760Z'
);
const TREES = [
  { p: P('M60 600 L110 470 L90 480 L140 360 L120 370 L170 250 L220 370 L200 360 L250 480 L230 470 L280 600Z'), c: 1 },
  { p: P('M330 620 L380 500 L360 510 L410 400 L460 510 L440 500 L490 620Z'), c: 2 },
  { p: P('M560 620 L610 520 L590 530 L640 430 L690 530 L670 520 L720 620Z'), c: 1 },
  { p: P('M760 610 L810 480 L790 490 L840 370 L890 490 L870 480 L920 610Z'), c: 2 },
  { p: P('M980 620 L1040 470 L1020 480 L1080 340 L1140 480 L1120 470 L1180 620Z'), c: 1 },
];
const HILL1 = P('M0 590 Q250 520 520 590 T1040 590 T1280 590 L1280 760 L0 760Z');
const HILL2 = P('M0 650 Q300 600 640 650 T1280 650 L1280 760 L0 760Z');
const MUSH1 = P('M1040 664 Q1060 630 1080 664Z');
const MUSH2 = P('M300 668 Q316 640 332 668Z');
const DUNE1 = P('M0 556 Q160 502 330 552 T660 552 T990 552 T1280 556 L1280 760 L0 760Z');
const DUNE1T = P('M0 556 Q160 502 330 552 T660 552 T990 552 T1280 556');
const DUNE2 = P('M0 622 Q210 574 430 620 T860 620 T1280 622 L1280 760 L0 760Z');
const DUNE2T = P('M0 622 Q210 574 430 620 T860 620 T1280 622');
const DUNE3 = P('M0 674 Q260 636 540 676 T1080 676 T1280 674 L1280 760 L0 760Z');
const TUFTS = P(
  'M80 760 L90 715 L100 745 L112 705 L122 760Z M460 760 L472 720 L484 750 L498 712 L510 760Z M820 760 L830 722 L842 750 L856 708 L866 760Z M1120 760 L1130 728 L1142 752 L1154 718 L1164 760Z'
);
const FCL = P('M0 760 L0 520 Q60 560 70 620 Q120 590 150 650 Q200 640 230 760Z');
const FCR = P('M1280 760 L1280 500 Q1210 540 1200 610 Q1150 580 1120 650 Q1070 640 1050 760Z');
const BR1 = P('M0 420 Q80 400 120 330');
const BR2 = P('M1280 380 Q1190 360 1150 290');
const CONST1 = P('M150 90 L230 130 L300 80 L380 140');
const CONST2 = P('M620 60 L690 110 L760 70 L800 130');
const MOONP = P('M1000 120 A70 70 0 1 0 1062 225 A56 56 0 1 1 1000 120Z');
const MOONL = P('M1006 142 A52 52 0 0 0 1040 216');

function wavePath(y: number): Path2D {
  let d = `M0 ${y} Q40 ${y - 10} 80 ${y}`;
  for (let x = 160; x <= 1280; x += 80) d += ` T${x} ${y}`;
  return P(d);
}
const WAVES = [wavePath(560), wavePath(578), wavePath(596)];
const FRONT_PINE_L = P(
  'M-40 760 L60 470 L40 486 L120 380 L100 392 L170 300 L240 400 L214 388 L280 500 L252 486 L320 760Z'
);
const FRONT_PINE_R = P(
  'M1320 760 L1220 470 L1240 486 L1160 380 L1180 392 L1110 300 L1040 400 L1066 388 L1000 500 L1028 486 L960 760Z'
);

const SKY: { x: number; y: number; z: number; dl: number }[] = [];
const FFLY: { x: number; y: number; dl: number }[] = [];
const SNW: { x: number; dur: number; ph: number; sz: number }[] = [];
const LEAVES: { x: number; dur: number; ph: number; sz: number; sp: number; sw: number; c: number; dr: number }[] = [];
const PETALS: { x: number; dur: number; ph: number; sz: number; sp: number; sw: number; c: number }[] = [];
const SAND: { x: number; y: number; v: number; l: number; a: number }[] = [];
const SPARKS: { x: number; y: number; dur: number; ph: number; sz: number }[] = [];
const BGSTARS: { x: number; y: number; z: number; dl: number }[] = [];
const TULIPS: { x: number; y: number; c: number; h: number }[] = [];
const RTREES: [number, number, number][] = [
  [90, 596, 62],
  [300, 606, 50],
  [520, 592, 68],
  [760, 604, 54],
  [980, 596, 64],
  [1180, 608, 46],
];
const MIST: { y: number; v: number; a: number; w: number }[] = [];
const BUBBLES: { x: number; y: number; dur: number; ph: number; r: number; sw: number }[] = [];
const SPORES: { x: number; y: number; dur: number; ph: number; r: number; c: number }[] = [];
const LANTERNS: { x: number; y: number; dur: number; ph: number; sc: number; sw: number }[] = [];
const REEF_B = P(
  'M0 500 Q95 430 190 480 Q290 360 390 475 Q485 415 585 490 Q690 350 795 470 Q910 395 1015 485 Q1135 370 1280 485 L1280 760 L0 760Z'
);
const REEF_F = P(
  'M0 545 Q130 485 260 535 Q395 435 530 535 Q670 465 810 540 Q960 440 1110 530 Q1200 490 1280 540 L1280 760 L0 760Z'
);

for (let i = 0; i < 30; i++) {
  const [x, y] = pr(i + 3);
  SKY.push({ x: x * 0.95 * 1280, y: y * 0.48 * 760, z: 6 + (i % 4) * 3, dl: i * 0.37 });
}
for (let i = 0; i < 14; i++) {
  const [x, y] = pr(i + 40);
  FFLY.push({ x: x * 1280, y: 520 + y * 180, dl: i * 0.8 });
}
for (let i = 0; i < 80; i++) {
  const [x] = pr(i + 123);
  const [, y2] = pr(i + 321);
  SNW.push({ x: x * 1300, dur: 7 + y2 * 10, ph: y2, sz: 3 + (i % 4) * 1.6 });
}
for (let i = 0; i < 44; i++) {
  const [x, y] = pr(i + 900);
  LEAVES.push({
    x: x * 1340,
    dur: 6 + y * 7,
    ph: y,
    sz: 6 + (i % 3) * 3,
    sp: 0.6 + y,
    sw: 1 + y,
    c: i % 3,
    dr: (x - 0.5) * 90,
  });
}
for (let i = 0; i < 56; i++) {
  const [x, y] = pr(i + 1400);
  PETALS.push({
    x: x * 1340,
    dur: 9 + y * 9,
    ph: y,
    sz: 3.5 + (i % 3) * 1.8,
    sp: 0.4 + y,
    sw: 1.4 + y,
    c: i % 3,
  });
}
for (let i = 0; i < 70; i++) {
  const [x, y] = pr(i + 1900);
  SAND.push({ x: x * 1400, y: 380 + y * 340, v: 40 + y * 90, l: 10 + (i % 4) * 8, a: 0.1 + y * 0.22 });
}
for (let i = 0; i < 46; i++) {
  const [x, y] = pr(i + 2400);
  SPARKS.push({ x: x * 1300, y: 200 + y * 520, dur: 12 + y * 10, ph: y, sz: 2 + (i % 3) * 1.6 });
}
for (let i = 0; i < 80; i++) {
  const [x, y] = pr(i + 77);
  BGSTARS.push({ x, y, z: 5 + (i % 4) * 3, dl: i * 0.37 });
}
for (let i = 0; i < 46; i++) {
  const [x, y] = pr(i + 555);
  TULIPS.push({ x: x * 1280, y: 612 + y * 104, c: i % 3, h: 16 + (i % 4) * 5 });
}
for (let i = 0; i < 3; i++) {
  const [, y] = pr(i + 3100);
  MIST.push({ y: 470 + i * 70, v: 8 + y * 10, a: 0.1 + i * 0.04, w: 520 + i * 160 });
}
for (let i = 0; i < 42; i++) {
  const [x, y] = pr(i + 3500);
  BUBBLES.push({ x: x * 1260 + 10, y: 780, dur: 8 + y * 9, ph: y, r: 4 + (i % 5) * 2.8, sw: 12 + (i % 4) * 6 });
}
for (let i = 0; i < 52; i++) {
  const [x, y] = pr(i + 4100);
  SPORES.push({ x: x * 1280, y: 240 + y * 480, dur: 11 + y * 8, ph: y, r: 2.5 + (i % 4) * 1.4, c: i % 3 });
}
for (let i = 0; i < 16; i++) {
  const [x, y] = pr(i + 4600);
  LANTERNS.push({ x: 80 + x * 1120, y: 720, dur: 16 + y * 10, ph: y, sc: 0.58 + (i % 3) * 0.22, sw: 14 + (i % 3) * 8 });
}

let grainCanvas: HTMLCanvasElement | null = null;
const grainPatterns = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();

function grainPat(g: CanvasRenderingContext2D): CanvasPattern | null {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 64;
    grainCanvas.height = 64;
    const gg = grainCanvas.getContext('2d');
    if (gg) {
      const id = gg.createImageData(64, 64);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = 186 + ((Math.random() * 70) | 0);
        id.data[i] = v;
        id.data[i + 1] = v;
        id.data[i + 2] = v;
        id.data[i + 3] = 52;
      }
      gg.putImageData(id, 0, 0);
    }
  }
  if (!grainPatterns.has(g)) {
    grainPatterns.set(g, g.createPattern(grainCanvas, 'repeat'));
  }
  return grainPatterns.get(g) ?? null;
}

function drawSky(g: CanvasRenderingContext2D, pal: ScenePalette): void {
  const sky = g.createLinearGradient(0, 19, 0, 703);
  sky.addColorStop(0, pal.sky1);
  sky.addColorStop(1, pal.sky2);
  g.fillStyle = sky;
  g.fillRect(-90, -90, 1460, 940);
}

function drawCelestial(
  g: CanvasRenderingContext2D,
  t: number,
  pal: ScenePalette,
  cfg: SceneConfig,
  ox: number,
  oy: number
): void {
  g.save();
  g.translate(ox * 0.05, oy * 0.05);

  if (cfg.underwater) {
    /* Superfície iluminada e feixes suaves submersos */
    const surf = g.createLinearGradient(0, -10, 0, 88);
    surf.addColorStop(0, rgba(pal.moon, 0.42));
    surf.addColorStop(1, rgba(pal.moon, 0));
    g.fillStyle = surf;
    g.fillRect(-90, -10, 1460, 98);

    g.save();
    g.globalCompositeOperation = 'screen';
    [
      [210, 110, 0],
      [510, 150, 1.3],
      [830, 130, 2.4],
      [1090, 95, 3.7],
    ].forEach(([rx, rw, ph]) => {
      const sway = Math.sin(t * 0.45 + ph) * 24;
      const ray = g.createLinearGradient(rx, 0, rx + 110 + sway, 620);
      ray.addColorStop(0, rgba(pal.moonglow, 0.2));
      ray.addColorStop(0.6, rgba(pal.moonglow, 0.06));
      ray.addColorStop(1, rgba(pal.moonglow, 0));
      g.fillStyle = ray;
      g.beginPath();
      g.moveTo(rx - rw * 0.35, -10);
      g.lineTo(rx + rw * 0.45, -10);
      g.lineTo(rx + rw * 1.45 + sway, 640);
      g.lineTo(rx - rw * 0.15 + sway, 640);
      g.closePath();
      g.fill();
    });
    g.restore();

    const off = T1280(3.2 * t + ox * 0.05);
    tile(g, off, () => {
      SKY.forEach((s) => {
        const al = 0.16 + 0.34 * (0.5 - 0.5 * Math.cos(TAU * (((t + s.dl) % 5) / 5)));
        drawSpark(g, s.x, 90 + s.y * 1.15, s.z * 0.75, pal.star, al);
      });
    });
    g.restore();
    return;
  }

  const halo = g.createRadialGradient(1000, 190, 0, 1000, 190, 180);
  halo.addColorStop(0, rgba(pal.moon, 0.5));
  halo.addColorStop(1, rgba(pal.moon, 0));
  g.fillStyle = halo;
  g.beginPath();
  g.arc(1000, 190, 180, 0, TAU);
  g.fill();
  g.fillStyle = pal.moon;
  g.fill(MOONP);
  g.strokeStyle = pal.moonglow;
  g.lineWidth = 2;
  g.stroke(MOONP);
  strokeP(g, MOONL, pal.cons, 3);

  const off = T1280(3.2 * t + ox * 0.05);
  tile(g, off, () => {
    g.save();
    g.globalAlpha = 0.7;
    strokeP(g, CONST1, pal.cons, 1, [4, 5]);
    strokeP(g, CONST2, pal.cons, 1, [4, 5]);
    g.restore();
    SKY.forEach((s) => {
      const al = 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(TAU * (((t + s.dl) % 5) / 5)));
      drawSpark(g, s.x, s.y, s.z, pal.star, al);
    });
  });

  if (cfg.planets) {
    /* Planeta com anéis e lua pastel para a Via Láctea */
    g.save();
    g.translate(250, 170 + Math.sin(t * 0.35) * 4);
    const pg = g.createRadialGradient(-16, -18, 6, 0, 0, 56);
    pg.addColorStop(0, pal.fl2);
    pg.addColorStop(0.55, pal.fl1);
    pg.addColorStop(1, pal.mtn2);
    g.fillStyle = pg;
    g.shadowColor = pal.moonglow;
    g.shadowBlur = 24;
    g.beginPath();
    g.arc(0, 0, 48, 0, TAU);
    g.fill();
    g.shadowBlur = 0;

    g.save();
    g.rotate(-0.32);
    g.strokeStyle = rgba(pal.paper, 0.68);
    g.lineWidth = 8;
    g.beginPath();
    g.ellipse(0, 0, 92, 22, 0, 0.15, Math.PI - 0.15);
    g.stroke();
    g.strokeStyle = rgba(pal.fl3, 0.55);
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, 108, 27, 0, 0.12, Math.PI - 0.12);
    g.stroke();
    g.restore();
    g.restore();

    /* Planeta menor azulado */
    g.save();
    g.translate(520, 112 + Math.cos(t * 0.4) * 3);
    const sm = g.createRadialGradient(-6, -6, 2, 0, 0, 22);
    sm.addColorStop(0, '#ffffff');
    sm.addColorStop(0.5, pal.fl3);
    sm.addColorStop(1, pal.mtn2);
    g.fillStyle = sm;
    g.beginPath();
    g.arc(0, 0, 20, 0, TAU);
    g.fill();
    g.restore();
  }

  if (cfg.shooting) {
    [
      [921, 87, 0],
      [384, 156, 8],
    ].forEach((sh) => {
      const p = ((t + sh[2]) % 16) / 16;
      let x = sh[0];
      let y = sh[1];
      let al = 0;
      if (p >= 0.8 && p < 0.92) {
        const s = (p - 0.8) / 0.12;
        x -= 380 * s;
        y += 160 * s;
        al = 1;
      } else if (p >= 0.92 && p < 0.95) {
        const s = (p - 0.92) / 0.03;
        x -= 380 + 100 * s;
        y += 160 + 45 * s;
        al = 1 - s;
      }
      if (al > 0) {
        g.save();
        g.globalAlpha = al;
        const tr = g.createLinearGradient(x, y, x + 103, y - 38);
        tr.addColorStop(0, pal.star);
        tr.addColorStop(1, rgba(pal.star, 0));
        g.strokeStyle = tr;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 103, y - 38);
        g.stroke();
        g.fillStyle = pal.star;
        g.shadowColor = pal.star;
        g.shadowBlur = 9;
        g.beginPath();
        g.arc(x, y, 2.3, 0, TAU);
        g.fill();
        g.restore();
      }
    });
  }

  if (cfg.aurora) {
    g.save();
    g.globalCompositeOperation = 'screen';
    try {
      g.filter = 'blur(26px)';
    } catch {
      /* ignore */
    }
    for (let i = 0; i < 3; i++) {
      const ph = (t / 15 + i / 3) % 2;
      const tri = ph < 1 ? ph : 2 - ph;
      g.save();
      g.globalAlpha = 0.5 - [0, 0.15, 0.25][i];
      g.translate(640, [122, 217, 303][i] + -34 * tri);
      g.rotate(((-4 + 8 * tri) * Math.PI) / 180);
      g.scale(1 + 0.12 * tri, 1);
      const ag = g.createLinearGradient(-750, 0, 750, 0);
      ag.addColorStop(0, 'rgba(0,0,0,0)');
      ag.addColorStop(0.25, '#3dffb0');
      ag.addColorStop(0.55, '#4ad8ff');
      ag.addColorStop(0.8, '#a56bff');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = ag;
      g.beginPath();
      g.ellipse(0, 0, 750, 70, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    try {
      g.filter = 'none';
    } catch {
      /* ignore */
    }
    g.restore();
  }

  if (cfg.cloudTop) {
    for (let r = 0; r < 3; r++) {
      const offC = T1280((4 + r * 5) * t + r * 300 + ox * 0.05);
      tile(g, offC, () => {
        for (let i = 0; i < 5; i++) {
          puff(g, i * 300 + 80, 90 + r * 72, 64 - r * 10, r % 2 ? pal.cloud2 : pal.cloud1, 0.16 + r * 0.05);
        }
      });
    }
  }
  g.restore();
}

function drawMountains(
  g: CanvasRenderingContext2D,
  t: number,
  pal: ScenePalette,
  cfg: SceneConfig,
  ox: number,
  oy: number
): void {
  if (!cfg.mountains) return;
  g.save();
  g.translate(0, oy * 0.15);
  const off = T1280(9.62 * t + ox * 0.15);
  tile(g, off, () => {
    if (cfg.mountains === 'mesa') {
      g.fillStyle = pal.mtn2;
      g.fill(MESAF);
      g.save();
      g.globalAlpha = 0.9;
      g.fillStyle = pal.mtn1;
      g.fill(MESA);
      g.restore();
      g.save();
      g.globalAlpha = 0.22;
      g.strokeStyle = pal.moon;
      g.lineWidth = 2;
      g.stroke(MESA);
      g.restore();
    } else if (cfg.mountains === 'reef') {
      g.fillStyle = pal.mtn1;
      g.fill(REEF_B);
      g.save();
      g.globalAlpha = 0.88;
      g.fillStyle = pal.mtn2;
      g.fill(REEF_F);
      g.restore();
      g.save();
      g.globalAlpha = 0.24;
      strokeP(g, REEF_F, pal.moonglow, 2.2);
      g.restore();
    } else if (cfg.mountains === 'planets') {
      g.save();
      g.globalAlpha = 0.55;
      g.fillStyle = pal.mtn2;
      g.fill(MTN_B);
      g.globalAlpha = 0.72;
      g.fillStyle = pal.mtn1;
      g.fill(MTN_F);
      g.globalAlpha = 0.35;
      strokeP(g, MTN_F, pal.moonglow, 2.5);
      g.restore();
    } else {
      g.fillStyle = pal.mtn1;
      g.fill(MTN_B);
      g.save();
      g.globalAlpha = 0.85;
      g.fillStyle = pal.mtn2;
      g.fill(MTN_F);
      g.restore();
      if (cfg.mountains === 'snow') {
        g.save();
        g.globalAlpha = 0.92;
        g.fillStyle = pal.fl1;
        g.fill(CAPS);
        g.restore();
      }
    }
  });
  g.restore();
}

function drawIslands(g: CanvasRenderingContext2D, t: number, pal: ScenePalette, ox: number): void {
  const off = T1280(6.4 * t + ox * 0.2);
  tile(g, off, () => {
    [
      [220, 180, 0.9],
      [760, 130, 0.7],
      [1080, 240, 0.55],
    ].forEach((is, i) => {
      const yy = is[1] + Math.sin(TAU * (t / 9 + i * 0.3)) * 9;
      g.save();
      g.translate(is[0], yy);
      g.scale(is[2], is[2]);
      g.fillStyle = pal.mtn2;
      g.beginPath();
      g.moveTo(-64, 4);
      g.quadraticCurveTo(-10, 86, 4, 96);
      g.quadraticCurveTo(30, 60, 64, 4);
      g.closePath();
      g.fill();
      g.fillStyle = pal.hill2;
      g.beginPath();
      g.ellipse(0, 0, 70, 17, 0, 0, TAU);
      g.fill();
      g.fillStyle = pal.hill1;
      g.beginPath();
      g.ellipse(0, -5, 64, 12, 0, 0, TAU);
      g.fill();
      g.fillStyle = pal.wood;
      g.fillRect(-3, -34, 6, 30);
      g.fillStyle = pal.for2;
      g.beginPath();
      g.arc(0, -42, 17, 0, TAU);
      g.arc(-13, -33, 11, 0, TAU);
      g.arc(13, -33, 11, 0, TAU);
      g.fill();
      g.fillStyle = pal.fl2;
      g.beginPath();
      g.arc(26, -12, 4, 0, TAU);
      g.arc(-30, -10, 3.4, 0, TAU);
      g.fill();
      g.restore();
    });
  });
}

function drawCastle(g: CanvasRenderingContext2D, x: number, by: number, s: number, pal: ScenePalette, t: number): void {
  g.save();
  g.translate(x, by);
  g.scale(s, s);
  const tower = (tx: number, h: number, w: number) => {
    g.fillStyle = pal.wall;
    g.fillRect(tx - w / 2, -h, w, h);
    g.fillStyle = pal.roof;
    g.beginPath();
    g.moveTo(tx - w / 2 - 7, -h);
    g.lineTo(tx, -h - 54);
    g.lineTo(tx + w / 2 + 7, -h);
    g.closePath();
    g.fill();
    g.strokeStyle = rgba(pal.moon, 0.35);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(tx, -h - 54);
    g.lineTo(tx, -h - 88);
    g.stroke();
    const f = 7 * Math.sin(TAU * (t / 2.2) + tx * 0.02);
    g.fillStyle = pal.fl1;
    g.beginPath();
    g.moveTo(tx, -h - 88);
    g.lineTo(tx + 32 + f, -h - 79);
    g.lineTo(tx, -h - 68);
    g.closePath();
    g.fill();
    for (let k = 1; k <= 3; k++) {
      const wy = -h + 16 + k * 22;
      g.save();
      g.globalAlpha = 0.75 + 0.25 * Math.sin(TAU * (t / 3.4) + k + tx);
      g.fillStyle = pal.win;
      g.shadowColor = pal.win;
      g.shadowBlur = 14;
      rr(g, tx - 6, wy, 12, 17, 6);
      g.fill();
      g.restore();
    }
  };
  g.fillStyle = pal.wall;
  g.fillRect(-152, -92, 304, 92);
  for (let i = -152; i < 152; i += 32) g.fillRect(i, -106, 18, 16);
  tower(-122, 152, 56);
  tower(122, 152, 56);
  tower(0, 208, 74);
  g.fillStyle = '#080c1c';
  g.beginPath();
  g.moveTo(-25, 0);
  g.lineTo(-25, -44);
  g.arc(0, -44, 25, Math.PI, 0);
  g.lineTo(25, 0);
  g.closePath();
  g.fill();
  g.save();
  g.globalAlpha = 0.5;
  g.fillStyle = pal.win;
  g.beginPath();
  g.arc(0, -40, 10, Math.PI, 0);
  g.fill();
  g.restore();
  g.restore();
}

function drawMid(
  g: CanvasRenderingContext2D,
  t: number,
  pal: ScenePalette,
  cfg: SceneConfig,
  ox: number,
  oy: number
): void {
  g.save();
  g.translate(0, oy * 0.35);
  const o35 = ox * 0.35;
  const off = T1280(22.46 * t + o35);

  if (cfg.mid === 'pine') {
    tile(g, off, () =>
      TREES.forEach((tr) => {
        g.fillStyle = tr.c === 1 ? pal.for1 : pal.for2;
        g.fill(tr.p);
      })
    );
  } else if (cfg.mid === 'round') {
    tile(g, off, () =>
      RTREES.forEach((tr, i) => {
        const [x, y, r] = tr;
        g.fillStyle = pal.wood;
        g.fillRect(x - r * 0.08, y - r * 0.35, r * 0.16, r * 0.6);
        g.fillStyle = i % 2 ? pal.for2 : pal.for1;
        g.beginPath();
        g.arc(x, y - r * 0.58, r * 0.6, 0, TAU);
        g.arc(x - r * 0.52, y - r * 0.3, r * 0.44, 0, TAU);
        g.arc(x + r * 0.52, y - r * 0.32, r * 0.46, 0, TAU);
        g.fill();
        g.save();
        g.globalAlpha = 0.5;
        g.fillStyle = pal.leaf3 || pal.fl2;
        g.beginPath();
        g.arc(x - r * 0.22, y - r * 0.78, r * 0.28, 0, TAU);
        g.fill();
        g.restore();
        g.save();
        g.globalAlpha = 0.65;
        g.fillStyle = pal.leaf2 || pal.fl3;
        g.beginPath();
        g.arc(x + r * 0.36, y - r * 0.6, r * 0.2, 0, TAU);
        g.fill();
        g.restore();
      })
    );
  } else if (cfg.mid === 'sea') {
    tile(g, off, () => {
      g.fillStyle = pal.sea;
      g.fillRect(0, 545, 1280, 215);
      g.save();
      g.globalAlpha = 0.28;
      g.fillStyle = pal.moon;
      [
        [985, 556, 26, 3],
        [1005, 566, 16, 2.5],
        [992, 576, 22, 3],
        [1008, 586, 12, 2],
      ].forEach((e) => {
        g.beginPath();
        g.ellipse(e[0], e[1], e[2], e[3], 0, 0, TAU);
        g.fill();
      });
      g.restore();
      WAVES.forEach((w, i) => {
        g.save();
        g.globalAlpha = [0.45, 0.3, 0.22][i];
        strokeP(g, w, pal.cons, [2.5, 2, 2][i]);
        g.restore();
      });
    });
  } else if (cfg.mid === 'dunes') {
    const o2 = T1280(9.62 * t + o35);
    tile(g, o2, () => {
      g.fillStyle = pal.sand1;
      g.fill(DUNE1);
      g.save();
      g.globalAlpha = 0.3;
      strokeP(g, DUNE1T, pal.moon, 2.4);
      g.restore();
    });
  } else if (cfg.mid === 'hedge') {
    tile(g, off, () => {
      g.fillStyle = pal.for1;
      for (let x = -30; x < 1330; x += 96) {
        g.beginPath();
        g.arc(x, 566, 54, 0, TAU);
        g.fill();
      }
      g.fillRect(-30, 566, 1390, 194);
      g.save();
      g.globalAlpha = 0.45;
      g.fillStyle = pal.for2;
      for (let x = 18; x < 1330; x += 96) {
        g.beginPath();
        g.arc(x, 556, 36, 0, TAU);
        g.fill();
      }
      g.restore();
      g.save();
      g.globalAlpha = 0.8;
      g.fillStyle = pal.fl1;
      for (let x = 40; x < 1300; x += 140) {
        g.beginPath();
        g.arc(x, 540, 4, 0, TAU);
        g.fill();
      }
      g.restore();
      if (cfg.fence) {
        g.save();
        g.globalAlpha = 0.85;
        g.fillStyle = pal.wood;
        for (let x = 0; x < 1300; x += 46) {
          rr(g, x, 566, 9, 54, 4);
          g.fill();
        }
        g.fillRect(0, 580, 1300, 6);
        g.fillRect(0, 600, 1300, 6);
        g.restore();
      }
    });
  } else if (cfg.mid === 'castle') {
    tile(g, off, () => {
      g.fillStyle = pal.hill2;
      g.beginPath();
      g.moveTo(330, 660);
      g.quadraticCurveTo(640, 470, 950, 660);
      g.closePath();
      g.fill();
      drawCastle(g, 640, 560, 1.05, pal, t);
      g.fillStyle = pal.for1;
      [
        [380, 640, 44],
        [900, 644, 40],
        [300, 652, 34],
        [980, 650, 32],
      ].forEach((p) => {
        g.beginPath();
        g.moveTo(p[0] - p[2], p[1]);
        g.lineTo(p[0], p[1] - p[2] * 2.4);
        g.lineTo(p[0] + p[2], p[1]);
        g.closePath();
        g.fill();
      });
    });
  } else if (cfg.mid === 'cloudbank') {
    tile(g, off, () => {
      for (let i = 0; i < 9; i++) {
        puff(g, i * 150 + 40, 556 + (i % 3) * 20, 66 + (i % 4) * 13, i % 2 ? pal.cloud1 : pal.cloud2, 0.92);
      }
    });
  } else if (cfg.mid === 'sakura') {
    tile(g, off, () => {
      /* Torii sereno distante */
      g.save();
      g.translate(970, 588);
      g.fillStyle = pal.wood;
      g.fillRect(-34, -84, 9, 84);
      g.fillRect(25, -84, 9, 84);
      g.fillRect(-44, -68, 88, 7);
      g.beginPath();
      g.moveTo(-54, -84);
      g.quadraticCurveTo(0, -92, 54, -84);
      g.lineTo(48, -94);
      g.quadraticCurveTo(0, -101, -48, -94);
      g.closePath();
      g.fill();
      g.restore();

      RTREES.forEach(([x, y, r], i) => {
        g.fillStyle = pal.wood;
        g.beginPath();
        g.moveTo(x - r * 0.1, y + 20);
        g.quadraticCurveTo(x - r * 0.04, y - r * 0.3, x - r * 0.16, y - r * 0.72);
        g.lineTo(x + r * 0.08, y - r * 0.72);
        g.quadraticCurveTo(x + r * 0.06, y - r * 0.3, x + r * 0.1, y + 20);
        g.closePath();
        g.fill();
        const c1 = i % 2 ? pal.for1 : pal.for2;
        const c2 = i % 2 ? pal.for2 : pal.fl1;
        g.fillStyle = c1;
        g.beginPath();
        g.arc(x, y - r * 0.78, r * 0.64, 0, TAU);
        g.arc(x - r * 0.56, y - r * 0.52, r * 0.48, 0, TAU);
        g.arc(x + r * 0.54, y - r * 0.56, r * 0.46, 0, TAU);
        g.fill();
        g.save();
        g.globalAlpha = 0.58;
        g.fillStyle = c2;
        g.beginPath();
        g.arc(x - r * 0.18, y - r * 0.94, r * 0.34, 0, TAU);
        g.arc(x + r * 0.34, y - r * 0.7, r * 0.26, 0, TAU);
        g.fill();
        g.restore();
      });
    });
  } else if (cfg.mid === 'coral') {
    tile(g, off, () => {
      for (let x = 40; x < 1260; x += 95) {
        const h = 115 + (x % 4) * 32;
        const sw = Math.sin(t * 1.1 + x * 0.03) * 16;
        g.strokeStyle = x % 190 === 40 ? pal.for1 : pal.for2;
        g.lineWidth = 10;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, 635);
        g.bezierCurveTo(x - 16 + sw * 0.5, 635 - h * 0.38, x + 18 + sw, 635 - h * 0.72, x + sw, 635 - h);
        g.stroke();
      }
      [
        [200, 610, pal.fl1, 46],
        [470, 622, pal.fl3, 38],
        [790, 608, pal.fl2, 42],
        [1060, 618, pal.fl1, 44],
      ].forEach(([cx, cy, col, r], idx) => {
        g.save();
        g.translate(cx as number, cy as number);
        g.fillStyle = col as string;
        g.globalAlpha = 0.72;
        for (let b = -2; b <= 2; b++) {
          g.save();
          g.rotate(b * 0.28 + Math.sin(t + idx + b) * 0.04);
          rr(g, -6, -(r as number), 12, r as number, 6);
          g.fill();
          g.restore();
        }
        g.restore();
      });
    });
  } else if (cfg.mid === 'lagoon') {
    tile(g, off, () => {
      g.fillStyle = pal.sea;
      g.fillRect(0, 540, 1280, 220);
      g.save();
      g.globalAlpha = 0.25;
      g.fillStyle = pal.moon;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(988 + Math.sin(t * 0.8 + k) * 6, 558 + k * 14, 34 - k * 5, 3.2, 0, 0, TAU);
        g.fill();
      }
      g.restore();
      [140, 390, 660, 880, 1130].forEach((lx, i) => {
        const ly = 588 + (i % 2) * 18;
        g.fillStyle = pal.for2;
        g.beginPath();
        g.ellipse(lx, ly, 24, 6.5, 0, 0.25, TAU - 0.15);
        g.lineTo(lx, ly);
        g.closePath();
        g.fill();
        if (i % 2 === 0) {
          g.fillStyle = pal.fl1;
          g.beginPath();
          g.ellipse(lx - 4, ly - 5, 5, 8, -0.35, 0, TAU);
          g.ellipse(lx + 4, ly - 5, 5, 8, 0.35, 0, TAU);
          g.ellipse(lx, ly - 7, 5, 9, 0, 0, TAU);
          g.fill();
        }
      });
    });
  } else if (cfg.mid === 'nebula') {
    tile(g, off, () => {
      for (let i = 0; i < 8; i++) {
        const cx = i * 170 + 60;
        const cy = 530 + (i % 3) * 26;
        puff(g, cx, cy, 78 + (i % 3) * 18, i % 2 ? pal.for1 : pal.for2, 0.42);
      }
      g.save();
      g.globalAlpha = 0.55;
      for (let i = 0; i < 12; i++) {
        drawSpark(g, i * 112 + 40, 505 + (i % 4) * 22, 6 + (i % 3) * 2, pal.fl2, 0.65);
      }
      g.restore();
    });
  } else if (cfg.mid === 'mushrooms') {
    tile(g, off, () => {
      [
        [150, 622, 1.0, pal.fl1],
        [340, 630, 0.72, pal.fl2],
        [560, 616, 1.15, pal.fl3],
        [820, 626, 0.85, pal.fl1],
        [1050, 618, 1.05, pal.fl2],
      ].forEach(([mx, my, sc, glow]) => {
        g.save();
        g.translate(mx as number, my as number);
        g.scale(sc as number, sc as number);
        g.fillStyle = pal.paper;
        g.globalAlpha = 0.82;
        g.beginPath();
        g.moveTo(-11, 0);
        g.quadraticCurveTo(-7, -42, -5, -72);
        g.lineTo(5, -72);
        g.quadraticCurveTo(7, -42, 11, 0);
        g.closePath();
        g.fill();
        g.globalAlpha = 0.95;
        g.fillStyle = pal.for1;
        g.shadowColor = glow as string;
        g.shadowBlur = 16;
        g.beginPath();
        g.ellipse(0, -72, 46, 22, 0, Math.PI, TAU);
        g.quadraticCurveTo(0, -64, -46, -72);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = glow as string;
        g.beginPath();
        g.arc(-18, -82, 4.5, 0, TAU);
        g.arc(14, -84, 5.5, 0, TAU);
        g.arc(-2, -90, 3.5, 0, TAU);
        g.fill();
        g.restore();
      });
    });
  } else if (cfg.mid === 'library') {
    tile(g, off, () => {
      g.fillStyle = pal.wall;
      g.fillRect(0, 360, 1280, 260);
      for (let x = 40; x < 1280; x += 210) {
        /* Estante em arco */
        g.fillStyle = pal.wood;
        g.fillRect(x, 380, 150, 230);
        g.fillStyle = pal.for1;
        g.beginPath();
        g.arc(x + 75, 420, 62, Math.PI, 0);
        g.lineTo(x + 137, 595);
        g.lineTo(x + 13, 595);
        g.closePath();
        g.fill();
        /* Prateleiras e lombadas */
        for (let r = 0; r < 3; r++) {
          const sy = 448 + r * 48;
          g.fillStyle = pal.wood;
          g.fillRect(x + 12, sy, 126, 6);
          for (let b = 0; b < 9; b++) {
            g.fillStyle = [pal.fl1, pal.fl2, pal.fl3, pal.for2][(b + r) % 4];
            g.globalAlpha = 0.72;
            rr(g, x + 18 + b * 13, sy - 26 - ((b + r) % 3) * 4, 10, 26 + ((b + r) % 3) * 4, 2);
            g.fill();
          }
          g.globalAlpha = 1;
        }
        /* Vela/lanterna acolhedora */
        g.save();
        g.fillStyle = pal.win;
        g.shadowColor = pal.win;
        g.shadowBlur = 16;
        g.beginPath();
        g.arc(x + 178, 490, 5, 0, TAU);
        g.fill();
        g.restore();
      }
    });
  }
  g.restore();
}

function drawGround(
  g: CanvasRenderingContext2D,
  t: number,
  pal: ScenePalette,
  cfg: SceneConfig,
  ox: number,
  oy: number
): void {
  g.save();
  g.translate(0, oy * 0.6);
  const o6 = ox * 0.6;
  const off = T1280(38.79 * t + o6);
  if (cfg.ground === 'dunes') {
    const offA = T1280(30 * t + o6);
    tile(g, offA, () => {
      g.fillStyle = pal.sand2;
      g.fill(DUNE2);
      g.save();
      g.globalAlpha = 0.26;
      strokeP(g, DUNE2T, pal.moon, 2.2);
      g.restore();
    });
    tile(g, off, () => {
      g.fillStyle = pal.sand3;
      g.fill(DUNE3);
      g.save();
      g.globalAlpha = 0.2;
      strokeP(g, DUNE3, pal.moon, 1.6);
      g.restore();
    });
  } else if (cfg.ground === 'clouds') {
    tile(g, off, () => {
      for (let i = 0; i < 8; i++) {
        puff(g, i * 170 + 50, 636 + (i % 3) * 22, 86 + (i % 4) * 16, i % 2 ? pal.cloud1 : pal.cloud2, 0.96);
      }
      g.fillStyle = pal.cloud2;
      g.fillRect(0, 676, 1280, 90);
    });
  } else if (cfg.ground === 'water') {
    tile(g, off, () => {
      g.fillStyle = pal.sea;
      g.fillRect(0, 600, 1280, 160);
      g.fillStyle = pal.hill1;
      g.fill(HILL1);
      g.fillStyle = pal.hill2;
      g.fill(HILL2);
      g.save();
      g.globalAlpha = 0.22;
      strokeP(g, WAVES[1], pal.moonglow, 2.2);
      g.restore();
    });
  } else if (cfg.ground === 'nebula') {
    tile(g, off, () => {
      g.fillStyle = pal.hill1;
      g.fill(HILL1);
      g.fillStyle = pal.hill2;
      g.fill(HILL2);
      g.save();
      g.globalAlpha = 0.4;
      strokeP(g, DUNE1T, pal.moonglow, 2.4);
      g.restore();
      for (let i = 0; i < 10; i++) {
        drawSpark(g, i * 128 + 42, 650 + (i % 3) * 24, 5 + (i % 3) * 2, pal.fl2, 0.72);
      }
    });
  } else if (cfg.ground === 'terrace') {
    tile(g, off, () => {
      g.fillStyle = pal.hill1;
      g.fillRect(0, 588, 1280, 172);
      g.fillStyle = pal.hill2;
      g.fillRect(0, 634, 1280, 126);
      g.strokeStyle = rgba(pal.moonglow, 0.25);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, 588);
      g.lineTo(1280, 588);
      g.moveTo(0, 634);
      g.lineTo(1280, 634);
      g.stroke();
      for (let x = 0; x <= 1280; x += 128) {
        g.beginPath();
        g.moveTo(x, 588);
        g.lineTo(x - 44, 760);
        g.stroke();
      }
    });
  } else {
    tile(g, off, () => {
      g.fillStyle = pal.hill1;
      g.fill(HILL1);
      g.fillStyle = pal.hill2;
      g.fill(HILL2);
      g.fillStyle = pal.for1;
      g.fillRect(138, 640, 4, 22);
      g.fillRect(598, 660, 4, 20);
      g.fillRect(898, 650, 4, 22);
      g.fillStyle = pal.fl1;
      g.beginPath();
      g.arc(140, 640, 9, 0, TAU);
      g.fill();
      g.fillStyle = pal.fl2;
      g.beginPath();
      g.arc(600, 660, 8, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(900, 650, 9, 0, TAU);
      g.fill();
      g.fillStyle = pal.fl1;
      g.fill(MUSH1);
      g.fillStyle = pal.paper;
      g.fillRect(1056, 664, 8, 14);
      g.fillStyle = pal.fl3;
      g.fill(MUSH2);
      g.fillStyle = pal.paper;
      g.fillRect(312, 668, 8, 12);
      if (cfg.mid === 'hedge') {
        TULIPS.forEach((tp) => {
          const sw = Math.sin(TAU * (t / 4) + tp.x * 0.01) * 2.4;
          g.strokeStyle = pal.for2;
          g.lineWidth = 2.4;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(tp.x, tp.y);
          g.quadraticCurveTo(tp.x + sw, tp.y - tp.h * 0.6, tp.x + sw, tp.y - tp.h);
          g.stroke();
          const c = [pal.fl1, pal.fl2, pal.fl3][tp.c];
          g.fillStyle = c;
          const hx = tp.x + sw;
          const hy = tp.y - tp.h;
          g.beginPath();
          g.ellipse(hx, hy, 6, 7.5, 0, 0, TAU);
          g.fill();
          g.beginPath();
          g.ellipse(hx - 4.5, hy - 2, 3.4, 5.6, -0.4, 0, TAU);
          g.fill();
          g.beginPath();
          g.ellipse(hx + 4.5, hy - 2, 3.4, 5.6, 0.4, 0, TAU);
          g.fill();
        });
      }
    });
  }
  g.restore();
}

function drawFireflies(g: CanvasRenderingContext2D, t: number, ox: number): void {
  const o6 = ox * 0.6;
  FFLY.forEach((f) => {
    const p = ((t + f.dl) % 9) / 9;
    const al = p < 0.3 ? (p / 0.3) * 0.9 : p < 0.7 ? 0.9 : ((1 - p) / 0.3) * 0.9;
    if (al <= 0) return;
    const y = f.y - 70 * p;
    for (let k = -1; k < 2; k++) {
      const xx = (((f.x + 34 * p - o6 + k * 1280) % 1280) + 1280) % 1280;
      g.save();
      g.globalAlpha = al;
      g.fillStyle = '#ffe9a0';
      g.shadowColor = '#e8c86a';
      g.shadowBlur = 11;
      g.beginPath();
      g.arc(xx, y, 3, 0, TAU);
      g.fill();
      g.restore();
    }
  });
}

function drawWeather(g: CanvasRenderingContext2D, t: number, pal: ScenePalette, cfg: SceneConfig): void {
  const w = cfg.weather;
  if (!w) return;
  if (w === 'snow') {
    SNW.forEach((f) => {
      const p = (t / f.dur + f.ph) % 1;
      const x = f.x + 40 * p;
      const y = -14 + p * 760;
      g.save();
      g.globalAlpha = p < 0.12 ? (p / 0.12) * 0.9 : 0.92 - 0.62 * p;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, f.sz / 2, 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (w === 'leaves') {
    LEAVES.forEach((f) => {
      const p = (t / f.dur + f.ph) % 1;
      const x = f.x + Math.sin(TAU * (p * f.sw + f.ph)) * 48 + p * f.dr;
      const y = -24 + p * 780;
      g.save();
      g.translate(x, y);
      g.rotate(TAU * (p * f.sp + f.ph) * 2);
      g.fillStyle = [pal.leaf1, pal.leaf2, pal.leaf3][f.c];
      g.globalAlpha = 0.92;
      g.beginPath();
      g.ellipse(0, 0, f.sz, f.sz * 0.52, 0, 0, TAU);
      g.fill();
      g.strokeStyle = rgba(pal.wood, 0.6);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-f.sz, 0);
      g.lineTo(f.sz, 0);
      g.stroke();
      g.restore();
    });
  } else if (w === 'petals') {
    PETALS.forEach((f) => {
      const p = (t / f.dur + f.ph) % 1;
      const x = f.x + Math.sin(TAU * (p * f.sw + f.ph)) * 60;
      const y = -20 + p * 770;
      g.save();
      g.translate(x, y);
      g.rotate(TAU * (p * f.sp + f.ph));
      g.globalAlpha = 0.85;
      g.fillStyle = [pal.petal, pal.fl1, '#fff5fa'][f.c];
      g.beginPath();
      g.ellipse(0, 0, f.sz, f.sz * 0.62, 0, 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (w === 'sand') {
    SAND.forEach((f) => {
      const x = ((f.x + t * f.v) % 1440) - 80;
      const y = f.y + Math.sin(TAU * (t / 6 + f.x * 0.01)) * 10;
      g.save();
      g.globalAlpha = f.a;
      g.strokeStyle = pal.fl2;
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + f.l, y - 1.5);
      g.stroke();
      g.restore();
    });
  } else if (w === 'mist') {
    MIST.forEach((m, i) => {
      const x = ((m.v * t + i * 420) % 1900) - 320;
      const gr = g.createRadialGradient(x, m.y, 0, x, m.y, m.w);
      gr.addColorStop(0, rgba(pal.mist, m.a + 0.12));
      gr.addColorStop(1, rgba(pal.mist, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x, m.y, m.w, m.w * 0.22, 0, 0, TAU);
      g.fill();
    });
  } else if (w === 'sparkle') {
    SPARKS.forEach((f) => {
      const p = (t / f.dur + f.ph) % 1;
      const y = f.y - p * 180;
      const x = f.x + Math.sin(TAU * (p * 2 + f.ph)) * 26;
      const al = Math.sin(Math.PI * p) * 0.85;
      drawSpark(g, x, y, f.sz * 3.2, pal.fl2, al);
    });
  } else if (w === 'bubbles') {
    BUBBLES.forEach((b) => {
      const p = (t / b.dur + b.ph) % 1;
      const y = b.y - p * 820;
      const x = b.x + Math.sin(TAU * (p * 2 + b.ph)) * b.sw;
      const al = Math.sin(Math.PI * p) * 0.55;
      g.save();
      g.globalAlpha = al;
      g.strokeStyle = pal.fl1;
      g.lineWidth = 1.6;
      g.fillStyle = rgba(pal.moon, 0.16);
      g.beginPath();
      g.arc(x, y, b.r, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(x - b.r * 0.35, y - b.r * 0.35, Math.max(1.2, b.r * 0.25), 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (w === 'spores') {
    SPORES.forEach((s) => {
      const p = (t / s.dur + s.ph) % 1;
      const y = s.y - p * 160;
      const x = s.x + Math.sin(TAU * (p * 1.5 + s.ph)) * 30;
      const al = Math.sin(Math.PI * p) * 0.85;
      const col = [pal.fl1, pal.fl2, pal.fl3][s.c];
      g.save();
      g.globalAlpha = al;
      g.fillStyle = col;
      g.shadowColor = col;
      g.shadowBlur = 12;
      g.beginPath();
      g.arc(x, y, s.r, 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (w === 'lanterns') {
    LANTERNS.forEach((l) => {
      const p = (t / l.dur + l.ph) % 1;
      const y = l.y - p * 790;
      const x = l.x + Math.sin(TAU * (p + l.ph)) * l.sw;
      const al = Math.sin(Math.PI * p) * 0.9;
      g.save();
      g.translate(x, y);
      g.scale(l.sc, l.sc);
      g.globalAlpha = al;
      g.shadowColor = pal.win;
      g.shadowBlur = 22;
      const lg = g.createLinearGradient(0, -18, 0, 18);
      lg.addColorStop(0, pal.fl2);
      lg.addColorStop(1, pal.fl1);
      g.fillStyle = lg;
      rr(g, -12, -18, 24, 34, 8);
      g.fill();
      g.fillStyle = '#fff9df';
      g.beginPath();
      g.arc(0, 6, 5.5, 0, TAU);
      g.fill();
      g.restore();
    });
  }
}

function cactus(g: CanvasRenderingContext2D, x: number, y: number, h: number, col: string): void {
  const w = Math.max(10, h * 0.11);
  capsule(g, x, y, x, y - h, w / 2, col);
  capsule(g, x - w * 0.5, y - h * 0.52, x - w * 1.5, y - h * 0.52, w * 0.42, col);
  capsule(g, x - w * 1.5, y - h * 0.52, x - w * 1.5, y - h * 0.78, w * 0.42, col);
  capsule(g, x + w * 0.5, y - h * 0.66, x + w * 1.4, y - h * 0.66, w * 0.4, col);
  capsule(g, x + w * 1.4, y - h * 0.66, x + w * 1.4, y - h * 0.9, w * 0.4, col);
}

function drawFront(
  g: CanvasRenderingContext2D,
  t: number,
  pal: ScenePalette,
  cfg: SceneConfig,
  ox: number,
  oy: number
): void {
  g.save();
  g.translate(ox, oy);
  if (cfg.front === 'bush') {
    g.fillStyle = pal.front;
    g.fill(FCL);
    g.fill(FCR);
    strokeP(g, BR1, pal.front, 7);
    strokeP(g, BR2, pal.front, 7);
    g.fillStyle = pal.front2;
    g.save();
    g.translate(110, 320);
    g.rotate((-40 * Math.PI) / 180);
    g.beginPath();
    g.ellipse(0, 0, 15, 7.5, 0, 0, TAU);
    g.fill();
    g.restore();
    g.save();
    g.translate(1160, 285);
    g.rotate((40 * Math.PI) / 180);
    g.beginPath();
    g.ellipse(0, 0, 15, 7.5, 0, 0, TAU);
    g.fill();
    g.restore();
  } else if (cfg.front === 'cactus') {
    g.fillStyle = pal.front;
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(120, 690, 300, 760);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1280, 760);
    g.quadraticCurveTo(1140, 684, 960, 760);
    g.closePath();
    g.fill();
    cactus(g, 104, 700, 230, pal.front);
    cactus(g, 1188, 706, 200, pal.front);
    cactus(g, 214, 742, 130, pal.front2);
    cactus(g, 1082, 748, 120, pal.front2);
  } else if (cfg.front === 'pine') {
    g.fillStyle = pal.front;
    g.fill(FRONT_PINE_L);
    g.fill(FRONT_PINE_R);
    g.fillStyle = pal.front2;
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(160, 706, 330, 760);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1280, 760);
    g.quadraticCurveTo(1120, 700, 950, 760);
    g.closePath();
    g.fill();
  } else if (cfg.front === 'cloud') {
    puff(g, 70, 700, 120, pal.front, 0.95);
    puff(g, 1210, 706, 126, pal.front, 0.95);
    puff(g, 240, 748, 86, pal.front2, 0.9);
    puff(g, 1040, 752, 90, pal.front2, 0.9);
  } else if (cfg.front === 'flowers') {
    g.fillStyle = pal.front;
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(90, 660, 220, 760);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1280, 760);
    g.quadraticCurveTo(1180, 650, 1050, 760);
    g.closePath();
    g.fill();
    for (let i = 0; i < 5; i++) {
      const x = 30 + i * 40;
      const y = 700 - i * 22;
      g.save();
      g.translate(x, y);
      g.rotate(-0.5 + i * 0.16);
      g.fillStyle = pal.front2;
      g.beginPath();
      g.ellipse(0, 0, 52, 17, 0, 0, TAU);
      g.fill();
      g.restore();
      g.save();
      g.translate(1250 - i * 40, y - 10);
      g.rotate(0.5 - i * 0.16);
      g.fillStyle = pal.front2;
      g.beginPath();
      g.ellipse(0, 0, 52, 17, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    [
      [110, 650, pal.fl1],
      [168, 690, pal.fl2],
      [1130, 644, pal.fl3],
      [1188, 688, pal.fl1],
    ].forEach((f) => {
      const sw = Math.sin(TAU * (t / 5) + (f[0] as number)) * 0.06;
      g.save();
      g.translate(f[0] as number, f[1] as number);
      g.rotate(sw);
      g.strokeStyle = pal.for2;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 86);
      g.stroke();
      g.fillStyle = f[2] as string;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        g.beginPath();
        g.ellipse(Math.cos(a) * 13, Math.sin(a) * 13, 12, 8, a, 0, TAU);
        g.fill();
      }
      g.fillStyle = pal.fl2;
      g.beginPath();
      g.arc(0, 0, 8, 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (cfg.front === 'sakura') {
    g.fillStyle = pal.front;
    g.fill(FCL);
    g.fill(FCR);
    /* Galhos superiores de cerejeira com flores */
    g.strokeStyle = pal.wood;
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-10, 120);
    g.quadraticCurveTo(130, 145, 250, 95);
    g.moveTo(1290, 95);
    g.quadraticCurveTo(1140, 130, 1020, 82);
    g.stroke();
    [
      [70, 122, 34, pal.for1],
      [155, 118, 28, pal.fl1],
      [228, 94, 24, pal.for2],
      [1215, 100, 34, pal.for1],
      [1135, 106, 26, pal.fl1],
      [1048, 82, 24, pal.for2],
    ].forEach(([cx, cy, r, col], idx) => {
      const sw = Math.sin(t * 0.8 + idx) * 3;
      g.fillStyle = col as string;
      g.beginPath();
      g.arc((cx as number) + sw, cy as number, r as number, 0, TAU);
      g.fill();
    });
  } else if (cfg.front === 'coral') {
    g.fillStyle = pal.front;
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(130, 675, 290, 760);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1280, 760);
    g.quadraticCurveTo(1140, 670, 980, 760);
    g.closePath();
    g.fill();
    [
      [58, 230, pal.front2],
      [104, 175, pal.for1],
      [1185, 190, pal.for1],
      [1228, 240, pal.front2],
    ].forEach(([kx, kh, col], i) => {
      const sw = Math.sin(t * 1.2 + i) * 18;
      g.strokeStyle = col as string;
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(kx as number, 760);
      g.bezierCurveTo((kx as number) - 18, 760 - (kh as number) * 0.4, (kx as number) + 18 + sw, 760 - (kh as number) * 0.75, (kx as number) + sw, 760 - (kh as number));
      g.stroke();
    });
  } else if (cfg.front === 'willow') {
    g.fillStyle = pal.front;
    g.fill(FCL);
    g.fill(FCR);
    /* Cipós e galhos pendentes de salgueiro nos cantos superiores */
    const vines = [28, 66, 108, 152, 1135, 1178, 1218, 1255];
    vines.forEach((vx, idx) => {
      const len = 175 + (idx % 3) * 52;
      const sw = Math.sin(t * 0.9 + idx * 0.7) * 12;
      g.strokeStyle = idx % 2 ? pal.front : pal.front2;
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(vx, -10);
      g.quadraticCurveTo(vx + sw * 0.5, len * 0.5, vx + sw, len);
      g.stroke();
      g.fillStyle = pal.for2;
      for (let l = 28; l < len; l += 24) {
        const px = vx + (sw * l) / len;
        g.beginPath();
        g.ellipse(px - 6, l, 6, 2.8, -0.5, 0, TAU);
        g.ellipse(px + 6, l + 8, 6, 2.8, 0.5, 0, TAU);
        g.fill();
      }
    });
  } else if (cfg.front === 'mushrooms') {
    g.fillStyle = pal.front;
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(115, 675, 250, 760);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1280, 760);
    g.quadraticCurveTo(1160, 670, 1020, 760);
    g.closePath();
    g.fill();
    [
      [88, 696, 1.15, pal.fl1],
      [1190, 692, 1.1, pal.fl2],
    ].forEach(([mx, my, sc, col]) => {
      g.save();
      g.translate(mx as number, my as number);
      g.scale(sc as number, sc as number);
      g.fillStyle = pal.paper;
      rr(g, -10, -48, 20, 56, 8);
      g.fill();
      g.fillStyle = pal.front2;
      g.shadowColor = col as string;
      g.shadowBlur = 18;
      g.beginPath();
      g.ellipse(0, -48, 52, 26, 0, Math.PI, TAU);
      g.closePath();
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = col as string;
      g.beginPath();
      g.arc(-18, -58, 5, 0, TAU);
      g.arc(16, -56, 6, 0, TAU);
      g.arc(0, -66, 4, 0, TAU);
      g.fill();
      g.restore();
    });
  } else if (cfg.front === 'arches') {
    /* Pilares laterais do observatório/biblioteca e lanternas pendentes */
    g.fillStyle = pal.front;
    g.fillRect(-10, -10, 88, 780);
    g.fillRect(1202, -10, 88, 780);
    g.beginPath();
    g.moveTo(78, 0);
    g.quadraticCurveTo(96, 180, 260, 0);
    g.lineTo(78, 0);
    g.fill();
    g.beginPath();
    g.moveTo(1202, 0);
    g.quadraticCurveTo(1184, 180, 1020, 0);
    g.lineTo(1202, 0);
    g.fill();

    [128, 1152].forEach((lx, i) => {
      const sw = Math.sin(t * 0.8 + i * 1.5) * 4;
      g.strokeStyle = pal.wood;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(lx, 0);
      g.lineTo(lx + sw, 108);
      g.stroke();
      g.save();
      g.translate(lx + sw, 126);
      g.fillStyle = pal.win;
      g.shadowColor = pal.win;
      g.shadowBlur = 20;
      rr(g, -11, -18, 22, 30, 6);
      g.fill();
      g.restore();
    });
  }
  g.restore();
  if (cfg.tufts) {
    g.save();
    g.translate(ox, oy);
    const off = T1280(64 * t + ox);
    tile(g, off, () => {
      g.fillStyle = pal.front;
      g.fill(TUFTS);
    });
    g.restore();
  }
}

export function drawWorld(g: CanvasRenderingContext2D, t: number, o: RenderOptions): void {
  const { pal, cfg } = o;
  const bx = (o.px || 0) + (o.cam ? 18 * Math.sin(t * 0.11) : 0);
  const by = (o.py || 0) + (o.cam ? 7 * Math.sin(t * 0.07 + 1.2) : 0);
  drawSky(g, pal);
  drawCelestial(g, t, pal, cfg, bx, by);
  drawMountains(g, t, pal, cfg, bx, by);
  if (cfg.islands) drawIslands(g, t, pal, bx);
  drawMid(g, t, pal, cfg, bx, by);
  drawGround(g, t, pal, cfg, bx, by);
  if (cfg.fireflies) drawFireflies(g, t, bx);

  g.save();
  g.translate(bx * 0.75, by * 0.75);
  drawCreature(g, t, o.species, o.variant, o.companion);
  g.restore();

  drawWeather(g, t, pal, cfg);
  drawFront(g, t, pal, cfg, bx, by);

  if (o.grain) {
    const pat = grainPat(g);
    if (pat) {
      g.save();
      g.globalCompositeOperation = 'overlay';
      g.globalAlpha = 0.5;
      g.fillStyle = pat;
      g.fillRect(0, 0, 1280, 760);
      g.restore();
    }
  }
  const vg = g.createRadialGradient(640, 380, 300, 640, 380, 830);
  vg.addColorStop(0, 'rgba(10,8,30,0)');
  vg.addColorStop(1, 'rgba(10,8,30,.72)');
  g.fillStyle = vg;
  g.fillRect(0, 0, 1280, 760);
}

const FONT = (i: number) => `italic 500 ${i}px 'Cormorant Garamond',Georgia,serif`;

function drawBreath(g: CanvasRenderingContext2D, t: number, pal: ScenePalette): void {
  const p8 = (t % 8) / 8;
  const sc = 0.6 + 0.55 * Math.sin(Math.PI * p8);
  const al = 0.35 + 0.55 * Math.sin(Math.PI * p8);
  g.save();
  g.globalAlpha = al;
  g.strokeStyle = pal.fl1;
  g.lineWidth = 3.6;
  g.shadowColor = pal.fl1;
  g.shadowBlur = 26;
  g.beginPath();
  g.arc(112, 112, 58 * sc, 0, TAU);
  g.stroke();
  g.shadowBlur = 0;
  g.globalAlpha = Math.min(1, al + 0.25);
  g.fillStyle = pal.paper;
  g.font = FONT(17);
  g.textAlign = 'center';
  g.fillText(p8 < 0.5 ? 'inspire…' : 'expire…', 112, 118);
  g.restore();
}

function drawLyric(g: CanvasRenderingContext2D, t: number, pal: ScenePalette, verses: string[]): void {
  const ph = t % 4;
  const li = Math.floor(t / 4) % verses.length;
  const la = ph < 1 ? Math.max(0, ph) : ph > 3.2 ? Math.max(0, (4 - ph) / 0.8) : 1;
  g.save();
  g.globalAlpha = la;
  g.textAlign = 'center';
  g.font = FONT(31);
  g.shadowColor = 'rgba(8,6,26,.9)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 2;
  g.fillStyle = pal.paper;
  g.fillText(verses[li], 640, 688);
  g.restore();
}

function drawStageBand(g: CanvasRenderingContext2D, t: number, W: number, H: number, o: RenderOptions): void {
  g.save();
  g.scale(W / 1280, H / 720);
  g.beginPath();
  g.rect(0, 0, 1280, 720);
  g.clip();
  g.save();
  g.translate(0, -20);
  g.scale(1, 800 / 760);
  drawWorld(g, t, o);
  g.restore();
  if (o.breath) drawBreath(g, t, o.pal);
  if (o.lyric) drawLyric(g, t, o.pal, o.verses);
  g.restore();
}

function drawBgStars(g: CanvasRenderingContext2D, W: number, H: number, frac: number, t: number, col: string): void {
  BGSTARS.forEach((s) => {
    const al = 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(TAU * (((t + s.dl) % 5) / 5)));
    drawSpark(g, s.x * W, s.y * H * frac, s.z * 1.4, col, al);
  });
}

export function drawFrame(
  g: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  layout: LayoutKey,
  o: RenderOptions
): void {
  g.save();
  g.clearRect(0, 0, W, H);
  if (layout === 'l') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, H);
    drawStageBand(g, t, W, H, o);
  } else {
    const sq = layout === 'q';
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, o.pal.sky1);
    bg.addColorStop(0.34, o.pal.sky1);
    bg.addColorStop(0.72, o.pal.front);
    bg.addColorStop(1, '#04070a');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    drawBgStars(g, W, H, sq ? 0.32 : 0.36, t, o.pal.star);
    const scale = W / 1280;
    const bh = 720 * scale;
    const top = sq ? 252 : 656;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.6)';
    g.shadowBlur = 26;
    g.shadowOffsetY = 4;
    g.textAlign = 'center';
    g.fillStyle = o.pal.paper;
    g.font = FONT(sq ? 62 : 74);
    g.fillText('🌙 Cantiga de Ninar', W / 2, sq ? 150 : 250);
    g.globalAlpha = 0.75;
    g.font = FONT(sq ? 30 : 37);
    g.fillText(o.subtitle, W / 2, sq ? 206 : 328);
    g.restore();
    g.save();
    g.translate(0, top);
    g.scale(scale, scale);
    g.beginPath();
    g.rect(0, 0, 1280, 720);
    g.clip();
    g.save();
    g.translate(0, -20);
    g.scale(1, 800 / 760);
    drawWorld(g, t, o);
    g.restore();
    if (o.breath) drawBreath(g, t, o.pal);
    if (o.lyric) drawLyric(g, t, o.pal, o.verses);
    g.restore();
    g.save();
    g.strokeStyle = rgba(o.pal.moonglow, 0.5);
    g.lineWidth = 2;
    rr(g, 1, top, 1280 * scale - 2, bh - 2, 10);
    g.stroke();
    g.restore();
    g.save();
    g.globalAlpha = 0.85;
    g.textAlign = 'center';
    g.fillStyle = o.pal.paper;
    g.shadowColor = 'rgba(0,0,0,.6)';
    g.shadowBlur = 22;
    g.shadowOffsetY = 4;
    g.font = FONT(sq ? 44 : 54);
    g.fillText('doces sonhos ✨', W / 2, sq ? H - 70 : H - 130);
    g.restore();
    const pv = g.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 1.15);
    pv.addColorStop(0, 'rgba(5,4,20,0)');
    pv.addColorStop(1, 'rgba(5,4,20,.68)');
    g.fillStyle = pv;
    g.fillRect(0, 0, W, H);
  }
  g.restore();
}
