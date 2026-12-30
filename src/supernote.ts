/**
 * Every call to the Supernote lives here: permissions, the page, the lassoed outline, the layers, and drawing the tone.
 * None of these calls can run on the Mac, so each checks the success flag the device gives and says what failed.
 */
import {NativeModules, Vibration} from 'react-native';
import {NativeUIUtils, PluginCommAPI, PluginFileAPI, PluginManager, PluginNoteAPI} from 'sn-plugin-lib';
import type {Point, Rect, Size} from './geometry';
import {ELEMENT_STROKE, elementKind, freehandStroke, inkStrokes, shapeStroke, type ShapeGeometry} from './outline';
import {
  AWAKE_RELEASED_LINE,
  NEARBY_NOT_PUT_BACK,
  NO_LAYERS_MESSAGE,
  userError,
  boundsOfMarks,
  boxFor,
  copiesMovedLeft,
  marksMovedLeft,
  placedShare,
  stickerShift,
  lassoBox,
  pickableLayers,
  sameBox,
  type UndoWay,
  SLEEP_TICK_MS,
  layerNotOpenMessage,
  LEFT_ON_LAYER_SENTENCE,
  asksAgain,
  awakeAskedLine,
  awakeFailedLine,
  awakeReleaseFailedLine,
  awakeSince,
  holdMs,
  holdPattern,
  type AwakeNews,
  drawShareAfter,
  insertCalls,
  sleepLine,
  startSleepClock,
  tickSleepClock,
  type ClockMark,
  RECOGNITION_NOTE_ERROR_CODE,
  countToneTags,
  isNoteFile,
  isToneElement,
  isToneStroke,
  heldVerdict,
  lassoRectForArea,
  lassoVerdict,
  markCopyOf,
  compareStrokes,
  strokesByNumber,
  withListedPoints,
  PEN_STROKE_COPY,
  outlineLayersOf,
  replaceRule,
  drawnGroups,
  elementKinds,
  penWidthFor,
  layerFailedMessage,
  resolveLayerChoice,
  stepLabel,
  toneElementsToRemove,
  type DrawAs,
  type ColouredElement,
  type DrawnElement,
  type FillGroup,
  type FillReport,
  type FillStage,
  type HeldVerdict,
  MAX_CHECKED_RUNS,
  markPrintOf,
  numberRuns,
  sameMark,
  type MarkPrint,
  type Layer,
  type LayerChoice,
  type MarkCopy,
  type LassoVerdict,
  type OldTone,
  type PageElement,
  type ReplaceRule,
  DRAW_AS,
  drawSeconds,
  fallbackKinds,
} from './plan';
import {newFillId, readTag, writeTag} from './tag';
import {usableStrokes, type NativeEdgeAnswer, type NativeEdgeBandAnswer, type NativeEdgeLinesRequest, type NativeGrid, type NativeInside, type NativeToneAnswer, type NativeToneRequest, type OutlineStroke, type Region} from './tone';
import type {NativePictures, PictureAnswer, PictureMarks, PicturePart} from './plan';

/** 10 is the technical pen (fineliner). */
export const PEN_TYPE_TECHNICAL = 10;

/** Every line this file writes to the device log starts with this, so a slow fill can be traced over USB. */
export const LOG_PREFIX = 'TFTIME';

type ApiResponse<T> = {success: boolean; result?: T; error?: {code?: number; message?: string}};

export type PageInfo = {filePath: string; page: number; size: Size};

/** Permission names; each must also be listed under "uses-permissions" in PluginConfig.json. */
export const FILE_READ = 'plugin.permission.FILE:READ';
export const FILE_WRITE = 'plugin.permission.FILE:WRITE';

const WHY: Record<string, string> = {
  [FILE_READ]: 'Tone Fill reads the lassoed outline, the page size and the layers of the open note.',
  [FILE_WRITE]: 'Tone Fill adds tone to the open note.',
};

/** Writes one line to the device log (logcat, tag ReactNativeJS). */
export function logLine(text: string): void {
  console.log(LOG_PREFIX + ' ' + text);
}

/** The version of the Kotlin module (android .../ToneFillNative.kt, VERSION) this plugin's code reads the answers of. */
export const NATIVE_VERSION = 9;

/** The module whose version was read, so the version is asked once. */
let nativeChecked: unknown = null;

/** The strokes as the module takes them: x and y of every point, how many points each stroke has, each stroke's width. */
function flatStrokes(strokes: OutlineStroke[]): {points: number[]; counts: number[]; widths: number[]} {
  const points: number[] = [];
  const counts: number[] = [];
  const widths: number[] = [];
  for (const s of usableStrokes(strokes)) {
    for (const p of s.points) {
      points.push(p.x, p.y);
    }
    counts.push(s.points.length);
    widths.push(s.widthPx);
  }
  return {points, counts, widths};
}

/**
 * The Kotlin module of this plugin (ToneFillGrid), after its version has been checked. Rejects, with the reason in the
 * message, when the plugin host did not load the module or loaded one of another version.
 */
async function readNativeModule() {
  const mod = NativeModules.ToneFillGrid;
  if (!mod) {
    throw new Error('the plugin host did not load the module ToneFillGrid');
  }
  if (nativeChecked !== mod) {
    const version = await mod.version();
    if (version !== NATIVE_VERSION) {
      throw new Error(`the module is version ${version}, this plugin reads version ${NATIVE_VERSION}`);
    }
    nativeChecked = mod;
  }
  return mod;
}

/** The module's two calls for the pictures of the Sample row (plan.ts createPictureMaker). */
export async function readNativePictures(): Promise<NativePictures> {
  const mod = await readNativeModule();
  return {
    keepMarks: (m: PictureMarks): Promise<number> => mod.keepMarks(m.points, m.counts, m.widths, m.layers),
    drawPart: (id: number, part: PicturePart): Promise<PictureAnswer> => mod.drawPart(id, part),
  };
}

/**
 * The module's searches for the screen's work. When it rejects, the screen works in JavaScript and writes the reason to
 * the device log (plan.ts bringUpToDateLater). Each call of the returned object runs on a thread of the module's own and
 * rejects when the module throws.
 */
export async function readNativeGrid(): Promise<NativeGrid> {
  const mod = await readNativeModule();
  return {
    findInside: (strokes, page, opts): Promise<NativeInside> => {
      const s = flatStrokes(strokes);
      return mod.findInside(s.points, s.counts, s.widths, page.width, page.height, opts.closeGaps, opts.inner);
    },
    toneLines: (areaId: number, request: NativeToneRequest): Promise<NativeToneAnswer> => {
      // The module takes one flat map: the options and their fade beside the rest.
      const {options, ...rest} = request;
      const {pattern, angle, density, size, hand, towardLight, fade} = options;
      return mod.toneLines(areaId, {
        ...rest,
        pattern,
        angle,
        density,
        size,
        hand: hand ?? 'even',
        towardLight: towardLight ?? 'stops',
        shape: fade.shape,
        direction: fade.direction,
        toward: fade.toward,
        to: fade.to,
        ...(fade.profile ? {profile: fade.profile} : {}),
      });
    },
    findEdge: (strokes, page, opts): Promise<NativeEdgeAnswer> => {
      const s = flatStrokes(strokes);
      return mod.findEdge(s.points, s.counts, s.widths, page.width, page.height, opts.light, opts.shadow, opts.width, opts.closeGaps);
    },
    bandCells: (id, underInk, boundary, core): Promise<NativeEdgeBandAnswer> => mod.bandCells(id, underInk, boundary, core),
    edgeLines: (bandId: number, request: NativeEdgeLinesRequest): Promise<NativeToneAnswer> => {
      // The module takes one flat map, as for toneLines.
      const {options, ...rest} = request;
      const {pattern, angle, density, size, hand, towardLight} = options;
      return mod.edgeLines(bandId, {...rest, pattern, angle, density, size, hand: hand ?? 'even', towardLight: towardLight ?? 'stops'});
    },
  };
}

/** Runs one step and writes how long it took to the device log. */
export async function timed<T>(label: string, run: () => Promise<T>): Promise<T> {
  const t = Date.now();
  try {
    return await run();
  } finally {
    logLine(label + ' ' + (Date.now() - t) + ' ms');
  }
}

/**
 * Makes sure the plugin holds a permission. The device refuses read and write calls until the plugin has it.
 * If it is missing, this shows the device's "Don't allow / Allow this time only / Always allow" dialog: 1 and 2 grant it,
 * 0 and -1 (cancelled) do not. "Allow this time only" ends when the plugin closes, so this runs before every use.
 */
export async function ensurePermission(permission: string): Promise<void> {
  const has = (await PluginManager.hasPermission(permission)) as number;
  if (has > 0) {
    return;
  }
  const choice = (await PluginManager.requestPermission(permission, WHY[permission])) as number;
  if (!(choice > 0)) {
    throw new Error(`Permission ${permission} was not granted.`);
  }
}

/** Reads the open file, its current page and that page's size in pixels. */
export async function readCurrentPage(): Promise<PageInfo> {
  await ensurePermission(FILE_READ);
  const pathRes = (await PluginCommAPI.getCurrentFilePath()) as ApiResponse<string>;
  if (!pathRes?.success || !pathRes.result) {
    throw new Error('getCurrentFilePath failed: ' + describeError(pathRes));
  }
  const pageRes = (await PluginCommAPI.getCurrentPageNum()) as ApiResponse<number>;
  if (!pageRes?.success || typeof pageRes.result !== 'number') {
    throw new Error('getCurrentPageNum failed: ' + describeError(pageRes));
  }
  const sizeRes = (await PluginFileAPI.getPageSize(pathRes.result, pageRes.result)) as ApiResponse<Size>;
  if (!sizeRes?.success || !sizeRes.result) {
    throw new Error('getPageSize failed: ' + describeError(sizeRes));
  }
  return {filePath: pathRes.result, page: pageRes.result, size: sizeRes.result};
}

/** Closes the plugin's screen. The device removes the lasso itself. */
export async function closeScreen(): Promise<void> {
  await PluginManager.closePluginView();
}

/** Opens the plugin's screen again after it was closed; false when the Supernote does not. */
export async function showScreen(): Promise<boolean> {
  try {
    const shown = (await PluginManager.showPluginView()) === true;
    logLine('dialog: showPluginView answered ' + shown);
    return shown;
  } catch (e) {
    logLine('dialog: showPluginView failed: ' + messageOf(e));
    return false;
  }
}

/**
 * The Supernote's own dialog over the note: true for the word at the right, false for the one at the left, null when it
 * could not be shown. A tap beside the dialog does nothing, so the answer can come much later.
 */
export async function askUnfinished(text: string, close: string, openAgain: string): Promise<boolean | null> {
  logLine('dialog: asking: ' + text);
  try {
    const answer: unknown = await NativeUIUtils.showRattaDialog(text, close, openAgain, false);
    logLine('dialog: answered ' + String(answer));
    return typeof answer === 'boolean' ? answer : null;
  } catch (e) {
    logLine('dialog: could not be shown: ' + messageOf(e));
    return null;
  }
}

/** Saves the open note, so file calls see what is on the page. Stops with a clear error when the save fails. */
export async function saveNote(): Promise<void> {
  const saved = (await PluginNoteAPI.saveCurrentNote()) as ApiResponse<boolean>;
  if (!saved?.success || saved.result === false) {
    throw new Error('Could not save the note first, so nothing was drawn. ' + describeError(saved));
  }
}

/** A real-time recognition note has no layers; the device refuses getLayers on it with code 804. */
function isRecognitionNote(res: ApiResponse<unknown> | null | undefined): boolean {
  return !!res && !res.success && Number(res.error?.code) === RECOGNITION_NOTE_ERROR_CODE;
}

/**
 * The page's layers, background included, for the layer row. A real-time recognition note gives an empty list.
 * Saves the note first so the file matches the screen; a failed save does not stop the read.
 */
export async function readLayers(page: PageInfo): Promise<Layer[]> {
  if (!isNoteFile(page.filePath)) {
    throw new Error('Tone Fill works in notes only.');
  }
  try {
    await saveNote();
  } catch {
    // read what the file holds
  }
  const res = (await PluginFileAPI.getLayers(page.filePath, page.page)) as ApiResponse<Layer[]>;
  if (isRecognitionNote(res)) {
    return [];
  }
  if (!res?.success || !Array.isArray(res.result)) {
    throw new Error('getLayers failed: ' + describeError(res));
  }
  return res.result;
}

// ---- The lassoed outline ----------------------------------------------------------------------------------------------

