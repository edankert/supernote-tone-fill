import {readFileSync, readdirSync} from 'fs';
import {join} from 'path';
import {
  ANGLE_CHOICES,
  BACKGROUND_LAYER_ID,
  DRAW_AS,
  CLOSE_GAPS_CHOICES,
  DEFAULT_SETTINGS,
  DENSITY_DEFAULT,
  DENSITY_MAX,
  DENSITY_MIN,
  DENSITY_STEP,
  FADE_ROWS,
  FADE_ROW_DESCRIPTIONS,
  FADE_ROW_NAMES,
  FADE_TOWARD_CHOICES,
  FADE_TO_DEFAULT,
  FADE_TO_MAX,
  FADE_TO_MIN,
  FADE_TO_STEP,
  HAND_CHOICES,
  INNER_CHOICES,
  LAYER_DESCRIPTION_WHITE,
  NO_FADE_NOTE,
  MARK_SECONDS,
  DRAW_SHARE_HOLD,
  LEFT_ON_LAYER_SENTENCE,
  MISPLACED_SENTENCE,
  fallbackKinds,
  UNDO_REFUSED_SENTENCE,
  boundsOfMarks,
  boxFor,
  lassoBox,
  sameBox,
  FILL_FIXED_SECONDS,
  MAIN_ROWS,
  MAX_MARKS,
  NOTHING_MESSAGE,
  NO_LAYERS_MESSAGE,
  OLD_TONE_CHOICES,
  OPEN_MESSAGE,
  OPEN_PAGE_LABEL,
  PATTERN_CHOICES,
  PROGRESS_BLOCKS,
  ROW_DESCRIPTIONS,
  ROW_DESCRIPTION_MAX,
  ROW_NAMES,
  SAMPLE_DESCRIPTION,
  SAMPLE_NAME,
  STAGE_SHARES,
  SHADE_CHOICES,
  SIZE_CHOICES,
  STYLE_CHOICES,
  TONE_LAYER_NAME,
  TONE_PAGE_ROWS,
  TONE_TAG,
  TOWARD_LIGHT_CHOICES,
  WHITE_SHADE,
  aboutTime,
  applyStyle,
  changeRows,
  drawShareAfter,
  drawnElements,
  elementKinds,
  polygonPoints,
  closesAfterFill,
  costLine,
  fadeApplies,
  fadeOf,
  fadeRowApplies,
  fadeSummary,
  fillMessage,
  barShare,
  fillProgress,
  fillSeconds,
  undoNotice,
  unreadSentence,
  foundSentence,
  freshLayerName,
  isNoteFile,
  isToneElement,
  countToneTags,
  canMakeLayer,
  freeLayerId,
  layerChoiceFor,
  layerDescription,
  layersTopFirst,
  layersVerdict,
  nearRegion,
  openingFor,
  penWidthFor,
  pickableLayers,
  progressBar,
  recallSettings,
  rememberSettings,
  resolveLayerChoice,
  sampleBar,
  sampleGround,
  sampleRegion,
  showsMoreBelow,
  stepDensity,
  stepFadeTo,
  stepLabel,
  subPageCost,
  toneElementsToRemove,
  outlineLayersOf,
  replaceRule,
  toneOptionsOf,
  toneRowApplies,
  EDGE_PATTERN_CHOICES,
  toneSummary,
  INSERT_PROBE,
  INSERT_PROBE_MIN,
  SLEEP_GAP_MS,
  SLEEP_NOTICE,
  SWITCH_OFF_SENTENCE,
  AWAKE_RELEASED_LINE,
  HOLD_MAX_MS,
  HOLD_MIN_MS,
  HOLD_REARM_MS,
  asksAgain,
  awakeAskedLine,
  awakeFailedLine,
  awakeReleaseFailedLine,
  holdMs,
  holdPattern,
  sleepNoticeShown,
  SLEEP_TICK_MS,
  asleepBetween,
  awakeSince,
  insertCalls,
  minutesAndSeconds,
  sleepLine,
  sleptSentence,
  startSleepClock,
  tickSleepClock,
  type FillReport,
  type RowKey,
  type ToneSettings,
} from '../src/plan';
import {
  OVERVIEW_FRAME_LINE_PX,
  OVERVIEW_MARGIN_PX,
  OVERVIEW_POINT_STEP_PX,
  ROW_MARGIN,
  SAMPLE_FRAME,
  SAMPLE_GAP,
  SAMPLE_SIDE_PX,
  SAMPLE_TEXT_MIN_WIDTH,
  overviewCorner,
  overviewFrame,
  overviewLine,
  overviewLines,
  overviewPagePoint,
  overviewView,
  sampleSide,
  type OverviewView,
} from '../src/plan';
import type {Point} from '../src/geometry';
import {
  CODE_LOADED_AT,
  WORKING_OUT_TEXT,
  WORK_DELAY_MS,
  WORK_MADE_FROM,
  WORK_SHOWN,
  WORK_WORDS,
  bringUpToDate,
  currentWork,
  fillLine,
  fillStateOf,
  latestWork,
  loadLine,
  openLine,
  runInTurns,
  settingsInShort,
  tapLine,
  noteTap,
  oneTap,
  tapsWaitingCount,
  workKeys,
  workNeeded,
  workOnPage,
  workOut,
  type ScreenKind,
  type ScreenPage,
  type WorkInputs,
  type WorkPiece,
  type WorkStore,
} from '../src/plan';
import {
  SAMPLE_DRAG_REDRAW_MS,
  SAMPLE_REAL_DESCRIPTION,
  cutToWindow,
  foundRegionOf,
  isDoubleTap,
  moveSample,
  realSample,
  redrawDuringDrag,
  sampleCorner,
  sampleDescription,
  sampleDragLine,
  sampleLimits,
  sampleStart,
} from '../src/plan';
import {KEPT_WORK, forgetWork, heldVerdict, lassoRectForArea, lassoVerdict, markCopyOf, compareStrokes, markPrintOf, numberRuns, sameMark, withListedPoints, type PageElement} from '../src/plan';
import {BUTTON_EDGE_TONE, BUTTON_TONE_FILL, REMOVED_BUTTON_ID} from '../src/buttons';
import {
  DEFAULT_EDGE_SETTINGS,
  EDGE_FADE_SHAPE,
  EDGE_MAIN_ROWS,
  EDGE_ROW_DESCRIPTIONS,
  EDGE_ROW_NAMES,
  EDGE_WIDTH_CHOICES,
  EMPTY_CAST_FRONT_MESSAGE,
  EMPTY_CAST_MESSAGE,
  EMPTY_FORM_MESSAGE,
  SCREEN_TITLES,
  applyEdgeStyle,
  edgeCostLine,
  edgeFoundSentence,
  edgeOptionsOf,
  edgePatternOf,
  edgeSample,
  edgeSummary,
  edgeToneOptionsOf,
  edgeToneSummary,
  foundLine,
  pickEdgePattern,
  rowApplies,
  rowDescription,
} from '../src/plan';
import {
  BOUNDARY_CHOICES,
  CORE_CHOICES,
  FRONT_LABEL,
  LIGHT_DESCRIPTION,
  LIGHT_PAD,
  LIGHT_ROW_NAME,
  REACH_CHOICES,
  SHADOW_CHOICES,
  SHADOW_PAGE_ROWS,
  SHADOW_PAGE_TITLE,
  SHADOW_ROW_DESCRIPTIONS,
  SHADOW_ROW_NAMES,
  emptyBandMessage,
  lightWords,
  pickLight,
  shadowRowApplies,
  SHADING_CHOICES,
  type Shading,
} from '../src/plan';
import {
  EDGE_SAMPLE_LINE_PX,
  SAMPLE_BALL_RADIUS_PX,
  SUN_RADIUS_PX,
  edgeBandOf,
  edgeGroundOf,
  edgeSampleScene,
  edgeToneLines,
  fillMarks,
  frameBox,
  insideOf,
  ringBox,
  sampleBox,
  straightPieces,
  sunMarks,
  sunPlace,
  toneFillLines,
  toneSampleLight,
  toneSampleScene,
  type EdgeSettings,
  type SampleOutlines,
} from '../src/plan';
import {
  BACKGROUND_CHOICES,
  BACKGROUND_SAME_TEXT,
  backgroundDescription,
  backgroundLines,
  backgroundOf,
  backgroundOn,
  drawnGroups,
  fillGroups,
  tonePageRows,
  backgroundUnderInk,
  underInkFor,
  edgeBackgroundLines,
  edgeBackgroundSettings,
} from '../src/plan';
import {EDGE_WIDTH_PX, NO_FADE, REACH_SHARE, edgeLines, findEdgeBand, type EdgeBand, type EdgePattern, type Light, type OutlineStroke, type Shadow, type ToneMark} from '../src/tone';
import {
  COVERS_CHOICES,
  COVERS_DESCRIPTION,
  COVERS_NEEDS_BACKGROUND_TEXT,
  COVERS_ROW_NAME,
  MORE_BELOW_HEIGHT,
  MORE_BELOW_TOLERANCE,
  coversApplies,
  listLine,
  shadingPageRows,
  coversDescription,
  shadeBackgroundLines,
  shadeOnly,
} from '../src/plan';
import {edgeBandFrom, fadeShare, type EdgeGround, type ToneLine} from '../src/tone';
import {TONE_CELL, findInside, inRegion, isBentLine, toneLines, toneMarks, type Angle, type BentLine, type Fade, type FadeDirection, type FadeShape, type Pattern, type Region} from '../src/tone';

/**
 * A hand-made region: a 10 × 10 grid of 2 px cells starting at (100, 100), with the 6 × 6 cells from column 2 to 7 and
 * row 2 to 7 to fill. So the tone covers the page square from (104, 104) to (116, 116).
 */
/** The fade shapes the Shading page reaches: None, and Flat and Form each with an arrow or with Front (fadeOf). */
const SCREEN_FADES: FadeShape[] = ['none', 'straight', 'round', 'lit', 'outline'];

function squareRegion(): Region {
  const cols = 10;
  const rows = 10;
  const cells = new Uint8Array(cols * rows);
  for (let r = 2; r <= 7; r++) {
    for (let c = 2; c <= 7; c++) {
      cells[r * cols + c] = 1;
    }
  }
  return {cols, rows, cell: 2, origin: {x: 100, y: 100}, cells, bounds: {left: 104, top: 104, right: 116, bottom: 116}, areaPx: 144, areas: 1};
}

/** The height of the wide, low box that many tests draw the made-up scenes in. */
const STRIP_HEIGHT_PX = 180;

describe('row texts', () => {
  it('has the texts of the task note, word for word', () => {
    expect(ROW_DESCRIPTIONS).toEqual({
      tone: 'The pattern of the tone, with its angle, density, size and shade.',
      fade: 'Shades the area from the light: Flat, as one flat surface, or Form, by its outline.',
      style: 'A preset: one tap sets Pattern, Hand and Toward the light. Plain keeps the pattern.',
      pattern: 'Lines, Crossed, Dots, Solid, Along the walls, or Layered: darker adds line angles.',
      angle: 'The direction of the lines, or of the rows of dots. Along follows the walls instead.',
      density: 'How much of the area is covered with ink. A higher number gives a darker tone.',
      size: 'Fine: thin lines or small dots, close together. Coarse: bold ones, further apart.',
      hand: 'Even: exact lines and dots. Steady and Loose: a little uneven, as if drawn by hand.',
      towardLight: 'Where a fade gets too light for a line, it stops, or breaks up into dashes and dots.',
      shade: 'White covers what is under it and shows only over darker ink. Black prints strongest.',
      background: 'A solid colour drawn under the marks, in the same fill. None: paper between them.',
      closeGaps: 'Bridges small gaps in the outline, so the tone does not leak out through them.',
      inner: 'Fill: all as one area. Skip: leave inner shapes empty. Each: every area on its own.',
      oldTone: 'Replace: tone already inside this outline is removed. Keep: the new tone is added.',
      layer: 'The tone goes on this layer. Move it below your drawing in the Layers panel.',
    });
  });
  it('keeps every text to one line on the device, at most 85 characters', () => {
    expect(ROW_DESCRIPTION_MAX).toBe(85);
    for (const key of [...MAIN_ROWS, ...TONE_PAGE_ROWS]) {
      expect(ROW_DESCRIPTIONS[key].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
      expect(ROW_DESCRIPTIONS[key]).not.toMatch(/shape tool/i);
    }
    expect(LAYER_DESCRIPTION_WHITE.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    expect(NO_FADE_NOTE.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });
  it('tells the user to keep a white layer above the drawing, and any other layer below it', () => {
    expect(LAYER_DESCRIPTION_WHITE).toBe('White covers the ink on layers below it. Keep this layer above the drawing it covers.');
    expect(layerDescription(WHITE_SHADE)).toBe(LAYER_DESCRIPTION_WHITE);
    for (const shade of [0, 157, 201]) {
      expect(layerDescription(shade)).toBe(ROW_DESCRIPTIONS.layer);
    }
  });
  it('lists the six rows of the main screen and the nine rows of the Tone page, each with a name and a text', () => {
    expect(MAIN_ROWS).toEqual(['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer']);
    expect(MAIN_ROWS.map(k => ROW_NAMES[k])).toEqual(['Tone', 'Shading', 'Close gaps', 'Inner shapes', 'Old tone', 'Layer']);
    expect(TONE_PAGE_ROWS).toEqual(['style', 'pattern', 'angle', 'density', 'size', 'hand', 'towardLight', 'shade', 'background']);
    expect(TONE_PAGE_ROWS.map(k => ROW_NAMES[k])).toEqual(['Preset', 'Pattern', 'Angle', 'Density', 'Size', 'Hand', 'Toward the light', 'Shade', 'Background']);
    expect(Object.keys(ROW_DESCRIPTIONS).sort()).toEqual([...MAIN_ROWS, ...TONE_PAGE_ROWS].sort() as RowKey[]);
    expect(Object.keys(ROW_NAMES).sort()).toEqual([...MAIN_ROWS, ...TONE_PAGE_ROWS].sort() as RowKey[]);
  });
});

describe('the choices', () => {
  it('offers the choices of the table, with the labels the screen shows', () => {
    expect(PATTERN_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['lines', 'Lines'],
      ['crossed', 'Crossed'],
      ['dots', 'Dots'],
      ['solid', 'Solid'],
      ['along', 'Along'],
      ['layered', 'Layered'],
    ]);
    expect(ANGLE_CHOICES).toEqual([
      {value: 0, label: '0°'},
      {value: 45, label: '45°'},
      {value: 90, label: '90°'},
      {value: 135, label: '135°'},
    ]);
    expect(SIZE_CHOICES.map(c => c.value)).toEqual(['fine', 'medium', 'coarse']);
    expect(SHADE_CHOICES.map(c => [c.label, c.value])).toEqual([
      ['Black', 0],
      ['Dark grey', 157],
      ['Light grey', 201],
      ['White', 254],
    ]);
    // White is the SDK's pen colour 0xFE, with a white square (the screen gives every square a black border).
    expect(WHITE_SHADE).toBe(0xfe);
    expect(SHADE_CHOICES.find(c => c.value === WHITE_SHADE)?.swatch).toBe('#ffffff');
    expect(CLOSE_GAPS_CHOICES.map(c => c.value)).toEqual(['off', 'small', 'large']);
    expect(INNER_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['fill', 'Fill'],
      ['skip', 'Skip'],
      ['each', 'Each'],
    ]);
    expect(OLD_TONE_CHOICES.map(c => c.label)).toEqual(['Replace', 'Keep']);
    expect(HAND_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['even', 'Even'],
      ['steady', 'Steady'],
      ['loose', 'Loose'],
    ]);
    expect(TOWARD_LIGHT_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['stops', 'Stops'],
      ['breaksUp', 'Breaks up'],
    ]);
  });
  it('starts on Lines, 45°, 30 %, Medium, Even, Stops, Black, no background under the whole shape, no shading, the light top left, Soft, Half, no Core, gaps off, Fill, Replace, the Tone layer and the Plain preset', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      pattern: 'lines',
      angle: 45,
      density: 30,
      size: 'medium',
      hand: 'even',
      towardLight: 'stops',
      shade: 0,
      background: null,
      covers: 'whole',
      shading: 'none',
      fadeToward: 'edges',
      fadeTo: 0,
      light: 'upLeft',
      boundary: 'soft',
      reach: 'half',
      core: false,
      closeGaps: 'off',
      inner: 'fill',
      oldTone: 'replace',
      layerName: 'Tone',
      preset: 'plain',
    });
    expect(TONE_LAYER_NAME).toBe('Tone');
  });
});

describe('the Shading page', () => {
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});

  it('has seven rows, each with a name and a text of at most 85 characters', () => {
    expect(FADE_ROWS).toEqual(['shading', 'light', 'fadeToward', 'fadeTo', 'boundary', 'reach', 'core']);
    expect(FADE_ROWS.map(k => FADE_ROW_NAMES[k])).toEqual(['Shading', 'Light', 'Fades toward', 'Fade to', 'Boundary', 'Reach', 'Core']);
    expect(FADE_ROW_DESCRIPTIONS).toEqual({
      shading: 'Flat: one flat surface, across or in rings. Form: the shadow follows the outline.',
      light: 'Where the light comes from: a side, a corner, or Front. Edge tone uses it too.',
      fadeToward: 'With the light at Front: lighter toward the edges, or toward the middle.',
      fadeTo: 'The density where the fade ends. 0 % fades to nothing.',
      boundary: 'Soft: the shadow fades out. Hard: one flat tone that stops at a clean line.',
      reach: 'How much of the area lies in shadow, from the side away from the light.',
      core: 'On: darkest just inside the edge of the shadow, half as dark behind it.',
    });
    for (const key of FADE_ROWS) {
      expect(FADE_ROW_DESCRIPTIONS[key].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
  });

  it('offers None, Flat and Form in one row of three buttons, and two ends', () => {
    expect(SHADING_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['none', 'None'],
      ['flat', 'Flat'],
      ['form', 'Form'],
    ]);
    expect(SHADING_CHOICES.map(c => c.label)).toEqual(['None', 'Flat', 'Form']);
    expect(FADE_TOWARD_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['edges', 'Edges'],
      ['middle', 'Middle'],
    ]);
  });

  it('steps "Fade to" by 10 between 0 and 100 and stops at the ends', () => {
    expect([FADE_TO_MIN, FADE_TO_MAX, FADE_TO_STEP, FADE_TO_DEFAULT]).toEqual([0, 100, 10, 0]);
    expect(stepFadeTo(0, 1)).toBe(10);
    expect(stepFadeTo(0, -1)).toBe(0);
    expect(stepFadeTo(90, 1)).toBe(100);
    expect(stepFadeTo(100, 1)).toBe(100);
    expect(stepFadeTo(40, -1)).toBe(30);
  });

  it('remembers the shading and the fade with the other choices', () => {
    const before = recallSettings();
    rememberSettings(settings({shading: 'flat', light: 'front', fadeToward: 'middle', fadeTo: 20}));
    expect(recallSettings()).toMatchObject({shading: 'flat', light: 'front', fadeToward: 'middle', fadeTo: 20});
    expect(recallSettings()).not.toHaveProperty('fadeDirection');
    rememberSettings(before);
  });
});

describe('stepDensity', () => {
  it('steps by 10 between 10 and 100 and stops at the ends', () => {
    expect([DENSITY_MIN, DENSITY_MAX, DENSITY_STEP, DENSITY_DEFAULT]).toEqual([10, 100, 10, 30]);
    expect(stepDensity(30, 1)).toBe(40);
    expect(stepDensity(30, -1)).toBe(20);
    expect(stepDensity(10, -1)).toBe(10);
    expect(stepDensity(100, 1)).toBe(100);
  });
});

describe('remembered choices', () => {
  afterEach(() => {
    rememberSettings(DEFAULT_SETTINGS);
  });
  it('opens on the defaults, then on the last choices made', () => {
    expect(recallSettings()).toEqual(DEFAULT_SETTINGS);
    rememberSettings({...DEFAULT_SETTINGS, pattern: 'dots', density: 70, layerName: 'Shading'});
    expect(recallSettings()).toEqual({...DEFAULT_SETTINGS, pattern: 'dots', density: 70, layerName: 'Shading'});
  });
  it('hands out copies, so a change on the screen is kept only when it is remembered', () => {
    const s = recallSettings();
    s.density = 90;
    expect(recallSettings().density).toBe(30);
  });
});

