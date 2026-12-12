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

/** "Inner shapes": 'fill' tones everything enclosed; 'skip' leaves a closed shape inside the outline empty (an eye in a face). */
export type InnerShapes = 'fill' | 'skip';

/**
 * The cells to fill. `cells[row * cols + col]` is 1 for a cell that gets tone. Cell (col, row) covers the page square from
 * (origin.x + col * cell, origin.y + row * cell). `bounds` is the smallest page rectangle around the cells to fill,
 * `areaPx` their area in square pixels, and `areas` how many separate enclosed areas were found.
 */
export type Region = {cols: number; rows: number; cell: number; origin: Point; cells: Uint8Array; bounds: Rect; areaPx: number; areas: number};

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
  // Step 1: a stroke needs two points to be a line. Points that are not numbers are dropped first.
  const used: OutlineStroke[] = [];
  for (const s of strokes) {
    const points = s.points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (points.length >= 2) {
      used.push({points, widthPx: Number.isFinite(s.widthPx) && s.widthPx > 0 ? s.widthPx : 0});
    }
  }
  if (used.length === 0) {
    return {ok: false, reason: 'nothing'};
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

  // Step 8: which areas get tone. 'skip' keeps the odd levels, so a shape inside the outline stays empty.
  const kept = new Uint8Array(total);
  let keptAreas = 0;
  for (let a = 1; a <= areaCount; a++) {
    if (areaSize[a] === 0 || level[a] < 1 || (opts.inner === 'skip' && level[a] % 2 === 0)) {
      continue;
    }
    keptAreas++;
    for (let k = areaStart[a]; k < areaStart[a] + areaSize[a]; k++) {
      kept[members[k]] = 1;
    }
  }
  if (keptAreas === 0) {
    return {ok: false, reason: 'open'};
  }

  // Step 9: the tone also covers the wide ink near a kept area, so it reaches one cell under the real line.
  // With `underInk: false` it covers only the part of the wide ink that is not real ink: with "Close gaps" the tone
  // is still grown back to the lines, but stops at their edge.
  const underInk = opts.underInk !== false;
  const near = growSquare(kept, cols, rows, gap + 1);
  const cells = new Uint8Array(total);
  let count = 0;
  let minC = cols;
  let maxC = -1;
  let minR = rows;
  let maxR = -1;
  for (let r = 0; r < rows; r++) {
    const y = origin.y + r * cell;
    const rowOnPage = y >= 0 && y < page.height;
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (kept[i] === 0 && !(near[i] === 1 && lab[i] === INK && (underInk || ink[i] === 0))) {
        continue;
      }
      const x = origin.x + c * cell;
      if (!rowOnPage || x < 0 || x >= page.width) {
        continue; // A cell off the page is never toned.
      }
      cells[i] = 1;
      count++;
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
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
  return {ok: true, region: {cols, rows, cell, origin, cells, bounds, areaPx: count * cell * cell, areas: keptAreas}};
}

/** True when the page point lies in a cell to fill. */
export function inRegion(region: Region, p: Point): boolean {
  return inCells(region, p.x, p.y);
}

/** 'solid' covers the area evenly: angle, density, size and fade do not apply to it. */
export type Pattern = 'lines' | 'crossed' | 'dots' | 'solid';
/** Degrees anticlockwise from level, as seen on the page: 45 is "/", 135 is "\\". */
export type Angle = 0 | 45 | 90 | 135;
export type ToneSize = 'fine' | 'medium' | 'coarse';
/**
 * The shape of a fade: toward one side or corner ('straight'), toward two opposite sides ('mirrored'), all round
 * ('round'), or by the distance to the walls of the area: from the walls to the middle line ('outline'), or lit from
 * one side, darkest at the walls away from the light ('lit'). The last two follow a bent area, such as a pipe.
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
 */
export type Fade = {shape: FadeShape; direction: FadeDirection; toward: FadeToward; to: number};
/** An even tone. */
export const NO_FADE: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};
/** `density` is the share of the area covered with ink, in percent, 10 to 100. With a fade it is the density at the fade's start. */
export type ToneOptions = {pattern: Pattern; angle: Angle; density: number; size: ToneSize; fade: Fade};

/** Line width in page pixels for each size. */
export const LINE_WIDTH_PX: Record<ToneSize, number> = {fine: 1, medium: 2, coarse: 4};
/** Distance between dot centres in page pixels for each size. */
export const DOT_PITCH_PX: Record<ToneSize, number> = {fine: 10, medium: 16, coarse: 24};

/** The width of the level lines of a solid tone, in page pixels. */
export const SOLID_LINE_PX = 4;
/** The distance between the lines of a solid tone, in page pixels: neighbours overlap by 1 px, so no paper shows. */
export const SOLID_PITCH_PX = 3;

/** One mark to draw: a straight line from a to b with this width. A dot is a line one pixel long, as wide as the dot. */
export type ToneMark = {a: Point; b: Point; widthPx: number};

/**
 * The marks that fill the region with the chosen tone. The rules are in the feature note, "How the marks are made".
 * A solid tone ignores the angle, density, size and fade.
 */