/**
 * The lassoed lines as outline lines. `shapesOnly` is true when the handwriting could not be read and only shapes were used.
 * `layers` holds the layer numbers the outline's elements are on, or null when one is not known (always with `shapesOnly`).
 * `unread` counts the selected lines that could not be read, so the screen can say that the outline misses them.
 */
export type LassoOutline = {strokes: OutlineStroke[]; shapesOnly: boolean; layers: number[] | null; unread: number};

/** One lassoed element as the device gives it. `userData` is a tone tag (src/tag.ts) on a mark the plugin drew. */
type LassoElement = {type?: any; geometry?: any; userData?: unknown; [field: string]: any};

/**
 * One lassoed element as outline lines. `from` says what they were read from: 'ink' for a partly erased stroke, which has
 * no points and gives the outline of its ink instead. `why` is set when a line of the drawing could not be read.
 */
type ElementLines = {strokes: OutlineStroke[]; from: 'points' | 'ink'; why: string | null};

/** A list of the library, which gives its entries a range at a time. Its size is -1 when it is empty. */
type ListAccessor = {size: () => Promise<number>; getRange: (start: number, count: number) => Promise<unknown[]>};
const isList = (acc: any): acc is ListAccessor => !!acc && typeof acc.size === 'function' && typeof acc.getRange === 'function';

/** Reads one lassoed element. An element that is no line, such as a text box or a single dot, gives no lines and no `why`. */
async function elementLines(el: LassoElement): Promise<ElementLines> {
  const kind = elementKind(el);
  if (kind === 'skip') {
    return {strokes: [], from: 'points', why: null};
  }
  if (kind === 'shape') {
    const shape = shapeStroke(el.geometry as ShapeGeometry, el.thickness);
    return {strokes: shape ? [shape] : [], from: 'points', why: shape ? null : `a shape of type ${el.geometry?.type} without usable points`};
  }
  const points = el?.stroke?.points;
  const n = isList(points) ? await points.size() : 0;
  if (n === 1) {
    return {strokes: [], from: 'points', why: null};
  }
  if (n > 1) {
    const stroke = freehandStroke(await points.getRange(0, n), el.thickness);
    return {strokes: stroke ? [stroke] : [], from: 'points', why: stroke ? null : `a stroke with ${n} points, none usable`};
  }
  const rings = isList(el.contoursSrc) ? await el.contoursSrc.size() : 0;
  const strokes = rings > 0 ? inkStrokes(await el.contoursSrc.getRange(0, rings), el.thickness) : [];
  return {strokes, from: 'ink', why: strokes.length > 0 ? null : `a stroke without points and with ${Math.max(0, rings)} ink outlines`};
}

/**
 * Releases the device's copy of each element's points. An element with a recycle of its own is asked; the elements the
 * library's createElement and reads give are plain objects without one, so they are released by their uuid. It never throws.
 */
async function recycleAll(elements: unknown[]): Promise<void> {
  for (const el of elements as ({recycle?: unknown; uuid?: unknown} | null | undefined)[]) {
    try {
      if (typeof el?.recycle === 'function') {
        await el.recycle.call(el);
      } else if (typeof el?.uuid === 'string' && el.uuid) {
        PluginCommAPI.recycleElement(el.uuid);
      }
    } catch {
      // nothing more to free
    }
  }
}

/**
 * Reads the lassoed handwriting and shapes as outline lines.
 * It asks for the lassoed elements first. A freehand stroke gives its points; a shape gives its edge. A stroke that was
 * partly erased has no points and is read from the outline of its ink (TASK-0075).
 * Marks the plugin drew (tagged `tf1|...`, or the old `tone-fill`) are skipped, so old tone caught by the lasso is never read as outline.
 * When every lassoed element is such a mark, there is no outline and the result is empty.
 * When the call fails, or gives no usable line, it reads the lassoed shapes alone and says so with `shapesOnly`.
 * Shapes read that way carry no tag, so old tone on the outline's layer counts as outline in that case.
 * The element count, how many were skipped as tone, the first element's fields and every line left out go to the device log.
 */
export async function readLassoOutline(): Promise<LassoOutline> {
  await ensurePermission(FILE_READ);
  const strokes: OutlineStroke[] = [];
  let onlyTone = false;
  let layers: number[] | null = null;
  let unread = 0;
  try {
    const res = (await timed('lasso: getLassoElements', () => PluginCommAPI.getLassoElements())) as ApiResponse<LassoElement[]>;
    if (!res?.success || !Array.isArray(res.result)) {
      logLine('lasso: getLassoElements failed: ' + describeError(res));
    } else {
      const elements = res.result;
      const outline = elements.filter(el => !isToneElement(el));
      const skipped = elements.length - outline.length;
      onlyTone = elements.length > 0 && outline.length === 0;
      layers = outlineLayersOf(outline);
      const first = elements[0];
      logLine(
        `lasso: ${elements.length} elements, ${skipped} skipped as tone; first: type ${first?.type}, fields ${first ? Object.keys(first).join(',') : 'none'}`,
      );
      let fromInk = 0;
      const startedAt = Date.now();
      try {
        for (const el of outline) {
          try {
            const read = await elementLines(el);
            strokes.push(...read.strokes);
            if (read.from === 'ink' && read.strokes.length > 0) {
              fromInk++;
            }
            if (read.why !== null) {
              unread++;
              logLine(`lasso: left out element ${el.numInPage}: ${read.why}`);
            }
          } catch (e) {
            unread++;
            logLine(`lasso: left out element ${el?.numInPage}: ${(e as Error).message}`);
          }
        }
      } finally {
        await recycleAll(elements);
      }
      logLine(`lasso: ${strokes.length} outline lines, ${strokes.reduce((n, s) => n + s.points.length, 0)} points, on layers ${layers ? layers.join(',') : 'unknown'}; ${fromInk} partly erased, ${unread} left out, read in ${Date.now() - startedAt} ms`);
    }
  } catch (e) {
    logLine('lasso: getLassoElements threw: ' + (e as Error).message);
  }
  if (strokes.length > 0) {
    return {strokes, shapesOnly: false, layers, unread};
  }
  if (onlyTone) {
    // The shapes call would give the same tone lines back with no tag, and they would be read as outline.
    logLine('lasso: every lassoed element is tone the plugin drew; no outline');
    return {strokes: [], shapesOnly: false, layers: null, unread};
  }
  const geo = (await timed('lasso: getLassoGeometries', () => PluginCommAPI.getLassoGeometries())) as ApiResponse<ShapeGeometry[]>;
  if (!geo?.success) {
    throw new Error('getLassoGeometries failed: ' + describeError(geo));
  }
  const shapes = Array.isArray(geo.result) ? geo.result : [];
  const fromShapes = shapes.map(g => shapeStroke(g)).filter((s): s is OutlineStroke => s !== null);
  logLine(`lasso: fell back to ${shapes.length} shapes, ${fromShapes.length} outline lines`);
  return {strokes: fromShapes, shapesOnly: true, layers: null, unread};
}

// ---- Drawing the tone -------------------------------------------------------------------------------------------------

/** Who hears about each step of a fill: the screen, to show what is happening. `fraction` is the share of the step done, when known. */
type ProgressListener = (stage: FillStage, label: string, fraction?: number) => void;
let progressListener: ProgressListener | null = null;

/** Sets the one listener for fill progress; null removes it. */
export function setProgressListener(listener: ProgressListener | null): void {
  progressListener = listener;
}

function say(stage: FillStage, count: number, fraction?: number): void {
  progressListener?.(stage, stepLabel(stage, count), fraction);
}

// ---- Keeping the tablet awake during a fill ---------------------------------------------------------------------------

/** Who hears whether the tablet is held awake: the screen, to show or hide the sleep notice (sleepNoticeShown). */
type AwakeListener = (news: AwakeNews) => void;
let awakeListener: AwakeListener | null = null;

/** Sets the one listener for news about keeping the tablet awake; null removes it. */
export function setAwakeListener(listener: AwakeListener | null): void {
  awakeListener = listener;
}

/**
 * True once the fill's clock noticed a sleep while the vibration service held the tablet awake: the hold does not work
 * on this tablet. It stays true until the plugin's code is loaded again.
 */
let sleptWhileHeld = false;

/** The message of a thrown value. */
function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * Asks the tablet's vibration service to play a pattern that waits `ms` and then vibrates 1 ms; the service holds the
 * tablet awake while the pattern plays. Gives true when the call did not throw. Never throws: the host may not offer the
 * vibration module, and a failure here must not fail the fill.
 */
function askToStayAwake(ms: number): boolean {
  try {
    Vibration.vibrate(holdPattern(ms));
  } catch (e) {
    logLine(awakeFailedLine(messageOf(e)));
    return false;
  }
  logLine(awakeAskedLine(ms));
  return true;
}

/** Stops the pattern, so the tablet may sleep again. Never throws. */
function letTabletSleep(): void {
  try {
    Vibration.cancel();
  } catch (e) {
    logLine(awakeReleaseFailedLine(messageOf(e)));
    return;
  }
  logLine(AWAKE_RELEASED_LINE);
}

/**
 * The shape the SDK takes for one shape element, drawn with the technical pen: a straight line from a to b, or a polygon
 * through its points (`GEO_polygon`).
 */
function markGeometry(mark: DrawnElement, penColor: number) {
  return {
    showLassoAfterInsert: false,
    penColor,
    penType: PEN_TYPE_TECHNICAL,
    penWidth: penWidthFor(mark.widthPx),
    type: mark.kind === 'line' ? 'straightLine' : 'GEO_polygon',
    points:
      mark.kind === 'line'
        ? [
            {x: mark.a.x, y: mark.a.y},
            {x: mark.b.x, y: mark.b.y},
          ]
        : mark.points.map(p => ({x: p.x, y: p.y})),
    ellipseCenterPoint: null,
    ellipseMajorAxisRadius: 0,
    ellipseMinorAxisRadius: 0,
    ellipseAngle: 0,
  };
}

/** How many pen strokes are made at the same time. Each is four device calls. */
const STROKES_MADE_AT_ONCE = 25;

/** What a call came to, once it has ended. */
const settle = <T>(call: Promise<T>) =>
  call.then(
    value => ({ok: true as const, value}),
    (error: unknown) => ({ok: false as const, error}),
  );

/**
 * Makes one element per item, and gives them in the order of the items. Items `sideBySide` says yes to are made up to
 * STROKES_MADE_AT_ONCE at the same time; any other item is made by itself. When one fails, the calls still running are
 * waited for, every element made is released, and `failure` names the error from the first item that failed.
 */
async function makeInOrder<T>(
  items: T[],
  sideBySide: (item: T) => boolean,
  make: (item: T) => Promise<Record<string, unknown>>,
  failure: (at: number, error: unknown) => unknown,
  onMade: () => void = () => {},
): Promise<Record<string, unknown>[]> {
  const elements: Record<string, unknown>[] = [];
  for (let at = 0; at < items.length; ) {
    let end = at + 1;
    if (sideBySide(items[at])) {
      while (end < items.length && end - at < STROKES_MADE_AT_ONCE && sideBySide(items[end])) {
        end++;
      }
    }
    const made = await Promise.all(
      items.slice(at, end).map(item =>
        settle(
          (async () => {
            const el = await make(item);
            elements.push(el);
            onMade();
            return el;
          })(),
        ),
      ),
    );
    const bad = made.findIndex(m => !m.ok);
    const first = made[bad];
    if (first && !first.ok) {
      await recycleAll(elements);
      throw failure(at + bad, first.error);
    }
    // They were pushed as they became ready; put them back in the order of the items.
    elements.splice(at, end - at, ...made.map(m => (m as {value: Record<string, unknown>}).value));
    at = end;
  }
  return elements;
}

/** What one pen-stroke mark is made from. */
function strokeOf(mark: ColouredElement & {element: {kind: 'stroke'}}, fillId: string): PenStroke {
  const {points, widthPx} = mark.element;
  return {points, penWidth: penWidthFor(widthPx), penColor: mark.penColor, penType: PEN_TYPE_TECHNICAL, userData: writeTag({fillId, part: mark.part})};
}

const isStrokeMark = (mark: ColouredElement): mark is ColouredElement & {element: {kind: 'stroke'}} => mark.element.kind === 'stroke';

