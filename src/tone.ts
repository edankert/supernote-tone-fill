/**
 * Tone maths: finds the inside of a lassoed outline and makes the marks (lines or dots) that fill it.
 * No device calls here; everything is unit-tested with `npm test`.
 *
 * This file is the contract between the tone maths (TASK-0002) and the screen and device layer (TASK-0003).
 * The exported names, types and constants below are fixed; TASK-0002 writes the bodies.
 */
import type {Point, Rect, Size} from './geometry';

/** The side of one grid cell in page pixels. The inside of an outline is found on a grid of these cells. */
export const TONE_CELL = 2;

/** One lassoed line: a freehand stroke, a straight line, or the edge of a shape as a closed list of points. */
export type OutlineStroke = {points: Point[]; widthPx: number};

/** "Close gaps": how far each outline line is widened before the inside is looked for, so a small gap does not leak. */
export type CloseGaps = 'off' | 'small' | 'large';
/** Cells each line grows on every side: small closes a gap of about 8 px, large about 20 px. */
export const CLOSE_GAP_CELLS: Record<CloseGaps, number> = {off: 0, small: 2, large: 5};

/**
 * "Inner shapes": 'fill' tones everything enclosed as one area; 'skip' leaves a closed shape inside the outline empty
 * (an eye in a face); 'each' tones every enclosed area as an area of its own, with every line of the drawing as a wall.
 */
export type InnerShapes = 'fill' | 'skip' | 'each';

/**
 * The cells to fill. `cells[row * cols + col]` is 1 for a cell that gets tone. Cell (col, row) covers the page square from
 * (origin.x + col * cell, origin.y + row * cell). `bounds` is the smallest page rectangle around the cells to fill,
 * `areaPx` their area in square pixels, and `areas` how many separate enclosed areas were found.
 * `parts` (Inner shapes Each only): one region per enclosed area, each on a grid cut to that area. The marks are made
 * in each part by itself, so every line of the drawing is a wall. `cells` is then all the parts' cells together.
 */
export type Region = {cols: number; rows: number; cell: number; origin: Point; cells: Uint8Array; bounds: Rect; areaPx: number; areas: number; parts?: Region[]};

/** 'nothing': no usable lines were given. 'open': the lines enclose no area, so the outline has a gap. */
export type InsideResult = {ok: true; region: Region} | {ok: false; reason: 'nothing' | 'open'};

/**
 * Finds what the lines enclose. The lines are drawn onto a grid of TONE_CELL cells that covers them plus a margin;
 * every empty cell that cannot be reached from the margin without crossing a line is inside.
 */
/**
 * `underInk` (default true): the tone reaches one cell under the lines, so no paper shows between tone and outline.
 * False for white tone, which would make the outline thinner there: the tone then stops at the edge of the ink.
 */
export function findInside(strokes: OutlineStroke[], page: Size, opts: {closeGaps: CloseGaps; inner: InnerShapes; underInk?: boolean}): InsideResult {
  return findInsideBoth(strokes, page, opts)(opts.underInk !== false);
}

/**
 * Everything findInside finds before it reads `underInk`: the grid, the lines, the labelled areas and which are kept
 * (steps 1 to 8). It gives back a function that finishes the region for one value of `underInk`, so the area under
 * the ink and the area off it come from one search (TASK-0057). `underInk` in `opts` is not read.
 */
export function findInsideBoth(strokes: OutlineStroke[], page: Size, opts: {closeGaps: CloseGaps; inner: InnerShapes}): (underInk: boolean) => InsideResult {
  // Step 1: a stroke needs two points to be a line. Points that are not numbers are dropped first.
  const used = usableStrokes(strokes);
  if (used.length === 0) {
    return () => ({ok: false, reason: 'nothing'});
  }

  // Step 2: the grid covers every point plus a margin. Its cells line up with whole cells of the page.
  const cell = TONE_CELL;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let widest = 0;
  for (const s of used) {
    widest = Math.max(widest, s.widthPx);
    for (const p of s.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }
  const margin = MARGIN_CELLS + Math.ceil(widest / 2 / cell);
  const firstCol = Math.floor(minX / cell) - margin;
  const firstRow = Math.floor(minY / cell) - margin;
  const cols = Math.floor(maxX / cell) + margin - firstCol + 1;
  const rows = Math.floor(maxY / cell) + margin - firstRow + 1;
  const origin = {x: firstCol * cell, y: firstRow * cell};
  const total = cols * rows;

  // Step 3: each stroke becomes ink at its own width.
  const ink = new Uint8Array(total);
  for (const s of used) {
    drawStroke(ink, cols, rows, cell, origin, s);
  }

  // Step 4: the wide ink is the ink grown on every side, so a small gap closes.
  const gap = CLOSE_GAP_CELLS[opts.closeGaps] ?? 0;
  const wide = growSquare(ink, cols, rows, gap);

  // Steps 5 and 6: label every cell. The outside is found first, from the border; then each enclosed area in turn.
  const lab = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    lab[i] = wide[i] === 1 ? INK : UNSEEN;
  }
  const members = new Int32Array(total);
  const stack = new Int32Array(total);
  const areaStart: number[] = [];
  const areaSize: number[] = [];
  let filled = 0;
  const floodArea = (seed: number[], label: number) => {
    const start = filled;
    let top = 0;
    for (const i of seed) {
      if (lab[i] === UNSEEN) {
        lab[i] = label;
        members[filled++] = i;
        stack[top++] = i;
      }
    }
    while (top > 0) {
      const at = stack[--top];
      const c = at % cols;
      const r = (at - c) / cols;
      if (c > 0 && lab[at - 1] === UNSEEN) {
        lab[at - 1] = label;
        members[filled++] = at - 1;
        stack[top++] = at - 1;
      }
      if (c < cols - 1 && lab[at + 1] === UNSEEN) {
        lab[at + 1] = label;
        members[filled++] = at + 1;
        stack[top++] = at + 1;
      }
      if (r > 0 && lab[at - cols] === UNSEEN) {
        lab[at - cols] = label;
        members[filled++] = at - cols;
        stack[top++] = at - cols;
      }
      if (r < rows - 1 && lab[at + cols] === UNSEEN) {
        lab[at + cols] = label;
        members[filled++] = at + cols;
        stack[top++] = at + cols;
      }
    }
    areaStart[label] = start;
    areaSize[label] = filled - start;
  };
  const border: number[] = [];
  for (let c = 0; c < cols; c++) {
    border.push(c, (rows - 1) * cols + c);
  }
  for (let r = 1; r < rows - 1; r++) {
    border.push(r * cols, r * cols + cols - 1);
  }
  floodArea(border, OUTSIDE);
  let areaCount = 0;
  for (let i = 0; i < total; i++) {
    if (lab[i] === UNSEEN) {
      areaCount++;
      floodArea([i], areaCount);
      // An area of fewer than MIN_AREA_CELLS cells is not an area of its own. It counts as ink from here on, so it
      // is toned like the line around it and leaves no pin-hole in the tone.
      if (areaSize[areaCount] < MIN_AREA_CELLS) {
        for (let k = areaStart[areaCount]; k < areaStart[areaCount] + areaSize[areaCount]; k++) {
          lab[members[k]] = INK;
        }
        areaSize[areaCount] = 0;
      }
    }
  }

  // Step 7: the depth of each area. Spread through the wide ink from the outside; each area the spreading touches
  // is one level deeper than the area the spreading started from. Diagonal steps count.
  const level = new Int32Array(areaCount + 1).fill(-1);
  level[OUTSIDE] = 0;
  const inkSeen = new Uint8Array(total);
  let frontier: number[] = [OUTSIDE];
  for (let depth = 0; frontier.length > 0; depth++) {
    let head = 0;
    let tail = 0;
    for (const a of frontier) {
      for (let k = areaStart[a]; k < areaStart[a] + areaSize[a]; k++) {
        const at = members[k];
        const c = at % cols;
        const r = (at - c) / cols;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const cc = c + dc;
            const rr = r + dr;
            if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) {
              continue;
            }
            const j = rr * cols + cc;
            if (lab[j] === INK && inkSeen[j] === 0) {
              inkSeen[j] = 1;
              stack[tail++] = j;
            }
          }
        }
      }
    }
    const next: number[] = [];
    while (head < tail) {
      const at = stack[head++];
      const c = at % cols;
      const r = (at - c) / cols;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const cc = c + dc;
          const rr = r + dr;
          if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) {
            continue;
          }
          const j = rr * cols + cc;
          const l = lab[j];
          if (l === INK) {
            if (inkSeen[j] === 0) {
              inkSeen[j] = 1;
              stack[tail++] = j;
            }
          } else if (l > OUTSIDE && level[l] < 0) {
            level[l] = depth + 1;
            next.push(l);
          }
        }
      }
    }
    frontier = next;
  }

  // Step 8: which areas get tone. 'skip' keeps the odd levels, so a shape inside the outline stays empty. 'fill' and
  // 'each' keep every level.
  const kept = new Uint8Array(total);
  const keptLabels: number[] = [];
  for (let a = 1; a <= areaCount; a++) {
    if (areaSize[a] === 0 || level[a] < 1 || (opts.inner === 'skip' && level[a] % 2 === 0)) {
      continue;
    }
    keptLabels.push(a);
    for (let k = areaStart[a]; k < areaStart[a] + areaSize[a]; k++) {
      kept[members[k]] = 1;
    }
  }
  if (keptLabels.length === 0) {
    return () => ({ok: false, reason: 'open'});
  }

  // Step 9: the tone also covers the wide ink near a kept area, so it reaches one cell under the real line.
  // With `underInk: false` it covers only the part of the wide ink that is not real ink: with "Close gaps" the tone
  // is still grown back to the lines, but stops at their edge.
  // With 'each' every kept area becomes a part of its own (areaPart), and the cells to fill are all the parts' cells.
  return (underInk: boolean): InsideResult => {
    const onPage = (c: number, r: number) => {
      const x = origin.x + c * cell;
      const y = origin.y + r * cell;
      return x >= 0 && x < page.width && y >= 0 && y < page.height;
    };
    const cells = new Uint8Array(total);
    let parts: Region[] | undefined;
    if (opts.inner === 'each') {
      parts = [];
      const grid = {cols, rows, cell, origin, onPage};
      for (const a of keptLabels) {
        const part = areaPart(grid, lab, ink, members.subarray(areaStart[a], areaStart[a] + areaSize[a]), gap + 1, underInk);
        if (!part) {
          continue;
        }
        parts.push(part);
        const left = Math.round((part.origin.x - origin.x) / cell);
        const top = Math.round((part.origin.y - origin.y) / cell);
        for (let r = 0; r < part.rows; r++) {
          for (let c = 0; c < part.cols; c++) {
            if (part.cells[r * part.cols + c] === 1) {
              cells[(r + top) * cols + c + left] = 1;
            }
          }
        }
      }
    } else {
      const near = growSquare(kept, cols, rows, gap + 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (kept[i] === 0 && !(near[i] === 1 && lab[i] === INK && (underInk || ink[i] === 0))) {
            continue;
          }
          if (onPage(c, r)) {
            cells[i] = 1; // A cell off the page is never toned.
          }
        }
      }
    }
    let count = 0;
    let minC = cols;
    let maxC = -1;
    let minR = rows;
    let maxR = -1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cells[r * cols + c] === 1) {
          count++;
          minC = Math.min(minC, c);
          maxC = Math.max(maxC, c);
          minR = Math.min(minR, r);
          maxR = Math.max(maxR, r);
        }
      }
    }
    if (count === 0) {
      return {ok: false, reason: 'open'};
    }

    // Step 10.
    const bounds = {
      left: origin.x + minC * cell,
      top: origin.y + minR * cell,
      right: origin.x + (maxC + 1) * cell,
      bottom: origin.y + (maxR + 1) * cell,
    };
    const region: Region = {cols, rows, cell, origin, cells, bounds, areaPx: count * cell * cell, areas: parts ? parts.length : keptLabels.length};
    if (parts) {
      region.parts = parts;
    }
    return {ok: true, region};
  };
}

/**
 * One region as the Kotlin module answers it (android .../ToneFillGridModule.kt, findInside). `cells` is base64 bits: cell
 * i = row * cols + col is bit (i % 8) of byte (i / 8), from the lowest bit. `left`, `top`, `right` and `bottom` are the bounds
 * in page pixels and `count` the number of cells to fill. `parts` (Inner shapes Each only) are the enclosed areas, each
 * on a grid of its own with the same fields; `cells` is then all the parts' cells together.
 */
export type NativeRegion = {
  cols: number;
  rows: number;
  originX: number;
  originY: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  count: number;
  areas: number;
  cells: string;
  parts?: NativeRegion[];
};

/** The answer for one value of underInk. 'nothing' and 'open' are the two reasons findInside can fail. */
export type NativeInsideSide = ({status: 'ok'} & NativeRegion) | {status: 'open' | 'nothing'};

/**
 * What the module's findInside resolves: both values of underInk from one search, the number the module keeps the area
 * under (for toneLines), and the milliseconds Kotlin took.
 */
export type NativeInside = {ms: number; id: number; under: NativeInsideSide; off: NativeInsideSide};

/**
 * What the screen asks of the module's toneLines: the lines of one of the area's two answers, the background's lines if
 * any (the whole area in Solid, or under the shade only, in the answer backgroundUnderInk names), and the user's own
 * lines, which the module keeps with them for the pictures (`layers` as plan.ts PictureMarks has them).
 */
export type NativeToneRequest = {
  underInk: boolean;
  options: ToneOptions;
  background: 'none' | 'whole' | 'shade';
  backgroundUnderInk: boolean;
  penUnitsPerPx: number;
  penMin: number;
  own: {points: number[]; counts: number[]; widths: number[]; layers: number[]};
};

/**
 * Lines as the module packs them, base64 of little-endian numbers: `kinds` an Int32 per line (0 a straight mark of two
 * points, n a bent line of n points with two ends, -n a closed one), `widths` a Float64 per line, and `points` x and y
 * of every point as Float64.
 */
export type NativePackedLines = {kinds: string; widths: string; points: string};

/**
 * What the screen asks of the module's edgeLines: the lines of Edge tone in the band of one rule at the ink, Boundary and
 * Core, from the grids findEdge kept; the background's Solid lines if one is drawn, in the band of its own rule at the ink;
 * and the user's own lines, as NativeToneRequest has them.
 */
export type NativeEdgeLinesRequest = {
  underInk: boolean;
  boundary: Boundary;
  core: boolean;
  options: EdgeToneOptions;
  background: boolean;
  backgroundUnderInk: boolean;
  penUnitsPerPx: number;
  penMin: number;
  own: NativeToneRequest['own'];
};

/** What the module's toneLines resolves. `marksId` is the number drawPart takes these lines and the user's by. */
export type NativeToneAnswer = {ms: number; marksId: number; tone: NativePackedLines; background: NativePackedLines};

/** The code the module rejects toneLines with when it no longer holds the area of that number. */
export const NATIVE_AREA_GONE = 'E_TONE_AREA_GONE';

/** True for the error toneLines gives when the area was dropped: the caller then asks findInside again. */
export function isNativeAreaGone(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as {code?: unknown}).code === NATIVE_AREA_GONE;
}

/* eslint-disable no-bitwise -- unpacking bits needs shifts and masks */
const BASE64_VALUE: Int8Array = (() => {
  const table = new Int8Array(128).fill(-1);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  for (let i = 0; i < letters.length; i++) {
    table[letters.charCodeAt(i)] = i;
  }
  return table;
})();

/** Cells 0 or 1 from base64 bits (see NativeRegion). A byte of no set bit costs one test, so a mostly empty grid unpacks fast. */
export function unpackBits(base64: string, cellCount: number): Uint8Array {
  const out = new Uint8Array(cellCount);
  let buffer = 0;
  let held = 0;
  let byteAt = 0;
  for (let k = 0; k < base64.length; k++) {
    const code = base64.charCodeAt(k);
    const v = code < 128 ? BASE64_VALUE[code] : -1;
    if (v < 0) {
      continue; // '=' padding or a line break
    }
    buffer = (buffer << 6) | v;
    held += 6;
    if (held >= 8) {
      held -= 8;
      const byte = (buffer >> held) & 255;
      buffer &= (1 << held) - 1;
      if (byte !== 0) {
        const base = byteAt * 8;
        for (let b = 0; b < 8; b++) {
          if ((byte >> b) & 1 && base + b < cellCount) {
            out[base + b] = 1;
          }
        }
      }
      byteAt++;
    }
  }
  return out;
}

/* eslint-enable no-bitwise */

function regionFromNative(n: NativeRegion): Region {
  const region: Region = {
    cols: n.cols,
    rows: n.rows,
    cell: TONE_CELL,
    origin: {x: n.originX, y: n.originY},
    cells: unpackBits(n.cells, n.cols * n.rows),
    bounds: {left: n.left, top: n.top, right: n.right, bottom: n.bottom},
    areaPx: n.count * TONE_CELL * TONE_CELL,
    areas: n.areas,
  };
  if (n.parts) {
    region.parts = n.parts.map(regionFromNative);
  }
  return region;
}

/** The size and origin of a grid, in cells and page pixels. */
export type GridShape = {cols: number; rows: number; originX: number; originY: number};

/**
 * The grid findInside draws the lines on, for strokes already through usableStrokes: the lines plus a margin, on whole cells
 * of the page. The screen compares the module's answer with it before trusting it (TASK-0054). Null when no line is usable.
 */
export function areaGridOf(used: OutlineStroke[]): GridShape | null {
  return gridOf(used, (widest: number) => MARGIN_CELLS + Math.ceil(widest / 2 / TONE_CELL));
}

/** The grid findEdgeGround searches on, for strokes already through usableStrokes: the lines plus the widest band. Null when no piece has a length. */
export function edgeGridOf(used: OutlineStroke[], opts: EdgeGroundOptions): GridShape | null {
  if (edgePieces(used).sx.length === 0) {
    return null;
  }
  const {W} = edgeSetup(opts);
  return gridOf(used, (widest: number) => Math.ceil((W + widest / 2) / TONE_CELL) + 2);
}

function gridOf(used: OutlineStroke[], marginOf: (widest: number) => number): GridShape | null {
  if (used.length === 0) {
    return null;
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let widest = 0;
  for (const s of used) {
    widest = Math.max(widest, s.widthPx);
    for (const p of s.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }
  const margin = marginOf(widest);
  const firstCol = Math.floor(minX / TONE_CELL) - margin;
  const firstRow = Math.floor(minY / TONE_CELL) - margin;
  return {
    cols: Math.floor(maxX / TONE_CELL) + margin - firstCol + 1,
    rows: Math.floor(maxY / TONE_CELL) + margin - firstRow + 1,
    originX: firstCol * TONE_CELL,
    originY: firstRow * TONE_CELL,
  };
}

/** The InsideResult that findInside gives, from the Kotlin module's answer for one value of underInk (TASK-0052). */
export function insideFromNative(side: NativeInsideSide): InsideResult {
  if (side.status !== 'ok') {
    return {ok: false, reason: side.status};
  }
  return {ok: true, region: regionFromNative(side)};
}

/** The strokes with two or more points that are numbers, those points only, and a width of 0 when it is not a positive number. */
export function usableStrokes(strokes: OutlineStroke[]): OutlineStroke[] {
  const used: OutlineStroke[] = [];
  for (const s of strokes) {
    const points = s.points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (points.length >= 2) {
      used.push({points, widthPx: Number.isFinite(s.widthPx) && s.widthPx > 0 ? s.widthPx : 0});
    }
  }
  return used;
}

/**
 * One enclosed area as a region of its own, for Inner shapes Each, or null when it keeps no cell. Its grid is cut to
 * the area plus a few cells, so a drawing of many areas does not need a whole grid per area.
 * - The tone reaches under the lines round the area by up to `reach` cells, as in step 9.
 * - A line with the same area on both sides (a loose line inside it, such as a fold) stays a wall: an ink cell is not
 *   toned when, going on from its nearest cell of the area straight through it, the area comes again within
 *   `reach` + 1 cells. So a thin line is not toned at all, and a thick one keeps at least a cell in its middle.
 * - Where the area's cells touch only at a corner across such a wall, one of them is left out, so a line of tone walked
 *   a pixel at a time cannot slip through the corner to the other side.
 */
function areaPart(
  grid: {cols: number; rows: number; cell: number; origin: Point; onPage: (c: number, r: number) => boolean},
  lab: Int32Array,
  ink: Uint8Array,
  members: Int32Array,
  reach: number,
  underInk: boolean,
): Region | null {
  const {cols, rows, cell, origin, onPage} = grid;
  const {max, min, round, sqrt} = Math;
  let c0 = cols;
  let c1 = -1;
  let r0 = rows;
  let r1 = -1;
  for (let k = 0; k < members.length; k++) {
    const at = members[k];
    const c = at % cols;
    const r = (at - c) / cols;
    c0 = min(c0, c);
    c1 = max(c1, c);
    r0 = min(r0, r);
    r1 = max(r1, r);
  }
  const pad = reach + 2;
  const left = max(0, c0 - pad);
  const top = max(0, r0 - pad);
  const lc = min(cols - 1, c1 + pad) - left + 1;
  const lr = min(rows - 1, r1 + pad) - top + 1;
  const own = new Uint8Array(lc * lr);
  for (let k = 0; k < members.length; k++) {
    const at = members[k];
    const c = at % cols;
    const r = (at - c) / cols;
    own[(r - top) * lc + c - left] = 1;
  }

  // The tone under the lines round the area.
  const near = growSquare(own, lc, lr, reach);
  const cells = own.slice();
  const look = reach + 1;
  for (let r = 0; r < lr; r++) {
    for (let c = 0; c < lc; c++) {
      const i = r * lc + c;
      if (near[i] !== 1 || own[i] === 1) {
        continue;
      }
      const j = (r + top) * cols + c + left;
      if (lab[j] !== INK || (!underInk && ink[j] === 1)) {
        continue;
      }
      // The nearest cell of the area, within `reach`.
      let best = Infinity;
      let bc = 0;
      let br = 0;
      for (let dr = -reach; dr <= reach; dr++) {
        for (let dc = -reach; dc <= reach; dc++) {
          const cc = c + dc;
          const rr = r + dr;
          const d = dc * dc + dr * dr;
          if (d < best && cc >= 0 && rr >= 0 && cc < lc && rr < lr && own[rr * lc + cc] === 1) {
            best = d;
            bc = dc;
            br = dr;
          }
        }
      }
      // Straight on, away from that cell: does the same area come again behind this line?
      const length = sqrt(best);
      const ux = -bc / length;
      const uy = -br / length;
      let wall = false;
      for (let k = 1; k <= look && !wall; k++) {
        const cc = c + round(ux * k);
        const rr = r + round(uy * k);
        wall = cc >= 0 && rr >= 0 && cc < lc && rr < lr && own[rr * lc + cc] === 1;
      }
      if (!wall) {
        cells[i] = 1;
      }
    }
  }

  // A cell off the page is never toned.
  for (let r = 0; r < lr; r++) {
    for (let c = 0; c < lc; c++) {
      if (cells[r * lc + c] === 1 && !onPage(c + left, r + top)) {
        cells[r * lc + c] = 0;
      }
    }
  }

  // Cells that touch only at a corner: the lower one is left out, until no such pair is left.
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r + 1 < lr; r++) {
      for (let c = 0; c + 1 < lc; c++) {
        const i = r * lc + c;
        const a = cells[i];
        const b = cells[i + 1];
        const d = cells[i + lc];
        const e = cells[i + lc + 1];
        if (a === 1 && e === 1 && b === 0 && d === 0) {
          cells[i + lc + 1] = 0;
          changed = true;
        } else if (b === 1 && d === 1 && a === 0 && e === 0) {
          cells[i + lc] = 0;
          changed = true;
        }
      }
    }
  }

  let count = 0;
  let minC = lc;
  let maxC = -1;
  let minR = lr;
  let maxR = -1;
  for (let r = 0; r < lr; r++) {
    for (let c = 0; c < lc; c++) {
      if (cells[r * lc + c] === 1) {
        count++;
        minC = min(minC, c);
        maxC = max(maxC, c);
        minR = min(minR, r);
        maxR = max(maxR, r);
      }
    }
  }
  if (count === 0) {
    return null;
  }
  const partOrigin = {x: origin.x + left * cell, y: origin.y + top * cell};
  const bounds = {
    left: partOrigin.x + minC * cell,
    top: partOrigin.y + minR * cell,
    right: partOrigin.x + (maxC + 1) * cell,
    bottom: partOrigin.y + (maxR + 1) * cell,
  };
  return {cols: lc, rows: lr, cell, origin: partOrigin, cells, bounds, areaPx: count * cell * cell, areas: 1};
}