export function toneMarks(region: Region, options: ToneOptions): ToneMark[] {
  if (options.pattern === 'solid') {
    const solid: ToneMark[] = [];
    addSolid(region, solid);
    return solid;
  }
  const density = Number.isFinite(options.density) ? options.density : 0;
  const coverage = Math.min(1, Math.max(0.1, density / 100));
  const field = fadeField(region, options.fade);
  // The density at the end of the fade. Without a fade both ends have the chosen density.
  const to = field ? Math.min(1, Math.max(0, Number.isFinite(options.fade.to) ? options.fade.to / 100 : 0)) : coverage;
  const marks: ToneMark[] = [];
  if (options.pattern === 'dots') {
    addDots(region, options.angle, coverage, to, DOT_PITCH_PX[options.size], field, marks);
    return marks;
  }
  const width = LINE_WIDTH_PX[options.size];
  if (options.pattern === 'crossed') {
    // Two sets that each cover this share cover the chosen share together, counting the crossings once.
    const each = (share: number) => 1 - Math.sqrt(1 - share);
    addLineSet(region, options.angle, each(coverage), each(to), width, field, marks);
    addLineSet(region, ((options.angle + 90) % 180) as Angle, each(coverage), each(to), width, field, marks);
    return marks;
  }
  addLineSet(region, options.angle, coverage, to, width, field, marks);
  return marks;
}

/**
 * The fade's share at a page point: 1 where the tone has the chosen density, 0 where it has the "Fade to" density.
 * Null for an even tone. The marks use the same share; tests and the example pictures read it here.
 */
export function fadeShare(region: Region, fade: Fade): ((p: Point) => number) | null {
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
 * (point · axis), on which the share only rises or only falls: one for a straight fade, two for a mirrored one.
 * A round, outline or lit fade has no axis and no pieces.
 */
type FadeField = {share: (x: number, y: number) => number; axis: Point | null; pieces: [number, number][]};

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
 *   cell belongs to. Going from a wall cell straight into the area, `toWall` grows until the centre line; the cells
 *   on that way share the wall cell, so the largest `toWall` among the cells with the same wall cell is the half-width
 *   for all of them. A pipe that gets narrower, like a cone, so fades over its own width at every place.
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
  const {floor, hypot, max, round} = Math;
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
    const nc = c + dc;
    const nr = r + dr;
    const next = nr * cols + nc;
    const grows = nc >= 0 && nr >= 0 && nc < cols && nr < rows && cells[next] === 1 && toWall[next] - toWall[i] >= ascent * hypot(dc, dr) * cell;
    half[i] = grows ? max(half[next], toWall[i]) : toWall[i];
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
  const cellOf = (x: number, y: number) => {
    const c = floor((x - origin.x) / cell);
    const r = floor((y - origin.y) / cell);
    return {c, r};
  };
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
  const halfWidthAt = (x: number, y: number) => {
    const {c, r} = cellOf(x, y);
    return max(halfCell, valueAt(measures.halfWidth, c, r) - halfCell);
  };

  if (fade.shape === 'outline') {
    const fromWall = (x: number, y: number) => min(1, toWallAt(x, y) / halfWidthAt(x, y));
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
  const share = (x: number, y: number) => {
    const {c, r} = cellOf(x, y);
    // From the cell's centre, plus how far the point lies behind the centre along the way.
    const cx = origin.x + (c + 0.5) * cell;
    const cy = origin.y + (r + 0.5) * cell;
    const n = max(0, valueAt(ahead, c, r) + (cx - x) * v.x + (cy - y) * v.y);
    return 1 - min(1, n / (2 * halfWidthAt(x, y)));
  };
  return {share, axis: null, pieces: []};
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
    return {share: straight, axis, pieces: [[min, max]]};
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
function addLineSet(region: Region, angle: Angle, coverage: number, to: number, width: number, field: FadeField | null, out: ToneMark[]): void {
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
    for (const [p0, p1] of field.pieces) {
      const s0 = Math.min(p0 * sign, p1 * sign);
      const s1 = Math.max(p0 * sign, p1 * sign);
      const step = inkOfLine(s0) >= inkOfLine(s1) ? 1 : -1;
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

  walkLines(region, d, offsets, width, (k, x, y) => thresholds[k] === 0 || field === null || inkAt(field.share(x, y)) >= thresholds[k] * darkest, out);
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
function walkLines(region: Region, d: Point, offsets: number[], width: number, keep: (k: number, x: number, y: number) => boolean, out: ToneMark[]): void {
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
function addDots(region: Region, angle: Angle, coverage: number, to: number, pitch: number, field: FadeField | null, out: ToneMark[]): void {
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
      const x = cx + (i * d.x + j * n.x) * pitch;
      const y = cy + (i * d.y + j * n.y) * pitch;
      if (!inCells(region, x, y)) {
        continue;
      }
      const ink = field ? to + (coverage - to) * field.share(x, y) : coverage;
      const size = Math.min(largest, pitch * Math.sqrt((4 * ink) / Math.PI));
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
