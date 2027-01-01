/**
 * Builds a small note file in the layout src/note-file.ts reads, for the unit tests. It is not part of the plugin.
 * @format
 */
/* eslint-disable no-bitwise -- bytes are put together and taken apart here */

export interface StrokeSpec {
  num: number;
  penType?: number;
  color?: number;
  width?: number;
  /** Points in page pixels. */
  points?: {x: number; y: number}[];
  pressures?: number[];
  angles?: {x: number; y: number}[];
  flags?: boolean[];
  /** Extra 24-byte blocks before the points. */
  extra?: number;
  hidden?: boolean;
  code?: number;
  eraserDid?: number[];
  changed?: boolean;
  contours?: {x: number; y: number}[][];
  /** Four numbers per outline; as many as there are outlines unless given. */
  hierarchy?: number;
  original?: number;
  /** How large the stroke is against what was first drawn; 1 unless given. */
  scale?: number;
  cutBy?: number[];
  /** Bytes after the last field. */
  rest?: number;
}

export const PAGE = {width: 1404, height: 1872};
const DOWN = PAGE.height * 10;
const ACROSS = PAGE.width * 10;

class Writer {
  bytes: number[] = [];
  private number(size: number, put: (view: DataView) => void): void {
    const view = new DataView(new ArrayBuffer(size));
    put(view);
    this.bytes.push(...Array.from(new Uint8Array(view.buffer)));
  }
  int(v: number): void {
    this.number(4, d => d.setInt32(0, v, true));
  }
  short(v: number): void {
    this.number(2, d => d.setInt16(0, v, true));
  }
  float(v: number): void {
    this.number(4, d => d.setFloat32(0, v, true));
  }
  double(v: number): void {
    this.number(8, d => d.setFloat64(0, v, true));
  }
  zeros(n: number): void {
    this.bytes.push(...new Array(n).fill(0));
  }
  add(b: number[]): void {
    for (const v of b) {
      this.bytes.push(v);
    }
  }
  text(s: string): void {
    this.add(Array.from(s, c => c.charCodeAt(0)));
  }
}

export function strokeBytes(s: StrokeSpec): number[] {
  const w = new Writer();
  w.int(s.penType ?? 10);
  w.int(s.color ?? 0);
  w.int(s.width ?? 400);
  w.zeros(128 - 12);
  w.int(DOWN);
  w.int(ACROSS);
  w.zeros(208 - 136);
  w.int(s.extra ?? 0);
  w.zeros(24 * (s.extra ?? 0));
  const points = s.points ?? [];
  w.int(points.length);
  for (const p of points) {
    w.int(p.y * 10);
    w.int(ACROSS - p.x * 10);
  }
  const pressures = s.pressures ?? points.map(() => 1500);
  w.int(pressures.length);
  pressures.forEach(v => w.short(v));
  const angles = s.angles ?? points.map(() => ({x: 3400, y: 900}));
  w.int(angles.length);
  angles.forEach(v => {
    w.short(v.x);
    w.short(v.y);
  });
  const flags = s.flags ?? points.map(() => true);
  w.int(flags.length);
  w.add(flags.map(f => (f ? 1 : 0)));
  w.int(0);
  w.int(0);
  w.int(s.hidden ? -4 : 0);
  w.int(s.code ?? 0);
  w.int(s.num);
  w.zeros(40);
  w.int((s.eraserDid ?? []).length);
  (s.eraserDid ?? []).forEach(v => w.int(v));
  w.zeros(9);
  w.add([s.changed ? 1 : 0]);
  const contours = s.contours ?? [];
  w.int(contours.length);
  for (const c of contours) {
    w.int(c.length);
    for (const p of c) {
      w.float(p.x);
      w.float(p.y);
    }
  }
  const inside = s.hierarchy ?? contours.length;
  w.int(inside);
  for (let i = 0; i < inside; i++) {
    [-1, -1, -1, -1].forEach(v => w.int(v));
  }
  w.int(s.original ?? -1);
  w.double(s.scale ?? 1);
  w.zeros(5);
  w.int((s.cutBy ?? []).length);
  (s.cutBy ?? []).forEach(v => w.int(v));
  w.zeros(s.rest ?? 62);
  return w.bytes;
}

/**
 * A note of pages. Each page is its stroke records (a spec, or the bytes of a record as they are), or null for none.
 * The version is the text the file starts with.
 */
export function noteBytes(pages: ((StrokeSpec | number[])[] | null)[], version: string = 'noteSN_FILE_VER_20260016'): Uint8Array {
  const file = new Writer();
  file.text(version);
  const block = (body: number[]): number => {
    const at = file.bytes.length;
    file.int(body.length);
    file.add(body);
    return at;
  };
  const textBlock = (text: string): number => block(Array.from(text, c => c.charCodeAt(0)));
  const footer: string[] = ['<FILE_FEATURE:1>'];
  pages.forEach((strokes, i) => {
    let path = 0;
    if (strokes !== null) {
      const body = new Writer();
      body.int(strokes.length);
      for (const s of strokes) {
        const record = Array.isArray(s) ? s : strokeBytes(s);
        body.int(record.length);
        body.add(record);
      }
      path = block(body.bytes);
    }
    footer.push('<PAGE' + (i + 1) + ':' + textBlock('<MAINLAYER:1><TOTALPATH:' + path + '>') + '>');
  });
  file.int(textBlock(footer.join('')));
  return Uint8Array.from(file.bytes);
}

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function base64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    const chars = DIGITS[n >> 18] + DIGITS[(n >> 12) & 63] + DIGITS[(n >> 6) & 63] + DIGITS[n & 63];
    const left = bytes.length - i;
    out += left >= 3 ? chars : chars.slice(0, left + 1) + '='.repeat(3 - left);
  }
  return out;
}