/** True when the page point lies in a cell to fill. */
export function inRegion(region: Region, p: Point): boolean {
  return inCells(region, p.x, p.y);
}

/**
 * 'solid' covers the area evenly: angle, density, size and fade do not apply to it. 'along' draws lines that run
 * parallel to the walls of the area, at every distance from the wall a gap apart, so they turn with a bent area.
 * 'layered' is crossed lines built up in sets: darker tone has more directions of lines (LAYER_TURNS, LAYER_FROM).
 */
export type Pattern = 'lines' | 'crossed' | 'dots' | 'solid' | 'along' | 'layered';
/** Degrees anticlockwise from level, as seen on the page: 45 is "/", 135 is "\\". */
export type Angle = 0 | 45 | 90 | 135;
export type ToneSize = 'fine' | 'medium' | 'coarse';
/**
 * The shape of a fade: toward one side or corner ('straight'), toward two opposite sides ('mirrored'), all round
 * ('round'), or by the distance to the walls of the area: from the walls to the middle line ('outline'), or lit from
 * one side, darkest at the walls away from the light ('lit'). The last two follow a bent area, such as a pipe.
 * The shadow's profile (Fade.profile) shapes 'straight', 'round', 'outline' and 'lit'; only 'mirrored' ignores it.
 */
export type FadeShape = 'none' | 'straight' | 'mirrored' | 'round' | 'outline' | 'lit';
/**
 * The side or corner a straight fade runs toward. A mirrored fade runs along the same line, both ways. For a lit fade
 * it is the side the light comes from, which is the side the tone fades toward.
 */
export type FadeDirection = 'left' | 'right' | 'up' | 'down' | 'upLeft' | 'upRight' | 'downLeft' | 'downRight';
/** Where a mirrored, round or outline fade ends: at the edges of the area, or in its middle. */
export type FadeToward = 'edges' | 'middle';
/**
 * A fade: the tone has the chosen density at one end and the density `to` (in percent, 0 to 100) at the other.
 * 'straight' and 'lit' end at the side `direction` names. 'mirrored', 'round' and 'outline' end where `toward` says.
 * `direction` is not used by 'round' and 'outline'; `toward` is not used by 'straight' and 'lit'.
 * `profile` shapes the shadow of 'straight', 'round', 'lit' and 'outline' (profileShare); left out it is PLAIN_PROFILE,
 * the fade as it always was. 'mirrored' ignores it.
 */
export type Fade = {shape: FadeShape; direction: FadeDirection; toward: FadeToward; to: number; profile?: ShadowProfile};
// ---- The shadow's profile (FEAT-0004, TASK-0022) ----------------------------------------------------------------------
// s is where a spot lies across the shadow: 0 where it is darkest without a profile, 1 at the far end. The profile turns
// s into the share. How each fade measures s is in fadeField, wallField and findEdgeBand.

/** Where the shadow stops: 'soft' fades out, 'hard' stops at a clean line. */
export type Boundary = 'soft' | 'hard';
/**
 * The shadow's profile. `reach` (r, 0 to 1) is how much of s lies in shadow. `boundary` is soft or hard. `core` puts
 * the darkest tone in a band just inside the boundary and half the tone behind it.
 */
export type ShadowProfile = {reach: number; boundary: Boundary; core: boolean};
/** The profile every fade had before shadows came in: share = 1 − s. */
export const PLAIN_PROFILE: ShadowProfile = {reach: 1, boundary: 'soft', core: false};
/** The Reach row's choices: a third, half, most or all of the form in shadow. */
export type Reach = 'third' | 'half' | 'most' | 'all';
/** Each Reach as r. */
export const REACH_SHARE: Record<Reach, number> = {third: 1 / 3, half: 1 / 2, most: 2 / 3, all: 1};
/** Core: the darkest band starts at this share of r and runs to r. */
export const CORE_DARK_FROM = 0.68;
/** Core, Soft: the half tone runs from s = 0 to this share of r, then rises in a straight line to the full tone at CORE_DARK_FROM. */
export const CORE_HALF_TO = 0.48;
/** Core: the share behind the dark band. */
export const CORE_HALF_SHARE = 0.5;
/** Core, Soft: past r the tone falls in a straight line to 0 at this many times r. */
export const CORE_SOFT_END = 1.25;

/** True for a profile that gives the fade as it always was (Reach All, Soft, no Core). */
export function isPlainProfile(profile: ShadowProfile | undefined): boolean {
  return !profile || (!(profile.reach < 1) && profile.boundary !== 'hard' && !profile.core);
}

/**
 * The share at s for this profile, r being the reach:
 * - Soft: 1 − s / r, and 0 from r on.
 * - Hard: 1 where s < r, else 0.
 * - Hard with Core: CORE_HALF_SHARE up to CORE_DARK_FROM × r, 1 from there to r, 0 from r on.
 * - Soft with Core: CORE_HALF_SHARE up to CORE_HALF_TO × r, rising in a straight line to 1 at CORE_DARK_FROM × r, 1 up
 *   to r, falling in a straight line to 0 at CORE_SOFT_END × r, 0 beyond.
 * An s under 0 counts as 0; a reach that is not a number above 0 counts as 1.
 */
export function profileShare(s: number, profile: ShadowProfile): number {
  const r = reachOf(profile);
  const at = s > 0 ? s : 0;
  if (!profile.core) {
    if (profile.boundary === 'hard') {
      return at < r ? 1 : 0;
    }
    const share = 1 - at / r;
    return share > 0 ? share : 0;
  }
  if (profile.boundary === 'hard') {
    return at >= r ? 0 : at > CORE_DARK_FROM * r ? 1 : CORE_HALF_SHARE;
  }
  if (at <= CORE_HALF_TO * r) {
    return CORE_HALF_SHARE;
  }
  if (at < CORE_DARK_FROM * r) {
    return CORE_HALF_SHARE + ((1 - CORE_HALF_SHARE) * (at - CORE_HALF_TO * r)) / ((CORE_DARK_FROM - CORE_HALF_TO) * r);
  }
  if (at <= r) {
    return 1;
  }
  const share = (CORE_SOFT_END * r - at) / ((CORE_SOFT_END - 1) * r);
  return share > 0 ? share : 0;
}

/** The profile's reach r: a reach that is not a number above 0 counts as 1. */
function reachOf(profile: ShadowProfile): number {
  return Number.isFinite(profile.reach) && profile.reach > 0 ? profile.reach : 1;
}

/** The profile a fade is shaped by, or null for a fade as it always was (no profile, or PLAIN_PROFILE). */
function profileOf(fade: Fade): ShadowProfile | null {
  return isPlainProfile(fade.profile) ? null : (fade.profile as ShadowProfile);
}

/**
 * A field shaped by a profile gets `hard` and `flatShares`, so "Toward the light" reads the profile (styleOf). Without
 * a profile the field is given back as it is.
 */
function profiledField(field: FadeField, profile: ShadowProfile | null): FadeField {
  return profile ? {...field, hard: profile.boundary === 'hard', flatShares: flatSharesOf(profile)} : field;
}

/**
 * The shares on which a profile stays the same while s changes: 0 past the boundary, 1 in a hard shadow or a core band,
 * CORE_HALF_SHARE behind a core. A line of "Toward the light" Breaks up does not break up there (TASK-0022, step 16).
 */
function flatSharesOf(profile: ShadowProfile): readonly number[] {
  return profile.core ? [0, CORE_HALF_SHARE, 1] : [0, 1];
}

/** An even tone. */
export const NO_FADE: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};
/**
 * "Hand": 'even' draws exact lines and dots. 'steady' and 'loose' make them a little uneven, as if drawn by hand; how
 * much is in HAND_AMOUNTS. A solid tone ignores it.
 */
export type Hand = 'even' | 'steady' | 'loose';
/**
 * "Toward the light": where a fade makes the tone too light for a line, the line 'stops', or it 'breaksUp': it turns
 * into dashes, then dots, before it ends. Only lines that end because of the fade change; dots and a solid tone ignore it.
 */
export type TowardLight = 'stops' | 'breaksUp';
/**
 * `density` is the share of the area covered with ink, in percent, 10 to 100. With a fade it is the density at the fade's start.
 * `hand` is 'even' and `towardLight` is 'stops' when they are left out.
 */
export type ToneOptions = {pattern: Pattern; angle: Angle; density: number; size: ToneSize; fade: Fade; hand?: Hand; towardLight?: TowardLight};

/** How uneven Steady and Loose are. The author tunes these on the device. */
export type HandAmounts = {
  /** A line moves off its place by up to this share of the gap between lines, either way. */
  shift: number;
  /** A line turns off its angle by up to this many degrees, */
  turnDegrees: number;
  /** but by no more than moves its ends this share of the gap between lines. */
  turnShare: number;
  /** Each end of a line stops short by up to this many pixels, at most a quarter of the line. */
  shortPx: number;
  /** A long line is drawn as several straight strokes (STROKE_LENGTH_PX), with small gaps or overlaps, each set a little to one side. */
  strokes: boolean;
  /** A dot moves off its grid by up to this share of the distance between dots, across and along. */
  dotShift: number;
  /** A dot is larger or smaller by up to this share of its size. */
  dotSize: number;
  /**
   * Layered with a fade: each line of a set ends where the tone falls under the set's threshold (LAYER_FROM) moved by up
   * to this share of ink, either way, but never under half the threshold. So the border of a set is ragged, as when a
   * hand stops each stroke at a slightly different place, and neighbouring sets overlap a little.
   */
  layerEnd: number;
};
export const HAND_AMOUNTS: Record<Exclude<Hand, 'even'>, HandAmounts> = {
  steady: {shift: 0.25, turnDegrees: 2, turnShare: 0.4, shortPx: 6, strokes: false, dotShift: 0.15, dotSize: 0.2, layerEnd: 0.06},
  loose: {shift: 0.35, turnDegrees: 3.5, turnShare: 0.6, shortPx: 12, strokes: true, dotShift: 0.25, dotSize: 0.3, layerEnd: 0.1},
};
/** Loose: the shortest and longest stroke, in pixels. A remainder shorter than half the shortest joins the stroke before it. */
export const STROKE_LENGTH_PX: [number, number] = [50, 120];
/** Loose: the paper between two strokes of a line, in pixels, from the end of one's ink to the start of the next. Below 0 they overlap. */
export const STROKE_JOIN_PX: [number, number] = [-2, 3];
/** Loose: each stroke sits up to this many pixels to one side of its line, as when the pen is put down again. */
export const STROKE_SIDE_PX = 1.2;

/**
 * Breaks up: a line breaks up over this share of the darkest density before the point where Stops would end it, or
 * over half the density where Stops ends it when that is less, so the lightest end of a fade still has bare paper. Its first dash is DASH_LONGEST long; the dashes get shorter,
 * and from DOTS_FROM of the way on they are dots, DOT_LENGTH_PX long like the dots of the Dots pattern. The paper
 * between them grows from one line width plus a pixel to four line widths plus a pixel.
 */
export const BREAK_ZONE = 0.25;
export const DOTS_FROM = 0.6;
export const DOT_LENGTH_PX = 1;
/** The first dash of a line this many pixels wide. */
export function dashLongest(widthPx: number): number {
  return 3 * widthPx + 6;
}

/** Line width in page pixels for each size. */
export const LINE_WIDTH_PX: Record<ToneSize, number> = {fine: 1, medium: 2, coarse: 4};
/**
 * Layered: up to four sets of straight lines. Set k runs at the chosen angle turned by LAYER_TURNS[k] degrees: first the
 * chosen angle, then across it, then the two diagonals between those two.
 */
export const LAYER_TURNS: readonly number[] = [0, 90, 45, 135];
/**
 * Layered: set k is drawn where the tone there asks for at least LAYER_FROM[k] of the area in ink. With a fade, a set
 * ends where the tone gets lighter than that. Without a fade the density decides it for the whole area: 10 to 30 % has
 * one set, 40 to 60 % two, 70 and 80 % three, 90 and 100 % four.
 */
export const LAYER_FROM: readonly number[] = [0.05, 0.4, 0.65, 0.85];

/** Distance between dot centres in page pixels for each size. */
export const DOT_PITCH_PX: Record<ToneSize, number> = {fine: 10, medium: 16, coarse: 24};

/** The width of the level lines of a solid tone, in page pixels. */
export const SOLID_LINE_PX = 4;
/** The distance between the lines of a solid tone, in page pixels: neighbours overlap by 1 px, so no paper shows. */
export const SOLID_PITCH_PX = 3;

/** One mark to draw: a straight line from a to b with this width. A dot is a line one pixel long, as wide as the dot. */
export type ToneMark = {a: Point; b: Point; widthPx: number};

/**
 * A bent line of the Along pattern: its points in order, with this width. `closed` is true when the line closes on
 * itself: the last point then joins the first, which is not repeated at the end.
 */
export type BentLine = {points: Point[]; closed: boolean; widthPx: number};

/** One thing the tone maths asks to draw: a straight mark, or a bent line. */
export type ToneLine = ToneMark | BentLine;

/** True for a bent line, false for a straight mark. */
export function isBentLine(line: ToneLine): line is BentLine {
  return Array.isArray((line as BentLine).points);
}

/** A bent line as straight marks, one from each point to the next, and from the last back to the first when it is closed. */
export function piecesOf(line: BentLine): ToneMark[] {
  const {points, widthPx} = line;
  const pieces: ToneMark[] = [];
  for (let i = 1; i < points.length; i++) {
    pieces.push({a: points[i - 1], b: points[i], widthPx});
  }
  if (line.closed && points.length > 2) {
    pieces.push({a: points[points.length - 1], b: points[0], widthPx});
  }
  return pieces;
}

/**
 * What fills the region with the chosen tone: straight marks, and for the Along pattern bent lines. The rules are in
 * the feature note, "How the marks are made". The device layer decides how a bent line is drawn.
 */
export function toneLines(region: Region, options: ToneOptions): ToneLine[] {
  if (region.parts) {
    // Inner shapes Each: every area is filled by itself, with its own fade and its own walls.
    return region.parts.flatMap(part => toneLines(part, options));
  }
  if (options.pattern !== 'along') {
    return straightMarks(region, options);
  }
  const density = Number.isFinite(options.density) ? options.density : 0;
  const coverage = Math.min(1, Math.max(0.1, density / 100));
  const field = fadeField(region, options.fade);
  const to = field ? Math.min(1, Math.max(0, Number.isFinite(options.fade.to) ? options.fade.to / 100 : 0)) : coverage;
  const out: ToneLine[] = [];
  addAlongLines(region, coverage, to, LINE_WIDTH_PX[options.size], field, out, styleOf(region, options, field));
  return out;
}

/**
 * The start value of the unevenness for a region: from its bounds and the number of its filled cells. The same lasso
 * of the same outline gives the same value, so the sample, the count on the screen and the fill agree.
 */
/* eslint-disable no-bitwise -- a hash and a random-number generator work on the bits of whole numbers. */
export function handSeed(region: Region): number {
  const {bounds, cell} = region;
  const filled = Math.round(region.areaPx / (cell * cell));
  let h = 0x811c9dc5;
  for (const v of [bounds.left, bounds.top, bounds.right, bounds.bottom, filled]) {
    h = Math.imul(h ^ (Math.round(v) | 0), 0x01000193) >>> 0;
  }
  return h;
}

/** A small random-number generator (mulberry32): numbers from 0 to 1, the same sequence for the same seed. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* eslint-enable no-bitwise */

/**
 * The marks that fill the region with the chosen tone, every one straight: a bent line of the Along pattern comes as
 * its straight pieces. A solid tone ignores the angle, density, size and fade.
 */
export function toneMarks(region: Region, options: ToneOptions): ToneMark[] {
  return toneLines(region, options).flatMap(line => (isBentLine(line) ? piecesOf(line) : [line]));
}

/**
 * How Hand and "Toward the light" change the marks, or null when they change nothing: Hand Even, and Stops or no fade.
 * `random` gives the unevenness, seeded from the region.
 */
type Style = {hand: HandAmounts | null; breaks: boolean; random: () => number; minMark?: number; flat?: (x: number, y: number) => boolean};

/**
 * With a Hard boundary "Toward the light" changes nothing: the share jumps from 1 to 0, so no line ends gradually.
 * `flat` is true where the share lies on a flat part of the shadow's profile; no line breaks up there.
 */
function styleOf(region: Region, options: ToneOptions, field: FadeField | null): Style | null {
  const handName = options.hand ?? 'even';
  const hand = handName === 'steady' || handName === 'loose' ? HAND_AMOUNTS[handName] : null;
  const breaks = options.towardLight === 'breaksUp' && field !== null && !field.hard;
  if (!hand && !breaks) {
    return null;
  }
  const style: Style = {hand, breaks, random: seededRandom(handSeed(region))};
  const flats = field?.flatShares;
  if (breaks && field && flats) {
    style.flat = (x, y) => flats.includes(field.share(x, y));
  }
  return style;
}

/**
 * The marks of every pattern but Along: all straight. `edge` is given for Edge tone: its share is the fade, which ends
 * at paper, and a whole run of a line shorter than `minMark` pixels is not drawn.
 */
function straightMarks(region: Region, options: ToneOptions, edge?: {field: FadeField; minMark: number}): ToneLine[] {
  if (options.pattern === 'solid') {
    const solid: ToneMark[] = [];
    addSolid(region, solid);
    return solid;
  }
  const density = Number.isFinite(options.density) ? options.density : 0;
  const coverage = Math.min(1, Math.max(0.1, density / 100));
  const field = edge ? edge.field : fadeField(region, options.fade);
  // The density at the end of the fade. Without a fade both ends have the chosen density. Edge tone fades to paper.
  const to = edge ? 0 : field ? Math.min(1, Math.max(0, Number.isFinite(options.fade.to) ? options.fade.to / 100 : 0)) : coverage;
  const marks: ToneLine[] = [];
  const style = styleOf(region, options, field);
  if (style && edge) {
    style.minMark = edge.minMark;
  }
  if (options.pattern === 'dots') {
    addDots(region, options.angle, coverage, to, DOT_PITCH_PX[options.size], field, marks, style);
    return marks;
  }
  const width = LINE_WIDTH_PX[options.size];
  if (options.pattern === 'crossed') {
    // Two sets that each cover this share cover the chosen share together, counting the crossings once.
    const each = (share: number) => 1 - Math.sqrt(1 - share);
    addLineSet(region, options.angle, each(coverage), each(to), width, field, marks, style);
    addLineSet(region, ((options.angle + 90) % 180) as Angle, each(coverage), each(to), width, field, marks, style);
    return marks;
  }
  if (options.pattern === 'layered') {
    addLayers(region, options.angle, coverage, to, width, field, marks, style);
    return marks;
  }
  addLineSet(region, options.angle, coverage, to, width, field, marks, style);
  return marks;
}

/**
 * The fade's share at a page point: 1 where the tone has the chosen density, 0 where it has the "Fade to" density.
 * Null for an even tone. The marks use the same share; tests and the example pictures read it here.
 */
export function fadeShare(region: Region, fade: Fade): ((p: Point) => number) | null {
  if (region.parts) {
    // Inner shapes Each: the share of the area the point lies in. Where parts overlap under a line, the first counts.
    const parts = region.parts;
    const shares = parts.map(part => fadeShare(part, fade));
    if (shares.every(s => s === null)) {
      return null;
    }
    return p => {
      const k = parts.findIndex(part => inCells(part, p.x, p.y));
      return k < 0 ? 0 : (shares[k] ?? (() => 1))(p);
    };
  }
  const field = fadeField(region, fade);
  return field ? p => field.share(p.x, p.y) : null;
}

// ---- Private helpers ----------------------------------------------------------------------------------------------

/** Empty cells around the lines, beyond half the widest stroke, so the outside can always be reached from the border. */
const MARGIN_CELLS = 8;
/** An enclosed area smaller than this many cells is not an area of its own. */
const MIN_AREA_CELLS = 4;
/** Cell labels while the inside is found. Labels from 1 up number the enclosed areas. */
const UNSEEN = -2;
const INK = -1;
const OUTSIDE = 0;

/** A run of points along a tone line shorter than this many pixels is not drawn. */
const MIN_RUN_PX = 3;
/** A run with less than this many pixels left after its ends are pulled in is not drawn. */
const MIN_LEFT_PX = 1;
/** Lines that run across a fade stop where the tone falls under this share of ink. */
const FADE_STOP = 0.04;
/** The order in which lines drop out along a fade: the 1st, 5th, 3rd, 7th, 2nd, 6th, 4th and 8th of each group of 8. */
const FADE_ORDER = [0, 4, 2, 6, 1, 5, 3, 7];
/** A dot narrower than this many pixels is left out. */
const MIN_DOT_PX = 1.5;
/** A dot is at most this many times the distance between dots wide. */
const MAX_DOT_SHARE = 1.1;
/** A dot that does not fit in the region is tried again at these shares of its size, largest first. */
const DOT_SHRINK = [1, 0.75, 0.5];
/** A dot fits when 8 points on a circle of this share of its radius lie in the region. */
const DOT_FIT_SHARE = 0.85;
/** The 8 directions, every 45 degrees, in which a dot is tested against the region. */
const DOT_FIT_DIRECTIONS: Point[] = [0, 1, 2, 3, 4, 5, 6, 7].map(k => ({x: Math.cos((k * Math.PI) / 4), y: Math.sin((k * Math.PI) / 4)}));

