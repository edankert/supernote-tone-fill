/**
 * Every call to the Supernote lives here: permissions, the page, the lassoed outline, the layers, and drawing the tone.
 * None of these calls can run on the Mac, so each checks the success flag the device gives and says what failed.
 */
import {NativeModules, Vibration} from 'react-native';
import {PluginCommAPI, PluginFileAPI, PluginManager, PluginNoteAPI} from 'sn-plugin-lib';
import type {Size} from './geometry';
import {elementKind, freehandStroke, shapeStroke, type ShapeGeometry} from './outline';
import {
  AWAKE_RELEASED_LINE,
  BENT_LINE_AS,
  NO_LAYERS_MESSAGE,
  SLEEP_TICK_MS,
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
  outlineLayersOf,
  replaceRule,
  drawnGroups,
  elementKinds,
  penWidthFor,
  layerFailedMessage,
  resolveLayerChoice,
  stepLabel,
  toneElementsToRemove,
  type BentLineAs,
  type ColouredElement,
  type DrawnElement,
  type FillGroup,
  type FillReport,
  type FillStage,
  type Layer,
  type LayerChoice,
  type OldTone,
  type PageElement,
} from './plan';
import {newFillId, writeTag} from './tag';
import {isBentLine, usableStrokes, type NativeEdgeAnswer, type NativeEdgeBandAnswer, type NativeGrid, type NativeInside, type OutlineStroke, type Region} from './tone';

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
export const NATIVE_VERSION = 3;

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
 * message, when the plugin host did not load the module or loaded one of another version; the screen then works in
 * JavaScript and writes the reason to the device log (plan.ts bringUpToDateLater). Each call of the returned object runs
 * on a thread of the module's own and rejects when the module throws.
 */