describe('A picture for each lasso item, and button 101 removed (TASK-0026)', () => {
  const root = join(__dirname, '..');

  it('keeps the button ids of Shape tone and Edge tone, and keeps 101, the id of a removed item, out of use', () => {
    expect(BUTTON_TONE_FILL).toBe(100);
    expect(BUTTON_EDGE_TONE).toBe(102);
    expect(REMOVED_BUTTON_ID).toBe(101);
  });

  it('opens Shape tone for 100, Edge tone for 102, and nothing for 101 or any other id', () => {
    expect(openingFor(BUTTON_TONE_FILL)).toBe('fill');
    expect(openingFor(BUTTON_EDGE_TONE)).toBe('edge');
    expect(openingFor(REMOVED_BUTTON_ID)).toBeNull();
    expect(openingFor(101)).toBeNull();
    expect(openingFor(7)).toBeNull();
  });

  it('registers two lasso items in index.js, each with a picture of its own, and unregisters 101 when the code loads', () => {
    const index = readFileSync(join(root, 'index.js'), 'utf8');
    const items = [
      ...index.matchAll(
        /registerButton\(2, \['NOTE'\], \{\s*id: (\w+),\s*name: '([^']+)',\s*icon: Image\.resolveAssetSource\(require\('\.\/assets\/([\w-]+\.png)'\)\)\.uri,\s*editDataTypes: \[0, 5\],\s*showType: 1,/g,
      ),
    ].map(m => [m[1], m[2], m[3]]);
    expect(items).toEqual([
      ['BUTTON_TONE_FILL', 'Shape tone', 'icon-tone-fill.png'],
      ['BUTTON_EDGE_TONE', 'Edge tone', 'icon-edge-tone.png'],
    ]);
    expect(index.match(/\bregisterButton\(/g)).toHaveLength(2);
    expect(index).toMatch(/PluginManager\.unregisterButton\(REMOVED_BUTTON_ID\)/);
    expect(SCREEN_TITLES).toEqual({fill: 'Shape tone', edge: 'Edge tone'});
    // The plugin's own icon is unchanged.
    expect(JSON.parse(readFileSync(join(root, 'PluginConfig.json'), 'utf8')).iconPath).toBe('assets/icon@3x.png');
  });

  it('has each picture as an SVG and as RGBA PNGs of 48, 96 and 144 px, as assets/icon.png has', () => {
    /** Width, height and colour type from a PNG's header; colour type 6 is RGBA. */
    const header = (file: string) => {
      const png = readFileSync(join(root, 'assets', file));
      return {width: png.readUInt32BE(16), height: png.readUInt32BE(20), colourType: png[25]};
    };
    for (const name of ['icon', 'icon-tone-fill', 'icon-edge-tone']) {
      expect(header(name + '.png')).toEqual({width: 48, height: 48, colourType: 6});
      expect(header(name + '@2x.png')).toEqual({width: 96, height: 96, colourType: 6});
      expect(header(name + '@3x.png')).toEqual({width: 144, height: 144, colourType: 6});
      expect(readFileSync(join(root, 'assets', name + '.svg'), 'utf8')).toMatch(/viewBox="0 0 48 48"/);
    }
  });
});

describe('foundSentence', () => {
  it('names the areas found and their size', () => {
    const region = {...squareRegion(), bounds: {left: 100, top: 50, right: 412, bottom: 330}, areas: 1};
    expect(foundSentence({ok: true, region})).toBe('Found 1 closed area, 312 × 280 px.');
    const three = {...squareRegion(), bounds: {left: 0.4, top: 10, right: 640.2, bottom: 420.4}, areas: 3};
    expect(foundSentence({ok: true, region: three})).toBe('Found 3 closed areas, 640 × 410 px.');
  });
  it('says the outline has a gap, or that nothing was selected', () => {
    expect(foundSentence({ok: false, reason: 'open'})).toBe('The lines you selected do not close: the outline has a gap. Try Close gaps.');
    expect(foundSentence({ok: false, reason: 'nothing'})).toBe('Select the outline of an area with the lasso first.');
    expect(OPEN_MESSAGE).toMatch(/Close gaps/);
    // A line that could not be read is named, so a gap is not blamed on the drawing (TASK-0075).
    expect(unreadSentence(0)).toBeNull();
    expect(unreadSentence(1)).toBe('1 selected line could not be read, so it does not count as part of the outline. Draw it again.');
    expect(unreadSentence(3)).toBe('3 selected lines could not be read, so they do not count as part of the outline. Draw them again.');
    expect(NOTHING_MESSAGE).toMatch(/lasso/);
  });
});

describe('costLine', () => {
  it('takes 11 s, and 0.0105 s for each mark as a pen stroke or 0.0784 s as a shape (TASK-0028, TASK-0073)', () => {
    expect(MARK_SECONDS.stroke).toEqual({make: 0.0064, write: 0.0041});
    expect(MARK_SECONDS.polygon).toEqual({make: 0.0057, write: 0.0727});
    expect(MARK_SECONDS.pieces).toEqual(MARK_SECONDS.polygon);
    expect(FILL_FIXED_SECONDS).toBe(11);
    expect(fillSeconds(0)).toBe(11);
    expect([300, 740, 3000].map(n => fillSeconds(n))).toEqual([expect.closeTo(14.15, 9), expect.closeTo(18.77, 9), expect.closeTo(42.5, 9)]);
    expect(fillSeconds(800, 'polygon')).toBeCloseTo(73.72, 9);
    expect(costLine(800, 'dots').text).toBe('800 dots, about 19 seconds');
  });
  it('counts lines, or dots for the Dots pattern', () => {
    expect(costLine(45, 'lines')).toEqual({text: '45 lines, about 11 seconds', canFill: true});
    expect(costLine(312, 'dots')).toEqual({text: '312 dots, about 14 seconds', canFill: true});
    expect(costLine(80, 'crossed').text).toBe('80 lines, about 12 seconds');
    expect(costLine(1, 'lines').text).toBe('1 line, about 11 seconds');
  });
  it('says "about 1 second" under 2 seconds and speaks in minutes from 90 seconds on', () => {
    expect(aboutTime(0.15)).toBe('about 1 second');
    expect(aboutTime(1.95)).toBe('about 1 second');
    expect(aboutTime(2)).toBe('about 2 seconds');
    expect(aboutTime(89)).toBe('about 89 seconds');
    expect(aboutTime(90)).toBe('about 2 minutes');
    expect(costLine(600, 'lines').text).toBe('600 lines, about 17 seconds');
    expect(costLine(2500, 'lines').text).toBe('2500 lines, about 37 seconds');
    expect(costLine(3000, 'dots').text).toBe('3000 dots, about 43 seconds');
  });
  it('says on the Tone and Shading pages that the line is about the fill', () => {
    expect(subPageCost(costLine(45, 'lines'))).toBe('This fill: 45 lines, about 11 seconds');
    // A refusal already says what it is about.
    expect(subPageCost(costLine(4120, 'dots'))).toBe('Too many marks (4120). Choose a coarser Size or a lower Density.');
    expect(subPageCost(costLine(0, 'lines'))).toBe(costLine(0, 'lines').text);
  });
  it('refuses more than 3000 marks, and turns Fill off when no mark fits', () => {
    expect(MAX_MARKS).toBe(3000);
    expect(costLine(3000, 'dots').canFill).toBe(true);
    expect(costLine(4120, 'dots')).toEqual({text: 'Too many marks (4120). Choose a coarser Size or a lower Density.', canFill: false});
    expect(costLine(0, 'lines').canFill).toBe(false);
  });
});

describe('penWidthFor', () => {
  it('gives 96 pen units a pixel, and never less than 100', () => {
    expect(penWidthFor(1)).toBe(100);
    expect(penWidthFor(2)).toBe(192);
    expect(penWidthFor(4)).toBe(384);
    expect(penWidthFor(1.5)).toBe(144);
    expect(penWidthFor(10.2)).toBe(979);
    expect(penWidthFor(0)).toBe(100);
  });
});

describe('toneElementsToRemove', () => {
  const region = squareRegion();
  // A mark the plugin drew: tagged unless the test passes another userData, or null for none at all.
  const line = (numInPage: number, points: {x: number; y: number}[], layerNum = 3, type = 'straightLine', userData: string | null = TONE_TAG) => ({
    type: 700,
    layerNum,
    numInPage,
    ...(userData === null ? {} : {userData}),
    geometry: {type, points},
  });
  it('tags tone with tone-fill', () => {
    expect(TONE_TAG).toBe('tone-fill');
  });
  it('removes a tagged mark in the region on the layer', () => {
    expect(toneElementsToRemove([line(7, [{x: 105, y: 105}, {x: 115, y: 115}])], 3, region)).toEqual([7]);
  });
  it("keeps an untagged straight line with both ends on the region's edge: the user's outline", () => {
    // The region's cells run from x 104 to 116 and y 104 to 116; this is its top side, drawn with Smart Straight Line.
    const side = {x: 104, y: 104};
    const otherEnd = {x: 116, y: 104};
    expect(toneElementsToRemove([line(1, [side, otherEnd], 3, 'straightLine', null)], 3, region)).toEqual([]);
    expect(toneElementsToRemove([line(2, [side, otherEnd], 3, 'straightLine', '')], 3, region)).toEqual([]);
    expect(toneElementsToRemove([line(3, [side, otherEnd], 3, 'straightLine', 'something else')], 3, region)).toEqual([]);
    // The same line tagged as tone is removed, so only the tag decides.
    expect(toneElementsToRemove([line(4, [side, otherEnd])], 3, region)).toEqual([4]);
  });
  it('keeps a tagged mark on another layer, and a tagged mark outside the region', () => {
    const els = [line(1, [{x: 105, y: 105}, {x: 115, y: 115}], 0), line(2, [{x: 300, y: 300}, {x: 310, y: 310}])];
    expect(toneElementsToRemove(els, 3, region)).toEqual([]);
  });
  it('removes only the tagged marks when tone and an outline share a layer', () => {
    const els = [
      line(1, [{x: 104, y: 104}, {x: 116, y: 104}], 3, 'straightLine', ''),
      line(2, [{x: 116, y: 104}, {x: 116, y: 116}], 3, 'straightLine', ''),
      line(3, [{x: 105, y: 108}, {x: 115, y: 108}]),
      line(4, [{x: 105, y: 112}, {x: 115, y: 112}]),
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([3, 4]);
  });
  it('removes the straight lines on the layer that lie inside the region', () => {
    const els = [line(4, [{x: 105, y: 105}, {x: 115, y: 115}]), line(5, [{x: 110, y: 110}, {x: 111, y: 110}])];
    expect(toneElementsToRemove(els, 3, region)).toEqual([4, 5]);
  });
  it('also removes a line reaching up to 2 cells outside the region, but not 3', () => {
    // The region starts at x 104; two cells out is x 100 to 103.9, three cells out is under 100.
    expect(toneElementsToRemove([line(1, [{x: 100.5, y: 110}, {x: 110, y: 110}])], 3, region)).toEqual([1]);
    expect(toneElementsToRemove([line(2, [{x: 97, y: 110}, {x: 110, y: 110}])], 3, region)).toEqual([]);
    expect(toneElementsToRemove([line(3, [{x: 110, y: 110}, {x: 119.9, y: 110}])], 3, region)).toEqual([3]);
    expect(toneElementsToRemove([line(4, [{x: 110, y: 110}, {x: 120.1, y: 110}])], 3, region)).toEqual([]);
  });
  it('keeps lines on other layers, lines partly outside, and shapes that are not straight lines or polygons', () => {
    const els = [
      line(1, [{x: 105, y: 105}, {x: 115, y: 115}], 0),
      line(2, [{x: 105, y: 105}, {x: 300, y: 115}]),
      line(3, [{x: 105, y: 105}, {x: 115, y: 115}, {x: 110, y: 105}], 3, 'GEO_circle'),
      line(4, [{x: 105, y: 105}, {x: 115, y: 115}, {x: 110, y: 105}], 3, 'GEO_ellipse'),
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([]);
  });
  it('never removes handwriting, or an element missing what is needed to judge it', () => {
    const userData = TONE_TAG;
    const els = [
      {type: 0, layerNum: 3, numInPage: 1, userData, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
      {layerNum: 3, numInPage: 2, userData, geometry: null},
      {layerNum: 3, userData, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
      {layerNum: 3, numInPage: 4, userData, geometry: {type: 'straightLine', points: []}},
      {layerNum: 3, numInPage: 5, userData, geometry: {type: 'straightLine', points: null}},
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([]);
  });
  it("with the rule 'all' removes untagged straight lines in the region too", () => {
    const els = [
      line(1, [{x: 105, y: 108}, {x: 115, y: 108}], 3, 'straightLine', null),
      line(2, [{x: 105, y: 112}, {x: 115, y: 112}]),
      line(3, [{x: 105, y: 110}, {x: 115, y: 110}], 3, 'straightLine', 'something else'),
    ];
    expect(toneElementsToRemove(els, 3, region, 'all')).toEqual([1, 2, 3]);
    expect(toneElementsToRemove(els, 3, region, 'tagged')).toEqual([2]);
    expect(toneElementsToRemove(els, 3, region)).toEqual([2]);
  });
  it("leaves a line with another plugin's tag alone under both rules, and removes tf1 and tone-fill marks under both", () => {
    const els = [
      line(1, [{x: 105, y: 108}, {x: 115, y: 108}], 3, 'straightLine', 'fg1|k3x9a2|ball'),
      line(2, [{x: 105, y: 110}, {x: 115, y: 110}], 3, 'straightLine', 'pg1|k3x9a2|grid|h;x=1'),
      line(3, [{x: 105, y: 112}, {x: 115, y: 112}], 3, 'straightLine', 'tf1|k3x9a2|edge'),
      line(4, [{x: 105, y: 114}, {x: 115, y: 114}], 3, 'straightLine', 'tone-fill'),
      line(5, [{x: 105, y: 116}, {x: 115, y: 116}], 3, 'straightLine', 'my own note'),
      line(6, [{x: 105, y: 118}, {x: 115, y: 118}], 3, 'straightLine', null),
    ];
    expect(toneElementsToRemove(els, 3, region, 'tagged')).toEqual([3, 4]);
    expect(toneElementsToRemove(els, 3, region, 'all')).toEqual([3, 4, 5, 6]);
  });
  it('isToneElement is true for the new tag and the old text only, and countToneTags counts each', () => {
    expect(isToneElement({userData: 'tf1|k3x9a2|background'})).toBe(true);
    expect(isToneElement({userData: 'tone-fill'})).toBe(true);
    for (const userData of ['fg1|k3x9a2|ball', 'tf1|short|edge', 'tf1|k3x9a2|', 'tf1|k3x9a2', 'Tone-Fill', '', undefined, 7]) {
      expect(isToneElement({userData})).toBe(false);
    }
    expect(isToneElement(null)).toBe(false);
    expect(isToneElement({})).toBe(false);
    expect(countToneTags([{userData: 'tf1|k3x9a2|edge'}, {userData: 'tf1|k3x9a2|background'}, {userData: 'tone-fill'}, {userData: 'fg1|k3x9a2|ball'}, {}, null])).toEqual({tagged: 2, old: 1});
  });
  it("with the rule 'all' still keeps other layers, other shapes, handwriting and lines outside the region", () => {
    const els = [
      line(1, [{x: 105, y: 105}, {x: 115, y: 115}], 0, 'straightLine', null),
      line(2, [{x: 105, y: 105}, {x: 300, y: 115}], 3, 'straightLine', null),
      line(3, [{x: 105, y: 105}, {x: 115, y: 115}, {x: 110, y: 105}], 3, 'GEO_circle', null),
      line(5, [{x: 105, y: 105}, {x: 300, y: 115}, {x: 105, y: 105}], 3, 'GEO_polygon', null),
      {type: 0, layerNum: 3, numInPage: 4, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
      {layerNum: 3, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
    ];
    expect(toneElementsToRemove(els, 3, region, 'all')).toEqual([]);
  });
  it("removes the Along pattern's tagged polygons when all their points are in or near the area", () => {
    const ring = [
      {x: 106, y: 106},
      {x: 114, y: 106},
      {x: 114, y: 114},
      {x: 106, y: 114},
      {x: 106, y: 106},
    ];
    const els = [
      line(1, ring, 3, 'GEO_polygon'),
      // There and back: an open bent line drawn as a polygon.
      line(2, [{x: 105, y: 108}, {x: 110, y: 112}, {x: 115, y: 108}, {x: 110, y: 112}, {x: 105, y: 108}], 3, 'GEO_polygon'),
      // One point too far out, on another layer, or not tagged: kept.
      line(3, [...ring.slice(0, 2), {x: 97, y: 110}, ...ring.slice(2)], 3, 'GEO_polygon'),
      line(4, ring, 0, 'GEO_polygon'),
      line(5, ring, 3, 'GEO_polygon', null),
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([1, 2]);
    expect(toneElementsToRemove(els, 3, region, 'tagged')).toEqual([1, 2]);
  });
  it("with the rule 'all' also removes untagged polygons on the tone layer inside the area", () => {
    const ring = [
      {x: 106, y: 106},
      {x: 114, y: 106},
      {x: 114, y: 114},
      {x: 106, y: 106},
    ];
    const els = [line(1, ring, 3, 'GEO_polygon', null), line(2, ring, 3, 'GEO_polygon', 'something else'), line(3, ring, 0, 'GEO_polygon', null)];
    expect(toneElementsToRemove(els, 3, region, 'all')).toEqual([1, 2]);
    expect(toneElementsToRemove(els, 3, region, 'tagged')).toEqual([]);
  });
  it('knows a tagged polygon as tone, so the outline read skips it', () => {
    expect(isToneElement(line(1, [{x: 106, y: 106}], 3, 'GEO_polygon'))).toBe(true);
    expect(isToneElement(line(1, [{x: 106, y: 106}], 3, 'GEO_polygon', null))).toBe(false);
  });
  it('picks the rule from the layers of the outline', () => {
    // The outline on another layer than the tone: everything in the area goes, as before the tag.
    expect(replaceRule([0], 3)).toBe('all');
    expect(replaceRule([0, 1], 3)).toBe('all');
    // The tone layer holds outline, or the layers are not known: only tagged marks.
    expect(replaceRule([3], 3)).toBe('tagged');
    expect(replaceRule([0, 3], 3)).toBe('tagged');
    expect(replaceRule([], 3)).toBe('tagged');
    expect(replaceRule(null, 3)).toBe('tagged');
    expect(replaceRule(undefined, 3)).toBe('tagged');
    expect(replaceRule([0.5], 3)).toBe('tagged');
  });
  it('reads the layers of the outline, each once, or null when one is not known', () => {
    expect(outlineLayersOf([{layerNum: 0}, {layerNum: 2}, {layerNum: 0}])).toEqual([0, 2]);
    expect(outlineLayersOf([])).toEqual([]);
    expect(outlineLayersOf([{layerNum: 0}, {}])).toBeNull();
    expect(outlineLayersOf([{layerNum: '1'}])).toBeNull();
    expect(outlineLayersOf([{layerNum: 1.5}])).toBeNull();
  });
  it('finds a point in the region or near it, and not beyond the grid', () => {
    expect(nearRegion(region, {x: 110, y: 110}, 0)).toBe(true);
    expect(nearRegion(region, {x: 103, y: 110}, 0)).toBe(false);
    expect(nearRegion(region, {x: 103, y: 110}, 1)).toBe(true);
    expect(nearRegion(region, {x: 50, y: 50})).toBe(false);
  });
});

describe('isToneElement', () => {
  it('reads a tagged lasso element as tone, so it is not read as outline', () => {
    expect(isToneElement({type: 700, userData: TONE_TAG})).toBe(true);
  });
  it('reads an untagged lasso element as outline', () => {
    expect(isToneElement({type: 700, userData: ''})).toBe(false);
    expect(isToneElement({type: 700})).toBe(false);
    expect(isToneElement({type: 0, userData: 'tone'})).toBe(false);
    expect(isToneElement({userData: 7})).toBe(false);
    expect(isToneElement(null)).toBe(false);
    expect(isToneElement(undefined)).toBe(false);
  });
  it('keeps the outline and drops the tone from a mixed lasso', () => {
    const lassoed = [{id: 'side', userData: ''}, {id: 'tone', userData: TONE_TAG}, {id: 'stroke'}];
    expect(lassoed.filter(el => !isToneElement(el)).map(el => el.id)).toEqual(['side', 'stroke']);
  });
});

describe('the steps of a fill', () => {
  it('names each step on the progress line', () => {
    expect(stepLabel('remove', 45)).toBe('Removing the old tone');
    expect(stepLabel('make', 45)).toBe('Making 45 marks');
    expect(stepLabel('draw', 45)).toBe('Drawing 45 marks');
    expect(stepLabel('make', 1)).toBe('Making 1 mark');
    expect(stepLabel('save', 45)).toBe('Saving the note');
  });
  it('fills the bar by the share done', () => {
    expect(progressBar(0)).toBe('□'.repeat(PROGRESS_BLOCKS));
    expect(progressBar(0.5)).toBe('■'.repeat(10) + '□'.repeat(10));
    expect(progressBar(2)).toBe('■'.repeat(PROGRESS_BLOCKS));
  });
  it('gives each step its share of the one bar, and drawing most of it', () => {
    expect(STAGE_SHARES).toEqual({save: [0, 0.05], remove: [0.05, 0.2], make: [0.2, 0.5], draw: [0.5, 1]});
    // A step that does not say how far it is stands at the start of its share.
    expect(fillProgress('save')).toBe(0);
    expect(fillProgress('make')).toBeCloseTo(0.2, 9);
    expect(fillProgress('remove')).toBeCloseTo(0.05, 9);
    expect(fillProgress('draw')).toBeCloseTo(0.5, 9);
    // A step that does fills its share bit by bit.
    expect(fillProgress('make', 0.5)).toBeCloseTo(0.35, 9);
    expect(fillProgress('make', 1)).toBeCloseTo(0.5, 9);
    expect(fillProgress('draw', 0.5)).toBeCloseTo(0.75, 9);
    expect(fillProgress('draw', 1)).toBe(1);
    // A share outside 0 to 1, or not a number, never moves the bar out of the step's part.
    expect(fillProgress('draw', 7)).toBe(1);
    expect(fillProgress('make', -1)).toBeCloseTo(0.2, 9);
    expect(fillProgress('make', NaN)).toBeCloseTo(0.2, 9);
  });
  it('only moves forward through a whole fill, also when removing is skipped', () => {
    const steps: [Parameters<typeof fillProgress>[0], number | undefined][] = [
      ['save', undefined],
      ['make', 0],
      ['make', 0.5],
      ['make', 1],
      ['draw', undefined],
      ['draw', 0.3],
      ['draw', 0.95],
    ];
    const shares = steps.map(([stage, fraction]) => fillProgress(stage, fraction));
    for (let i = 1; i < shares.length; i++) {
      expect(shares[i]).toBeGreaterThanOrEqual(shares[i - 1]);
    }
    expect(progressBar(shares[0])).toBe('□'.repeat(20));
    expect(progressBar(shares[shares.length - 1])).toBe('■'.repeat(19) + '□');
  });
  it('keeps the bar where it was when a fill goes back to an earlier step', () => {
    expect(barShare(0, 'save')).toBe(0);
    expect(barShare(0.5, 'make', 0)).toBe(0.5);
    expect(barShare(0.5, 'remove')).toBe(0.5);
    expect(barShare(0.5, 'draw', 0.5)).toBeCloseTo(0.75, 9);
  });
  it('moves the drawing step by the clock, and holds short of the end until the device answers', () => {
    expect(DRAW_SHARE_HOLD).toBe(0.95);
    // 800 pen strokes are expected to take 3.28 s to write, at 4.1 ms a mark (TASK-0074); 800 shapes 58.16 s (TASK-0028).
    expect(drawShareAfter(0, 800)).toBe(0);
    expect(drawShareAfter(1640, 800)).toBeCloseTo(0.5, 9);
    expect(drawShareAfter(3280, 800)).toBe(0.95);
    expect(drawShareAfter(29_080, 800, MARK_SECONDS.polygon.write)).toBeCloseTo(0.5, 9);
    expect(drawShareAfter(600_000, 800)).toBe(0.95);
    expect(drawShareAfter(-5, 800)).toBe(0);
    // No marks: no division by zero.
    expect(drawShareAfter(1000, 0)).toBe(0.95);
  });
});

describe('after a fill', () => {
  const ok: FillReport = {
    requested: 45,
    drawn: 45,
    removed: 12,
    removeFailed: null,
    reloaded: true,
    undo: 'works',
    leftOnLayer: false,
    layerName: 'Tone',
    layerCreated: false,
    makeMs: 3000,
    insertMs: 2000,
    totalMs: 6800,
    error: null,
    asleepMs: 0,
  };
  it('closes the screen after a clean fill', () => {
    expect(closesAfterFill(ok)).toBe(true);
  });
  it('stays open and says what failed', () => {
    const failed = {...ok, drawn: 0, error: 'insertElements failed: busy (code 7)'};
    expect(closesAfterFill(failed)).toBe(false);
    expect(fillMessage(failed, 'lines')).toBe('The tone was not drawn. insertElements failed: busy (code 7)');
    const notRemoved = {...ok, removed: 0, removeFailed: 'getElements failed: no response'};
    expect(closesAfterFill(notRemoved)).toBe(false);
    expect(fillMessage(notRemoved, 'dots')).toBe(
      'Drew 45 dots on the layer "Tone". Could not remove the old tone, so the new tone was added to it. getElements failed: no response',
    );
    const notReloaded: FillReport = {...ok, undo: 'refused', reloaded: false};
    expect(closesAfterFill(notReloaded)).toBe(false);
    expect(fillMessage(notReloaded, 'lines')).toBe(
      'Drew 45 lines on the layer "Tone". Could not reload the note; close and reopen it to see the tone. ' + UNDO_REFUSED_SENTENCE,
    );
  });
  it('closes after a sticker fill whatever the reload says, and stays open with a sentence after the old way', () => {
    expect(closesAfterFill({...ok, reloaded: false})).toBe(true);
    const oldWay: FillReport = {...ok, undo: 'refused'};
    expect(closesAfterFill(oldWay)).toBe(false);
    expect(fillMessage(oldWay, 'lines')).toBe('Drew 45 lines on the layer "Tone". Undo can\'t take this fill away.');
  });
  it('closes after the old way when the page said beforehand that undo would be emptied, and only then', () => {
    const oldWay: FillReport = {...ok, undo: 'refused'};
    expect(closesAfterFill(oldWay, true)).toBe(true);
    for (const trouble of [{reloaded: false}, {leftOnLayer: true}, {removeFailed: 'busy'}, {drawn: 3}, {error: 'busy'}, {undo: 'lost' as const}, {asleepMs: 9000}]) {
      expect(closesAfterFill({...oldWay, ...trouble}, true)).toBe(false);
    }
  });
  it('says before the fill that Replace empties undo when the outline is on the layer the tone goes on', () => {
    const tone = {layerId: 1, exists: true};
    expect(undoNotice([1], tone, 'replace')).toBe(
      "Your outline is on the tone layer. Replacing the tone can't be undone.",
    );
    expect(undoNotice([0, 1], tone, 'replace')).not.toBeNull();
    // Undo works in all of these: old tone is kept, or the outline is on another layer, or the layer is still to be made.
    expect(undoNotice([1], tone, 'keep')).toBeNull();
    expect(undoNotice([0], tone, 'replace')).toBeNull();
    expect(undoNotice([1], {...tone, exists: false}, 'replace')).toBeNull();
    // Not known yet, or not known at all: nothing is claimed.
    expect(undoNotice([1], null, 'replace')).toBeNull();
    expect(undoNotice(null, tone, 'replace')).toBeNull();
  });
  it('says the tone may be in the wrong place when the sticker could be neither placed nor taken away', () => {
    const lost: FillReport = {...ok, undo: 'lost'};
    expect(closesAfterFill(lost)).toBe(false);
    expect(fillMessage(lost, 'lines')).toBe(MISPLACED_SENTENCE);
  });
  it('stays open and says so when the user\'s own layer could not be opened again', () => {
    const left: FillReport = {...ok, leftOnLayer: true};
    expect(closesAfterFill(left)).toBe(false);
    expect(fillMessage(left, 'lines')).toBe('Drew 45 lines on the layer "Tone". ' + LEFT_ON_LAYER_SENTENCE);
  });
  it('places a sticker by the middle of its marks, at the box\'s own size', () => {
    const box = {left: 900, top: 1200, right: 1020, bottom: 1360};
    expect(boxFor({left: 100, top: 200, right: 500, bottom: 400}, box)).toEqual({left: 240, top: 220, right: 360, bottom: 380});
    expect(sameBox(box, {left: 901, top: 1199, right: 1020, bottom: 1360})).toBe(true);
    expect(sameBox(box, {left: 903, top: 1200, right: 1020, bottom: 1360})).toBe(false);
    expect(lassoBox({left: 1, top: 2, right: 3, bottom: 4})).toEqual({left: 1, top: 2, right: 3, bottom: 4});
    expect(lassoBox({left: 1, top: 2, right: 0, bottom: 4})).toBeNull();
    expect(lassoBox({left: 1, top: 2, right: '3', bottom: 4})).toBeNull();
    expect(lassoBox(null)).toBeNull();
    const line = (a: [number, number], b: [number, number]) => ({element: {kind: 'line' as const, a: {x: a[0], y: a[1]}, b: {x: b[0], y: b[1]}, widthPx: 3}, penColor: 0, part: 'shape' as const});
    const poly = {element: {kind: 'polygon' as const, points: [{x: 10, y: 900}, {x: 700, y: 20}], widthPx: 3}, penColor: 0, part: 'shape' as const};
    const penStroke = {...poly, element: {...poly.element, kind: 'stroke' as const}};
    expect(boundsOfMarks([penStroke])).toEqual({left: 10, top: 20, right: 700, bottom: 900});
    expect(boundsOfMarks([line([100, 200], [300, 150]), poly])).toEqual({left: 10, top: 20, right: 700, bottom: 900});
    expect(boundsOfMarks([])).toBeNull();
  });
  it('lets the drawing step go by the sticker time per mark', () => {
    expect(drawShareAfter(500, 100, 0.01)).toBe(0.5);
  });
  it('stays open after a fill the tablet slept through, and says how long it slept', () => {
    // The fill of 2026-12-14: 773 s in all, about 406 s of it asleep.
    const slept = {...ok, requested: 1823, drawn: 1823, totalMs: 773_000, asleepMs: 406_000};
    expect(closesAfterFill(slept)).toBe(false);
    expect(fillMessage(slept, 'lines')).toBe('Drew 1823 lines on the layer "Tone". The tablet slept for 6 min 46 s of the 12 min 53 s. ' + SWITCH_OFF_SENTENCE);
    const sleptAndFailed = {...slept, drawn: 0, error: 'insertElements failed: busy (code 7)'};
    expect(fillMessage(sleptAndFailed, 'lines')).toBe(
      'The tone was not drawn. insertElements failed: busy (code 7) The tablet slept for 6 min 46 s of the 12 min 53 s. ' + SWITCH_OFF_SENTENCE,
    );
  });
  it('says how many marks went in when the second insert call fails', () => {
    const partial = {...ok, requested: 400, drawn: 50, error: 'insertElements failed: busy (code 7)'};
    expect(closesAfterFill(partial)).toBe(false);
    expect(fillMessage(partial, 'dots')).toBe('Drew 50 of 400 dots on the layer "Tone"; the rest were not drawn. insertElements failed: busy (code 7)');
  });
});

describe("the tablet's sleep during a fill", () => {
  it('reads two ticks more than 3 s apart as a sleep of the gap minus one tick', () => {
    expect(SLEEP_TICK_MS).toBe(1000);
    expect(SLEEP_GAP_MS).toBe(3000);
    expect(asleepBetween(10_000, 11_000)).toBe(0);
    expect(asleepBetween(10_000, 13_000)).toBe(0);
    expect(asleepBetween(10_000, 13_001)).toBe(2001);
    // The longest silence in the log of 2026-12-14: 19:55:21 to 20:00:21.
    expect(asleepBetween(0, 300_000)).toBe(299_000);
    // A clock that goes back is no sleep.
    expect(asleepBetween(10_000, 5_000)).toBe(0);
  });
  it('adds up the sleeps tick by tick', () => {
    let clock = startSleepClock(0);
    const slept: number[] = [];
    for (const t of [1000, 2000, 12_000, 13_000, 14_000, 34_000, 35_000]) {
      const next = tickSleepClock(clock, t);
      clock = next.clock;
      slept.push(next.sleptMs);
    }
    expect(slept).toEqual([0, 0, 9000, 0, 0, 19_000, 0]);
    expect(clock).toEqual({lastTickMs: 35_000, asleepMs: 28_000});
  });
  it('counts only the time awake since a point in the fill', () => {
    // The drawing step starts at 5 s, after 2 s asleep; at 40 s the tablet has slept 20 s in all.
    const clock = {lastTickMs: 40_000, asleepMs: 20_000};
    expect(awakeSince(clock, {atMs: 5000, asleepMs: 2000}, 40_000)).toBe(17_000);
    expect(awakeSince(clock, {atMs: 40_000, asleepMs: 20_000}, 40_000)).toBe(0);
    expect(awakeSince(clock, {atMs: 39_000, asleepMs: 2000}, 40_000)).toBe(0);
    // So the drawing step's bar does not jump by the time asleep: 17 s awake of 20 s expected for 1000 marks of 20 ms.
    expect(drawShareAfter(awakeSince(clock, {atMs: 5000, asleepMs: 2000}, 40_000), 1000, 0.02)).toBeCloseTo(17_000 / 20_000, 9);
  });
  it('writes one log line per sleep', () => {
    expect(sleepLine(298_940, 'draw')).toBe('sleep: 298.9 s asleep during draw');
    expect(sleepLine(2001, 'reload')).toBe('sleep: 2.0 s asleep during reload');
  });
  it('gives lengths of time in minutes and seconds', () => {
    expect(minutesAndSeconds(0)).toBe('0 s');
    expect(minutesAndSeconds(46_400)).toBe('46 s');
    expect(minutesAndSeconds(59_600)).toBe('1 min');
    expect(minutesAndSeconds(406_000)).toBe('6 min 46 s');
    expect(minutesAndSeconds(773_000)).toBe('12 min 53 s');
  });
  it('says after a fill how long the tablet slept, and nothing when it did not', () => {
    expect(sleptSentence(406_000, 773_000)).toBe(
      'The tablet slept for 6 min 46 s of the 12 min 53 s. To stop that, switch off "No Load Shutdown" in the tablet\'s Settings, under Battery.',
    );
    expect(sleptSentence(0, 773_000)).toBe('');
  });
  it('says during a fill that the tablet sleeps when not touched and how to keep it going', () => {
    expect(SLEEP_NOTICE).toBe(
      'The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet\'s Settings, under Battery.',
    );
  });
  it('names the Settings switch that stops the sleep after a fill the tablet slept through', () => {
    expect(SWITCH_OFF_SENTENCE).toBe('To stop that, switch off "No Load Shutdown" in the tablet\'s Settings, under Battery.');
    expect(sleptSentence(406_000, 773_000).endsWith(' ' + SWITCH_OFF_SENTENCE)).toBe(true);
  });
});

describe('keeping the tablet awake during a fill (TASK-0035)', () => {
  it('asks for twice the expected time of the fill plus 30 s, between one and ten minutes', () => {
    expect(HOLD_MIN_MS).toBe(60_000);
    expect(HOLD_MAX_MS).toBe(600_000);
    // 0 marks: 2 × 11 s + 30 s = 52 s, raised to the minute.
    expect(holdMs(0)).toBe(60_000);
    expect(holdMs(-5)).toBe(60_000);
    // 1,823 lines: expected 11 s + 1823 × 78.4 ms = 153.92 s, so 2 × 153.92 s + 30 s.
    expect(holdMs(1823)).toBe(337_846);
    // The shapes' time, so that the hold still lasts when a fill falls back to them.
    expect(holdMs(1823)).toBe(Math.round(2 * fillSeconds(1823, 'polygon') * 1000 + 30_000));
    // The most marks one fill may draw still fits under the ten minutes.
    expect(holdMs(MAX_MARKS)).toBe(522_400);
    expect(holdMs(10_000)).toBe(600_000);
    expect(Number.isInteger(holdMs(317))).toBe(true);
  });
  it('plays a pattern that waits the whole hold and then vibrates 1 ms', () => {
    expect(holdPattern(337_846)).toEqual([337_846, 1]);
  });
  it('asks again when less than 30 s of the pattern is left', () => {
    expect(HOLD_REARM_MS).toBe(30_000);
    expect(asksAgain(100_000, 60_000)).toBe(false);
    expect(asksAgain(100_000, 70_000)).toBe(false);
    expect(asksAgain(100_000, 70_001)).toBe(true);
    // A pattern that ended during a sleep is asked for again at once.
    expect(asksAgain(100_000, 400_000)).toBe(true);
  });
  it('shows the sleep notice when asking failed, or when the tablet slept during a hold', () => {
    expect(sleepNoticeShown({asked: false, sleptWhileHeld: false})).toBe(true);
    expect(sleepNoticeShown({asked: true, sleptWhileHeld: false})).toBe(false);
    expect(sleepNoticeShown({asked: true, sleptWhileHeld: true})).toBe(true);
    expect(sleepNoticeShown({asked: false, sleptWhileHeld: true})).toBe(true);
  });
  it('writes what happened to the hold to the device log', () => {
    expect(awakeAskedLine(337_846)).toBe('awake: asked the vibration service to hold the tablet awake for 338 s');
    expect(awakeAskedLine(60_000)).toBe('awake: asked the vibration service to hold the tablet awake for 60 s');
    expect(awakeFailedLine("TurboModuleRegistry.getEnforcing(...): 'Vibration' could not be found.")).toBe(
      "awake: asking failed: TurboModuleRegistry.getEnforcing(...): 'Vibration' could not be found.",
    );
    expect(AWAKE_RELEASED_LINE).toBe('awake: released');
    expect(awakeReleaseFailedLine('no vibrator')).toBe('awake: release failed: no vibrator');
  });
});

describe('the insert calls of a fill', () => {
  it('sends the first 50 marks of a fill of over 200 marks in a call of their own', () => {
    expect(INSERT_PROBE_MIN).toBe(200);
    expect(INSERT_PROBE).toBe(50);
    expect(insertCalls(45)).toEqual([45]);
    expect(insertCalls(200)).toEqual([200]);
    expect(insertCalls(201)).toEqual([50, 151]);
    expect(insertCalls(1823)).toEqual([50, 1773]);
  });
});

describe('layer choices', () => {
  const full = [
    {name: 'Background', layerId: BACKGROUND_LAYER_ID},
    {name: 'Main Layer', layerId: 0},
    {name: 'A', layerId: 1},
    {name: 'B', layerId: 2, isCurrentLayer: true},
    {name: 'C', layerId: 3},
  ];
  const layers = [
    {name: 'Background', layerId: BACKGROUND_LAYER_ID},
    {name: 'Main Layer', layerId: 0},
    {name: 'Tone', layerId: 2},
  ];
  it('lists every layer but the background, in the order the device gave', () => {
    expect(pickableLayers(layers).map(l => l.name)).toEqual(['Main Layer', 'Tone']);
    expect(layersTopFirst([layers[2], layers[1], layers[0]]).map(l => l.name)).toEqual(['Tone', 'Main Layer']);
  });
  it('starts on the layer called Tone when the page has it, else a new layer called Tone', () => {
    expect(layerChoiceFor(layers)).toEqual({kind: 'existing', layerId: 2});
    expect(layerChoiceFor([layers[0], layers[1]])).toEqual({kind: 'new', name: 'Tone'});
  });
  it('starts on the remembered layer name when the page has it', () => {
    expect(layerChoiceFor(layers, 'Main Layer')).toEqual({kind: 'existing', layerId: 0});
    expect(layerChoiceFor(layers, 'Shading')).toEqual({kind: 'new', name: 'Shading'});
    expect(layerChoiceFor(layers, '  ')).toEqual({kind: 'existing', layerId: 2});
  });
  it('offers a fresh name for a new layer', () => {
    expect(freshLayerName([layers[0], layers[1]])).toBe('Tone');
    expect(freshLayerName(layers)).toBe('Tone 2');
    expect(freshLayerName([...layers, {name: 'Tone 2', layerId: 3}])).toBe('Tone 3');
  });
  it('resolves an existing layer, and null when the page no longer has it', () => {
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: 0})).toEqual({layerId: 0, name: 'Main Layer', exists: true});
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: 9})).toBeNull();
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: BACKGROUND_LAYER_ID})).toBeNull();
  });
  it('makes a new layer on the lowest free id, with the typed name trimmed', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: '  Sketch '})).toEqual({layerId: 1, name: 'Sketch', exists: false});
    const ones = [{name: 'Main Layer', layerId: 0}, {name: 'A', layerId: 1}, {name: 'C', layerId: 3}];
    expect(resolveLayerChoice(ones, {kind: 'new', name: 'Tone'})).toEqual({layerId: 2, name: 'Tone', exists: false});
    expect(resolveLayerChoice([layers[0]], {kind: 'new', name: 'Tone'})).toEqual({layerId: 1, name: 'Tone', exists: false});
  });
  it('finds the lowest free layer id, and none on a full page', () => {
    expect(freeLayerId([{name: 'Background', layerId: BACKGROUND_LAYER_ID}, {name: 'Main Layer', layerId: 0}])).toBe(1);
    expect(freeLayerId([{name: 'Main Layer', layerId: 0}, {name: 'A', layerId: 1}, {name: 'C', layerId: 3}])).toBe(2);
    expect(freeLayerId(full)).toBeNull();
    expect(canMakeLayer(full)).toBe(false);
    expect(canMakeLayer(layers)).toBe(true);
  });
  it('gives no layer for a new name on a full page', () => {
    expect(resolveLayerChoice(full, {kind: 'new', name: 'Tone'})).toBeNull();
    expect(resolveLayerChoice(full, {kind: 'new', name: 'B'})).toEqual({layerId: 2, name: 'B', exists: true});
  });
  it('starts a full page on the layer being drawn on, else on the top layer', () => {
    expect(layerChoiceFor(full)).toEqual({kind: 'existing', layerId: 2});
    expect(layerChoiceFor(full.map(l => ({...l, isCurrentLayer: false})))).toEqual({kind: 'existing', layerId: 0});
    expect(layerChoiceFor(full.map(l => ({...l, isCurrentLayer: l.layerId === BACKGROUND_LAYER_ID})))).toEqual({kind: 'existing', layerId: 0});
    expect(layerChoiceFor(full, 'C')).toEqual({kind: 'existing', layerId: 3});
  });
  it('uses the layer a typed name already has, not a second layer with the same name', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: 'Main Layer'})).toEqual({layerId: 0, name: 'Main Layer', exists: true});
  });
  it('cannot fill a new layer with an empty name', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: ''})).toBeNull();
    expect(resolveLayerChoice(layers, {kind: 'new', name: '   '})).toBeNull();
  });
});

describe('layersVerdict', () => {
  it('refuses a note whose page has no layer but the background', () => {
    expect(layersVerdict([])).toEqual({canFill: false, message: NO_LAYERS_MESSAGE});
    expect(layersVerdict([{name: 'Background', layerId: -1}])).toEqual({canFill: false, message: NO_LAYERS_MESSAGE});
    expect(NO_LAYERS_MESSAGE).toBe("This is a real-time recognition note. These notes have no layers, so Tone Fill can't add tone to them. Use a standard note instead.");
  });
  it('allows a note with a layer, and waits while the layers are being read', () => {
    expect(layersVerdict([{name: 'Main Layer', layerId: 0}])).toEqual({canFill: true, message: null});
    expect(layersVerdict(null)).toEqual({canFill: false, message: null});
  });
  it('knows a note by its file name', () => {
    expect(isNoteFile('/storage/emulated/0/Note/Sketch.note')).toBe(true);
    expect(isNoteFile('/storage/emulated/0/Note/Sketch.NOTE')).toBe(true);
    expect(isNoteFile('/storage/emulated/0/Document/Book.pdf')).toBe(false);
  });
});

describe('showsMoreBelow', () => {
  it('shows while the list is longer than its window and not scrolled to the end', () => {
    expect(showsMoreBelow(1000, 600, 0)).toBe(true);
    expect(showsMoreBelow(1000, 600, 398)).toBe(false);
    expect(showsMoreBelow(500, 600, 0)).toBe(false);
    expect(showsMoreBelow(0, 0, 0)).toBe(false);
  });

  it('shows only while part of a row lies below the window, the list having room as high as the band under its last row', () => {
    // The tablet's Tone page of build 0.1.17: rows about 100 px taller than the window, plus the room under them.
    const window = 1100;
    const content = window + 100 + MORE_BELOW_HEIGHT;
    expect(showsMoreBelow(content, window, 0)).toBe(true);
    // The last row's bottom edge reaches the window's bottom edge 100 px down; within the tolerance counts as there.
    expect(showsMoreBelow(content, window, 100 - MORE_BELOW_TOLERANCE - 1)).toBe(true);
    expect(showsMoreBelow(content, window, 100 - MORE_BELOW_TOLERANCE)).toBe(false);
    expect(showsMoreBelow(content, window, 100)).toBe(false);
    // At the very end the last row sits wholly above the band's place: the band's height of room lies under it.
    expect(showsMoreBelow(content, window, content - window)).toBe(false);
    // Rows that fit, with the room making the list a little longer than its window: no band.
    expect(showsMoreBelow(window + MORE_BELOW_HEIGHT / 2, window, 0)).toBe(false);
    // The band's height is the room's: one number.
    expect(MORE_BELOW_HEIGHT).toBe(40);
    expect(showsMoreBelow(content, window, 50, 0)).toBe(true);
  });

  it('writes one log line for the end of a drag or a glide, in whole pixels', () => {
    expect(listLine(1234, 1100, 134, false)).toBe('list: content 1234, window 1100, at 134, more below no');
    expect(listLine(1234.4, 1099.6, 12.5, true)).toBe('list: content 1234, window 1100, at 13, more below yes');
  });
});

describe('the Tone row', () => {
  it('shows the settings of the Tone page as named values, Hand and "Toward the light" left out at their defaults', () => {
    expect(toneSummary(DEFAULT_SETTINGS)).toEqual([
      {name: 'Pattern', value: 'Lines'},
      {name: 'Angle', value: '45°'},
      {name: 'Density', value: '30 %'},
      {name: 'Size', value: 'Medium'},
      {name: 'Shade', value: 'Black'},
    ]);
    expect(toneSummary({pattern: 'crossed', angle: 135, density: 100, size: 'coarse', shade: 201}).map(v => v.value)).toEqual(['Crossed', '135°', '100 %', 'Coarse', 'Light grey']);
    expect(toneSummary({pattern: 'dots', angle: 0, density: 10, size: 'fine', shade: 157}).map(v => v.value)).toEqual(['Dots', '0°', '10 %', 'Fine', 'Dark grey']);
    expect(toneSummary(DEFAULT_SETTINGS).map(v => v.name)).toEqual(['Pattern', 'Angle', 'Density', 'Size', 'Shade']);
    expect(OPEN_PAGE_LABEL).toBe('Change');
  });

  it('shows Hand and "Toward the light" when they are not at their defaults, in the order of the Tone page', () => {
    const lit = {...DEFAULT_SETTINGS, fade: 'lit' as FadeShape};
    expect(toneSummary({...DEFAULT_SETTINGS, hand: 'loose'})).toEqual([
      {name: 'Pattern', value: 'Lines'},
      {name: 'Angle', value: '45°'},
      {name: 'Density', value: '30 %'},
      {name: 'Size', value: 'Medium'},
      {name: 'Hand', value: 'Loose'},
      {name: 'Shade', value: 'Black'},
    ]);
    expect(toneSummary({...lit, hand: 'steady', towardLight: 'breaksUp'}).map(v => [v.name, v.value])).toEqual([
      ['Pattern', 'Lines'],
      ['Angle', '45°'],
      ['Density', '30 %'],
      ['Size', 'Medium'],
      ['Hand', 'Steady'],
      ['Toward the light', 'Breaks up'],
      ['Shade', 'Black'],
    ]);
    // The Style row holds no setting of its own, so the Tone row has nothing to show for it.
    expect(toneSummary({...lit, hand: 'steady', towardLight: 'breaksUp', background: 201}).map(v => v.name)).toEqual(TONE_PAGE_ROWS.filter(k => k !== 'style').map(k => ROW_NAMES[k]));
    // Breaks up does nothing without a fade, or with dots, so the row does not show it then.
    expect(toneSummary({...DEFAULT_SETTINGS, towardLight: 'breaksUp'}).map(v => v.name)).not.toContain('Toward the light');
    expect(toneSummary({...lit, pattern: 'dots', towardLight: 'breaksUp'}).map(v => v.name)).not.toContain('Toward the light');
    // Solid has no hand.
    expect(toneSummary({...lit, pattern: 'solid', hand: 'loose', towardLight: 'breaksUp'}).map(v => v.name)).toEqual(['Pattern', 'Shade']);
  });

  it('shows Pattern and Shade only for a solid tone', () => {
    expect(toneSummary({pattern: 'solid', angle: 135, density: 70, size: 'coarse', shade: WHITE_SHADE})).toEqual([
      {name: 'Pattern', value: 'Solid'},
      {name: 'Shade', value: 'White'},
    ]);
  });
});

describe('rows that do not apply to Along', () => {
  it('greys out Angle only: its lines follow the walls; Density, Size, Hand, Shade and every fade apply', () => {
    for (const row of TONE_PAGE_ROWS) {
      expect(toneRowApplies('along', row, 'outline')).toBe(row !== 'angle');
    }
    for (const row of MAIN_ROWS) {
      expect(toneRowApplies('along', row)).toBe(true);
    }
    expect(fadeApplies('along')).toBe(true);
    expect(toneSummary({pattern: 'along', angle: 135, density: 40, size: 'fine', shade: 157}).map(v => v.name)).toEqual(['Pattern', 'Density', 'Size', 'Shade']);
    expect(toneSummary({pattern: 'along', angle: 135, density: 40, size: 'fine', shade: 157})[0]).toEqual({name: 'Pattern', value: 'Along'});
  });
});

describe('rows that do not apply to a solid tone', () => {
  it('greys out Angle, Density, Size, Hand and "Toward the light" with Solid, and nothing else with Lines and Crossed', () => {
    for (const row of TONE_PAGE_ROWS) {
      expect(toneRowApplies('solid', row, 'straight')).toBe(row === 'style' || row === 'pattern' || row === 'shade');
      for (const pattern of ['lines', 'crossed', 'layered'] as const) {
        expect(toneRowApplies(pattern, row, 'straight')).toBe(true);
      }
      expect(toneRowApplies('dots', row, 'straight')).toBe(row !== 'towardLight');
    }
    for (const row of MAIN_ROWS) {
      expect(toneRowApplies('solid', row)).toBe(true);
    }
  });

  it('greys out the Shading row with Solid, which says why', () => {
    expect(fadeApplies('solid')).toBe(false);
    for (const pattern of ['lines', 'crossed', 'dots'] as const) {
      expect(fadeApplies(pattern)).toBe(true);
    }
    expect(NO_FADE_NOTE).toBe('A solid tone has no shading.');
  });
});

describe('the Hand and "Toward the light" rows', () => {
  it('greys out Hand with Solid only', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(toneRowApplies(pattern, 'hand')).toBe(pattern !== 'solid');
    }
  });

  it('greys out "Toward the light" without a fade, with Dots and with Solid', () => {
    for (const fade of SCREEN_FADES) {
      for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
        const lines = pattern === 'lines' || pattern === 'crossed' || pattern === 'along' || pattern === 'layered';
        expect(toneRowApplies(pattern, 'towardLight', fade)).toBe(lines && fade !== 'none');
      }
    }
    // Without a fade shape given, there is no fade.
    expect(toneRowApplies('lines', 'towardLight')).toBe(false);
  });

  it('hands both to the tone maths with the other choices', () => {
    expect(toneOptionsOf(DEFAULT_SETTINGS)).toEqual({
      pattern: 'lines',
      angle: 45,
      density: 30,
      size: 'medium',
      fade: {shape: 'none', direction: 'down', toward: 'edges', to: 0},
      hand: 'even',
      towardLight: 'stops',
    });
    const chosen = toneOptionsOf({...DEFAULT_SETTINGS, hand: 'loose', towardLight: 'breaksUp', shading: 'form', light: 'upLeft'});
    expect(chosen.hand).toBe('loose');
    expect(chosen.towardLight).toBe('breaksUp');
    expect(chosen.fade).toEqual({shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0, profile: {reach: 0.5, boundary: 'soft', core: false}});
  });

  it('remembers both with the other choices', () => {
    rememberSettings({...DEFAULT_SETTINGS, hand: 'steady', towardLight: 'breaksUp'});
    expect(recallSettings()).toMatchObject({hand: 'steady', towardLight: 'breaksUp'});
    rememberSettings(DEFAULT_SETTINGS);
  });

  it("counts Loose's strokes as the fill draws them, as polygons or as straight pieces", () => {
    // A rectangle 600 x 200 px. Loose draws Along's lines as bent strokes, and lines as more straight strokes than Even.
    const region = sampleRegion(600, 200);
    const loLines = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, angle: 0, hand: 'loose'}));
    expect(loLines.some(isBentLine)).toBe(false);
    expect(drawnElements(loLines, 'polygon').length).toBe(drawnElements(loLines, 'pieces').length);
    const lines = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'along', hand: 'loose'}));
    const bent = lines.filter(isBentLine) as BentLine[];
    const straight = lines.length - bent.length;
    expect(bent.length).toBeGreaterThan(10);
    const asPolygons = drawnElements(lines, 'polygon');
    const asPieces = drawnElements(lines, 'pieces');
    expect(asPolygons.length).toBe(lines.length);
    expect(asPolygons.filter(e => e.kind === 'polygon').length).toBe(bent.length);
    expect(asPieces.length).toBe(straight + bent.reduce((sum, line) => sum + line.points.length - 1, 0));
    expect(asPieces.every(e => e.kind === 'line')).toBe(true);
    // The count the screen shows is the count of the elements drawn, either way.
    expect(costLine(asPolygons.length, 'lines').text).toBe(`${asPolygons.length} lines, ${aboutTime(fillSeconds(asPolygons.length))}`);
    expect(costLine(asPieces.length, 'lines').text).toBe(`${asPieces.length} lines, ${aboutTime(fillSeconds(asPieces.length))}`);
    // As this build draws them, the count is the polygons' count.
    expect(drawnElements(lines).length).toBe(asPolygons.length);
    // Even draws one straight line per run, the same both ways; Loose draws more.
    const even = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, angle: 0}));
    expect(drawnElements(even, 'polygon').length).toBe(drawnElements(even, 'pieces').length);
    expect(loLines.length).toBeGreaterThan(even.length);
    const evenAlong = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'along'}));
    expect(asPolygons.length).toBeGreaterThan(evenAlong.length);
  });
});