/**
 * Builds one element per mark, in the mark's own pen colour and with the tag: a pen stroke (makePenStroke), or a shape
 * element (700) that is a straight line or a polygon. `createElement` answers {success, result: Element}; the element is
 * the result. Pen strokes are made side by side (makeInOrder). When the device refuses a mark, the elements made are
 * released and it throws, saying how many marks were made before the refused one.
 */
async function makeElements(marks: ColouredElement[], pageNum: number, layerId: number, fillId: string): Promise<Record<string, unknown>[]> {
  let done = 0;
  let shown = -1;
  return makeInOrder(
    marks,
    isStrokeMark,
    async mark => {
      if (isStrokeMark(mark)) {
        return makePenStroke(strokeOf(mark, fillId), pageNum, layerId);
      }
      const drawn = mark.element as DrawnElement;
      const userData = writeTag({fillId, part: mark.part});
      const created = (await PluginCommAPI.createElement(700)) as ApiResponse<Record<string, unknown>>;
      if (!created?.success || !created.result) {
        throw new Error('createElement failed: ' + describeError(created));
      }
      const el = created.result;
      el.pageNum = pageNum;
      el.layerNum = layerId;
      el.geometry = markGeometry(drawn, mark.penColor);
      el.userData = userData;
      return el;
    },
    (at, e) => new Error(`making the marks failed after ${at} of ${marks.length}: ${messageOf(e)}`),
    () => {
      // The screen hears about every twentieth of the work, so it does not redraw for every mark.
      const share = ++done / marks.length;
      if (Math.floor(share * 20) !== shown) {
        shown = Math.floor(share * 20);
        say('make', marks.length, share);
      }
    },
  );
}

/** The pressure every point of a pen stroke the plugin makes is given. */
const STROKE_PRESSURE = 1500;

/** Everything a pen stroke is made from: its path, its width in pen units, its pen and its tag. */
type PenStroke = {points: Point[]; penWidth: number; penColor: number; penType: number; userData: string};

/**
 * Everything that is set on a new pen stroke, the same for both ways of making it: this file sets it (makePenStroke), or
 * the plugin's Kotlin does (ToneFillHostLibrary.makeStrokes). It is the one place that says what a stroke is. The box of the points goes into `recognizeResult`, which
 * the Supernote keeps as sent. The points are not rounded: the library cuts them to whole pixels itself.
 */
function strokeSpec(look: PenStroke, pageNum: number, layerId: number) {
  const xs = look.points.map(p => p.x);
  const ys = look.points.map(p => p.y);
  return {
    pageNum,
    layerNum: layerId,
    thickness: look.penWidth,
    penType: look.penType,
    penColor: look.penColor,
    userData: look.userData,
    recognizeResult: {
      predict_name: 'others',
      up_left_point_x: Math.min(...xs),
      up_left_point_y: Math.min(...ys),
      down_right_point_x: Math.max(...xs),
      down_right_point_y: Math.max(...ys),
    },
    points: look.points.map(p => ({x: p.x, y: p.y})),
    pressures: look.points.map(() => STROKE_PRESSURE),
    flagDraw: look.points.map(() => true),
  };
}

/**
 * Builds one pen stroke (element type 0, the kind the pen writes) on the given page and layer (strokeSpec). A new
 * stroke's lists are empty, so each setRange takes the places 0 to -1; the three do not wait for each other. Throws when
 * the element or one of its lists is refused; the element is released then, after all three calls have ended.
 */
async function makePenStroke(look: PenStroke, pageNum: number, layerId: number): Promise<Record<string, unknown>> {
  const created = (await PluginCommAPI.createElement(ELEMENT_STROKE)) as ApiResponse<Record<string, any>>;
  if (!created?.success || !created.result) {
    throw new Error('createElement failed for a pen stroke: ' + describeError(created));
  }
  const el = created.result;
  try {
    const spec = strokeSpec(look, pageNum, layerId);
    el.pageNum = spec.pageNum;
    el.layerNum = spec.layerNum;
    el.thickness = spec.thickness;
    el.stroke.penType = spec.penType;
    el.stroke.penColor = spec.penColor;
    el.userData = spec.userData;
    el.recognizeResult = {...el.recognizeResult, ...spec.recognizeResult};
    const names = ['points', 'pressures', 'flagDraw'] as const;
    const written = await Promise.all(names.map(name => settle((async () => el.stroke[name].setRange(0, -1, spec[name]))())));
    written.forEach((w, i) => {
      if (!w.ok) {
        throw w.error;
      }
      if (w.value !== true) {
        throw new Error('setRange of ' + names[i] + ' failed for a pen stroke');
      }
    });
  } catch (e) {
    await recycleAll([el]);
    throw e;
  }
  return el;
}

// ---- The plugin's Kotlin calls the library (TASK-0080) -----------------------------------------------------------------

/** How many strokes one call of the plugin's Kotlin makes. Its thread is free between two calls. */
export const KOTLIN_GROUP = 100;

/** The elements the plugin's Kotlin keeps for a fill. */
type KeptStrokes = {fill: string; count: number};

/** The times Kotlin gives with each answer. */
type KotlinTimes = {libraryMs: number; kotlinMs: number};

const kotlinTimes = (took: number, {libraryMs, kotlinMs}: KotlinTimes) =>
  `${took} ms (library calls ${Math.round(libraryMs)} ms, in Kotlin ${Math.round(kotlinMs)} ms)`;

/** The last fill made through Kotlin since the plugin started, until a Replace has counted its marks. */
let lastKotlinFill: {fillId: string; marks: number; filePath: string; page: number} | null = null;

/** As after a start of the plugin, for the tests. */
export function forgetKotlinFill(): void {
  lastKotlinFill = null;
  lastHeldStrokes = null;
}

/**
 * The nearby pen strokes that the last fill put back as the lasso held them (TASK-0091), until a Replace on their page
 * has looked for them. Kept since the plugin started.
 */
let lastHeldStrokes: {strokes: MarkCopy[]; filePath: string; page: number} | null = null;

/**
 * How many of those strokes Replace finds unchanged among the items it has read. It makes no device call, and it never
 * stops a fill. A stroke outside the lasso is not held, so it counts as missing there.
 */
function checkHeldStrokes(items: unknown[], from: 'lasso' | 'page', page: {filePath: string; page: number}): void {
  const last = lastHeldStrokes;
  if (!last || last.filePath !== page.filePath || last.page !== page.page) {
    return;
  }
  lastHeldStrokes = null;
  try {
    const {unchanged, missing, differ} = compareStrokes(last.strokes, items);
    const where = from === 'lasso' ? 'among what the lasso held' : 'on the whole page';
    logLine(`replace: of the ${last.strokes.length} nearby strokes that went back as held, ${unchanged} unchanged, ${missing} missing, ${differ} different, ${where}`);
  } catch (e) {
    logLine('replace: the nearby strokes that went back as held could not be checked: ' + messageOf(e));
  }
}

/**
 * A held pen stroke as it goes into the sticker: the same element and `uuid`, so the same lists, on the sticker's layer
 * and page. The points the plugin put on it (`strokePoints`) are no field of the library's and are left off. The element
 * itself is not changed, also not by the library's check, which deletes null fields from what it is given.
 */
function asStickerStroke(held: Record<string, unknown>, pageNum: number): Record<string, unknown> {
  const element = {...held};
  delete element.strokePoints;
  return {...element, stroke: {...(held.stroke as object)}, pageNum, layerNum: STICKER_LAYER};
}

/** Releases what Kotlin keeps for a fill. Never throws: without the module there is nothing kept. */
async function releaseKotlin(fill: string): Promise<void> {
  try {
    await NativeModules.ToneFillGrid.releaseStrokes(fill);
  } catch {
    // nothing more to free
  }
}

/**
 * Has Kotlin make the elements of the marks and keep them, a group at a time. Null when the marks are not all pen strokes,
 * or when Kotlin could not make them; the device log then says why, and nothing is left behind.
 */
async function makeThroughKotlin(marks: ColouredElement[], pageNum: number, layerId: number, fillId: string): Promise<KeptStrokes | null> {
  const strokeMarks = marks.filter(isStrokeMark);
  if (marks.length === 0 || strokeMarks.length !== marks.length) {
    return null;
  }
  try {
    const mod = await readNativeModule();
    const started = Date.now();
    const times = {libraryMs: 0, kotlinMs: 0};
    for (let from = 0; from < marks.length; from += KOTLIN_GROUP) {
      const strokes = strokeMarks.slice(from, from + KOTLIN_GROUP).map(mark => strokeSpec(strokeOf(mark, fillId), pageNum, layerId));
      const answer = (await mod.makeStrokes({fill: fillId, from, strokes})) as {count: number} & KotlinTimes;
      const made = from + strokes.length;
      if (answer.count !== made) {
        throw new Error(`Kotlin keeps ${answer.count} strokes after ${made}`);
      }
      times.libraryMs += answer.libraryMs;
      times.kotlinMs += answer.kotlinMs;
      say('make', marks.length, made / marks.length);
    }
    logLine(`made ${marks.length} pen strokes through Kotlin in ${kotlinTimes(Date.now() - started, times)}`);
    return {fill: fillId, count: marks.length};
  } catch (e) {
    await releaseKotlin(fillId);
    logLine(`fill: the strokes are not made through Kotlin (${messageOf(e)}); JavaScript makes them`);
    return null;
  }
}

/** What writeSticker asks: Kotlin writes the elements it keeps, and then `extra`, to the sticker file. */
const convertThroughKotlin = (kept: KeptStrokes, extra: Record<string, unknown>[]) => async (machineType: number, stickerPath: string) => {
  const started = Date.now();
  const answer = (await NativeModules.ToneFillGrid.writeSticker({...kept, machineType, stickerPath, extra})) as ApiResponse<boolean> & KotlinTimes;
  if (answer?.success && answer.result !== false) {
    logLine(`made the sticker of ${kept.count + extra.length} marks through Kotlin in ${kotlinTimes(Date.now() - started, answer)}`);
  }
  return answer;
};

/**
 * How many marks of the last fill made through Kotlin Replace finds by their tag, among the items it has at hand: what
 * the lasso held, or the whole page. Marks outside the lasso are not held, so a low count there says nothing by itself.
 */
function countKotlinFill(items: unknown[], from: 'lasso' | 'page', page: {filePath: string; page: number}): void {
  const last = lastKotlinFill;
  if (!last || last.filePath !== page.filePath || last.page !== page.page) {
    return;
  }
  lastKotlinFill = null;
  const found = items.filter(el => readTag((el as {userData?: unknown} | null)?.userData)?.fillId === last.fillId).length;
  const where = from === 'lasso' ? 'among what the lasso held (marks of that fill outside the lasso are not counted)' : 'on the whole page';
  logLine(`replace: finds ${found} of the ${last.marks} marks of fill ${last.fillId}, made through Kotlin, by their tag, ${where}`);
}

/** How many pen strokes are read at the same time. Each is two device calls. */
const STROKE_READS_AT_ONCE = 25;

/**
 * Reads the points of each pen stroke of Tone Fill's tone on the layer. The strokes come from the page listing or from
 * the lasso. The points are put on the element as plain data (`strokePoints`). No other stroke is read, so handwriting
 * costs nothing. A stroke stays without points when it has none or they cannot be read whole.
 */
async function readStrokePoints(listed: PageElement[], layerId: number): Promise<void> {
  const strokes = listed.filter(el => el?.layerNum === layerId && isToneStroke(el)) as (PageElement & {stroke?: any})[];
  const started = Date.now();
  let read = 0;
  for (let i = 0; i < strokes.length; i += STROKE_READS_AT_ONCE) {
    await Promise.all(
      strokes.slice(i, i + STROKE_READS_AT_ONCE).map(async el => {
        try {
          const acc = el.stroke?.points;
          const n = (await acc.size()) as number;
          if (!(n > 0)) {
            return;
          }
          const points = (await acc.getRange(0, n)) as Point[];
          if (points.length === n) {
            el.strokePoints = points.map(p => ({x: p.x, y: p.y}));
            read++;
          }
        } catch (e) {
          logLine('replace: could not read a pen stroke: ' + messageOf(e));
        }
      }),
    );
  }
  logLine(`replace: points of ${read} pen strokes of tone read, ${strokes.length - read} without points, in ${Date.now() - started} ms`);
}

/**
 * Asks the note's file, by page number, for the first and last mark of every run of old numbers, and compares each with
 * what the lasso held. Page numbers go in order, so when both ends of a run are the same marks, those between are too.
 * Null when all agree; else why not. It changes nothing, and releases every element it was given.
 */
