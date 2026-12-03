/**
 * Slat wordmark renderer (2D-canvas port of SAVARRA's WebGL slat effect for
 * the hero logotype). Renders "SAVARRA" as rows of vertical cream bars whose
 * width follows brightness, with the signature "draw itself in" animation.
 *
 * Faithful to the spec's texture recipe (seeded column brightness + drips) and
 * its levels behaviour (bright letters -> wide bars, background -> nothing),
 * without pulling in a WebGL pipeline.
 */

export interface SlatOptions {
  text: string; // the word to draw as slats
  cols: number; // xSquares (240 desktop, 150 mobile)
  rows: number; // ySquares (60)
  fill: string; // bar colour (cream)
  reducedMotion: boolean;
}

const TEX_W = 2400;
const TEX_H = 440;
const SEED = 7;

/** MINSTD seeded PRNG (×16807 mod 2147483647). */
function makeRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Build the cols×rows brightness grid from a rendered word texture. */
function buildGrid(cols: number, rows: number, text: string): Float32Array {
  const off = document.createElement("canvas");
  off.width = TEX_W;
  off.height = TEX_H;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(cols * rows);

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // White word, fit ~98% width, ×1.08 vertical.
  ctx.fillStyle = "#fff";
  ctx.font = '700 300px "Syncopate", Arial, sans-serif';
  const natural = ctx.measureText(text).width || TEX_W;
  const sx = (TEX_W * 0.98) / natural;
  const sy = sx * 1.08;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.translate(TEX_W / 2, TEX_H / 2);
  ctx.scale(sx, sy);
  ctx.fillText(text, 0, 0);
  ctx.restore();

  const img = ctx.getImageData(0, 0, TEX_W, TEX_H).data;

  // Average luminance into cells.
  const grid = new Float32Array(cols * rows);
  const counts = new Float32Array(cols * rows);
  for (let y = 0; y < TEX_H; y++) {
    const cr = Math.min(rows - 1, (y / TEX_H * rows) | 0);
    for (let x = 0; x < TEX_W; x++) {
      const cc = Math.min(cols - 1, (x / TEX_W * cols) | 0);
      const i = (y * TEX_W + x) * 4;
      // Source is grayscale; red channel is enough.
      const lum = img[i] / 255;
      const idx = cr * cols + cc;
      grid[idx] += lum;
      counts[idx] += 1;
    }
  }
  for (let i = 0; i < grid.length; i++) {
    grid[i] = counts[i] ? grid[i] / counts[i] : 0;
  }

  // Seeded per-column brightness jitter (0.7–0.9) + paint drips.
  const rand = makeRand(SEED);
  const eps = 0.04;
  const upMax = (60 / TEX_H) * rows;
  const dnMax = (90 / TEX_H) * rows;
  for (let c = 0; c < cols; c++) {
    const jit = 0.7 + rand() * 0.2;
    let topR = -1;
    let botR = -1;
    for (let r = 0; r < rows; r++) {
      const idx = r * cols + c;
      grid[idx] *= jit;
      if (grid[idx] > eps) {
        if (topR < 0) topR = r;
        botR = r;
      }
    }
    if (topR < 0) continue;

    const up = Math.round(rand() * rand() * upMax);
    const dn = Math.round(rand() * rand() * dnMax);
    for (let k = 1; k <= up; k++) {
      const r = topR - k;
      if (r >= 0) grid[r * cols + c] = Math.max(grid[r * cols + c], 0.5 * jit);
    }
    for (let k = 1; k <= dn; k++) {
      const r = botR + k;
      if (r < rows) grid[r * cols + c] = Math.max(grid[r * cols + c], 0.55 * jit);
    }
  }

  return grid;
}

export function slatWordmark(canvas: HTMLCanvasElement, opts: SlatOptions) {
  const { text, cols, rows, fill, reducedMotion } = opts;
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const grid = buildGrid(cols, rows, text);
  const eps = 0.04;

  let raf = 0;
  let startTime = 0;
  let progress = reducedMotion ? 1 : 0;
  const delay = 350;
  const duration = 1600;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    ctx!.clearRect(0, 0, W, H);
    ctx!.fillStyle = fill;
    const cellW = W / cols;
    const cellH = H / rows;
    const p = progress;
    for (let c = 0; c < cols; c++) {
      const cx = c * cellW;
      for (let r = 0; r < rows; r++) {
        const b = grid[r * cols + c];
        if (b <= eps) continue;
        const bw = b * cellW * p; // bright letters -> wide bars; grows with p
        if (bw < 0.35) continue;
        ctx!.fillRect(cx + (cellW - bw) / 2, r * cellH, bw, cellH + 0.6);
      }
    }
  }

  function frame(now: number) {
    if (!startTime) startTime = now;
    const elapsed = now - startTime - delay;
    if (elapsed <= 0) {
      progress = 0;
    } else {
      const t = Math.min(1, elapsed / duration);
      progress = easeOutCubic(t);
    }
    draw();
    if (progress < 1) raf = requestAnimationFrame(frame);
  }

  resize();
  if (reducedMotion) {
    progress = 1;
    draw();
  } else {
    raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