describe('the Layered pattern on the screen', () => {
  it('is the sixth choice of the Pattern row, whose drop-down lists six patterns', () => {
    expect(PATTERN_CHOICES.length).toBe(6);
    expect(PATTERN_CHOICES[5]).toEqual({value: 'layered', label: 'Layered'});
    expect(ROW_DESCRIPTIONS.pattern).toMatch(/Layered/);
    expect(ROW_DESCRIPTIONS.pattern.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('uses every row of the Tone page, as Crossed does; "Toward the light" only with a fade', () => {
    for (const fade of SCREEN_FADES) {
      for (const row of [...TONE_PAGE_ROWS, ...MAIN_ROWS]) {
        expect(toneRowApplies('layered', row, fade)).toBe(toneRowApplies('crossed', row, fade));
        expect(toneRowApplies('layered', row, fade)).toBe(row !== 'towardLight' || fade !== 'none');
      }
    }
    expect(fadeApplies('layered')).toBe(true);
    expect(toneSummary({pattern: 'layered', angle: 45, density: 90, size: 'fine', shade: 0})).toEqual([
      {name: 'Pattern', value: 'Layered'},
      {name: 'Angle', value: '45°'},
      {name: 'Density', value: '90 %'},
      {name: 'Size', value: 'Fine'},
      {name: 'Shade', value: 'Black'},
    ]);
  });

  it("draws Layered with Hand Loose as straight lines only, so 'pieces' draws the same elements as 'polygon'", () => {
    const region = sampleRegion(600, 200);
    const settings = {...DEFAULT_SETTINGS, pattern: 'layered' as const, density: 90, hand: 'loose' as const, towardLight: 'breaksUp' as const, shading: 'form' as const};
    const lines = toneLines(region, toneOptionsOf(settings));
    expect(lines.length).toBeGreaterThan(100);
    expect(lines.some(isBentLine)).toBe(false);
    const asPieces = drawnElements(lines, 'pieces');
    expect(asPieces).toEqual(drawnElements(lines, 'polygon'));
    expect(asPieces.every(e => e.kind === 'line')).toBe(true);
    expect(asPieces.length).toBe(lines.length);
    expect(costLine(asPieces.length, 'layered').text).toBe(`${asPieces.length} lines, ${aboutTime(fillSeconds(asPieces.length))}`);
  });
});

describe('Inner shapes Each on the screen', () => {
  // A grid of lines: a square 600 × 600 px cut into nine squares of 200 × 200 px.
  const grid: {points: {x: number; y: number}[]; widthPx: number}[] = [];
  for (const at of [100, 300, 500, 700]) {
    grid.push({points: [{x: at, y: 100}, {x: at, y: 700}], widthPx: 3});
    grid.push({points: [{x: 100, y: at}, {x: 700, y: at}], widthPx: 3});
  }
  const page = {width: 1404, height: 1872};
  const each = findInside(grid, page, {closeGaps: 'off', inner: 'each'});
  if (!each.ok) {
    throw new Error('expected nine areas');
  }

  it('is the third choice of the Inner shapes row, and the row says what it does', () => {
    expect(INNER_CHOICES[2]).toEqual({value: 'each', label: 'Each'});
    expect(ROW_DESCRIPTIONS.inner).toMatch(/Each/);
    expect(ROW_DESCRIPTIONS.inner.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    expect(foundSentence(each)).toMatch(/^Found 9 closed areas, /);
  });

  it('refuses a fill above MAX_MARKS with Each, as with Fill', () => {
    const lines = toneLines(each.region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'dots', size: 'fine', density: 60}));
    const count = drawnElements(lines).length;
    expect(count).toBeGreaterThan(MAX_MARKS);
    expect(costLine(count, 'dots')).toEqual({text: `Too many marks (${count}). Choose a coarser Size or a lower Density.`, canFill: false});
    // A coarser Size brings the same drawing under the limit.
    const coarse = drawnElements(toneLines(each.region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'dots', size: 'coarse', density: 60}))).length;
    expect(costLine(coarse, 'dots').canFill).toBe(true);
  });

  it("draws Along with Each as straight pieces too ('pieces'), every piece inside its own square", () => {
    const settings = {...DEFAULT_SETTINGS, inner: 'each' as const, pattern: 'along' as const, hand: 'loose' as const, shading: 'form' as const};
    const lines = toneLines(each.region, toneOptionsOf(settings));
    expect(lines.filter(isBentLine).length).toBeGreaterThan(20);
    const asPieces = drawnElements(lines, 'pieces');
    expect(asPieces.every(e => e.kind === 'line')).toBe(true);
    expect(asPieces.length).toBe(toneMarks(each.region, toneOptionsOf(settings)).length);
    // No piece crosses a line between two squares: a piece may reach under such a line, not past it.
    const crosses = (a: number, b: number, at: number) => Math.min(a, b) < at - 4 && Math.max(a, b) > at + 4;
    for (const m of toneMarks(each.region, toneOptionsOf(settings))) {
      expect(nearRegion(each.region, m.a) && nearRegion(each.region, m.b)).toBe(true);
      for (const at of [300, 500]) {
        expect(crosses(m.a.x, m.b.x, at) || crosses(m.a.y, m.b.y, at)).toBe(false);
      }
    }
  });
});

describe('the drawn sample', () => {
  const fadeNone: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};

  it('draws white tone on dark grey, because white on white shows nothing, and every other shade on white', () => {
    expect(sampleGround(WHITE_SHADE)).toBe('#9d9d9d');
    for (const shade of [0, 157, 201]) {
      expect(sampleGround(shade)).toBe('#ffffff');
    }
  });

  it('has a name and a text like the other rows', () => {
    expect(SAMPLE_NAME).toBe('Sample');
    expect(SAMPLE_DESCRIPTION).toBe('The tone at its real size, as the fill will draw it.');
    expect(SAMPLE_DESCRIPTION.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('is a box of whole cells, square unless a height is given; sampleRegion fills such a box', () => {
    expect(sampleBox(600)).toEqual({width: 600, height: 600});
    // Many tests use a wide, low box of 780 × 180 px: any box serves the tone maths.
    expect(sampleBox(780, 180)).toEqual({width: 780, height: 180});
    expect(sampleBox(1807.5, 180)).toEqual({width: 1808, height: 180});
    expect(sampleBox(416.4, 180)).toEqual({width: 416, height: 180});
    expect(sampleBox(10, 6)).toEqual({width: 10, height: 6});
    const region = sampleRegion(780, 180);
    expect(region.cell).toBe(TONE_CELL);
    expect(region.cols * region.cell).toBe(780);
    expect(region.rows * region.cell).toBe(180);
    expect(region.origin).toEqual({x: 0, y: 0});
    expect(region.bounds).toEqual({left: 0, top: 0, right: 780, bottom: 180});
    expect(region.areaPx).toBe(780 * 180);
    expect(region.areas).toBe(1);
    expect(region.cells.length).toBe(region.cols * region.rows);
    expect(region.cells.every(c => c === 1)).toBe(true);
    expect(inRegion(region, {x: 1, y: 1})).toBe(true);
    expect(inRegion(region, {x: 779, y: 179})).toBe(true);
    expect(inRegion(region, {x: 781, y: 70})).toBe(false);
    expect(sampleRegion(10, 6)).toMatchObject({cols: 5, rows: 3, areaPx: 60});
    // A width that is not a whole number of cells is rounded to one.
    expect(sampleRegion(416.4, 180).bounds.right).toBe(416);
  });

  it('takes the tone maths: the sample holds marks of every pattern, all inside the box', () => {
    const region = toneSampleScene(sampleBox(780, 180)).region;
    const cases = (['lines', 'crossed', 'dots', 'along'] as Pattern[]).flatMap(pattern =>
      (['even', 'steady', 'loose'] as const).map(hand => ({pattern, hand, towardLight: 'breaksUp' as const})),
    );
    for (const {pattern, hand, towardLight} of cases) {
      const fade: Fade = hand === 'even' ? fadeNone : {shape: 'straight', direction: 'right', toward: 'edges', to: 0};
      const marks = toneMarks(region, {pattern, angle: 45, density: 30, size: 'medium', fade, hand, towardLight});
      expect(marks.length).toBeGreaterThan(10);
      for (const m of marks) {
        for (const end of [m.a, m.b]) {
          expect(end.x).toBeGreaterThanOrEqual(0);
          expect(end.x).toBeLessThanOrEqual(780);
          expect(end.y).toBeGreaterThanOrEqual(0);
          expect(end.y).toBeLessThanOrEqual(STRIP_HEIGHT_PX);
        }
      }
    }
  });

  it('stays light enough to draw: at most 2500 marks with the settings that give the most', () => {
    // Counted for Shape tone's scene 780 px wide (TASK-0027): 71 marks with the settings the screen starts on at 140 px
    // high, 69 at 180 px high, and at most 1502 (at 140 px), from fine crossed lines at 100 % with a mirrored or round fade.
    // Build 0.1.11's plain rectangle gave 97, 1035 and 2294.
    const region = toneSampleScene(sampleBox(780, 180)).region;
    let most = 0;
    let dots = 0;
    for (const angle of [0, 45] as Angle[]) {
      for (const direction of ['down', 'right', 'downRight', 'upRight'] as FadeDirection[]) {
        most = Math.max(most, toneMarks(region, {pattern: 'crossed', angle, density: 100, size: 'fine', fade: {shape: 'mirrored', direction, toward: 'middle', to: 0}}).length);
      }
      most = Math.max(most, toneMarks(region, {pattern: 'crossed', angle, density: 100, size: 'fine', fade: {shape: 'round', direction: 'down', toward: 'middle', to: 0}}).length);
      dots = Math.max(dots, toneMarks(region, {pattern: 'dots', angle, density: 30, size: 'fine', fade: fadeNone}).length);
    }
    const start = toneMarks(region, {pattern: 'lines', angle: 45, density: 30, size: 'medium', fade: fadeNone}).length;
    expect(start).toBe(69);
    expect(dots).toBeLessThanOrEqual(500);
    expect(most).toBeGreaterThan(1000);
    expect(most).toBeLessThanOrEqual(2500);
  });

  it('draws a line as a level box around its middle, as thick as the pen, turned to the line', () => {
    // A level line of 100 px, 2 px wide: the box is 102 × 2, because the round end adds 1 px at each end.
    expect(sampleBar({a: {x: 10, y: 50}, b: {x: 110, y: 50}, widthPx: 2})).toEqual({left: 9, top: 49, width: 102, height: 2, turn: 0});
    // An upright line: the same box around the middle (60, 100), turned by 90°.
    const upright = sampleBar({a: {x: 60, y: 50}, b: {x: 60, y: 150}, widthPx: 4});
    expect(upright).toMatchObject({left: 8, top: 98, width: 104, height: 4});
    expect(upright.turn).toBeCloseTo(90, 9);
    // A line down to the right at 45°.
    const slanted = sampleBar({a: {x: 0, y: 0}, b: {x: 30, y: 30}, widthPx: 2});
    expect(slanted.turn).toBeCloseTo(45, 9);
    expect(slanted.width).toBeCloseTo(Math.hypot(30, 30) + 2, 9);
    expect(slanted.left + slanted.width / 2).toBeCloseTo(15, 9);
    expect(slanted.top + slanted.height / 2).toBeCloseTo(15, 9);
  });

  it('draws a dot, a line 1 px long, as a box almost as long as it is thick', () => {
    const dot = sampleBar({a: {x: 20, y: 20}, b: {x: 21, y: 20}, widthPx: 8});
    expect(dot).toEqual({left: 16, top: 16, width: 9, height: 8, turn: 0});
  });

  it('draws a 1 px line as thick as the thinnest pen, which is a little over 1 px', () => {
    // The pen takes no width under 100 units, and a pixel is 96 units.
    expect(sampleBar({a: {x: 0, y: 0}, b: {x: 10, y: 0}, widthPx: 1}).height).toBeCloseTo(penWidthFor(1) / 96, 9);
    expect(penWidthFor(1)).toBe(100);
  });
});

describe('how a bent line is drawn', () => {
  const fadeNone: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};
  const open: BentLine = {
    points: [
      {x: 0, y: 0},
      {x: 10, y: 0},
      {x: 10, y: 10},
    ],
    closed: false,
    widthPx: 2,
  };
  const closed: BentLine = {...open, closed: true};
  const straight = {a: {x: 0, y: 20}, b: {x: 10, y: 20}, widthPx: 2};

  it('draws every mark as a pen stroke in this build', () => {
    expect(DRAW_AS).toBe('stroke');
    expect(drawnElements([open, straight]).map(e => e.kind)).toEqual(['stroke', 'stroke']);
  });

  it('gives a pen stroke the two ends of a straight mark or a dot, and a bent line its own points once', () => {
    const dot = {a: {x: 5, y: 5}, b: {x: 6, y: 5}, widthPx: 4};
    expect(drawnElements([straight, dot, open, closed], 'stroke')).toEqual([
      {kind: 'stroke', points: [straight.a, straight.b], widthPx: 2},
      {kind: 'stroke', points: [dot.a, dot.b], widthPx: 4},
      {kind: 'stroke', points: open.points, widthPx: 2},
      {kind: 'stroke', points: [...closed.points, closed.points[0]], widthPx: 2},
    ]);
    expect(elementKinds(drawnElements([open, closed], 'stroke'))).toBe('2 pen strokes (7 points)');
    // A dot on a slanted line whose ends the Supernote would cut to one pixel still has two.
    const slanted = {a: {x: 10.1, y: 20.1}, b: {x: 10.8, y: 20.8}, widthPx: 2};
    expect(drawnElements([slanted], 'stroke')).toEqual([{kind: 'stroke', points: [{x: 10.1, y: 20.1}, {x: 11.1, y: 20.1}], widthPx: 2}]);
    expect(drawnElements([open, closed, straight], 'stroke')).toHaveLength(drawnElements([open, closed, straight], 'polygon').length);
  });

  it('tries pen strokes, then polygons, then straight pieces when a line is bent', () => {
    const bentGroup = [{lines: [straight, open], penColor: 0, part: 'shape' as const}];
    const plainGroup = [{lines: [straight], penColor: 0, part: 'shape' as const}];
    expect(fallbackKinds(bentGroup)).toEqual(['stroke', 'polygon', 'pieces']);
    expect(fallbackKinds(plainGroup)).toEqual(['stroke', 'polygon']);
    expect(fallbackKinds(bentGroup, 'polygon')).toEqual(['polygon', 'pieces']);
    expect(fallbackKinds(plainGroup, 'pieces')).toEqual(['pieces']);
  });

  it('gives a closed line its points with the first repeated at the end, and an open line its points there and back', () => {
    expect(polygonPoints(closed)).toEqual([...closed.points, closed.points[0]]);
    expect(polygonPoints(open)).toEqual([
      {x: 0, y: 0},
      {x: 10, y: 0},
      {x: 10, y: 10},
      {x: 10, y: 0},
      {x: 0, y: 0},
    ]);
  });

  it('makes one polygon per bent line, or one straight line per piece, and keeps straight marks as they are', () => {
    const asPolygons = drawnElements([open, closed, straight], 'polygon');
    expect(asPolygons.map(e => e.kind)).toEqual(['polygon', 'polygon', 'line']);
    expect(asPolygons[2]).toEqual({kind: 'line', ...straight});
    const asPieces = drawnElements([open, closed, straight], 'pieces');
    // 2 pieces for the open line, 3 for the closed one, and the straight mark.
    expect(asPieces).toHaveLength(6);
    expect(asPieces.every(e => e.kind === 'line')).toBe(true);
    expect(drawnElements([open, closed])).toHaveLength(2);
  });

  it('counts the elements really drawn for the cost line: one per polygon', () => {
    const region = sampleRegion(200, 60);
    const lines = toneLines(region, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: fadeNone});
    expect(lines.every(isBentLine)).toBe(true);
    const polygons = drawnElements(lines, 'polygon').length;
    const pieces = drawnElements(lines, 'pieces').length;
    expect(polygons).toBe(lines.length);
    expect(pieces).toBeGreaterThanOrEqual(4 * polygons);
    // A polygon is estimated at the straight-line rate until the device says otherwise.
    expect(costLine(polygons, 'along').text).toBe(`${polygons} lines, ${aboutTime(fillSeconds(polygons))}`);
  });

  it('names the elements by kind for the device log', () => {
    expect(elementKinds(drawnElements([open, closed], 'polygon'))).toBe('2 polygons (9 points)');
    expect(elementKinds(drawnElements([open, closed], 'pieces'))).toBe('5 straight lines');
    expect(elementKinds(drawnElements([open, straight], 'polygon'))).toBe('1 polygon (5 points) and 1 straight line');
    expect(elementKinds([])).toBe('0 straight lines');
  });

  it('draws the Along sample as rectangles one inside the other, all inside the sample', () => {
    const region = sampleRegion(780, 180);
    const lines = toneLines(region, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: fadeNone}) as BentLine[];
    // 180 px high, a gap of 6.67 px: lines at 6.7, 13.3, ... 86.7 px from the wall, 13 in all.
    expect(lines).toHaveLength(13);
    for (const line of lines) {
      expect(line.closed).toBe(true);
      expect(line.points.length).toBeGreaterThanOrEqual(4);
    }
    for (const m of toneMarks(region, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: fadeNone})) {
      for (const end of [m.a, m.b]) {
        expect(end.x).toBeGreaterThan(0);
        expect(end.x).toBeLessThan(780);
        expect(end.y).toBeGreaterThan(0);
        expect(end.y).toBeLessThan(STRIP_HEIGHT_PX);
      }
    }
  });
});

describe('the Style row', () => {
  const recipes = {
    plain: {hand: 'even', towardLight: 'stops'},
    cleanLines: {pattern: 'lines', hand: 'steady', towardLight: 'breaksUp'},
    etching: {pattern: 'layered', hand: 'steady', towardLight: 'stops'},
    loosePen: {pattern: 'along', hand: 'loose', towardLight: 'breaksUp'},
  } as const;
  /** Settings far from every default, so a row a style should not touch shows if it was touched. */
  const busy: ToneSettings = {
    ...DEFAULT_SETTINGS,
    pattern: 'dots',
    angle: 135,
    density: 70,
    size: 'coarse',
    hand: 'loose',
    towardLight: 'breaksUp',
    shade: 157,
    shading: 'form',
    fadeToward: 'middle',
    fadeTo: 20,
    closeGaps: 'small',
    inner: 'skip',
    oldTone: 'keep',
    layerName: 'Shading',
  };

  it('offers Plain, Clean lines, Etching and Loose pen, at the top of the Tone page', () => {
    expect(STYLE_CHOICES.map(c => c.label)).toEqual(['Plain', 'Clean lines', 'Etching', 'Loose pen']);
    expect(TONE_PAGE_ROWS[0]).toBe('style');
    expect(ROW_NAMES.style).toBe('Preset');
    expect(ROW_DESCRIPTIONS.style.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('sets exactly Pattern, Hand, "Toward the light" and the chosen preset, and leaves every other setting as it was', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(busy, choice.value);
      const recipe = recipes[choice.value];
      expect(after).toEqual({...busy, pattern: 'pattern' in recipe ? recipe.pattern : busy.pattern, hand: recipe.hand, towardLight: recipe.towardLight, preset: choice.value});
      expect(after).toMatchObject({density: 70, size: 'coarse', shade: 157, shading: 'form', fadeToward: 'middle', fadeTo: 20, angle: 135});
    }
  });

  it('keeps the pattern with Plain, whatever it is', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(applyStyle({...busy, pattern}, 'plain')).toEqual({...busy, pattern, hand: 'even', towardLight: 'stops', preset: 'plain'});
    }
  });

  it('shows the tapped preset as chosen, and none once Hand or "Toward the light" is changed by hand', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle({...busy, preset: null}, choice.value);
      expect(after.preset).toBe(choice.value);
      expect(changeRows(after, {hand: after.hand === 'steady' ? 'loose' : 'steady'}).preset).toBeNull();
      expect(changeRows(after, {towardLight: after.towardLight === 'stops' ? 'breaksUp' : 'stops'}).preset).toBeNull();
      expect(changeRows(after, {pattern: 'crossed'}).preset).toBe(choice.value);
    }
    // Hand back to Even after Etching gives Even and Stops, Plain's two rows, yet no preset is chosen: only a tap chooses one.
    expect(changeRows(applyStyle(busy, 'etching'), {hand: 'even'}).preset).toBeNull();
    expect(DEFAULT_SETTINGS.preset).toBe('plain');
  });

  it('never shows two presets as chosen: the last one tapped is the one', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const first of STYLE_CHOICES) {
        for (const second of STYLE_CHOICES) {
          expect(applyStyle(applyStyle({...busy, pattern}, first.value), second.value).preset).toBe(second.value);
        }
      }
    }
  });

  it('is always tappable: it applies to every pattern, with or without a fade', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const fade of SCREEN_FADES) {
        expect(toneRowApplies(pattern, 'style', fade)).toBe(true);
      }
    }
  });

  it('is remembered through the rows it set, so the next opening fills with them', () => {
    const before = recallSettings();
    rememberSettings(busy);
    rememberSettings(applyStyle(recallSettings(), 'loosePen'));
    const recalled = recallSettings();
    expect(recalled).toEqual({...busy, pattern: 'along', hand: 'loose', towardLight: 'breaksUp', preset: 'loosePen'});
    expect(toneOptionsOf(recalled)).toEqual({
      pattern: 'along',
      angle: 135,
      density: 70,
      size: 'coarse',
      fade: {shape: 'lit', direction: 'upLeft', toward: 'middle', to: 20, profile: {reach: 0.5, boundary: 'soft', core: false}},
      hand: 'loose',
      towardLight: 'breaksUp',
    });
    rememberSettings(before);
  });

  it('names no artist in the code, its comments, the screen texts or the README', () => {
    const root = join(__dirname, '..');
    // The names are read from the table on FEAT-0002, "What the styles are modelled on", so they appear only there.
    const feature = readFileSync(join(root, 'docs/features/line-styles/FEAT-0002-Line-Styles.md'), 'utf8');
    const section = feature.split('## What the styles are modelled on')[1].split('\n## ')[0];
    const rows = section
      .split('\n')
      .filter(line => line.startsWith('|') && !line.startsWith('| ---'))
      .slice(1)
      .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
    expect(rows.map(r => r[0])).toEqual(STYLE_CHOICES.map(c => c.label));
    const names = new Set<string>();
    for (const [style, , modelledOn] of rows) {
      if (style === 'Plain') {
        continue; // Modelled on printed screentone, not on an artist.
      }
      for (const word of modelledOn.split(':')[0].match(/\b[A-Z][a-z]+/g) ?? []) {
        names.add(word);
      }
    }
    expect(names.size).toBeGreaterThanOrEqual(3);
    const files = [
      ...readdirSync(join(root, 'src')).map(f => join(root, 'src', f)),
      join(root, 'App.tsx'),
      join(root, 'index.js'),
      join(root, 'README.md'),
    ];
    const found: string[] = [];
    for (const path of files) {
      const text = readFileSync(path, 'utf8');
      for (const name of names) {
        if (new RegExp(`\\b${name}\\b`, 'i').test(text)) {
          found.push(`${name} in ${path}`);
        }
      }
    }
    expect(found).toEqual([]);
  });
});

describe('Presets stay chosen when the pattern changes (TASK-0025)', () => {
  /** Settings with no preset chosen and rows far from every preset, so a tap shows what it sets. */
  const start: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'dots', hand: 'loose', towardLight: 'stops', preset: null};
  const recipes = {
    plain: {pattern: null, hand: 'even', towardLight: 'stops'},
    cleanLines: {pattern: 'lines', hand: 'steady', towardLight: 'breaksUp'},
    etching: {pattern: 'layered', hand: 'steady', towardLight: 'stops'},
    loosePen: {pattern: 'along', hand: 'loose', towardLight: 'breaksUp'},
  } as const;
  const patterns = PATTERN_CHOICES.map(c => c.value);

  it('names the row Preset on both screens, and its text says it is a preset and what one tap sets', () => {
    expect(ROW_NAMES.style).toBe('Preset');
    expect(ROW_DESCRIPTIONS.style).toBe('A preset: one tap sets Pattern, Hand and Toward the light. Plain keeps the pattern.');
    for (const kind of ['fill', 'edge'] as const) {
      expect(rowDescription(kind, 'style')).toBe(ROW_DESCRIPTIONS.style);
      expect(rowDescription(kind, 'style').length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
  });

  it('sets each preset\'s three rows on a tap, and shows the tapped preset as chosen', () => {
    for (const choice of STYLE_CHOICES) {
      const recipe = recipes[choice.value];
      const after = applyStyle(start, choice.value);
      expect(after).toEqual({...start, pattern: recipe.pattern ?? start.pattern, hand: recipe.hand, towardLight: recipe.towardLight, preset: choice.value});
    }
  });

  it('keeps each preset chosen through every pattern change of Shape tone', () => {
    for (const choice of STYLE_CHOICES) {
      let settings = applyStyle(start, choice.value);
      for (const pattern of patterns) {
        settings = changeRows(settings, {pattern});
        expect(settings.pattern).toBe(pattern);
        expect(settings.preset).toBe(choice.value);
      }
    }
  });

  it('keeps each preset chosen in Edge tone when Strokes is picked and when it is left for another pattern', () => {
    for (const choice of STYLE_CHOICES) {
      let settings = applyStyle(start, choice.value);
      for (const picked of [...EDGE_PATTERN_CHOICES.map(c => c.value), 'strokes', 'lines'] as EdgePattern[]) {
        settings = changeRows(settings, pickEdgePattern(picked).settings);
        expect(settings.preset).toBe(choice.value);
      }
    }
  });

  it('clears the chosen preset when Hand is changed by hand', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(start, choice.value);
      for (const hand of HAND_CHOICES.map(c => c.value).filter(h => h !== after.hand)) {
        expect(changeRows(after, {hand}).preset).toBeNull();
      }
    }
    // After Etching, Hand Loose and then Even: Even and Stops are Plain's rows, but no preset shows as chosen.
    const loose = changeRows(applyStyle(start, 'etching'), {hand: 'loose'});
    expect(loose.preset).toBeNull();
    expect(changeRows(loose, {hand: 'even'})).toMatchObject({hand: 'even', towardLight: 'stops', preset: null});
  });

  it('clears the chosen preset when "Toward the light" is changed by hand', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(start, choice.value);
      const other = after.towardLight === 'stops' ? 'breaksUp' : 'stops';
      expect(changeRows(after, {towardLight: other}).preset).toBeNull();
    }
  });

  it('keeps the chosen preset when Hand or "Toward the light" is tapped on the value it already has', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(start, choice.value);
      expect(changeRows(after, {hand: after.hand, towardLight: after.towardLight}).preset).toBe(choice.value);
    }
  });

  it('keeps the chosen preset when Angle, Density, Size, Shade, the fade or the Shadow page changes', () => {
    const changes: Partial<ToneSettings>[] = [
      {angle: 135},
      {density: 70},
      {size: 'coarse'},
      {shade: 157},
      {shading: 'form'},
      {fadeToward: 'middle'},
      {fadeTo: 20},
      {light: 'front'},
      {boundary: 'hard'},
      {reach: 'all'},
      {core: true},
      {closeGaps: 'small'},
      {inner: 'each'},
      {oldTone: 'keep'},
      {layerName: 'Shading'},
    ];
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(start, choice.value);
      for (const patch of changes) {
        expect(changeRows(after, patch)).toEqual({...after, ...patch});
      }
    }
  });

  it('starts with Plain chosen: the defaults are Even and Stops', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({hand: 'even', towardLight: 'stops', preset: 'plain'});
  });

  it('keeps Strokes in Edge tone for Plain, and leaves it for a preset that sets a pattern', () => {
    for (const choice of STYLE_CHOICES) {
      const styled = applyEdgeStyle(start, true, choice.value);
      expect(styled.strokes).toBe(choice.value === 'plain');
      expect(styled.settings.preset).toBe(choice.value);
      expect(applyEdgeStyle(start, false, choice.value).strokes).toBe(false);
    }
  });

  it('remembers the chosen preset with the other shared settings, so both screens show the same one', () => {
    const before = recallSettings();
    rememberSettings(applyStyle(start, 'etching'));
    expect(recallSettings().preset).toBe('etching');
    rememberSettings(changeRows(recallSettings(), {hand: 'loose'}));
    expect(recallSettings().preset).toBeNull();
    rememberSettings(before);
  });
});

describe('Strokes, the seventh pattern of Edge tone (TASK-0020)', () => {
  it('offers Strokes in the Edge tone list after the six of Shape tone, and not in PATTERN_CHOICES', () => {
    expect(EDGE_PATTERN_CHOICES.map(c => [c.value, c.label])).toEqual([...PATTERN_CHOICES.map(c => [c.value, c.label]), ['strokes', 'Strokes']]);
    expect(PATTERN_CHOICES.map(c => c.value)).not.toContain('strokes');
    expect(PATTERN_CHOICES).toHaveLength(6);
  });

  it('greys out Angle and "Toward the light" for Strokes; Density, Size, Hand and Shade apply', () => {
    for (const fade of ['none', 'straight', 'outline'] as FadeShape[]) {
      expect(toneRowApplies('strokes', 'angle', fade)).toBe(false);
      expect(toneRowApplies('strokes', 'towardLight', fade)).toBe(false);
      for (const row of ['style', 'pattern', 'density', 'size', 'hand', 'shade'] as const) {
        expect(toneRowApplies('strokes', row, fade)).toBe(true);
      }
    }
  });
});