async function checkOldNumbers(page: {filePath: string; page: number}, old: MarkPrint[], layerId: number): Promise<string | null> {
  const runs = numberRuns(old.map(print => print.num));
  if (runs.length > MAX_CHECKED_RUNS) {
    return `the ${old.length} old marks are in ${runs.length} runs of numbers, more than ${MAX_CHECKED_RUNS}`;
  }
  const prints = new Map(old.map(print => [print.num, print]));
  const nums = runs.flatMap(run => (run.from === run.to ? [run.from] : [run.from, run.to]));
  const got: PageElement[] = [];
  try {
    for (const num of nums) {
      const res = (await PluginFileAPI.getElement(page.filePath, page.page, num)) as ApiResponse<PageElement>;
      if (!res?.success || !res.result) {
        return 'getElement ' + num + ': ' + describeError(res);
      }
      got.push(res.result);
    }
    await readStrokePoints(got, layerId);
    for (let i = 0; i < nums.length; i++) {
      const print = markPrintOf(got[i]);
      if (!print || !sameMark(print, prints.get(nums[i])!)) {
        return 'mark ' + nums[i] + " in the note's file is not the one the lasso held";
      }
    }
    return null;
  } catch (e) {
    return 'getElement: ' + messageOf(e);
  } finally {
    await recycleAll(got);
  }
}

/**
 * Builds one element for each copied mark of a neighbouring fill. A copy is what the mark was, a shape or a pen stroke.
 * It has the same points, pen, colour, width and tag, and is put on the given layer. For a sticker that is the main layer
 * (STICKER_LAYER). For marks inserted through the note's file it is the tone's layer.
 */
async function makeCopies(copies: MarkCopy[], pageNum: number, layerId: number): Promise<Record<string, unknown>[]> {
  return makeInOrder(
    copies,
    copy => copy.type === PEN_STROKE_COPY,
    async copy => {
      if (copy.type === PEN_STROKE_COPY) {
        return makePenStroke(copy, pageNum, layerId);
      }
      const created = (await PluginCommAPI.createElement(700)) as ApiResponse<Record<string, unknown>>;
      if (!created?.success || !created.result) {
        throw new Error('createElement failed for a copied mark: ' + describeError(created));
      }
      const el = created.result;
      el.pageNum = pageNum;
      el.layerNum = layerId;
      el.geometry = {
        showLassoAfterInsert: false,
        penColor: copy.penColor,
        penType: copy.penType,
        penWidth: copy.penWidth,
        type: copy.type,
        points: copy.points.map(p => ({x: p.x, y: p.y})),
        ellipseCenterPoint: null,
        ellipseMajorAxisRadius: 0,
        ellipseMinorAxisRadius: 0,
        ellipseAngle: 0,
      };
      el.userData = copy.userData;
      return el;
    },
    (_at, e) => e,
  );
}

/** The steps a sleep line in the device log names: the steps of the progress bar, making the layer, and the reload at the end. */
type ClockStep = FillStage | 'layer' | 'reload';

/**
 * The fill's clock. It ticks every second from the start of a fill to its end and notices when the tablet slept
 * (`tickSleepClock`); each sleep writes one line to the device log, "sleep: <n> s asleep during <step>". While the marks
 * are drawn, each tick moves the drawing step of the progress bar by the time the tablet was awake.
 * It also holds the tablet awake: it asks the vibration service for a pattern of `holdForMs` when it starts, asks
 * again when less than HOLD_REARM_MS of the pattern is left (asksAgain), and stops the pattern when it stops. The
 * screen hears whether the asking succeeded, and when a sleep is noticed while the tablet was held (setAwakeListener).
 */
function startFillClock(holdForMs: number) {
  let clock = startSleepClock(Date.now());
  let step: ClockStep = 'save';
  let draw: {since: ClockMark; count: number; expectedSeconds: number} | null = null;
  let stopped = false;
  /** When the pattern playing now ends; null when no request is in force. */
  let heldUntil: number | null = null;
  /** True once the vibration service took a request during this fill, so the pattern is stopped at the end. */
  let everHeld = false;
  const ask = (now: number): void => {
    if (askToStayAwake(holdForMs)) {
      heldUntil = now + holdForMs;
      everHeld = true;
    } else {
      heldUntil = null;
    }
    awakeListener?.({asked: heldUntil !== null, sleptWhileHeld});
  };
  ask(Date.now());
  const tick = (): ClockMark => {
    const now = Date.now();
    if (stopped) {
      return {atMs: now, asleepMs: clock.asleepMs};
    }
    const next = tickSleepClock(clock, now);
    clock = next.clock;
    if (next.sleptMs > 0) {
      logLine(sleepLine(next.sleptMs, step));
      if (heldUntil !== null && !sleptWhileHeld) {
        sleptWhileHeld = true;
        awakeListener?.({asked: true, sleptWhileHeld});
      }
    }
    if (heldUntil !== null && asksAgain(heldUntil, now)) {
      ask(now);
    }
    if (draw) {
      say('draw', draw.count, drawShareAfter(awakeSince(clock, draw.since, now), draw.expectedSeconds));
    }
    return {atMs: now, asleepMs: clock.asleepMs};
  };
  const timer = setInterval(tick, SLEEP_TICK_MS);
  return {
    /**
     * Ticks at once, so a sleep is put down to the step it happened in, then moves on to the next step. The bar keeps
     * moving through the reload, which the screen shows as part of the drawing step.
     */
    step(next: ClockStep, drawCount: number = 0, as: DrawAs = DRAW_AS): void {
      const at = tick();
      step = next;
      if (next === 'draw') {
        draw = {since: at, count: drawCount, expectedSeconds: drawSeconds(drawCount, as)};
      } else if (next !== 'reload') {
        draw = null;
      }
    },
    /** Ticks at once and gives the time and the time asleep so far, to measure one device call by. */
    mark: tick,
    /**
     * Stops the clock after one last tick and stops the pattern, so the tablet may sleep again; gives the time the
     * tablet slept during the fill. A second call does nothing more.
     */
    stop(): number {
      if (stopped) {
        return clock.asleepMs;
      }
      tick();
      stopped = true;
      clearInterval(timer);
      heldUntil = null;
      if (everHeld) {
        letTabletSleep();
      }
      return clock.asleepMs;
    },
  };
}

/**
 * Draws the marks on the chosen layer of the current page of a note. The marks come in groups, each with its pen colour
 * (fillGroups): a fill with a background sends the background's group first, so its marks go in before the pattern's
 * and the pattern's lie over them. A fill without a background is one group.
 * 1. Saves the note, reads the layers and resolves the layer choice.
 * 2. With "Old tone: Replace" on a layer that exists, the old tone on it inside the region goes: every straight line
 *    when the layer holds none of the outline, and only the marks the plugin tagged when it does (replaceRule).
 *    On the sticker way it is looked at first, before any stroke is made: the tone's layer is opened, then lassoElements
 *    on the area's rectangle, the selection's box and getLassoElements. The page is not read. The lasso takes the old tone
 *    only when it holds old tone and nothing but Tone Fill's own tone (heldVerdict). The selection then stays open while
 *    the sticker file is written (step 4), with any neighbouring tone in it: its pen strokes as the lasso handed them
 *    over (TASK-0091), and copies of its other marks. After that the selection's box is
 *    asked again, and deleteLassoElements runs only when it is the same, before the new sticker goes in. Then undo takes
 *    two taps: the new tone, then the old.
 *    When the lasso holds old tone among other marks, such as the outline, no sticker is made: the old numbers are checked
 *    in the file (getElement) and go with deleteElements, also without reading the page.
 *    When the lasso cannot decide, the page is read (getElements) and a new lasso is judged against it (lassoVerdict).
 *    When the lasso then holds anything else, or a step is refused, the selection is closed and the fill takes the old
 *    way, which reads the page if it has not been read and removes the old tone with deleteElements. A failure to remove
 *    is reported and does not stop the fill.
 * 3. Makes the layer when it is new.
 * 4. Draws the marks as one sticker, so one tap on the Supernote's undo takes the fill away: makes one element per mark,
 *    writes them to the plugin's sticker file (convertElement2Sticker), opens the tone's layer when it is not open yet
 *    (a sticker lands on the open layer; its marks name the main layer, because the device refuses others), puts the sticker
 *    on the page (insertSticker), moves its selection box to the marks' place, closes the selection (which adds the undo
 *    step) and opens the user's layer again. The note is never reloaded on this way, because a reload empties the undo
 *    list. When the device refuses every way to draw before the sticker is on the page, or a later step, or the old tone
 *    cannot be taken away, the marks go in the old way: insertElements and reloadFile. A sticker that is on the page and
 *    cannot be placed is taken away first; when that fails too, the report says 'lost'. A sticker the Supernote placed
 *    smaller, because the tablet is held the other way from the page, is asked back to its size with the box, and on a
 *    sideways page marks that reach past the short side are written further left (placedShare, stickerShift).
 *    A selection that does not close is closed once more; a second refusal costs only the undo step, so it goes to the log alone. The report's `undo` and
 *    one device log line say which way ran and why.
 *    The old way inserts in one or two calls (insertCalls; the device log gives each call's time and time per mark). When
 *    the second call fails, the report says how many marks went in.
 * The marks are drawn as this build draws them (DRAW_AS): each a pen stroke. When the device refuses that while the page
 * is still as it was (making an element or one of its lists, writing or placing the sticker, or the first insert), the
 * same marks are made and drawn the next way of fallbackKinds: shapes (straight lines and polygons), then, when a line is
 * bent, straight pieces. Both ways, sticker and file, go down that list. The elements a fill makes are released after
 * their last write.
 * On the sticker way the plugin's Kotlin makes the pen strokes, keeps them and writes the sticker (makeThroughKotlin).
 * When that fails, or the sticker of those elements is refused, JavaScript makes the same pen strokes, before any shape.
 * From start to end the fill's clock watches for the tablet's sleep (startFillClock); the report and the last log line
 * give the time asleep. Before its first device call the fill asks the tablet's vibration service to hold the tablet
 * awake for holdMs of the expected count, and it gives the hold back in every ending.
 * Throws when nothing could be drawn and no old tone was removed. After old tone was removed, a failure to make or insert
 * the new marks is reported in `error`, as a failed insert always is.
 */
export async function drawTone(
  groups: FillGroup[],
  page: {filePath: string; page: number; size?: Size},
  opts: {layer: LayerChoice; oldTone: OldTone; region: Region; outlineLayers: number[] | null},
): Promise<FillReport> {
  if (!isNoteFile(page.filePath)) {
    throw userError('Tone Fill works in notes only.');
  }
  // The count the steps show: the elements of every group, drawn the way this build draws marks.
  const expected = drawnGroups(groups, DRAW_AS).length;
  // One id for every mark of this fill, also when it is drawn another way after a refusal.
  const fillId = newFillId(Date.now(), Math.random());
  const started = Date.now();
  const clock = startFillClock(holdMs(expected));
  try {
    await ensurePermission(FILE_WRITE);
    return await drawToneTimed(groups, page, opts, started, clock, expected, fillId);
  } catch (e) {
    const asleepMs = clock.stop();
    logLine(`fill: stopped by an error after ${Date.now() - started} ms, asleep ${asleepMs} ms: ${(e as Error).message}`);
    throw e;
  } finally {
    clock.stop();
  }
}

