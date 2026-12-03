export type RgbTuple = readonly [number, number, number];

export interface CanvasTheme {
  readonly bg: string;
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly gold: string;
  readonly ok: string;
  readonly warn: string;
  readonly err: string;
}

function readCssToken(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim();
  return value.length > 0 ? value : fallback;
}

/** Parses a `#rrggbb` or `rgb(r, g, b)` CSS color into an RGB byte tuple. */
export function parseCssRgb(css: string, fallback: RgbTuple): RgbTuple {
  const trimmed = css.trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(trimmed);
  if (hex !== null) {
    const n = Number.parseInt(hex[1]!, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);
  return rgb !== null ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : fallback;
}

/** Linearly interpolates two RGB byte tuples by factor `t` in `[0, 1]`. */
export function mixRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** Resolves all site light-mode CSS custom properties for Canvas 2D rendering. */
export function resolveCanvasTheme(canvas: HTMLCanvasElement): CanvasTheme {
  const s = getComputedStyle(canvas);
  return {
    bg: readCssToken(s, '--bg', '#f6f8fa'),
    surface: readCssToken(s, '--surface', '#ffffff'),
    border: readCssToken(s, '--border', '#d0d7de'),
    text: readCssToken(s, '--text', '#1f2328'),
    muted: readCssToken(s, '--muted', '#656d76'),
    accent: readCssToken(s, '--accent', '#0969da'),
    gold: readCssToken(s, '--gold', '#9a6700'),
    ok: readCssToken(s, '--ok', '#1a7f37'),
    warn: readCssToken(s, '--warn', '#bf8700'),
    err: readCssToken(s, '--err', '#cf222e'),
  };
}

/** Configures a Canvas 2D backing store for crisp HiDPI rendering at logical dimensions. */
export function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (ctx === null) return null;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
