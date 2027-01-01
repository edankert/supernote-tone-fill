/**
 * Reads the pen strokes of one page from the bytes of a note file, layout noteSN_FILE_VER_20260016. readNote checks the
 * version the file states first and answers "unknown layout" for any other; readNotePage does not check. It reads only the
 * blocks it needs, and it makes no device call: the bytes come from the reader passed in. All numbers are
 * little-endian, and an int is 4 signed bytes. __tests__/note-file.test.ts runs it on a small note built in code.
 * @format
 */
/* eslint-disable no-bitwise -- bytes are put together and taken apart here */

export interface Point {
  x: number;
  y: number;
}

/** The bytes of a file, in slices: end is not included. */
export interface ByteReader {
  size: number;
  read(start: number, end: number): Promise<Uint8Array>;
}

/** One stroke of a page as the file keeps it. */
export interface NoteStroke {
  /** The stroke's number on the page, the same number other strokes name it by. */
  num: number;
  penType: number;
  color: number;
  width: number;
  /** The largest pen value down the page and across it. */
  maxDown: number;
  maxAcross: number;
  /** The points as stored: a down the page, b across it from the right. */
  points: {a: number; b: number}[];
  pressures: number[];
  angles: Point[];
  flags: boolean[];
  /** A hidden original: the eraser put other strokes in its place. */
  hidden: boolean;
  /** 602 on an eraser stroke that cut, 601 on one that removed a whole stroke, else 0. */
  code: number;
  /** What an eraser stroke did: a removed stroke as its number with a minus, then the strokes it made. */
  eraserDid: number[];
  /** 1 on strokes a plugin changed. */
  changed: number;
  /** The outlines, in page pixels. */
  contours: Point[][];
  /** Four numbers per outline that say which outline lies inside which. */
  hierarchy: number[][];
  /** The number of the original this stroke is a piece of, or -1. */
  original: number;
  /**
   * How large the stroke is against what was first drawn: 1, 0.75 for one drawn while the tablet was held the other way
   * than the note, another number after the user resized it. Its points, outlines and width are already at that size.
   */
  scale: number;
  /** The numbers of the eraser strokes that cut this piece. */
  cutBy: number[];
  /** How many bytes of the record come after the last field read. */
  rest: number;
}

/** A record that does not fit the layout. head is its first bytes in hex. */
export interface BadRecord {
  index: number;
  length: number;
  error: string;
  head: string;
}

export interface NotePage {
  strokes: NoteStroke[];
  bad: BadRecord[];
}

/** How many bytes of a record that was not understood are kept for the log. */
export const HEAD_BYTES = 260;
/** Nothing in a note is bigger than this, so a larger length means the reading is out of step. */
const MAX_BLOCK = 64 * 1024 * 1024;
/** A stroke's scale outside these means the reading is out of step too. Seen on notes of a Manta: 0.75 to 1.64. */
const [MIN_SCALE, MAX_SCALE] = [0.001, 1000];

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** The bytes of a base64 text. Anything that is not a base64 digit is skipped, and = ends it. */
export function decodeBase64(text: string): Uint8Array {
  const value = new Int8Array(128).fill(-1);
  for (let i = 0; i < BASE64.length; i++) {
    value[BASE64.charCodeAt(i)] = i;
  }
  const out = new Uint8Array(Math.floor((text.length * 3) / 4));
  let length = 0;
  let bits = 0;
  let held = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 61) {
      break;
    }
    const v = c < 128 ? value[c] : -1;
    if (v < 0) {
      continue;
    }
    held = ((held << 6) | v) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[length++] = (held >> bits) & 0xff;
    }
  }
  return out.subarray(0, length);
}