/** The work of `drawTone`, with the fill's clock running. */
async function drawToneTimed(
  groups: FillGroup[],
  page: {filePath: string; page: number; size?: Size},
  opts: {layer: LayerChoice; oldTone: OldTone; region: Region; outlineLayers: number[] | null},
  started: number,
  clock: ReturnType<typeof startFillClock>,
  expected: number,
  fillId: string,
): Promise<FillReport> {
  if (groups.length > 1) {
    logLine('fill: groups ' + groups.map(g => `${drawnGroups([g]).length} in pen colour ${g.penColor}`).join(', then '));
  }

  say('save', expected);
  await timed('fill: save note', () => saveNote());
  const layersRes = (await timed('fill: getLayers', () => PluginFileAPI.getLayers(page.filePath, page.page))) as ApiResponse<Layer[]>;
  if (isRecognitionNote(layersRes)) {
    throw userError(NO_LAYERS_MESSAGE);
  }
  if (!layersRes?.success || !Array.isArray(layersRes.result)) {
    throw new Error('getLayers failed: ' + describeError(layersRes));
  }
  let layers = layersRes.result;
  const target = resolveLayerChoice(layers, opts.layer);
  if (!target) {
    throw userError('There is no layer to draw on: the name is empty, or the page no longer has that layer.');
  }

  let removed = 0;
  let removeFailed: string | null = null;
  /** True when this fill is to take old tone away. A layer that is new holds none. */
  const replaceAsked = opts.oldTone === 'replace' && target.exists;
  /** True until the old tone has been taken away with the lasso, found not to be there, or looked up on the page. */
  let replacing = replaceAsked;
  // Every straight line and every bent line (polygon) on the tone layer in the area goes when that layer holds none of the outline (TONE_GEOMETRIES); else only tagged marks.
  const rule: ReplaceRule = replaceRule(opts.outlineLayers, target.layerId);
  /** The old tone found on the page and not yet taken away: the page as listed, and the numbers to remove. */
  let oldTone: {listed: PageElement[]; nums: number[]} | null = null;

  /** Looks the old tone up on the whole page: when the lasso cannot decide, or the note's file has to take it away. */
  const readPage = async (why: string): Promise<void> => {
    replacing = false;
    logLine('replace: from the page, because ' + why);
    try {
      const listed = (await timed('fill: getElements', () => PluginFileAPI.getElements(page.page, page.filePath))) as ApiResponse<PageElement[]>;
      if (!listed?.success || !Array.isArray(listed.result)) {
        removeFailed = 'getElements failed: ' + describeError(listed);
        return;
      }
      try {
        // The points of Tone Fill's own pen strokes are behind device calls, so they are read before the rules below.
        await readStrokePoints(listed.result, target.layerId);
        countKotlinFill(listed.result, 'page', page);
        checkHeldStrokes(listed.result, 'page', page);
        const nums = toneElementsToRemove(listed.result, target.layerId, opts.region, rule);
        if (nums.length > 0) {
          oldTone = {listed: listed.result, nums};
        }
        // Shows on the device whether the tag survives in the note: 0 tagged after a tagged fill means it does not.
        const tags = countToneTags(listed.result);
        logLine(`replace: rule ${rule}, page has ${listed.result.length} elements, ${tags.tagged} tagged tf1, ${tags.old} tagged tone-fill, ${nums.length} to remove`);
      } finally {
        // What is used from here on is plain data.
        await recycleAll(listed.result);
      }
    } catch (e) {
      removeFailed = (e as Error).message;
    }
  };

  /** The layer the user is on, which a sticker's layer change has to give back. Null when the page does not say. Read before a new layer is made, which opens that one. */
  const home = pickableLayers(layers).find(l => l.isCurrentLayer)?.layerId ?? null;
  let switched = false;

  if (!target.exists) {
    clock.step('layer');
    const made = (await timed('fill: insertLayer', () =>
      PluginFileAPI.insertLayer(page.filePath, page.page, {layerId: target.layerId, name: target.name, isCurrentLayer: true, isVisible: true}),
    )) as ApiResponse<boolean>;
    if (!made?.success || made.result === false) {
      logLine('fill: insertLayer failed: ' + describeError(made));
      throw userError(layerFailedMessage(target.name));
    }
    // The call opened the new layer, so from here every way out opens the user's layer again.
    switched = true;
    layers = [{layerId: target.layerId, name: target.name, isCurrentLayer: true, isVisible: true}, ...layers.map(l => ({...l, isCurrentLayer: false}))];
  }

  let makeMs = 0;
  let insertMs = 0;
  let way: UndoWay = 'refused';
  let undoWhy: string | null = null;
  let leftOnLayer = false;
  let marks: ColouredElement[] = [];
  /** Marks of neighbouring fills the lasso caught: they go back in the sticker, and the lasso's delete takes the originals. */
  let neighbours: MarkCopy[] = [];
  /**
   * The lasso's own elements of the neighbours' pen strokes, by their copy in `neighbours`. They go into the sticker as
   * they are (TASK-0091) and are released by releaseHeld, once.
   */
  let heldNeighbours = new Map<MarkCopy, Record<string, unknown>>();
  /** The neighbours' pen strokes that are in the sticker file as the lasso held them. */
  let heldInSticker: MarkCopy[] = [];
  /** True once the lasso's delete took the old tone and the neighbours' marks away. */
  let neighboursGone = false;
  /** The elements of the fill's own marks that the sticker file is written from: held here, or kept by Kotlin. */
  let ownElements: Record<string, unknown>[] = [];
  let kept: KeptStrokes | null = null;
  /** How far left of their places the marks are written to the sticker file (stickerShift): 0 except on a sideways page. */
  let shift = 0;
  /** False once something went wrong with elements made through Kotlin, so JavaScript makes them. */
  let kotlinMayMake = true;
  let pass: {count: number; drawn: number; made: number; inserted: number; failed: string | null} | null = null;
  /** The old tone in the standing selection, to be deleted once the sticker file is written. */
  let removal: {box: Rect; count: number} | null = null;

  /** Opens the layer the user was on again. Gives true when they are left on the tone's layer. */
  const leave = async (): Promise<boolean> => {
    if (!switched) {
      return false;
    }
    const why = home === null ? 'the page did not say which layer was open' : await openLayer(page, layers, home);
    return why !== null;
  };

  /** Releases the fill's own elements, wherever they are. */
  const releaseOwn = async () => {
    await recycleAll(ownElements);
    ownElements = [];
    if (kept) {
      await releaseKotlin(kept.fill);
      kept = null;
    }
  };

  /** Releases the held strokes of the neighbours, after their last use. */
  const releaseHeld = async () => {
    const held = [...heldNeighbours.values()];
    heldNeighbours = new Map();
    await recycleAll(held);
  };

  /**
   * Keeps the lasso's elements of the neighbours' pen strokes for the sticker, when the selection will be kept
   * (keepSelected): `extras` are their places in `held`, and `copies` their copies in the same order.
   */
  const holdStrokes = (held: LassoElement[], extras: number[], copies: (MarkCopy | null)[], box: Rect | null) => {
    if (box === null || copies.some(c => c === null)) {
      return;
    }
    copies.forEach((copy, k) => {
      const element = held[extras[k]] as unknown as Record<string, unknown>;
      // Without a uuid the device cannot find the stroke's lists, so it is copied.
      if (copy!.type === PEN_STROKE_COPY && typeof element.uuid === 'string' && element.uuid) {
        heldNeighbours.set(copy!, element);
      }
    });
  };

  /** Releases what the lasso handed over, apart from the strokes holdStrokes kept. */
  const releaseLassoed = async (held: LassoElement[]) => {
    const keptStrokes = new Set<unknown>(heldNeighbours.values());
    await recycleAll(held.filter(el => !keptStrokes.has(el)));
  };

  /**
   * Writes the sticker file once: the fill's own elements, and each neighbouring mark the lasso took, a held pen stroke
   * as it is and any other mark as a new copy.
   */
  const writeWithNearby = async () => {
    const start = Date.now();
    // A held stroke cannot be moved, so in a sticker that is moved left they all go in as moved copies.
    if (shift > 0) {
      await releaseHeld();
    }
    const copied = await makeCopies(
      copiesMovedLeft(
        neighbours.filter(c => !heldNeighbours.has(c)),
        shift,
      ),
      page.page,
      STICKER_LAYER,
    );
    let next = 0;
    const extra = neighbours.map(c => {
      const held = heldNeighbours.get(c);
      return held ? asStickerStroke(held, page.page) : copied[next++];
    });
    if (neighbours.length > 0) {
      logLine(`fill: nearby tone for the sticker: ${heldNeighbours.size} strokes as held, ${copied.length} marks copied, in ${Date.now() - start} ms`);
    }
    try {
      let written;
      if (kept) {
        written = await writeSticker(STICKER_FILE, kept.count + extra.length, convertThroughKotlin(kept, extra));
      } else {
        const elements = [...ownElements, ...extra];
        written = await writeSticker(JS_STICKER_FILE, elements.length, (machineType, stickerPath) => PluginCommAPI.convertElement2Sticker({machineType, elements, stickerPath}));
      }
      if (written.path !== null) {
        heldInSticker = [...heldNeighbours.keys()];
      }
      return written;
    } finally {
      // The copies are made again for each write, so they are done with here.
      await recycleAll(copied);
    }
  };

  /**
   * Writes the sticker file. When it is refused with held strokes in it, they are copied instead and it is written once
   * more; every later write of this fill copies them too. Held strokes are only there while nothing has been deleted.
   */
  const writeStickerWith = async () => {
    const written = await writeWithNearby();
    if (written.path !== null || heldNeighbours.size === 0) {
      return written;
    }
    logLine(`fill: the sticker with ${heldNeighbours.size} nearby strokes as held was not written (${written.why ?? 'unknown'}); they are copied and it is written once more`);
    await releaseHeld();
    return writeWithNearby();
  };

  /** After the lasso took the neighbours' marks and the sticker was refused: inserts their copies through the note's file. Null when they are back. */
  const putNeighboursBack = async (): Promise<string | null> => {
    try {
      const elements = await makeCopies(neighbours, page.page, target.layerId);
      let res: ApiResponse<boolean>;
      try {
        res = (await timed('fill: insertElements ' + elements.length + ' nearby marks', () => PluginFileAPI.insertElements(page.filePath, page.page, elements))) as ApiResponse<boolean>;
      } finally {
        await recycleAll(elements);
      }
      if (res?.success && res.result !== false) {
        logLine(`fill: ${elements.length} ${elements.length === 1 ? 'mark' : 'marks'} of nearby tone put back through the note's file`);
        return null;
      }
      return NEARBY_NOT_PUT_BACK + ': ' + describeError(res);
    } catch (e) {
      return NEARBY_NOT_PUT_BACK + ': ' + messageOf(e);
    }
  };

  /** The old way to take old tone away: through the note's file. That empties the undo list. */
  const removeThroughFile = async (why: string) => {
    // It deletes by page number, so the page is read just before.
    if (replacing) {
      clock.step('remove');
      say('remove', expected);
      await readPage(why);
    }
    const plan = oldTone;
    if (!plan) {
      return;
    }
    oldTone = null;
    logLine('fill: old tone goes by way of the note\'s file, because: ' + why);
    try {
      const del = (await timed('fill: deleteElements ' + plan.nums.length, () => PluginFileAPI.deleteElements(page.filePath, page.page, plan.nums))) as ApiResponse<boolean>;
      if (del?.success && del.result !== false) {
        removed = plan.nums.length;
      } else {
        removeFailed = 'deleteElements failed: ' + describeError(del);
      }
    } catch (e) {
      removeFailed = 'deleteElements failed: ' + messageOf(e);
    }
  };

  /**
   * Selects the area with a lasso on the open layer and reads what it holds, and the selection's box. The selection stands
   * when this gives `held`; when a step is refused it is closed and `why` says which. `box` is null when the device gives none.
   */
  const selectArea = async (): Promise<{held: LassoElement[]; box: Rect | null} | {why: string}> => {
    const rect = lassoRectForArea(opts.region, page.size);
    if (!rect) {
      return {why: 'the area has no cell to lasso'};
    }
    // The user's own selection, left from the lasso button, would be taken for this one.
    if (!(await clearSelection()).gone) {
      return {why: SELECTION_STAYS};
    }
    let answered = null as ApiResponse<unknown> | null;
    const caught = await refusal('lassoElements ' + JSON.stringify(rect), async () => (answered = (await PluginCommAPI.lassoElements(rect)) as ApiResponse<unknown>));
    // A lasso with nothing under it answers success with false (TASK-0099). Any other refusal decides nothing.
    if (answered?.success && answered.result === false) {
      return {held: [], box: null};
    }
    if (caught !== null) {
      await closeLasso();
      return {why: 'lassoElements: ' + caught};
    }
    // Read before anything else is done with the selection: deleteOld compares it right before the delete.
    const box = await selectedBox();
    let failed: string;
    try {
      const res = (await timed('fill: getLassoElements', () => PluginCommAPI.getLassoElements())) as ApiResponse<LassoElement[]>;
      if (res?.success && Array.isArray(res.result)) {
        return {held: res.result, box};
      }
      failed = describeError(res);
    } catch (e) {
      failed = messageOf(e);
    }
    await closeLasso();
    return {why: 'getLassoElements: ' + failed};
  };

  /** The old tone the standing selection holds: how many old marks, and the selection's box when it was made. */
  type Removal = {box: Rect; count: number};
  /** What looking at the old tone came to. `why`: the lasso cannot take it, and no selection is open. */
  type Look = {removal: Removal | null} | {why: string};

  /**
   * Keeps the selection for deleteOld, and the copies of the neighbours' marks for the sticker. Closes it instead when a
   * neighbour's mark cannot be copied or the selection gave no box to compare with.
   */
  const keepSelected = async (copies: (MarkCopy | null)[], count: number, box: Rect | null): Promise<Look> => {
    const uncopied = copies.some(c => c === null);
    if (uncopied || box === null) {
      await closeLasso();
      return {why: uncopied ? 'a nearby mark cannot be copied' : 'the selection gave no box'};
    }
    neighbours = copies as MarkCopy[];
    return {removal: {box, count}};
  };

  /**
   * For old tone the lasso holds among marks that are not Tone Fill's: closes the selection and checks the old numbers in
   * the note's file. When they agree, the numbers are left for removeThroughFile and `why` says why the lasso did not take
   * them; the page is not read. Else `unsure` says why it has to be, and nothing has been deleted.
   */
  const takeByNumber = async (old: MarkPrint[], reason: string): Promise<{unsure: string} | {why: string}> => {
    // The note's file is only read and changed with no selection open.
    if (!(await clearSelection()).gone) {
      return {unsure: SELECTION_STAYS};
    }
    const checking = Date.now();
    const failed = await checkOldNumbers(page, old, target.layerId);
    const counted = `${old.length} old marks in ${numberRuns(old.map(print => print.num)).length} runs, checked in ${Date.now() - checking} ms`;
    if (failed !== null) {
      return {unsure: failed + ' (' + counted + ')'};
    }
    logLine(`replace: the page is not read, because the lasso named the old tone among other marks (${reason}): ${counted}`);
    // Nothing was listed: only removeThroughFile uses this, and it needs the numbers alone.
    oldTone = {listed: [], nums: old.map(print => print.num).sort((a, b) => a - b)};
    replacing = false;
    return {why: 'it lies among marks that are not Tone Fill\'s own'};
  };

  /**
   * Looks at the old tone by what the lasso holds alone, without reading the page. `unsure` says the page has to be read
   * to decide; no selection is open then.
   */
  const lookByLasso = async (): Promise<{unsure: string} | Look> => {
    const selected = await selectArea();
    if ('why' in selected) {
      return {unsure: selected.why};
    }
    const {held, box} = selected;
    let verdict: HeldVerdict;
    let copies: (MarkCopy | null)[] = [];
    try {
      await readStrokePoints(held as PageElement[], target.layerId);
      countKotlinFill(held, 'lasso', page);
      checkHeldStrokes(held, 'lasso', page);
      verdict = heldVerdict(held, target.layerId, opts.region, rule);
      // The copies are read now: the held elements are recycled next, apart from the pen strokes that go into the sticker.
      if (verdict.kind === 'with-neighbours') {
        copies = verdict.extras.map(i => markCopyOf(held[i]));
        holdStrokes(held, verdict.extras, copies, box);
      }
    } finally {
      await releaseLassoed(held);
    }
    if (verdict.kind === 'unsure') {
      await closeLasso();
      return {unsure: verdict.reason};
    }
    if (verdict.kind === 'among-others') {
      return takeByNumber(verdict.old, verdict.reason);
    }
    logLine(`replace: from the lasso, ${verdict.held} items held, ${verdict.tagged} tagged, ${verdict.expected} to remove, ${verdict.extras.length} nearby (rule ${rule})`);
    if (verdict.kind === 'none') {
      await closeLasso();
      replacing = false;
      return {removal: null};
    }
    return keepSelected(copies, verdict.expected, box);
  };

  /** Selects the old tone that readPage found, and judges the selection against the page. */
  const lookAtListed = async (): Promise<Look> => {
    const plan = oldTone;
    if (!plan) {
      return {removal: null};
    }
    const selected = await selectArea();
    if ('why' in selected) {
      return selected;
    }
    const {held, box} = selected;
    let verdict: LassoVerdict;
    let copies: (MarkCopy | null)[] = [];
    try {
      verdict = lassoVerdict(held, plan.listed, target.layerId, opts.region, rule);
      // The copies are read now: the held elements are recycled next, apart from the pen strokes that go into the sticker.
      if (verdict.kind === 'with-neighbours') {
        const strokes = strokesByNumber(plan.listed);
        copies = verdict.extras.map(i => markCopyOf(withListedPoints(held[i], strokes)));
        holdStrokes(held, verdict.extras, copies, box);
      }
      logLine(
        `fill: lasso holds ${verdict.held} items, ${verdict.tagged} carry Tone Fill's tag, Replace expected ${verdict.expected}, compared by ${verdict.by}: ` +
          (verdict.kind === 'exact'
            ? 'exactly the old tone, so it goes with the lasso'
            : verdict.kind === 'with-neighbours'
              ? `the old tone and ${copies.length} ${copies.length === 1 ? 'mark' : 'marks'} of nearby tone, which go back in the sticker`
              : 'not exactly the old tone, so nothing is deleted (' + verdict.reason + ')'),
      );
    } finally {
      await releaseLassoed(held);
    }
    if (!verdict.ok) {
      await closeLasso();
      return {why: 'the lasso held more or less than the old tone: ' + verdict.reason};
    }
    return keepSelected(copies, plan.nums.length, box);
  };

  /**
   * Looks at the old tone on the open layer, which is the tone's, before any stroke is made. Gives the selection to delete
   * once the sticker is written, or no removal when there is no old tone, or why the lasso cannot take it.
   */
  const lookForOldTone = async (): Promise<Look> => {
    clock.step('remove');
    say('remove', expected);
    const found = await lookByLasso();
    if (!('unsure' in found)) {
      return found;
    }
    await readPage(found.unsure);
    return lookAtListed();
  };

  /**
   * Deletes what the standing selection holds: the old marks and the neighbours' marks whose copies the sticker file now
   * has. Gives null when it went, else why not; nothing is deleted then, and no selection is left open.
   */
  const deleteOld = async ({box, count}: Removal): Promise<string | null> => {
    // The sticker file is written, so the held strokes have had their last use: a later write copies the marks.
    await releaseHeld();
    clock.step('remove');
    // The selection stayed open while the strokes were made. Only the one that was judged may be deleted.
    const now = await selectedBox(1);
    let why: string | null = null;
    if (now === null || !sameBox(now, box)) {
      why = now === null ? 'the selection is gone' : 'the selection changed';
      logLine(`fill: ${why} before the delete: ${JSON.stringify(box)} was selected, ${JSON.stringify(now)} is reported`);
    } else {
      const refused = await refusal('deleteLassoElements, the old tone', () => PluginCommAPI.deleteLassoElements());
      why = refused === null ? null : 'deleteLassoElements: ' + refused;
    }
    // The delete leaves no selection; closing is for a device that keeps one.
    await closeLasso();
    if (why !== null) {
      neighbours = [];
      return why;
    }
    removed = count;
    neighboursGone = neighbours.length > 0;
    replacing = false;
    oldTone = null;
    logLine(
      `fill: ${removed} old marks taken away with a lasso, so undo can bring them back` +
        (neighbours.length > 0 ? `; ${neighbours.length} ${neighbours.length === 1 ? 'mark' : 'marks'} of nearby tone went with them and go back in the sticker` : ''),
    );
    return null;
  };

  try {
    // Nothing is made or sent before the new layer is seen to be the open one.
    if (!target.exists) {
      const read = await checkNewLayer(page, layers, target.layerId);
      if (read === null) {
        throw userError(layerNotOpenMessage(target.name));
      }
      layers = read;
    }
    // The sticker way: one file with every mark, put on the page in one step of the Supernote's undo.
    {
      const kinds = fallbackKinds(groups);
      /** How many of the kinds have been tried. */
      let tried = 0;
      const backToJavaScript = (why: string) => {
        logLine(`fill: the elements made through Kotlin were refused (${why}); JavaScript makes them`);
        kotlinMayMake = false;
        tried--;
      };
      const nextKind = (why: string) => logLine(`fill: the device refused ${KIND_WORDS[kinds[tried - 1]]} (${why}); trying ${KIND_WORDS[kinds[tried]]}`);

      /**
       * Makes the elements of the next kind and writes them to the sticker file, going down the list while the device
       * refuses to make them or to write them. A null path when it wrote none.
       */
      const writeNext = async (): Promise<{drawn: ColouredElement[]; path: string | null; why: string | null}> => {
        for (;;) {
          const as = kinds[tried++];
          const last = tried === kinds.length;
          const drawn = drawnGroups(groups, as);
          const words = elementKinds(drawn.map(d => d.element));
          shift = stickerShift(boundsWithCopies(boundsOfMarks(drawn), neighbours), page.size);
          if (shift > 0) {
            logLine(`fill: the marks reach past the short side of a sideways page, so the sticker is written ${shift} px further left`);
          }
          const toWrite = marksMovedLeft(drawn, shift);
          clock.step('make');
          say('make', drawn.length, 0);
          // The elements of the kind tried before are not written again.
          await releaseOwn();
          const t0 = Date.now();
          try {
            await timed('fill: makeElements ' + drawn.length, async () => {
              kept = kotlinMayMake ? await makeThroughKotlin(toWrite, page.page, STICKER_LAYER, fillId) : null;
              if (!kept) {
                ownElements = await makeElements(toWrite, page.page, STICKER_LAYER, fillId);
              }
            });
          } catch (e) {
            makeMs += Date.now() - t0;
            if (!last) {
              nextKind(messageOf(e));
              continue;
            }
            // With nothing taken away yet, the fill stops here and the page is as it was.
            if (removed === 0) {
              throw e;
            }
            return {drawn, path: null, why: messageOf(e)};
          }
          const made = Date.now() - t0;
          makeMs += made;
          logLine(`fill: made ${words} in ${made} ms, ${perElement(made, drawn.length)} ms per element`);
          // While old tone waits to be deleted, the bar stays in the making step, so it never goes back from drawing.
          if (!removal) {
            clock.step('draw', drawn.length, as);
            say('draw', drawn.length);
          }
          const t1 = Date.now();
          let written: {path: string | null; why: string | null; refused: boolean};
          try {
            written = await writeStickerWith();
          } catch (e) {
            // A copy of a neighbouring mark the device will not make. After the lasso took the originals, the file way puts them back.
            if (neighbours.length === 0) {
              throw e;
            }
            written = {path: null, why: messageOf(e), refused: false};
          }
          const wrote = Date.now() - t1;
          insertMs += wrote;
          if (written.path !== null) {
            logLine(`fill: wrote ${words} to the sticker in ${wrote} ms, ${perElement(wrote, drawn.length)} ms per element`);
          } else if (kept) {
            backToJavaScript(written.why ?? 'unknown');
            continue;
          } else if (written.refused && !last) {
            nextKind(written.why ?? 'unknown');
            continue;
          }
          return {drawn, path: written.path, why: written.why};
        }
      };

      /** Opens the tone's layer unless it is the open one. False when the device refuses; `undoWhy` then says why. */
      const openTone = async (): Promise<boolean> => {
        if (home === target.layerId || switched) {
          return true;
        }
        const why = await openLayerForPage(page, layers, target.layerId);
        if (why !== null) {
          undoWhy = 'modifyLayers: ' + why;
          return false;
        }
        switched = true;
        return true;
      };

      // With old tone to replace, it is looked at first: when the lasso cannot take it, no sticker is made or written.
      let lookFailed: string | null = null;
      if (replacing) {
        if (!(await openTone())) {
          lookFailed = undoWhy;
        } else {
          const found = await lookForOldTone();
          if ('why' in found) {
            lookFailed = 'old tone: ' + found.why;
          } else {
            removal = found.removal;
          }
        }
      }
      let attempt = lookFailed === null ? await writeNext() : null;
      undoWhy = attempt ? attempt.why : lookFailed;
      if (removal && attempt?.path === null) {
        // Nothing is deleted without a written sticker. The way through the note's file needs the selection closed.
        await clearSelection();
        await releaseHeld();
        neighbours = [];
        removal = null;
      }
      // A sticker lands on the open layer, so the tone's layer is opened first unless it already is.
      const ready = attempt !== null && attempt.path !== null && (await openTone());
      // Old tone goes before the sticker, and only now: the file is written and the tone's layer is open.
      const lassoWhy = ready && removal ? await deleteOld(removal) : null;
      if (lassoWhy !== null) {
        undoWhy = 'old tone: ' + lassoWhy;
      } else if (ready && attempt?.path != null) {
        if (removal) {
          removal = null;
          clock.step('draw', attempt.drawn.length, kinds[tried - 1]);
          say('draw', attempt.drawn.length);
        }
        const t2 = Date.now();
        // A selection left from the lasso button, or from looking for old tone, would be taken for the sticker's box.
        const cleared = await clearSelection();
        logLine('fill: closed the selection that was open: ' + (cleared.closed === null ? 'yes' : 'no, ' + cleared.closed));
        const place = async (path: string, drawn: ColouredElement[]) => {
          const t = Date.now();
          const answer = await placeSticker(path, boundsWithCopies(boundsOfMarks(drawn), neighbours), drawn.length + neighbours.length, page.size);
          insertMs += Date.now() - t;
          return answer;
        };
        let placed: Placed = cleared.gone ? await place(attempt.path, attempt.drawn) : {way: 'refused', why: SELECTION_STAYS, notOnPage: true};
        // A sticker the device refused outright left the page as it was, so the next kind can be tried.
        while (cleared.gone && placed.way === 'refused' && placed.notOnPage && (kept || tried < kinds.length)) {
          if (kept) {
            backToJavaScript(placed.why ?? 'unknown');
          } else {
            nextKind(placed.why ?? 'unknown');
          }
          const again = await writeNext();
          if (again.path === null) {
            placed = {way: 'refused', why: again.why, notOnPage: true};
            break;
          }
          attempt = again;
          placed = await place(again.path, again.drawn);
        }
        way = placed.way;
        undoWhy = placed.why;
        marks = attempt.drawn;
        pass = {count: marks.length, drawn: marks.length, made: makeMs, inserted: 0, failed: null};
        logLine(`fill: placed ${marks.length} marks in ${Date.now() - t2} ms, undo ${way}${undoWhy ? ' (' + undoWhy + ')' : ''}`);
        if (kept && way !== 'refused') {
          lastKotlinFill = {fillId, marks: marks.length, filePath: page.filePath, page: page.page};
        }
        if (way === 'works' && heldInSticker.length > 0) {
          lastHeldStrokes = {strokes: heldInSticker, filePath: page.filePath, page: page.page};
        }
      }
    }
    // The sticker file is written for the last time, so its elements are released.
    await releaseOwn();
    await releaseHeld();

    if (way !== 'refused') {
      // The page holds marks that the file does not, so the note is saved before the layer changes in the file.
      clock.step('layer');
      const saved = !switched || (await refusal('saveCurrentNote', () => PluginNoteAPI.saveCurrentNote())) === null;
      leftOnLayer = saved ? await leave() : true;
    } else {
      // By way of the note's file, as before the sticker way. The reason goes to the device log.
      logLine('fill: by way of the note\'s file, because: ' + (undoWhy ?? 'unknown'));
      if (neighboursGone) {
        // The lasso took the neighbours' marks and the sticker that was to bring them back is not on the page: put them back.
        const back = await putNeighboursBack();
        if (back !== null) {
          removeFailed = back;
        }
      }
      await removeThroughFile(undoWhy ?? 'unknown');
      try {
        ({pass, marks} = await drawThroughFile(groups, page, target.layerId, fillId, clock));
      } catch (e) {
        // With the old tone gone, the fill ends in a report, so the note is reloaded and the user's layer opened again.
        if (removed === 0) {
          throw e;
        }
        marks = drawnGroups(groups, DRAW_AS);
        pass = {count: marks.length, drawn: 0, made: 0, inserted: 0, failed: messageOf(e)};
      }
      makeMs += pass.made;
      insertMs += pass.inserted;
    }
  } catch (e) {
    // A selection left from looking at the old tone is closed before the layer changes in the note's file.
    if (replaceAsked) {
      await clearSelection();
    }
    await releaseOwn();
    await releaseHeld();
    const stayed = switched && (await leave());
    // A new layer is open from the moment it is made, so the error, and the device log with it, says when theirs could not be opened again.
    if (stayed && !target.exists && messageOf(e) !== layerNotOpenMessage(target.name)) {
      throw new Error(`${messageOf(e)} ${LEFT_ON_LAYER_SENTENCE}`);
    }
    throw e;
  }
  const error = pass?.failed ?? null;

  // A fill drawn by way of the file: the file changed under the open note, so reload it to match the page. A failed
  // reload is reported, not fatal. The sticker way never reloads, because a reload empties the undo list.
  let reloaded = true;
  if (way === 'refused') {
    clock.step('reload');
    reloaded = await reloadNote();
    if (switched) {
      // The user's layer, opened again, has to be loaded.
      leftOnLayer = await leave();
      reloaded = (await reloadNote()) && reloaded;
    }
  }

  const asleepMs = clock.stop();
  const report: FillReport = {
    requested: marks.length,
    drawn: pass?.drawn ?? 0,
    removed,
    removeFailed,
    reloaded,
    undo: way,
    leftOnLayer,
    layerName: target.name,
    layerCreated: !target.exists,
    makeMs,
    insertMs,
    totalMs: Date.now() - started,
    error,
    asleepMs,
  };
  logLine(
    `fill: ${report.drawn} of ${report.requested} marks on "${report.layerName}"${report.layerCreated ? ' (new layer)' : ''}` +
      `, drawn as ${elementKinds(marks.map(m => m.element))}, ` +
      `${removed} old marks removed${removeFailed ? ' (remove failed: ' + removeFailed + ')' : ''}, ` +
      `make ${makeMs} ms, insert ${insertMs} ms, total ${report.totalMs} ms, asleep ${asleepMs} ms, ` +
      `undo ${way}${undoWhy ? ' (' + undoWhy + ')' : ''}${leftOnLayer ? ', left on the tone layer' : ''}${reloaded ? '' : ', reload failed'}${error ? ', ' + error : ''}`,
  );
  return report;
}