describe('Edge tone, the third lasso item (TASK-0021)', () => {
  const PAGE = {width: 1600, height: 1600};
  /** A line drawn with a point every 5 px, 2 px wide, from a to b. */
  const line = (a: {x: number; y: number}, b: {x: number; y: number}): OutlineStroke => {
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 5));
    return {points: Array.from({length: n + 1}, (_, i) => ({x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n})), widthPx: 2};
  };
  /** An S-shaped open line about 300 px high, as in step 1 of TST-0004. */
  const sLine: OutlineStroke = {
    points: Array.from({length: 61}, (_, i) => ({x: 400 + 60 * Math.sin((i / 60) * 2 * Math.PI), y: 200 + 5 * i})),
    widthPx: 2,
  };
  /** A closed cloud: a circle of radius 150 with ten bumps, drawn as one stroke that ends where it starts. */
  const cloud: OutlineStroke = {
    points: Array.from({length: 241}, (_, i) => {
      const t = (i / 240) * 2 * Math.PI;
      const r = 150 + 15 * Math.abs(Math.sin(5 * t));
      return {x: 900 + r * Math.cos(t), y: 900 + r * Math.sin(t)};
    }),
    widthPx: 2,
  };
  const level = line({x: 200, y: 1300}, {x: 600, y: 1300});
  const bandOf = (strokes: OutlineStroke[], light: EdgeBand['light'], width: 'narrow' | 'medium' | 'wide' = 'medium'): EdgeBand => {
    const found = findEdgeBand(strokes, PAGE, {light, shadow: 'form', width, closeGaps: 'off'});
    if (!found.ok) {
      throw new Error('no band');
    }
    return found.band;
  };
  const tone = (pattern: EdgePattern) => edgeToneOptionsOf({pattern, angle: 45, density: 30, size: 'medium', hand: 'even', towardLight: 'stops'});

  it('has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Shading or Inner shapes row', () => {
    expect(EDGE_MAIN_ROWS).toEqual(['tone', 'shadow', 'closeGaps', 'oldTone', 'layer']);
    expect(EDGE_ROW_NAMES).toEqual({shadow: 'Shadow'});
    expect(Object.keys(EDGE_ROW_DESCRIPTIONS)).not.toContain('fade');
    expect(Object.keys(EDGE_ROW_DESCRIPTIONS)).not.toContain('inner');
    // Shape tone's rows stay as they were.
    expect(MAIN_ROWS).toEqual(['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer']);
  });

  it('offers the Light pad, eight arrows with Front in the middle, and starts on top left', () => {
    expect(LIGHT_PAD.map(row => row.map(c => c.arrow))).toEqual([
      ['↖', '↑', '↗'],
      ['←', 'Front', '→'],
      ['↙', '↓', '↘'],
    ]);
    expect(LIGHT_PAD[1][1]).toEqual({value: 'front', arrow: FRONT_LABEL, label: 'Front'});
    const arrows = LIGHT_PAD.flat().filter(c => c.value !== 'front');
    expect(arrows.map(c => c.value)).toEqual(['upLeft', 'up', 'upRight', 'left', 'right', 'downLeft', 'down', 'downRight']);
    expect(arrows.map(c => c.label)).toEqual(['Top left', 'Top', 'Top right', 'Left', 'Right', 'Bottom left', 'Bottom', 'Bottom right']);
    expect(arrows).toHaveLength(8);
    expect(DEFAULT_SETTINGS.light).toBe('upLeft');
    expect(lightWords('front')).toBe('Front');
    expect(lightWords('upLeft')).toBe('↖ Top left');
  });

  it('offers Narrow, Medium and Wide (30, 60 and 120 px), and starts on Medium', () => {
    expect(EDGE_WIDTH_CHOICES).toEqual([
      {value: 'narrow', label: 'Narrow'},
      {value: 'medium', label: 'Medium'},
      {value: 'wide', label: 'Wide'},
    ]);
    expect(EDGE_WIDTH_CHOICES.map(c => EDGE_WIDTH_PX[c.value])).toEqual([30, 60, 120]);
    expect(DEFAULT_EDGE_SETTINGS).toEqual({shadow: 'form', width: 'medium', strokes: false});
  });

  it('keeps every text within 85 characters; Shadow and Width say what the note says; Pattern names Strokes', () => {
    for (const [row, text] of Object.entries(EDGE_ROW_DESCRIPTIONS)) {
      expect([row, text.length <= ROW_DESCRIPTION_MAX]).toEqual([row, true]);
    }
    expect(EDGE_ROW_DESCRIPTIONS.shadow).toBe('Where the light comes from, and the shadow it makes: on the form, or cast.');
    expect(SHADOW_ROW_DESCRIPTIONS.width).toBe('How far the tone reaches from the line.');
    expect(EDGE_ROW_DESCRIPTIONS.pattern).toMatch(/\bStrokes\b/);
    for (const c of EDGE_PATTERN_CHOICES) {
      expect(EDGE_ROW_DESCRIPTIONS.pattern).toContain(c.label);
    }
    for (const message of [EMPTY_CAST_FRONT_MESSAGE, EMPTY_CAST_MESSAGE, EMPTY_FORM_MESSAGE]) {
      expect(message.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
    // The texts that are untrue for Edge tone differ from Shape tone's; the others are Shape tone's own.
    expect(EDGE_ROW_DESCRIPTIONS.oldTone).not.toBe(ROW_DESCRIPTIONS.oldTone);
    expect(EDGE_ROW_DESCRIPTIONS.closeGaps).not.toBe(ROW_DESCRIPTIONS.closeGaps);
    expect(EDGE_ROW_DESCRIPTIONS.style).not.toMatch(/Fade/);
    expect(EDGE_ROW_DESCRIPTIONS.angle).not.toMatch(/walls/);
    for (const row of ['tone', 'layer', 'density', 'size', 'hand', 'towardLight', 'shade'] as const) {
      expect(EDGE_ROW_DESCRIPTIONS[row]).toBe(ROW_DESCRIPTIONS[row]);
    }
    expect(rowDescription('edge', 'shadow')).toBe(EDGE_ROW_DESCRIPTIONS.shadow);
    expect(rowDescription('edge', 'pattern')).toBe(EDGE_ROW_DESCRIPTIONS.pattern);
    for (const row of Object.keys(ROW_DESCRIPTIONS) as RowKey[]) {
      expect(rowDescription('fill', row)).toBe(ROW_DESCRIPTIONS[row]);
    }
  });

  it('greys the Tone page rows as Shape tone does with a fade on; for Strokes, Angle and "Toward the light"', () => {
    const rows: RowKey[] = ['style', 'pattern', 'angle', 'density', 'size', 'hand', 'towardLight', 'shade'];
    for (const pattern of EDGE_PATTERN_CHOICES.map(c => c.value)) {
      for (const row of rows) {
        expect(rowApplies('edge', pattern, row, 'none')).toBe(toneRowApplies(pattern, row, EDGE_FADE_SHAPE));
      }
    }
    const towardLight = EDGE_PATTERN_CHOICES.map(c => c.value).filter(p => rowApplies('edge', p, 'towardLight'));
    expect(towardLight).toEqual(['lines', 'crossed', 'along', 'layered']);
    expect(rowApplies('edge', 'strokes', 'angle')).toBe(false);
    expect(rowApplies('edge', 'strokes', 'towardLight')).toBe(false);
    for (const row of ['style', 'pattern', 'density', 'size', 'hand', 'shade'] as const) {
      expect(rowApplies('edge', 'strokes', row)).toBe(true);
    }
    // Shape tone keeps its own rule, with its own fade.
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const fade of SCREEN_FADES) {
        for (const row of rows) {
          expect(rowApplies('fill', pattern, row, fade)).toBe(toneRowApplies(pattern, row, fade));
        }
      }
    }
  });

  it('keeps Strokes apart from the shared Pattern', () => {
    // Picking Strokes sets only Edge tone's own choice; the shared Pattern keeps its value.
    const strokes = pickEdgePattern('strokes');
    expect(strokes).toEqual({settings: {}, strokes: true});
    const shared = {...DEFAULT_SETTINGS, pattern: 'dots' as Pattern, ...strokes.settings};
    expect(shared.pattern).toBe('dots');
    expect(edgePatternOf(shared.pattern, strokes.strokes)).toBe('strokes');
    // Picking any other pattern sets the shared Pattern and leaves Strokes.
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(pickEdgePattern(pattern)).toEqual({settings: {pattern}, strokes: false});
      expect(edgePatternOf(pattern, false)).toBe(pattern);
    }
    // A preset that sets a pattern leaves Strokes; Plain keeps it.
    const rows = {pattern: 'lines' as Pattern, hand: 'loose' as const, towardLight: 'breaksUp' as const, preset: null};
    expect(applyEdgeStyle(rows, true, 'cleanLines')).toEqual({settings: {pattern: 'lines', hand: 'steady', towardLight: 'breaksUp', preset: 'cleanLines'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'etching')).toEqual({settings: {pattern: 'layered', hand: 'steady', towardLight: 'stops', preset: 'etching'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'loosePen')).toEqual({settings: {pattern: 'along', hand: 'loose', towardLight: 'breaksUp', preset: 'loosePen'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'plain')).toEqual({settings: {pattern: 'lines', hand: 'even', towardLight: 'stops', preset: 'plain'}, strokes: true});
    expect(applyEdgeStyle(rows, false, 'plain').strokes).toBe(false);
    // The Preset row shows the tapped preset with Strokes as with any pattern: Plain keeps Strokes and is chosen.
    expect(applyEdgeStyle(rows, true, 'plain').settings.preset).toBe('plain');
  });

  it('remembers Shadow, Width and Strokes for Edge tone alone', () => {
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      expect(fresh.recallEdgeSettings()).toEqual(fresh.DEFAULT_EDGE_SETTINGS);
      fresh.rememberEdgeSettings({shadow: 'cast', width: 'wide', strokes: true});
      expect(fresh.recallEdgeSettings()).toEqual({shadow: 'cast', width: 'wide', strokes: true});
      // Shape tone's shared settings are untouched, and its pattern is never Strokes.
      expect(fresh.recallSettings()).toEqual(fresh.DEFAULT_SETTINGS);
      // A copy is handed out.
      const e = fresh.recallEdgeSettings();
      e.shadow = 'form';
      expect(fresh.recallEdgeSettings().shadow).toBe('cast');
    });
  });

  it('says what it found: the lines, the closed areas and their size; open lines are never an error', () => {
    const open = findEdgeBand([sLine, level], PAGE, {light: 'right', shadow: 'form', width: 'medium', closeGaps: 'off'});
    expect(edgeFoundSentence(open)).toBe('Found 2 lines, 400 × 1100 px.');
    expect(edgeFoundSentence(findEdgeBand([sLine], PAGE, {light: 'right', shadow: 'form', width: 'medium', closeGaps: 'off'}))).toBe('Found 1 line, 120 × 300 px.');
    const closed = findEdgeBand([cloud], PAGE, {light: 'upLeft', shadow: 'form', width: 'medium', closeGaps: 'off'});
    expect(edgeFoundSentence(closed)).toMatch(/^Found 1 line and 1 closed area, \d+ × \d+ px\.$/);
    const both = findEdgeBand([cloud, line({x: 1200, y: 700}, {x: 1200, y: 1100})], PAGE, {light: 'upLeft', shadow: 'form', width: 'medium', closeGaps: 'off'});
    expect(edgeFoundSentence(both)).toMatch(/^Found 2 lines and 1 closed area, /);
    expect(edgeFoundSentence(findEdgeBand([], PAGE, {light: 'front', shadow: 'form', width: 'medium', closeGaps: 'off'}))).toBe(NOTHING_MESSAGE);
    for (const sentence of [open, closed, both].map(edgeFoundSentence)) {
      expect(sentence).not.toBe(OPEN_MESSAGE);
    }
    // foundLine picks the sentence of either screen.
    expect(foundLine({result: open})).toBe(edgeFoundSentence(open));
    expect(foundLine({error: 'Could not look.'})).toBe('Could not look.');
    expect(foundLine({result: {ok: false, reason: 'open'}})).toBe(OPEN_MESSAGE);
  });

  it('counts strokes as strokes in the cost line and in the message after a fill', () => {
    expect(costLine(131, 'strokes')).toEqual({text: '131 strokes, about 12 seconds', canFill: true});
    expect(costLine(1, 'strokes').text).toMatch(/^1 stroke, /);
    expect(costLine(MAX_MARKS + 1, 'strokes').canFill).toBe(false);
    const report: FillReport = {requested: 5, drawn: 5, removed: 0, removeFailed: null, reloaded: false, undo: 'refused', leftOnLayer: false, layerName: 'Tone', layerCreated: false, makeMs: 0, insertMs: 0, totalMs: 0, error: null, asleepMs: 0};
    expect(fillMessage(report, 'strokes')).toMatch(/^Drew 5 strokes on the layer "Tone"\./);
  });

  it('says so and keeps Fill off when no tone lands beside the lines with this light', () => {
    // A level line with the light along it: the band is empty, not nothing (TASK-0019).
    const empty = bandOf([level], 'right');
    expect(empty.areaPx).toBe(0);
    expect(edgeLines(empty, tone('lines'))).toEqual([]);
    expect(edgeCostLine(empty, 0, 'lines', {shadow: 'form', light: 'right'})).toEqual({text: EMPTY_FORM_MESSAGE, canFill: false});
    const below = bandOf([level], 'down');
    const count = drawnElements(edgeLines(below, tone('lines'))).length;
    expect(count).toBeGreaterThan(0);
    expect(edgeCostLine(below, count, 'lines', {shadow: 'form', light: 'down'})).toEqual(costLine(count, 'lines'));
    expect(edgeCostLine(below, count, 'strokes', {shadow: 'form', light: 'down'}).text).toMatch(/strokes, about/);
  });

  it('shows Strokes on the Tone row without an angle, and the light, Shadow and Width on the Shadow row', () => {
    const s = {...DEFAULT_SETTINGS, pattern: 'dots' as Pattern};
    expect(edgeToneSummary(s, true).map(v => [v.name, v.value])).toEqual([
      ['Pattern', 'Strokes'],
      ['Density', '30 %'],
      ['Size', 'Medium'],
      ['Shade', 'Black'],
    ]);
    expect(edgeToneSummary({...s, pattern: 'lines', towardLight: 'breaksUp'}, false).map(v => v.name)).toEqual(['Pattern', 'Angle', 'Density', 'Size', 'Toward the light', 'Shade']);
    expect(edgeSummary({light: 'upLeft', shadow: 'form', width: 'wide', boundary: 'soft', core: false, pattern: 'lines'})).toEqual([
      {name: 'Light', value: '↖ Top left'},
      {name: 'Shadow', value: 'Form'},
      {name: 'Width', value: 'Wide'},
    ]);
  });

  it('hands the band maths the choices: white tone stops at the ink, and the band is its own fade', () => {
    expect(edgeOptionsOf({light: 'left', shadow: 'form', width: 'narrow', closeGaps: 'small', shade: 0, boundary: 'soft', core: false})).toEqual({
      light: 'left',
      shadow: 'form',
      width: 'narrow',
      closeGaps: 'small',
      underInk: true,
      boundary: 'soft',
      core: false,
    });
    expect(edgeOptionsOf({light: 'front', shadow: 'form', width: 'wide', closeGaps: 'off', shade: WHITE_SHADE, boundary: 'soft', core: false}).underInk).toBe(false);
    expect(tone('strokes')).toEqual({pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE, hand: 'even', towardLight: 'stops'});
  });

  it('draws the sample scene\'s band at the chosen width, inside the sample box, with tone of every width (TASK-0027)', () => {
    const box = sampleBox(780, 180);
    let before = 0;
    for (const width of EDGE_WIDTH_CHOICES.map(c => c.value)) {
      const band = edgeSample(box, {light: 'upLeft', shade: 0, boundary: 'soft', core: false, shadow: 'form', width}).band as EdgeBand;
      expect(band.widthPx).toBe(EDGE_WIDTH_PX[width]);
      expect(band.areaPx).toBeGreaterThan(before);
      before = band.areaPx;
      expect(band.bounds.left).toBeGreaterThanOrEqual(0);
      expect(band.bounds.top).toBeGreaterThanOrEqual(0);
      expect(band.bounds.right).toBeLessThanOrEqual(780);
      expect(band.bounds.bottom).toBeLessThanOrEqual(STRIP_HEIGHT_PX);
      expect(edgeLines(band, tone('strokes')).length).toBeGreaterThan(0);
    }
  });

  it('removes old tone near the band with Replace, with the same slack and rule as Shape tone', () => {
    // The S-line with the arrow right: old tone on its right is removed, tone on its left stays. With the 'all' rule the user's own untagged line is also in the removal list; with a rule that keeps the user's lines only the tone is.
    const band = bandOf([sLine], 'right');
    const tagged = (n: number, a: {x: number; y: number}, b: {x: number; y: number}) => ({type: 700, layerNum: 1, numInPage: n, userData: TONE_TAG, geometry: {type: 'straightLine', points: [a, b]}});
    // At the top of the S the line runs straight down at x = 400, so the right side is x > 400.
    const right = tagged(1, {x: 410, y: 205}, {x: 430, y: 205});
    const left = tagged(2, {x: 370, y: 205}, {x: 390, y: 205});
    const userLine = {type: 700, layerNum: 1, numInPage: 3, geometry: {type: 'straightLine', points: [{x: 410, y: 206}, {x: 430, y: 206}]}};
    expect(toneElementsToRemove([right, left, userLine], 1, band, replaceRule([0], 1))).toEqual([1, 3]);
    expect(toneElementsToRemove([right, left, userLine], 1, band, replaceRule([1], 1))).toEqual([1]);
    // The slack is REMOVE_SLACK_CELLS cells past the band's edge, as for Shape tone's region.
    const edgeX = band.bounds.right;
    expect(nearRegion(band, {x: edgeX + 200, y: 205})).toBe(false);
  });

  it('draws every pattern in the band with bent lines as polygons or as straight pieces', () => {
    const band = bandOf([cloud], 'upLeft');
    for (const pattern of EDGE_PATTERN_CHOICES.map(c => c.value)) {
      const lines = edgeLines(band, tone(pattern));
      expect([pattern, lines.length > 0]).toEqual([pattern, true]);
      const pieces = drawnElements(lines, 'pieces');
      expect(pieces.every(el => el.kind === 'line')).toBe(true);
      expect(pieces.length).toBeGreaterThanOrEqual(drawnElements(lines, 'polygon').length);
    }
  });

  it('lists its seven patterns in its drop-down, with Strokes last, and Shape tone lists the first six', () => {
    expect(EDGE_PATTERN_CHOICES.map(c => c.label)).toEqual(['Lines', 'Crossed', 'Dots', 'Solid', 'Along', 'Layered', 'Strokes']);
    expect(PATTERN_CHOICES.map(c => c.label)).toEqual(['Lines', 'Crossed', 'Dots', 'Solid', 'Along', 'Layered']);
    // Every row of buttons has at most four choices, so they sit side by side in one row.
    for (const choices of [STYLE_CHOICES, SIZE_CHOICES, HAND_CHOICES, TOWARD_LIGHT_CHOICES, SHADING_CHOICES, BOUNDARY_CHOICES, CORE_CHOICES, CLOSE_GAPS_CHOICES, OLD_TONE_CHOICES, SHADOW_CHOICES, EDGE_WIDTH_CHOICES]) {
      expect(choices.length).toBeLessThanOrEqual(4);
    }
  });
});

describe('The light and the shadow rows on the screen (TASK-0024)', () => {
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});
  const PAGE = {width: 1600, height: 1600};
  const level: OutlineStroke = {points: Array.from({length: 81}, (_, i) => ({x: 200 + 5 * i, y: 1300})), widthPx: 2};

  it('starts the shared light on top left, Boundary on Soft, Reach on Half and Core off, and remembers them', () => {
    expect([DEFAULT_SETTINGS.light, DEFAULT_SETTINGS.boundary, DEFAULT_SETTINGS.reach, DEFAULT_SETTINGS.core]).toEqual(['upLeft', 'soft', 'half', false]);
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      // A change of the light on either screen is the one shared value the other screen opens with.
      fresh.rememberSettings({...fresh.recallSettings(), light: 'front', boundary: 'hard', reach: 'most', core: true});
      expect(fresh.recallSettings()).toMatchObject({light: 'front', boundary: 'hard', reach: 'most', core: true});
      const shared = fresh.recallSettings();
      expect(fresh.edgeOptionsOf({...shared, ...fresh.recallEdgeSettings(), shade: 0}).light).toBe('front');
      expect(fresh.fadeOf({...shared, shading: 'form'}).shape).toBe('outline');
    });
  });

  it('offers Soft and Hard, A third, Half, Most and All, Off and On, and Form and Cast', () => {
    expect(BOUNDARY_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['soft', 'Soft'],
      ['hard', 'Hard'],
    ]);
    expect(REACH_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['third', 'A third'],
      ['half', 'Half'],
      ['most', 'Most'],
      ['all', 'All'],
    ]);
    expect(CORE_CHOICES.map(c => [c.value, c.label])).toEqual([
      [false, 'Off'],
      [true, 'On'],
    ]);
    expect(SHADOW_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['form', 'Form'],
      ['cast', 'Cast'],
    ]);
  });

  it('says every place of the light in words', () => {
    expect(LIGHT_PAD.flat().map(c => lightWords(c.value))).toEqual([
      '↖ Top left',
      '↑ Top',
      '↗ Top right',
      '← Left',
      'Front',
      '→ Right',
      '↙ Bottom left',
      '↓ Bottom',
      '↘ Bottom right',
    ]);
  });

  it('shows the Light pad, named Light, on every choice of Shading', () => {
    expect(LIGHT_ROW_NAME).toBe('Light');
    expect(FADE_ROW_NAMES.light).toBe(LIGHT_ROW_NAME);
    expect(LIGHT_DESCRIPTION).toBe('Where the light comes from: a side, a corner, or Front. Edge tone uses it too.');
    expect(FADE_ROW_DESCRIPTIONS.light).toBe(LIGHT_DESCRIPTION);
  });

  it('sets "Fades toward" to Middle when Front is picked on the Shading page, and not on the Shadow page', () => {
    expect(pickLight('front', 'fade')).toEqual({light: 'front', fadeToward: 'middle'});
    expect(pickLight('front', 'shadow')).toEqual({light: 'front'});
    for (const cell of LIGHT_PAD.flat().filter(c => c.value !== 'front')) {
      expect(pickLight(cell.value, 'fade')).toEqual({light: cell.value});
      expect(pickLight(cell.value, 'shadow')).toEqual({light: cell.value});
    }
  });

  it('hands Form to the maths as the lit fade with an arrow, as the outline fade with Front, each with its profile', () => {
    const profile = {reach: REACH_SHARE.most, boundary: 'hard', core: true};
    const form = settings({shading: 'form', light: 'upRight', fadeToward: 'edges', fadeTo: 10, reach: 'most', boundary: 'hard', core: true});
    expect(fadeOf(form)).toEqual({shape: 'lit', direction: 'upRight', toward: 'edges', to: 10, profile});
    expect(fadeOf({...form, light: 'front', fadeToward: 'middle'})).toEqual({shape: 'outline', direction: 'down', toward: 'middle', to: 10, profile});
    expect(fadeOf({...form, shading: 'none'})).not.toHaveProperty('profile');
    expect(REACH_CHOICES.map(c => fadeOf({...form, reach: c.value}).profile?.reach)).toEqual([1 / 3, 1 / 2, 2 / 3, 1]);
  });

  it('draws Form with Reach All, Soft and no Core mark for mark as the old Lit and Outline fades', () => {
    const region = sampleRegion(400, 240);
    const base = {pattern: 'lines' as Pattern, angle: 45 as Angle, density: 40, size: 'medium' as const, hand: 'even' as const, towardLight: 'stops' as const};
    const plain = settings({...base, shading: 'form', reach: 'all', boundary: 'soft', core: false, fadeTo: 0});
    const old = (fade: Fade) => toneLines(region, {...base, fade});
    expect(toneLines(region, toneOptionsOf({...plain, light: 'upLeft'}))).toEqual(old({shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0}));
    for (const toward of ['edges', 'middle'] as const) {
      expect(toneLines(region, toneOptionsOf({...plain, light: 'front', fadeToward: toward}))).toEqual(old({shape: 'outline', direction: 'down', toward, to: 0}));
    }
  });

  it('shows Form on the Shading row with the light, "Fades toward" only with Front, and Boundary and Core only when Hard and On', () => {
    const form = settings({shading: 'form', light: 'upLeft', fadeToward: 'edges', fadeTo: 20, reach: 'third'});
    expect(fadeSummary(form)).toEqual([
      {name: 'Shading', value: 'Form'},
      {name: 'Light', value: '↖ Top left'},
      {name: 'Fade to', value: '20 %'},
      {name: 'Reach', value: 'A third'},
    ]);
    expect(fadeSummary({...form, boundary: 'hard', core: true})).toEqual([
      {name: 'Shading', value: 'Form'},
      {name: 'Light', value: '↖ Top left'},
      {name: 'Fade to', value: '20 %'},
      {name: 'Boundary', value: 'Hard'},
      {name: 'Reach', value: 'A third'},
      {name: 'Core', value: 'On'},
    ]);
    expect(fadeSummary({...form, light: 'front', core: true})).toEqual([
      {name: 'Shading', value: 'Form'},
      {name: 'Light', value: 'Front'},
      {name: 'Fades toward', value: 'Edges'},
      {name: 'Fade to', value: '20 %'},
      {name: 'Reach', value: 'A third'},
      {name: 'Core', value: 'On'},
    ]);
    expect(fadeSummary({...form, light: 'front', boundary: 'hard'}).map(v => v.name)).toEqual(['Shading', 'Light', 'Fades toward', 'Fade to', 'Boundary', 'Reach']);
    // Flat shows the same rows as Form; None shows none of them.
    for (const light of LIGHT_PAD.flat().map(c => c.value)) {
      const names = (shading: Shading) => fadeSummary({...form, shading, light, boundary: 'hard', core: true}).map(v => v.name);
      expect(names('flat')).toEqual(names('form'));
      expect(names('none')).toEqual(['Shading']);
    }
  });

  it('greys "Toward the light" with a Hard boundary, for Flat and Form in Shape tone and in Edge tone', () => {
    for (const pattern of ['lines', 'crossed', 'along', 'layered'] as Pattern[]) {
      for (const fade of ['straight', 'round', 'lit', 'outline'] as FadeShape[]) {
        expect(toneRowApplies(pattern, 'towardLight', fade, 'soft')).toBe(true);
        expect(toneRowApplies(pattern, 'towardLight', fade, 'hard')).toBe(false);
        expect(rowApplies('fill', pattern, 'towardLight', fade, 'hard')).toBe(false);
      }
      // The mirrored fade, which no screen offers since TASK-0031, has no boundary.
      expect(rowApplies('fill', pattern, 'towardLight', 'mirrored', 'hard')).toBe(true);
      expect(rowApplies('edge', pattern, 'towardLight', 'none', 'soft')).toBe(true);
      expect(rowApplies('edge', pattern, 'towardLight', 'none', 'hard')).toBe(false);
    }
    // The other rows do not change with the boundary.
    for (const row of TONE_PAGE_ROWS.filter(r => r !== 'towardLight')) {
      expect(rowApplies('edge', 'lines', row, 'none', 'hard')).toBe(rowApplies('edge', 'lines', row, 'none', 'soft'));
      expect(rowApplies('fill', 'lines', row, 'lit', 'hard')).toBe(rowApplies('fill', 'lines', row, 'lit', 'soft'));
    }
    // The Tone row leaves out "Toward the light" where it is greyed.
    const breaks = settings({towardLight: 'breaksUp', shading: 'form'});
    const toneRowOf = (s: ToneSettings) => toneSummary({...s, fade: fadeOf(s).shape}).map(v => v.name);
    expect(toneRowOf(breaks)).toContain('Toward the light');
    expect(toneRowOf({...breaks, boundary: 'hard'})).not.toContain('Toward the light');
    expect(edgeToneSummary(breaks, false).map(v => v.name)).toContain('Toward the light');
    expect(edgeToneSummary({...breaks, boundary: 'hard'}, false).map(v => v.name)).not.toContain('Toward the light');
  });

  it('has a Shadow page with Light, Shadow, Width, Boundary and Core', () => {
    expect(SHADOW_PAGE_TITLE).toBe('Shadow');
    expect(SHADOW_PAGE_ROWS.map(r => SHADOW_ROW_NAMES[r])).toEqual(['Light', 'Shadow', 'Width', 'Boundary', 'Core']);
    expect(SHADOW_ROW_DESCRIPTIONS).toEqual({
      light: 'Where the light comes from: a side, a corner, or Front. Shape tone shades by it too.',
      shadowKind: 'Form: the shaded side of a form, inside it. Cast: the shadow a line throws.',
      width: 'How far the tone reaches from the line.',
      boundary: FADE_ROW_DESCRIPTIONS.boundary,
      core: FADE_ROW_DESCRIPTIONS.core,
    });
  });

  it('greys Core for Cast, and Boundary and Core for Solid, on the Shadow page', () => {
    const applies = (shadow: 'form' | 'cast', pattern: EdgePattern) => SHADOW_PAGE_ROWS.filter(r => shadowRowApplies(r, shadow, pattern));
    expect(applies('form', 'lines')).toEqual(['light', 'shadowKind', 'width', 'boundary', 'core']);
    expect(applies('cast', 'lines')).toEqual(['light', 'shadowKind', 'width', 'boundary']);
    expect(applies('form', 'solid')).toEqual(['light', 'shadowKind', 'width']);
    expect(applies('cast', 'solid')).toEqual(['light', 'shadowKind', 'width']);
    for (const pattern of EDGE_PATTERN_CHOICES.map(c => c.value).filter(p => p !== 'solid')) {
      expect(applies('form', pattern)).toEqual(SHADOW_PAGE_ROWS);
    }
  });

  it('shows the light, Shadow and Width on the Shadow row, and Boundary and Core only when Hard and On and where they apply', () => {
    const base = {light: 'front' as Light, shadow: 'cast' as const, width: 'medium' as const, boundary: 'soft' as const, core: false, pattern: 'lines' as EdgePattern};
    expect(edgeSummary(base)).toEqual([
      {name: 'Light', value: 'Front'},
      {name: 'Shadow', value: 'Cast'},
      {name: 'Width', value: 'Medium'},
    ]);
    // Core does not apply to Cast, so it does not show.
    expect(edgeSummary({...base, boundary: 'hard', core: true}).map(v => [v.name, v.value])).toEqual([
      ['Light', 'Front'],
      ['Shadow', 'Cast'],
      ['Width', 'Medium'],
      ['Boundary', 'Hard'],
    ]);
    expect(edgeSummary({...base, shadow: 'form', light: 'downRight', boundary: 'hard', core: true}).map(v => [v.name, v.value])).toEqual([
      ['Light', '↘ Bottom right'],
      ['Shadow', 'Form'],
      ['Width', 'Medium'],
      ['Boundary', 'Hard'],
      ['Core', 'On'],
    ]);
    expect(edgeSummary({...base, shadow: 'form', boundary: 'hard', core: true, pattern: 'solid'}).map(v => v.name)).toEqual(['Light', 'Shadow', 'Width']);
  });

  it('hands the band maths the shared light, Boundary and Core and Edge tone\'s Shadow and Width', () => {
    expect(edgeOptionsOf({light: 'downLeft', shadow: 'cast', width: 'wide', closeGaps: 'large', shade: 157, boundary: 'hard', core: true})).toEqual({
      light: 'downLeft',
      shadow: 'cast',
      width: 'wide',
      closeGaps: 'large',
      underInk: true,
      boundary: 'hard',
      core: true,
    });
  });

  it('says why the band is empty, for Cast at Front, Cast and Form, and keeps Fill off', () => {
    expect(emptyBandMessage('cast', 'front')).toBe('With the light at Front nothing casts a shadow. Turn the light to a side.');
    expect(emptyBandMessage('cast', 'right')).toBe('No shadow falls from these lines with this light. Turn the light.');
    expect(emptyBandMessage('form', 'right')).toBe('No tone lands beside these lines with this light. Turn the light, or set it to Front.');
    const cases: [Light, 'form' | 'cast', string][] = [
      ['front', 'cast', EMPTY_CAST_FRONT_MESSAGE],
      ['right', 'cast', EMPTY_CAST_MESSAGE],
      ['right', 'form', EMPTY_FORM_MESSAGE],
    ];
    for (const [light, shadow, message] of cases) {
      const found = findEdgeBand([level], PAGE, edgeOptionsOf({light, shadow, width: 'medium', closeGaps: 'off', shade: 0, boundary: 'soft', core: false}));
      if (!found.ok) {
        throw new Error('no band');
      }
      expect(found.band.areaPx).toBe(0);
      const cost = edgeCostLine(found.band, 0, 'lines', {shadow, light});
      expect(cost).toEqual({text: message, canFill: false});
    }
    // A Cast band that is not empty fills as usual.
    const cast = findEdgeBand([level], PAGE, edgeOptionsOf({light: 'up', shadow: 'cast', width: 'medium', closeGaps: 'off', shade: 0, boundary: 'soft', core: false}));
    if (!cast.ok) {
      throw new Error('no band');
    }
    expect(cast.band.areaPx).toBeGreaterThan(0);
    expect(edgeCostLine(cast.band, 12, 'lines', {shadow: 'cast', light: 'up'})).toEqual(costLine(12, 'lines'));
  });

  it('draws the sample with the chosen light, Shadow, Boundary and Core (rewritten by TASK-0027)', () => {
    const box = sampleBox(780, 180);
    for (const shadow of ['form', 'cast'] as const) {
      for (const width of EDGE_WIDTH_CHOICES.map(c => c.value)) {
        const band = edgeSample(box, {light: 'upLeft', shade: 0, boundary: 'hard', core: true, shadow, width}).band as EdgeBand;
        expect([shadow, width, band.light]).toEqual([shadow, width, 'upLeft']);
        expect(band.shadow).toBe(shadow);
        expect(band.boundary).toBe('hard');
        // Core does not apply to Cast.
        expect(band.core).toBe(shadow === 'form');
        expect(edgeLines(band, edgeToneOptionsOf({pattern: 'lines', angle: 45, density: 30, size: 'medium', hand: 'even', towardLight: 'stops'})).length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps every new or changed text within 85 characters, names no shape tool, and has the texts of the note', () => {
    const texts = [
      ROW_DESCRIPTIONS.fade,
      ...Object.values(FADE_ROW_DESCRIPTIONS),
      LIGHT_DESCRIPTION,
      ...Object.values(SHADOW_ROW_DESCRIPTIONS),
      EDGE_ROW_DESCRIPTIONS.shadow,
      EMPTY_CAST_FRONT_MESSAGE,
      EMPTY_CAST_MESSAGE,
      EMPTY_FORM_MESSAGE,
    ];
    for (const text of texts) {
      expect([text, text.length <= ROW_DESCRIPTION_MAX]).toEqual([text, true]);
      expect(text).not.toMatch(/shape tool|outline fade/i);
    }
    expect(ROW_DESCRIPTIONS.fade).toBe('Shades the area from the light: Flat, as one flat surface, or Form, by its outline.');
  });
});

describe('Samples that show what will be drawn (TASK-0027)', () => {
  const BOX = sampleBox(780, 180);
  /** Which way each light lies from the middle of the box: x to the right, y down. */
  const TOWARD: Record<Light, {x: number; y: number}> = {
    front: {x: 0, y: 0},
    up: {x: 0, y: -1},
    down: {x: 0, y: 1},
    left: {x: -1, y: 0},
    right: {x: 1, y: 0},
    upLeft: {x: -1, y: -1},
    upRight: {x: 1, y: -1},
    downLeft: {x: -1, y: 1},
    downRight: {x: 1, y: 1},
  };
  const middleOf = (m: {a: {x: number; y: number}; b: {x: number; y: number}}) => ({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2});
  const edgeMarksOf = (light: Light, shadow: 'form' | 'cast', more: Partial<ToneSettings> = {}) => {
    const {band} = edgeSample(BOX, {light, shade: 0, boundary: 'soft', core: false, shadow, width: 'medium', ...more});
    return band ? straightPieces(edgeToneLines(band, {...DEFAULT_SETTINGS, ...more, strokes: false})) : [];
  };
  /** How many marks lie on the light's side of this point, and how many on the side away from it. */
  const sides = (marks: {a: {x: number; y: number}; b: {x: number; y: number}}[], at: {x: number; y: number}, light: Light) => {
    let toward = 0;
    let away = 0;
    for (const m of marks) {
      const p = middleOf(m);
      const dot = (p.x - at.x) * TOWARD[light].x + (p.y - at.y) * TOWARD[light].y;
      if (dot > 0) {
        toward++;
      } else if (dot < 0) {
        away++;
      }
    }
    return {toward, away};
  };
  const inside = (o: SampleOutlines, box: {width: number; height: number}, room: number) => {
    for (const ring of o.rings) {
      const b = ringBox(ring);
      expect(b.left).toBeGreaterThanOrEqual(room);
      expect(b.top).toBeGreaterThanOrEqual(room);
      expect(b.left + b.size).toBeLessThanOrEqual(box.width - room);
      expect(b.top + b.size).toBeLessThanOrEqual(box.height - room);
    }
    for (const frame of o.frames) {
      const b = frameBox(frame);
      expect(b.left).toBeGreaterThanOrEqual(room);
      expect(b.top).toBeGreaterThanOrEqual(room);
      expect(b.left + b.width).toBeLessThanOrEqual(box.width - room);
      expect(b.top + b.height).toBeLessThanOrEqual(box.height - room);
    }
    for (const m of o.pieces) {
      for (const end of [m.a, m.b]) {
        expect(end.x - m.widthPx / 2).toBeGreaterThanOrEqual(room);
        expect(end.y - m.widthPx / 2).toBeGreaterThanOrEqual(room);
        expect(end.x + m.widthPx / 2).toBeLessThanOrEqual(box.width - room);
        expect(end.y + m.widthPx / 2).toBeLessThanOrEqual(box.height - room);
      }
    }
  };

  it('puts the scenes\' outlines wholly inside the box, with room for tone round them, at any width of the box', () => {
    // 416 px at one pixel a layout unit; 780 px on the Supernote.
    for (const width of [416, 624, 780]) {
      const box = sampleBox(width, 180);
      const edge = edgeSampleScene(box);
      inside(edge.outlines, box, 10);
      const tone = toneSampleScene(box);
      inside(tone.outlines, box, 10);
      // The ball is about 100 px across, left of the middle; the bent line lies to its right, about as long as it is wide.
      const ball = edge.outlines.rings[0];
      expect(2 * ball.r).toBe(2 * SAMPLE_BALL_RADIUS_PX);
      expect(2 * SAMPLE_BALL_RADIUS_PX).toBe(100);
      expect(ball.x).toBeLessThan(width / 2);
      const line = edge.strokes[1].points;
      expect(line.every(p => p.x > ball.x + ball.r)).toBe(true);
      const length = line.slice(1).reduce((sum, p, k) => sum + Math.hypot(p.x - line[k].x, p.y - line[k].y), 0);
      expect(length).toBeGreaterThan(90);
      expect(length).toBeLessThan(130);
      // The strokes the tone maths gets are the outlines the sample draws: the ball closes, the line is open.
      expect(edge.strokes[0].points[0]).toEqual(edge.strokes[0].points[edge.strokes[0].points.length - 1]);
      expect(edge.outlines.pieces.map(m => m.a)).toEqual(line.slice(0, -1));
      expect(edge.strokes.every(s => s.widthPx === EDGE_SAMPLE_LINE_PX)).toBe(true);
      // Shape tone: the ball on the left and the flat rectangle on the right, two areas.
      expect(tone.outlines.rings[0].x).toBeLessThan(tone.outlines.frames[0].left);
      expect(tone.region.areas).toBe(2);
      expect(tone.region.parts).toHaveLength(2);
    }
  });

  it('draws a ring and a frame as boxes around the line, as wide as the line', () => {
    expect(ringBox({x: 100, y: 70, r: 50, widthPx: 4})).toEqual({left: 48, top: 18, size: 104, border: 4, radius: 52});
    expect(frameBox({left: 300, top: 20, right: 760, bottom: 120, widthPx: 2})).toEqual({left: 299, top: 19, width: 462, height: 102, border: 2});
  });

  it('puts Edge tone\'s Form tone inside the ball on the side away from the light, for ↖, → and ↓', () => {
    const ball = edgeSampleScene(BOX).outlines.rings[0];
    for (const light of ['upLeft', 'right', 'down'] as Light[]) {
      const inBall = edgeMarksOf(light, 'form').filter(m => Math.hypot(middleOf(m).x - ball.x, middleOf(m).y - ball.y) < ball.r);
      const {toward, away} = sides(inBall, ball, light);
      expect([light, inBall.length > 3, away > 3 * toward]).toEqual([light, true, true]);
    }
  });

  it('puts Edge tone\'s Cast tone behind the ball and behind the bent line, away from the light, for ↖, → and ↓', () => {
    const scene = edgeSampleScene(BOX);
    const ball = scene.outlines.rings[0];
    const pieces = scene.outlines.pieces;
    const between = (ball.x + pieces[0].a.x) / 2;
    /** The nearest point of the bent line to p. */
    const nearestOnLine = (p: {x: number; y: number}) => {
      let best = pieces[0].a;
      for (const {a, b} of pieces) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
        const q = {x: a.x + t * dx, y: a.y + t * dy};
        if (Math.hypot(p.x - q.x, p.y - q.y) < Math.hypot(p.x - best.x, p.y - best.y)) {
          best = q;
        }
      }
      return best;
    };
    for (const light of ['upLeft', 'right', 'down'] as Light[]) {
      const marks = edgeMarksOf(light, 'cast');
      const byBall = sides(marks.filter(m => middleOf(m).x < between), ball, light);
      const byLine = {toward: 0, away: 0};
      for (const m of marks.filter(n => middleOf(n).x >= between)) {
        const side = sides([m], nearestOnLine(middleOf(m)), light);
        byLine.toward += side.toward;
        byLine.away += side.away;
      }
      expect([light, byBall.away > 3 * byBall.toward, byLine.away > 3 * byLine.toward]).toEqual([light, true, true]);
      expect(byBall.away).toBeGreaterThan(3);
      expect(byLine.away).toBeGreaterThan(3);
    }
  });

  it('turns the tone with the light: each light gives other marks', () => {
    for (const shadow of ['form', 'cast'] as const) {
      const seen = new Set((['upLeft', 'up', 'upRight', 'left', 'right', 'downLeft', 'down', 'downRight'] as Light[]).map(light => JSON.stringify(edgeMarksOf(light, shadow))));
      expect(seen.size).toBe(8);
    }
  });

  it('gives no marks for Cast with the light at Front, and tone all round for Form at Front', () => {
    const {band, outlines} = edgeSample(BOX, {light: 'front', shade: 0, boundary: 'soft', core: false, shadow: 'cast', width: 'medium'});
    expect(band?.areaPx).toBe(0);
    expect(edgeMarksOf('front', 'cast')).toEqual([]);
    // The outlines are still drawn.
    expect(outlines.rings).toHaveLength(1);
    expect(outlines.pieces.length).toBeGreaterThan(0);
    expect(edgeMarksOf('front', 'form').length).toBeGreaterThan(10);
  });

  it('puts the sun at the corner or side the light comes from, or in the middle for Front, wholly inside the box', () => {
    const inset = SUN_RADIUS_PX + 2;
    const at: Record<Light, {x: number; y: number}> = {
      upLeft: {x: inset, y: inset},
      up: {x: 390, y: inset},
      upRight: {x: 780 - inset, y: inset},
      left: {x: inset, y: STRIP_HEIGHT_PX / 2},
      front: {x: 390, y: STRIP_HEIGHT_PX / 2},
      right: {x: 780 - inset, y: STRIP_HEIGHT_PX / 2},
      downLeft: {x: inset, y: STRIP_HEIGHT_PX - inset},
      down: {x: 390, y: STRIP_HEIGHT_PX - inset},
      downRight: {x: 780 - inset, y: STRIP_HEIGHT_PX - inset},
    };
    for (const light of LIGHT_PAD.flat().map(cell => cell.value)) {
      expect([light, sunPlace(BOX, light)]).toEqual([light, at[light]]);
      const marks = sunMarks(BOX, light);
      // A dot and eight rays, small: none reaches further than SUN_RADIUS_PX from the middle.
      expect(marks).toHaveLength(9);
      for (const m of marks) {
        for (const end of [m.a, m.b]) {
          expect(Math.hypot(end.x - at[light].x, end.y - at[light].y) + m.widthPx / 2).toBeLessThanOrEqual(SUN_RADIUS_PX + 1);
        }
      }
    }
    expect(sunPlace(BOX, null)).toBeNull();
    expect(sunMarks(BOX, null)).toEqual([]);
  });

  it('shows the sun in Shape tone only with Flat and Form (since TASK-0031)', () => {
    for (const shading of SHADING_CHOICES.map(c => c.value)) {
      expect([shading, toneSampleLight({shading, light: 'upLeft'})]).toEqual([shading, shading === 'none' ? null : 'upLeft']);
    }
    expect(toneSampleLight({shading: 'form', light: 'front'})).toBe('front');
  });

  it('puts Shape tone\'s tone on both the ball and the rectangle, for every pattern and every choice of Shading', () => {
    const {region, outlines} = toneSampleScene(BOX);
    const ball = outlines.rings[0];
    const flat = outlines.frames[0];
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const fade of SHADING_CHOICES.map(c => c.value)) {
        const marks = straightPieces(toneFillLines(region, {...DEFAULT_SETTINGS, pattern, shading: fade}));
        const onBall = marks.filter(m => Math.hypot(middleOf(m).x - ball.x, middleOf(m).y - ball.y) <= ball.r + 1).length;
        const onFlat = marks.filter(m => middleOf(m).x >= flat.left - 1 && middleOf(m).x <= flat.right + 1 && middleOf(m).y >= flat.top - 1 && middleOf(m).y <= flat.bottom + 1).length;
        expect([pattern, fade, onBall > 0, onFlat > 0, onBall + onFlat]).toEqual([pattern, fade, true, true, marks.length]);
      }
    }
  });

  // The fixed drawing of step 12: the sample scenes, moved onto a page.
  const PAGE_SIZE = {width: 1404, height: 1872};
  const moved = (points: {x: number; y: number}[]) => points.map(p => ({x: p.x + 300, y: p.y + 800}));
  const EDGE_DRAWING: OutlineStroke[] = edgeSampleScene(BOX).strokes.map(s => ({...s, points: moved(s.points)}));
  const TONE_DRAWING: OutlineStroke[] = (() => {
    const {rings, frames} = toneSampleScene(BOX).outlines;
    const ball = rings[0];
    const circle = Array.from({length: 49}, (_, k) => ({x: ball.x + ball.r * Math.cos((2 * Math.PI * (k % 48)) / 48), y: ball.y + ball.r * Math.sin((2 * Math.PI * (k % 48)) / 48)}));
    const f = frames[0];
    const corners = [
      {x: f.left, y: f.top},
      {x: f.right, y: f.top},
      {x: f.right, y: f.bottom},
      {x: f.left, y: f.bottom},
      {x: f.left, y: f.top},
    ];
    return [
      {points: moved(circle), widthPx: 3},
      {points: moved(corners), widthPx: 3},
    ];
  })();
  const key = (lines: unknown) => JSON.stringify(lines);

  it('fillMarks: in Edge tone, each of the light, Shadow, Width, Boundary and Core changes the marks Fill draws', () => {
    const settings: ToneSettings = {...DEFAULT_SETTINGS, light: 'upLeft'};
    const base = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, settings, DEFAULT_EDGE_SETTINGS);
    expect(base.kind).toBe('edge');
    expect(base.found.ok).toBe(true);
    expect(base.lines.length).toBeGreaterThan(5);
    const changes: [string, ToneSettings, EdgeSettings][] = [
      ['light', {...settings, light: 'right'}, DEFAULT_EDGE_SETTINGS],
      ['shadow', settings, {...DEFAULT_EDGE_SETTINGS, shadow: 'cast'}],
      ['width', settings, {...DEFAULT_EDGE_SETTINGS, width: 'wide'}],
      ['boundary', {...settings, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS],
      // Core does not apply to Cast, so it is changed with Shadow Form, the default.
      ['core', {...settings, core: true}, DEFAULT_EDGE_SETTINGS],
    ];
    for (const [name, s, e] of changes) {
      const changed = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s, e);
      expect([name, changed.lines.length > 0, key(changed.lines) !== key(base.lines)]).toEqual([name, true, true]);
    }
  });

  it('fillMarks: in Shape tone with Form, each of the light, Boundary, Reach and Core changes the marks Fill draws', () => {
    const settings: ToneSettings = {...DEFAULT_SETTINGS, shading: 'form', light: 'upLeft'};
    const base = fillMarks('fill', TONE_DRAWING, PAGE_SIZE, settings, DEFAULT_EDGE_SETTINGS);
    expect(base.kind).toBe('fill');
    expect(base.found.ok && 'region' in base.found && base.found.region.areas).toBe(2);
    expect(base.lines.length).toBeGreaterThan(10);
    const changes: [string, ToneSettings][] = [
      ['light', {...settings, light: 'right'}],
      ['boundary', {...settings, boundary: 'hard'}],
      ['reach', {...settings, reach: 'most'}],
      ['core', {...settings, core: true}],
    ];
    for (const [name, s] of changes) {
      const changed = fillMarks('fill', TONE_DRAWING, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
      expect([name, changed.lines.length > 0, key(changed.lines) !== key(base.lines)]).toEqual([name, true, true]);
    }
  });

  it('fillMarks gives the marks of findEdgeBand then edgeLines, and of findInside then toneLines, called directly', () => {
    const settings: ToneSettings = {...DEFAULT_SETTINGS, light: 'downRight', boundary: 'hard', density: 50, hand: 'steady', towardLight: 'breaksUp'};
    const edge: EdgeSettings = {shadow: 'cast', width: 'wide', strokes: true};
    const found = findEdgeBand(EDGE_DRAWING, PAGE_SIZE, edgeOptionsOf({light: 'downRight', shadow: 'cast', width: 'wide', closeGaps: 'off', shade: 0, boundary: 'hard', core: false}));
    if (!found.ok) {
      throw new Error('no band');
    }
    const direct = edgeLines(found.band, edgeToneOptionsOf({pattern: 'strokes', angle: 45, density: 50, size: 'medium', hand: 'steady', towardLight: 'breaksUp'}));
    expect(direct.length).toBeGreaterThan(10);
    expect(fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, settings, edge).lines).toEqual(direct);
    // The two steps the screen calls one after the other give the same.
    const band = edgeBandOf(EDGE_DRAWING, PAGE_SIZE, {...settings, ...edge});
    expect(band.ok && edgeToneLines(band.band, {...settings, strokes: true})).toEqual(direct);

    const lit: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'crossed', shading: 'form', light: 'upRight', reach: 'most', core: true, hand: 'loose'};
    for (const shade of [0, WHITE_SHADE]) {
      const inner = findInside(TONE_DRAWING, PAGE_SIZE, {closeGaps: 'off', inner: 'fill', underInk: shade !== WHITE_SHADE});
      if (!inner.ok) {
        throw new Error('no area');
      }
      const shaded: ToneSettings = {...lit, shade};
      const toned = toneLines(inner.region, toneOptionsOf(shaded));
      expect(toned.length).toBeGreaterThan(10);
      const made = fillMarks('fill', TONE_DRAWING, PAGE_SIZE, shaded, DEFAULT_EDGE_SETTINGS);
      expect(made.found).toEqual(inner);
      expect(made.lines).toEqual(toned);
      const area = insideOf(TONE_DRAWING, PAGE_SIZE, {closeGaps: 'off', inner: 'fill', underInk: shade !== WHITE_SHADE});
      expect(area.ok && toneFillLines(area.region, shaded)).toEqual(toned);
    }
  });
});