/**
 * The direction each angle's lines run, as seen on the page with y pointing down. The values are exact, so 0 and 90
 * give lines that are truly level and upright.
 */
const HALF_ROOT_2 = Math.SQRT1_2;
const DIRECTION: Record<Angle, Point> = {
  0: {x: 1, y: 0},
  45: {x: HALF_ROOT_2, y: -HALF_ROOT_2},
  90: {x: 0, y: -1},
  135: {x: -HALF_ROOT_2, y: -HALF_ROOT_2},
};

/** True when the page point (x, y) lies in a cell to fill. */
function inCells(region: Region, x: number, y: number): boolean {
  const c = Math.floor((x - region.origin.x) / region.cell);
  const r = Math.floor((y - region.origin.y) / region.cell);
  return c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c] === 1;
}

/**
 * Marks the cells a stroke covers. A cell is ink when its centre lies within half the stroke width of the line, or
 * within half a cell for a stroke thinner than one cell, so the line is never thinner than one cell. The distance is
 * measured to the line itself, so the result does not depend on where the walk along the line happens to step.
 * Each segment is walked half a cell at a time, and only the cells near each step are tested.
 */
function drawStroke(ink: Uint8Array, cols: number, rows: number, cell: number, origin: Point, s: OutlineStroke): void {
  const radius = Math.max(s.widthPx / 2, cell / 2);
  const reach = Math.ceil(radius / cell) + 1;
  const radiusSq = radius * radius;
  const pts = s.points;
  for (let i = 1; i < pts.length; i++) {
    // The segment from (ax, ay) to (ax + vx, ay + vy), in pixels from the grid's origin.
    const ax = pts[i - 1].x - origin.x;
    const ay = pts[i - 1].y - origin.y;
    const vx = pts[i].x - origin.x - ax;
    const vy = pts[i].y - origin.y - ay;
    const lengthSq = vx * vx + vy * vy;
    const steps = Math.max(1, Math.ceil(Math.sqrt(lengthSq) / (cell / 2)));
    let lastCell = -1;
    for (let k = 0; k <= steps; k++) {
      const x = ax + (vx * k) / steps;
      const y = ay + (vy * k) / steps;
      const c = Math.floor(x / cell);
      const r = Math.floor(y / cell);
      if (c < 0 || r < 0 || c >= cols || r >= rows) {
        continue;
      }
      const here = r * cols + c;
      if (here === lastCell) {
        continue; // This step lies in the same cell as the step before it, so its neighbours were tested already.
      }
      lastCell = here;
      ink[here] = 1;
      for (let rr = Math.max(0, r - reach); rr <= Math.min(rows - 1, r + reach); rr++) {
        const py = (rr + 0.5) * cell - ay;
        for (let cc = Math.max(0, c - reach); cc <= Math.min(cols - 1, c + reach); cc++) {
          const px = (cc + 0.5) * cell - ax;
          // The nearest point of the segment to this cell's centre, as a share of the way along it.
          const along = lengthSq > 0 ? Math.min(1, Math.max(0, (px * vx + py * vy) / lengthSq)) : 0;
          const dx = px - along * vx;
          const dy = py - along * vy;
          if (dx * dx + dy * dy <= radiusSq) {
            ink[rr * cols + cc] = 1;
          }
        }
      }
    }
  }
}

/**
 * The cells within n cells of a set cell, counting a diagonal step as one: every set cell grows into a square. Done
 * as one pass along the rows and one down the columns, so the time does not depend on n.
 */
function growSquare(src: Uint8Array, cols: number, rows: number, n: number): Uint8Array {
  if (n <= 0) {
    return src.slice();
  }
  const across = new Uint8Array(src.length);
  for (let r = 0; r < rows; r++) {
    const base = r * cols;
    let d = n + 1;
    for (let c = 0; c < cols; c++) {
      d = src[base + c] === 1 ? 0 : d + 1;
      if (d <= n) {
        across[base + c] = 1;
      }
    }
    d = n + 1;
    for (let c = cols - 1; c >= 0; c--) {
      d = src[base + c] === 1 ? 0 : d + 1;
      if (d <= n) {
        across[base + c] = 1;
      }
    }
  }
  const out = new Uint8Array(src.length);
  for (let c = 0; c < cols; c++) {
    let d = n + 1;
    for (let r = 0; r < rows; r++) {
      d = across[r * cols + c] === 1 ? 0 : d + 1;
      if (d <= n) {
        out[r * cols + c] = 1;
      }
    }
    d = n + 1;
    for (let r = rows - 1; r >= 0; r--) {
      d = across[r * cols + c] === 1 ? 0 : d + 1;
      if (d <= n) {
        out[r * cols + c] = 1;
      }
    }
  }
  return out;
}

/** The direction a straight fade runs toward, as seen on the page with y pointing down. A corner is at exactly 45 degrees. */
const FADE_AXIS: Record<FadeDirection, Point> = {
  right: {x: 1, y: 0},
  left: {x: -1, y: 0},
  down: {x: 0, y: 1},
  up: {x: 0, y: -1},
  downRight: {x: HALF_ROOT_2, y: HALF_ROOT_2},
  downLeft: {x: -HALF_ROOT_2, y: HALF_ROOT_2},
  upRight: {x: HALF_ROOT_2, y: -HALF_ROOT_2},
  upLeft: {x: -HALF_ROOT_2, y: -HALF_ROOT_2},
};

/**
 * A fade over one region. `share` is how far a page point is from the end of the fade (0, where the tone has the
 * "fade to" density) to its start (1, where it has the chosen density).
 * A straight or mirrored fade changes along `axis` only. `pieces` are the stretches along that axis, as values of
 * (point · axis), on which the share only rises or only falls: one for a straight fade, two for a mirrored one or for a
 * straight one with a Core (split where the core band starts). A piece's third value, when given, is the end its lines
 * are laid out from where both ends have the same ink. A round, outline or lit fade has no axis and no pieces.
 * The shadow's profile shapes the share of a straight, round, outline and lit fade; a mirrored fade ignores it.
 * `hard` is true for a shadow with a Hard boundary. `flatShares` are the shares on which the shadow's profile is
 * flat; they are left out for a fade without a profile, or with PLAIN_PROFILE.
 */
type FadeField = {share: (x: number, y: number) => number; axis: Point | null; pieces: [from: number, to: number, start?: number][]; hard?: boolean; flatShares?: readonly number[]};

/** The outermost filled cells of each row, as page x values, with the row's top and bottom: enough to measure the filled area. */
function forEachRowSpan(region: Region, visit: (left: number, right: number, top: number, bottom: number) => void): void {
  const {cols, rows, cell, origin, cells} = region;
  for (let r = 0; r < rows; r++) {
    const base = r * cols;
    let first = 0;
    while (first < cols && cells[base + first] !== 1) {
      first++;
    }
    if (first === cols) {
      continue;
    }
    let last = cols - 1;
    while (cells[base + last] !== 1) {
      last--;
    }
    visit(origin.x + first * cell, origin.x + (last + 1) * cell, origin.y + r * cell, origin.y + (r + 1) * cell);
  }
}

/**
 * The two measures of a region that the Outline and Lit fades use, in page pixels. They are worked out once per region
 * and kept, because the marks are made again on every change of a setting.
 * - `toWall`: for each cell, the straight-line distance from its centre to the centre of the nearest cell not filled
 *   (its wall cell). 0 for a cell not filled.
 * - `halfWidth`: for each filled cell, the local half-width: the `toWall` of the point on the centre line that the
 *   cell belongs to, found by walking from the cell away from its wall (localHalfWidth). A pipe that gets narrower,
 *   like a cone, so fades over its own width at every place.
 * - `against`: for a lit fade, per direction of the light, how far each cell's centre is from the wall that faces
 *   away from the light, going straight away from the light. Made when first asked for.
 */
type WallMeasures = {toWall: Float64Array; halfWidth: Float64Array; against: Map<FadeDirection, Float64Array>};
/** On the way to the centre line `toWall` grows by nearly a whole step; under this share of it the centre line is reached. */
const ASCENT_SHARE = 0.4;
const wallMeasures = new WeakMap<Region, WallMeasures>();

function wallMeasuresOf(region: Region): WallMeasures {
  let kept = wallMeasures.get(region);
  if (!kept) {
    const {toWall, wallCell} = distanceToWall(region);
    kept = {toWall, halfWidth: localHalfWidth(region, toWall, wallCell), against: new Map()};
    wallMeasures.set(region, kept);
  }
  return kept;
}

/**
 * The distance to the wall and the local half-width of each cell of a region, in page pixels, as the Outline and Lit
 * fades use them (see WallMeasures). Row by row, `cols` cells to a row; 0 for a cell not filled. For the tests.
 */
export function wallMeasuresFor(region: Region): {toWall: Float64Array; halfWidth: Float64Array} {
  const {toWall, halfWidth} = wallMeasuresOf(region);
  return {toWall, halfWidth};
}

/**
 * `toWall` of WallMeasures, and for each cell its wall cell, as an index into the grid with one more cell all round
 * (a cell off the grid counts as not filled): `(row + 1) * (cols + 2) + (col + 1)`.
 * The distance is exact. It is worked out down each column and then along each row, as the lowest of a set of
 * parabolas (Felzenszwalb and Huttenlocher, "Distance transforms of sampled functions").
 */
function distanceToWall(region: Region): {toWall: Float64Array; wallCell: Int32Array} {
  const {cols, rows, cell, cells} = region;
  const {sqrt} = Math;
  const far = Infinity;
  const longest = Math.max(cols, rows) + 2;
  const f = new Float64Array(longest);
  const d = new Float64Array(longest);
  const site = new Int32Array(longest);
  const scratch = {at: new Int32Array(longest), value: new Float64Array(longest), from: new Float64Array(longest)};
  // Down each column: the squared distance in cells to the nearest cell not filled in the same column, and its row.
  const down = new Float64Array(cols * rows);
  const downRow = new Int32Array(cols * rows);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      f[r] = cells[r * cols + c] === 1 ? far : 0;
    }
    lowestParabolas(f, rows, d, site, scratch);
    for (let r = 0; r < rows; r++) {
      down[r * cols + c] = d[r];
      downRow[r * cols + c] = site[r];
    }
  }
  // Along each row: the column whose nearest cell is nearest, and so the wall cell itself.
  const toWall = new Float64Array(cols * rows);
  const wallCell = new Int32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const base = r * cols;
    for (let c = 0; c < cols; c++) {
      f[c] = down[base + c];
    }
    lowestParabolas(f, cols, d, site, scratch);
    for (let c = 0; c < cols; c++) {
      if (cells[base + c] !== 1) {
        continue;
      }
      const wallCol = site[c];
      const wallRow = wallCol < 0 || wallCol >= cols ? r : downRow[base + wallCol];
      toWall[base + c] = sqrt(d[c]) * cell;
      wallCell[base + c] = (wallRow + 1) * (cols + 2) + (wallCol + 1);
    }
  }
  return {toWall, wallCell};
}

/**
 * For q from 0 to n - 1: the smallest (q - p)² + f[p] over the p with a finite f[p], and over p = -1 and p = n with
 * f = 0 (off the grid counts as not filled), in `out`, and that p in `site`. Each p is a parabola; the lowest of
 * them at q gives the answer.
 */
function lowestParabolas(f: Float64Array, n: number, out: Float64Array, site: Int32Array, scratch: {at: Int32Array; value: Float64Array; from: Float64Array}): void {
  const {at, value, from} = scratch;
  // Globals read once: in a sandbox such as the test runner's, each read of a global inside the loop is slow.
  const far = Infinity;
  let k = -1;
  for (let p = -1; p <= n; p++) {
    const fp = p < 0 || p === n ? 0 : f[p];
    if (fp === far) {
      continue;
    }
    // Drop the parabolas the new one is lower than wherever they were the lowest.
    let start = -far;
    while (k >= 0) {
      start = (fp + p * p - (value[k] + at[k] * at[k])) / (2 * (p - at[k]));
      if (start > from[k]) {
        break;
      }
      k--;
      start = -far;
    }
    k++;
    at[k] = p;
    value[k] = fp;
    from[k] = start;
  }
  let j = 0;
  for (let q = 0; q < n; q++) {
    while (j < k && from[j + 1] <= q) {
      j++;
    }
    out[q] = (q - at[j]) * (q - at[j]) + value[j];
    site[q] = at[j];
  }
}

/**
 * `halfWidth` of WallMeasures. From each cell, the way to its centre line leads straight away from its wall cell, and
 * `toWall` grows along it until the centre line. So a cell takes the half-width of the next cell on that way, while
 * `toWall` still grows there by at least ASCENT_SHARE of the step; where it no longer does, the cell is on the centre
 * line and its half-width is its own `toWall`. The cells are taken from the largest `toWall` down, so the next cell
 * is always done first.
 */
function localHalfWidth(region: Region, toWall: Float64Array, wallCell: Int32Array): Float64Array {
  const {cols, rows, cell, cells} = region;
  const {abs, floor, hypot, max, round, sign} = Math;
  const total = cells.length;
  // The cells in order of `toWall`, largest first, by counting: steps of a quarter cell, finer than any step taken.
  const bucketOf = (i: number) => floor((toWall[i] / cell) * 4);
  let top = 0;
  for (let i = 0; i < total; i++) {
    if (cells[i] === 1) {
      top = max(top, bucketOf(i));
    }
  }
  const starts = new Int32Array(top + 2);
  for (let i = 0; i < total; i++) {
    if (cells[i] === 1) {
      starts[top - bucketOf(i) + 1]++;
    }
  }
  for (let b = 1; b < starts.length; b++) {
    starts[b] += starts[b - 1];
  }
  const order = new Int32Array(starts[starts.length - 1]);
  for (let i = 0; i < total; i++) {
    if (cells[i] === 1) {
      order[starts[top - bucketOf(i)]++] = i;
    }
  }

  const half = new Float64Array(total);
  const wide = cols + 2;
  const ascent = ASCENT_SHARE;
  for (let k = 0; k < order.length; k++) {
    const i = order[k];
    const c = i % cols;
    const r = (i - c) / cols;
    const wc = (wallCell[i] % wide) - 1;
    const wr = floor(wallCell[i] / wide) - 1;
    const away = hypot(c - wc, r - wr);
    const dc = round((c - wc) / away);
    const dr = round((r - wr) / away);
    // The step straight away from the wall cell first. On a wall that runs slantwise to the grid, the nearest wall cell
    // can lie straight beside a cell while the wall itself runs at 45°; that step then runs along the wall, and `toWall`
    // does not grow. It is told from a centre line by the wall cell of the cell it reaches: on the same stretch of wall,
    // at most two cells from this one's, where across a centre line it lies on the other wall. Then the steps 45° to
    // either side are tried as well.
    let next = -1;
    for (let turn = 0; turn < 3; turn++) {
      const sc = turn === 0 ? dc : turn === 1 ? sign(dc - dr) : sign(dc + dr);
      const sr = turn === 0 ? dr : turn === 1 ? sign(dr + dc) : sign(dr - dc);
      const nc = c + sc;
      const nr = r + sr;
      const at = nr * cols + nc;
      const inside = nc >= 0 && nr >= 0 && nc < cols && nr < rows && cells[at] === 1;
      if (inside && toWall[at] - toWall[i] >= ascent * hypot(sc, sr) * cell) {
        next = at;
        break;
      }
      const alongWall = inside && abs((wallCell[at] % wide) - 1 - wc) <= 2 && abs(floor(wallCell[at] / wide) - 1 - wr) <= 2;
      if (turn === 0 && !alongWall) {
        break;
      }
    }
    half[i] = next >= 0 ? max(half[next], toWall[i]) : toWall[i];
  }
  return half;
}

/** `against` of WallMeasures for one direction of travel `v`, one of the eight steps: one pass over the grid. */
function distanceAlong(region: Region, v: Point): Float64Array {
  const {cols, rows, cell, cells} = region;
  const sc = Math.sign(Math.round(v.x * 2));
  const sr = Math.sign(Math.round(v.y * 2));
  const step = cell * Math.hypot(sc, sr);
  const out = new Float64Array(cols * rows);
  // The cell one step ahead is worked out first, so each cell adds one step to it.
  for (let k = 0; k < rows; k++) {
    const r = sr > 0 ? rows - 1 - k : k;
    for (let m = 0; m < cols; m++) {
      const c = sc > 0 ? cols - 1 - m : m;
      const i = r * cols + c;
      if (cells[i] !== 1) {
        continue;
      }
      const nc = c + sc;
      const nr = r + sr;
      const ahead = nc >= 0 && nr >= 0 && nc < cols && nr < rows && cells[nr * cols + nc] === 1;
      out[i] = ahead ? out[nr * cols + nc] + step : step / 2;
    }
  }
  return out;
}

/**
 * An Outline or Lit fade. Outline: `d / w`, where `d` is the distance to the nearest wall and `w` the local
 * half-width, is 0 at a wall and 1 on the centre line. Lit: `n` is how far a point is from the wall away from the
 * light, going straight away from it; the share is `1 - min(1, n / (2w))`, so the tone is darkest at that wall.
 */
function wallField(region: Region, fade: Fade): FadeField {
  const measures = wallMeasuresOf(region);
  const {cols, rows, cell, origin} = region;
  const halfCell = cell / 2;
  const {floor, max, min} = Math;
  const valueAt = (values: Float64Array, c: number, r: number) => (c < 0 || r < 0 || c >= cols || r >= rows ? 0 : values[r * cols + c]);
  // Between the cell centres the distance to the wall is read in a straight line from the four nearest centres.
  // A cell's centre is half a cell inside the cell's own edge, so that much is taken off: 0 at the edge of the area.
  const toWallAt = (x: number, y: number) => {
    const fx = (x - origin.x) / cell - 0.5;
    const fy = (y - origin.y) / cell - 0.5;
    const c = floor(fx);
    const r = floor(fy);
    const tx = fx - c;
    const ty = fy - r;
    const t = measures.toWall;
    const top = valueAt(t, c, r) * (1 - tx) + valueAt(t, c + 1, r) * tx;
    const bottom = valueAt(t, c, r + 1) * (1 - tx) + valueAt(t, c + 1, r + 1) * tx;
    return max(0, top * (1 - ty) + bottom * ty - halfCell);
  };
  const halfWidthAt = (x: number, y: number) => max(halfCell, valueAt(measures.halfWidth, floor((x - origin.x) / cell), floor((y - origin.y) / cell)) - halfCell);

  // The shadow's profile. Without one, or with PLAIN_PROFILE, the shares are those the fades always had.
  const profile = profileOf(fade);

  if (fade.shape === 'outline') {
    const fromWall = (x: number, y: number) => min(1, toWallAt(x, y) / halfWidthAt(x, y));
    if (profile) {
      // Middle: s runs from 0 at the wall to 1 on the middle line. Edges: the other way, from the middle line.
      const share = fade.toward === 'middle' ? (x: number, y: number) => profileShare(fromWall(x, y), profile) : (x: number, y: number) => profileShare(1 - fromWall(x, y), profile);
      return profiledField({share, axis: null, pieces: []}, profile);
    }
    return {share: fade.toward === 'middle' ? (x, y) => 1 - fromWall(x, y) : fromWall, axis: null, pieces: []};
  }

  // Lit: away from the light is against the arrow.
  const direction = FADE_AXIS[fade.direction] ? fade.direction : 'down';
  const toward = FADE_AXIS[direction];
  const v = {x: -toward.x, y: -toward.y};
  let against = measures.against.get(direction);
  if (!against) {
    against = distanceAlong(region, v);
    measures.against.set(direction, against);
  }
  const ahead = against;
  const {halfWidth} = measures;
  const share = (x: number, y: number) => {
    const c = floor((x - origin.x) / cell);
    const r = floor((y - origin.y) / cell);
    const i = c < 0 || r < 0 || c >= cols || r >= rows ? -1 : r * cols + c;
    // From the cell's centre, plus how far the point lies behind the centre along the way.
    const cx = origin.x + (c + 0.5) * cell;
    const cy = origin.y + (r + 0.5) * cell;
    const n = max(0, (i < 0 ? 0 : ahead[i]) + (cx - x) * v.x + (cy - y) * v.y);
    // s = min(1, n / (2w)): 0 at the wall away from the light, 1 at the wall nearest it.
    const s = min(1, n / (2 * max(halfCell, (i < 0 ? 0 : halfWidth[i]) - halfCell)));
    return profile ? profileShare(s, profile) : 1 - s;
  };
  return profiledField({share, axis: null, pieces: []}, profile);
}

/**
 * The fade over this region, or null for an even tone. A fade is measured over the filled cells, not over the
 * rectangle around them, so it runs from its start to its end inside the area whatever the area's shape.
 * For left, right, up and down the two measures are the same.
 */