// ---- The sticker way --------------------------------------------------------------------------------------------------

/** The box round the fill's marks and the copied marks of neighbouring fills, or null when there are none. */
function boundsWithCopies(bounds: Rect | null, copies: MarkCopy[]): Rect | null {
  let box = bounds;
  for (const pt of copies.flatMap(c => c.points)) {
    box = box
      ? {left: Math.min(box.left, pt.x), top: Math.min(box.top, pt.y), right: Math.max(box.right, pt.x), bottom: Math.max(box.bottom, pt.y)}
      : {left: pt.x, top: pt.y, right: pt.x, bottom: pt.y};
  }
  return box;
}

/**
 * The files the marks pass through, in the plugin's own folder: one that Kotlin writes and one that JavaScript writes.
 * Each fill writes them again. They are two because the library may still be writing Kotlin's when Kotlin has given up
 * waiting and JavaScript writes its own.
 */
const STICKER_FILE = 'tone.sticker';
const JS_STICKER_FILE = 'tone-js.sticker';
/** The layer the sticker's marks name: the device refuses a sticker whose marks name another layer than the main one (layerNum 0). */
const STICKER_LAYER = 0;
/** setLassoBoxState's number for taking the selection away; it is also what adds the undo step. */
const LASSO_GONE = 2;
/** How often the plugin asks for the box of a newly placed sticker, and how long it waits in between (about 0.4 s was enough). */
const LASSO_TRIES = 10;
const LASSO_WAIT_MS = 200;
/** How often the device is asked whether a closed selection is gone, LASSO_WAIT_MS apart. */
const GONE_TRIES = 25;
/** How long the Supernote gets to add a step to its undo list. It took up to 0.55 s after the last call. */
const SETTLE_MS = 1500;