describe('A tap answers at once (TASK-0028)', () => {
  const BOX = sampleBox(780, 180);
  const TONE_SCENE = toneSampleScene(BOX);
  const EDGE_SCENE = edgeSampleScene(BOX);
  const PAGE_SIZE = {width: 1404, height: 1872};
  const moved = (points: {x: number; y: number}[]) => points.map(p => ({x: p.x + 300, y: p.y + 800}));
  /** Edge tone's sample scene moved onto a page, as lassoed strokes. */
  const EDGE_DRAWING: OutlineStroke[] = EDGE_SCENE.strokes.map(s => ({...s, points: moved(s.points)}));
  /** A closed square on the page, as lassoed strokes. */
  const SQUARE: OutlineStroke[] = [
    {
      points: [
        {x: 400, y: 500},
        {x: 800, y: 500},
        {x: 800, y: 900},
        {x: 400, y: 900},
        {x: 400, y: 500},
      ],
      widthPx: 3,
    },
  ];
  /** The same square with a gap in one side: it does not close. */
  const OPEN_SQUARE: OutlineStroke[] = [
    {
      points: [
        {x: 400, y: 500},
        {x: 800, y: 500},
        {x: 800, y: 900},
        {x: 400, y: 900},
        {x: 400, y: 560},
      ],
      widthPx: 3,
    },
  ];
  const inputsFor = (kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, strokes: OutlineStroke[] | null): WorkInputs => ({
    kind,
    settings,
    edge,
    selection: strokes ? {strokes, page: PAGE_SIZE} : null,
    sampleBox: BOX,
    toneScene: TONE_SCENE,
    edgeScene: EDGE_SCENE,
  });
  /** Works out every piece a page does, as the screen's steps do, and returns the log lines it wrote. */
  const workAll = (store: WorkStore, inputs: WorkInputs, page: ScreenPage, opening = 1): string[] => {
    const log: string[] = [];
    const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, opening);
    for (const piece of workOnPage(inputs.kind, page, inputs.selection !== null)) {
      bringUpToDate(store, piece, keys, inputs, text => log.push(text), () => 0);
    }
    return log;
  };
  const stateOf = (store: WorkStore, kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, opening = 1) =>
    fillStateOf(kind, currentWork(store, workKeys(kind, settings, edge, opening)), settings, edge);
  const ALL_PIECES = Object.keys(WORK_WORDS) as WorkPiece[];

  it('works out the sample and, once the selection is read, the area or band and its marks on the main screen and the Tone, Shading and Shadow pages, and nothing on the Layer page', () => {
    expect(workOnPage('fill', 'main', true)).toEqual(['area', 'marks', 'count', 'sample']);
    expect(workOnPage('edge', 'main', true)).toEqual(['band', 'bandShare', 'marks', 'count', 'sampleBand', 'sampleShare', 'sample']);
    // Before the selection is read there is nothing to fill yet.
    expect(workOnPage('fill', 'main', false)).toEqual(['sample']);
    expect(workOnPage('edge', 'main', false)).toEqual(['sampleBand', 'sampleShare', 'sample']);
    for (const page of ['tone', 'fade', 'shadow'] as ScreenPage[]) {
      expect([page, workOnPage('fill', page, true)]).toEqual([page, workOnPage('fill', 'main', true)]);
      expect([page, workOnPage('edge', page, true)]).toEqual([page, workOnPage('edge', 'main', true)]);
      // Before the selection is read, only the made-up sample.
      expect([page, workOnPage('fill', page, false)]).toEqual([page, ['sample']]);
    }
    expect(workOnPage('fill', 'layer', true)).toEqual([]);
    expect(workOnPage('edge', 'layer', true)).toEqual([]);
    // The screen draws again after a piece it shows: the sample, the first line's area or band, the cost line's count.
    expect([...WORK_SHOWN]).toEqual(['sample', 'area', 'bandShare', 'count']);
    // Each piece comes after the piece it is made from.
    for (const kind of ['fill', 'edge'] as ScreenKind[]) {
      const order = workOnPage(kind, 'main', true);
      for (const piece of order) {
        const from = WORK_MADE_FROM[kind][piece];
        if (from) {
          expect([kind, piece, order.indexOf(from) < order.indexOf(piece)]).toEqual([kind, piece, true]);
        }
      }
    }
  });

  it('gives the Tone page the count and time after a tap once its marks are current', () => {
    for (const kind of ['fill', 'edge'] as ScreenKind[]) {
      const store: WorkStore = new Map();
      const strokes = kind === 'edge' ? EDGE_DRAWING : SQUARE;
      const edge = DEFAULT_EDGE_SETTINGS;
      const inputs = inputsFor(kind, DEFAULT_SETTINGS, edge, strokes);
      workAll(store, inputs, 'tone');
      const line = fillLine('sub', stateOf(store, kind, DEFAULT_SETTINGS, edge));
      expect([kind, line.text?.startsWith('This fill: ')]).toEqual([kind, true]);
      // The tone page worked out the real marks too.
      expect([kind, store.has('marks')]).toEqual([kind, true]);
    }
  });

  it('keys each piece by the settings it reads: Old tone and Layer change no key, and the Tone page changes no area or band', () => {
    for (const kind of ['fill', 'edge'] as ScreenKind[]) {
      const base = workKeys(kind, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 1);
      const changedPieces = (s: Partial<ToneSettings>, e: Partial<EdgeSettings> = {}) => {
        const keys = workKeys(kind, {...DEFAULT_SETTINGS, ...s}, {...DEFAULT_EDGE_SETTINGS, ...e}, 1);
        return ALL_PIECES.filter(p => keys[p] !== base[p]);
      };
      expect([kind, changedPieces({oldTone: 'keep'})]).toEqual([kind, []]);
      expect([kind, changedPieces({layerName: 'Shading'})]).toEqual([kind, []]);
      // The rows of the Tone page.
      const tonePage: Partial<ToneSettings>[] = [{pattern: 'dots'}, {angle: 90}, {density: 60}, {size: 'fine'}, {hand: 'loose'}, {towardLight: 'breaksUp'}, {preset: null}, {shade: 157}];
      for (const change of tonePage) {
        const changed = changedPieces(change);
        expect([kind, change, changed.filter(p => p === 'area' || p === 'band' || p === 'bandShare')]).toEqual([kind, change, []]);
      }
      // The preset itself is no setting of the marks: its rows are.
      expect([kind, changedPieces({preset: null})]).toEqual([kind, []]);
      // A shade other than White reaches under the ink as black does, so it changes only the sample's colour.
      expect([kind, changedPieces({shade: 157})]).toEqual([kind, ['sample']]);
      // A new opening changes every key: nothing from an earlier opening is current.
      const reopened = workKeys(kind, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 2);
      expect([kind, ALL_PIECES.filter(p => reopened[p] === base[p])]).toEqual([kind, []]);
    }
    const fillChanged = (s: Partial<ToneSettings>) => {
      const base = workKeys('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 1);
      const keys = workKeys('fill', {...DEFAULT_SETTINGS, ...s}, DEFAULT_EDGE_SETTINGS, 1);
      return workOnPage('fill', 'main', true).filter(p => keys[p] !== base[p]);
    };
    const edgeChanged = (s: Partial<ToneSettings>, e: Partial<EdgeSettings> = {}) => {
      const base = workKeys('edge', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 1);
      const keys = workKeys('edge', {...DEFAULT_SETTINGS, ...s}, {...DEFAULT_EDGE_SETTINGS, ...e}, 1);
      return workOnPage('edge', 'main', true).filter(p => keys[p] !== base[p]);
    };
    // Shape tone: Close gaps and Inner shapes find the area again; the Tone and Shading pages make the marks again.
    expect(fillChanged({closeGaps: 'small'})).toEqual(['area', 'marks', 'count']);
    expect(fillChanged({inner: 'each'})).toEqual(['area', 'marks', 'count']);
    expect(fillChanged({shade: WHITE_SHADE})).toEqual(['area', 'marks', 'count', 'sample']);
    expect(fillChanged({pattern: 'dots'})).toEqual(['marks', 'count', 'sample']);
    expect(fillChanged({shading: 'form'})).toEqual(['marks', 'count', 'sample']);
    expect(fillChanged({core: true})).toEqual(['marks', 'count', 'sample']);
    // Edge tone: the light, Shadow and Width find the lines again; Boundary and Core only the band's share.
    expect(edgeChanged({light: 'right'})).toEqual(['band', 'bandShare', 'marks', 'count', 'sampleBand', 'sampleShare', 'sample']);
    expect(edgeChanged({}, {shadow: 'cast'})).toEqual(['band', 'bandShare', 'marks', 'count', 'sampleBand', 'sampleShare', 'sample']);
    expect(edgeChanged({}, {width: 'wide'})).toEqual(['band', 'bandShare', 'marks', 'count', 'sampleBand', 'sampleShare', 'sample']);
    expect(edgeChanged({boundary: 'hard'})).toEqual(['bandShare', 'marks', 'count', 'sampleShare', 'sample']);
    expect(edgeChanged({core: true})).toEqual(['bandShare', 'marks', 'count', 'sampleShare', 'sample']);
    expect(edgeChanged({closeGaps: 'small'})).toEqual(['band', 'bandShare', 'marks', 'count']);
    expect(edgeChanged({pattern: 'crossed'})).toEqual(['marks', 'count', 'sample']);
    expect(edgeChanged({}, {strokes: true})).toEqual(['marks', 'count', 'sample']);
    // The Shading page is Shape tone's: it changes nothing in Edge tone.
    expect(edgeChanged({shading: 'form', fadeToward: 'middle', fadeTo: 40, reach: 'most'})).toEqual([]);
  });

  it('works out the marks Fill draws, the same as fillMarks, and the count of elements; each piece writes a timing line', () => {
    const cases: [ScreenKind, OutlineStroke[], ToneSettings, EdgeSettings][] = [
      ['fill', SQUARE, {...DEFAULT_SETTINGS, shading: 'form', light: 'upLeft', core: true}, DEFAULT_EDGE_SETTINGS],
      ['edge', EDGE_DRAWING, {...DEFAULT_SETTINGS, light: 'downRight', boundary: 'hard'}, {shadow: 'form', width: 'wide', strokes: true}],
    ];
    for (const [kind, strokes, settings, edge] of cases) {
      const store: WorkStore = new Map();
      const log = workAll(store, inputsFor(kind, settings, edge, strokes), 'main');
      const pieces = workOnPage(kind, 'main', true);
      expect(log).toEqual(pieces.map(p => `screen: ${WORK_WORDS[p]} 0 ms`));
      const now = stateOf(store, kind, settings, edge);
      if (now.state !== 'ready') {
        throw new Error('not ready: ' + now.state);
      }
      const made = fillMarks(kind, strokes, PAGE_SIZE, settings, edge);
      expect(now.marks).toEqual(made.lines);
      expect(now.count).toBe(drawnElements(made.lines).length);
      expect(now.marks.length).toBeGreaterThan(10);
      // Nothing is worked out again while the settings stay the same.
      expect(workAll(store, inputsFor(kind, settings, edge, strokes), 'main')).toEqual([]);
    }
  });

  it('gives the sample of TASK-0027: the same marks, the shade colour, the ground and the sun', () => {
    const settings: ToneSettings = {...DEFAULT_SETTINGS, light: 'upRight', shade: WHITE_SHADE, boundary: 'hard'};
    const store: WorkStore = new Map();
    workAll(store, inputsFor('edge', settings, DEFAULT_EDGE_SETTINGS, null), 'shadow');
    const drawn = latestWork(store, 'sample', 'edge', 1);
    const {band} = edgeSample(BOX, {...settings, shadow: 'form', width: 'medium'});
    expect(band).not.toBeNull();
    expect(drawn).toEqual({
      marks: band ? straightPieces(edgeToneLines(band, {...settings, strokes: false})) : [],
      outlines: EDGE_SCENE.outlines,
      sun: sunMarks(BOX, 'upRight'),
      shade: SHADE_CHOICES.find(c => c.value === WHITE_SHADE)?.swatch,
      ground: sampleGround(WHITE_SHADE),
    });
    const lit: ToneSettings = {...DEFAULT_SETTINGS, shading: 'form', light: 'left'};
    const toneStore: WorkStore = new Map();
    workAll(toneStore, inputsFor('fill', lit, DEFAULT_EDGE_SETTINGS, null), 'fade');
    expect(latestWork(toneStore, 'sample', 'fill', 1)?.marks).toEqual(straightPieces(toneFillLines(TONE_SCENE.region, lit)));
    expect(latestWork(toneStore, 'sample', 'fill', 1)?.sun).toEqual(sunMarks(BOX, toneSampleLight(lit)));
  });

  it('works out again only the pieces a tap changed: Pattern makes the marks again, Boundary the band\'s share, not the lines', () => {
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
    expect(workAll(store, inputsFor('fill', {...DEFAULT_SETTINGS, pattern: 'dots'}, DEFAULT_EDGE_SETTINGS, SQUARE), 'main')).toEqual(['screen: marks 0 ms', 'screen: element count 0 ms', 'screen: sample 0 ms']);
    expect(workAll(store, inputsFor('fill', {...DEFAULT_SETTINGS, pattern: 'dots', oldTone: 'keep'}, DEFAULT_EDGE_SETTINGS, SQUARE), 'main')).toEqual([]);
    const edgeStore: WorkStore = new Map();
    workAll(edgeStore, inputsFor('edge', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING), 'main');
    expect(workAll(edgeStore, inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING), 'main')).toEqual([
      "screen: band's share 0 ms",
      'screen: marks 0 ms',
      'screen: element count 0 ms',
      "screen: sample's band share 0 ms",
      'screen: sample 0 ms',
    ]);
    // On the Shadow page the sample and the whole fill are worked out, as on the main screen (TASK-0068).
    expect(workAll(edgeStore, inputsFor('edge', {...DEFAULT_SETTINGS, light: 'right'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING), 'shadow')).toEqual([
      'screen: band 0 ms',
      "screen: band's share 0 ms",
      'screen: marks 0 ms',
      'screen: element count 0 ms',
      "screen: sample's band 0 ms",
      "screen: sample's band share 0 ms",
      'screen: sample 0 ms',
    ]);
  });

  it('leaves the made-up sample out once there are marks to show, and works it out when there are none (TASK-0076)', () => {
    /** As the screen does it: each piece is asked about at its own turn. */
    const workNow = (store: WorkStore, inputs: WorkInputs): string[] => {
      const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, 1);
      const done: string[] = [];
      for (const piece of workOnPage(inputs.kind, 'main', inputs.selection !== null)) {
        if (workNeeded(store, piece, keys)) {
          bringUpToDate(store, piece, keys, inputs, () => undefined, () => 0);
          done.push(piece);
        }
      }
      return done;
    };
    const fill = (s: Partial<ToneSettings>, strokes: OutlineStroke[] | null) => inputsFor('fill', {...DEFAULT_SETTINGS, ...s}, DEFAULT_EDGE_SETTINGS, strokes);
    const store: WorkStore = new Map();
    // Before the selection is read the made-up sample stands in.
    expect(workNow(store, fill({}, null))).toEqual(['sample']);
    expect(workNow(store, fill({}, SQUARE))).toEqual(['area', 'marks', 'count']);
    // A tap that changes the marks works out no sample, and one that changes only its colour or nothing works out nothing.
    expect(workNow(store, fill({pattern: 'along'}, SQUARE))).toEqual(['marks', 'count']);
    expect(workNow(store, fill({pattern: 'along', shade: 157}, SQUARE))).toEqual([]);
    expect(workNow(store, fill({pattern: 'along', shade: 157, oldTone: 'keep'}, SQUARE))).toEqual([]);
    // No area: the made-up sample is what the screen shows, so it follows the settings.
    const open: WorkStore = new Map();
    const gap = [{...SQUARE[0], points: SQUARE[0].points.slice(0, 3)}];
    expect(workNow(open, fill({}, null))).toEqual(['sample']);
    expect(workNow(open, fill({pattern: 'dots'}, gap))).toEqual(['area', 'marks', 'count', 'sample']);
    expect(latestWork(open, 'marks', 'fill', 1)).toBeNull();
    expect(workNow(open, fill({pattern: 'dots', shade: 157}, gap))).toEqual(['sample']);
    // Edge tone's three pieces of the sample are left out in the same way.
    const edge = (s: Partial<ToneSettings>) => inputsFor('edge', {...DEFAULT_SETTINGS, ...s}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    const edgeStore: WorkStore = new Map();
    expect(workNow(edgeStore, edge({}))).toEqual(['band', 'bandShare', 'marks', 'count']);
    expect(workNow(edgeStore, edge({light: 'right'}))).toEqual(['band', 'bandShare', 'marks', 'count']);
  });

  describe('answers kept for choices already tried (TASK-0058)', () => {
    const lines = (log: string[], words: string) => log.filter(text => text.startsWith(`screen: ${words} `));
    const worked = (log: string[], words: string) => lines(log, words).filter(text => !text.endsWith(' kept'));

    it('works the area out twice, not three times, for Close gaps Small, Off, Small', () => {
      const store: WorkStore = new Map();
      const at = (closeGaps: ToneSettings['closeGaps']) => ({...DEFAULT_SETTINGS, closeGaps});
      const log = [
        ...workAll(store, inputsFor('fill', at('small'), DEFAULT_EDGE_SETTINGS, SQUARE), 'main'),
        ...workAll(store, inputsFor('fill', at('off'), DEFAULT_EDGE_SETTINGS, SQUARE), 'main'),
      ];
      expect(worked(log, 'area')).toHaveLength(2);
      const back = workAll(store, inputsFor('fill', at('small'), DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
      // The log says the area was kept, and nothing else of the area is worked out; the marks and count are kept too.
      expect(back).toContain('screen: area kept');
      expect(worked(back, 'area')).toEqual([]);
      expect(worked(back, 'marks')).toEqual([]);
      const state = stateOf(store, 'fill', at('small'), DEFAULT_EDGE_SETTINGS);
      expect(state.state === 'ready' && state.marks).toEqual(fillMarks('fill', SQUARE, PAGE_SIZE, at('small'), DEFAULT_EDGE_SETTINGS).lines);
      // Going back to a choice counts as work the screen answers with: bringUpToDate reports it, so the screen draws again.
      const keys = workKeys('fill', at('off'), DEFAULT_EDGE_SETTINGS, 1);
      expect(bringUpToDate(store, 'area', keys, inputsFor('fill', at('off'), DEFAULT_EDGE_SETTINGS, SQUARE), () => undefined, () => 0)).toBe(1);
    });

    it('works the band out twice for Edge tone Width Narrow, Wide, Narrow', () => {
      const store: WorkStore = new Map();
      const at = (width: EdgeSettings['width']): EdgeSettings => ({...DEFAULT_EDGE_SETTINGS, width});
      const log = ['narrow', 'wide', 'narrow'].flatMap(width => workAll(store, inputsFor('edge', DEFAULT_SETTINGS, at(width as EdgeSettings['width']), EDGE_DRAWING), 'main'));
      expect(worked(log, 'band')).toHaveLength(2);
      expect(lines(log, 'band').filter(text => text.endsWith(' kept'))).toHaveLength(1);
      const state = stateOf(store, 'edge', DEFAULT_SETTINGS, at('narrow'));
      const fresh: WorkStore = new Map();
      workAll(fresh, inputsFor('edge', DEFAULT_SETTINGS, at('narrow'), EDGE_DRAWING), 'main');
      expect(state.state).toBe('ready');
      const again = stateOf(fresh, 'edge', DEFAULT_SETTINGS, at('narrow'));
      // The band holds functions, which are never equal across two searches, so compare what Fill uses.
      expect(state.state === 'ready' && {cost: state.cost, marks: state.marks, count: state.count}).toEqual(again.state === 'ready' && {cost: again.cost, marks: again.marks, count: again.count});
    });

    it('keeps four areas and drops the oldest first: a fifth choice drops the first', () => {
      expect(KEPT_WORK.area).toBe(4);
      expect(KEPT_WORK.band).toBe(2);
      expect(KEPT_WORK.bandShare).toBe(2);
      const store: WorkStore = new Map();
      const choices: [ToneSettings['closeGaps'], ToneSettings['inner']][] = [['off', 'fill'], ['small', 'fill'], ['large', 'fill'], ['off', 'skip'], ['small', 'skip']];
      const run = (k: number) => workAll(store, inputsFor('fill', {...DEFAULT_SETTINGS, closeGaps: choices[k][0], inner: choices[k][1]}, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
      for (let k = 0; k < choices.length; k++) {
        expect(worked(run(k), 'area')).toHaveLength(1);
      }
      // The second to fifth are kept; the first was dropped and is worked out again.
      expect(run(1)).toContain('screen: area kept');
      expect(worked(run(0), 'area')).toHaveLength(1);
      expect(worked(run(4), 'area')).toEqual([]);
    });

    it('keeps two bands: a third width drops the first', () => {
      const store: WorkStore = new Map();
      const run = (width: EdgeSettings['width']) => workAll(store, inputsFor('edge', DEFAULT_SETTINGS, {...DEFAULT_EDGE_SETTINGS, width}, EDGE_DRAWING), 'main');
      for (const width of ['narrow', 'wide', 'medium'] as const) {
        expect(worked(run(width), 'band')).toHaveLength(1);
      }
      expect(run('medium')).toEqual([]);
      expect(run('wide')).toContain('screen: band kept');
      expect(worked(run('narrow'), 'band')).toHaveLength(1);
    });

    it('starts empty in a new opening, and keeps nothing of an earlier one', () => {
      const store: WorkStore = new Map();
      workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main', 1);
      forgetWork(store);
      expect(store.size).toBe(0);
      const log = workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main', 2);
      expect(worked(log, 'area')).toHaveLength(1);
      expect(lines(log, 'area').some(text => text.endsWith(' kept'))).toBe(false);
      // Even without forgetWork, an answer of opening 2 is not offered in opening 3.
      const third = workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main', 3);
      expect(worked(third, 'area')).toHaveLength(1);
    });

    it('keeps Fill on the settings on the screen: marks kept for other settings are never used', () => {
      const store: WorkStore = new Map();
      const a: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'crossed'};
      workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
      workAll(store, inputsFor('fill', a, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
      expect(stateOf(store, 'fill', {...DEFAULT_SETTINGS, pattern: 'dots'}, DEFAULT_EDGE_SETTINGS)).toEqual({state: 'working'});
      // Going back brings the kept marks up to date from the store's kept answers, without working them out again.
      const log = workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
      expect(worked(log, 'marks')).toEqual([]);
      const back = stateOf(store, 'fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS);
      expect(back.state === 'ready' && back.marks).toEqual(fillMarks('fill', SQUARE, PAGE_SIZE, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS).lines);
    });
  });

  it('never gives Fill marks worked out for older settings: until the marks belong to the settings on the screen, Fill waits', () => {
    const store: WorkStore = new Map();
    const before = DEFAULT_SETTINGS;
    workAll(store, inputsFor('fill', before, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
    expect(stateOf(store, 'fill', before, DEFAULT_EDGE_SETTINGS).state).toBe('ready');
    // A tap on Pattern: the store still holds the old marks, but they are not current.
    const after: ToneSettings = {...before, pattern: 'crossed'};
    const waiting = stateOf(store, 'fill', after, DEFAULT_EDGE_SETTINGS);
    expect(waiting).toEqual({state: 'working'});
    expect(fillLine('main', waiting)).toEqual({text: WORKING_OUT_TEXT, canFill: false});
    expect(fillLine('sub', waiting)).toEqual({text: WORKING_OUT_TEXT, canFill: false});
    // A piece worked out for older settings, stored after the tap (as a timer step that ran late would), is still not used.
    const oldKeys = workKeys('fill', before, DEFAULT_EDGE_SETTINGS, 1);
    store.delete('marks');
    bringUpToDate(store, 'marks', oldKeys, inputsFor('fill', before, DEFAULT_EDGE_SETTINGS, SQUARE), () => undefined, () => 0);
    expect(stateOf(store, 'fill', after, DEFAULT_EDGE_SETTINGS)).toEqual({state: 'working'});
    expect(currentWork(store, workKeys('fill', after, DEFAULT_EDGE_SETTINGS, 1)).marks).toBeUndefined();
    // Once the marks are worked out for the new settings, Fill gets exactly those.
    workAll(store, inputsFor('fill', after, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
    const ready = stateOf(store, 'fill', after, DEFAULT_EDGE_SETTINGS);
    expect(ready.state === 'ready' && ready.marks).toEqual(fillMarks('fill', SQUARE, PAGE_SIZE, after, DEFAULT_EDGE_SETTINGS).lines);
    // Nothing from an earlier opening is current, even with the same settings.
    expect(stateOf(store, 'fill', after, DEFAULT_EDGE_SETTINGS, 2)).toEqual({state: 'working'});
    expect(latestWork(store, 'area', 'fill', 2)).toBeUndefined();
    expect(latestWork(store, 'area', 'edge', 1)).toBeUndefined();
    expect(latestWork(store, 'area', 'fill', 1)).toBeDefined();
  });

  it('says what the line above Fill and the sub-pages\' footer show: being worked out, worked out, changed since, nothing to fill', () => {
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE), 'main');
    const ready = stateOf(store, 'fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS);
    if (ready.state !== 'ready') {
      throw new Error('not ready');
    }
    const cost = costLine(ready.count, 'lines');
    expect(ready.cost).toEqual(cost);
    expect(fillLine('main', ready)).toEqual({text: cost.text, canFill: true});
    expect(fillLine('sub', ready)).toEqual({text: 'This fill: ' + cost.text, canFill: true});
    // An outline that does not close: no cost line; the first line says why.
    const open: WorkStore = new Map();
    workAll(open, inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, OPEN_SQUARE), 'main');
    const none = stateOf(open, 'fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS);
    expect(none).toEqual({state: 'none'});
    expect(fillLine('main', none)).toEqual({text: null, canFill: false});
    expect(fillLine('sub', none)).toEqual({text: null, canFill: false});
    // Edge tone with the light at Front and a Cast shadow: a band of no cells, its message, and Fill off.
    const cast: EdgeSettings = {...DEFAULT_EDGE_SETTINGS, shadow: 'cast'};
    const front: ToneSettings = {...DEFAULT_SETTINGS, light: 'front'};
    const edgeStore: WorkStore = new Map();
    workAll(edgeStore, inputsFor('edge', front, cast, EDGE_DRAWING), 'main');
    expect(fillLine('main', stateOf(edgeStore, 'edge', front, cast))).toEqual({text: emptyBandMessage('cast', 'front'), canFill: false});
    // An error while working out the marks is shown in place of the cost line.
    expect(fillLine('main', {state: 'error', error: 'Could not work out the tone. x'})).toEqual({text: 'Could not work out the tone. x', canFill: false});
  });

  it('keeps the working-out text within ROW_DESCRIPTION_MAX', () => {
    expect(WORKING_OUT_TEXT).toBe('Working out the tone…');
    expect(WORKING_OUT_TEXT.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('runs the steps one per turn of the timer, and a tap that stops them leaves the rest undone', () => {
    const turns: {run: () => void; k: number; cancelled: boolean}[] = [];
    const later = (run: () => void, k: number) => {
      const turn = {run, k, cancelled: false};
      turns.push(turn);
      return () => {
        turn.cancelled = true;
      };
    };
    const ran: string[] = [];
    let done = 0;
    runInTurns(['a', 'b', 'c'].map(name => () => ran.push(name)), later, () => done++);
    // Nothing runs in the render that started the steps.
    expect([ran, done, turns.length]).toEqual([[], 0, 1]);
    turns[0].run();
    expect([ran, done, turns.map(t => t.k)]).toEqual([['a'], 0, [0, 1]]);
    turns[1].run();
    turns[2].run();
    expect([ran, done]).toEqual([['a', 'b', 'c'], 1]);

    // Stopped after the first step: the next turn is cancelled, and a turn that runs anyway does nothing.
    const turns2: {run: () => void; k: number; cancelled: boolean}[] = [];
    const ran2: string[] = [];
    let done2 = 0;
    const stop = runInTurns(
      ['a', 'b'].map(name => () => ran2.push(name)),
      (run, k) => {
        const turn = {run, k, cancelled: false};
        turns2.push(turn);
        return () => {
          turn.cancelled = true;
        };
      },
      () => done2++,
    );
    turns2[0].run();
    stop();
    expect(turns2[1].cancelled).toBe(true);
    turns2[1].run();
    expect([ran2, done2]).toEqual([['a'], 0]);
    // No steps: done at once.
    let done3 = 0;
    runInTurns([], () => () => undefined, () => done3++);
    expect(done3).toBe(1);
    // The first step waits long enough for the screen to show the tap.
    expect(WORK_DELAY_MS).toBeGreaterThan(0);
  });

  it('writes the load, open and tap lines for the device log', () => {
    expect(loadLine(1765700000000)).toBe('load: plugin code loaded, id 1765700000000');
    expect(CODE_LOADED_AT).toBeGreaterThan(0);
    const line = openLine('edge', 1765700000000, 1765700093400, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS);
    expect(line.startsWith('open: Edge tone, code id 1765700000000, loaded 93 s ago, settings ')).toBe(true);
    expect(openLine('fill', 1765700000000, 1765700000000, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS)).toMatch(/^open: Shape tone, code id 1765700000000, loaded 0 s ago, /);
    // Every setting of both screens is in the line, by name.
    const short = settingsInShort({...DEFAULT_SETTINGS, layerName: 'My tone'}, DEFAULT_EDGE_SETTINGS);
    const names = [...Object.keys(DEFAULT_SETTINGS), ...Object.keys(DEFAULT_EDGE_SETTINGS)];
    // 22 since TASK-0031: Shading took the place of the fade shape and its direction; 23 with Background (TASK-0034);
    // 24 with Covers (TASK-0037).
    expect(names.length).toBe(24);
    for (const name of names) {
      expect([name, short.includes(name + '=')]).toEqual([name, true]);
    }
    expect(short).toContain('pattern=lines angle=45 density=30');
    expect(short).toContain('layerName="My tone"');
    expect(short).toContain('shadow=form width=medium strokes=false');
    expect(tapLine(1000, 1840, 2)).toBe('screen: tap to result 840 ms, 2 taps');
    expect(tapLine(1000, 1300, 1)).toBe('screen: tap to result 300 ms, 1 tap');
  });

  it('counts one tap once in the device log when it changes both the shared and the Edge tone settings (TASK-0050)', () => {
    const waiting: number[] = [];
    const scope = {at: null as number | null};
    // One tap: two changes noted a few ms apart.
    oneTap(scope, 1000, () => {
      noteTap(waiting, scope, 1000);
      noteTap(waiting, scope, 1003);
    });
    expect(tapsWaitingCount(waiting)).toEqual({first: 1000, taps: 1});
    // A second, separate tap is counted too.
    oneTap(scope, 1500, () => {
      noteTap(waiting, scope, 1500);
      noteTap(waiting, scope, 1502);
    });
    expect(tapsWaitingCount(waiting)).toEqual({first: 1000, taps: 2});
    // A plain tap outside oneTap still counts once, and the scope is left clear.
    expect(scope.at).toBeNull();
    expect(tapsWaitingCount([])).toBeNull();
  });

  it('takes the fill time of the device run of 2026-12-14: 316 marks in about 35.8 s, within 1 s of the 36.2 s measured', () => {
    expect(fillSeconds(316, 'polygon')).toBeCloseTo(11 + 316 * 0.0784, 9);
    expect(fillSeconds(316, 'polygon')).toBeCloseTo(35.77, 2);
    expect(Math.abs(fillSeconds(316, 'polygon') - 36.182)).toBeLessThan(1);
    expect(costLine(316, 'lines').text).toBe('316 lines, about 14 seconds');
  });
});

describe('The Shading page (TASK-0031)', () => {
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});
  const LIGHTS: Light[] = LIGHT_PAD.flat().map(c => c.value);
  const SHADINGS: Shading[] = SHADING_CHOICES.map(c => c.value);

  it('Flat with ↖ keeps the "Fade to" tone at the far corner: some ink at 20 %, almost none at 0 % (FEAT-0001, acceptance criterion 4)', () => {
    const rectangle: OutlineStroke = {
      points: [
        {x: 100, y: 100},
        {x: 400, y: 100},
        {x: 400, y: 300},
        {x: 100, y: 300},
        {x: 100, y: 100},
      ],
      widthPx: 2,
    };
    const found = findInside([rectangle], {width: 1404, height: 1872}, {closeGaps: 'off', inner: 'fill'});
    if (!found.ok) {
      throw new Error('expected an area, got ' + found.reason);
    }
    const {region} = found;
    /** The ink (length times width) of the marks inside the 80 x 80 px square at a corner, counted every half pixel along each mark. */
    const inkAt = (marks: ToneMark[], x0: number, y0: number): number => {
      let ink = 0;
      for (const m of marks) {
        const steps = Math.max(1, Math.ceil(Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y) * 2));
        for (let k = 0; k <= steps; k++) {
          const x = m.a.x + ((m.b.x - m.a.x) * k) / steps;
          const y = m.a.y + ((m.b.y - m.a.y) * k) / steps;
          if (x >= x0 && x < x0 + 80 && y >= y0 && y < y0 + 80) {
            ink += (m.widthPx * Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y)) / (steps + 1);
          }
        }
      }
      return ink;
    };
    const corners = (fadeTo: number) => {
      const chosen = settings({shading: 'flat', light: 'upLeft', pattern: 'lines', angle: 0, density: 60, size: 'medium', fadeTo});
      const marks = toneLines(region, toneOptionsOf(chosen)).filter((l): l is ToneMark => !isBentLine(l));
      // The light is at the top left, so the tone fades toward it: the bottom right is the dark end, the top left the far one.
      return {near: inkAt(marks, 320, 220), far: inkAt(marks, 100, 100)};
    };
    const to20 = corners(20);
    expect(to20.near).toBeGreaterThan(0);
    expect(to20.far).toBeGreaterThan(0);
    expect(to20.far).toBeLessThan(0.6 * to20.near);
    const to0 = corners(0);
    expect(to0.far).toBeLessThan(0.1 * to0.near);
    expect(to20.far).toBeGreaterThan(3 * to0.far);
  });

  it('names the main screen row and its page Shading, and starts on None with the light top left and Reach Half', () => {
    expect(ROW_NAMES.fade).toBe('Shading');
    expect(FADE_ROW_NAMES.shading).toBe('Shading');
    expect(DEFAULT_SETTINGS).toMatchObject({shading: 'none', light: 'upLeft', reach: 'half', fadeToward: 'edges', fadeTo: 0, boundary: 'soft', core: false});
    expect(DEFAULT_SETTINGS).not.toHaveProperty('fadeDirection');
    expect(DEFAULT_SETTINGS).not.toHaveProperty('fade');
  });

  it('fadeOf: gives the fade of the note\'s table for every Shading and each of the nine lights, with the profile', () => {
    for (const reach of REACH_CHOICES.map(c => c.value)) {
      for (const [boundary, core] of [['soft', false], ['hard', true]] as const) {
        const profile = {reach: REACH_SHARE[reach], boundary, core};
        for (const light of LIGHTS) {
          for (const toward of ['edges', 'middle'] as const) {
            const s = settings({light, reach, boundary, core, fadeToward: toward, fadeTo: 30});
            const front = light === 'front';
            expect(fadeOf({...s, shading: 'none'})).toEqual({shape: 'none', direction: 'down', toward, to: 30});
            expect(fadeOf({...s, shading: 'flat'})).toEqual(front ? {shape: 'round', direction: 'down', toward, to: 30, profile} : {shape: 'straight', direction: light, toward, to: 30, profile});
            expect(fadeOf({...s, shading: 'form'})).toEqual(front ? {shape: 'outline', direction: 'down', toward, to: 30, profile} : {shape: 'lit', direction: light, toward, to: 30, profile});
          }
        }
      }
    }
  });

  it('draws Flat with ↖ as the straight fade toward ↖, and Flat with Front as the round fade, with the same profile', () => {
    const region = toneSampleScene(sampleBox(780, 180)).region;
    const tone = {pattern: 'lines' as Pattern, angle: 45 as Angle, density: 50, size: 'medium' as const, hand: 'even' as const, towardLight: 'stops' as const};
    for (const [boundary, core] of [['soft', false], ['hard', false], ['soft', true]] as const) {
      const flat = settings({...tone, shading: 'flat', reach: 'most', boundary, core, fadeTo: 10});
      const profile = {reach: REACH_SHARE.most, boundary, core};
      const side = toneFillLines(region, {...flat, light: 'upLeft'});
      expect(side.length).toBeGreaterThan(10);
      expect(side).toEqual(toneLines(region, {...tone, fade: {shape: 'straight', direction: 'upLeft', toward: 'edges', to: 10, profile}}));
      for (const toward of ['edges', 'middle'] as const) {
        const rings = toneFillLines(region, {...flat, light: 'front', fadeToward: toward});
        expect(rings.length).toBeGreaterThan(10);
        expect(rings).toEqual(toneLines(region, {...tone, fade: {shape: 'round', direction: 'down', toward, to: 10, profile}}));
      }
      // Flat and Form draw differently with the same light.
      expect(toneFillLines(region, {...flat, light: 'upLeft', shading: 'form'})).not.toEqual(side);
    }
  });

  it('fadeRowApplies: Shading always; under None nothing else; under Flat and Form all but "Fades toward", which needs Front', () => {
    for (const shading of SHADINGS) {
      for (const light of LIGHTS) {
        for (const row of FADE_ROWS) {
          const expected = row === 'shading' || (shading !== 'none' && (row !== 'fadeToward' || light === 'front'));
          expect([shading, light, row, fadeRowApplies(shading, row, light)]).toEqual([shading, light, row, expected]);
        }
      }
    }
  });

  it('pickLight: Front on the Shading page sets "Fades toward" to Middle; an arrow leaves it', () => {
    expect(pickLight('front', 'fade')).toEqual({light: 'front', fadeToward: 'middle'});
    for (const light of LIGHTS.filter(l => l !== 'front')) {
      expect(pickLight(light, 'fade')).toEqual({light});
    }
  });

  it('greys "Toward the light" under None, and with Hard under Flat and Form; it applies with Soft', () => {
    for (const shading of SHADINGS) {
      for (const light of LIGHTS) {
        for (const boundary of ['soft', 'hard'] as const) {
          const s = settings({shading, light, boundary});
          const expected = shading !== 'none' && boundary === 'soft';
          for (const pattern of ['lines', 'crossed', 'along', 'layered'] as Pattern[]) {
            expect([shading, light, boundary, rowApplies('fill', pattern, 'towardLight', fadeOf(s).shape, boundary)]).toEqual([shading, light, boundary, expected]);
          }
          const names = toneSummary({...s, towardLight: 'breaksUp', fade: fadeOf(s).shape}).map(v => v.name);
          expect(names.includes('Toward the light')).toBe(expected);
        }
      }
    }
  });

  it('fadeSummary: gives the four examples of the note exactly', () => {
    expect(fadeSummary(DEFAULT_SETTINGS)).toEqual([{name: 'Shading', value: 'None'}]);
    expect(fadeSummary(settings({shading: 'flat', light: 'upLeft'}))).toEqual([
      {name: 'Shading', value: 'Flat'},
      {name: 'Light', value: '↖ Top left'},
      {name: 'Fade to', value: '0 %'},
      {name: 'Reach', value: 'Half'},
    ]);
    expect(fadeSummary(settings({shading: 'form', ...pickLight('front', 'fade')}))).toEqual([
      {name: 'Shading', value: 'Form'},
      {name: 'Light', value: 'Front'},
      {name: 'Fades toward', value: 'Middle'},
      {name: 'Fade to', value: '0 %'},
      {name: 'Reach', value: 'Half'},
    ]);
    expect(fadeSummary(settings({shading: 'flat', light: 'right', boundary: 'hard', core: true}))).toEqual([
      {name: 'Shading', value: 'Flat'},
      {name: 'Light', value: '→ Right'},
      {name: 'Fade to', value: '0 %'},
      {name: 'Boundary', value: 'Hard'},
      {name: 'Reach', value: 'Half'},
      {name: 'Core', value: 'On'},
    ]);
  });

  it('toneSampleLight: the light for Flat and Form, none for None', () => {
    for (const light of LIGHTS) {
      expect(toneSampleLight({shading: 'none', light})).toBeNull();
      expect(toneSampleLight({shading: 'flat', light})).toBe(light);
      expect(toneSampleLight({shading: 'form', light})).toBe(light);
    }
  });

  it('changing each of the seven settings of the page changes the keys of Shape tone\'s marks and sample', () => {
    const base = settings({shading: 'flat', light: 'upLeft'});
    const changes: [string, Partial<ToneSettings>][] = [
      ['shading', {shading: 'form'}],
      ['fadeToward', {fadeToward: 'middle'}],
      ['fadeTo', {fadeTo: 40}],
      ['light', {light: 'front'}],
      ['boundary', {boundary: 'hard'}],
      ['reach', {reach: 'all'}],
      ['core', {core: true}],
    ];
    const before = workKeys('fill', base, DEFAULT_EDGE_SETTINGS, 1);
    for (const [name, change] of changes) {
      const after = workKeys('fill', {...base, ...change}, DEFAULT_EDGE_SETTINGS, 1);
      expect([name, after.marks !== before.marks, after.sample !== before.sample, after.area === before.area]).toEqual([name, true, true, true]);
    }
  });

  it('keeps every text of the note within 85 characters, word for word', () => {
    const texts: [string, string][] = [
      [ROW_DESCRIPTIONS.fade, 'Shades the area from the light: Flat, as one flat surface, or Form, by its outline.'],
      [FADE_ROW_DESCRIPTIONS.shading, 'Flat: one flat surface, across or in rings. Form: the shadow follows the outline.'],
      [FADE_ROW_DESCRIPTIONS.light, 'Where the light comes from: a side, a corner, or Front. Edge tone uses it too.'],
      [FADE_ROW_DESCRIPTIONS.fadeToward, 'With the light at Front: lighter toward the edges, or toward the middle.'],
      [FADE_ROW_DESCRIPTIONS.reach, 'How much of the area lies in shadow, from the side away from the light.'],
      [NO_FADE_NOTE, 'A solid tone has no shading.'],
      [SHADOW_ROW_DESCRIPTIONS.light, 'Where the light comes from: a side, a corner, or Front. Shape tone shades by it too.'],
    ];
    for (const [text, expected] of texts) {
      expect(text).toBe(expected);
      expect([text, text.length <= ROW_DESCRIPTION_MAX]).toEqual([text, true]);
      expect(text).not.toMatch(/shape tool|Mirrored|Straight|Round|Lit\b|Direction/);
    }
  });
});

describe('Tone fill renamed Shape tone (TASK-0032)', () => {
  const root = join(__dirname, '..');

  it('keeps the plugin named Tone Fill, and its description names the lasso item Shape tone', () => {
    const config = JSON.parse(readFileSync(join(root, 'PluginConfig.json'), 'utf8'));
    expect(config.name).toBe('Tone Fill');
    expect(config.desc).toContain('tap Shape tone');
    expect(config.desc).toContain('tap Edge tone');
    expect(config.desc).not.toMatch(/Tone fill/);
  });

  it('names the item Shape tone on the screen and in Edge tone\'s Light text, within the row text limit', () => {
    expect(SCREEN_TITLES.fill).toBe('Shape tone');
    const light = SHADOW_ROW_DESCRIPTIONS.light;
    expect(light).toBe('Where the light comes from: a side, a corner, or Front. Shape tone shades by it too.');
    expect(light.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('keeps the tag on drawn marks, so Replace still finds tone drawn by earlier builds', () => {
    expect(TONE_TAG).toBe('tone-fill');
  });

  it('leaves no "Tone fill" in the code, the lasso items, the plugin description or the pictures', () => {
    const names = ['src/plan.ts', 'src/tone.ts', 'src/supernote.ts', 'src/buttons.ts', 'App.tsx', 'index.js', 'PluginConfig.json', 'assets/icon-tone-fill.svg', 'README.md'];
    for (const name of names) {
      expect([name, readFileSync(join(root, name), 'utf8').includes('Tone fill')]).toEqual([name, false]);
    }
  });
});

describe('A Background row: a solid colour under the marks of Shape tone (TASK-0034)', () => {
  const BOX = sampleBox(780, 180);
  const TONE_SCENE = toneSampleScene(BOX);
  const EDGE_SCENE = edgeSampleScene(BOX);
  const PAGE_SIZE = {width: 1404, height: 1872};
  /** A closed square on the page, 400 px wide and high, as lassoed strokes. */
  const SQUARE: OutlineStroke[] = [
    {
      points: [
        {x: 400, y: 500},
        {x: 800, y: 500},
        {x: 800, y: 900},
        {x: 400, y: 900},
        {x: 400, y: 500},
      ],
      widthPx: 3,
    },
  ];
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});
  const inputsFor = (kind: ScreenKind, s: ToneSettings, strokes: OutlineStroke[] | null): WorkInputs => ({
    kind,
    settings: s,
    edge: DEFAULT_EDGE_SETTINGS,
    selection: strokes ? {strokes, page: PAGE_SIZE} : null,
    sampleBox: BOX,
    toneScene: TONE_SCENE,
    edgeScene: EDGE_SCENE,
  });
  const workAll = (store: WorkStore, inputs: WorkInputs, page: ScreenPage): void => {
    const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, 1);
    for (const piece of workOnPage(inputs.kind, page, inputs.selection !== null)) {
      bringUpToDate(store, piece, keys, inputs, () => undefined, () => 0);
    }
  };
  const stateOf = (store: WorkStore, kind: ScreenKind, s: ToneSettings) => fillStateOf(kind, currentWork(store, workKeys(kind, s, DEFAULT_EDGE_SETTINGS, 1)), s, DEFAULT_EDGE_SETTINGS);
  /** The marks of a Solid tone in this area, as Solid on the Tone page draws it. */
  const solidIn = (region: Region) => toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'solid'}));

  it('is a row of Shape tone\'s Tone page under Shade, None, White, Light grey, Dark grey or Black, starting on None', () => {
    expect(TONE_PAGE_ROWS.slice(-2)).toEqual(['shade', 'background']);
    expect(ROW_NAMES.background).toBe('Background');
    // The Tone page has the same rows in Shape tone and Edge tone again since "Background covers" moved (TASK-0038).
    expect(tonePageRows('fill')).toEqual(TONE_PAGE_ROWS);
    expect(BACKGROUND_CHOICES.map(c => [c.label, c.value])).toEqual([
      ['None', null],
      ['White', WHITE_SHADE],
      ['Light grey', 201],
      ['Dark grey', 157],
      ['Black', 0],
    ]);
    // The squares are Shade's; None has none and shows its word.
    for (const c of BACKGROUND_CHOICES.slice(1)) {
      expect(c.swatch).toBe(SHADE_CHOICES.find(s => s.value === c.value)?.swatch);
    }
    expect(BACKGROUND_CHOICES[0].swatch).toBeNull();
    // Five squares fit in one line of the control column (420 units): 5 × 60 + 4 gaps of 16 = 364.
    expect(BACKGROUND_CHOICES.length * 60 + (BACKGROUND_CHOICES.length - 1) * 16).toBeLessThanOrEqual(420);
    expect(DEFAULT_SETTINGS.background).toBeNull();
  });

  it('keeps its texts within 85 characters, and says when the marks have the colour of the background', () => {
    expect(ROW_DESCRIPTIONS.background).toBe('A solid colour drawn under the marks, in the same fill. None: paper between them.');
    expect(BACKGROUND_SAME_TEXT).toBe('The marks are the colour of the background, so they will not show. Change one.');
    for (const text of [ROW_DESCRIPTIONS.background, BACKGROUND_SAME_TEXT]) {
      expect([text, text.length <= ROW_DESCRIPTION_MAX]).toEqual([text, true]);
      expect(text).not.toMatch(/shape tool/i);
    }
    expect(backgroundDescription(settings({background: null}))).toBe(ROW_DESCRIPTIONS.background);
    expect(backgroundDescription(settings({background: 201, shade: 0}))).toBe(ROW_DESCRIPTIONS.background);
    for (const shade of SHADE_CHOICES.map(c => c.value)) {
      expect([shade, backgroundDescription(settings({shade, background: shade}))]).toEqual([shade, BACKGROUND_SAME_TEXT]);
    }
    // With Solid nothing is drawn under the marks, so there is nothing to warn about.
    expect(backgroundDescription(settings({pattern: 'solid', shade: 0, background: 0}))).toBe(ROW_DESCRIPTIONS.background);
  });

  it('is remembered, and leaves the chosen preset; a preset does not set it', () => {
    rememberSettings(settings({background: 0, shade: WHITE_SHADE}));
    expect(recallSettings()).toMatchObject({background: 0, shade: WHITE_SHADE});
    rememberSettings(DEFAULT_SETTINGS);
    const etching = applyStyle(settings({background: 201}), 'etching');
    expect(etching).toMatchObject({preset: 'etching', background: 201});
    expect(changeRows(etching, {background: 157})).toMatchObject({preset: 'etching', background: 157});
    expect(changeRows(etching, {background: null})).toMatchObject({preset: 'etching', background: null});
    for (const style of STYLE_CHOICES) {
      expect(applyStyle(settings({background: null}), style.value).background).toBeNull();
    }
  });

  it('greys the row with Solid and draws nothing extra then; every other pattern takes a background', () => {
    expect(toneRowApplies('solid', 'background')).toBe(false);
    for (const pattern of ['lines', 'crossed', 'dots', 'along', 'layered'] as Pattern[]) {
      expect([pattern, toneRowApplies(pattern, 'background', 'lit')]).toEqual([pattern, true]);
      expect(backgroundOf({pattern, background: 0})).toBe(0);
    }
    expect(backgroundOf({pattern: 'solid', background: 0})).toBeNull();
    expect(backgroundOf({pattern: 'lines', background: null})).toBeNull();
    const made = fillMarks('fill', SQUARE, PAGE_SIZE, settings({pattern: 'solid', background: 0, shade: 201}), DEFAULT_EDGE_SETTINGS);
    expect(made.background).toEqual([]);
    expect(fillGroups(made.lines, made.background, settings({pattern: 'solid', background: 0, shade: 201}))).toEqual([{lines: made.lines, penColor: 201, part: 'shape'}]);
  });

  it('sends the background\'s marks first and the pattern\'s after, each in its colour, across both insert calls', () => {
    const s = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const made = fillMarks('fill', SQUARE, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
    if (!made.found.ok || made.kind !== 'fill') {
      throw new Error('no area');
    }
    // The background is the Solid tone of the area: level lines 4 px wide, 3 px apart, about one per 3 px of height.
    // Under White marks the black reaches under the outline's ink, so its area is found with underInk.
    const ground = insideOf(SQUARE, PAGE_SIZE, {...s, underInk: true});
    if (!ground.ok) {
      throw new Error('no area');
    }
    expect(made.background).toEqual(solidIn(ground.region));
    const height = ground.region.bounds.bottom - ground.region.bounds.top;
    expect(made.background.length).toBeGreaterThanOrEqual(Math.floor(height / 3));
    expect(made.background.length).toBeLessThanOrEqual(Math.ceil(height / 3) + 1);
    expect(made.lines).toEqual(toneFillLines(made.found.region, s));
    const groups = fillGroups(made.lines, made.background, s);
    expect(groups).toEqual([
      {lines: made.background, penColor: 0, part: 'background'},
      {lines: made.lines, penColor: WHITE_SHADE, part: 'shape'},
    ]);
    const elements = drawnGroups(groups);
    expect(elements.length).toBe(made.background.length + drawnElements(made.lines).length);
    expect(elements.slice(0, made.background.length).every(e => e.penColor === 0)).toBe(true);
    expect(elements.slice(made.background.length).every(e => e.penColor === WHITE_SHADE)).toBe(true);
    expect(elements.map(e => e.element)).toEqual([...drawnElements(made.background), ...drawnElements(made.lines)]);
    // The insert calls cut the list by position, so the first call (50 marks) holds background marks only and the
    // second call starts with the rest of the background.
    const calls = insertCalls(elements.length);
    expect(calls).toEqual([INSERT_PROBE, elements.length - INSERT_PROBE]);
    expect(made.background.length).toBeGreaterThan(INSERT_PROBE);
    expect(elements.slice(0, calls[0]).every(e => e.penColor === 0)).toBe(true);
    const lastBackground = elements.map(e => e.penColor).lastIndexOf(0);
    const firstPattern = elements.findIndex(e => e.penColor === WHITE_SHADE);
    expect(lastBackground).toBeLessThan(firstPattern);
  });

  it('without a background sends the same marks in the same order and colour as before', () => {
    for (const pattern of ['lines', 'dots', 'along', 'crossed'] as Pattern[]) {
      const s = settings({pattern, shade: 157, shading: 'form'});
      const made = fillMarks('fill', SQUARE, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
      if (!made.found.ok || made.kind !== 'fill') {
        throw new Error('no area');
      }
      expect(made.background).toEqual([]);
      // The area is found as before (underInkFor the shade alone) and the marks are toneFillLines' own.
      expect(made.found).toEqual(insideOf(SQUARE, PAGE_SIZE, {...s, underInk: underInkFor(157)}));
      expect(made.lines).toEqual(toneFillLines(made.found.region, s));
      const groups = fillGroups(made.lines, made.background, s);
      expect(groups).toEqual([{lines: made.lines, penColor: 157, part: 'shape'}]);
      expect(drawnGroups(groups)).toEqual(drawnElements(made.lines).map(element => ({element, penColor: 157, part: 'shape'})));
    }
    expect(backgroundOn('fill', settings({background: 0}))).toBe(0);
  });

  it('keeps the background even: Shading, Density, Hand and "Toward the light" change the pattern\'s marks only', () => {
    const region = sampleRegion(300, 200);
    const plain = backgroundLines(region, settings({background: 201}));
    expect(plain).toEqual(solidIn(region));
    const changed: Partial<ToneSettings>[] = [
      {shading: 'form', light: 'upLeft', boundary: 'hard', reach: 'most', core: true},
      {shading: 'flat', light: 'front', fadeTo: 40},
      {density: 10, size: 'fine'},
      {hand: 'loose', towardLight: 'breaksUp', shading: 'form'},
      {angle: 135, pattern: 'crossed'},
    ];
    for (const over of changed) {
      expect([over, backgroundLines(region, settings({...over, background: 201}))]).toEqual([over, plain]);
    }
    // Where a Form fade leaves the pattern out, the background is still there: it covers the whole area.
    const faded = toneFillLines(region, settings({shading: 'form', boundary: 'hard', reach: 'third'}));
    expect(faded.length).toBeLessThan(toneFillLines(region, settings({})).length);
  });

  it('counts the background in the cost line, the time and the limit, and names it apart', () => {
    expect(costLine(412, 'dots', 96)).toEqual({text: `412 marks, 96 of them the background, ${aboutTime(fillSeconds(412))}`, canFill: true});
    expect(costLine(412, 'dots', 96).text).toBe('412 marks, 96 of them the background, about 15 seconds');
    expect(costLine(412, 'dots', 0).text).toBe(costLine(412, 'dots').text);
    expect(costLine(MAX_MARKS + 1, 'lines', 500).canFill).toBe(false);
    const s = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', s, SQUARE), 'main');
    const now = stateOf(store, 'fill', s);
    if (now.state !== 'ready') {
      throw new Error('not ready: ' + now.state);
    }
    const made = fillMarks('fill', SQUARE, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
    expect(now.marks).toEqual(made.lines);
    expect(now.groups).toEqual(fillGroups(made.lines, made.background, s));
    expect(now.count).toBe(made.background.length + drawnElements(made.lines).length);
    expect(now.cost.text).toBe(`${now.count} marks, ${made.background.length} of them the background, ${aboutTime(fillSeconds(now.count))}`);
    const report: FillReport = {
      requested: 412,
      drawn: 412,
      removed: 0,
      removeFailed: null,
      reloaded: false,
      undo: 'refused',
      leftOnLayer: false,
      layerName: 'Tone',
      layerCreated: false,
      makeMs: 0,
      insertMs: 0,
      totalMs: 0,
      error: null,
      asleepMs: 0,
    };
    expect(fillMessage(report, 'dots', true)).toBe('Drew 412 marks on the layer "Tone". Could not reload the note; close and reopen it to see the tone. ' + UNDO_REFUSED_SENTENCE);
    expect(fillMessage(report, 'dots')).toBe('Drew 412 dots on the layer "Tone". Could not reload the note; close and reopen it to see the tone. ' + UNDO_REFUSED_SENTENCE);
  });

  it('works the sample and the marks out again on a tap on Background, and never gives Fill marks of another Background', () => {
    const base = workKeys('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 1);
    const changed = (s: Partial<ToneSettings>, kind: ScreenKind = 'fill') => {
      const keys = workKeys(kind, settings(s), DEFAULT_EDGE_SETTINGS, 1);
      const before = workKeys(kind, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, 1);
      return workOnPage(kind, 'main', true).filter(p => keys[p] !== before[p]);
    };
    expect(base.marks).toBeDefined();
    expect(changed({background: 0})).toEqual(['marks', 'count', 'sample']);
    expect(changed({background: 201})).toEqual(['marks', 'count', 'sample']);
    // White under the marks keeps the area off the outline's ink, as White marks do, so the area is found again.
    expect(changed({background: WHITE_SHADE})).toEqual(['area', 'marks', 'count', 'sample']);
    // With Solid no background is drawn, so a tap on it changes nothing.
    expect(workKeys('fill', settings({pattern: 'solid', background: 0}), DEFAULT_EDGE_SETTINGS, 1)).toEqual(workKeys('fill', settings({pattern: 'solid'}), DEFAULT_EDGE_SETTINGS, 1));
    // Marks worked out with None are not current for Black: Fill waits.
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', DEFAULT_SETTINGS, SQUARE), 'main');
    expect(stateOf(store, 'fill', DEFAULT_SETTINGS).state).toBe('ready');
    expect(stateOf(store, 'fill', settings({background: 0})).state).toBe('working');
    workAll(store, inputsFor('fill', settings({background: 0}), SQUARE), 'main');
    const now = stateOf(store, 'fill', settings({background: 0}));
    expect(now.state === 'ready' && now.groups.length).toBe(2);
  });

  it('draws the background under the sample\'s marks in the ball and the rectangle, and names it in the Tone row', () => {
    const s = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0, shading: 'form'});
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', s, null), 'tone');
    const drawn = latestWork(store, 'sample', 'fill', 1);
    expect(drawn?.marks).toEqual(straightPieces(toneFillLines(TONE_SCENE.region, s)));
    expect(drawn?.background).toEqual({marks: straightPieces(solidIn(TONE_SCENE.region)), colour: '#000000'});
    // White marks on a black background show on a white ground; without a background they get the grey ground.
    expect(drawn?.ground).toBe('#ffffff');
    expect(sampleGround(WHITE_SHADE, 0)).toBe('#ffffff');
    expect(sampleGround(WHITE_SHADE)).toBe('#9d9d9d');
    // Every background mark lies in the ball or the rectangle.
    for (const mark of drawn?.background?.marks ?? []) {
      expect(inRegion(TONE_SCENE.region, {x: (mark.a.x + mark.b.x) / 2, y: (mark.a.y + mark.b.y) / 2})).toBe(true);
    }
    // No background: no such field, as before.
    const none: WorkStore = new Map();
    workAll(none, inputsFor('fill', settings({pattern: 'dots'}), null), 'tone');
    expect(latestWork(none, 'sample', 'fill', 1)).not.toHaveProperty('background');
    // The Tone row names it after Shade; not with Solid.
    expect(toneSummary(settings({background: 201})).slice(-2)).toEqual([
      {name: 'Shade', value: 'Black'},
      {name: 'Background', value: 'Light grey'},
    ]);
    expect(toneSummary(settings({background: 201, pattern: 'solid'})).map(v => v.name)).toEqual(['Pattern', 'Shade']);
  });

  it('keeps White off the outline\'s ink and every other colour just under it, the background in an area of its own when the two differ', () => {
    expect(backgroundUnderInk(settings({background: null}))).toBeNull();
    expect(backgroundUnderInk(settings({shade: 0, background: 201}))).toBeNull();
    expect(backgroundUnderInk(settings({shade: WHITE_SHADE, background: WHITE_SHADE}))).toBeNull();
    expect(backgroundUnderInk(settings({shade: 0, background: WHITE_SHADE}))).toBe(false);
    expect(backgroundUnderInk(settings({shade: WHITE_SHADE, background: 0}))).toBe(true);
    expect(backgroundUnderInk(settings({pattern: 'solid', shade: WHITE_SHADE, background: 0}))).toBeNull();
    const offInk = insideOf(SQUARE, PAGE_SIZE, {...DEFAULT_SETTINGS, underInk: false});
    const underInk = insideOf(SQUARE, PAGE_SIZE, {...DEFAULT_SETTINGS, underInk: true});
    if (!offInk.ok || !underInk.ok) {
      throw new Error('no area');
    }
    expect(underInk.region.areaPx).toBeGreaterThan(offInk.region.areaPx);
    // Black marks over a White background: the marks reach under the ink, the white stops at it.
    const whiteUnder = settings({background: WHITE_SHADE});
    const made = fillMarks('fill', SQUARE, PAGE_SIZE, whiteUnder, DEFAULT_EDGE_SETTINGS);
    expect(made.found).toEqual(underInk);
    expect(made.lines).toEqual(toneFillLines(underInk.region, whiteUnder));
    expect(made.background).toEqual(solidIn(offInk.region));
    // White marks over a Black background: the black reaches under the ink, so no paper shows at the outline.
    const blackUnder = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const made2 = fillMarks('fill', SQUARE, PAGE_SIZE, blackUnder, DEFAULT_EDGE_SETTINGS);
    expect(made2.found).toEqual(offInk);
    expect(made2.lines).toEqual(toneFillLines(offInk.region, blackUnder));
    expect(made2.background).toEqual(solidIn(underInk.region));
    // The screen's work gives the same, and Replace looks in the wider area, the one under the ink.
    for (const [s, m] of [[whiteUnder, made], [blackUnder, made2]] as const) {
      const store: WorkStore = new Map();
      workAll(store, inputsFor('fill', s, SQUARE), 'main');
      const now = stateOf(store, 'fill', s);
      if (now.state !== 'ready') {
        throw new Error('not ready: ' + now.state);
      }
      expect(now.groups).toEqual(fillGroups(m.lines, m.background, s));
      expect(now.region).toEqual(underInk.region);
    }
    expect(layerDescription(0, WHITE_SHADE)).toBe(LAYER_DESCRIPTION_WHITE);
    expect(layerDescription(0, 0)).toBe(ROW_DESCRIPTIONS.layer);
    expect(layerDescription(0, backgroundOn('edge', blackUnder))).toBe(ROW_DESCRIPTIONS.layer);
  });
});

describe('A Background row in Edge tone: a solid colour under the band (TASK-0036)', () => {
  const BOX = sampleBox(780, 180);
  const TONE_SCENE = toneSampleScene(BOX);
  const EDGE_SCENE = edgeSampleScene(BOX);
  const PAGE_SIZE = {width: 1404, height: 1872};
  /** Edge tone's sample scene, the ball and the bent line, moved onto a page. */
  const EDGE_DRAWING: OutlineStroke[] = EDGE_SCENE.strokes.map(s => ({...s, points: s.points.map(p => ({x: p.x + 300, y: p.y + 800}))}));
  /** A level line, 300 px long: with the light along it Form gives no band, and Cast with the light at Front gives none. */
  const LEVEL: OutlineStroke = {
    points: [
      {x: 400, y: 600},
      {x: 700, y: 600},
    ],
    widthPx: 3,
  };
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});
  const edgeOf = (over: Partial<EdgeSettings> = {}): EdgeSettings => ({...DEFAULT_EDGE_SETTINGS, ...over});
  const inputsFor = (s: ToneSettings, e: EdgeSettings, strokes: OutlineStroke[] | null): WorkInputs => ({
    kind: 'edge',
    settings: s,
    edge: e,
    selection: strokes ? {strokes, page: PAGE_SIZE} : null,
    sampleBox: BOX,
    toneScene: TONE_SCENE,
    edgeScene: EDGE_SCENE,
  });
  const workAll = (store: WorkStore, inputs: WorkInputs, page: ScreenPage): void => {
    const keys = workKeys('edge', inputs.settings, inputs.edge, 1);
    for (const piece of workOnPage('edge', page, inputs.selection !== null)) {
      bringUpToDate(store, piece, keys, inputs, () => undefined, () => 0);
    }
  };
  const stateOf = (store: WorkStore, s: ToneSettings, e: EdgeSettings) => fillStateOf('edge', currentWork(store, workKeys('edge', s, e, 1)), s, e);
  /** The marks of Edge tone's Solid pattern in this band. */
  const solidBand = (band: EdgeBand) => edgeLines(band, edgeToneOptionsOf({...DEFAULT_SETTINGS, pattern: 'solid'}));
  /** The band of EDGE_DRAWING for these settings, with the ink rule `underInk` when given. */
  const bandOf = (s: ToneSettings, e: EdgeSettings, underInk?: boolean): EdgeBand => {
    const found = edgeBandOf(EDGE_DRAWING, PAGE_SIZE, {...s, ...e}, underInk);
    if (!found.ok) {
      throw new Error('no band');
    }
    return found.band;
  };
  const middleOf = (m: {a: {x: number; y: number}; b: {x: number; y: number}}) => ({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2});
  const key = (x: unknown) => JSON.stringify(x);

  it('shows the Background row on Edge tone\'s Tone page under Shade, with Shape tone\'s squares, text and start', () => {
    expect(tonePageRows('edge')).toEqual(TONE_PAGE_ROWS);
    expect(tonePageRows('edge').slice(-2)).toEqual(['shade', 'background']);
    expect(EDGE_ROW_DESCRIPTIONS.background).toBe(ROW_DESCRIPTIONS.background);
    expect(rowDescription('edge', 'background')).toBe('A solid colour drawn under the marks, in the same fill. None: paper between them.');
    expect(DEFAULT_SETTINGS.background).toBeNull();
  });

  it('applies with every pattern but Solid, Strokes included, and draws nothing extra with Solid', () => {
    for (const c of EDGE_PATTERN_CHOICES) {
      for (const boundary of ['soft', 'hard'] as const) {
        expect([c.value, boundary, rowApplies('edge', c.value, 'background', 'none', boundary)]).toEqual([c.value, boundary, c.value !== 'solid']);
      }
    }
    expect(backgroundOf({pattern: 'strokes', background: 157})).toBe(157);
    // Strokes is Edge tone's own choice: with it on, the shared Pattern does not count, even when it is Solid.
    expect(backgroundOn('edge', settings({pattern: 'solid', background: 157}), true)).toBe(157);
    expect(backgroundOn('edge', settings({pattern: 'solid', background: 157}), false)).toBeNull();
    expect(backgroundOn('edge', settings({pattern: 'lines', background: 157}))).toBe(157);
    expect(fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, settings({pattern: 'solid', background: 157}), edgeOf()).background).toEqual([]);
    const strokes = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, settings({pattern: 'solid', background: 157}), edgeOf({strokes: true}));
    expect(strokes.background.length).toBeGreaterThan(0);
  });

  it('covers the band with its Solid marks over its full width, whatever Density, Size, Hand, Angle, "Toward the light", Boundary and Core say', () => {
    const s = settings({background: 201});
    const made = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s, edgeOf());
    if (!made.found.ok || made.kind !== 'edge') {
      throw new Error('no band');
    }
    const band = made.found.band;
    expect(made.background).toEqual(solidBand(band));
    expect(edgeBackgroundLines(band, s)).toEqual(made.background);
    expect(edgeBackgroundLines(band, settings({background: null}))).toEqual([]);
    // Every background mark lies in the band, and together they cover at least 99 % of its cells: each cell's centre
    // lies within half a solid line (2 px) of a mark.
    for (const m of made.background) {
      expect(isBentLine(m)).toBe(false);
      expect(inRegion(band, middleOf(m as ToneMark))).toBe(true);
    }
    let cells = 0;
    let covered = 0;
    for (let r = 0; r < band.rows; r++) {
      for (let c = 0; c < band.cols; c++) {
        if (band.cells[r * band.cols + c] !== 1) {
          continue;
        }
        cells++;
        const x = band.origin.x + (c + 0.5) * band.cell;
        const y = band.origin.y + (r + 0.5) * band.cell;
        if ((made.background as ToneMark[]).some(m => Math.abs(m.a.y - y) <= 2 && x >= Math.min(m.a.x, m.b.x) - 2 && x <= Math.max(m.a.x, m.b.x) + 2)) {
          covered++;
        }
      }
    }
    expect(cells).toBeGreaterThan(1000);
    expect(covered / cells).toBeGreaterThan(0.99);
    // The pattern thins out toward the band's edge; the background does not. The rows that thin the marks out do not
    // reach it.
    const changes: Partial<ToneSettings>[] = [
      {density: 90, size: 'fine'},
      {density: 10, size: 'coarse'},
      {hand: 'loose'},
      {angle: 0, pattern: 'crossed'},
      {towardLight: 'breaksUp'},
      {boundary: 'hard'},
      {core: true},
      {boundary: 'hard', core: true, pattern: 'dots'},
    ];
    for (const over of changes) {
      const changed = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, settings({...over, background: 201}), edgeOf());
      expect([over, key(changed.background) === key(made.background)]).toEqual([over, true]);
    }
  });

  it('follows the band: Width, the light and Form or Cast move it, and where the light leaves no band there is none', () => {
    const s = settings({background: 157});
    const base = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s, edgeOf()).background;
    const changes: [string, ToneSettings, EdgeSettings][] = [
      ['width', s, edgeOf({width: 'wide'})],
      ['light', settings({background: 157, light: 'right'}), edgeOf()],
      ['cast', s, edgeOf({shadow: 'cast'})],
    ];
    for (const [name, s2, e2] of changes) {
      const made = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s2, e2);
      if (!made.found.ok || made.kind !== 'edge') {
        throw new Error('no band');
      }
      expect([name, made.background.length > 0, key(made.background) === key(solidBand(made.found.band)), key(made.background) !== key(base)]).toEqual([name, true, true, true]);
    }
    const empty: [Light, Shadow, string][] = [
      ['right', 'form', EMPTY_FORM_MESSAGE],
      ['front', 'cast', EMPTY_CAST_FRONT_MESSAGE],
    ];
    for (const [light, shadow, message] of empty) {
      const s2 = settings({background: 157, light});
      const e2 = edgeOf({shadow});
      const made = fillMarks('edge', [LEVEL], PAGE_SIZE, s2, e2);
      expect([light, shadow, made.found.ok && 'band' in made.found ? made.found.band.areaPx : null]).toEqual([light, shadow, 0]);
      expect(made.lines).toEqual([]);
      expect(made.background).toEqual([]);
      const store: WorkStore = new Map();
      workAll(store, inputsFor(s2, e2, [LEVEL]), 'main');
      const now = stateOf(store, s2, e2);
      expect(now.state === 'ready' && now.cost).toEqual({text: message, canFill: false});
    }
  });

  it('sends the background first and the marks over it, in the same fill and across both insert calls, and names it apart in the cost line', () => {
    // Fine dots in a wide Cast band: over 200 elements, so the fill takes two insert calls.
    const s = settings({pattern: 'dots', shade: WHITE_SHADE, background: 157, density: 90, size: 'fine'});
    const e = edgeOf({width: 'wide', shadow: 'cast'});
    const made = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s, e);
    const store: WorkStore = new Map();
    workAll(store, inputsFor(s, e, EDGE_DRAWING), 'main');
    const now = stateOf(store, s, e);
    if (now.state !== 'ready') {
      throw new Error('not ready: ' + now.state);
    }
    expect(now.marks).toEqual(made.lines);
    expect(now.groups).toEqual([
      {lines: made.background, penColor: 157, part: 'background'},
      {lines: made.lines, penColor: WHITE_SHADE, part: 'edge'},
    ]);
    const elements = drawnGroups(now.groups);
    expect(elements.map(el => el.element)).toEqual([...drawnElements(made.background), ...drawnElements(made.lines)]);
    expect(now.count).toBe(elements.length);
    expect(now.cost).toEqual({text: `${now.count} marks, ${made.background.length} of them the background, ${aboutTime(fillSeconds(now.count))}`, canFill: true});
    // The insert calls cut the list by position: the first holds background marks only, and the second starts with the
    // rest of them.
    const calls = insertCalls(elements.length);
    expect(calls.length).toBe(2);
    expect(made.background.length).toBeGreaterThan(INSERT_PROBE);
    expect(elements.slice(0, calls[0]).every(el => el.penColor === 157)).toBe(true);
    expect(elements.map(el => el.penColor).lastIndexOf(157)).toBeLessThan(elements.findIndex(el => el.penColor === WHITE_SHADE));
    // Strokes counts the same way.
    const st = settings({background: 201});
    const se = edgeOf({strokes: true});
    const strokesStore: WorkStore = new Map();
    workAll(strokesStore, inputsFor(st, se, EDGE_DRAWING), 'main');
    const strokesNow = stateOf(strokesStore, st, se);
    expect(strokesNow.state === 'ready' && strokesNow.cost.text).toMatch(/^\d+ marks, \d+ of them the background, about \d+ seconds$/);
  });

  it('with Background None draws what Edge tone drew before: the same marks, one group in the Shade\'s colour', () => {
    const cases: [Pattern, boolean, Shadow][] = [
      ['lines', false, 'form'],
      ['dots', false, 'cast'],
      ['along', false, 'form'],
      ['lines', true, 'form'],
      ['solid', false, 'cast'],
    ];
    for (const [pattern, strokes, shadow] of cases) {
      const s = settings({pattern, shade: 157, background: null});
      const e = edgeOf({strokes, shadow});
      const made = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, s, e);
      const band = bandOf(s, e);
      expect(made.background).toEqual([]);
      expect(made.lines).toEqual(edgeToneLines(band, {...s, strokes}));
      const store: WorkStore = new Map();
      workAll(store, inputsFor(s, e, EDGE_DRAWING), 'main');
      const now = stateOf(store, s, e);
      if (now.state !== 'ready') {
        throw new Error('not ready: ' + now.state);
      }
      expect([pattern, strokes, shadow, now.groups]).toEqual([pattern, strokes, shadow, [{lines: made.lines, penColor: 157, part: 'edge'}]]);
      expect(now.region.areaPx).toBe(band.areaPx);
      expect(now.cost).toEqual(costLine(now.count, strokes ? 'strokes' : pattern));
    }
  });

  it("works out the marks' band and the background's band in one search, the same bands as two searches give (TASK-0057)", () => {
    const blackUnder = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const e = edgeOf();
    const found = workOut('band', inputsFor(blackUnder, e, EDGE_DRAWING));
    if ('error' in found || !found.ground || !found.background) {
      throw new Error('no band');
    }
    const choices = {light: blackUnder.light, closeGaps: blackUnder.closeGaps, shade: blackUnder.shade, shadow: e.shadow, width: e.width};
    const profile = {boundary: blackUnder.boundary, core: blackUnder.core};
    const marksTwice = edgeBandFrom(edgeGroundOf(EDGE_DRAWING, PAGE_SIZE, choices) as EdgeGround, profile);
    const backgroundTwice = edgeBandFrom(edgeGroundOf(EDGE_DRAWING, PAGE_SIZE, choices, true) as EdgeGround, profile);
    const marksOnce = edgeBandFrom(found.ground, profile);
    const backgroundOnce = edgeBandFrom(found.background, profile);
    expect(Buffer.from(marksOnce.cells).equals(Buffer.from(marksTwice.cells))).toBe(true);
    expect(Buffer.from(backgroundOnce.cells).equals(Buffer.from(backgroundTwice.cells))).toBe(true);
    expect(backgroundOnce.areaPx).toBeGreaterThan(marksOnce.areaPx);
    expect(solidBand(backgroundOnce)).toEqual(solidBand(backgroundTwice));
  });

  it('keeps a White background off the ink and every other colour just under it, as the marks do, in a band of its own when the two differ', () => {
    const offInk = bandOf(DEFAULT_SETTINGS, edgeOf(), false);
    const underInk = bandOf(DEFAULT_SETTINGS, edgeOf(), true);
    expect(underInk.areaPx).toBeGreaterThan(offInk.areaPx);
    expect(backgroundUnderInk(edgeBackgroundSettings(settings({shade: WHITE_SHADE, background: 0}), true))).toBe(true);
    expect(backgroundUnderInk(edgeBackgroundSettings(settings({shade: 0, background: WHITE_SHADE}), false))).toBe(false);
    expect(backgroundUnderInk(edgeBackgroundSettings(settings({pattern: 'solid', shade: WHITE_SHADE, background: 0}), false))).toBeNull();
    // White marks over a Black background: the marks stop at the ink, the black reaches under it.
    const blackUnder = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const made = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, blackUnder, edgeOf());
    expect(made.found.ok && 'band' in made.found && made.found.band.areaPx).toBe(offInk.areaPx);
    expect(made.background).toEqual(solidBand(underInk));
    // Black marks over a White background: the marks reach under the ink, the white stops at it.
    const whiteUnder = settings({background: WHITE_SHADE});
    const made2 = fillMarks('edge', EDGE_DRAWING, PAGE_SIZE, whiteUnder, edgeOf());
    expect(made2.found.ok && 'band' in made2.found && made2.found.band.areaPx).toBe(underInk.areaPx);
    expect(made2.background).toEqual(solidBand(offInk));
    // The screen's work gives the same, and Replace looks in the wider band, the one under the ink, with the same tag.
    for (const [s, m] of [
      [blackUnder, made],
      [whiteUnder, made2],
    ] as const) {
      const store: WorkStore = new Map();
      workAll(store, inputsFor(s, edgeOf(), EDGE_DRAWING), 'main');
      const now = stateOf(store, s, edgeOf());
      if (now.state !== 'ready') {
        throw new Error('not ready: ' + now.state);
      }
      expect(now.groups).toEqual(fillGroups(m.lines, m.background, edgeBackgroundSettings(s, false), 'edge'));
      expect(now.region.areaPx).toBe(underInk.areaPx);
    }
    expect(TONE_TAG).toBe('tone-fill');
    // The Layer row shows the White text when the background is White.
    expect(layerDescription(0, backgroundOn('edge', whiteUnder))).toBe(LAYER_DESCRIPTION_WHITE);
    expect(layerDescription(0, backgroundOn('edge', settings({background: 0})))).toBe(ROW_DESCRIPTIONS.layer);
  });

  it('names the background in the Tone row after Shade, and warns when the marks have its colour, Strokes included', () => {
    expect(edgeToneSummary(settings({background: 201}), false).slice(-2)).toEqual([
      {name: 'Shade', value: 'Black'},
      {name: 'Background', value: 'Light grey'},
    ]);
    expect(edgeToneSummary(settings({pattern: 'solid', background: 201}), true).map(v => v.name)).toEqual(['Pattern', 'Density', 'Size', 'Shade', 'Background']);
    expect(edgeToneSummary(settings({pattern: 'solid', background: 201}), false).map(v => v.name)).toEqual(['Pattern', 'Shade']);
    expect(edgeToneSummary(settings({background: null}), false).map(v => v.name)).not.toContain('Background');
    expect(backgroundDescription(edgeBackgroundSettings(settings({pattern: 'solid', shade: 0, background: 0}), true))).toBe(BACKGROUND_SAME_TEXT);
    expect(backgroundDescription(edgeBackgroundSettings(settings({pattern: 'solid', shade: 0, background: 0}), false))).toBe(ROW_DESCRIPTIONS.background);
  });

  it('works the sample and the marks out again on a tap on Background, and draws the background under the sample\'s marks', () => {
    const changed = (over: Partial<ToneSettings>) => {
      const keys = workKeys('edge', settings(over), edgeOf(), 1);
      const before = workKeys('edge', DEFAULT_SETTINGS, edgeOf(), 1);
      return workOnPage('edge', 'main', true).filter(p => keys[p] !== before[p]);
    };
    expect(changed({background: 0})).toEqual(['marks', 'count', 'sample']);
    // White under black marks stops at the ink, so its own band is found.
    expect(changed({background: WHITE_SHADE})).toEqual(['band', 'bandShare', 'marks', 'count', 'sample']);
    expect(workKeys('edge', settings({pattern: 'solid', background: 0}), edgeOf(), 1)).toEqual(workKeys('edge', settings({pattern: 'solid'}), edgeOf(), 1));
    // The sample: the band's Solid marks in the background's colour, the dots over them, on white.
    const s = settings({pattern: 'dots', shade: WHITE_SHADE, background: 0});
    const store: WorkStore = new Map();
    workAll(store, inputsFor(s, edgeOf(), null), 'tone');
    const drawn = latestWork(store, 'sample', 'edge', 1);
    const band = edgeSample(BOX, {...s, shadow: 'form', width: 'medium'}).band as EdgeBand;
    expect(drawn?.marks).toEqual(straightPieces(edgeToneLines(band, {...s, strokes: false})));
    // White marks stop at the ink; the black background reaches under it, in a band of its own, as in a fill.
    const sceneBand = (underInk: boolean) => {
      const found = edgeBandOf(EDGE_SCENE.strokes, BOX, {...s, closeGaps: 'off', shadow: 'form', width: 'medium'}, underInk);
      return found.ok ? found.band : null;
    };
    expect(sceneBand(false)?.areaPx).toBe(band.areaPx);
    const underInk = sceneBand(true) as EdgeBand;
    expect(underInk.areaPx).toBeGreaterThan(band.areaPx);
    expect(drawn?.background).toEqual({marks: straightPieces(solidBand(underInk)), colour: '#000000'});
    // Black marks over a Light grey background: both reach under the ink, in the same band.
    const grey = settings({background: 201});
    const greyStore: WorkStore = new Map();
    workAll(greyStore, inputsFor(grey, edgeOf(), null), 'tone');
    const greyBand = edgeSample(BOX, {...grey, shadow: 'form', width: 'medium'}).band as EdgeBand;
    expect(latestWork(greyStore, 'sample', 'edge', 1)?.background).toEqual({marks: straightPieces(solidBand(greyBand)), colour: SHADE_CHOICES.find(c => c.value === 201)?.swatch});
    expect(drawn?.ground).toBe('#ffffff');
    const none: WorkStore = new Map();
    workAll(none, inputsFor(settings({pattern: 'dots'}), edgeOf(), null), 'tone');
    expect(latestWork(none, 'sample', 'edge', 1)).not.toHaveProperty('background');
  });
});

