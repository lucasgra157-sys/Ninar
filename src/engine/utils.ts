export const TAU = Math.PI * 2;

export const pr = (i: number): [number, number] => [
  Math.sin(i * 91.7) * 0.5 + 0.5,
  Math.cos(i * 57.3) * 0.5 + 0.5,
];

export const P = (d: string): Path2D => new Path2D(d);

export const T1280 = (x: number): number => ((x % 1280) + 1280) % 1280;

export function rgba(hex: string, a: number): string {
  const h = (hex || '#000').replace('#', '');
  const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(s, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function rr(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function capsule(
  g: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number,
  col: string
): void {
  g.strokeStyle = col;
  g.lineWidth = r * 2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

export function strokeP(
  g: CanvasRenderingContext2D,
  p: Path2D,
  col: string,
  w: number,
  dash?: number[]
): void {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.setLineDash(dash || []);
  g.lineCap = 'round';
  g.stroke(p);
  g.setLineDash([]);
}

export function withRot(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  deg: number,
  fn: () => void
): void {
  g.save();
  g.translate(cx, cy);
  g.rotate((deg * Math.PI) / 180);
  g.translate(-cx, -cy);
  fn();
  g.restore();
}

export function tile(g: CanvasRenderingContext2D, off: number, fn: () => void): void {
  for (let k = 0; k < 2; k++) {
    g.save();
    g.translate(-off + k * 1280, 0);
    fn();
    g.restore();
  }
}

export function puff(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  col: string,
  a?: number
): void {
  g.save();
  if (a != null) g.globalAlpha = a;
  g.fillStyle = col;
  const circles: [number, number, number][] = [
    [0, 0, 1],
    [0.85, 0.22, 0.72],
    [-0.85, 0.26, 0.68],
    [0.38, -0.48, 0.62],
    [-0.4, -0.42, 0.55],
    [0.05, 0.35, 0.8],
  ];
  circles.forEach((c) => {
    g.beginPath();
    g.arc(x + c[0] * r, y + c[1] * r, r * c[2], 0, TAU);
    g.fill();
  });
  g.restore();
}

const SPARK: [number, number][] = [
  [0.5, 0],
  [0.6, 0.38],
  [1, 0.45],
  [0.66, 0.62],
  [0.78, 1],
  [0.48, 0.74],
  [0.16, 0.98],
  [0.32, 0.6],
  [0, 0.4],
  [0.4, 0.36],
];

export function drawSpark(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  z: number,
  col: string,
  al: number
): void {
  g.save();
  g.globalAlpha = al;
  g.fillStyle = col;
  g.beginPath();
  SPARK.forEach((p, i) => {
    const px = x - z / 2 + p[0] * z;
    const py = y - z / 2 + p[1] * z;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  });
  g.closePath();
  g.fill();
  g.restore();
}