/**
 * How long the plugin waits after it opened the tone's layer, before the lasso or the sticker. After a change of layer
 * the note app loads the note again, and a sticker sent during that load is thrown away: on 2026-12-20 the tablet's
 * log showed loadNoteData starting 5 ms after the sticker was accepted, and no selection box ever came.
 *
 * insertLayer loads the page too. The note app reads the list of layers when that load starts and writes it back when it
 * ends, 100 to 135 ms after insertLayer has answered. A modifyLayers sent before that answers success and is written
 * over (measured 2026-12-27). So a new layer is opened by insertLayer itself, and the fill waits this long.
 */
export const LAYER_LOAD_MS = 1000;
/** How long a fill waits for the sticker's size before it goes on without it. */
export const STICKER_SIZE_WAIT_MS = 2000;
/** How many times a fill sends its sticker when no selection box comes for it. */
const STICKER_TRIES = 2;

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** One device step, timed. Null when the device did it; else the reason it did not, which also goes to the device log. */
async function refusal(label: string, run: () => Promise<unknown>): Promise<string | null> {
  try {
    const res = (await timed('fill: ' + label, run)) as ApiResponse<unknown>;
    if (res?.success && res.result !== false) {
      return null;
    }
    const why = describeError(res);
    logLine(`fill: ${label} refused: ${why}`);
    return why;
  } catch (e) {
    logLine(`fill: ${label} failed: ${messageOf(e)}`);
    return messageOf(e);
  }
}

/** Makes one layer of the page the open one. The background is left out of the list, because the device refuses it (error 107). */
function openLayer(page: {filePath: string; page: number}, layers: Layer[], layerId: number): Promise<string | null> {
  const list = pickableLayers(layers).map(l => ({layerId: l.layerId, name: l.name, isCurrentLayer: l.layerId === layerId, isVisible: l.isVisible !== false}));
  return refusal('modifyLayers, open ' + layerId, () => PluginFileAPI.modifyLayers(page.filePath, page.page, list));
}

/**
 * Opens a layer before the fill works on the page, and then waits LAYER_LOAD_MS so the note has loaded again before the
 * next lasso or sticker. Going back to the user's layer at the end needs no wait, so it uses openLayer. Null when the
 * layer is open; the reason when the device refused it, with no wait.
 */
async function openLayerForPage(page: {filePath: string; page: number}, layers: Layer[], layerId: number): Promise<string | null> {
  const why = await openLayer(page, layers, layerId);
  if (why !== null) {
    return why;
  }
  logLine('layer: opened ' + layerId + ', waiting ' + LAYER_LOAD_MS + ' ms for the note to load');
  await wait(LAYER_LOAD_MS);
  return null;
}

/** The page's layers when `layerId` is the only open one, else null. */
async function layersWithOpen(page: {filePath: string; page: number}, layerId: number): Promise<Layer[] | null> {
  try {
    const res = (await timed('fill: getLayers', () => PluginFileAPI.getLayers(page.filePath, page.page))) as ApiResponse<Layer[]>;
    if (res?.success && Array.isArray(res.result)) {
      const picked = pickableLayers(res.result);
      return picked.some(l => l.layerId === layerId) && picked.every(l => l.isCurrentLayer === (l.layerId === layerId)) ? res.result : null;
    }
    logLine('layer: getLayers failed: ' + describeError(res));
  } catch (e) {
    logLine('layer: getLayers failed: ' + messageOf(e));
  }
  return null;
}

/**
 * Waits for the note to load after insertLayer, then gives the page's layers when the new layer is the open one. When it
 * is not, it is opened once with modifyLayers. Null when it is still not open: a sticker would land on another layer.
 */
async function checkNewLayer(page: {filePath: string; page: number}, layers: Layer[], layerId: number): Promise<Layer[] | null> {
  logLine('layer: made ' + layerId + ', waiting ' + LAYER_LOAD_MS + ' ms for the note to load');
  await wait(LAYER_LOAD_MS);
  const read = await layersWithOpen(page, layerId);
  if (read !== null) {
    return read;
  }
  logLine('layer: ' + layerId + ' is not the open one, so it is opened');
  const why = await openLayerForPage(page, layers, layerId);
  return why === null ? layersWithOpen(page, layerId) : null;
}

/** Takes the selection away. The device answers with an error when there is none. Null when it did. */
function closeLasso(): Promise<string | null> {
  return refusal('setLassoBoxState', () => PluginCommAPI.setLassoBoxState(LASSO_GONE));
}

/** The box of the selection the device reports, or null when it reports none with a size. */
async function reportedBox(): Promise<Rect | null> {
  const res = (await PluginCommAPI.getLassoRect()) as unknown as ApiResponse<Record<string, unknown>>;
  const box = res?.success ? lassoBox(res.result) : null;
  return box !== null && (box.right > box.left || box.bottom > box.top) ? box : null;
}

/** True while the device reports a selection with a size. */
async function selectionReported(): Promise<boolean> {
  try {
    return (await reportedBox()) !== null;
  } catch {
    // Not known, so it is asked again.
    return true;
  }
}