describe('A Covers row: the background under the whole shape or under the shaded part only (TASK-0037)', () => {
  const BOX = sampleBox(780, 180);
  const TONE_SCENE = toneSampleScene(BOX);
  const EDGE_SCENE = edgeSampleScene(BOX);
  const PAGE_SIZE = {width: 1404, height: 1872};
  const box = (left: number, top: number, width: number, height: number): OutlineStroke => ({
    points: [
      {x: left, y: top},
      {x: left + width, y: top},
      {x: left + width, y: top + height},
      {x: left, y: top + height},
      {x: left, y: top},
    ],
    widthPx: 3,
  });
  const ring = (cx: number, cy: number, r: number): OutlineStroke => ({
    points: Array.from({length: 121}, (_, k) => ({x: cx + r * Math.cos((k * Math.PI) / 60), y: cy + r * Math.sin((k * Math.PI) / 60)})),
    widthPx: 3,
  });
  /** A rectangle and a ball at true page size, about as big as the ones in docs/images/background-shade-only.png. */
  const RECTANGLE = [box(400, 500, 130, 110)];
  const BALL = [ring(600, 700, 65)];
  /** A background in light grey under the shade only; everything else at its start. */
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, background: 201, covers: 'shade', ...over});
  /** The four shadings of the Shading page that have a shade: Flat and Form, each with a side light and with Front. */
  const SHADINGS: Partial<ToneSettings>[] = [
    {shading: 'flat', light: 'upLeft'},
    {shading: 'flat', light: 'front'},
    {shading: 'form', light: 'upLeft'},
    {shading: 'form', light: 'front'},
  ];
  const regionOf = (strokes: OutlineStroke[], over: Partial<ToneSettings> = {}): Region => {
    const found = insideOf(strokes, PAGE_SIZE, {...settings(over), underInk: true});
    if (!found.ok) {
      throw new Error('no area');
    }
    return found.region;
  };
  /** The marks of a Solid tone over the whole area, as Solid on the Tone page draws it. */
  const solidIn = (region: Region) => toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'solid'}));
  /** Shaded as the background judges it: a share above 0 at the point, or 1 px left, right, above or below it. */
  const shadedNear = (share: (p: {x: number; y: number}) => number, x: number, y: number) =>
    [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].some(([dx, dy]) => share({x: x + dx, y: y + dy}) > 0);
  const lengthOf = (lines: ToneLine[]) => straightPieces(lines).reduce((sum, m) => sum + Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y), 0);
  /** How far a point lies outside the ink of the marks, each a line with round ends; 0 or less inside. */
  const outsideInk = (p: {x: number; y: number}, marks: ToneMark[]) => {
    let best = Infinity;
    for (const m of marks) {
      const dx = m.b.x - m.a.x;
      const dy = m.b.y - m.a.y;
      const l2 = dx * dx + dy * dy;
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - m.a.x) * dx + (p.y - m.a.y) * dy) / l2)) : 0;
      best = Math.min(best, Math.hypot(p.x - m.a.x - t * dx, p.y - m.a.y - t * dy) - m.widthPx / 2);
    }
    return best;
  };
  const inputsFor = (kind: ScreenKind, s: ToneSettings, strokes: OutlineStroke[] | null): WorkInputs => ({
    kind,
    settings: s,
    edge: DEFAULT_EDGE_SETTINGS,
    selection: strokes ? {strokes, page: PAGE_SIZE} : null,
    sampleBox: BOX,
    toneScene: TONE_SCENE,
    edgeScene: EDGE_SCENE,
  });
  const workAll = (store: WorkStore, inputs: WorkInputs, page: ScreenPage): void => {
    const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, 1);
    for (const piece of workOnPage(inputs.kind, page, inputs.selection !== null)) {
      bringUpToDate(store, piece, keys, inputs, () => undefined, () => 0);
    }
  };

  it('is the last row of Shape tone\'s Shading page, "Background covers", Whole shape or Shade only, starting on Whole shape', () => {
    // Under Core, since TASK-0038; the Tone page no longer has it.
    expect(shadingPageRows('fill')).toEqual([...FADE_ROWS, 'covers']);
    expect(shadingPageRows('fill').slice(-2)).toEqual(['core', 'covers']);
    expect(tonePageRows('fill')).toEqual(tonePageRows('edge'));
    // Edge tone has no such row anywhere: its background already covers only the band.
    expect(shadingPageRows('edge')).toEqual(FADE_ROWS);
    expect(COVERS_ROW_NAME).toBe('Background covers');
    expect(COVERS_CHOICES.map(c => [c.label, c.value])).toEqual([
      ['Whole shape', 'whole'],
      ['Shade only', 'shade'],
    ]);
    expect(DEFAULT_SETTINGS.covers).toBe('whole');
    // Remembered with the other settings under its key `covers`, so a choice saved by build 0.1.17 is read back; a preset
    // neither sets nor clears it, and a change of it keeps the preset.
    rememberSettings(settings({covers: 'shade'}));
    expect(recallSettings().covers).toBe('shade');
    rememberSettings(DEFAULT_SETTINGS);
    for (const style of STYLE_CHOICES) {
      expect(applyStyle(settings({covers: 'shade'}), style.value).covers).toBe('shade');
      expect(applyStyle(settings({covers: 'whole'}), style.value).covers).toBe('whole');
    }
    const etching = applyStyle(settings({}), 'etching');
    expect(changeRows(etching, {covers: 'whole'})).toMatchObject({preset: 'etching', covers: 'whole'});
  });

  it('keeps its texts within 85 characters, and greys out unless a background is drawn and Shading is Flat or Form', () => {
    expect(COVERS_DESCRIPTION).toBe('Whole shape: a base colour everywhere. Shade only: just under the shaded part.');
    expect(COVERS_NEEDS_BACKGROUND_TEXT).toBe('Needs a Background colour. Choose one on the Tone page.');
    for (const text of [COVERS_DESCRIPTION, COVERS_NEEDS_BACKGROUND_TEXT]) {
      expect([text, text.length <= ROW_DESCRIPTION_MAX]).toEqual([text, true]);
      expect(text).not.toMatch(/shape tool/i);
    }
    for (const shading of ['flat', 'form'] as Shading[]) {
      expect(coversApplies(settings({shading}))).toBe(true);
      expect(coversDescription(settings({shading}))).toBe(COVERS_DESCRIPTION);
      // No background drawn: None, or Solid, which draws none.
      expect(coversApplies(settings({shading, background: null}))).toBe(false);
      expect(coversApplies(settings({shading, pattern: 'solid'}))).toBe(false);
    }
    // Greyed with Shading None, like every other row of the Shading page, with its usual text.
    expect(coversApplies(settings({shading: 'none'}))).toBe(false);
    expect(coversDescription(settings({shading: 'none'}))).toBe(COVERS_DESCRIPTION);
    // With no background drawn the text says where to set one, whatever the Shading.
    for (const shading of ['none', 'flat', 'form'] as Shading[]) {
      expect(coversDescription(settings({shading, background: null}))).toBe(COVERS_NEEDS_BACKGROUND_TEXT);
      expect(coversDescription(settings({shading, pattern: 'solid'}))).toBe(COVERS_NEEDS_BACKGROUND_TEXT);
    }
    // Shade only is drawn only where the row applies.
    expect(shadeOnly(settings({shading: 'flat'}))).toBe(true);
    expect(shadeOnly(settings({shading: 'flat', covers: 'whole'}))).toBe(false);
    expect(shadeOnly(settings({shading: 'none'}))).toBe(false);
    expect(shadeOnly(settings({shading: 'form', pattern: 'solid'}))).toBe(false);
  });

  it('draws the background only where the shade is, each line ending at the shade\'s edge and not in steps of a cell', () => {
    for (const strokes of [RECTANGLE, BALL]) {
      const region = regionOf(strokes);
      for (const shading of SHADINGS) {
        const s = settings(shading);
        const share = fadeShare(region, fadeOf(s));
        if (!share) {
          throw new Error('no fade');
        }
        const lines = straightPieces(backgroundLines(region, s));
        expect(lines.length).toBeGreaterThan(0);
        // Less than the whole shape: the lit part keeps the paper.
        expect(lengthOf(lines)).toBeLessThan(0.8 * lengthOf(solidIn(region)));
        for (const line of lines) {
          // Level lines of the Solid tone, 4 px wide; the pen's round end reaches half the width past each end.
          expect([line.a.y, line.b.y, line.widthPx]).toEqual([line.a.y, line.a.y, 4]);
          const y = line.a.y;
          const from = line.a.x - 2;
          const to = line.b.x + 2;
          expect(inRegion(region, {x: (from + to) / 2, y})).toBe(true);
          // Each end lies in the shade, or within 1 px of it. Where the area goes on past it, the shade ends there: checked
          // on Flat, whose share changes smoothly. Form's share with a side light jumps at the edges of the 2 px cells.
          for (const [edge, out] of [
            [from, -1],
            [to, 1],
          ]) {
            expect([shading, y, edge, shadedNear(share, edge - out * 0.01, y)]).toEqual([shading, y, edge, true]);
            if (shading.shading === 'flat' && inRegion(region, {x: edge + out, y})) {
              expect([shading, y, edge, shadedNear(share, edge + out * 0.02, y)]).toEqual([shading, y, edge, false]);
            }
          }
        }
      }
    }
    // The ends at the shade's edge are found to well under a pixel: on the ball with Flat and the light at Front, the
    // shade is a round patch in the middle, and the ends of its lines do not fall on the 2 px grid of the cells.
    const ball = regionOf(BALL);
    const ends = straightPieces(backgroundLines(ball, settings({shading: 'flat', light: 'front'}))).map(m => ((m.a.x - 2) % 2).toFixed(2));
    expect(new Set(ends).size).toBeGreaterThan(10);
  });

  it('puts no mark of the pattern outside the background, whatever the pattern, Boundary and Core', () => {
    for (const [strokes, slack] of [
      [BALL, 1.2],
      [RECTANGLE, 2.5],
    ] as const) {
      const region = regionOf(strokes);
      for (const shading of SHADINGS) {
        for (const pattern of ['lines', 'dots', 'crossed', 'layered', 'along'] as Pattern[]) {
          for (const boundary of ['soft', 'hard'] as const) {
            for (const core of [false, true]) {
              const s = settings({...shading, pattern, boundary, core, density: 50});
              const background = straightPieces(backgroundLines(region, s));
              const marks = straightPieces(toneFillLines(region, s));
              let worst = -Infinity;
              for (const m of marks) {
                // A dot's middle lies on the background; a line's ends lie on it, or in a corner of the shade too
                // narrow for a 4 px line, within `slack` of it.
                const points = pattern === 'dots' ? [{x: (m.a.x + m.b.x) / 2, y: m.a.y}] : [m.a, m.b];
                for (const p of points) {
                  worst = Math.max(worst, outsideInk(p, background));
                }
              }
              expect([shading, pattern, boundary, core, worst <= (pattern === 'dots' ? 0 : slack)]).toEqual([shading, pattern, boundary, core, true]);
            }
          }
        }
      }
    }
  });

  it('keeps its edge where it is when a row only thins the marks out, and moves it with the shade', () => {
    const region = regionOf(BALL);
    for (const shading of SHADINGS) {
      const base = backgroundLines(region, settings(shading));
      const thinning: Partial<ToneSettings>[] = [
        {density: 10},
        {density: 100},
        {size: 'coarse'},
        {hand: 'loose'},
        {angle: 135},
        {towardLight: 'breaksUp'},
        {pattern: 'dots'},
        {pattern: 'layered'},
        {boundary: 'hard'},
        {boundary: 'hard', core: true},
      ];
      for (const over of thinning) {
        expect([shading, over, backgroundLines(region, settings({...shading, ...over}))]).toEqual([shading, over, base]);
      }
      // Reach and the light move the edge with the shade.
      expect(backgroundLines(region, settings({...shading, reach: 'most'}))).not.toEqual(base);
      expect(lengthOf(backgroundLines(region, settings({...shading, reach: 'most'})))).toBeGreaterThan(lengthOf(base));
      expect(backgroundLines(region, settings({...shading, light: shading.light === 'front' ? 'front' : 'right'}))).toEqual(
        shading.light === 'front' ? base : backgroundLines(region, settings({...shading, light: 'right'})),
      );
      // Soft with Core carries the shade past the Reach (CORE_SOFT_END in src/tone.ts), and the background with it.
      expect(lengthOf(backgroundLines(region, settings({...shading, core: true})))).toBeGreaterThan(lengthOf(base));
    }
    // With the light at Front, "Fades toward" decides where the shade lies.
    const middle = backgroundLines(region, settings({shading: 'flat', light: 'front', fadeToward: 'middle'}));
    expect(middle).not.toEqual(backgroundLines(region, settings({shading: 'flat', light: 'front', fadeToward: 'edges'})));
  });

  it('covers the whole shape with Shading None, "Fade to" above 0 or Whole shape, and draws nothing with Solid or None', () => {
    for (const strokes of [RECTANGLE, BALL]) {
      const region = regionOf(strokes);
      const whole = solidIn(region);
      expect(backgroundLines(region, settings({shading: 'none'}))).toEqual(whole);
      for (const shading of SHADINGS) {
        expect(backgroundLines(region, settings({...shading, covers: 'whole'}))).toEqual(whole);
        // With "Fade to" above 0 the shade never reaches nothing.
        expect(backgroundLines(region, settings({...shading, fadeTo: 20}))).toEqual(whole);
        expect(backgroundLines(region, settings({...shading, pattern: 'solid'}))).toEqual([]);
        expect(backgroundLines(region, settings({...shading, background: null}))).toEqual([]);
      }
      expect(shadeBackgroundLines(region, NO_FADE)).toEqual(whole);
    }
  });

  it('follows the shade of each area with Inner shapes Each', () => {
    // Two rectangles side by side in one lasso, the light from the left: each is shaded on its own right side.
    const pair = [box(400, 500, 130, 110), box(600, 500, 130, 110)];
    const s = settings({shading: 'flat', light: 'left', inner: 'each'});
    const made = fillMarks('fill', pair, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
    if (!made.found.ok || made.kind !== 'fill') {
      throw new Error('no area');
    }
    const parts = made.found.region.parts ?? [];
    expect(parts.length).toBe(2);
    const background = straightPieces(made.background);
    for (const part of parts) {
      const share = fadeShare(part, fadeOf(s));
      if (!share) {
        throw new Error('no fade');
      }
      const mine = background.filter(m => inRegion(part, {x: (m.a.x + m.b.x) / 2, y: m.a.y}));
      expect(mine.length).toBeGreaterThan(0);
      // Each line lies in the right part of its own area, the part away from the light.
      const middle = (part.bounds.left + part.bounds.right) / 2;
      for (const m of mine) {
        expect(m.a.x - 2).toBeGreaterThan(middle - 2);
        expect(shadedNear(share, m.a.x - 2 + 0.01, m.a.y)).toBe(true);
      }
    }
    // As one area, the left rectangle lies wholly in the light and gets no background.
    const asOne = fillMarks('fill', pair, PAGE_SIZE, {...s, inner: 'fill'}, DEFAULT_EDGE_SETTINGS);
    expect(straightPieces(asOne.background).filter(m => m.b.x < 540).length).toBe(0);
  });

  it('counts the background apart in the cost line, sends it first, and names "Shade only" on the Shading row, not the Tone row', () => {
    const s = settings({shading: 'flat', light: 'upLeft', pattern: 'dots', shade: 0});
    const made = fillMarks('fill', RECTANGLE, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
    if (!made.found.ok || made.kind !== 'fill') {
      throw new Error('no area');
    }
    const whole = fillMarks('fill', RECTANGLE, PAGE_SIZE, {...s, covers: 'whole'}, DEFAULT_EDGE_SETTINGS);
    expect(made.lines).toEqual(whole.lines);
    expect(made.background.length).toBeGreaterThan(0);
    expect(lengthOf(made.background)).toBeLessThan(lengthOf(whole.background));
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', s, RECTANGLE), 'main');
    const now = fillStateOf('fill', currentWork(store, workKeys('fill', s, DEFAULT_EDGE_SETTINGS, 1)), s, DEFAULT_EDGE_SETTINGS);
    if (now.state !== 'ready') {
      throw new Error('not ready: ' + now.state);
    }
    expect(now.groups).toEqual([
      {lines: made.background, penColor: 201, part: 'background'},
      {lines: made.lines, penColor: 0, part: 'shape'},
    ]);
    expect(now.count).toBe(made.background.length + drawnElements(made.lines).length);
    expect(now.cost.text).toBe(`${now.count} marks, ${made.background.length} of them the background, ${aboutTime(fillSeconds(now.count))}`);
    // A tap on "Background covers" works the sample and the marks out again, only where it changes what is drawn.
    const changed = (over: Partial<ToneSettings>, from: Partial<ToneSettings>) => {
      const keys = workKeys('fill', settings({...from, ...over}), DEFAULT_EDGE_SETTINGS, 1);
      const before = workKeys('fill', settings({...from, covers: 'whole'}), DEFAULT_EDGE_SETTINGS, 1);
      return workOnPage('fill', 'main', true).filter(p => keys[p] !== before[p]);
    };
    expect(changed({covers: 'shade'}, {shading: 'flat'})).toEqual(['marks', 'count', 'sample']);
    expect(changed({covers: 'shade'}, {shading: 'none'})).toEqual([]);
    expect(changed({covers: 'shade'}, {shading: 'form', background: null})).toEqual([]);
    // The Shading page's sample draws the same background as the fill, under the shade only; the Tone page's the same.
    const sampleStore: WorkStore = new Map();
    workAll(sampleStore, inputsFor('fill', s, null), 'fade');
    const drawn = latestWork(sampleStore, 'sample', 'fill', 1);
    expect(drawn?.background?.marks).toEqual(straightPieces(backgroundLines(TONE_SCENE.region, s)));
    expect(lengthOf(drawn?.background?.marks ?? [])).toBeLessThan(lengthOf(solidIn(TONE_SCENE.region)));
    const toneStore: WorkStore = new Map();
    workAll(toneStore, inputsFor('fill', s, null), 'tone');
    expect(latestWork(toneStore, 'sample', 'fill', 1)?.background).toEqual(drawn?.background);
    // The main screen's Tone row names the background's colour alone, also with Shade only (TASK-0038).
    const row = (over: Partial<ToneSettings>) => {
      const t = settings({shading: 'flat', ...over});
      return toneSummary({...t, fade: fadeOf(t).shape}).slice(-1)[0];
    };
    expect(row({})).toEqual({name: 'Background', value: 'Light grey'});
    expect(row({covers: 'whole'})).toEqual({name: 'Background', value: 'Light grey'});
    expect(row({shading: 'none'})).toEqual({name: 'Background', value: 'Light grey'});
    expect(row({pattern: 'solid'})).toEqual({name: 'Shade', value: 'Black'});
    // The main screen's Shading row names it after the other values, only when Shade only will be drawn.
    expect(fadeSummary(settings({shading: 'flat', light: 'upLeft'}))).toEqual([
      {name: 'Shading', value: 'Flat'},
      {name: 'Light', value: '↖ Top left'},
      {name: 'Fade to', value: '0 %'},
      {name: 'Reach', value: 'Half'},
      {name: 'Background covers', value: 'Shade only'},
    ]);
    expect(fadeSummary(settings({shading: 'form', light: 'front', core: true})).slice(-2)).toEqual([
      {name: 'Core', value: 'On'},
      {name: 'Background covers', value: 'Shade only'},
    ]);
    for (const over of [{covers: 'whole'}, {shading: 'none'}, {background: null}, {pattern: 'solid'}] as Partial<ToneSettings>[]) {
      expect(fadeSummary(settings({shading: 'flat', ...over})).map(v => v.name)).not.toContain('Background covers');
    }
    expect(edgeToneSummary(settings({shading: 'flat'}), false).slice(-1)[0]).toEqual({name: 'Background', value: 'Light grey'});
    // White under the shade gives the Layer row its White text, as a White background does.
    expect(layerDescription(0, backgroundOn('fill', settings({shading: 'flat', background: WHITE_SHADE})))).toBe(LAYER_DESCRIPTION_WHITE);
  });

  it('draws White marks on a dark grey background under the shade only, the dark grey under the outline\'s ink', () => {
    const s = settings({shading: 'form', light: 'upLeft', pattern: 'dots', shade: WHITE_SHADE, background: 157});
    const made = fillMarks('fill', BALL, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
    const ground = insideOf(BALL, PAGE_SIZE, {...s, underInk: true});
    if (!made.found.ok || !ground.ok) {
      throw new Error('no area');
    }
    expect(made.background).toEqual(backgroundLines(ground.region, s));
    expect(lengthOf(made.background)).toBeLessThan(lengthOf(solidIn(ground.region)));
    const store: WorkStore = new Map();
    workAll(store, inputsFor('fill', s, BALL), 'main');
    const now = fillStateOf('fill', currentWork(store, workKeys('fill', s, DEFAULT_EDGE_SETTINGS, 1)), s, DEFAULT_EDGE_SETTINGS);
    // Replace looks in the wider area, the one under the ink, as before.
    expect(now.state === 'ready' && now.region).toEqual(ground.region);
  });

  it('leaves Edge tone, and every fill with Whole shape, as they were', () => {
    const edgeOf = (covers: 'whole' | 'shade') => fillMarks('edge', BALL, PAGE_SIZE, settings({covers, shading: 'flat'}), DEFAULT_EDGE_SETTINGS);
    expect([edgeOf('shade').lines, edgeOf('shade').background]).toEqual([edgeOf('whole').lines, edgeOf('whole').background]);
    expect(workKeys('edge', settings({covers: 'shade', shading: 'flat'}), DEFAULT_EDGE_SETTINGS, 1)).toEqual(workKeys('edge', settings({covers: 'whole', shading: 'flat'}), DEFAULT_EDGE_SETTINGS, 1));
    for (const shading of SHADINGS) {
      const s = settings({...shading, covers: 'whole'});
      const made = fillMarks('fill', RECTANGLE, PAGE_SIZE, s, DEFAULT_EDGE_SETTINGS);
      if (!made.found.ok || made.kind !== 'fill') {
        throw new Error('no area');
      }
      expect(made.background).toEqual(solidIn(made.found.region));
      expect(made.lines).toEqual(toneFillLines(made.found.region, s));
    }
  });
});

describe('the lasso for Replace', () => {
  // A 10 by 10 grid of cells of 10 px from (100, 100), every cell in the area. A mark may reach 2 cells (20 px) past it.
  const cells = new Uint8Array(100).fill(1);
  const region: Region = {cols: 10, rows: 10, cell: 10, origin: {x: 100, y: 100}, cells, bounds: {left: 100, top: 100, right: 200, bottom: 200}, areaPx: 10000, areas: 1};
  const TONE = 3;
  const mark = (numInPage: number, points: {x: number; y: number}[], extra: Partial<PageElement> = {}): PageElement => ({
    numInPage,
    layerNum: TONE,
    type: 700,
    userData: 'tf1|k3x9a2|shape',
    geometry: {type: 'straightLine', points},
    ...extra,
  });
  const a = mark(1, [{x: 110, y: 110}, {x: 150, y: 150}]);
  const b = mark(2, [{x: 120, y: 110}, {x: 160, y: 150}]);
  const noNumber = (el: PageElement): PageElement => {
    const rest = {...el};
    delete rest.numInPage;
    return rest;
  };

  it('gives the box round the area, with the slack a mark may reach, as whole pixels', () => {
    expect(lassoRectForArea(region)).toEqual({left: 80, top: 80, right: 220, bottom: 220});
  });

  it('keeps the box inside the page', () => {
    expect(lassoRectForArea(region, {width: 210, height: 1000})).toEqual({left: 80, top: 80, right: 210, bottom: 220});
    const nearEdge: Region = {...region, origin: {x: 5, y: 5}};
    expect(lassoRectForArea(nearEdge)).toEqual({left: 0, top: 0, right: 125, bottom: 125});
  });

  it('boxes only the cells that are in the area, and gives nothing for an empty area', () => {
    const one = new Uint8Array(100);
    one[5 * 10 + 5] = 1;
    expect(lassoRectForArea({...region, cells: one})).toEqual({left: 130, top: 130, right: 180, bottom: 180});
    expect(lassoRectForArea({...region, cells: new Uint8Array(100)})).toBeNull();
  });

  it('says ok when the lasso holds exactly the old tone', () => {
    const v = lassoVerdict([a, b], [a, b], TONE, region);
    expect(v).toMatchObject({ok: true, by: 'numInPage', held: 2, tagged: 2, expected: 2});
  });

  it('says not ok when one stroke of the user\'s is in the lasso too', () => {
    const user = {numInPage: 9, layerNum: TONE, type: 0, userData: '', geometry: null} as PageElement;
    const v = lassoVerdict([a, b, user], [a, b, user], TONE, region);
    expect(v).toMatchObject({ok: false, kind: 'other', held: 3, tagged: 2, expected: 2});
    // The same when the held items carry no page number: the count and the kind still differ.
    expect(lassoVerdict([a, b, user].map(noNumber), [a, b, user], TONE, region).ok).toBe(false);
  });

  // A mark of a neighbouring fill that reaches into the box: Tone Fill's tag, a pen, a colour and a width, so it can be drawn again.
  const penned = (el: PageElement): PageElement => ({...el, geometry: {...el.geometry, penColor: 0, penType: 10, penWidth: 300} as PageElement['geometry']});
  const neighbour = penned(mark(5, [{x: 150, y: 150}, {x: 600, y: 600}], {userData: 'tf1|zzzzzz|shape'}));

  it('says with-neighbours when the lasso holds the old tone and marks of nearby Tone Fill tone, and names them', () => {
    const listed = [a, b, neighbour];
    const v = lassoVerdict([a, neighbour, b], listed, TONE, region);
    expect(v).toMatchObject({ok: true, kind: 'with-neighbours', by: 'numInPage', held: 3, tagged: 3, expected: 2, extras: [1]});
    expect(lassoVerdict([a, b], listed, TONE, region)).toMatchObject({ok: true, kind: 'exact', extras: []});
    // The copy a neighbour gives: points, pen, colour, width and tag.
    expect(markCopyOf(neighbour)).toEqual({type: 'straightLine', points: [{x: 150, y: 150}, {x: 600, y: 600}], penColor: 0, penType: 10, penWidth: 300, userData: 'tf1|zzzzzz|shape'});
  });

  it('says other when a nearby mark cannot be copied, is on another layer, or is not a line', () => {
    const listed = [a, b];
    // No pen, colour or width on the held element: nothing to copy from.
    expect(lassoVerdict([a, b, mark(5, [{x: 150, y: 150}, {x: 600, y: 600}])], listed, TONE, region)).toMatchObject({ok: false, kind: 'other', held: 3, expected: 2});
    expect(lassoVerdict([a, b, penned(mark(5, [{x: 150, y: 150}, {x: 600, y: 600}], {layerNum: 0}))], listed, TONE, region).kind).toBe('other');
    expect(lassoVerdict([a, b, penned(mark(5, [{x: 150, y: 150}, {x: 600, y: 600}], {type: 0}))], listed, TONE, region).kind).toBe('other');
    expect(markCopyOf({...neighbour, userData: undefined})).toBeNull();
  });

  it('says other when an old mark is missing from the lasso, even with a neighbour in its place', () => {
    const listed = [a, b, neighbour];
    expect(lassoVerdict([a, neighbour], listed, TONE, region)).toMatchObject({ok: false, kind: 'other', by: 'numInPage', reason: 'an old mark is missing from the lasso'});
  });

  it('says other, not with-neighbours, when the held items give no page numbers and the count is off', () => {
    const listed = [a, b, neighbour];
    expect(lassoVerdict([a, b, neighbour].map(noNumber), listed, TONE, region)).toMatchObject({ok: false, kind: 'other', by: 'shape', held: 3, expected: 2, extras: []});
  });

  it('says not ok for another plugin\'s line, which Replace spares, and spares nothing it should take', () => {
    const other = mark(6, [{x: 115, y: 115}, {x: 140, y: 140}], {userData: 'fg1|k3x9a2|ball'});
    const listed = [a, b, other];
    expect(toneElementsToRemove(listed, TONE, region)).toEqual([1, 2]);
    expect(lassoVerdict([a, b, other], listed, TONE, region).ok).toBe(false);
    expect(lassoVerdict([a, other].map(noNumber), listed, TONE, region).ok).toBe(false);
    expect(lassoVerdict([a, b], listed, TONE, region).ok).toBe(true);
  });

  it('takes old tone from 1.0.0, tagged tone-fill', () => {
    const old = mark(7, [{x: 110, y: 120}, {x: 150, y: 160}], {userData: 'tone-fill'});
    const v = lassoVerdict([old, a], [old, a], TONE, region);
    expect(v).toMatchObject({ok: true, tagged: 2, expected: 2});
    expect(lassoVerdict([old, a].map(noNumber), [old, a], TONE, region).ok).toBe(true);
  });

  it('with the rule all, takes untagged lines of a layer of its own, and still never the user\'s handwriting', () => {
    const plain = mark(8, [{x: 110, y: 130}, {x: 150, y: 170}], {userData: ''});
    const poly = mark(9, [{x: 110, y: 140}, {x: 130, y: 160}, {x: 150, y: 140}], {userData: undefined, geometry: {type: 'GEO_polygon', points: [{x: 110, y: 140}, {x: 130, y: 160}, {x: 150, y: 140}]}});
    expect(lassoVerdict([plain, poly], [plain, poly], TONE, region, 'tagged')).toMatchObject({ok: false, expected: 0});
    expect(lassoVerdict([plain, poly], [plain, poly], TONE, region, 'all')).toMatchObject({ok: true, expected: 2, tagged: 0});
    expect(lassoVerdict([plain, poly].map(noNumber), [plain, poly], TONE, region, 'all').ok).toBe(true);
    const hand = {numInPage: 10, layerNum: TONE, type: 0, userData: '', geometry: null} as PageElement;
    expect(lassoVerdict([plain, poly, hand], [plain, poly, hand], TONE, region, 'all').ok).toBe(false);
  });

  /** A pen stroke as Replace sees it on the listed page: the tag, a pen, a colour, a width and the points read for it. */
  const pen = (numInPage: number, points: {x: number; y: number}[] | undefined, extra: Partial<PageElement> = {}): PageElement => ({
    numInPage,
    layerNum: TONE,
    type: 0,
    userData: 'tf1|k3x9a2|shape',
    thickness: 300,
    stroke: {penType: 10, penColor: 157},
    strokePoints: points,
    ...extra,
  });
  /** The same stroke as the lasso holds it: without the points. */
  const heldPen = (el: PageElement): PageElement => {
    const rest = {...el};
    delete rest.strokePoints;
    return rest;
  };
  const inside = [{x: 110, y: 120}, {x: 150, y: 160}];

  it.each(['tagged', 'all'] as const)('finds a tagged pen stroke in the area, and no other pen stroke, with the rule %s', rule => {
    const good = pen(11, inside);
    const others = [
      pen(12, [{x: 110, y: 120}, {x: 600, y: 600}]),
      pen(13, inside, {layerNum: 0}),
      pen(14, undefined),
      pen(15, []),
      pen(16, inside, {userData: ''}),
      pen(17, inside, {userData: undefined}),
      pen(18, inside, {userData: 'fg1|k3x9a2|ball'}),
      pen(19, inside, {userData: 'tone-fill'}),
      pen(20, inside, {numInPage: undefined}),
      // Handwriting with a geometry is still no tone.
      pen(21, inside, {userData: '', geometry: {type: 'straightLine', points: inside}}),
    ];
    expect(toneElementsToRemove([good, ...others], TONE, region, rule)).toEqual([11]);
  });

  it('takes pen strokes and shapes together with the lasso', () => {
    const c = pen(11, inside);
    const listed = [a, c];
    expect(lassoVerdict([a, heldPen(c)], listed, TONE, region)).toMatchObject({ok: true, kind: 'exact', by: 'numInPage', tagged: 2, expected: 2});
    expect(lassoVerdict([a, noNumber(heldPen(c))], listed, TONE, region)).toMatchObject({ok: true, kind: 'exact', by: 'shape'});
  });

  it('takes a neighbour\'s pen stroke, with the points the page listing read', () => {
    const near = pen(12, [{x: 150, y: 150}, {x: 600, y: 600}], {userData: 'tf1|zzzzzz|shape'});
    const c = pen(11, inside);
    const listed = [a, c, near];
    expect(lassoVerdict([a, heldPen(c), heldPen(near)], listed, TONE, region)).toMatchObject({ok: true, kind: 'with-neighbours', expected: 2, extras: [2]});
    const copy = {type: 'stroke', points: [{x: 150, y: 150}, {x: 600, y: 600}], penColor: 157, penType: 10, penWidth: 300, userData: 'tf1|zzzzzz|shape'};
    expect(markCopyOf(withListedPoints(heldPen(near), listed))).toEqual(copy);
    for (const missing of [{strokePoints: undefined}, {stroke: null}, {thickness: undefined}, {userData: ''}]) {
      expect(markCopyOf({...near, ...missing})).toBeNull();
    }
    // Nothing read for it, such as a piece the eraser left: it cannot be drawn again.
    const bare = heldPen(near);
    expect(lassoVerdict([a, heldPen(c), bare], [a, c, bare], TONE, region)).toMatchObject({ok: false, kind: 'other', reason: 'it holds a mark that cannot be drawn again'});
  });

  it.each(['tagged', 'all'] as const)('says other for an untagged pen stroke, also under a number Replace expects, with the rule %s', rule => {
    const c = pen(11, inside);
    const hand = heldPen(pen(30, inside, {userData: ''}));
    expect(lassoVerdict([a, heldPen(c), hand], [a, c, hand], TONE, region, rule)).toMatchObject({ok: false, kind: 'other'});
    expect(lassoVerdict([a, {...hand, numInPage: 11}], [a, c], TONE, region, rule)).toMatchObject({ok: false, kind: 'other'});
    expect(lassoVerdict([a, noNumber(hand)], [a, c], TONE, region, rule)).toMatchObject({ok: false, kind: 'other'});
  });

  describe('judging what the lasso holds without a listing of the page (heldVerdict)', () => {
    const c = pen(11, inside);

    it.each(['tagged', 'all'] as const)('names the old tone and the neighbours, with the rule %s', rule => {
      expect(heldVerdict([a, c], TONE, region, rule)).toMatchObject({kind: 'exact', expected: 2, extras: []});
      expect(heldVerdict([a, neighbour, c], TONE, region, rule)).toMatchObject({kind: 'with-neighbours', expected: 2, extras: [1]});
      expect(heldVerdict([], TONE, region, rule)).toMatchObject({kind: 'none', held: 0});
      // Nothing of the old tone: whatever else is held, nothing is to be deleted.
      const hand = pen(30, inside, {userData: ''});
      expect(heldVerdict([neighbour, {...hand, strokePoints: undefined}], TONE, region, rule)).toMatchObject({kind: 'none'});
    });

    it.each(['tagged', 'all'] as const)('names only the old tone held among things that are not Tone Fill\'s, with the rule %s', rule => {
      for (const theirs of [
        pen(30, inside, {userData: ''}),
        pen(30, inside, {userData: 'tone-fill'}),
        mark(30, [{x: 115, y: 115}, {x: 140, y: 140}], {userData: 'fg1|k3x9a2|ball'}),
        penned(mark(30, [{x: 115, y: 115}, {x: 140, y: 140}], {layerNum: 0})),
      ]) {
        const v = heldVerdict([a, theirs, c], TONE, region, rule);
        expect(v).toMatchObject({kind: 'among-others', expected: 2});
        expect(v.kind === 'among-others' && v.old.map(print => print.num)).toEqual([a.numInPage, c.numInPage]);
      }
      // A line of the user's with a pen, a colour and a width, so it could be copied: under 'tagged' it is theirs.
      const line = penned(mark(30, [{x: 115, y: 115}, {x: 140, y: 140}], {userData: ''}));
      expect(heldVerdict([a, line], TONE, region, rule)).toMatchObject(rule === 'tagged' ? {kind: 'among-others', expected: 1} : {kind: 'exact', expected: 2});
    });

    it('is unsure when a mark that may be old tone does not hand over its points, or a page number is missing or twice', () => {
      expect(heldVerdict([pen(11, undefined)], TONE, region, 'tagged')).toMatchObject({kind: 'unsure'});
      expect(heldVerdict([mark(1, [])], TONE, region, 'tagged')).toMatchObject({kind: 'unsure'});
      expect(heldVerdict([{...a, geometry: null}], TONE, region, 'tagged')).toMatchObject({kind: 'unsure'});
      // An untagged shape counts only under the rule all.
      const plain = {...a, userData: '', geometry: null};
      expect(heldVerdict([plain], TONE, region, 'all')).toMatchObject({kind: 'unsure'});
      expect(heldVerdict([plain], TONE, region, 'tagged')).toMatchObject({kind: 'none'});
      expect(heldVerdict([noNumber(a)], TONE, region, 'tagged')).toMatchObject({kind: 'unsure', reason: 'a held item has no page number'});
      expect(heldVerdict([a, {...b, numInPage: 1}], TONE, region, 'tagged')).toMatchObject({kind: 'unsure', reason: 'it holds the same mark twice'});
    });
  });

  it('keeps of a mark what it is recognised by, and tells two marks apart', () => {
    const print = markPrintOf(a)!;
    expect(print).toEqual({num: 1, layer: TONE, kind: 'straightLine', userData: 'tf1|k3x9a2|shape', first: {x: 110, y: 110}, last: {x: 150, y: 150}});
    expect(markPrintOf(pen(11, inside))).toMatchObject({num: 11, kind: 'stroke', first: inside[0], last: inside[inside.length - 1]});
    expect(markPrintOf(pen(11, undefined))).toBeNull();
    expect(markPrintOf(noNumber(a))).toBeNull();
    expect(sameMark(print, {...print, first: {x: 111, y: 109}})).toBe(true);
    expect(sameMark(print, {...print, last: {x: 151.5, y: 150}})).toBe(false);
  });

  it('sorts numbers into runs without a gap', () => {
    expect(numberRuns([9, 3, 4, 5, 8, 11])).toEqual([{from: 3, to: 5}, {from: 8, to: 9}, {from: 11, to: 11}]);
    expect(numberRuns([])).toEqual([]);
  });

  it('says not ok when nothing is expected or an item sits on another layer', () => {
    expect(lassoVerdict([], [], TONE, region)).toMatchObject({ok: false, expected: 0, held: 0});
    const elsewhere = mark(1, a.geometry!.points as {x: number; y: number}[], {layerNum: 0});
    expect(lassoVerdict([a, noNumber(elsewhere)], [a, b], TONE, region).ok).toBe(false);
  });
});

describe('the sample from the user\'s own drawing (FEAT-0012)', () => {
  const BOX_S = sampleBox(300, STRIP_HEIGHT_PX);
  const roundArea = (cx: number, cy: number, r: number): Region => {
    const points = Array.from({length: 73}, (_, k) => ({x: cx + r * Math.cos((k / 72) * 2 * Math.PI), y: cy + r * Math.sin((k / 72) * 2 * Math.PI)}));
    const found = findInside([{points, widthPx: 3}], {width: 1404, height: 1872}, {closeGaps: 'off', inner: 'fill'});
    if (!found.ok) {
      throw new Error('no area');
    }
    return found.region;
  };
  const centreOf = (at: {x: number; y: number}) => ({x: at.x + BOX_S.width / 2, y: at.y + BOX_S.height / 2});

  it('starts a round area larger than the box in the middle of the area', () => {
    const region = roundArea(700, 900, 300);
    const at = sampleStart('fill', region, [], BOX_S)!;
    const middle = centreOf(at);
    expect(Math.abs(middle.x - 700)).toBeLessThanOrEqual(TONE_CELL);
    expect(Math.abs(middle.y - 900)).toBeLessThanOrEqual(TONE_CELL);
    const limits = sampleLimits('fill', region, [])!;
    expect(at.x).toBeGreaterThanOrEqual(limits.left);
    expect(at.x + BOX_S.width).toBeLessThanOrEqual(limits.right);
  });

  it('shows an area smaller than the box whole, centred in it, and does not move it', () => {
    const region = roundArea(700, 900, 40);
    const limits = sampleLimits('fill', region, [])!;
    const at = sampleStart('fill', region, [], BOX_S)!;
    expect(at.x).toBeLessThan(limits.left);
    expect(at.x + BOX_S.width).toBeGreaterThan(limits.right);
    expect(at.x - limits.left).toBeCloseTo(limits.right - (at.x + BOX_S.width), 5);
    expect(at.y - limits.top).toBeCloseTo(limits.bottom - (at.y + BOX_S.height), 5);
    expect(moveSample(at, 50, -50, limits, BOX_S)).toEqual(at);
  });

  it('starts an area in two pieces on the piece nearest the middle when the middle is a gap', () => {
    const pieces: OutlineStroke[] = [
      {points: [{x: 100, y: 300}, {x: 200, y: 300}, {x: 200, y: 400}, {x: 100, y: 400}, {x: 100, y: 300}], widthPx: 3},
      {points: [{x: 1000, y: 300}, {x: 1100, y: 300}, {x: 1100, y: 400}, {x: 1000, y: 400}, {x: 1000, y: 300}], widthPx: 3},
    ];
    const found = findInside(pieces, {width: 1404, height: 1872}, {closeGaps: 'off', inner: 'each'});
    if (!found.ok) {
      throw new Error('no area');
    }
    const region = found.region;
    const at = sampleStart('fill', region, [], BOX_S)!;
    const middle = centreOf(at);
    // The middle of the bounds (about x = 600) is empty; the window sits on one of the two pieces.
    expect(inRegion(region, {x: middle.x, y: middle.y}) || Math.abs(middle.x - 150) < 160 || Math.abs(middle.x - 1050) < 160).toBe(true);
    expect(Math.abs(middle.x - 600)).toBeGreaterThan(300);
  });

  it('starts Edge tone halfway along the longest stroke: an L and a C', () => {
    // An L with arms of 1000 px: halfway is the corner (100, 1100), which the window's limits pull inside the bounds.
    const ell: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 100, y: 1100}, {x: 1100, y: 1100}], widthPx: 3}];
    const atL = centreOf(sampleStart('edge', null, ell, BOX_S)!);
    expect(atL.x).toBeCloseTo(100 - 1.5 + BOX_S.width / 2, 5);
    expect(atL.y).toBeCloseTo(1100 + 1.5 - BOX_S.height / 2, 5);
    // A longer stroke wins over a short one.
    const shortOne: OutlineStroke = {points: [{x: 900, y: 900}, {x: 950, y: 900}], widthPx: 3};
    expect(centreOf(sampleStart('edge', null, [shortOne, ...ell], BOX_S)!)).toEqual(atL);
    // A straight line: halfway along it, and level with it.
    const flat: OutlineStroke = {points: [{x: 100, y: 500}, {x: 1100, y: 500}], widthPx: 3};
    expect(centreOf(sampleStart('edge', null, [flat], BOX_S)!)).toEqual({x: 600, y: 500});
    // A C of radius 500 open to the right: halfway is its far left point (200, 900), pulled in to the limits.
    const c = Array.from({length: 81}, (_, k) => ({x: 700 + 500 * Math.cos(Math.PI / 2 + (k / 80) * Math.PI), y: 900 + 500 * Math.sin(Math.PI / 2 + (k / 80) * Math.PI)}));
    const atC = centreOf(sampleStart('edge', null, [{points: c, widthPx: 3}], BOX_S)!);
    expect(atC.x).toBeCloseTo(200 - 1.5 + BOX_S.width / 2, 0);
    expect(atC.y).toBeCloseTo(900, 0);
  });

  it('returns null from the start and corner when nothing was found', () => {
    expect(sampleStart('fill', null, [], BOX_S)).toBeNull();
    expect(sampleCorner('edge', null, [], BOX_S, {x: 1, y: 1})).toBeNull();
    expect(foundRegionOf(null)).toBeNull();
    expect(foundRegionOf({error: 'x'})).toBeNull();
  });

  it('limits Edge tone to the band joined with the strokes', () => {
    const stroke: OutlineStroke = {points: [{x: 100, y: 100}, {x: 400, y: 100}], widthPx: 10};
    expect(sampleLimits('edge', null, [stroke])).toEqual({left: 95, top: 95, right: 405, bottom: 105});
  });

  it('moves a window with the finger, stopping at each edge', () => {
    const limits = {left: 0, top: 0, right: 1000, bottom: 800};
    const at = {x: 400, y: 300};
    // A drag to the right (dx > 0) shows what lies to the left.
    expect(moveSample(at, 100, 0, limits, BOX_S)).toEqual({x: 300, y: 300});
    expect(moveSample(at, -100, 0, limits, BOX_S)).toEqual({x: 500, y: 300});
    expect(moveSample(at, 5000, 0, limits, BOX_S).x).toBe(0);
    expect(moveSample(at, -5000, 0, limits, BOX_S).x).toBe(1000 - BOX_S.width);
    expect(moveSample(at, 0, 5000, limits, BOX_S).y).toBe(0);
    expect(moveSample(at, 0, -5000, limits, BOX_S).y).toBe(800 - BOX_S.height);
  });

  it('never moves a side narrower than the box, and brings a corner back inside smaller limits', () => {
    const narrow = {left: 100, top: 0, right: 200, bottom: 800};
    const at = moveSample({x: 0, y: 300}, 30, 0, narrow, BOX_S);
    expect(at.x).toBe(150 - BOX_S.width / 2);
    expect(at.y).toBe(300);
    const smaller = {left: 0, top: 0, right: 600, bottom: 500};
    expect(moveSample({x: 900, y: 700}, 0, 0, smaller, BOX_S)).toEqual({x: 600 - BOX_S.width, y: 500 - BOX_S.height});
    expect(sampleCorner('fill', roundArea(700, 900, 300), [], BOX_S, {x: 5000, y: 5000})!.x).toBeLessThan(1000);
  });

  it('cuts marks to the window: inside moved, across shortened, outside gone, a dot kept', () => {
    const at = {x: 100, y: 200};
    const inside: ToneMark = {a: {x: 120, y: 220}, b: {x: 150, y: 220}, widthPx: 4};
    const across: ToneMark = {a: {x: 50, y: 250}, b: {x: 150, y: 250}, widthPx: 6};
    const outside: ToneMark = {a: {x: 10, y: 10}, b: {x: 60, y: 60}, widthPx: 4};
    const dot: ToneMark = {a: {x: 200, y: 260}, b: {x: 200, y: 260}, widthPx: 5};
    const cut = cutToWindow([inside, across, outside, dot], at, BOX_S);
    expect(cut).toHaveLength(3);
    expect(cut[0]).toEqual({a: {x: 20, y: 20}, b: {x: 50, y: 20}, widthPx: 4});
    expect(cut[1]).toEqual({a: {x: 0, y: 50}, b: {x: 50, y: 50}, widthPx: 6});
    expect(cut[2]).toEqual({a: {x: 100, y: 60}, b: {x: 100, y: 60}, widthPx: 5});
    // A piece leaving the right edge ends at it.
    const right = cutToWindow([{a: {x: 100 + BOX_S.width - 10, y: 210}, b: {x: 100 + BOX_S.width + 90, y: 210}, widthPx: 3}], at, BOX_S);
    expect(right[0].b.x).toBe(BOX_S.width);
    // A bent line comes as its straight pieces.
    const bent: ToneLine = {points: [{x: 110, y: 210}, {x: 130, y: 210}, {x: 130, y: 230}], closed: false, widthPx: 3};
    expect(cutToWindow([bent], at, BOX_S)).toHaveLength(2);
  });

  it('draws the real sample of a square with Lines at 45 degrees: every mark inside the box', () => {
    const strokes: OutlineStroke[] = [{points: [{x: 400, y: 500}, {x: 800, y: 500}, {x: 800, y: 900}, {x: 400, y: 900}, {x: 400, y: 500}], widthPx: 3}];
    const settings: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'lines', angle: 45};
    const found = findInside(strokes, {width: 1404, height: 1872}, {closeGaps: 'off', inner: 'fill'});
    if (!found.ok) {
      throw new Error('no area');
    }
    const marks = {marks: toneFillLines(found.region, settings)};
    const at = sampleStart('fill', found.region, strokes, BOX_S)!;
    const drawing = realSample('fill', marks, strokes, at, BOX_S, settings, DEFAULT_EDGE_SETTINGS)!;
    expect(drawing.marks.length).toBeGreaterThan(5);
    const inBox = (m: ToneMark) => [m.a, m.b].every(p => p.x >= -1e-6 && p.x <= BOX_S.width + 1e-6 && p.y >= -1e-6 && p.y <= BOX_S.height + 1e-6);
    expect(drawing.marks.every(inBox)).toBe(true);
    expect(drawing.outlines.pieces.every(inBox)).toBe(true);
    expect(drawing.outlines.rings).toEqual([]);
    expect(drawing.outlines.frames).toEqual([]);
    // The count is the whole fill's marks that cross the window.
    const crossing = straightPieces(marks.marks).filter(m => cutToWindow([m], at, BOX_S).length > 0).length;
    expect(drawing.marks).toHaveLength(crossing);
    expect(crossing).toBeLessThan(straightPieces(marks.marks).length);
    // The colours are the made-up sample's.
    expect(drawing.shade).toBe(workOut('sample', {...inputsOf('fill', settings)}).shade);
    expect(drawing.sun).toEqual(sunMarks(BOX_S, toneSampleLight(settings)));
  });

  it('gives no real sample when the fill has no marks', () => {
    expect(realSample('fill', null, [], {x: 0, y: 0}, BOX_S, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS)).toBeNull();
    expect(realSample('fill', {error: 'x'}, [], {x: 0, y: 0}, BOX_S, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS)).toBeNull();
    expect(realSample('fill', undefined, [], {x: 0, y: 0}, BOX_S, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS)).toBeNull();
  });

  const inputsOf = (kind: ScreenKind, settings: ToneSettings): WorkInputs => ({
    kind,
    settings,
    edge: DEFAULT_EDGE_SETTINGS,
    selection: null,
    sampleBox: BOX_S,
    toneScene: toneSampleScene(BOX_S),
    edgeScene: edgeSampleScene(BOX_S),
  });

  it('knows a double tap: two taps within 350 ms and 24 units, neither a drag', () => {
    const tap = (at: number, x: number, y: number, movedBy = 0) => ({at, x, y, moved: movedBy});
    expect(isDoubleTap(tap(1000, 50, 50), tap(1300, 60, 55))).toBe(true);
    expect(isDoubleTap(tap(1000, 50, 50), tap(1351, 50, 50))).toBe(false);
    expect(isDoubleTap(tap(1000, 50, 50), tap(1350, 50, 50))).toBe(true);
    expect(isDoubleTap(tap(1000, 50, 50), tap(1100, 50, 75))).toBe(false);
    expect(isDoubleTap(tap(1000, 50, 50), tap(1100, 50, 74))).toBe(true);
    expect(isDoubleTap(tap(1000, 50, 50, 30), tap(1100, 50, 50))).toBe(false);
    expect(isDoubleTap(tap(1000, 50, 50), tap(1100, 50, 50, 8))).toBe(false);
    expect(isDoubleTap(null, tap(1100, 50, 50))).toBe(false);
  });

  it('redraws during a drag at most every 250 ms, and never when the constant is 0', () => {
    expect(SAMPLE_DRAG_REDRAW_MS).toBe(250);
    expect(redrawDuringDrag(1000, 1249)).toBe(false);
    expect(redrawDuringDrag(1000, 1250)).toBe(true);
    expect(redrawDuringDrag(1000, 99999, 0)).toBe(false);
  });

  it('words the Sample row for the real sample within the row limit', () => {
    for (const kind of ['fill', 'edge'] as ScreenKind[]) {
      expect(sampleDescription(kind, true)).toBe(SAMPLE_REAL_DESCRIPTION[kind]);
      expect(sampleDescription(kind, true).length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
      expect(sampleDescription(kind, false)).toBe(SAMPLE_DESCRIPTION);
    }
    expect(sampleDragLine({x: 411.6, y: 830.2}, 2)).toBe('sample: at 412, 830, moved 2 times');
    expect(sampleDragLine({x: 0, y: 0}, 1)).toBe('sample: at 0, 0, moved 1 time');
  });
});