export async function readNativeGrid(): Promise<NativeGrid> {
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
  return {
    findInside: (strokes, page, opts): Promise<NativeInside> => {
      const s = flatStrokes(strokes);
      return mod.findInside(s.points, s.counts, s.widths, page.width, page.height, opts.closeGaps, opts.inner);
    },
    findEdge: (strokes, page, opts): Promise<NativeEdgeAnswer> => {
      const s = flatStrokes(strokes);
      return mod.findEdge(s.points, s.counts, s.widths, page.width, page.height, opts.light, opts.shadow, opts.width, opts.closeGaps);
    },
    bandCells: (id, underInk, boundary, core): Promise<NativeEdgeBandAnswer> => mod.bandCells(id, underInk, boundary, core),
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
 */
export type LassoOutline = {strokes: OutlineStroke[]; shapesOnly: boolean; layers: number[] | null};

/** One lassoed element as the device gives it. `userData` is a tone tag (src/tag.ts) on a mark the plugin drew. */
type LassoElement = {type?: any; geometry?: any; userData?: unknown; [field: string]: any};

/** Reads one lassoed element as an outline line, or null when it gives no usable points. */
async function elementStroke(el: LassoElement): Promise<OutlineStroke | null> {
  const kind = elementKind(el);
  if (kind === 'shape') {
    return shapeStroke(el.geometry as ShapeGeometry, el.thickness);
  }
  if (kind === 'stroke') {
    const acc = el?.stroke?.points;
    if (!acc || typeof acc.size !== 'function' || typeof acc.getRange !== 'function') {
      return null;
    }
    const n = (await acc.size()) as number;
    if (!(n > 1)) {
      return null;
    }
    return freehandStroke((await acc.getRange(0, n)) as unknown[], el.thickness);
  }
  return null;
}

/** Releases the device's copy of each element's points, where the element offers a way to. */
async function recycleAll(elements: LassoElement[]): Promise<void> {
  for (const el of elements) {
    if (typeof el?.recycle === 'function') {
      try {
        await el.recycle();
      } catch {
        // nothing more to free
      }
    }
  }
}

/**
 * Reads the lassoed handwriting and shapes as outline lines.
 * It asks for the lassoed elements first. A freehand stroke gives its points; a shape gives its edge.
 * Marks the plugin drew (tagged `tf1|...`, or the old `tone-fill`) are skipped, so old tone caught by the lasso is never read as outline.
 * When every lassoed element is such a mark, there is no outline and the result is empty.
 * When the call fails, or gives no usable line, it reads the lassoed shapes alone and says so with `shapesOnly`.
 * Shapes read that way carry no tag, so old tone on the outline's layer counts as outline in that case.
 * The element count, how many were skipped as tone, and the first element's fields go to the device log.
 */
export async function readLassoOutline(): Promise<LassoOutline> {
  await ensurePermission(FILE_READ);
  const strokes: OutlineStroke[] = [];
  let onlyTone = false;
  let layers: number[] | null = null;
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
      try {
        for (const el of outline) {
          try {
            const stroke = await elementStroke(el);
            if (stroke) {
              strokes.push(stroke);
            }
          } catch (e) {
            logLine('lasso: could not read one element: ' + (e as Error).message);
          }
        }
      } finally {
        await recycleAll(elements);
      }
      logLine(`lasso: ${strokes.length} outline lines, ${strokes.reduce((n, s) => n + s.points.length, 0)} points, on layers ${layers ? layers.join(',') : 'unknown'}`);
    }
  } catch (e) {
    logLine('lasso: getLassoElements threw: ' + (e as Error).message);
  }
  if (strokes.length > 0) {
    return {strokes, shapesOnly: false, layers};
  }
  if (onlyTone) {
    // The shapes call would give the same tone lines back with no tag, and they would be read as outline.
    logLine('lasso: every lassoed element is tone the plugin drew; no outline');
    return {strokes: [], shapesOnly: false, layers: null};
  }
  const geo = (await timed('lasso: getLassoGeometries', () => PluginCommAPI.getLassoGeometries())) as ApiResponse<ShapeGeometry[]>;
  if (!geo?.success) {
    throw new Error('getLassoGeometries failed: ' + describeError(geo));
  }
  const shapes = Array.isArray(geo.result) ? geo.result : [];
  const fromShapes = shapes.map(g => shapeStroke(g)).filter((s): s is OutlineStroke => s !== null);
  logLine(`lasso: fell back to ${shapes.length} shapes, ${fromShapes.length} outline lines`);
  return {strokes: fromShapes, shapesOnly: true, layers: null};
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
 * The shape the SDK takes for one element, drawn with the technical pen: a straight line from a to b, or a polygon
 * through its points (`GEO_polygon`).
 */
function markGeometry(mark: DrawnElement, penColor: number) {
  return {
    showLassoAfterInsert: false,
    penColor,
    penType: PEN_TYPE_TECHNICAL,
    penWidth: penWidthFor(mark.widthPx),
    type: mark.kind === 'polygon' ? 'GEO_polygon' : 'straightLine',
    points:
      mark.kind === 'polygon'
        ? mark.points.map(p => ({x: p.x, y: p.y}))
        : [
            {x: mark.a.x, y: mark.a.y},
            {x: mark.b.x, y: mark.b.y},
          ],
    ellipseCenterPoint: null,
    ellipseMajorAxisRadius: 0,
    ellipseMinorAxisRadius: 0,
    ellipseAngle: 0,
  };
}

/**
 * Builds one element per mark, a straight line or a polygon, each a shape element (700) with the tag, in the mark's own
 * pen colour. `createElement` answers {success, result: Element}; the element is the result.
 */
async function makeElements(marks: ColouredElement[], pageNum: number, layerId: number, fillId: string): Promise<Record<string, unknown>[]> {
  const elements: Record<string, unknown>[] = [];
  let shown = -1;
  for (const [i, mark] of marks.entries()) {
    const created = (await PluginCommAPI.createElement(700)) as ApiResponse<Record<string, unknown>>;
    if (!created?.success || !created.result) {
      throw new Error(`createElement failed after ${i} of ${marks.length} marks: ` + describeError(created));
    }
    const el = created.result;
    el.pageNum = pageNum;
    el.layerNum = layerId;
    el.geometry = markGeometry(mark.element, mark.penColor);
    el.userData = writeTag({fillId, part: mark.part});
    elements.push(el);
    // The screen hears about every twentieth of the work, so it does not redraw for every mark.
    const share = (i + 1) / marks.length;
    if (Math.floor(share * 20) !== shown) {
      shown = Math.floor(share * 20);
      say('make', marks.length, share);
    }
  }
  return elements;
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
  let draw: {since: ClockMark; count: number} | null = null;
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
      say('draw', draw.count, drawShareAfter(awakeSince(clock, draw.since, now), draw.count));
    }
    return {atMs: now, asleepMs: clock.asleepMs};
  };
  const timer = setInterval(tick, SLEEP_TICK_MS);
  return {
    /**
     * Ticks at once, so a sleep is put down to the step it happened in, then moves on to the next step. The bar keeps
     * moving through the reload, which the screen shows as part of the drawing step.
     */
    step(next: ClockStep, drawCount: number = 0): void {
      const at = tick();
      step = next;
      if (next === 'draw') {
        draw = {since: at, count: drawCount};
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
 * 2. With "Old tone: Replace" on a layer that exists, removes the old tone on it inside the region: every straight line
 *    when the layer holds none of the outline, and only the marks the plugin tagged when it does (replaceRule).
 *    The device log gets one line with the page's element count, how many carry the tag, and how many were removed.
 *    A failure here is reported and does not stop the fill.
 * 3. Makes the layer when it is new.
 * 4. Makes one element per mark, then inserts them and reloads the note, so the page shows the new file. A fill of over
 *    INSERT_PROBE_MIN marks inserts its first INSERT_PROBE marks in a call of their own and the rest in a second call
 *    (insertCalls); the device log gives each call's time and time per mark. A bent line is one polygon or a run of
 *    straight pieces, as BENT_LINE_AS says. When the device refuses the first call and the marks hold polygons, the
 *    same marks are made again as straight pieces and inserted; the device log says so. When the second call fails, the
 *    report says how many marks went in.
 * From start to end the fill's clock watches for the tablet's sleep (startFillClock); the report and the last log line
 * give the time asleep. Before its first device call the fill asks the tablet's vibration service to hold the tablet
 * awake for holdMs of the expected count, and it gives the hold back in every ending.
 * Throws when nothing could be drawn before any mark went in; a failed insert is reported in `error`.
 */
export async function drawTone(
  groups: FillGroup[],
  page: {filePath: string; page: number},
  opts: {layer: LayerChoice; oldTone: OldTone; region: Region; outlineLayers: number[] | null},
): Promise<FillReport> {
  if (!isNoteFile(page.filePath)) {
    throw new Error('Tone Fill works in notes only.');
  }
  // The count the steps show: the elements of every group, drawn the way this build draws bent lines.
  const expected = drawnGroups(groups, BENT_LINE_AS).length;
  // One id for every mark of this fill, also for the second try with straight pieces.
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
  page: {filePath: string; page: number},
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
    throw new Error(NO_LAYERS_MESSAGE);
  }
  if (!layersRes?.success || !Array.isArray(layersRes.result)) {
    throw new Error('getLayers failed: ' + describeError(layersRes));
  }
  const target = resolveLayerChoice(layersRes.result, opts.layer);
  if (!target) {
    throw new Error('There is no layer to draw on: the name is empty, or the page no longer has that layer.');
  }

  let removed = 0;
  let removeFailed: string | null = null;
  if (opts.oldTone === 'replace' && target.exists) {
    clock.step('remove');
    say('remove', expected);
    try {
      const listed = (await timed('fill: getElements', () => PluginFileAPI.getElements(page.page, page.filePath))) as ApiResponse<PageElement[]>;
      if (!listed?.success || !Array.isArray(listed.result)) {
        removeFailed = 'getElements failed: ' + describeError(listed);
      } else {
        // Every straight line and every bent line (polygon) on the tone layer in the area goes when that layer holds none of the outline (TONE_GEOMETRIES); else only tagged marks.
        const rule = replaceRule(opts.outlineLayers, target.layerId);
        const nums = toneElementsToRemove(listed.result, target.layerId, opts.region, rule);
        if (nums.length > 0) {
          const del = (await timed('fill: deleteElements ' + nums.length, () => PluginFileAPI.deleteElements(page.filePath, page.page, nums))) as ApiResponse<boolean>;
          if (del?.success && del.result !== false) {
            removed = nums.length;
          } else {
            removeFailed = 'deleteElements failed: ' + describeError(del);
          }
        }
        // Shows on the device whether the tag survives in the note: 0 tagged after a tagged fill means it does not.
        const tags = countToneTags(listed.result);
        logLine(`replace: rule ${rule}, page has ${listed.result.length} elements, ${tags.tagged} tagged tf1, ${tags.old} tagged tone-fill, ${removed} removed`);
      }
    } catch (e) {
      removeFailed = (e as Error).message;
    }
  }

  if (!target.exists) {
    clock.step('layer');
    const made = (await timed('fill: insertLayer', () =>
      PluginFileAPI.insertLayer(page.filePath, page.page, {layerId: target.layerId, name: target.name, isCurrentLayer: false, isVisible: true}),
    )) as ApiResponse<boolean>;
    if (!made?.success || made.result === false) {
      logLine('fill: insertLayer failed: ' + describeError(made));
      throw new Error(layerFailedMessage(target.name));
    }
  }

  // Makes the elements and inserts them in one or two calls, logging the time per element for the kinds drawn.
  const makeAndInsert = async (drawn: ColouredElement[]) => {
    const kinds = elementKinds(drawn.map(d => d.element));
    clock.step('make');
    say('make', drawn.length, 0);
    const t0 = Date.now();
    const elements = await timed('fill: makeElements ' + drawn.length, () => makeElements(drawn, page.page, target.layerId, fillId));
    const made = Date.now() - t0;
    logLine(`fill: made ${kinds} in ${made} ms, ${perElement(made, drawn.length)} ms per element`);
    clock.step('draw', drawn.length);
    say('draw', drawn.length);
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
    return {count: elements.length, drawn: went, made, inserted, failed};
  };

  let bentAs: BentLineAs = BENT_LINE_AS;
  let marks = drawnGroups(groups, bentAs);
  let pass = await makeAndInsert(marks);
  let makeMs = pass.made;
  let insertMs = pass.inserted;
  if (pass.failed !== null && pass.drawn === 0 && marks.some(m => m.element.kind === 'polygon')) {
    // The device refused the polygons before any mark went in: the same fill again, the bent lines as straight pieces.
    bentAs = 'pieces';
    logLine('fill: the device refused the polygons (' + pass.failed + '); drawing the bent lines as straight pieces');
    marks = drawnGroups(groups, bentAs);
    pass = await makeAndInsert(marks);
    makeMs += pass.made;
    insertMs += pass.inserted;
  }
  const error = pass.failed;

  // The file changed under the open note; reload so the page matches it. A failed reload is reported, not fatal.
  clock.step('reload');
  let reloaded = false;
  try {
    const rel = (await timed('fill: reloadFile', () => PluginCommAPI.reloadFile())) as ApiResponse<boolean>;
    reloaded = !!rel?.success && rel.result !== false;
  } catch {
    // reported below
  }

  const asleepMs = clock.stop();
  const report: FillReport = {
    requested: marks.length,
    drawn: pass.drawn,
    removed,
    removeFailed,
    reloaded,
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
      `${groups.some(g => g.lines.some(isBentLine)) ? ', bent lines as ' + bentAs : ''}, ` +
      `${removed} old marks removed${removeFailed ? ' (remove failed: ' + removeFailed + ')' : ''}, ` +
      `make ${makeMs} ms, insert ${insertMs} ms, total ${report.totalMs} ms, asleep ${asleepMs} ms${reloaded ? '' : ', reload failed'}${error ? ', ' + error : ''}`,
  );
  return report;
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