/** The box of the standing selection, asked up to `tries` times, LASSO_WAIT_MS apart. Null when none comes. */
async function selectedBox(tries: number = LASSO_TRIES): Promise<Rect | null> {
  for (let i = 1; i <= tries; i++) {
    const box = await reportedBox().catch(() => null);
    if (box !== null) {
      return box;
    }
    if (i < tries) {
      await wait(LASSO_WAIT_MS);
    }
  }
  return null;
}

/**
 * Closes the selection that is open, if there is one, and waits until the device no longer reports it. The device answers
 * the close at once, but goes on reporting the old selection for up to 0.7 s; its box was then taken for the box of a new
 * sticker, and the tone stayed in the middle of the page (TASK-0085). `closed` is null when there was one to close, else
 * the device's answer. `gone` is false when it is still reported after GONE_TRIES asks.
 */
async function clearSelection(): Promise<{closed: string | null; gone: boolean}> {
  const closed = await closeLasso();
  // Asked whatever the close answered: a selection closed a moment ago gives "no lasso" and can still be reported.
  for (let i = 1; i <= GONE_TRIES; i++) {
    if (!(await selectionReported())) {
      logLine('fill: no selection is reported any more, after ' + i + (i === 1 ? ' ask' : ' asks'));
      return {closed, gone: true};
    }
    await wait(LASSO_WAIT_MS);
  }
  logLine('fill: the closed selection is still there after ' + GONE_TRIES + ' asks');
  return {closed, gone: false};
}

/**
 * Writes the fill's elements to the sticker file named `file`, through `convert`. `path` is null when the device does not write it; `refused` is true
 * when the device refused the conversion itself, which another way of drawing the marks may mend, and false when the plugin
 * could not even ask (no plugin folder).
 */
async function writeSticker(file: string, count: number, convert: (machineType: number, stickerPath: string) => Promise<unknown>): Promise<{path: string | null; why: string | null; refused: boolean}> {
  try {
    const machineType = (await PluginManager.getDeviceType()) as unknown;
    const dir = (await PluginManager.getPluginDirPath()) as string | null | undefined;
    if (typeof machineType !== 'number' || !dir) {
      const why = 'device type ' + String(machineType) + ', plugin folder ' + (dir ? 'known' : 'unknown');
      logLine('fill: no sticker: ' + why);
      return {path: null, why, refused: false};
    }
    const stickerPath = (dir.endsWith('/') ? dir : dir + '/') + file;
    const why = await refusal(`convertElement2Sticker ${count} marks`, () => convert(machineType, stickerPath));
    return why === null ? {path: stickerPath, why: null, refused: false} : {path: null, why: 'convertElement2Sticker: ' + why, refused: true};
  } catch (e) {
    logLine('fill: no sticker: ' + messageOf(e));
    return {path: null, why: messageOf(e), refused: false};
  }
}

/**
 * The full size of the sticker in the file, or null when the device refuses to say, throws, or does not answer within
 * STICKER_SIZE_WAIT_MS; the device log then says which. It never stops a fill.
 */
async function stickerSize(stickerPath: string): Promise<Size | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const unanswered = new Promise<'unanswered'>(resolve => {
      timer = setTimeout(() => resolve('unanswered'), STICKER_SIZE_WAIT_MS);
    });
    const res = await Promise.race([PluginCommAPI.getStickerSize(stickerPath) as Promise<ApiResponse<{width?: unknown; height?: unknown}>>, unanswered]);
    if (res === 'unanswered') {
      logLine(`fill: getStickerSize did not answer in ${STICKER_SIZE_WAIT_MS} ms`);
      return null;
    }
    const {width, height} = (res?.success ? res.result : null) ?? {};
    if (typeof width === 'number' && typeof height === 'number' && width > 0 && height > 0) {
      return {width, height};
    }
    logLine('fill: getStickerSize gave no size: ' + describeError(res));
  } catch (e) {
    logLine('fill: getStickerSize failed: ' + messageOf(e));
  } finally {
    clearTimeout(timer);
  }
  return null;
}

/** The selection box of a newly placed sticker, which comes a moment after it. Null when it does not come. */
async function placedBox(): Promise<Rect | null> {
  for (let i = 0; i < LASSO_TRIES; i++) {
    await wait(LASSO_WAIT_MS);
    try {
      const res = (await PluginCommAPI.getLassoRect()) as unknown as ApiResponse<Record<string, unknown>>;
      const box = res?.success ? lassoBox(res.result) : null;
      if (box) {
        logLine('fill: sticker box after ' + (i + 1) + ' asks: ' + JSON.stringify(box));
        return box;
      }
    } catch {
      // asked again
    }
  }
  return null;
}

/** Why no sticker is sent while an old selection is still reported. */
const SELECTION_STAYS = 'the selection that was open did not go away';

/** What placing a sticker came to: how it ended, why, and whether the sticker never reached the page. */
type Placed = {way: UndoWay; why: string | null; notOnPage: boolean};

/**
 * Puts the marks of the sticker file on the open layer, in their place. That is one step of the Supernote's undo.
 * 'works' with a `why`: the marks are in their place, but the selection did not close, so the undo step may be missing.
 * 'refused' with `notOnPage`: the device refused the sticker, nothing is on the page. 'refused' without it: the sticker
 * could not be placed and was taken away again. 'lost': marks are on the page that could be neither placed nor taken away.
 */
async function placeSticker(stickerPath: string, bounds: Rect | null, count: number, pageSize: Size | undefined): Promise<Placed> {
  // Asked before the insert: the full size, which tells whether the sticker is then placed smaller (TASK-0121).
  const sticker = await stickerSize(stickerPath);
  let box: Rect | null = null;
  for (let attempt = 1; attempt <= STICKER_TRIES && !box; attempt++) {
    if (attempt > 1) {
      logLine(`fill: no selection box after ${LASSO_TRIES} asks, so the sticker is sent again`);
    }
    const refused = await refusal(`insertSticker ${count} marks${attempt > 1 ? ', again' : ''}`, () => PluginCommAPI.insertSticker(stickerPath));
    if (refused !== null) {
      // A refusal of the second sticker follows a first one the device accepted, so the page is not known.
      return attempt === 1
        ? {way: 'refused', why: 'insertSticker: ' + refused, notOnPage: true}
        : {way: 'lost', why: 'insertSticker, again: ' + refused, notOnPage: false};
    }
    box = await placedBox();
  }
  /** The sticker is on the page and cannot be placed: take it away, or say it is lost. */
  const takeAway = async (why: string): Promise<Placed> => {
    if ((await refusal('deleteLassoElements, the sticker', () => PluginCommAPI.deleteLassoElements())) === null) {
      await closeLasso();
      return {way: 'refused', why, notOnPage: false};
    }
    await closeLasso();
    return {way: 'lost', why: why + ', and it could not be taken away', notOnPage: false};
  };
  if (!box || !bounds) {
    return takeAway('the sticker had no selection box');
  }
  const share = pageSize ? placedShare(bounds, box, pageSize, sticker) : 1;
  const rect = boxFor(bounds, box, pageSize, share);
  logLine(`fill: sticker size ${JSON.stringify(sticker)}, box ${JSON.stringify(box)}, placed at share ${share}, box asked for ${JSON.stringify(rect)}`);
  if (!sameBox(rect, box)) {
    const moved = await refusal('resizeLassoRect ' + JSON.stringify(rect), () => PluginCommAPI.resizeLassoRect(rect));
    if (moved !== null) {
      return takeAway('resizeLassoRect: ' + moved);
    }
  }
  // Closing the selection is what adds the undo step, so a refused close is tried once more.
  let closed = await closeLasso();
  if (closed !== null) {
    await wait(LASSO_WAIT_MS);
    closed = await closeLasso();
  }
  if (closed !== null) {
    logLine('fill: the selection could not be closed, so the undo step may be missing: ' + closed);
  }
  await wait(SETTLE_MS);
  return {way: 'works', why: closed === null ? null : 'the selection could not be closed: ' + closed, notOnPage: false};
}

/** Reloads the open note after its file changed, so the page matches it. A failed reload is reported, not fatal. */
async function reloadNote(): Promise<boolean> {
  return (await refusal('reloadFile', () => PluginCommAPI.reloadFile())) === null;
}

/** The device log's words for each way to draw. */
const KIND_WORDS: Record<DrawAs, string> = {stroke: 'pen strokes', polygon: 'shapes', pieces: 'straight pieces'};

/**
 * The old way to draw: makes the elements and inserts them in the note's file in one or two calls, logging the time per
 * element. A fill of over INSERT_PROBE_MIN marks inserts its first INSERT_PROBE marks in a call of its own (insertCalls).
 * It tries the ways of `fallbackKinds` in turn: when the device refuses to make the marks, or refuses them before any
 * went in, the same marks are made again the next way. The caller reloads the note. A reload empties the Supernote's undo
 * list.
 */
async function drawThroughFile(
  groups: FillGroup[],
  page: {filePath: string; page: number},
  layerId: number,
  fillId: string,
  clock: ReturnType<typeof startFillClock>,
): Promise<{pass: {count: number; drawn: number; made: number; inserted: number; failed: string | null}; marks: ColouredElement[]}> {
  /** Inserts the elements made for these marks, and says how many went in. */
  const insert = async (drawn: ColouredElement[], elements: Record<string, unknown>[]) => {
    const kinds = elementKinds(drawn.map(d => d.element));
    const t1 = Date.now();
    const calls = insertCalls(elements.length);
    let failed: string | null = null;
    let went = 0;
    for (const [k, size] of calls.entries()) {
      const part = elements.slice(went, went + size);
      const before = clock.mark();
      try {
        const res = (await timed('fill: insertElements ' + part.length, () => PluginFileAPI.insertElements(page.filePath, page.page, part))) as ApiResponse<boolean>;
        if (!res?.success || res.result === false) {
          failed = 'insertElements failed: ' + describeError(res);
        }
      } catch (e) {
        failed = 'insertElements failed: ' + (e as Error).message;
      }
      if (calls.length > 1) {
        const after = clock.mark();
        const ms = after.atMs - before.atMs;
        logLine(
          `fill: insert call ${k + 1} of ${calls.length}: ${elementKinds(drawn.slice(went, went + size).map(d => d.element))} in ${ms} ms, ` +
            `${perElement(ms, size)} ms per element, asleep ${after.asleepMs - before.asleepMs} ms${failed ? ', ' + failed : ''}`,
        );
      }
      if (failed !== null) {
        break;
      }
      went += part.length;
    }
    const inserted = Date.now() - t1;
    logLine(`fill: inserted ${kinds} in ${inserted} ms, ${perElement(inserted, drawn.length)} ms per element${failed ? ', ' + failed : ''}`);
    return {count: elements.length, drawn: went, inserted, failed};
  };

  const kinds = fallbackKinds(groups);
  let made = 0;
  let inserted = 0;
  for (let k = 0; ; k++) {
    const as = kinds[k];
    const last = k === kinds.length - 1;
    const marks = drawnGroups(groups, as);
    const refused = (why: string) => logLine(`fill: the device refused ${KIND_WORDS[as]} (${why}); trying ${KIND_WORDS[kinds[k + 1]]}`);
    clock.step('make');
    say('make', marks.length, 0);
    const t0 = Date.now();
    let elements: Record<string, unknown>[];
    try {
      elements = await timed('fill: makeElements ' + marks.length, () => makeElements(marks, page.page, layerId, fillId));
    } catch (e) {
      made += Date.now() - t0;
      if (last) {
        throw e;
      }
      refused(messageOf(e));
      continue;
    }
    const took = Date.now() - t0;
    made += took;
    logLine(`fill: made ${elementKinds(marks.map(m => m.element))} in ${took} ms, ${perElement(took, marks.length)} ms per element`);
    clock.step('draw', marks.length, as);
    say('draw', marks.length);
    const pass = await insert(marks, elements);
    await recycleAll(elements);
    inserted += pass.inserted;
    if (pass.failed !== null && pass.drawn === 0 && !last) {
      // Nothing went in, so the same fill can be drawn the next way.
      refused(pass.failed);
      continue;
    }
    return {pass: {...pass, made, inserted}, marks};
  }
}

/** Milliseconds per element, to one decimal. */
function perElement(ms: number, count: number): string {
  return count > 0 ? (ms / count).toFixed(1) : '0';
}

/** One plain description of a failed device call, with its error code. */
export function describeError(res: ApiResponse<unknown> | null | undefined): string {
  if (!res) {
    return 'no response';
  }
  if (res.error) {
    return `${res.error.message ?? 'unknown error'} (code ${res.error.code ?? '?'})`;
  }
  return `unexpected result ${JSON.stringify(res.result)}`;
}