describe('The two boxes of the Sample row and the overview (TASK-0077)', () => {
  const BOX = sampleBox(600);
  const SIDE = 600;
  const region = (left: number, top: number, width: number, height: number): Region => ({...sampleRegion(width, height), bounds: {left, top, right: left + width, bottom: top + height}});
  const outline = (left: number, top: number, width: number, height: number): OutlineStroke => ({
    widthPx: 4,
    points: [{x: left, y: top}, {x: left + width, y: top}, {x: left + width, y: top + height}, {x: left, y: top + height}, {x: left, y: top}],
  });
  const FOUND = region(100, 200, 1160, 870);
  const view = overviewView('fill', FOUND, [], BOX, SIDE) as OverviewView;
  const limits = FOUND.bounds;

  it('is 532 page pixels a side on the A5 X2, and smaller on a screen of 749 layout units, so the text keeps 230', () => {
    expect(SAMPLE_SIDE_PX).toBe(532);
    expect(sampleSide(1024, 1.875)).toBe(532);
    const small = sampleSide(749, 1.875);
    expect(small).toBe(396);
    expect(small % TONE_CELL).toBe(0);
    for (const [screen, side] of [[1024, SAMPLE_SIDE_PX], [749, small]]) {
      const boxes = 2 * (side / 1.875 + 2 * SAMPLE_FRAME + SAMPLE_GAP);
      expect(screen - 2 * ROW_MARGIN - boxes).toBeGreaterThanOrEqual(SAMPLE_TEXT_MIN_WIDTH);
    }
  });

  it('fits the made-up scenes in the square box', () => {
    for (const side of [396, SAMPLE_SIDE_PX]) {
      const box = sampleBox(side);
      const {region: scene, outlines} = toneSampleScene(box);
      expect(scene.bounds.right).toBeLessThanOrEqual(side);
      expect(outlines.frames[0].left).toBeGreaterThan(outlines.rings[0].x + outlines.rings[0].r);
      // The ball is as far from the left side as the rectangle from the right one.
      expect(side - outlines.frames[0].right).toBe(outlines.rings[0].x - outlines.rings[0].r);
      for (const stroke of edgeSampleScene(box).strokes) {
        expect(stroke.points.every(p => p.x >= 0 && p.x <= side && p.y >= 0 && p.y <= side)).toBe(true);
      }
    }
  });

  it('scales the whole area to fit inside the margin and centres it', () => {
    expect(view.scale).toBeCloseTo((SIDE - 2 * OVERVIEW_MARGIN_PX) / 1160, 9);
    expect(overviewPagePoint(view, {x: SIDE / 2, y: SIDE / 2})).toEqual({x: expect.closeTo(680, 6), y: expect.closeTo(635, 6)});
    expect(overviewPagePoint(view, {x: OVERVIEW_MARGIN_PX, y: SIDE / 2}).x).toBeCloseTo(100, 6);
  });

  it('never enlarges, and holds the whole window round an area smaller than the sample', () => {
    const small = overviewView('fill', region(500, 500, 80, 40), [], BOX, SIDE) as OverviewView;
    expect(small.scale).toBeCloseTo((SIDE - 2 * OVERVIEW_MARGIN_PX) / 600, 9);
    expect(small.scale).toBeLessThanOrEqual(1);
    expect(overviewView('fill', region(0, 0, 40, 40), [], sampleBox(100), SIDE)?.scale).toBe(1);
  });

  it('keeps the frame wholly inside the box wherever the window is', () => {
    const cases: [Region, ReturnType<typeof overviewView>][] = [FOUND, region(500, 500, 80, 40), region(0, 0, 1800, 200)].map(r => [r, overviewView('fill', r, [], BOX, SIDE)]);
    for (const [found, v] of cases) {
      for (const [dx, dy] of [[9999, 9999], [-9999, -9999], [9999, -9999], [0, 0]]) {
        const at = moveSample(sampleStart('fill', found, [], BOX)!, dx, dy, found.bounds, BOX);
        const outer = overviewFrame(v!, at, BOX)[0];
        expect(outer.left).toBeGreaterThanOrEqual(0);
        expect(outer.top).toBeGreaterThanOrEqual(0);
        expect(outer.left + outer.width).toBeLessThanOrEqual(SIDE + 1e-6);
        expect(outer.top + outer.height).toBeLessThanOrEqual(SIDE + 1e-6);
      }
    }
    expect(overviewView('fill', null, [], BOX, SIDE)).toBeNull();
  });

  it('draws the frame as a black line on the window edge between two white ones', () => {
    const [outer, middle, inner] = overviewFrame(view, {x: 100, y: 200}, BOX);
    expect([outer.black, middle.black, inner.black]).toEqual([false, true, false]);
    expect(middle.left + middle.border / 2).toBeCloseTo(view.x + 100 * view.scale, 9);
    expect(middle.left - outer.left).toBeCloseTo(OVERVIEW_FRAME_LINE_PX, 9);
    expect(inner.left - middle.left).toBeCloseTo(OVERVIEW_FRAME_LINE_PX, 9);
    expect(middle.width - middle.border).toBeCloseTo(600 * view.scale, 9);
  });

  it('draws the lines small, never thinner than 1 pixel, and leaves out points that fall together', () => {
    const many: OutlineStroke = {widthPx: 4, points: Array.from({length: 5001}, (_, k) => ({x: 100 + k * 0.2, y: 300}))};
    const lines = overviewLines(view, [many]);
    expect(lines.length).toBeLessThanOrEqual((1000 * view.scale) / OVERVIEW_POINT_STEP_PX + 1);
    expect(lines.length).toBeGreaterThan(100);
    expect(lines[0].a).toEqual({x: view.x + 100 * view.scale, y: view.y + 300 * view.scale});
    expect(lines[lines.length - 1].b.x).toBeCloseTo(view.x + 1100 * view.scale, 6);
    expect(lines[0].widthPx).toBeCloseTo(4 * view.scale, 9);
    expect(overviewLines(view, [{widthPx: 1, points: many.points}])[0].widthPx).toBe(1);
    // A line shorter than a step, and a single point, still show.
    expect(overviewLines(view, [{widthPx: 4, points: [{x: 100, y: 300}, {x: 101, y: 300}]}])).toHaveLength(1);
    expect(overviewLines(view, [{widthPx: 4, points: [{x: 100, y: 300}]}])).toHaveLength(1);
    expect(overviewLines(view, [outline(100, 200, 1160, 870)])).toHaveLength(4);
  });

  const at = (p: Point) => ({x: view.x + p.x * view.scale, y: view.y + p.y * view.scale});

  it('centres the window on a tap, moved back inside the limits', () => {
    const tapped = overviewCorner(view, {x: 100, y: 200}, at({x: 800, y: 640}), null, limits, BOX);
    expect(tapped).toEqual({x: expect.closeTo(500, 6), y: expect.closeTo(340, 6)});
    expect(overviewCorner(view, {x: 500, y: 340}, {x: 0, y: 0}, null, limits, BOX)).toEqual({x: 100, y: 200});
  });

  it('moves the window with the finger when a drag starts in the frame, by the movement over the scale', () => {
    const moved = overviewCorner(view, {x: 300, y: 300}, at({x: 350, y: 350}), {x: 100 * view.scale, y: -50 * view.scale}, limits, BOX);
    expect(moved).toEqual({x: expect.closeTo(400, 6), y: expect.closeTo(250, 6)});
    expect(overviewCorner(view, {x: 300, y: 300}, at({x: 350, y: 350}), {x: 9999, y: 9999}, limits, BOX)).toEqual({x: 660, y: 470});
  });

  it('centres the frame under the finger first when a drag starts outside it', () => {
    // The frame covers 100 to 700 across; the finger comes down at 900 and goes 20 page pixels right.
    const moved = overviewCorner(view, {x: 100, y: 200}, at({x: 900, y: 600}), {x: 20 * view.scale, y: 0}, limits, BOX);
    expect(moved).toEqual({x: expect.closeTo(620, 6), y: expect.closeTo(300, 6)});
  });

  it('words the row for the two boxes, and the log line', () => {
    expect(SAMPLE_REAL_DESCRIPTION.fill).toBe('Left: your whole area. Right: the framed part, actual size. Drag in either to move.');
    expect(SAMPLE_REAL_DESCRIPTION.edge).toContain('your whole line');
    expect(overviewLine({x: 411.6, y: 830.2}, 2)).toBe('overview: at 412, 830, moved 2 times');
  });
});

