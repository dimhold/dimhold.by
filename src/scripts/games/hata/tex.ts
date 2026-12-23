/* Every surface in the хата is painted here, on a canvas, once. No image files:
 * wood, lime-wash, linen, crust and thread are all a few hundred strokes each.
 */
import * as THREE from 'three';

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tex(w: number, h: number, seed: number, draw: Draw, rx = 1, ry = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
}

/** Grain running down the canvas — which is along a log, and along a plank. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, r: () => number, dark: string, light: string, n: number): void {
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const len = h * (0.15 + r() * 0.7);
    g.strokeStyle = r() < 0.7 ? dark : light;
    g.globalAlpha = 0.05 + r() * 0.16;
    g.lineWidth = 0.6 + r() * 2.2;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + (r() - 0.5) * 9, y + len * 0.3, x + (r() - 0.5) * 9, y + len * 0.7, x + (r() - 0.5) * 5, y + len);
    g.stroke();
  }
  g.globalAlpha = 1;
}

export const logWood = (seed: number) =>
  tex(256, 1024, seed, (g, w, h, r) => {
    g.fillStyle = '#8a5a30';
    g.fillRect(0, 0, w, h);
    grain(g, w, h, r, '#3c2110', '#c08a4e', 520);
    /* knots, and the checks an old log splits along */
    for (let i = 0; i < 7; i++) {
      const x = r() * w;
      const y = r() * h;
      g.fillStyle = 'rgba(38,20,9,0.55)';
      g.beginPath();
      g.ellipse(x, y, 4 + r() * 5, 9 + r() * 12, 0, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = 'rgba(24,12,5,0.6)';
      g.lineWidth = 1.2;
      const x = r() * w;
      const y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 6, y + 60 + r() * 160);
      g.stroke();
    }
  });

export const planks = (seed: number, base: [number, number, number], count = 14) =>
  tex(1024, 1024, seed, (g, w, h, r) => {
    const pw = w / count;
    for (let i = 0; i < count; i++) {
      const k = 0.82 + r() * 0.3;
      g.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`;
      g.fillRect(i * pw, 0, pw, h);
    }
    grain(g, w, h, r, '#2a170a', '#d2a468', 900);
    for (let i = 0; i <= count; i++) {
      g.fillStyle = 'rgba(14,7,3,0.9)';
      g.fillRect(i * pw - 1.5, 0, 3, h);
      g.fillStyle = 'rgba(255,220,170,0.08)';
      g.fillRect(i * pw + 2, 0, 2, h);
    }
    /* where feet have worn it pale */
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(226,190,140,${0.02 + r() * 0.04})`;
      g.beginPath();
      g.ellipse(r() * w, r() * h, 30 + r() * 80, 20 + r() * 50, r() * 3, 0, 7);
      g.fill();
    }
  });

export const limewash = (seed: number) =>
  tex(512, 512, seed, (g, w, h, r) => {
    g.fillStyle = '#ece4d2';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(255,255,250,${r() * 0.1})` : `rgba(150,130,100,${r() * 0.07})`;
      const x = r() * w;
      const y = r() * h;
      g.fillRect(x, y, 6 + r() * 30, 30 + r() * 110);
    }
    for (let i = 0; i < 30; i++) {
      g.strokeStyle = `rgba(120,100,74,${0.05 + r() * 0.1})`;
      g.lineWidth = 0.8;
      g.beginPath();
      let x = r() * w;
      let y = r() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (r() - 0.5) * 40;
        y += r() * 40;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });

function weave(g: CanvasRenderingContext2D, w: number, h: number, r: () => number, base: string): void {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) {
    g.fillStyle = `rgba(120,100,70,${0.05 + r() * 0.07})`;
    g.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 3) {
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`;
    g.fillRect(x, 0, 1, h);
  }
}

/** One row of rhombs with a cross in each: the band a rushnik is edged with. */
export function ornament(g: CanvasRenderingContext2D, x0: number, y0: number, w: number, cell: number, red = '#a51d27', black = '#261b1a'): void {
  const cols = Math.floor(w / cell);
  for (let cx = 0; cx < cols; cx++) {
    const dx = ((cx % 12) + 12) % 12 - 6;
    const a = Math.abs(dx);
    const e = 6 - a;
    for (let dy = -4; dy <= 4; dy++) {
      const b = Math.abs(dy);
      let c = '';
      if (a + b === 4) c = red;
      else if (a + b <= 1) c = black;
      else if (e + b <= 1) c = red;
      if (c) {
        g.fillStyle = c;
        g.fillRect(x0 + cx * cell, y0 + (dy + 4) * cell, cell, cell);
      }
    }
    g.fillStyle = red;
    g.fillRect(x0 + cx * cell, y0 - 2 * cell, cell, cell);
    g.fillRect(x0 + cx * cell, y0 + 10 * cell, cell, cell);
  }
}

