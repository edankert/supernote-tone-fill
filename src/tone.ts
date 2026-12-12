/**
 * Tone maths: finds the inside of a lassoed outline and makes the marks (lines or dots) that fill it.
 * No device calls here; everything is unit-tested with `npm test`.
 *
 * This file is the contract between the tone maths (TASK-0002) and the screen and device layer (TASK-0003).
 * The exported names, types and constants below are fixed; TASK-0002 writes the bodies.
 * Written from scratch for this project. No code from the Palette plugin is used (Edwin, 2026-12-12).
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
export function findInside(strokes: OutlineStroke[], page: Size, opts: {closeGaps: CloseGaps; inner: InnerShapes}): InsideResult {
  void strokes;
  void page;
  void opts;
  throw new Error('findInside: not written yet (TASK-0002)');
}

/** True when the page point lies in a cell to fill. */
export function inRegion(region: Region, p: Point): boolean {
  void region;
  void p;
  throw new Error('inRegion: not written yet (TASK-0002)');
}

export type Pattern = 'lines' | 'crossed' | 'dots';
/** Degrees anticlockwise from level, as seen on the page: 45 is "/", 135 is "\\". */
export type Angle = 0 | 45 | 90 | 135;
export type ToneSize = 'fine' | 'medium' | 'coarse';
/** The side toward which the tone fades to nothing. */
export type Fade = 'none' | 'left' | 'right' | 'up' | 'down';
/** `density` is the share of the area covered with ink, in percent, 10 to 100. */
export type ToneOptions = {pattern: Pattern; angle: Angle; density: number; size: ToneSize; fade: Fade};

/** Line width in page pixels for each size. */
export const LINE_WIDTH_PX: Record<ToneSize, number> = {fine: 1, medium: 2, coarse: 4};
/** Distance between dot centres in page pixels for each size. */
export const DOT_PITCH_PX: Record<ToneSize, number> = {fine: 10, medium: 16, coarse: 24};

/** One mark to draw: a straight line from a to b with this width. A dot is a line one pixel long, as wide as the dot. */
export type ToneMark = {a: Point; b: Point; widthPx: number};

/** The marks that fill the region with the chosen tone. The rules are in the feature note, "How the marks are made". */
export function toneMarks(region: Region, options: ToneOptions): ToneMark[] {
  void region;
  void options;
  throw new Error('toneMarks: not written yet (TASK-0002)');
}