describe('compareStrokes (TASK-0091)', () => {
  const item = (x: number, over: Partial<Record<'userData' | 'penColor', unknown>> = {}, end = x + 40) => ({
    type: 0,
    userData: over.userData ?? 'tf1|abc123|shape',
    thickness: 300,
    stroke: {penType: 10, penColor: over.penColor ?? 157},
    strokePoints: [{x, y: 100}, {x: end, y: 140}],
  });
  const sent = [item(100), item(200)].map(e => markCopyOf(e)!);

  it('takes a point up to 2 px away as the same', () => {
    expect(compareStrokes(sent, [item(102), item(198)])).toEqual({unchanged: 2, differ: 0, missing: 0});
  });

  it('tells a stroke with another end or colour from one that is gone', () => {
    expect(compareStrokes(sent, [item(100, {}, 190), item(200, {penColor: 0})])).toEqual({unchanged: 0, differ: 2, missing: 0});
    expect(compareStrokes(sent, [item(103), item(200, {userData: 'tf1|zzzzzz|shape'})])).toEqual({unchanged: 0, differ: 0, missing: 2});
  });

  it('counts each item once, and leaves the unchanged item to the unchanged stroke', () => {
    const twice = [sent[0], sent[0]];
    expect(compareStrokes(twice, [item(100)])).toEqual({unchanged: 1, differ: 0, missing: 1});
    const changed = {...sent[0], penColor: 0};
    expect(compareStrokes([changed, sent[0]], [item(100)])).toEqual({unchanged: 1, differ: 0, missing: 1});
  });
});