export const linen = (seed: number, base = '#efe7d6') => tex(256, 256, seed, (g, w, h, r) => weave(g, w, h, r, base), 2, 2);

/** A shirt or a blouse: linen, with thread at the hem, the collar and down the front. */
export const shirtCloth = (seed: number) =>
  tex(512, 512, seed, (g, w, h, r) => {
    weave(g, w, h, r, '#efe7d6');
    ornament(g, 0, h - 62, w, 5);
    ornament(g, 0, 18, w, 3);
    g.fillStyle = '#a51d27';
    g.fillRect(0, 0, 7, h * 0.42);
    g.fillRect(w - 7, 0, 7, h * 0.42);
    g.fillRect(11, 0, 2, h * 0.42);
    g.fillRect(w - 13, 0, 2, h * 0.42);
  });

export const sleeveCloth = (seed: number) =>
  tex(128, 256, seed, (g, w, h, r) => {
    weave(g, w, h, r, '#efe7d6');
    ornament(g, 0, 30, w, 4);
    ornament(g, 0, h - 44, w, 3);
  });

/** The андарак: red wool, checked. */
export const plaid = (seed: number, base = '#9d2329') =>
  tex(256, 256, seed, (g, w, h, r) => {
    weave(g, w, h, r, base);
    for (let i = 0; i < 4; i++) {
      const p = i * 64;
      g.fillStyle = 'rgba(40,12,16,0.62)';
      g.fillRect(p + 8, 0, 14, h);
      g.fillRect(0, p + 8, w, 14);
      g.fillStyle = 'rgba(236,224,196,0.7)';
      g.fillRect(p + 40, 0, 2, h);
      g.fillRect(0, p + 40, w, 2);
      g.fillStyle = 'rgba(44,84,58,0.7)';
      g.fillRect(p + 50, 0, 4, h);
      g.fillRect(0, p + 50, w, 4);
    }
  }, 4, 2);

export const apronCloth = (seed: number) =>
  tex(256, 512, seed, (g, w, h, r) => {
    weave(g, w, h, r, '#f1eadb');
    ornament(g, 0, h - 120, w, 6);
    ornament(g, 0, h - 44, w, 3);
  });

export const rushnikCloth = (seed: number) =>
  tex(256, 1024, seed, (g, w, h, r) => {
    weave(g, w, h, r, '#f3ecdd');
    for (const y of [h - 150, h - 300]) ornament(g, 0, y, w, 8);
    ornament(g, 0, h - 400, w, 4);
    g.fillStyle = '#a51d27';
    g.fillRect(0, h - 30, w, 8);
    /* the fringe */
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = '#f3ecdd';
      g.fillRect(x, h - 20, 3, 20);
      g.fillStyle = 'rgba(60,40,20,0.5)';
      g.fillRect(x + 3, h - 20, 3, 20);
    }
  });

export const rugCloth = (seed: number) =>
  tex(256, 1024, seed, (g, w, h, r) => {
    const cols = ['#8f2227', '#d9cdb0', '#2b2220', '#b4802c', '#5d7a55', '#8f2227', '#d9cdb0', '#3d4f6b'];
    let y = 0;
    while (y < h) {
      const t = 10 + r() * 40;
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.fillRect(0, y, w, t);
      y += t;
    }
    for (let x = 0; x < w; x += 4) {
      g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.1})`;
      g.fillRect(x, 0, 2, h);
    }
  });

/** Crust: where it rose it is pale, where it met the hearth it is dark. */
export const crust = (seed: number, tone: [string, string, string] = ['#c88a3c', '#8a4f1c', '#ecc37e']) =>
  tex(512, 256, seed, (g, w, h, r) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, tone[2]);
    grad.addColorStop(0.3, tone[0]);
    grad.addColorStop(1, tone[1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = r() < 0.6 ? `rgba(110,60,20,${r() * 0.22})` : `rgba(255,224,160,${r() * 0.2})`;
      g.beginPath();
      g.ellipse(r() * w, r() * h, 1 + r() * 7, 1 + r() * 4, r() * 3, 0, 7);
      g.fill();
    }
    /* flour off the peel */
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(255,248,230,${r() * 0.35})`;
      g.fillRect(r() * w, r() * h * 0.5, 1 + r() * 2, 1 + r() * 2);
    }
    for (let i = 0; i < 10; i++) {
      g.strokeStyle = 'rgba(90,46,14,0.4)';
      g.lineWidth = 1 + r() * 1.5;
      g.beginPath();
      const x = r() * w;
      const y = r() * h;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 20, y + (r() - 0.5) * 20, x + 30 + r() * 40, y + (r() - 0.5) * 16);
      g.stroke();
    }
  });