function fadeField(region: Region, fade: Fade | undefined): FadeField | null {
  if (!fade || fade.shape === 'none') {
    return null;
  }
  if (fade.shape === 'round') {
    // An ellipse about the centre of the bounds, with the bounds' proportions. `far` is the furthest filled point.
    const {bounds} = region;
    const cx = (bounds.left + bounds.right) / 2;
    const cy = (bounds.top + bounds.bottom) / 2;
    const halfWidth = Math.max(1e-9, (bounds.right - bounds.left) / 2);
    const halfHeight = Math.max(1e-9, (bounds.bottom - bounds.top) / 2);
    const distance = (x: number, y: number) => Math.hypot((x - cx) / halfWidth, (y - cy) / halfHeight);
    let far = 0;
    forEachRowSpan(region, (left, right, top, bottom) => {
      far = Math.max(far, distance(left, top), distance(left, bottom), distance(right, top), distance(right, bottom));
    });
    if (!(far > 0)) {
      return null;
    }
    const outward = (x: number, y: number) => Math.min(1, distance(x, y) / far);
    const profile = profileOf(fade);
    if (profile) {
      // Middle: s runs from 0 at the farthest filled point to 1 in the middle. Edges: from 0 in the middle to 1 there.
      const share = fade.toward === 'middle' ? (x: number, y: number) => profileShare(1 - outward(x, y), profile) : (x: number, y: number) => profileShare(outward(x, y), profile);
      return profiledField({share, axis: null, pieces: []}, profile);
    }
    return {share: fade.toward === 'middle' ? outward : (x, y) => 1 - outward(x, y), axis: null, pieces: []};
  }
  if (fade.shape === 'outline' || fade.shape === 'lit') {
    return wallField(region, fade);
  }
  const axis = FADE_AXIS[fade.direction] ?? FADE_AXIS.down;
  let min = Infinity;
  let max = -Infinity;
  forEachRowSpan(region, (left, right, top, bottom) => {
    for (const x of [left, right]) {
      for (const y of [top, bottom]) {
        const v = x * axis.x + y * axis.y;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  });
  if (!(max > min)) {
    return null;
  }
  const length = max - min;
  // 1 at the side the fade starts from, 0 at the side the direction names.
  const straight = (x: number, y: number) => Math.min(1, Math.max(0, (max - (x * axis.x + y * axis.y)) / length));
  if (fade.shape === 'straight') {
    const profile = profileOf(fade);
    if (!profile) {
      return {share: straight, axis, pieces: [[min, max]]};
    }
    // s = 1 − straight: 0 at the side away from the direction, 1 at the side it names.
    const share = (x: number, y: number) => profileShare(1 - straight(x, y), profile);
    // Without Core the share falls from 1 and then stays at 0: one piece. With Core it rises from the half tone to 1
    // where the core band starts, then falls: two pieces, both laid out from that split.
    const split = min + CORE_DARK_FROM * reachOf(profile) * length;
    const pieces: FadeField['pieces'] = profile.core && split < max ? [[min, split, split], [split, max, split]] : [[min, max]];
    return profiledField({share, axis, pieces}, profile);
  }
  // Mirrored: 0 at both sides and 1 on the middle line, or the other way round.
  const fromMiddle = (x: number, y: number) => Math.abs(2 * straight(x, y) - 1);
  const middle = (min + max) / 2;
  return {
    share: fade.toward === 'middle' ? fromMiddle : (x, y) => 1 - fromMiddle(x, y),
    axis,
    pieces: [
      [min, middle],
      [middle, max],
    ],
  };
}

/** The smallest and largest value of (corner · axis) over the four corners of the rectangle, measured from (ox, oy). */
function spanAlong(bounds: Rect, axis: Point, ox: number, oy: number): {min: number; max: number} {
  let min = Infinity;
  let max = -Infinity;
  for (const x of [bounds.left, bounds.right]) {
    for (const y of [bounds.top, bounds.bottom]) {
      const v = (x - ox) * axis.x + (y - oy) * axis.y;
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  }
  return {min, max};
}

/**
 * One set of parallel tone lines. Each line is placed by its offset along the normal, then walked a pixel at a time;
 * every unbroken run of points inside the region (and dark enough for this line) becomes one mark.
 * `coverage` is the ink share at the start of the fade and `to` the share at its end; `field` is null for an even tone.
 */
function addLineSet(region: Region, angle: Angle, coverage: number, to: number, width: number, field: FadeField | null, out: ToneLine[], style: Style | null): void {
  const d = DIRECTION[angle];
  const n = {x: -d.y, y: d.x};
  const {bounds} = region;
  const across = spanAlong(bounds, n, 0, 0);
  /** The ink share where the fade share is f. */
  const inkAt = (f: number) => to + (coverage - to) * f;
  const darkest = Math.max(coverage, to);

  // Each line: its offset along the normal, and the share of the darkest ink under which it is not drawn (0: drawn everywhere).
  const offsets: number[] = [];
  const thresholds: number[] = [];
  // 1 or -1 when the lines run across the fade: the normal of the lines is the fade's axis, or its opposite.
  const turn = field?.axis ? n.x * field.axis.x + n.y * field.axis.y : 0;
  if (field && Math.abs(Math.abs(turn) - 1) < 1e-9) {
    // The ink share changes only from line to line here, so the lines move apart as the tone gets lighter.
    // Each piece of the fade is laid out from its dark end. A line at offset s lies at s * turn along the fade's axis.
    const sign = turn > 0 ? 1 : -1;
    const inkOfLine = (s: number) => inkAt(field.share(s * n.x, s * n.y));
    for (const [p0, p1, preferred] of field.pieces) {
      const s0 = Math.min(p0 * sign, p1 * sign);
      const s1 = Math.max(p0 * sign, p1 * sign);
      // From the end with more ink; where both have the same, from the end the field prefers, if it names one.
      const ink0 = inkOfLine(s0);
      const ink1 = inkOfLine(s1);
      const step = ink0 > ink1 || (ink0 === ink1 && (preferred === undefined || Math.abs(preferred * sign - s0) <= Math.abs(preferred * sign - s1))) ? 1 : -1;
      const start = step > 0 ? s0 : s1;
      const first = inkOfLine(start);
      if (first < FADE_STOP) {
        continue;
      }
      // Lines of an earlier piece: where two pieces meet at their light ends, a line too close to one of them is left out.
      const earlier = offsets.length;
      let s = start + (step * (width / first)) / 2;
      while (s >= s0 && s <= s1) {
        const ink = inkOfLine(s);
        if (ink < FADE_STOP) {
          break;
        }
        let crowded = false;
        for (let k = 0; k < earlier; k++) {
          if (Math.abs(offsets[k] - s) < (0.5 * width) / ink) {
            crowded = true;
            break;
          }
        }
        if (!crowded) {
          offsets.push(s);
          thresholds.push(0);
        }
        s += (step * width) / ink;
      }
    }
    offsets.sort((a, b) => a - b);
  } else {
    // The lines sit at the distance of the darker end. Each is cut off where the tone gets too light for it.
    const base = width / darkest;
    for (let k = 0; across.min + base * (k + 0.5) <= across.max; k++) {
      offsets.push(across.min + base * (k + 0.5));
      thresholds.push(field ? (FADE_ORDER[k % 8] + 0.5) / 8 : 0);
    }
  }

  if (!style) {
    walkLines(region, d, offsets, width, (k, x, y) => thresholds[k] === 0 || field === null || inkAt(field.share(x, y)) >= thresholds[k] * darkest, out);
    return;
  }
  const inkOf = field ? (x: number, y: number) => inkAt(field.share(x, y)) : null;
  walkStyledLines(
    region,
    d,
    offsets,
    thresholds.map(t => t * darkest),
    {width, gap: width / darkest, zone: BREAK_ZONE * darkest},
    inkOf,
    style,
    out,
  );
}

/**
 * The Layered pattern: up to four sets of parallel lines at the angles of LAYER_TURNS. The sets that the darkest tone
 * gets (LAYER_FROM) cover the darkest density together, so with n of them each set covers 1 − (1 − darkest)^(1/n) of
 * the area. That share, and so the distance between the lines of a set, is the same everywhere: a lighter tone has
 * fewer sets, not thinner ones. With a fade, set k ends where the tone falls under LAYER_FROM[k], as a line of the
 * Lines pattern ends; "Toward the light" decides whether it stops or breaks up. With Hand Steady or Loose each line of
 * the set has its own threshold, moved from LAYER_FROM[k] at random by up to the hand's `layerEnd`, so the set's border
 * is ragged; with Even every line of a set ends at the same tone.
 */
function addLayers(region: Region, angle: Angle, coverage: number, to: number, width: number, field: FadeField | null, out: ToneLine[], style: Style | null): void {
  const darkest = Math.max(coverage, to);
  // A small allowance, so that a density of exactly a threshold (0.4 from 40 / 100) counts as reaching it.
  const sets = LAYER_FROM.filter(from => from <= darkest + 1e-9).length;
  if (sets === 0) {
    return;
  }
  const each = 1 - Math.pow(1 - darkest, 1 / sets);
  const gap = width / each;
  const inkOf = field ? (x: number, y: number) => to + (coverage - to) * field.share(x, y) : null;
  for (let k = 0; k < sets; k++) {
    const d = DIRECTION[((angle + LAYER_TURNS[k]) % 180) as Angle];
    const across = spanAlong(region.bounds, {x: -d.y, y: d.x}, 0, 0);
    const offsets: number[] = [];
    for (let j = 0; across.min + gap * (j + 0.5) <= across.max; j++) {
      offsets.push(across.min + gap * (j + 0.5));
    }
    // Without a fade a set is drawn everywhere (0); with one, it is drawn where the tone reaches its threshold.
    const from = inkOf ? LAYER_FROM[k] : 0;
    if (!style) {
      walkLines(region, d, offsets, width, inkOf ? (_line, x, y) => inkOf(x, y) >= from : () => true, out);
    } else {
      const hand = style.hand;
      const cuts = hand && inkOf ? offsets.map(() => Math.max(from / 2, from + (2 * style.random() - 1) * hand.layerEnd)) : offsets.map(() => from);
      walkStyledLines(region, d, offsets, cuts, {width, gap, zone: BREAK_ZONE * darkest}, inkOf, style, out);
    }
  }
}

/** What a point of a tone line is: inside the region and dark enough for the line, or breaking up. 0: not drawn. */
const BREAKING = 1;
const SOLID = 2;

/**
 * walkLines with Hand and "Toward the light". Each line is placed by its offset as walkLines places it; with Steady or
 * Loose it is then moved, turned, cut short and (Loose) drawn as strokes. `cutInk[k]` is the ink share under
 * which line k is not drawn (0: drawn everywhere). With Breaks up, where the ink share lies within `zone` under that,
 * the line becomes dashes and then dots. Every point is walked a pixel at a time and must lie in the region.
 */
function walkStyledLines(
  region: Region,
  d: Point,
  offsets: number[],
  cutInk: number[],
  sizes: {width: number; gap: number; zone: number},
  inkOf: ((x: number, y: number) => number) | null,
  style: Style,
  out: ToneLine[],
): void {
  const {width, gap, zone} = sizes;
  const {hand, random} = style;
  const {abs, atan, ceil, cos, min, sin, tan, PI} = Math;
  const n = {x: -d.y, y: d.x};
  const along = spanAlong(region.bounds, d, 0, 0);
  const samples = ceil(along.max - along.min);
  const mid = (along.min + along.max) / 2;
  const half = (along.max - along.min) / 2;
  for (let k = 0; k < offsets.length; k++) {
    // The line: the point at t is (ox + t * dir.x, oy + t * dir.y). Turned about the middle of its walk.
    let s = offsets[k];
    let dir = d;
    let ox = s * n.x;
    let oy = s * n.y;
    let extra = 0;
    if (hand) {
      s += (2 * random() - 1) * hand.shift * gap;
      const most = min((hand.turnDegrees * PI) / 180, atan((hand.turnShare * gap) / Math.max(1, half)));
      const turn = (2 * random() - 1) * most;
      dir = {x: d.x * cos(turn) - d.y * sin(turn), y: d.x * sin(turn) + d.y * cos(turn)};
      ox = s * n.x + mid * (d.x - dir.x);
      oy = s * n.y + mid * (d.y - dir.y);
      // A turned line reaches a little further along than the walk of a straight one.
      extra = ceil(half * abs(tan(turn))) + 1;
    }
    const count = samples + 1 + 2 * extra;
    const state = new Uint8Array(count);
    const depth = new Float64Array(count);
    const cut = cutInk[k];
    const lineZone = min(zone, cut / 2);
    for (let i = 0; i < count; i++) {
      const t = along.min + (i - extra);
      const x = ox + t * dir.x;
      const y = oy + t * dir.y;
      if (!inCells(region, x, y)) {
        continue;
      }
      if (cut === 0 || inkOf === null) {
        state[i] = SOLID;
        continue;
      }
      const ink = inkOf(x, y);
      if (ink >= cut) {
        state[i] = SOLID;
      } else if (style.breaks && lineZone > 0 && ink >= cut - lineZone && !style.flat?.(x, y)) {
        state[i] = BREAKING;
        depth[i] = (cut - ink) / lineZone;
      }
    }
    const pointAt = (t: number): Point => ({x: ox + t * dir.x, y: oy + t * dir.y});
    const tOf = (i: number) => along.min + (i - extra);
    for (let i = 0; i < count; ) {
      const kind = state[i];
      let j = i;
      while (j + 1 < count && state[j + 1] === kind) {
        j++;
      }
      if (kind === SOLID && j - i >= MIN_RUN_PX && j - i - width >= MIN_LEFT_PX) {
        // As walkLines: both ends pulled in by half the line width, for the pen's round end.
        const t0 = along.min + (i - extra) + width / 2;
        const t1 = along.min + (j - extra) - width / 2;
        const before = out.length;
        if (hand) {
          handLine(region, pointAt, dir, t0, t1, width, hand, random, out);
        } else {
          pushInside(region, pointAt, t0, t1, width, out);
        }
        if (style.minMark) {
          dropShortMarks(out, before, style.minMark);
        }
      } else if (kind === BREAKING) {
        // Walked from its darker end, which is where the line it breaks off from lies.
        const forward = depth[i] <= depth[j];
        const length = j - i;
        const depthAt = (u: number) => depth[forward ? i + min(length, Math.round(u)) : j - min(length, Math.round(u))];
        const tAt = (u: number) => (forward ? tOf(i) + u : tOf(j) - u);
        breakUp(length, width, depthAt, (u0, u1) => pushInside(region, pointAt, tAt(u0), tAt(u1), width, out));
      }
      i = j + 1;
    }
  }
}

/**
 * The dashes and dots of a line that breaks up, along a stretch `length` pixels long, from its darker end (0).
 * `depthAt(u)` is how far into the breaking up the point u pixels along is: 0 where the line would still be whole, 1
 * where it ends. Each dash is handed to `emit` by its two ends; its ink, which the pen's round end makes half a line
 * width longer at each end, stays within the stretch.
 */
function breakUp(length: number, width: number, depthAt: (u: number) => number, emit: (u0: number, u1: number) => void): void {
  let ink = 0;
  for (;;) {
    ink += width * (1 + 3 * Math.min(1, depthAt(ink))) + 1;
    const q = depthAt(ink);
    const dash = q >= DOTS_FROM ? DOT_LENGTH_PX : Math.max(DOT_LENGTH_PX, dashLongest(width) * (1 - q / DOTS_FROM));
    if (ink + dash + width > length) {
      if (ink + DOT_LENGTH_PX + width <= length) {
        emit(ink + width / 2, ink + width / 2 + DOT_LENGTH_PX);
      }
      return;
    }
    emit(ink + width / 2, ink + width / 2 + dash);
    ink += dash + width;
  }
}

/**
 * One whole run of a line with Steady or Loose, from t0 to t1 along `dir`: each end stops short at random; with Loose
 * the run is drawn as straight strokes with small gaps or overlaps, each set a little to one side. A stroke whose side
 * step would take a point out of the region is drawn on the line instead. (A bow was tried: one small enough to stay
 * clear of the next line, a few pixels, could not be seen at the Supernote's size, and cost elements.)
 */
function handLine(
  region: Region,
  pointAt: (t: number) => Point,
  dir: Point,
  t0: number,
  t1: number,
  width: number,
  hand: HandAmounts,
  random: () => number,
  out: ToneLine[],
): void {
  const length = t1 - t0;
  const start = t0 + Math.min(random() * hand.shortPx, length / 4);
  const end = t1 - Math.min(random() * hand.shortPx, length / 4);
  if (!hand.strokes) {
    pushInside(region, pointAt, start, end, width, out);
    return;
  }
  const side = {x: -dir.y, y: dir.x};
  for (const [a, b] of strokesOf(start, end, width, random)) {
    const aside = (2 * random() - 1) * STROKE_SIDE_PX;
    const pa = pointAt(a);
    const pb = pointAt(b);
    const drawn: ToneMark = {a: {x: pa.x + side.x * aside, y: pa.y + side.y * aside}, b: {x: pb.x + side.x * aside, y: pb.y + side.y * aside}, widthPx: width};
    if (lineInRegion(region, drawn)) {
      out.push(drawn);
    } else {
      pushInside(region, pointAt, a, b, width, out);
    }
  }
}

/**
 * Adds the straight mark from t0 to t1 on a line. The samples of a turned line lie in the region, but an end between
 * two of them can clip the corner of a cell outside it; such an end is moved in, a quarter pixel at a time.
 */
function pushInside(region: Region, pointAt: (t: number) => Point, t0: number, t1: number, width: number, out: ToneLine[]): void {
  const step = (t1 >= t0 ? 1 : -1) * 0.25;
  let a = pointAt(t0);
  let b = pointAt(t1);
  for (let k = 0; !inCells(region, a.x, a.y) && k < 8; k++) {
    t0 += step;
    a = pointAt(t0);
  }
  for (let k = 0; !inCells(region, b.x, b.y) && k < 8; k++) {
    t1 -= step;
    b = pointAt(t1);
  }
  if ((t1 - t0) * step > 0 && inCells(region, a.x, a.y) && inCells(region, b.x, b.y)) {
    out.push({a, b, widthPx: width});
  }
}

/**
 * Loose: the strokes a run from `start` to `end` is drawn with, as [from, to] pairs. Each is STROKE_LENGTH_PX long at
 * random; a remainder under half the shortest stroke joins the last one. Between two strokes the paper is
 * STROKE_JOIN_PX at random, counted from ink to ink, so below 0 they overlap.
 */
function strokesOf(start: number, end: number, width: number, random: () => number): [number, number][] {
  const [shortest, longest] = STROKE_LENGTH_PX;
  const [joinMin, joinMax] = STROKE_JOIN_PX;
  const strokes: [number, number][] = [];
  let at = start;
  for (;;) {
    let to = Math.min(end, at + shortest + random() * (longest - shortest));
    if (end - to < shortest / 2) {
      to = end;
    }
    strokes.push([at, to]);
    if (to >= end) {
      return strokes;
    }
    at = Math.max(at + 1, to + width + joinMin + random() * (joinMax - joinMin));
    if (at >= end) {
      return strokes;
    }
  }
}

/** True when every point of the line, walked half a pixel at a time, lies in the region. */
function lineInRegion(region: Region, line: ToneLine): boolean {
  const points = isBentLine(line) ? line.points : [line.a, line.b];
  for (let m = 1; m < points.length; m++) {
    const a = points[m - 1];
    const b = points[m];
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2));
    for (let k = 0; k <= steps; k++) {
      if (!inCells(region, a.x + ((b.x - a.x) * k) / steps, a.y + ((b.y - a.y) * k) / steps)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * A solid tone: level lines SOLID_LINE_PX wide, SOLID_PITCH_PX apart, so neighbours overlap and no paper shows.
 * The first line's ink starts at the top of the area. When the lines leave a strip at the bottom, one more line is put
 * with its ink ending at the bottom, closer than SOLID_PITCH_PX to the line before it.
 * As for every line, the ends are pulled in by half the width; where the area is narrower than about 5 px no line fits.
 */
function addSolid(region: Region, out: ToneMark[]): void {
  const {top, bottom} = region.bounds;
  const half = SOLID_LINE_PX / 2;
  const offsets: number[] = [];
  for (let s = top + half; s + half <= bottom; s += SOLID_PITCH_PX) {
    offsets.push(s);
  }
  const inkEnds = offsets.length > 0 ? offsets[offsets.length - 1] + half : top;
  if (inkEnds < bottom) {
    offsets.push(Math.max(bottom - half, (top + bottom) / 2));
  }
  walkLines(region, DIRECTION[0], offsets, SOLID_LINE_PX, () => true, out);
}

/**
 * Walks each line, placed by its offset along the normal of direction `d`, a pixel at a time across the region's bounds.
 * Every unbroken run of points inside the region for which `keep(line index, x, y)` is true becomes one mark.
 */
function walkLines(region: Region, d: Point, offsets: number[], width: number, keep: (k: number, x: number, y: number) => boolean, out: ToneLine[]): void {
  const n = {x: -d.y, y: d.x};
  const along = spanAlong(region.bounds, d, 0, 0);
  const samples = Math.ceil(along.max - along.min);
  for (let k = 0; k < offsets.length; k++) {
    const s = offsets[k];
    const sx = s * n.x;
    const sy = s * n.y;
    let first = -1;
    let last = -1;
    const close = () => {
      // The pen's round end reaches half the line width past each end point, so both ends are pulled in by that much.
      // Without this the line ends poke through the outline.
      if (first >= 0 && last - first >= MIN_RUN_PX && last - first - width >= MIN_LEFT_PX) {
        const t0 = along.min + first + width / 2;
        const t1 = along.min + last - width / 2;
        out.push({a: {x: sx + t0 * d.x, y: sy + t0 * d.y}, b: {x: sx + t1 * d.x, y: sy + t1 * d.y}, widthPx: width});
      }
      first = -1;
      last = -1;
    };
    for (let j = 0; j <= samples; j++) {
      const t = along.min + j;
      const x = sx + t * d.x;
      const y = sy + t * d.y;
      if (inCells(region, x, y) && keep(k, x, y)) {
        if (first < 0) {
          first = j;
        }
        last = j;
      } else {
        close();
      }
    }
    close();
  }
}

/**
 * A square grid of dots, its rows along the angle's line direction, with one dot at the centre of the region's bounds.
 * A dot's size follows the ink share it must give at its place: `coverage` at the start of the fade, `to` at its end.
 * Near the outline a dot is made smaller until it fits in the region, so it does not stick out past the line. A dot
 * that does not fit, or is under MIN_DOT_PX, is left out.
 */
function addDots(region: Region, angle: Angle, coverage: number, to: number, pitch: number, field: FadeField | null, out: ToneLine[], style: Style | null): void {
  const hand = style?.hand ?? null;
  const random = style?.random ?? null;
  const d = DIRECTION[angle];
  const n = {x: -d.y, y: d.x};
  const {bounds} = region;
  const cx = (bounds.left + bounds.right) / 2;
  const cy = (bounds.top + bounds.bottom) / 2;
  const across = spanAlong(bounds, n, cx, cy);
  const along = spanAlong(bounds, d, cx, cy);
  const largest = MAX_DOT_SHARE * pitch;
  for (let j = Math.ceil(across.min / pitch); j <= Math.floor(across.max / pitch); j++) {
    for (let i = Math.ceil(along.min / pitch); i <= Math.floor(along.max / pitch); i++) {
      let x = cx + (i * d.x + j * n.x) * pitch;
      let y = cy + (i * d.y + j * n.y) * pitch;
      let grow = 1;
      if (hand && random) {
        // Steady and Loose: every dot of the grid takes its three numbers, so one left out does not move the others.
        x += (2 * random() - 1) * hand.dotShift * pitch;
        y += (2 * random() - 1) * hand.dotShift * pitch;
        grow = 1 + (2 * random() - 1) * hand.dotSize;
      }
      if (!inCells(region, x, y)) {
        continue;
      }
      const ink = field ? to + (coverage - to) * field.share(x, y) : coverage;
      const size = hand ? Math.min(largest, grow * pitch * Math.sqrt((4 * ink) / Math.PI)) : Math.min(largest, pitch * Math.sqrt((4 * ink) / Math.PI));
      if (size < MIN_DOT_PX) {
        continue;
      }
      const fitted = fitDot(region, x, y, size);
      if (fitted < MIN_DOT_PX) {
        continue;
      }
      out.push({a: {x: x - 0.5, y}, b: {x: x + 0.5, y}, widthPx: fitted});
    }
  }
}

/** The largest of the tried sizes at which a dot centred on (x, y) fits in the region; 0 when none fits. */
function fitDot(region: Region, x: number, y: number, size: number): number {
  for (const share of DOT_SHRINK) {
    const tried = size * share;
    const r = (DOT_FIT_SHARE * tried) / 2;
    if (DOT_FIT_DIRECTIONS.every(v => inCells(region, x + v.x * r, y + v.y * r))) {
      return tried;
    }
  }
  return 0;
}

/** A bent line is thinned so that no point it had lies further than this many pixels from the line that is drawn. */
export const THIN_TOLERANCE_PX = 0.5;

/**
 * The Along pattern: lines where the distance to the wall has one value. The first lies one gap from the wall, the
 * next one gap further in, and so on until the middle is reached: at 1, 2, 3 ... gaps. The drawn outline is the line at
 * 0, so the first line does not lie on it. The gap is the line width over the darkest density,
 * as for Lines. With a fade, each line is cut off where the tone gets too light for it, by the rule Lines use, so a
 * line can break into pieces with two ends.
 * The lines are traced on the grid of cell centres (marching squares on the distance to the wall, read between the
 * centres in a straight line, as the fades read it), then thinned.
 */
function addAlongLines(region: Region, coverage: number, to: number, width: number, field: FadeField | null, out: ToneLine[], style: Style | null): void {
  const {cols, rows, cell, cells, origin} = region;
  const {toWall} = wallMeasuresOf(region);
  const half = cell / 2;
  // The distance to the edge of the area at each cell centre: negative outside it. The grid gets one more cell all
  // round, outside the area, so a line close to the wall is found also where the area fills its grid to the border.
  const wide = cols + 2;
  const grid = {cols: wide, rows: rows + 2, cell, origin: {x: origin.x - cell, y: origin.y - cell}};
  const value = new Float64Array(wide * (rows + 2)).fill(-half);
  let deepest = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (cells[i] === 1) {
        const v = toWall[i] - half;
        value[(r + 1) * wide + c + 1] = v;
        deepest = Math.max(deepest, v);
      }
    }
  }
  traceAlong(grid, value, deepest, {coverage, to, width}, field, out, style);
}

/**
 * The lines of Along where `value` (one number per cell centre of `grid`) is 1, 2, 3 ... gaps, below `deepest`, as
 * addAlongLines describes. Shape tone's value is the distance to the wall; Edge tone's the distance to the nearest line.
 */
function traceAlong(
  grid: {cols: number; rows: number; cell: number; origin: Point},
  value: Float64Array,
  deepest: number,
  tone: {coverage: number; to: number; width: number},
  field: FadeField | null,
  out: ToneLine[],
  style: Style | null,
): void {
  const {coverage, to, width} = tone;
  const darkest = Math.max(coverage, to);
  if (!(darkest > 0)) {
    return;
  }
  const gap = width / darkest;
  const inkAt = (f: number) => to + (coverage - to) * f;
  const hand = style?.hand ?? null;
  let lines = 0;
  while (gap * (lines + 1) < deepest) {
    lines++;
  }
  const work = tracingWork(grid, value, {gap, lines, slack: hand ? hand.shift * gap : 0});
  for (let k = 0; k < lines; k++) {
    // Steady and Loose move each line a little toward or away from the wall.
    const level = hand && style ? gap * (k + 1) + (2 * style.random() - 1) * hand.shift * gap : gap * (k + 1);
    const threshold = field ? ((FADE_ORDER[k % 8] + 0.5) / 8) * darkest : 0;
    const keep = field ? (p: Point) => inkAt(field.share(p.x, p.y)) >= threshold : null;
    for (const path of levelPaths(grid, value, level, work.squares[k], work)) {
      if (style) {
        const inkOf = field ? (p: Point) => inkAt(field.share(p.x, p.y)) : null;
        styledAlongPath(path, {threshold, zone: Math.min(BREAK_ZONE * darkest, threshold / 2), width, gap}, inkOf, style, out);
        continue;
      }
      for (const run of keptRuns(path, keep)) {
        // A piece shorter than the gap would show as a stray dash, so it is left out.
        if (pathLength(run.points, run.closed) < Math.max(MIN_RUN_PX, gap)) {
          continue;
        }
        const points = thinPath(run.points, run.closed, THIN_TOLERANCE_PX);
        if (points.length >= 2) {
          out.push({points, closed: run.closed && points.length > 2, widthPx: width});
        }
      }
    }
  }
}

/**
 * One traced line of Along with Hand or "Toward the light". Where the line is dark enough it is drawn as Along draws
 * it, or with Steady or Loose by handPath. With Breaks up, where the ink share lies within `zone` under `threshold`,
 * it becomes dashes and then dots, each a short straight mark on the line.
 */
function styledAlongPath(
  path: {points: Point[]; closed: boolean},
  sizes: {threshold: number; zone: number; width: number; gap: number},
  inkOf: ((p: Point) => number) | null,
  style: Style,
  out: ToneLine[],
): void {
  const {threshold, zone, width, gap} = sizes;
  const {points} = path;
  const kinds = new Uint8Array(points.length);
  const depth = new Float64Array(points.length);
  for (let i = 0; i < points.length; i++) {
    if (!inkOf || threshold === 0) {
      kinds[i] = SOLID;
      continue;
    }
    const ink = inkOf(points[i]);
    if (ink >= threshold) {
      kinds[i] = SOLID;
    } else if (style.breaks && zone > 0 && ink >= threshold - zone && !style.flat?.(points[i].x, points[i].y)) {
      kinds[i] = BREAKING;
      depth[i] = (threshold - ink) / zone;
    }
  }
  for (const run of keptRuns(path, (_p, i) => kinds[i] === SOLID)) {
    // A piece shorter than the gap would show as a stray dash, so it is left out.
    if (pathLength(run.points, run.closed) < Math.max(MIN_RUN_PX, gap)) {
      continue;
    }
    if (style.hand) {
      handPath(run, width, style.hand, style.random, out);
      continue;
    }
    const thinned = thinPath(run.points, run.closed, THIN_TOLERANCE_PX);
    if (thinned.length >= 2) {
      out.push({points: thinned, closed: run.closed && thinned.length > 2, widthPx: width});
    }
  }
  if (!style.breaks || !kinds.includes(BREAKING)) {
    return;
  }
  const indexOf = new Map<Point, number>();
  points.forEach((p, i) => indexOf.set(p, i));
  for (const run of keptRuns(path, (_p, i) => kinds[i] === BREAKING)) {
    const along = lengthsAlong(run.points);
    const total = along[along.length - 1];
    const depthOf = (p: Point) => depth[indexOf.get(p) ?? 0];
    // Walked from its darker end, which is where the line it breaks off from lies.
    const forward = depthOf(run.points[0]) <= depthOf(run.points[run.points.length - 1]);
    const at = (u: number) => (forward ? u : total - u);
    const depthAt = (u: number) => depthOf(run.points[nearestIndex(along, at(u))]);
    breakUp(total, width, depthAt, (u0, u1) => out.push({a: pointAtLength(run.points, along, at(u0)), b: pointAtLength(run.points, along, at(u1)), widthPx: width}));
  }
}

/**
 * One whole run of an Along line with Steady or Loose. An open run stops short at each end at random. With Loose the
 * run, open or closed, is drawn as strokes with small gaps or overlaps (strokesOf); a closed run starts its first stroke
 * at a random place. Each stroke follows its bent line.
 */
function handPath(run: {points: Point[]; closed: boolean}, width: number, hand: HandAmounts, random: () => number, out: ToneLine[]): void {
  const push = (points: Point[], closed: boolean) => {
    const thinned = thinPath(points, closed, THIN_TOLERANCE_PX);
    if (thinned.length >= 2) {
      out.push({points: thinned, closed: closed && thinned.length > 2, widthPx: width});
    }
  };
  if (run.closed && !hand.strokes) {
    push(run.points, true);
    return;
  }
  // A closed run is walked twice round, so a stroke may run over its first point.
  const points = run.closed ? [...run.points, ...run.points, run.points[0]] : run.points;
  const along = lengthsAlong(points);
  const length = pathLength(run.points, run.closed);
  let start = 0;
  let end = length;
  if (run.closed) {
    start = random() * length;
    const [joinMin, joinMax] = STROKE_JOIN_PX;
    end = start + length - width - (joinMin + random() * (joinMax - joinMin));
  } else {
    start = Math.min(random() * hand.shortPx, length / 4);
    end = length - Math.min(random() * hand.shortPx, length / 4);
  }
  const strokes: [number, number][] = hand.strokes ? strokesOf(start, end, width, random) : [[start, end]];
  for (const [a, b] of strokes) {
    push(subPath(points, along, a, b), false);
  }
}

/** For each point of an open path, its distance along the path from the first point. */
function lengthsAlong(points: Point[]): Float64Array {
  const along = new Float64Array(points.length);
  for (let i = 1; i < points.length; i++) {
    along[i] = along[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return along;
}

/** The index of the last point at or before `u` along the path, by halving. */
function indexBefore(along: Float64Array, u: number): number {
  let lo = 0;
  let hi = along.length - 1;
  while (lo < hi) {
    const m = Math.floor((lo + hi + 1) / 2);
    if (along[m] <= u) {
      lo = m;
    } else {
      hi = m - 1;
    }
  }
  return lo;
}

/** The index of the point nearest to `u` along the path. */
function nearestIndex(along: Float64Array, u: number): number {
  const i = indexBefore(along, u);
  return i + 1 < along.length && along[i + 1] - u < u - along[i] ? i + 1 : i;
}

/** The point `u` along an open path, held to its ends. */
function pointAtLength(points: Point[], along: Float64Array, u: number): Point {
  const i = indexBefore(along, Math.max(0, u));
  if (i >= points.length - 1) {
    return points[points.length - 1];
  }
  const span = along[i + 1] - along[i];
  const t = span > 0 ? Math.min(1, Math.max(0, (u - along[i]) / span)) : 0;
  return {x: points[i].x + (points[i + 1].x - points[i].x) * t, y: points[i].y + (points[i + 1].y - points[i].y) * t};
}

/** The part of an open path from `from` to `to` along it. */
function subPath(points: Point[], along: Float64Array, from: number, to: number): Point[] {
  const part = [pointAtLength(points, along, from)];
  for (let i = indexBefore(along, from) + 1; i < points.length && along[i] < to; i++) {
    part.push(points[i]);
  }
  part.push(pointAtLength(points, along, to));
  return part;
}

/** The length of a path, with the side from the last point back to the first when it is closed. */
function pathLength(points: Point[], closed: boolean): number {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  if (closed && points.length > 2) {
    length += Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y);
  }
  return length;
}

/**
 * The stretches of a path whose points `keep` accepts; the whole path when `keep` is null. A closed path that is
 * kept all round stays closed; a stretch that runs over the path's first point is joined into one.
 */
function keptRuns(path: {points: Point[]; closed: boolean}, keep: ((p: Point, i: number) => boolean) | null): {points: Point[]; closed: boolean}[] {
  if (!keep) {
    return [path];
  }
  const {points} = path;
  const kept = points.map(keep);
  if (kept.every(Boolean)) {
    return [path];
  }
  const runs: Point[][] = [];
  let run: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    if (kept[i]) {
      run.push(points[i]);
    } else if (run.length > 0) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length > 0) {
    if (path.closed && kept[0] && runs.length > 0 && runs[0][0] === points[0]) {
      runs[0] = [...run, ...runs[0]];
    } else {
      runs.push(run);
    }
  }
  return runs.map(p => ({points: p, closed: false}));
}

/**
 * The paths where `value` (one number per cell centre) equals `level`, by marching squares: each square of four
 * neighbouring centres holds at most two pieces, which join from square to square into paths. A path that comes back to
 * its start is closed. A square whose corners lie two above and two below, crosswise, is split by its middle value.
 * Only the squares in `squares` are looked at, named by their top left centre; the others must not hold the level.
 */
function levelPaths(
  grid: {cols: number; cell: number; origin: Point},
  value: Float64Array,
  level: number,
  squares: readonly number[],
  work: TracingWork,
): {points: Point[]; closed: boolean}[] {
  const {cols, cell, origin} = grid;
  const {first, second, used} = work;
  // Each edge between two neighbouring centres has an id: 2 * (row * cols + col), + 1 for the edge going down.
  const touched: number[] = [];
  // Written out for both edges, and without a call for each corner: this runs for every square of every line.
  const join = (a: number, b: number) => {
    if (first[a] < 0) {
      first[a] = b;
      touched.push(a);
    } else {
      second[a] = b;
    }
    if (first[b] < 0) {
      first[b] = a;
      touched.push(b);
    } else {
      second[b] = a;
    }
  };
  for (let m = 0; m < squares.length; m++) {
    const i = squares[m];
    const tl = value[i];
    const tr = value[i + 1];
    const br = value[i + cols + 1];
    const bl = value[i + cols];
    const kind = (tl >= level ? 8 : 0) + (tr >= level ? 4 : 0) + (br >= level ? 2 : 0) + (bl >= level ? 1 : 0);
    if (kind === 0 || kind === 15) {
      continue; // The level does not cross this square.
    }
    const top = 2 * i;
    const bottom = 2 * (i + cols);
    const left = 2 * i + 1;
    const right = 2 * (i + 1) + 1;
    switch (kind) {
      case 1:
      case 14:
        join(left, bottom);
        break;
      case 2:
      case 13:
        join(bottom, right);
        break;
      case 3:
      case 12:
        join(left, right);
        break;
      case 4:
      case 11:
        join(top, right);
        break;
      case 6:
      case 9:
        join(top, bottom);
        break;
      case 7:
      case 8:
        join(top, left);
        break;
      case 5:
        // Top right and bottom left above.
        if ((tl + tr + bl + br) / 4 >= level) {
          join(top, left);
          join(bottom, right);
        } else {
          join(top, right);
          join(left, bottom);
        }
        break;
      case 10:
        // Top left and bottom right above.
        if ((tl + tr + bl + br) / 4 >= level) {
          join(top, right);
          join(left, bottom);
        } else {
          join(top, left);
          join(bottom, right);
        }
        break;
    }
  }
  // Where the level crosses an edge, read in a straight line between its two centres.
  const pointOf = (edge: number): Point => {
    const i = Math.floor(edge / 2);
    const goesDown = edge % 2 === 1;
    const c = i % cols;
    const r = (i - c) / cols;
    const j = goesDown ? i + cols : i + 1;
    const t = (level - value[i]) / (value[j] - value[i]);
    const x = origin.x + (c + 0.5 + (goesDown ? 0 : t)) * cell;
    const y = origin.y + (r + 0.5 + (goesDown ? t : 0)) * cell;
    return {x, y};
  };
  const paths: {points: Point[]; closed: boolean}[] = [];
  const walk = (start: number) => {
    const points: Point[] = [];
    let at = start;
    let closed = false;
    for (;;) {
      used[at] = 1;
      points.push(pointOf(at));
      const a = first[at];
      const b = second[at];
      const next = a >= 0 && !used[a] ? a : b >= 0 && !used[b] ? b : -1;
      if (next < 0) {
        closed = points.length > 2 && (a === start || b === start);
        break;
      }
      at = next;
    }
    paths.push({points, closed});
  };
  // Paths with two ends first, from one end, so they are not cut in the middle; then the closed ones.
  for (const e of touched) {
    if (!used[e] && second[e] < 0) {
      walk(e);
    }
  }
  for (const e of touched) {
    if (!used[e]) {
      walk(e);
    }
  }
  // The workspace is clean again for the next level.
  for (const e of touched) {
    first[e] = -1;
    second[e] = -1;
    used[e] = 0;
  }
  return paths;
}

/**
 * What tracing reuses from line to line: for each edge the one or two edges it joins (-1 for none) and whether a path
 * took it already; and for each line the squares it can cross, in the order of the grid.
 */
type TracingWork = {first: Int32Array; second: Int32Array; used: Uint8Array; squares: number[][]};

/**
 * Line k lies at the level `gap * (k + 1)`, moved by up to `slack` either way. One pass over the grid gives the squares
 * of every line: a line crosses few of them, and looking at them all again for each line took 6 to 14 seconds on the
 * Supernote for a rectangle of 126,000 cells (TASK-0076).
 */
function tracingWork(grid: {cols: number; rows: number}, value: Float64Array, levels: {gap: number; lines: number; slack: number}): TracingWork {
  const {cols, rows} = grid;
  const {gap, lines, slack} = levels;
  const {ceil, floor, max, min} = Math;
  const squares: number[][] = [];
  for (let k = 0; k < lines; k++) {
    squares.push([]);
  }
  // A square too many costs nothing, because levelPaths tests each; one too few would break a line. So round outward.
  const spare = 1e-6;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i = r * cols + c;
      const a = value[i];
      const b = value[i + 1];
      const d = value[i + cols];
      const e = value[i + cols + 1];
      const ab = a > b ? a : b;
      const de = d > e ? d : e;
      const highest = ab > de ? ab : de;
      if (highest < gap - slack) {
        continue; // Outside the area, or between the wall and the first line.
      }
      const abLow = a < b ? a : b;
      const deLow = d < e ? d : e;
      const lowest = abLow < deLow ? abLow : deLow;
      const from = max(0, ceil((lowest - slack) / gap - 1 - spare));
      const to = min(lines - 1, floor((highest + slack) / gap - 1 + spare));
      for (let k = from; k <= to; k++) {
        squares[k].push(i);
      }
    }
  }
  const edges = 2 * cols * rows;
  return {first: new Int32Array(edges).fill(-1), second: new Int32Array(edges).fill(-1), used: new Uint8Array(edges), squares};
}

/** The distance from p to the straight piece from a to b. */
function distanceToPiece(p: Point, a: Point, b: Point): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lengthSq = vx * vx + vy * vy;
  const t = lengthSq > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / lengthSq)) : 0;
  return Math.hypot(p.x - a.x - t * vx, p.y - a.y - t * vy);
}

