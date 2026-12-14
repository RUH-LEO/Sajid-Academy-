import React, { useEffect, useRef } from 'react';
import { ThemeMode } from '../types/zeela';

interface EtchedPanoramaProps {
  mode: ThemeMode;
  className?: string;
}

/**
 * Etched sapphire ridge and champagne sun canvas (Asset B).
 * Redraws deterministically only on theme or debounced container size changes.
 */
function renderEtchedLandscape(canvas: HTMLCanvasElement, mode: ThemeMode): void {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;

  const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  const light = mode === 'light';
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  const c = canvas.getContext('2d');
  if (!c) return;

  const H = 232;
  const mobile = w < 680;
  const sx = w / 1440;
  const sy = h / H;
  const scale = Math.max(sx * 0.86, sy * 1.14);

  c.setTransform(
    dpr * scale,
    0,
    0,
    dpr * scale,
    dpr * (w * (mobile ? 0.828 : 0.762) - 1062 * scale),
    dpr * (h * 0.49 - 108 * scale)
  );

  const pi = Math.PI;
  const sin = Math.sin;
  const cos = Math.cos;
  const exp = Math.exp;

  let seed = 505153;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  function glow(x: number, y: number, r: number, col: string, a: number) {
    if (!c) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const gold = light ? '54,109,167' : '126,176,255';
  const hi = light ? '136,103,54' : '255,231,173';

  const x0 = 1062;
  const y0 = 109;
  const r = 48;

  glow(x0, y0, 260, '245,185,97', light ? 0.21 : 0.105);
  glow(x0, y0, 125, '255,193,96', 0.16);

  for (let i = 0; i < 740; i++) {
    const x = 402 + rand() * 1200;
    const y = rand() * 217;
    const rr = rand() ** 7 * 1 + 0.18;
    c.fillStyle = `rgba(${hi},${rand() * 0.63 + 0.1})`;
    c.beginPath();
    c.arc(x, y, rr, 0, 2 * pi);
    c.fill();
    if (rr > 0.8) glow(x, y, rr * 5, gold, 0.3);
  }

  for (const a of [68, 87, 132, 195]) {
    c.beginPath();
    c.arc(x0, y0, a, 0, pi * 2);
    c.strokeStyle = `rgba(${gold},${a === 87 ? 0.49 : 0.25})`;
    c.lineWidth = a === 87 ? 0.68 : 0.5;
    c.stroke();
  }

  const stars: Array<[number, number, number]> = [
    [x0 - 87, y0, 2],
    [x0 + 114, 42, 1.9],
    [x0 - 147, 53, 3.8],
    [746, 78, 2.1],
    [1304, 43, 3.1],
    [877, 102, 2.1],
    [x0 + 87, y0, 2],
  ];
  for (const [x, y, z] of stars) {
    glow(x, y, 13, gold, 0.35);
    c.fillStyle = `rgb(${hi})`;
    c.beginPath();
    c.moveTo(x, y - z * 1.7);
    c.lineTo(x + z * 0.26, y - z * 0.26);
    c.lineTo(x + z, y);
    c.lineTo(x + z * 0.26, y + z * 0.26);
    c.lineTo(x, y + z * 1.7);
    c.lineTo(x - z * 0.26, y + z * 0.26);
    c.lineTo(x - z, y);
    c.lineTo(x - z * 0.26, y - z * 0.26);
    c.fill();
  }

  c.save();
  c.beginPath();
  c.arc(x0, y0, r, 0, pi * 2);
  c.clip();
  const sunGrad = c.createLinearGradient(0, y0 - r, 0, y0 + r);
  sunGrad.addColorStop(0, light ? '#eec776' : '#fff0c1');
  sunGrad.addColorStop(0.4, light ? '#d89f51' : '#ebc282');
  sunGrad.addColorStop(1, light ? '#efc88d' : '#925723');
  c.fillStyle = sunGrad;
  c.fillRect(x0 - r, y0 - r, r * 2, r * 2);

  for (let i = 0; i < 4200; i++) {
    c.fillStyle = `rgba(${rand() > 0.42 ? '255,255,209' : '117,67,13'},${rand() * 0.24})`;
    c.fillRect(
      x0 - r + rand() * r * 2,
      y0 - r + rand() * r * 2,
      rand() * 1.35,
      rand() * 1.15
    );
  }
  for (let i = 0; i < 22; i++) {
    c.fillStyle = light ? '#f9edd7' : '#4a3626';
    c.fillRect(x0 - r, y0 - 7 + i * 3.1, r * 2, 0.24 + i * 0.079);
  }
  c.restore();

  const rows: Array<Array<[number, number]>> = [
    [[370, 200], [620, 139], [690, 148], [774, 83], [814, 103], [878, 75], [960, 116], [985, 106], [1055, 137], [1115, 111], [1147, 118], [1220, 66], [1260, 88], [1364, 36], [1520, 107]],
    [[370, 163], [543, 122], [610, 130], [701, 87], [777, 123], [854, 95], [927, 132], [953, 119], [1034, 147], [1089, 136], [1184, 95], [1221, 112], [1280, 78], [1380, 112], [1518, 48]],
    [[370, 174], [615, 151], [686, 126], [765, 136], [866, 91], [894, 113], [936, 127], [991, 157], [1030, 150], [1091, 168], [1243, 136], [1364, 104], [1518, 127]],
    [[370, 195], [596, 158], [725, 178], [819, 147], [900, 178], [1041, 158], [1152, 116], [1185, 120], [1246, 80], [1303, 111], [1340, 103], [1446, 53], [1560, 119]],
    [[370, 198], [618, 141], [728, 167], [816, 136], [855, 155], [900, 146], [1010, 194], [1100, 174], [1260, 152], [1335, 132], [1387, 142], [1520, 91]],
    [[370, 232], [645, 200], [769, 169], [845, 180], [962, 204], [1084, 185], [1181, 162], [1245, 169], [1450, 114], [1570, 105]],
  ];

  const shades = light
    ? ['#bbd2ef', '#d0e0f6', '#e0ecfc', '#ebf2ff', '#f2f6ff', '#f6f8fc']
    : mode === 'graphite'
    ? ['#1e2733', '#19212c', '#151c25', '#121820', '#0e131a', '#0b0f14']
    : mode === 'contrast'
    ? ['#161e2b', '#121824', '#0e131d', '#0a0f17', '#06090e', '#000000']
    : ['#1b3968', '#16305a', '#122752', '#0f2040', '#0b1c35', '#091629'];

  rows.forEach((pts, k) => {
    const vals: Array<[number, number]> = [];
    let a = 0;
    const q = rand() * 55;
    const phase = rand() * 110;

    for (let x = 390; x < 1530; x += 2) {
      while (a < pts.length - 2 && x > pts[a + 1][0]) a++;
      const [x1, y1] = pts[a];
      const [x2, y2] = pts[a + 1];
      const p = (x - x1) / (x2 - x1);
      const base = y1 + (y2 - y1) * p;
      const rough =
        4.2 * sin(x * 0.057 + q) +
        2.4 * sin(x * 0.114 + q) +
        1.2 * cos(x * 0.32 + phase) +
        0.85 * sin(x * 1.1 + q) +
        2 * (rand() - 0.5);
      const y = base + rough * (1 - k * 0.095) + 3.6 * sin(0.026 * x + phase);
      vals.push([x, y]);
    }

    function contour(n: number) {
      if (!c) return;
      c.beginPath();
      for (let j = 0; j < vals.length; j += 1) {
        const [x, y] = vals[j];
        const p = n / 50;
        const dx = n * (0.66 * sin(0.029 * x + q) + 0.42 + 0.27 * cos(0.044 * x + phase));
        const yy =
          y +
          n * 1.78 +
          (6 * sin(x * 0.038 + phase + n * 0.08) + 3 * sin(x * 0.061 + q)) *
            (1 - exp(-p * 2));
        const xx = x + dx;
        if (j === 0) c.moveTo(xx, yy);
        else c.lineTo(xx, yy);
      }
    }

    contour(0);
    c.lineTo(1560, 365);
    c.lineTo(350, 365);
    c.closePath();
    c.fillStyle = shades[k];
    c.fill();

    const stroke = c.createLinearGradient(429, 0, 1480, 0);
    for (let m = 0; m <= 92; m++) {
      const br = 0.09 + 0.91 * (0.5 + 0.5 * cos(m * 0.63 + k + 0.5 * sin(m * 1.32))) ** 2;
      stroke.addColorStop(m / 92, `rgba(${k === 0 ? hi : gold},${br})`);
    }
    c.strokeStyle = stroke;

    for (let n = 0; n < 46; n++) {
      contour(n);
      c.lineWidth = n === 0 ? 1.05 : rand() * 0.37 + 0.29;
      c.globalAlpha = n === 0 ? 0.85 : (light ? 0.52 : 0.74) * exp(-n / 21);
      c.stroke();
    }
    c.globalAlpha = 1;

    for (let j = 0; j < vals.length; j++) {
      const [x, y] = vals[j];
      const shade = 0.5 + 0.5 * sin(x * 0.029 + phase);
      for (let m = 0; m < 7; m++) {
        const size = rand() ** 3 * 1.18 + 0.16;
        const del = rand() ** 3 * 67;
        c.fillStyle = `rgba(${hi},${rand() * (0.13 + 0.83 * shade) * exp(-del / 28)})`;
        c.fillRect(x + rand() * 2, y + del - 1, size, size);
      }
    }
  });

  c.setTransform(1, 0, 0, 1, 0, 0);
  const fade = (vertical: boolean, stops: Array<[number, number]>) => {
    if (!c) return;
    const grad = c.createLinearGradient(
      0,
      0,
      vertical ? 0 : canvas.width,
      vertical ? canvas.height : 0
    );
    for (const [at, alpha] of stops) {
      grad.addColorStop(at, `rgba(0,0,0,${alpha})`);
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = grad;
    c.fillRect(0, 0, canvas.width, canvas.height);
  };

  fade(
    false,
    mobile
      ? [[0, 0], [0.48, 0], [0.71, 0.78], [1, 0.88]]
      : [[0, 0], [0.29, 0], [0.43, 0.27], [0.58, 1], [1, 1]]
  );
  fade(true, [[0, 0.13], [0.19, 1], [0.74, 1], [0.94, 0.56], [1, 0]]);
}

export const EtchedPanorama: React.FC<EtchedPanoramaProps> = ({
  mode,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const lastDrawRef = useRef<{ w: number; h: number; mode: ThemeMode } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let timer: number | undefined;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const prev = lastDrawRef.current;
      if (
        prev &&
        prev.mode === mode &&
        Math.abs(prev.w - w) <= 1 &&
        Math.abs(prev.h - h) <= 1
      ) {
        return;
      }
      lastDrawRef.current = { w, h, mode };
      renderEtchedLandscape(canvas, mode);
    };

    draw();

    const ro = new ResizeObserver(() => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(draw, 100);
    });
    ro.observe(canvas);

    return () => {
      if (timer) window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
};