/** A face: two berries for eyes and the cheeks the stove has given it. The
 *  front of a three.js sphere is a quarter of the way across its texture. */
export const face = (seed: number, skin = '#e3b792', beard = '') =>
  tex(512, 256, seed, (g, w, h) => {
    g.fillStyle = skin;
    g.fillRect(0, 0, w, h);
    const cx = w * 0.25;
    const ey = h * 0.47;
    for (const s of [-1, 1]) {
      g.fillStyle = 'rgba(206,96,70,0.34)';
      g.beginPath();
      g.ellipse(cx + s * 30, ey + 24, 15, 11, 0, 0, 7);
      g.fill();
      g.fillStyle = '#231712';
      g.beginPath();
      g.ellipse(cx + s * 19, ey, 5, 6.5, 0, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath();
      g.arc(cx + s * 19 - 1.6, ey - 2, 1.6, 0, 7);
      g.fill();
      g.strokeStyle = 'rgba(70,40,24,0.55)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(cx + s * 11, ey - 15);
      g.lineTo(cx + s * 27, ey - 13);
      g.stroke();
    }
    g.strokeStyle = 'rgba(140,60,44,0.8)';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, ey + 26, 11, 0.25, Math.PI - 0.25);
    g.stroke();
    if (beard) {
      g.fillStyle = beard;
      g.beginPath();
      g.ellipse(cx, ey + 21, 26, 8, 0, 0, 7);
      g.fill();
    }
  });

export const icon = (seed: number) =>
  tex(256, 320, seed, (g, w, h, r) => {
    g.fillStyle = '#6b4416';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c5912e';
    g.fillRect(14, 14, w - 28, h - 28);
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,226,140,${r() * 0.2})`;
      g.fillRect(14 + r() * (w - 28), 14 + r() * (h - 28), 3, 3);
    }
    g.fillStyle = '#e9c765';
    g.beginPath();
    g.arc(w / 2, 118, 56, 0, 7);
    g.fill();
    g.fillStyle = '#6e1f1c';
    g.beginPath();
    g.moveTo(w / 2 - 78, h - 14);
    g.quadraticCurveTo(w / 2 - 70, 150, w / 2, 148);
    g.quadraticCurveTo(w / 2 + 70, 150, w / 2 + 78, h - 14);
    g.fill();
    g.fillStyle = '#b98a62';
    g.beginPath();
    g.ellipse(w / 2, 118, 30, 38, 0, 0, 7);
    g.fill();
    g.fillStyle = '#2d1e3f';
    g.beginPath();
    g.moveTo(w / 2 - 44, 150);
    g.quadraticCurveTo(w / 2 - 50, 80, w / 2, 72);
    g.quadraticCurveTo(w / 2 + 50, 80, w / 2 + 44, 150);
    g.quadraticCurveTo(w / 2 + 30, 96, w / 2, 94);
    g.quadraticCurveTo(w / 2 - 30, 96, w / 2 - 44, 150);
    g.fill();
  });

/** The night in the window: deep blue, snow coming down, frost in the corners. */
export const night = (seed: number) =>
  tex(256, 256, seed, (g, w, h, r) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0b1730');
    grad.addColorStop(0.7, '#1d3660');
    grad.addColorStop(1, '#3f5f8e');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0a1326';
    g.beginPath();
    g.moveTo(0, h * 0.78);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, h * (0.66 + r() * 0.1));
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();
    g.fillStyle = '#93abd0';
    g.fillRect(0, h * 0.86, w, h);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(226,236,250,${0.3 + r() * 0.6})`;
      g.beginPath();
      g.arc(r() * w, r() * h, 0.8 + r() * 1.8, 0, 7);
      g.fill();
    }
    for (const [x, y] of [
      [0, h],
      [w, h],
      [0, 0],
      [w, 0],
    ]) {
      const f = g.createRadialGradient(x, y, 0, x, y, 80);
      f.addColorStop(0, 'rgba(226,236,250,0.75)');
      f.addColorStop(1, 'rgba(226,236,250,0)');
      g.fillStyle = f;
      g.fillRect(0, 0, w, h);
    }
  });