/**
 * A path with fewer points: every point left out lies within `tolerance` pixels of the straight piece that replaces
 * it (Douglas and Peucker). A straight run keeps its two ends. A closed path is split at the two points furthest apart,
 * which are kept, and each half is thinned on its own; it comes back closed, its first point not repeated.
 */
export function thinPath(points: Point[], closed: boolean, tolerance: number = THIN_TOLERANCE_PX): Point[] {
  const n = points.length;
  if (n <= 2) {
    return points.slice();
  }
  if (!closed) {
    return thinOpen(points, tolerance);
  }
  const furthestFrom = (from: Point) => {
    let best = 0;
    let at = 0;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(points[i].x - from.x, points[i].y - from.y);
      if (d > best) {
        best = d;
        at = i;
      }
    }
    return at;
  };
  const a = furthestFrom(points[0]);
  const b = furthestFrom(points[a]);
  if (a === b) {
    return [points[0]];
  }
  const ring = (from: number, to: number) => {
    const part: Point[] = [];
    for (let i = from; ; i = (i + 1) % n) {
      part.push(points[i]);
      if (i === to) {
        return part;
      }
    }
  };
  const one = thinOpen(ring(a, b), tolerance);
  const other = thinOpen(ring(b, a), tolerance);
  return [...one, ...other.slice(1, -1)];
}

/** Douglas and Peucker on an open path: the two ends are kept. */
function thinOpen(points: Point[], tolerance: number): Point[] {
  const n = points.length;
  const keepPoint = new Uint8Array(n);
  keepPoint[0] = 1;
  keepPoint[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length > 0) {
    const [from, to] = stack.pop() as [number, number];
    let worst = -1;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const d = distanceToPiece(points[i], points[from], points[to]);
      if (d > worst) {
        worst = d;
        at = i;
      }
    }
    if (at >= 0 && worst > tolerance) {
      keepPoint[at] = 1;
      stack.push([from, at], [at, to]);
    }
  }
  return points.filter((_, i) => keepPoint[i] === 1);
}

// ---- Edge tone --------------------------------------------------------------------------------------------------------
// Tone in a band beside the lassoed lines, fading to paper away from the line. Where it lies depends on the light and
// the kind of shadow. The rule is in TASK-0019, "The behaviour", and TASK-0023; the design in FEAT-0003 and FEAT-0004.

/** Where the light comes from: one of the eight directions of the pad, or Front (straight at the page). */
export type Light = FadeDirection | 'front';
/**
 * Edge tone's kind of shadow. 'form': tone on the light's side of each line, and only inside a closed outline (the
 * shaded side of a form). 'cast': tone behind each line, away from the light (the shadow a line throws).
 */
export type Shadow = 'form' | 'cast';
/** Edge tone's Width: how far the tone reaches from the line. */
export type EdgeWidth = 'narrow' | 'medium' | 'wide';
/** Each Width in page pixels: how far the tone reaches where a line faces the light squarely. */
export const EDGE_WIDTH_PX: Record<EdgeWidth, number> = {narrow: 30, medium: 60, wide: 120};
/** A straight mark of edge tone shorter than this many pixels is not drawn: it would show as a speck. Dots stay. */
export const EDGE_MIN_MARK_PX = 4;
/**
 * The end of a line is free when no other lassoed line, and no other part of the same line, comes within this many
 * pixels of it, plus the gap Close gaps closes (2 × CLOSE_GAP_CELLS cells). A spot whose nearest point on the lines is
 * a free end gets no tone, so the band ends square at the end of an open line instead of in a blob.
 */
export const FREE_END_PX = 6;
/** The Form band is W × f^EDGE_SLANT wide, f being the cosine of the angle between the light and the way from the line. */
const EDGE_SLANT = 0.8;
/** At a free end, another part of the same line counts only from this many times the free-end distance along the line. */
const FREE_END_ALONG = 3;
/** Cast: the pieces of the lines are kept in strips this many pixels wide across the light, so a ray looks at few. */
const CAST_STRIP_PX = 4;

/**
 * `light`: where the light comes from. `shadow`: Form or Cast (Shadow). `underInk` as in findInside: false for white
 * tone, which then stops at the edge of the ink. `boundary` and `core` shape the shadow (profileShare, with r = 1);
 * left out they are Soft and no Core, the band as it always was. Core applies to Form only.
 */
export type EdgeOptions = {light: Light; shadow: Shadow; width: EdgeWidth; closeGaps: CloseGaps; underInk?: boolean; boundary?: Boundary; core?: boolean};