/** Reads numbers one after the other, and throws when the bytes run out. */
class Cursor {
  at = 0;
  private view: DataView;
  constructor(private bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  private take(size: number): number {
    if (size < 0 || this.at + size > this.bytes.length) {
      throw new Error('the record ends at byte ' + this.bytes.length + ', and byte ' + (this.at + size) + ' is wanted');
    }
    const from = this.at;
    this.at += size;
    return from;
  }

  skip(size: number): void {
    this.take(size);
  }
  int(): number {
    return this.view.getInt32(this.take(4), true);
  }
  short(): number {
    return this.view.getInt16(this.take(2), true);
  }
  unsignedShort(): number {
    return this.view.getUint16(this.take(2), true);
  }
  byte(): number {
    return this.view.getUint8(this.take(1));
  }
  float(): number {
    return this.view.getFloat32(this.take(4), true);
  }
  double(): number {
    return this.view.getFloat64(this.take(8), true);
  }
  /** A count of entries, each of at least size bytes. */
  count(size: number): number {
    const n = this.int();
    if (n < 0 || n * size > this.bytes.length - this.at) {
      throw new Error('a count of ' + n + ' does not fit, at byte ' + (this.at - 4));
    }
    return n;
  }
  /** A count that is n or 0. */
  sameOrNone(n: number, size: number, what: string): number {
    const count = this.count(size);
    if (count !== n && count !== 0) {
      throw new Error(count + ' ' + what + ' for ' + n + ' points');
    }
    return count;
  }
  list<T>(n: number, one: () => T): T[] {
    const out: T[] = [];
    for (let i = 0; i < n; i++) {
      out.push(one());
    }
    return out;
  }
}

/** One stroke record. Throws when it does not fit the layout. */
export function parseStroke(bytes: Uint8Array): NoteStroke {
  const c = new Cursor(bytes);
  const penType = c.int();
  const color = c.int();
  const width = c.int();
  c.skip(128 - 12);
  const maxDown = c.int();
  const maxAcross = c.int();
  c.skip(208 - 136);
  c.skip(24 * c.count(24));
  const n = c.count(8);
  const points = c.list(n, () => ({a: c.int(), b: c.int()}));
  const pressures = c.list(c.sameOrNone(n, 2, 'pressures'), () => c.unsignedShort());
  const angles = c.list(c.sameOrNone(n, 4, 'angles'), () => ({x: c.short(), y: c.short()}));
  const flags = c.list(c.sameOrNone(n, 1, 'draw flags'), () => c.byte() !== 0);
  c.skip(8);
  const mark = c.int();
  const code = c.int();
  const num = c.int();
  c.skip(40);
  const eraserDid = c.list(c.count(4), () => c.int());
  c.skip(9);
  const changed = c.byte();
  const contours = c.list(c.count(4), () => c.list(c.count(8), () => ({x: c.float(), y: c.float()})));
  const hierarchy = c.list(c.count(16), () => c.list(4, () => c.int()));
  const original = c.int();
  const scale = c.double();
  if (!(scale >= MIN_SCALE && scale <= MAX_SCALE)) {
    throw new Error('no size against what was first drawn (1.0) where it is expected, at byte ' + (c.at - 8));
  }
  c.skip(5);
  const cutBy = c.list(c.count(4), () => c.int());
  return {
    num,
    penType,
    color,
    width,
    maxDown,
    maxAcross,
    points,
    pressures,
    angles,
    flags,
    hidden: mark === -4,
    code,
    eraserDid,
    changed,
    contours,
    hierarchy,
    original,
    scale,
    cutBy,
    rest: bytes.length - c.at,
  };
}

const hexOf = (bytes: Uint8Array): string => Array.from(bytes, b => (b < 16 ? '0' : '') + b.toString(16)).join('');

/** The strokes in a TOTALPATH block: an int count, then per stroke an int length and that many bytes. */
export function parseStrokes(body: Uint8Array): NotePage {
  const view = new DataView(body.buffer, body.byteOffset, body.byteLength);
  const page: NotePage = {strokes: [], bad: []};
  if (body.length < 4) {
    throw new Error('the block of strokes is too short');
  }
  const count = view.getInt32(0, true);
  let at = 4;
  for (let index = 0; index < count; index++) {
    const length = at + 4 <= body.length ? view.getInt32(at, true) : -1;
    if (length < 0 || at + 4 + length > body.length) {
      page.bad.push({index, length, error: 'the block ends early; ' + (count - index) + ' strokes are missing', head: ''});
      break;
    }
    const bytes = body.subarray(at + 4, at + 4 + length);
    at += 4 + length;
    try {
      page.strokes.push(parseStroke(bytes));
    } catch (e) {
      page.bad.push({index, length, error: e instanceof Error ? e.message : String(e), head: hexOf(bytes.subarray(0, HEAD_BYTES))});
    }
  }
  return page;
}

async function exactly(file: ByteReader, start: number, end: number): Promise<Uint8Array> {
  if (start < 0 || end > file.size || end < start || end - start > MAX_BLOCK) {
    throw new Error('bytes ' + start + ' to ' + end + ' are not in a file of ' + file.size);
  }
  const bytes = await file.read(start, end);
  if (bytes.length !== end - start) {
    throw new Error('the file gave ' + bytes.length + ' bytes of ' + (end - start));
  }
  return bytes;
}

const uint = (bytes: Uint8Array): number => new DataView(bytes.buffer, bytes.byteOffset, 4).getUint32(0, true);

/** The block at a position: an int length, then that many bytes. */
async function block(file: ByteReader, position: number): Promise<Uint8Array> {
  const length = uint(await exactly(file, position, position + 4));
  return exactly(file, position + 4, position + 4 + length);
}

/** The tags of a text block, such as <PAGE7:12345>. */
function tags(bytes: Uint8Array): Map<string, string> {
  let text = '';
  for (let i = 0; i < bytes.length; i += 4096) {
    text += String.fromCharCode(...Array.from(bytes.subarray(i, i + 4096)));
  }
  const out = new Map<string, string>();
  const tag = /<([^:<>]+):([^<>]*)>/g;
  for (let m = tag.exec(text); m !== null; m = tag.exec(text)) {
    out.set(m[1], m[2]);
  }
  return out;
}

/** The strokes of one page, counted from 0 as the library counts. Throws when the file does not fit the layout. */
export async function readNotePage(file: ByteReader, page: number): Promise<NotePage> {
  const footer = tags(await block(file, uint(await exactly(file, file.size - 4, file.size))));
  const at = Number(footer.get('PAGE' + (page + 1)));
  if (!(at > 0)) {
    throw new Error('the file names no page ' + (page + 1));
  }
  const path = Number(tags(await block(file, at)).get('TOTALPATH') ?? 0);
  if (!(path > 0)) {
    return {strokes: [], bad: []};
  }
  return parseStrokes(await block(file, path));
}

/** The layout this reader was written for: the text the file starts with. */
export const NOTE_LAYOUT = 'noteSN_FILE_VER_20260016';

/** What readNote answers: the strokes of the page, or that the file has a layout this reader does not know. */
export type NoteRead = {kind: 'strokes'; page: NotePage} | {kind: 'unknown-layout'; version: string | null};

/**
 * The version a file states: the text it starts with, such as noteSN_FILE_VER_20260016, or null when the file is too
 * short or does not start with noteSN_FILE_VER_ and eight digits. It reads the first bytes only and never throws on their content.
 */
export async function readNoteVersion(file: ByteReader): Promise<string | null> {
  const size = NOTE_LAYOUT.length;
  if (file.size < size) {
    return null;
  }
  const bytes = await exactly(file, 0, size);
  const text = String.fromCharCode(...Array.from(bytes));
  return /^noteSN_FILE_VER_[0-9]{8}$/.test(text) ? text : null;
}

/**
 * The strokes of one page, counted from 0, when the file states the layout this reader knows (NOTE_LAYOUT). For any other
 * version, or none, it answers unknown-layout with what the file states, and reads no stroke. A caller has to look at
 * kind before it can reach the strokes. Past the version check it throws as readNotePage does.
 */
export async function readNote(file: ByteReader, page: number): Promise<NoteRead> {
  const version = await readNoteVersion(file);
  if (version !== NOTE_LAYOUT) {
    return {kind: 'unknown-layout', version};
  }
  return {kind: 'strokes', page: await readNotePage(file, page)};
}

/**
 * The place of a stored point on the page, in whole pixels as the library gives it. The pen values count from the top
 * and from the right, and their largest value is the page's height or width.
 */
export function pixelPoint(p: {a: number; b: number}, stroke: {maxDown: number; maxAcross: number}, size: {width: number; height: number}): Point {
  return {x: Math.round((stroke.maxAcross - p.b) / (stroke.maxAcross / size.width)), y: Math.round(p.a / (stroke.maxDown / size.height))};
}
