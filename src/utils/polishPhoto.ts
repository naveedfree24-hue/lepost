export type PolishPreset = 'bistro' | 'espresso' | 'daylight' | 'original';

export interface PolishOptions {
  preset?: PolishPreset;
  dehaze?: number; // 0 to 1
  warmth?: number; // -1 to 1
  sharpness?: number; // 0 to 1
  vignette?: number; // 0 to 1
  maxDimension?: number;
}

const PRESET_DEFAULTS: Record<PolishPreset, Required<Omit<PolishOptions, 'preset' | 'maxDimension'>>> = {
  bistro: {
    dehaze: 0.72,
    warmth: 0.28,
    sharpness: 0.45,
    vignette: 0.34,
  },
  espresso: {
    dehaze: 0.85,
    warmth: 0.42,
    sharpness: 0.52,
    vignette: 0.48,
  },
  daylight: {
    dehaze: 0.65,
    warmth: 0.05,
    sharpness: 0.4,
    vignette: 0.18,
  },
  original: {
    dehaze: 0,
    warmth: 0,
    sharpness: 0,
    vignette: 0,
  },
};

const processedCache = new Map<string, string>();

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function cacheKey(src: string, opts: Required<Omit<PolishOptions, 'maxDimension'>> & { maxDimension: number }): string {
  return `${src}::${opts.preset}::${opts.dehaze.toFixed(2)}::${opts.warmth.toFixed(2)}::${opts.sharpness.toFixed(2)}::${opts.vignette.toFixed(2)}::${opts.maxDimension}`;
}

/**
 * Treats smartphone indoor photos with adaptive black-point dehazing,
 * subtle S-curve contrast, warm Parisian bistro color grading,
 * gentle luminance sharpening, and edge vignette.
 */
export async function polishPhotoToDataUrl(
  src: string,
  options: PolishOptions = {}
): Promise<string> {
  const preset: PolishPreset = options.preset ?? 'bistro';
  if (preset === 'original') {
    return src;
  }

  const base = PRESET_DEFAULTS[preset];
  const resolved = {
    preset,
    dehaze: options.dehaze ?? base.dehaze,
    warmth: options.warmth ?? base.warmth,
    sharpness: options.sharpness ?? base.sharpness,
    vignette: options.vignette ?? base.vignette,
    maxDimension: options.maxDimension ?? 1400,
  };

  const key = cacheKey(src, resolved);
  const existing = processedCache.get(key);
  if (existing) return existing;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    el.src = src;
  });

  const scale = Math.min(1, resolved.maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const pixelCount = width * height;

  // 1. Build luminance histogram for adaptive dehaze / black-point recovery
  const hist = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) | 0;
    hist[lum]++;
  }

  const lowTarget = Math.floor(pixelCount * 0.015);
  const highTarget = Math.floor(pixelCount * 0.99);
  let cumulative = 0;
  let blackPoint = 0;
  let whitePoint = 255;

  for (let v = 0; v < 256; v++) {
    cumulative += hist[v];
    if (cumulative >= lowTarget) {
      blackPoint = v;
      break;
    }
  }
  cumulative = 0;
  for (let v = 0; v < 256; v++) {
    cumulative += hist[v];
    if (cumulative >= highTarget) {
      whitePoint = v;
      break;
    }
  }

  // Clamp black-point lift so we don't over-crush naturally dark interiors
  const effectiveBlack = Math.min(blackPoint, 48) * resolved.dehaze;
  const effectiveWhite = Math.max(effectiveBlack + 40, 255 - (255 - whitePoint) * resolved.dehaze * 0.65);
  const span = Math.max(1, effectiveWhite - effectiveBlack);

  // Build 256-entry tone curve LUT (stretch + S-curve)
  const lut = new Uint8ClampedArray(256);
  const contrastGain = 0.28 * resolved.dehaze;
  for (let v = 0; v < 256; v++) {
    let norm = (v - effectiveBlack) / span;
    if (norm < 0) norm = 0;
    if (norm > 1) norm = 1;
    // Smooth S-curve: norm + contrastGain * sin(2*pi*norm) * -0.14
    const sCurved = norm - contrastGain * 0.45 * Math.sin(Math.PI * 2 * norm);
    lut[v] = clampByte(sCurved * 255);
  }

  // 2. Apply tone curve, warm bistro color grading & subtle radial vignette
  const cx = width * 0.5;
  const cy = height * 0.5;
  const invMaxDistSq = 1 / (cx * cx + cy * cy);

  const warmR = 1 + resolved.warmth * 0.09;
  const warmG = 1 + resolved.warmth * 0.025;
  const warmB = 1 - resolved.warmth * 0.085;
  const satBoost = 1 + resolved.dehaze * 0.14;

  const graded = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      let r = lut[data[idx]];
      let g = lut[data[idx + 1]];
      let b = lut[data[idx + 2]];

      // Warm split-tone grading
      r = r * warmR;
      g = g * warmG;
      b = b * warmB;

      // Saturation boost around luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * satBoost;
      g = lum + (g - lum) * satBoost;
      b = lum + (b - lum) * satBoost;

      // Subtle optical edge vignette
      if (resolved.vignette > 0) {
        const dx = x - cx;
        const distNorm = (dx * dx + dy * dy) * invMaxDistSq;
        const vig = 1 - resolved.vignette * 0.36 * distNorm * distNorm;
        r *= vig;
        g *= vig;
        b *= vig;
      }

      graded[idx] = clampByte(r);
      graded[idx + 1] = clampByte(g);
      graded[idx + 2] = clampByte(b);
      graded[idx + 3] = data[idx + 3];
    }
  }

  // 3. Fast 3x3 Unsharp Mask on RGB for crisp bottle labels, glass & chalkboards
  if (resolved.sharpness > 0.01) {
    const amount = resolved.sharpness * 0.55;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        const up = idx - width * 4;
        const down = idx + width * 4;
        const left = idx - 4;
        const right = idx + 4;

        for (let c = 0; c < 3; c++) {
          const center = graded[idx + c];
          const avg =
            (graded[up + c] + graded[down + c] + graded[left + c] + graded[right + c]) * 0.25;
          const sharpened = center + (center - avg) * amount;
          data[idx + c] = clampByte(sharpened);
        }
        data[idx + 3] = graded[idx + 3];
      }
    }
  } else {
    data.set(graded);
  }

  ctx.putImageData(imgData, 0, 0);
  const resultUrl = canvas.toDataURL('image/jpeg', 0.92);
  processedCache.set(key, resultUrl);
  return resultUrl;
}