/**
 * The band of edge tone: the cells that get any tone, as a Region, so the cost line and Replace use it as they use Tone
 * fill's region. `areas` counts the areas the lines enclose (0 for open lines). Plus what the marks need:
 * - `light`, `shadow`, `widthPx` (W) and `lines`, the strokes the band was found for (those with two usable points);
 * - `toLine`: per cell, row by row as `cells`, the distance in pixels from the cell's centre to the nearest line;
 * - `share(x, y)`: the share at a page point, from 1 at the line to 0 at the band's edge, and 0 outside the band;
 * - `distance(x, y)`: the distance from a page point to the centre of the nearest line (Infinity off the band's grid);
 * - `boundary` and `core`: the shadow's profile the share was found with (`core` is always false for Cast).
 */
export type EdgeBand = Region & {
  light: Light;
  shadow: Shadow;
  boundary: Boundary;
  core: boolean;
  widthPx: number;
  lines: OutlineStroke[];
  toLine: Float64Array;
  share: (x: number, y: number) => number;
  distance: (x: number, y: number) => number;
};

/** 'nothing': no usable lines were given. Open lines are never an error. */
export type EdgeResult = {ok: true; band: EdgeBand} | {ok: false; reason: 'nothing'};

/**
 * Finds the band of edge tone beside the lines, and the share at every spot. The Form shadow:
 * - For a spot p, q is the nearest point on the centre of the nearest line, d = |p − q|, and f the cosine of the angle
 *   between the light and the way from q to p (1 with Front). The share is 1 − d / (W × f^0.8), and 0 where f ≤ 0.
 * - With a Boundary or Core (TASK-0022), s = d / (W × f^0.8) and the share is profileShare(s) with r = 1. Soft with Core
 *   is squeezed into the band (s × CORE_SOFT_END), so the tone ends at the Width as it does without Core.
 * - The band's cells, and the edge Solid reaches, are those of Soft without Core, whatever the profile.
 * - A spot whose q is a free end of a line (FREE_END_PX) gets no tone.
 * - The lines' enclosed areas are found as findInside finds them, with Close gaps and inner shapes counted as inside.
 *   A spot outside every enclosed area gets no tone when its line borders an enclosed area at q: within half the
 *   line's width, the Close gaps widening and one cell.
 * - The band is the cells whose centre has a share above 0, plus, unless `underInk` is false, the cells under the ink
 *   next to one of those; such a cell takes the largest share of its neighbours.
 *
 * The Cast shadow (TASK-0023):
 * - For a spot p, c is the distance from p, going straight toward the light, to the first point where that ray crosses
 *   the centre of a line (a piece the ray runs along is not crossed). s = c / W and the share is profileShare(s) with
 *   r = 1 and no Core: Soft 1 − c / W, Hard 1 for c < W. No crossing within W, no tone. There is no free-end rule: the
 *   shadow of a line's end is cut straight along the light.
 * - A spot inside an enclosed area gets no tone when the line its ray crosses first is a wall there: a cell outside every
 *   enclosed area, and not under the ink, lies within half the line's width, the Close gaps widening and one cell of the
 *   crossing. So an outline throws no shadow into its own inside, while a fold or an inner shape inside it does.
 * - The light at Front throws no cast shadow: the band has no cells.
 * - A cell whose centre lies under the ink gets cast tone only as a neighbour of the band, one cell deep, as below.
 * - The crossing is found exactly on the pieces: the pieces are kept in strips across the light, so a ray looks only
 *   at the pieces of its own strip.
 * - Either shadow: the band is the cells whose centre has a share above 0, plus, unless `underInk` is false, the cells
 *   under the ink next to one of those; such a cell takes the largest share of its neighbours. `distance` is the
 *   distance to the nearest line for both.
 *
 * The nearest line is found exactly: each cell keeps the straight piece of a line nearest its centre, found by spreading
 * the pieces from the cells they cross over the grid (two passes each way, as a distance transform does, but measuring
 * the exact distance to the piece each time). A point between cell centres is measured to the pieces of its cell and the
 * eight cells round it. So the share does not jump from spot to spot near the line, as a direction read off the grid would.
 */
export function findEdgeBand(strokes: OutlineStroke[], page: Size, opts: EdgeOptions): EdgeResult {
  const ground = findEdgeGround(strokes, page, opts);
  return ground ? {ok: true, band: edgeBandFrom(ground, opts)} : {ok: false, reason: 'nothing'};
}

/**
 * What findEdgeGround finds once for the light, Shadow, Width, Close gaps and `underInk`: everything of the band but
 * its Boundary and Core. `bandFor` gives the band for one Boundary and Core (edgeBandFrom).
 */
export type EdgeGround = {
  readonly bandFor: (boundary: Boundary, core: boolean) => EdgeBand;
  /**
   * The ground for the other rule at the ink, from the same search: `underInk` true or false. The bands differ only in
   * the cells at the ink, so nothing is searched again (TASK-0057).
   */
  readonly forInk: (underInk: boolean) => EdgeGround;
};
/** What findEdgeGround reads: the options of findEdgeBand without Boundary and Core. */
export type EdgeGroundOptions = Omit<EdgeOptions, 'boundary' | 'core'>;

/**
 * The band for one Boundary and Core, from what findEdgeGround found. The same as findEdgeBand with these options,
 * mark for mark, but it does not find the lines again: the cells of the band are those of Soft without Core whatever
 * the profile, so only the shares and the cells under the ink next to the band are worked out again (TASK-0028).
 */
export function edgeBandFrom(ground: EdgeGround, profile: {boundary?: Boundary; core?: boolean}): EdgeBand {
  return ground.bandFor(profile.boundary === 'hard' ? 'hard' : 'soft', profile.core === true);
}

/**
 * The straight pieces of the lines: piece s runs from (sx[s], sy[s]) by (svx[s], svy[s]); it starts `from[s]` pixels
 * along its line. Pieces of no length are left out. `lineFirst` and `lineLast` are each line's first and last piece.
 */
function edgePieces(used: OutlineStroke[]) {
  const {hypot} = Math;
  const px: number[] = [];
  const py: number[] = [];
  const pvx: number[] = [];
  const pvy: number[] = [];
  const from: number[] = [];
  const lineOf: number[] = [];
  const lineFirst: number[] = [];
  const lineLast: number[] = [];
  const lineLength: number[] = [];
  used.forEach((s, k) => {
    lineFirst.push(px.length);
    let along = 0;
    for (let i = 1; i < s.points.length; i++) {
      const a = s.points[i - 1];
      const b = s.points[i];
      if (a.x === b.x && a.y === b.y) {
        continue;
      }
      px.push(a.x);
      py.push(a.y);
      pvx.push(b.x - a.x);
      pvy.push(b.y - a.y);
      from.push(along);
      lineOf.push(k);
      along += hypot(b.x - a.x, b.y - a.y);
    }
    lineLast.push(px.length - 1);
    lineLength.push(along);
  });
  const sx = Float64Array.from(px);
  const sy = Float64Array.from(py);
  const svx = Float64Array.from(pvx);
  const svy = Float64Array.from(pvy);
  const sl2 = new Float64Array(sx.length);
  for (let s = 0; s < sx.length; s++) {
    sl2[s] = svx[s] * svx[s] + svy[s] * svy[s];
  }
  return {sx, sy, svx, svy, sl2, from, lineOf, lineFirst, lineLast, lineLength};
}

/** What the options say before any search: the Width in pixels, the light's axis (null for Front), the Shadow and the Close gaps cells. */
function edgeSetup(opts: EdgeGroundOptions) {
  const W = EDGE_WIDTH_PX[opts.width] ?? EDGE_WIDTH_PX.medium;
  const axis = opts.light === 'front' ? null : (FADE_AXIS[opts.light] ?? null);
  const light: Light = axis ? opts.light : 'front';
  const shadow: Shadow = opts.shadow === 'cast' ? 'cast' : 'form';
  return {W, axis, light, shadow, cast: shadow === 'cast', gap: CLOSE_GAP_CELLS[opts.closeGaps] ?? 0, ownInk: opts.underInk !== false};
}

/**
 * The slow part of findEdgeBand, for the light, Shadow, Width, Close gaps and `underInk`: the nearest piece of line
 * to every cell, the free ends, the enclosed areas, the ink, and which cells are in the band. Null when no usable lines
 * were given. The rules are those of findEdgeBand.
 */
export function findEdgeGround(strokes: OutlineStroke[], page: Size, opts: EdgeGroundOptions): EdgeGround | null {
  const {ceil, floor, max, min, sqrt} = Math;
  const used = usableStrokes(strokes);
  const {sx, sy, svx, svy, sl2, from, lineOf, lineFirst, lineLast, lineLength} = edgePieces(used);
  if (sx.length === 0) {
    return null;
  }
  /** The squared distance from (x, y) to piece s. */
  const dist2 = (s: number, x: number, y: number): number => {
    const ox = x - sx[s];
    const oy = y - sy[s];
    let t = (ox * svx[s] + oy * svy[s]) / sl2[s];
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = ox - t * svx[s];
    const dy = oy - t * svy[s];
    return dx * dx + dy * dy;
  };

  const {W, axis, light, shadow, cast, gap, ownInk} = edgeSetup(opts);

  // The grid covers every point plus the widest band, on whole cells of the page.
  const cell = TONE_CELL;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let widest = 0;
  for (const s of used) {
    widest = max(widest, s.widthPx);
    for (const p of s.points) {
      minX = min(minX, p.x);
      minY = min(minY, p.y);
      maxX = max(maxX, p.x);
      maxY = max(maxY, p.y);
    }
  }
  const margin = ceil((W + widest / 2) / cell) + 2;
  const firstCol = floor(minX / cell) - margin;
  const firstRow = floor(minY / cell) - margin;
  const cols = floor(maxX / cell) + margin - firstCol + 1;
  const rows = floor(maxY / cell) + margin - firstRow + 1;
  const origin = {x: firstCol * cell, y: firstRow * cell};
  const total = cols * rows;
  const centreX = (c: number) => origin.x + (c + 0.5) * cell;
  const centreY = (r: number) => origin.y + (r + 0.5) * cell;

  // The nearest piece to each cell centre. First the cells each piece crosses and the cells round them.
  const best = new Float64Array(total).fill(Infinity);
  const near = new Int32Array(total).fill(-1);
  for (let s = 0; s < sx.length; s++) {
    const steps = max(1, ceil(sqrt(sl2[s]) / (cell / 2)));
    let last = -1;
    for (let k = 0; k <= steps; k++) {
      const c = floor((sx[s] + (svx[s] * k) / steps - origin.x) / cell);
      const r = floor((sy[s] + (svy[s] * k) / steps - origin.y) / cell);
      const here = r * cols + c;
      if (here === last) {
        continue;
      }
      last = here;
      for (let rr = max(0, r - 1); rr <= min(rows - 1, r + 1); rr++) {
        for (let cc = max(0, c - 1); cc <= min(cols - 1, c + 1); cc++) {
          const i = rr * cols + cc;
          const d2 = dist2(s, centreX(cc), centreY(rr));
          if (d2 < best[i]) {
            best[i] = d2;
            near[i] = s;
          }
        }
      }
    }
  }
  // Then spread over the grid: each cell tries the pieces of the neighbours already passed.
  const relax = (i: number, j: number, x: number, y: number) => {
    const s = near[j];
    if (s >= 0 && s !== near[i]) {
      const d2 = dist2(s, x, y);
      if (d2 < best[i]) {
        best[i] = d2;
        near[i] = s;
      }
    }
  };
  for (let round = 0; round < 2; round++) {
    for (let r = 0; r < rows; r++) {
      const y = centreY(r);
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = centreX(c);
        if (c > 0) {
          relax(i, i - 1, x, y);
        }
        if (r > 0) {
          if (c > 0) {
            relax(i, i - cols - 1, x, y);
          }
          relax(i, i - cols, x, y);
          if (c < cols - 1) {
            relax(i, i - cols + 1, x, y);
          }
        }
      }
      for (let c = cols - 2; c >= 0; c--) {
        relax(r * cols + c, r * cols + c + 1, centreX(c), y);
      }
    }
    for (let r = rows - 1; r >= 0; r--) {
      const y = centreY(r);
      for (let c = cols - 1; c >= 0; c--) {
        const i = r * cols + c;
        const x = centreX(c);
        if (c < cols - 1) {
          relax(i, i + 1, x, y);
        }
        if (r < rows - 1) {
          if (c < cols - 1) {
            relax(i, i + cols + 1, x, y);
          }
          relax(i, i + cols, x, y);
          if (c > 0) {
            relax(i, i + cols - 1, x, y);
          }
        }
      }
      for (let c = 1; c < cols; c++) {
        relax(r * cols + c, r * cols + c - 1, centreX(c), y);
      }
    }
  }
  const toLine = new Float64Array(total);
  for (let i = 0; i < total; i++) {
    toLine[i] = sqrt(best[i]);
  }

  // Free ends. Another part of the same line counts only from FREE_END_ALONG times the distance along the line.
  const reach = FREE_END_PX + 2 * gap * cell;
  const boxes = used.map((_s, k) => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let s = lineFirst[k]; s <= lineLast[k]; s++) {
      x0 = min(x0, sx[s], sx[s] + svx[s]);
      y0 = min(y0, sy[s], sy[s] + svy[s]);
      x1 = max(x1, sx[s], sx[s] + svx[s]);
      y1 = max(y1, sy[s], sy[s] + svy[s]);
    }
    return {x0: x0 - reach, y0: y0 - reach, x1: x1 + reach, y1: y1 + reach};
  });
  const isFree = (k: number, ex: number, ey: number, atStart: boolean): boolean => {
    const skip = FREE_END_ALONG * reach;
    for (let m = 0; m < used.length; m++) {
      const box = boxes[m];
      if (ex < box.x0 || ex > box.x1 || ey < box.y0 || ey > box.y1) {
        continue;
      }
      for (let s = lineFirst[m]; s <= lineLast[m]; s++) {
        if (m === k && (atStart ? from[s] < skip : from[s] + sqrt(sl2[s]) > lineLength[k] - skip)) {
          continue;
        }
        if (dist2(s, ex, ey) <= reach * reach) {
          return false;
        }
      }
    }
    return true;
  };
  const startFree = new Uint8Array(used.length);
  const endFree = new Uint8Array(used.length);
  for (let k = 0; k < used.length; k++) {
    if (lineLast[k] >= lineFirst[k]) {
      const a = lineFirst[k];
      const b = lineLast[k];
      startFree[k] = isFree(k, sx[a], sy[a], true) ? 1 : 0;
      endFree[k] = isFree(k, sx[b] + svx[b], sy[b] + svy[b], false) ? 1 : 0;
    }
  }

  // The enclosed areas, without the ink round them, so a spot on the outer half of an outline is outside.
  const inside = findInside(used, page, {closeGaps: opts.closeGaps, inner: 'fill', underInk: false});
  const enclosed = new Uint8Array(total);
  let areas = 0;
  if (inside.ok) {
    const region = inside.region;
    areas = region.areas;
    const left = Math.round((region.origin.x - origin.x) / cell);
    const top = Math.round((region.origin.y - origin.y) / cell);
    for (let r = 0; r < region.rows; r++) {
      for (let c = 0; c < region.cols; c++) {
        const cc = c + left;
        const rr = r + top;
        if (region.cells[r * region.cols + c] === 1 && cc >= 0 && rr >= 0 && cc < cols && rr < rows) {
          enclosed[rr * cols + cc] = 1;
        }
      }
    }
  }
  const ink = new Uint8Array(total);
  for (const s of used) {
    drawStroke(ink, cols, rows, cell, origin, s);
  }
  // Per line, the cells near enough to an enclosed area for a point of the line there to border it (Form).
  const nearArea = new Map<number, Uint8Array>();
  const borders: (Uint8Array | null)[] = used.map(s => {
    if (areas === 0 || cast) {
      return null;
    }
    const n = ceil((s.widthPx / 2 + gap * cell + cell) / cell);
    let grown = nearArea.get(n);
    if (!grown) {
      grown = growSquare(enclosed, cols, rows, n);
      nearArea.set(n, grown);
    }
    return grown;
  });

  // Cast: per line, the cells near enough to the open paper (outside every enclosed area, not under the ink) for a
  // point of the line there to be a wall of an enclosed area.
  const nearOpen = new Map<number, Uint8Array>();
  const walls: (Uint8Array | null)[] = used.map(s => {
    if (areas === 0 || !cast) {
      return null;
    }
    const n = ceil((s.widthPx / 2 + gap * cell + cell) / cell);
    let grown = nearOpen.get(n);
    if (!grown) {
      const open = new Uint8Array(total);
      for (let i = 0; i < total; i++) {
        open[i] = enclosed[i] === 0 && ink[i] === 0 ? 1 : 0;
      }
      grown = growSquare(open, cols, rows, n);
      nearOpen.set(n, grown);
    }
    return grown;
  });
  const data: EdgeGroundData = {used, W, axis, light, shadow, cast, cols, rows, cell, origin, page, minX, minY, areas, sx, sy, svx, svy, sl2, lineOf, lineFirst, lineLast, near, toLine, startFree, endFree, enclosed, ink, borders, walls};
  const probes = edgeProbes(data);

  // s at each cell centre, and the cells of Soft without Core: the band's cells, whatever the Boundary and Core.
  const centreS = new Float64Array(total);
  // The cells of Soft without Core when the band reaches under the ink, and when it stays off it (the same, less the ink).
  const plainUnder = new Uint8Array(total);
  const plainOff = new Uint8Array(total);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (near[i] < 0) {
        continue;
      }
      const s = probes.centreSAt(i, centreX(c), centreY(r));
      centreS[i] = s;
      if (plainEdgeShare(s) > 0 && probes.onPage(c, r)) {
        plainUnder[i] = 1;
        if (ink[i] === 0) {
          plainOff[i] = 1;
        }
      }
    }
  }

  /** The cells of the band for one Boundary and Core: the plain cells, and the cells under the ink next to them. */
  const cellsOf = (underInk: boolean, boundary: Boundary, core: boolean): EdgeBandCells => {
    const plainCells = underInk ? plainUnder : plainOff;
    const profiled = edgeProfiled(cast, boundary, core);
    const cells = plainCells.slice();
    // One cell under the ink: an ink cell next to the band takes the largest share of its neighbours in the band.
    const underAt: number[] = [];
    const underShare: number[] = [];
    if (underInk) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (ink[i] === 0 || cells[i] === 1 || !probes.onPage(c, r)) {
            continue;
          }
          let most = 0;
          let next = false;
          for (let rr = max(0, r - 1); rr <= min(rows - 1, r + 1); rr++) {
            for (let cc = max(0, c - 1); cc <= min(cols - 1, c + 1); cc++) {
              const j = rr * cols + cc;
              if (cells[j] === 1) {
                most = max(most, near[j] >= 0 ? profiled(centreS[j]) : 0);
                next = true;
              }
            }
          }
          if (next) {
            underAt.push(i);
            underShare.push(most);
          }
        }
      }
      for (const i of underAt) {
        cells[i] = 1;
      }
    }
    let count = 0;
    let minC = cols;
    let maxC = -1;
    let minR = rows;
    let maxR = -1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cells[r * cols + c] === 1) {
          count++;
          minC = min(minC, c);
          maxC = max(maxC, c);
          minR = min(minR, r);
          maxR = max(maxR, r);
        }
      }
    }
    const bounds = count > 0 ? {left: origin.x + minC * cell, top: origin.y + minR * cell, right: origin.x + (maxC + 1) * cell, bottom: origin.y + (maxR + 1) * cell} : null;
    return {cells, count, bounds, underAt, underShare};
  };
  return edgeGroundFrom(data, () => probes, ownInk, cellsOf, centreS);
}

/** What a test reads of a ground beyond its bands: the grids, s at each cell centre (null when the ground came from the module) and the cells of any band. */
export type EdgeGroundDetails = {data: EdgeGroundData; centreS: Float64Array | null; cellsOf: (underInk: boolean, boundary: Boundary, core: boolean) => EdgeBandCells};
const edgeDetails = new WeakMap<EdgeGround, EdgeGroundDetails>();

/** The nearest piece at each cell and s at each centre of a ground findEdgeGround or edgeGroundFromNative gave; for tests and the shared fixture. */
export function edgeGroundDetails(ground: EdgeGround): EdgeGroundDetails | undefined {
  return edgeDetails.get(ground);
}

/** What the marks and the band's shares need of the lines, whichever way the nearest pieces were found (JavaScript or the Kotlin module). */
export type EdgeGroundData = {
  used: OutlineStroke[];
  W: number;
  axis: Point | null;
  light: Light;
  shadow: Shadow;
  cast: boolean;
  cols: number;
  rows: number;
  cell: number;
  origin: Point;
  page: Size;
  /** The first point of the lines, where the bounds of an empty band lie. */
  minX: number;
  minY: number;
  areas: number;
  /** The straight pieces of the lines: piece s runs from (sx[s], sy[s]) by (svx[s], svy[s]). */
  sx: Float64Array;
  sy: Float64Array;
  svx: Float64Array;
  svy: Float64Array;
  sl2: Float64Array;
  lineOf: number[];
  lineFirst: number[];
  lineLast: number[];
  /** The nearest piece to each cell's centre (-1 for none). */
  near: Int32Array;
  /** The distance from each cell's centre to the nearest line; null when it is worked out only when asked (edgeToLine). */
  toLine: Float64Array | null;
  startFree: Uint8Array;
  endFree: Uint8Array;
  enclosed: Uint8Array;
  ink: Uint8Array;
  borders: (Uint8Array | null)[];
  walls: (Uint8Array | null)[];
};

/**
 * What a band holds that depends on its Boundary and Core and on `underInk`: its cells, how many, their bounds (null
 * when there are none), and the cells under the ink next to the band with the share each takes.
 */
export type EdgeBandCells = {cells: Uint8Array; count: number; bounds: Rect | null; underAt: ArrayLike<number>; underShare: ArrayLike<number>};

/** The share of Soft without Core at s: 1 − s, and 0 from s = 1 on. It decides which cells are in the band. */
function plainEdgeShare(s: number): number {
  const share = 1 - s;
  return share > 0 ? share : 0;
}

/** The share at s for a Boundary and Core, the same for every cell: Cast has no Core, and Soft Cast is the plain share. */
export function edgeProfiled(cast: boolean, boundary: Boundary, core: boolean): (s: number) => number {
  const profile: ShadowProfile = {reach: 1, boundary, core};
  const squeeze = core && boundary === 'soft' ? CORE_SOFT_END : 1;
  const castProfile: ShadowProfile = {reach: 1, boundary, core: false};
  return cast
    ? boundary === 'hard'
      ? (s: number) => profileShare(s, castProfile)
      : plainEdgeShare
    : isPlainProfile(profile)
      ? plainEdgeShare
      : (s: number) => profileShare(s * squeeze, profile);
}

/** The squared distance from (x, y) to piece s of the lines. */
function pieceDist2(d: EdgeGroundData, s: number, x: number, y: number): number {
  const ox = x - d.sx[s];
  const oy = y - d.sy[s];
  let t = (ox * d.svx[s] + oy * d.svy[s]) / d.sl2[s];
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = ox - t * d.svx[s];
  const dy = oy - t * d.svy[s];
  return dx * dx + dy * dy;
}

/** The distance from each cell's centre to the nearest line, from the nearest piece of each cell (what findEdgeGround finds as it spreads). */
function edgeToLine(d: EdgeGroundData): Float64Array {
  const out = new Float64Array(d.near.length).fill(Infinity);
  for (let r = 0; r < d.rows; r++) {
    const y = d.origin.y + (r + 0.5) * d.cell;
    for (let c = 0; c < d.cols; c++) {
      const i = r * d.cols + c;
      if (d.near[i] >= 0) {
        out[i] = Math.sqrt(pieceDist2(d, d.near[i], d.origin.x + (c + 0.5) * d.cell, y));
      }
    }
  }
  return out;
}

/**
 * The closures that read a cell's nearest piece and the eight cells round it: the share at a point between cell centres,
 * the distance to the line, and what Solid and Strokes ask (TASK-0053 split them out of findEdgeGround, so the answer of
 * the Kotlin module is read by the same code).
 */
function edgeProbes(ground: EdgeGroundData) {
  const {floor, max, min, pow, sqrt} = Math;
  const {W, axis, cast, cols, rows, cell, origin, page, near, sx, sy, svx, svy, sl2, lineOf, lineFirst, lineLast, startFree, endFree, enclosed, ink, borders, walls} = ground;
  // Cast: every ray runs along the light, so a ray is known by where it lies across the light, u = p · (−a.y, a.x).
  // Each piece that is not along the light is kept in the strips of u it spans, CAST_STRIP_PX wide.
  const castNx = axis ? -axis.y : 0;
  const castNy = axis ? axis.x : 0;
  const pieceU = new Float64Array(sx.length);
  const pieceDu = new Float64Array(sx.length);
  const pieceT = new Float64Array(sx.length);
  const pieceDt = new Float64Array(sx.length);
  let stripFirst = 0;
  const strips: number[][] = [];
  if (cast && axis) {
    let uMin = Infinity;
    for (let s = 0; s < sx.length; s++) {
      pieceU[s] = sx[s] * castNx + sy[s] * castNy;
      pieceDu[s] = svx[s] * castNx + svy[s] * castNy;
      pieceT[s] = sx[s] * axis.x + sy[s] * axis.y;
      pieceDt[s] = svx[s] * axis.x + svy[s] * axis.y;
      uMin = min(uMin, pieceU[s], pieceU[s] + pieceDu[s]);
    }
    stripFirst = floor(uMin / CAST_STRIP_PX);
    for (let s = 0; s < sx.length; s++) {
      // A piece along the light (or nearly: under a millionth of a pixel across it) is not crossed by any ray.
      if (!(Math.abs(pieceDu[s]) > 1e-6)) {
        continue;
      }
      const a = floor(min(pieceU[s], pieceU[s] + pieceDu[s]) / CAST_STRIP_PX) - stripFirst;
      const b = floor(max(pieceU[s], pieceU[s] + pieceDu[s]) / CAST_STRIP_PX) - stripFirst;
      for (let k = a; k <= b; k++) {
        while (strips.length <= k) {
          strips.push([]);
        }
        strips[k].push(s);
      }
    }
  }
  /**
   * Cast: the first piece the ray from (x, y) toward the light crosses within W, and how far along the ray, in
   * castPiece and castC; castPiece is -1 when it crosses none.
   */
  let castPiece = -1;
  let castC = 0;
  const castHit = (x: number, y: number): void => {
    castPiece = -1;
    if (!axis) {
      return;
    }
    const u = x * castNx + y * castNy;
    const strip = strips[floor(u / CAST_STRIP_PX) - stripFirst];
    if (!strip) {
      return;
    }
    const t = x * axis.x + y * axis.y;
    let first = W;
    let crossed = -1;
    for (const s of strip) {
      const along = (u - pieceU[s]) / pieceDu[s];
      if (along < 0 || along > 1) {
        continue;
      }
      let c = pieceT[s] + along * pieceDt[s] - t;
      if (c < 0) {
        if (c < -1e-9) {
          continue;
        }
        c = 0;
      }
      if (c < first) {
        first = c;
        crossed = s;
      }
    }
    castPiece = crossed;
    castC = first;
  };
  /** Cast: s = c / W for the spot (x, y), or Infinity where it gets no cast tone. */
  const castS = (x: number, y: number): number => {
    castHit(x, y);
    const crossed = castPiece;
    const first = castC;
    if (crossed < 0 || !axis) {
      return Infinity;
    }
    const wall = walls[lineOf[crossed]];
    if (wall) {
      const at = cellAt(x, y);
      const q = cellAt(x + first * axis.x, y + first * axis.y);
      if (at >= 0 && enclosed[at] === 1 && q >= 0 && wall[q] === 1) {
        return Infinity;
      }
    }
    return first / W;
  };

  // The share for the nearest point found last (hit*): the rule of findEdgeBand.
  let hitSeg = -1;
  let hitT = 0;
  let hitQx = 0;
  let hitQy = 0;
  let hitD2 = Infinity;
  const take = (s: number, x: number, y: number) => {
    const ox = x - sx[s];
    const oy = y - sy[s];
    let t = (ox * svx[s] + oy * svy[s]) / sl2[s];
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = sx[s] + t * svx[s];
    const qy = sy[s] + t * svy[s];
    const d2 = (x - qx) * (x - qx) + (y - qy) * (y - qy);
    if (d2 < hitD2) {
      hitSeg = s;
      hitT = t;
      hitQx = qx;
      hitQy = qy;
      hitD2 = d2;
    }
  };
  const cellAt = (x: number, y: number): number => {
    const c = floor((x - origin.x) / cell);
    const r = floor((y - origin.y) / cell);
    return c >= 0 && r >= 0 && c < cols && r < rows ? r * cols + c : -1;
  };
  /** s for the nearest point found last: d / (W × f^0.8), or Infinity where the spot gets no tone. */
  const ruleS = (x: number, y: number): number => {
    const s = hitSeg;
    const k = lineOf[s];
    if ((hitT <= 0 && s === lineFirst[k] && startFree[k] === 1) || (hitT >= 1 && s === lineLast[k] && endFree[k] === 1)) {
      return Infinity;
    }
    const grown = borders[k];
    if (grown) {
      const at = cellAt(x, y);
      const q = cellAt(hitQx, hitQy);
      if ((at < 0 || enclosed[at] === 0) && q >= 0 && grown[q] === 1) {
        return Infinity;
      }
    }
    const d = sqrt(hitD2);
    let f = 1;
    if (axis && d > 1e-9) {
      f = ((x - hitQx) * axis.x + (y - hitQy) * axis.y) / d;
      if (f <= 0) {
        return Infinity;
      }
    }
    return d / (W * pow(f, EDGE_SLANT));
  };
  const plainShare = plainEdgeShare;
  /** Finds the nearest point to (x, y) among the pieces kept by its cell and the eight round it; false off the grid. */
  const nearestAt = (x: number, y: number): boolean => {
    hitSeg = -1;
    hitD2 = Infinity;
    const c = floor((x - origin.x) / cell);
    const r = floor((y - origin.y) / cell);
    if (c < 0 || r < 0 || c >= cols || r >= rows) {
      return false;
    }
    for (let rr = max(0, r - 1); rr <= min(rows - 1, r + 1); rr++) {
      for (let cc = max(0, c - 1); cc <= min(cols - 1, c + 1); cc++) {
        const s = near[rr * cols + cc];
        if (s >= 0 && s !== hitSeg) {
          take(s, x, y);
        }
      }
    }
    return hitSeg >= 0;
  };

  const onPage = (c: number, r: number) => {
    const x = origin.x + c * cell;
    const y = origin.y + r * cell;
    return x >= 0 && x < page.width && y >= 0 && y < page.height;
  };
  const distance = (x: number, y: number): number => (nearestAt(x, y) ? sqrt(hitD2) : Infinity);
  // What Solid and Strokes need beyond the cells: the same for every Boundary and Core.
  const solidAndStrokes: EdgeInside = {
    // Solid fills the band of Soft without Core, whatever the profile.
    rawShare: (x, y) => (cast ? plainShare(castS(x, y)) : nearestAt(x, y) ? plainShare(ruleS(x, y)) : 0),
    open: (x, y) => {
      const at = cellAt(x, y);
      return at >= 0 && ink[at] === 0 && onPage(at % cols, floor(at / cols));
    },
    castBy: cast
      ? (x, y) => {
          castHit(x, y);
          if (castPiece < 0 || !axis) {
            return null;
          }
          return {line: lineOf[castPiece], at: {x: x + castC * axis.x, y: y + castC * axis.y}};
        }
      : undefined,
  };

  /** s at the centre of cell i (Form and Cast), the way findEdgeGround finds it for every cell. */
  const centreSAt = (i: number, x: number, y: number): number => {
    if (cast) {
      return ink[i] === 0 ? castS(x, y) : Infinity;
    }
    hitD2 = Infinity;
    take(near[i], x, y);
    return ruleS(x, y);
  };
  return {ruleS, castS, nearestAt, cellAt, onPage, distance, solidAndStrokes, centreSAt};
}

/**
 * The ground and its bands from the nearest pieces and the grids round them. `cellsOf` gives the cells of one band
 * (JavaScript works them out; the Kotlin module's answer is read), and `toLine` is given when it is already known.
 */
function edgeGroundFrom(
  d: EdgeGroundData,
  probesOf: () => ReturnType<typeof edgeProbes>,
  ownInk: boolean,
  cellsOf: (underInk: boolean, boundary: Boundary, core: boolean) => EdgeBandCells,
  centreS: Float64Array | null,
): EdgeGround {
  const {cast, cols, rows, cell, origin, W, areas, light, shadow, used} = d;
  const total = cols * rows;
  // What Solid and Strokes need beyond the cells. The probes are asked for only when a share or a distance is: with the
  // module's answer they unpack the grids they read, and with the module's lines nothing asks (TASK-0090).
  const solidAndStrokes: EdgeInside = {
    rawShare: (x, y) => probesOf().solidAndStrokes.rawShare(x, y),
    open: (x, y) => probesOf().solidAndStrokes.open(x, y),
    castBy: cast ? (x, y) => probesOf().solidAndStrokes.castBy!(x, y) : undefined,
  };
  const distance = (x: number, y: number): number => probesOf().distance(x, y);
  // `toLine` of the ground is not read here: reading it would be the first use of the grids.
  let toLineCache: Float64Array | null = null;
  const groundFor = (underInk: boolean): EdgeGround => {
    const bandFor = (boundary: Boundary, core: boolean): EdgeBand => {
      const profiled = edgeProfiled(cast, boundary, core);
      const found = cellsOf(underInk, boundary, core);
      // The cells and the share of each cell under the ink, when a share is first asked: the module's answer is then unpacked.
      let shared: {cells: Uint8Array; under: Float64Array; probes: ReturnType<typeof edgeProbes>} | null = null;
      const sharing = () => {
        if (!shared) {
          const under = new Float64Array(total);
          for (let k = 0; k < found.underAt.length; k++) {
            under[found.underAt[k]] = found.underShare[k];
          }
          shared = {cells: found.cells, under, probes: probesOf()};
        }
        return shared;
      };
      // An empty band (a level line with the light along it) has bounds of no size at the first point of the lines.
      const bounds = found.bounds ?? {left: d.minX, top: d.minY, right: d.minX, bottom: d.minY};
      const share = (x: number, y: number): number => {
        const {cells, under, probes} = sharing();
        const i = probes.cellAt(x, y);
        if (i < 0 || cells[i] === 0) {
          return 0;
        }
        if (under[i] > 0) {
          return under[i];
        }
        if (cast) {
          return profiled(probes.castS(x, y));
        }
        return probes.nearestAt(x, y) ? profiled(probes.ruleS(x, y)) : 0;
      };
      const band = {cols, rows, cell, origin, bounds, areaPx: found.count * cell * cell, areas, light, shadow, boundary, core: core && !cast, widthPx: W, lines: used, share, distance} as EdgeBand;
      if (Object.getOwnPropertyDescriptor(found, 'cells')?.get) {
        // The module's cells are unpacked when first read, and then held as a plain field.
        Object.defineProperty(band, 'cells', {
          configurable: true,
          enumerable: true,
          get: () => {
            const value = found.cells;
            Object.defineProperty(band, 'cells', {configurable: true, enumerable: true, value});
            return value;
          },
        });
      } else {
        band.cells = found.cells;
      }
      if (Object.getOwnPropertyDescriptor(d, 'near')?.get) {
        Object.defineProperty(band, 'toLine', {
          enumerable: true,
          get: () => {
            toLineCache = toLineCache ?? edgeToLine(d);
            return toLineCache;
          },
        });
      } else {
        band.toLine = d.toLine ?? (toLineCache = toLineCache ?? edgeToLine(d));
      }
      edgeInsides.set(band, solidAndStrokes);
      return band;
    };
    const ground: EdgeGround = {bandFor, forInk: groundFor};
    edgeDetails.set(ground, {data: d, centreS, cellsOf});
    return ground;
  };
  return groundFor(ownInk);
}


// ---- The band from the Kotlin module (TASK-0053) -------------------------------------------------------------------------

/** The module's answer for lines (ToneFillGrid.findEdge): the grids round the lines, packed. See ToneFillBand.kt for how. */
export type NativeEdgeGround = {
  /** The id the module keeps the full grids under, for bandCells. */
  id: number;
  ms: number;
  cols: number;
  rows: number;
  originX: number;
  originY: number;
  areas: number;
  /** The nearest piece at each cell, row by row, as runs: base64 of little-endian Int32 pairs (piece or -1, how many cells in a row). */
  near: string;
  /** Bits (as NativeRegion.cells): the enclosed areas, and the ink. */
  enclosed: string;
  ink: string;
  /** Per line, 1 when the start or the end is a free end. */
  startFree: number[];
  endFree: number[];
  /** Form: per distinct reach, the cells next to an enclosed area (bits); per line, which of them it uses (-1 for none). Cast: walls, the same. */
  borderGrids: string[];
  borderOf: number[];
  wallGrids: string[];
  wallOf: number[];
};

/** The module's answer for one band (ToneFillGrid.bandCells): the cells as bits, and the cells under the ink next to them with their shares. */
export type NativeEdgeBand = {
  count: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  cells: string;
  /** Base64 of little-endian Int32: the cells under the ink next to the band. */
  underAt: string;
  /** Base64 of little-endian Float64: the share each of those cells takes. */
  underShare: string;
};

/** What the module's findEdge resolves: no usable line, or the grids round the lines. */
export type NativeEdgeAnswer = {status: 'nothing'; ms: number} | ({status: 'ok'} & NativeEdgeGround);

/** What the module's bandCells resolves: the band, and the milliseconds Kotlin took. */
export type NativeEdgeBandAnswer = NativeEdgeBand & {ms: number};

/** The Kotlin module as the screen's work sees it (src/supernote.ts readNativeGrid gives it; jest tests give a fake). Every call may reject. */
export type NativeGrid = {
  findInside(strokes: OutlineStroke[], page: Size, opts: {closeGaps: CloseGaps; inner: InnerShapes}): Promise<NativeInside>;
  toneLines(areaId: number, request: NativeToneRequest): Promise<NativeToneAnswer>;
  findEdge(strokes: OutlineStroke[], page: Size, opts: Pick<EdgeOptions, 'light' | 'shadow' | 'width' | 'closeGaps'>): Promise<NativeEdgeAnswer>;
  bandCells(id: number, underInk: boolean, boundary: Boundary, core: boolean): Promise<NativeEdgeBandAnswer>;
  /** Answers as toneLines does; rejects with E_TONE_BAND_GONE when the grids of that id are no longer kept. */
  edgeLines(bandId: number, request: NativeEdgeLinesRequest): Promise<NativeToneAnswer>;
};

/** The code the module rejects bandCells with when it no longer holds the grids of that id (it keeps only the last few). */
export const NATIVE_BAND_GONE = 'E_TONE_BAND_GONE';

/** True for the error bandCells gives when the id was dropped: the caller then asks findEdge again, or works the band out in JavaScript. */
export function isNativeBandGone(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as {code?: unknown}).code === NATIVE_BAND_GONE;
}

/* eslint-disable no-bitwise -- decoding base64 bytes needs shifts and masks */
/** The bytes of a base64 text; '=' and line breaks are skipped. */
export function bytesFromBase64(base64: string): Uint8Array {
  const out = new Uint8Array(Math.floor((base64.length * 3) / 4));
  let buffer = 0;
  let held = 0;
  let at = 0;
  for (let k = 0; k < base64.length; k++) {
    const code = base64.charCodeAt(k);
    const v = code < 128 ? BASE64_VALUE[code] : -1;
    if (v < 0) {
      continue;
    }
    buffer = (buffer << 6) | v;
    held += 6;
    if (held >= 8) {
      held -= 8;
      out[at++] = (buffer >> held) & 255;
      buffer &= (1 << held) - 1;
    }
  }
  return out.subarray(0, at);
}
/* eslint-enable no-bitwise */

/**
 * The lines the module packed, as toneLines gives them. The numbers are read straight from the bytes: the module writes
 * them little-endian, as every processor the plugin runs on reads them, and a DataView call for each number is several
 * times slower under Hermes. Throws when the three parts do not fit together.
 */
export function linesFromNative(packed: NativePackedLines): ToneLine[] {
  const kindBytes = bytesFromBase64(packed.kinds);
  const widthBytes = bytesFromBase64(packed.widths);
  const pointBytes = bytesFromBase64(packed.points);
  if (kindBytes.length % 4 !== 0 || widthBytes.length !== kindBytes.length * 2 || pointBytes.length % 16 !== 0) {
    throw new Error("the module's lines do not fit together");
  }
  const kinds = new Int32Array(kindBytes.buffer, 0, kindBytes.length / 4);
  const widths = new Float64Array(widthBytes.buffer, 0, kinds.length);
  const xy = new Float64Array(pointBytes.buffer, 0, pointBytes.length / 8);
  const lines: ToneLine[] = new Array(kinds.length);
  let at = 0;
  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[i];
    const n = kind === 0 ? 2 : Math.abs(kind);
    if (at + 2 * n > xy.length) {
      throw new Error("the module's lines have fewer points than they say");
    }
    if (kind === 0) {
      lines[i] = {a: {x: xy[at], y: xy[at + 1]}, b: {x: xy[at + 2], y: xy[at + 3]}, widthPx: widths[i]};
    } else {
      const points: Point[] = new Array(n);
      for (let k = 0; k < n; k++) {
        points[k] = {x: xy[at + 2 * k], y: xy[at + 2 * k + 1]};
      }
      lines[i] = {points, closed: kind < 0, widthPx: widths[i]};
    }
    at += 2 * n;
  }
  if (at !== xy.length) {
    throw new Error("the module's lines have more points than they say");
  }
  return lines;
}

function viewOf(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

/** Int32 values (little-endian) from base64. */
export function int32sFromBase64(base64: string): Int32Array {
  const view = viewOf(bytesFromBase64(base64));
  const out = new Int32Array(Math.floor(view.byteLength / 4));
  for (let i = 0; i < out.length; i++) {
    out[i] = view.getInt32(i * 4, true);
  }
  return out;
}

/** Float64 values (little-endian) from base64. */
export function float64sFromBase64(base64: string): Float64Array {
  const view = viewOf(bytesFromBase64(base64));
  const out = new Float64Array(Math.floor(view.byteLength / 8));
  for (let i = 0; i < out.length; i++) {
    out[i] = view.getFloat64(i * 8, true);
  }
  return out;
}

/** The nearest piece of each cell from its runs (NativeEdgeGround.near). */
function nearFromRuns(base64: string, total: number): Int32Array {
  const pairs = int32sFromBase64(base64);
  const out = new Int32Array(total).fill(-1);
  let at = 0;
  for (let k = 0; k + 1 < pairs.length; k += 2) {
    out.fill(pairs[k], at, at + pairs[k + 1]);
    at += pairs[k + 1];
  }
  return out;
}

/**
 * The EdgeGround that findEdgeGround gives, from the Kotlin module's answers: the grids from `found`, and, for each band
 * asked, the cells from `bandOf` (the answer of the module's bandCells for that rule at the ink, Boundary and Core).
 * `strokes`, `page` and `opts` are the ones the module was given. The marks' closures run on the same code as the
 * JavaScript search's (edgeProbes), so the bands are the same mark for mark. `bandOf` is called each time bandFor is, and
 * may throw; the caller keeps the answers it has asked for ahead of time.
 */
export function edgeGroundFromNative(
  strokes: OutlineStroke[],
  page: Size,
  opts: EdgeGroundOptions,
  found: NativeEdgeGround,
  bandOf: (underInk: boolean, boundary: Boundary, core: boolean) => NativeEdgeBand,
): EdgeGround | null {
  const used = usableStrokes(strokes);
  const pieces = edgePieces(used);
  if (pieces.sx.length === 0) {
    return null;
  }
  const {W, axis, light, shadow, cast, ownInk} = edgeSetup(opts);
  const {cols, rows} = found;
  const total = cols * rows;
  const origin = {x: found.originX, y: found.originY};
  let minX = Infinity;
  let minY = Infinity;
  for (const s of used) {
    for (const p of s.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
    }
  }
  // The large grids are unpacked when first read, each once: with the module's lines nothing reads them (TASK-0090).
  const lazy = <T>(make: () => T): (() => T) => {
    let value: T | undefined;
    return () => {
      if (value === undefined) {
        value = make();
      }
      return value;
    };
  };
  const near = lazy(() => nearFromRuns(found.near, total));
  const enclosed = lazy(() => unpackBits(found.enclosed, total));
  const ink = lazy(() => unpackBits(found.ink, total));
  const grids = (texts: string[], of: number[]) =>
    lazy((): (Uint8Array | null)[] => {
      const unpacked = texts.map(t => unpackBits(t, total));
      return of.map(k => (k >= 0 ? unpacked[k] : null));
    });
  const borders = grids(found.borderGrids, found.borderOf);
  const walls = grids(found.wallGrids, found.wallOf);
  const data: EdgeGroundData = {
    used,
    W,
    axis,
    light,
    shadow,
    cast,
    cols,
    rows,
    cell: TONE_CELL,
    origin,
    page,
    minX,
    minY,
    areas: found.areas,
    sx: pieces.sx,
    sy: pieces.sy,
    svx: pieces.svx,
    svy: pieces.svy,
    sl2: pieces.sl2,
    lineOf: pieces.lineOf,
    lineFirst: pieces.lineFirst,
    lineLast: pieces.lineLast,
    get near() {
      return near();
    },
    toLine: null,
    startFree: Uint8Array.from(found.startFree),
    endFree: Uint8Array.from(found.endFree),
    get enclosed() {
      return enclosed();
    },
    get ink() {
      return ink();
    },
    get borders() {
      return borders();
    },
    get walls() {
      return walls();
    },
  };
  const probes = lazy(() => edgeProbes(data));
  const cellsOf = (underInk: boolean, boundary: Boundary, core: boolean): EdgeBandCells => {
    const n = bandOf(underInk, boundary, core);
    const cells = lazy(() => unpackBits(n.cells, total));
    const underAt = lazy(() => int32sFromBase64(n.underAt));
    const underShare = lazy(() => float64sFromBase64(n.underShare));
    return {
      get cells() {
        return cells();
      },
      count: n.count,
      bounds: n.count > 0 ? {left: n.left, top: n.top, right: n.right, bottom: n.bottom} : null,
      get underAt() {
        return underAt();
      },
      get underShare() {
        return underShare();
      },
    };
  };
  return edgeGroundFrom(data, probes, ownInk, cellsOf, null);
}

/**
 * What Solid and Strokes need of a band beyond its cells, kept per band: `rawShare` is the share by the rule, also
 * outside the band's cells; `open` is true where a point lies on the page in a cell with no ink. `castBy`, for a Cast
 * band only: the line (its index in `lines`) whose shadow a point lies in, and where the ray from the point toward the
 * light crosses it, or null where no line within the Width does.
 */
type EdgeInside = {
  rawShare: (x: number, y: number) => number;
  open: (x: number, y: number) => boolean;
  castBy?: (x: number, y: number) => {line: number; at: Point} | null;
};
const edgeInsides = new WeakMap<EdgeBand, EdgeInside>();

/** Solid in a band: the half-pixel search for an end steps at most this many pixels past the band's cells. */
const SOLID_EDGE_REACH_PX = 4;

/**
 * Solid in a band: the level lines of addSolid, walked a pixel at a time over the band's cells. An end that lies open
 * on the paper is moved to where the share reaches 0, found by halving to well under half a pixel, so the band's outer
 * edge is not a staircase of 2 px cells. An end at the ink, at the edge of the page, or where the band was found
 * without its insides, stays at the cell's edge as in Shape tone. Each end is pulled in by half the line width, so the
 * pen's round end reaches the edge and no further.
 */
function addEdgeSolid(band: EdgeBand, out: ToneMark[]): void {
  const inside = edgeInsides.get(band);
  const {top, bottom, left, right} = band.bounds;
  const half = SOLID_LINE_PX / 2;
  const offsets: number[] = [];
  for (let s = top + half; s + half <= bottom; s += SOLID_PITCH_PX) {
    offsets.push(s);
  }
  const inkEnds = offsets.length > 0 ? offsets[offsets.length - 1] + half : top;
  if (inkEnds < bottom) {
    offsets.push(Math.max(bottom - half, (top + bottom) / 2));
  }
  // Where the share reaches 0 between x `from` (in the band) and the pixel past it, or null to keep the end there.
  const edgeOf = (from: number, step: number, y: number): number | null => {
    if (!inside || !inside.open(from, y) || !(inside.rawShare(from, y) > 0)) {
      return null;
    }
    let lo = from;
    let hi = from + step;
    for (let k = 0; inside.rawShare(hi, y) > 0; k++) {
      if (k >= SOLID_EDGE_REACH_PX) {
        return null;
      }
      lo = hi;
      hi += step;
    }
    if (!inside.open(hi, y)) {
      return null;
    }
    for (let k = 0; k < 8; k++) {
      const mid = (lo + hi) / 2;
      if (inside.rawShare(mid, y) > 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return (lo + hi) / 2;
  };
  const samples = Math.ceil(right - left);
  for (const y of offsets) {
    let first = -1;
    let last = -1;
    const close = () => {
      if (first >= 0) {
        const x0 = left + first;
        const x1 = left + last;
        const a = (edgeOf(x0, -1, y) ?? x0) + half;
        const b = (edgeOf(x1, 1, y) ?? x1) - half;
        if (b - a >= EDGE_MIN_MARK_PX) {
          out.push({a: {x: a, y}, b: {x: b, y}, widthPx: SOLID_LINE_PX});
        }
      }
      first = -1;
      last = -1;
    };
    for (let j = 0; j <= samples; j++) {
      if (inCells(band, left + j, y)) {
        if (first < 0) {
          first = j;
        }
        last = j;
      } else {
        close();
      }
    }
    close();
  }
}

/** The share of edge tone at a page point: 1 at the line, falling to 0 at the band's edge, and 0 outside the band. */
export function edgeShare(band: EdgeBand): (p: Point) => number {
  return p => band.share(p.x, p.y);
}

/**
 * What fills the band with the chosen tone, as toneLines fills a region. The share is the fade and the tone fades to
 * paper, so the Fade of `options` is not used. Lines, Crossed, Dots and Layered fade with the share; Solid fills the band
 * evenly, its lines ending where the share reaches 0 (addEdgeSolid), whatever the band's Boundary and Core. Along draws lines at 1, 2, 3 ... gaps from the lines, each ending where the share runs out. A straight mark
 * shorter than EDGE_MIN_MARK_PX is not drawn; the dots of Dots, and the dashes and dots of Breaks up, are kept.
 * Strokes, Edge tone's own pattern, draws short strokes off the lines (addEdgeStrokes); Angle and "Toward the light"
 * do not apply to it.
 */
export function edgeLines(band: EdgeBand, edgeOptions: EdgeToneOptions): ToneLine[] {
  if (edgeOptions.pattern === 'strokes') {
    const strokes: ToneMark[] = [];
    addEdgeStrokes(band, edgeOptions, strokes);
    return strokes;
  }
  const options: ToneOptions = {...edgeOptions, pattern: edgeOptions.pattern};
  const profile: ShadowProfile = {reach: 1, boundary: band.boundary, core: band.core};
  const field: FadeField = isPlainProfile(profile)
    ? {share: band.share, axis: null, pieces: []}
    : {share: band.share, axis: null, pieces: [], hard: band.boundary === 'hard', flatShares: flatSharesOf(profile)};
  if (options.pattern === 'along') {
    const density = Number.isFinite(options.density) ? options.density : 0;
    const coverage = Math.min(1, Math.max(0.1, density / 100));
    const out: ToneLine[] = [];
    const grid = {cols: band.cols, rows: band.rows, cell: band.cell, origin: band.origin};
    traceAlong(grid, band.toLine, band.widthPx, {coverage, to: 0, width: LINE_WIDTH_PX[options.size]}, field, out, styleOf(band, options, field));
    return out;
  }
  if (options.pattern === 'solid') {
    const solid: ToneMark[] = [];
    addEdgeSolid(band, solid);
    return solid;
  }
  const lines = straightMarks(band, options, {field, minMark: EDGE_MIN_MARK_PX});
  if (options.pattern === 'dots' || (options.towardLight === 'breaksUp' && !field.hard)) {
    // Dots have no length; with Breaks up the short runs were left out as the lines were made, and the dashes stay.
    return lines;
  }
  const kept: ToneLine[] = [];
  dropShortMarks(kept, 0, EDGE_MIN_MARK_PX, lines);
  return kept;
}

/** The marks of edgeLines, every one straight: a bent line of Along comes as its straight pieces. */
export function edgeMarks(band: EdgeBand, options: EdgeToneOptions): ToneMark[] {
  return edgeLines(band, options).flatMap(line => (isBentLine(line) ? piecesOf(line) : [line]));
}

// ---- Strokes: short strokes off the line (Edge tone only) -------------------------------------------------------------
// The rule is in TASK-0020, "The behaviour". Shape tone never draws Strokes: its Pattern type does not include it.

/** The patterns of Edge tone: the six of Shape tone and 'strokes', short straight strokes off the line. */
export type EdgePattern = Pattern | 'strokes';
/** The options of edgeLines: those of Shape tone, with Strokes as a seventh pattern. */
export type EdgeToneOptions = Omit<ToneOptions, 'pattern'> & {pattern: EdgePattern};
/** Strokes: each stroke is turned this many degrees anticlockwise on the page from straight away from the line. */
export const STROKE_SLANT_DEGREES = 25;
/** Strokes: a stroke is walked out from the line in steps of this many pixels. */
const STROKE_STEP_PX = 1;
/** Strokes: a stroke ends where a step adds less than this share of the step to the distance from the line. */
const STROKE_MIN_GROWTH = 0.25;
/** Strokes: the direction away from the line is taken over this many pixels of the line each way, at least and at most. */
const STROKE_WINDOW_PX: [number, number] = [6, 12];
/** Strokes: a stroke starts only where the side has tone this many pixels past the edge of the ink. */
const STROKE_PROBE_PX = 3;
/** Strokes: neighbours along a line, up to this many gaps apart, may close up to STROKE_CONVERGE of their distance at the start. */
const STROKE_NEIGHBOURS = 3.5;
const STROKE_CONVERGE = 0.7;
/** Strokes: a stroke is left out when another line lies this many pixels nearer to its start than its own line. */
const STROKE_OTHER_LINE_PX = 0.75;
/**
 * Strokes in a Cast band: a station gets a stroke only when the ray from its probe toward the light crosses its own line
 * within this many times the probe's distance from the line, so a side that runs within about 14° of the light gets none.
 */
const STROKE_CAST_NEAR = 4;

/** One place a stroke may start: a line, a side of it, how far along it, and the share under which the stroke ends. */
type StrokeStation = {line: number; side: 1 | -1; along: number; threshold: number; shift: number; turn: number; short: number};
/** A stroke already placed, with the station it came from. */
type PlacedStroke = {a: Point; b: Point; line: number; side: 1 | -1; along: number};

/** The squared distance from p to the segment from a to b. */
function segmentDistance2(p: Point, a: Point, b: Point): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const l2 = vx * vx + vy * vy;
  let t = l2 > 0 ? ((p.x - a.x) * vx + (p.y - a.y) * vy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = p.x - a.x - t * vx;
  const dy = p.y - a.y - t * vy;
  return dx * dx + dy * dy;
}

/**
 * Strokes in a band: one straight mark per stroke, from the edge of the ink away from the line on the tone side.
 * - Stations lie one gap apart along each lassoed line, on each side of it; the gap is the gap between lines of the
 *   Lines pattern (line width / density). A side gets a stroke where the band has tone just past the ink.
 * - The direction away from the line is the normal of the line's direction taken over a few pixels each way, so the
 *   jitter of a hand-drawn line does not turn the strokes. Each stroke is turned STROKE_SLANT_DEGREES anticlockwise from it.
 * - Each stroke has a threshold between 0 and 1: in each run of 8 stations of a side, the eighths in a seeded order,
 *   each moved at random within its eighth. A stroke ends where the share falls below its threshold, or where the
 *   distance to the lines stops growing (the middle between two lines), or where it would come within half a gap of a
 *   stroke from another part of the lines.
 * - Strokes are placed longest first (lowest threshold first), so in an inward corner the short ones give way.
 * - Neighbours along the same side of a line may close up to STROKE_CONVERGE of their distance at the start, no
 *   nearer, so the strokes on the inside of a bend stop before they close up into a fan.
 * - Hand Steady and Loose move each station along the line, turn the stroke and stop it short, as for Lines.
 * - A stroke shorter than EDGE_MIN_MARK_PX is not drawn.
 * - In a Cast band, a side gets strokes only where its tone is the shadow of its own line (STROKE_CAST_NEAR), and a
 *   stroke ends where it passes into the shadow of another line or of another part of its own.
 * - With Core the share at the line is the half tone. A stroke whose threshold lies above it starts where the share
 *   first reaches its threshold, walking out from the line, and ends where it falls under it again (TASK-0022, step 17).
 */
function addEdgeStrokes(band: EdgeBand, options: EdgeToneOptions, out: ToneMark[]): void {
  const {PI, abs, atan2, cos, floor, hypot, max, min, round, sin} = Math;
  const density = Number.isFinite(options.density) ? options.density : 0;
  const coverage = min(1, max(0.1, density / 100));
  const width = LINE_WIDTH_PX[options.size] ?? LINE_WIDTH_PX.medium;
  const gap = width / coverage;
  const halfGap = gap / 2;
  const handName = options.hand ?? 'even';
  const hand = handName === 'steady' || handName === 'loose' ? HAND_AMOUNTS[handName] : null;
  const seed = handSeed(band);
  const order = seededRandom(seed);
  const jitter = seededRandom(seed + 0x9e37);
  const span = min(STROKE_WINDOW_PX[1], max(STROKE_WINDOW_PX[0], gap));

  // Each line by its length along it: cumulative lengths, and whether it closes on itself.
  const paths = band.lines.map(line => {
    const pts = line.points;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    const length = cum[cum.length - 1];
    const closed = pts.length > 2 && hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) < 1;
    return {pts, cum, length, closed, half: line.widthPx / 2};
  });
  const pointAt = (k: number, along: number): Point => {
    const {pts, cum, length, closed} = paths[k];
    let s = along;
    if (closed && length > 0) {
      s = ((s % length) + length) % length;
    }
    s = min(length, max(0, s));
    let lo = 0;
    let hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = floor((lo + hi) / 2);
      if (cum[mid] <= s) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const piece = cum[hi] - cum[lo];
    const t = piece > 0 ? (s - cum[lo]) / piece : 0;
    return {x: pts[lo].x + (pts[hi].x - pts[lo].x) * t, y: pts[lo].y + (pts[hi].y - pts[lo].y) * t};
  };

  // The stations, and each one's threshold and hand.
  const stations: StrokeStation[] = [];
  paths.forEach((path, k) => {
    if (!(path.length > 0)) {
      return;
    }
    const alongs: number[] = [];
    if (path.closed) {
      const n = max(1, round(path.length / gap));
      for (let j = 0; j < n; j++) {
        alongs.push((path.length * j) / n);
      }
    } else {
      const n = floor(path.length / gap) + 1;
      const first = (path.length - (n - 1) * gap) / 2;
      for (let j = 0; j < n; j++) {
        alongs.push(first + j * gap);
      }
    }
    for (const side of [1, -1] as const) {
      // The second side's stations sit half a gap further on, so with Both a stroke does not continue one across the line.
      const offset = side === 1 ? 0 : path.closed || alongs.length === 1 ? gap / 2 : alongs[0] > gap / 2 ? -gap / 2 : gap / 2;
      let eighths: number[] = [];
      alongs.forEach((at, j) => {
        const along = at + offset;
        if (!path.closed && (along < 0 || along > path.length)) {
          return;
        }
        if (j % 8 === 0) {
          eighths = [0, 1, 2, 3, 4, 5, 6, 7];
          for (let i = 7; i > 0; i--) {
            const swap = floor(order() * (i + 1));
            [eighths[i], eighths[swap]] = [eighths[swap], eighths[i]];
          }
        }
        const threshold = (eighths[j % 8] + order()) / 8;
        const shift = (2 * jitter() - 1) * (hand ? hand.shift * gap : 0);
        const turn = (2 * jitter() - 1) * (hand ? (hand.turnDegrees * PI) / 180 : 0);
        const short = jitter() * (hand ? hand.shortPx : 0);
        stations.push({line: k, side, along, threshold, shift, turn, short});
      });
    }
  });
  // Longest first: a lower threshold lets a stroke run further.
  stations.sort((p, q) => p.threshold - q.threshold);

  // The strokes placed so far, in buckets of the page, each stroke in every bucket within half a gap of it.
  const BUCKET = 16;
  const buckets = new Map<number, PlacedStroke[]>();
  const keyOf = (c: number, r: number) => r * 100003 + c;
  const place = (stroke: PlacedStroke) => {
    const reach = max(halfGap, width);
    const c0 = floor((min(stroke.a.x, stroke.b.x) - reach) / BUCKET);
    const c1 = floor((max(stroke.a.x, stroke.b.x) + reach) / BUCKET);
    const r0 = floor((min(stroke.a.y, stroke.b.y) - reach) / BUCKET);
    const r1 = floor((max(stroke.a.y, stroke.b.y) + reach) / BUCKET);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const key = keyOf(c, r);
        const list = buckets.get(key);
        if (list) {
          list.push(stroke);
        } else {
          buckets.set(key, [stroke]);
        }
      }
    }
  };
  /**
   * Whether a stroke from this station, at p, comes too near a stroke already placed. A neighbour along the same side of
   * the same line may not come nearer than STROKE_CONVERGE of the distance between the two at this stroke's start, so
   * strokes on the inside of a bend do not close up into a fan. Any other stroke may not come within half a gap, except
   * near this stroke's start (`nearStart`), where it only has to keep clear of the other's ink. The stroke straight
   * across the line is not checked: the line keeps the two apart.
   */
  const crowded = (st: StrokeStation, start: Point, p: Point, nearStart: boolean): boolean => {
    const list = buckets.get(keyOf(floor(p.x / BUCKET), floor(p.y / BUCKET)));
    if (!list) {
      return false;
    }
    for (const other of list) {
      const near = other.line === st.line && abs(other.along - st.along) <= STROKE_NEIGHBOURS * gap;
      if (near && other.side !== st.side) {
        continue;
      }
      const d2 = segmentDistance2(p, other.a, other.b);
      if (near) {
        const atStart = segmentDistance2(start, other.a, other.b);
        if (d2 < STROKE_CONVERGE * STROKE_CONVERGE * atStart) {
          return true;
        }
        continue;
      }
      const limit = nearStart ? width / 2 : halfGap;
      if (d2 < limit * limit) {
        return true;
      }
    }
    return false;
  };

  const castBy = edgeInsides.get(band)?.castBy;
  const turnOf = (STROKE_SLANT_DEGREES * PI) / 180;
  const maxSteps = Math.ceil((2 * band.widthPx) / STROKE_STEP_PX) + 4;
  for (const st of stations) {
    const path = paths[st.line];
    const along = path.closed ? st.along + st.shift : min(path.length, max(0, st.along + st.shift));
    const q = pointAt(st.line, along);
    const before = pointAt(st.line, path.closed ? along - span : max(0, along - span));
    const after = pointAt(st.line, path.closed ? along + span : min(path.length, along + span));
    const tx = after.x - before.x;
    const ty = after.y - before.y;
    const tl = hypot(tx, ty);
    if (!(tl > 1e-9)) {
      continue;
    }
    // Straight away from the line on this side.
    const nx = (st.side * -ty) / tl;
    const ny = (st.side * tx) / tl;
    const probe = {x: q.x + nx * (path.half + STROKE_PROBE_PX), y: q.y + ny * (path.half + STROKE_PROBE_PX)};
    if (!(band.share(probe.x, probe.y) > 0)) {
      continue;
    }
    if (castBy) {
      // Cast: a stroke starts only in its own line's shadow, near the station. A side whose tone is another line's
      // shadow, or that runs nearly along the light, gets no strokes.
      const by = castBy(probe.x, probe.y);
      if (!by || by.line !== st.line || hypot(by.at.x - q.x, by.at.y - q.y) > STROKE_CAST_NEAR * (path.half + STROKE_PROBE_PX)) {
        continue;
      }
    }
    // The start: the edge of the ink, or the first spot past it with tone (white tone stops at the ink).
    let from = path.half;
    let start = {x: q.x + nx * from, y: q.y + ny * from};
    while (!(band.share(start.x, start.y) > 0) && from < path.half + TONE_CELL + 1) {
      from += 0.5;
      start = {x: q.x + nx * from, y: q.y + ny * from};
    }
    if (!(band.share(start.x, start.y) > 0) || band.distance(start.x, start.y) < from - STROKE_OTHER_LINE_PX) {
      continue;
    }
    // The page's y runs down, so subtracting turns anticlockwise as seen on the page.
    const angle = atan2(ny, nx) - turnOf + st.turn;
    const ux = cos(angle);
    const uy = sin(angle);
    if (band.core && band.share(start.x, start.y) < st.threshold) {
      // Core: the share at the line is the half tone. A stroke whose threshold lies above it starts where the share first
      // reaches its threshold, walking out from the line, as long as the distance to the lines keeps growing.
      let found: Point | null = null;
      let was = band.distance(start.x, start.y);
      for (let k = 1; k <= maxSteps; k++) {
        const p = {x: start.x + ux * k * STROKE_STEP_PX, y: start.y + uy * k * STROKE_STEP_PX};
        const share = band.share(p.x, p.y);
        const d = band.distance(p.x, p.y);
        if (!(share > 0) || d < was + STROKE_MIN_GROWTH * STROKE_STEP_PX) {
          break;
        }
        if (share >= st.threshold) {
          found = p;
          break;
        }
        was = d;
      }
      if (!found) {
        continue;
      }
      start = found;
    }
    if (crowded(st, start, start, true)) {
      continue;
    }
    let end = start;
    let last = band.distance(start.x, start.y);
    // Cast: where the ray toward the light crosses the line, so the stroke ends where it leaves the shadow of this part.
    let crossing = castBy ? (castBy(start.x, start.y)?.at ?? null) : null;
    const castJump = STROKE_CAST_NEAR * (path.half + STROKE_PROBE_PX);
    for (let k = 1; k <= maxSteps; k++) {
      const p = {x: start.x + ux * k * STROKE_STEP_PX, y: start.y + uy * k * STROKE_STEP_PX};
      const share = band.share(p.x, p.y);
      if (!(share > 0) || share < st.threshold) {
        break;
      }
      if (castBy) {
        const by = castBy(p.x, p.y);
        if (!by || by.line !== st.line || !crossing || hypot(by.at.x - crossing.x, by.at.y - crossing.y) > castJump) {
          break;
        }
        crossing = by.at;
      }
      const d = band.distance(p.x, p.y);
      if (d < last + STROKE_MIN_GROWTH * STROKE_STEP_PX || crowded(st, start, p, k * STROKE_STEP_PX < halfGap)) {
        break;
      }
      end = p;
      last = d;
    }
    const full = hypot(end.x - start.x, end.y - start.y);
    const length = full - min(st.short, full / 4);
    if (length < EDGE_MIN_MARK_PX) {
      continue;
    }
    const b = {x: start.x + ux * length, y: start.y + uy * length};
    out.push({a: start, b, widthPx: width});
    place({a: start, b, line: st.line, side: st.side, along: st.along});
  }
}

/**
 * Leaves out the straight marks shorter than `minLength` pixels from `out`, from index `start` on. With `source`, its
 * lines that are kept are added to `out` instead.
 */
function dropShortMarks(out: ToneLine[], start: number, minLength: number, source?: ToneLine[]): void {
  const lines = source ?? out.splice(start);
  for (const line of lines) {
    if (isBentLine(line) || Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y) >= minLength) {
      out.push(line);
    }
  }
}
