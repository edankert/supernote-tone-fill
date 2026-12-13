import {readFileSync, readdirSync} from 'fs';
import {join} from 'path';
import {
  ANGLE_CHOICES,
  BACKGROUND_LAYER_ID,
  BENT_LINE_AS,
  CLOSE_GAPS_CHOICES,
  DEFAULT_SETTINGS,
  DENSITY_DEFAULT,
  DENSITY_MAX,
  DENSITY_MIN,
  DENSITY_STEP,
  FADE_PAD,
  FADE_ROWS,
  FADE_ROW_DESCRIPTIONS,
  FADE_ROW_NAMES,
  FADE_SHAPE_CHOICES,
  FADE_TOWARD_CHOICES,
  FADE_TO_DEFAULT,
  FADE_TO_MAX,
  FADE_TO_MIN,
  FADE_TO_STEP,
  HAND_CHOICES,
  INNER_CHOICES,
  LAYER_DESCRIPTION_WHITE,
  NO_FADE_NOTE,
  DRAW_SECONDS_PER_MARK,
  DRAW_SHARE_HOLD,
  FILL_FIXED_SECONDS,
  MAIN_ROWS,
  MAKE_SECONDS_PER_MARK,
  MAX_MARKS,
  NOT_PICKED_NOTE,
  NOTHING_MESSAGE,
  NO_LAYERS_MESSAGE,
  OLD_TONE_CHOICES,
  OPEN_MESSAGE,
  OPEN_PAGE_LABEL,
  PATTERN_CHOICES,
  PROGRESS_BLOCKS,
  REPEAT_NO_LAYER_MESSAGE,
  REPEAT_TITLE,
  ROW_DESCRIPTIONS,
  ROW_DESCRIPTION_MAX,
  ROW_NAMES,
  SAMPLE_DESCRIPTION,
  SAMPLE_HEIGHT_PX,
  SAMPLE_NAME,
  SECONDS_PER_MARK,
  SETTINGS_LABEL,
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
  directionWords,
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
  fillProgress,
  fillSeconds,
  foundSentence,
  freshLayerName,
  isNoteFile,
  isToneElement,
  layerChoiceFor,
  layerDescription,
  layersTopFirst,
  layersVerdict,
  markPicked,
  nearRegion,
  openingFor,
  oppositeDirection,
  padArrowOn,
  penWidthFor,
  pickableLayers,
  progressBar,
  recallSettings,
  rememberSettings,
  repeatState,
  resolveLayerChoice,
  sampleBar,
  sampleGround,
  sampleRegion,
  showsMoreBelow,
  stepDensity,
  stepFadeTo,
  stepLabel,
  styleOf,
  subPageCost,
  toneElementsToRemove,
  outlineLayersOf,
  replaceRule,
  toneOptionsOf,
  toneRowApplies,
  EDGE_PATTERN_CHOICES,
  toneSummary,
  wasPicked,
  type FillReport,
  type InsideRead,
  type RowKey,
  type ToneSettings,
} from '../src/plan';
import {BUTTON_EDGE_TONE, BUTTON_REPEAT_TONE, BUTTON_TONE_FILL} from '../src/buttons';
import {
  BOTH_LABEL,
  DEFAULT_EDGE_SETTINGS,
  EDGE_FADE_SHAPE,
  EDGE_MAIN_ROWS,
  EDGE_REPEAT_ROW_NAME,
  EDGE_ROW_DESCRIPTIONS,
  EDGE_ROW_NAMES,
  EDGE_WIDTH_CHOICES,
  EMPTY_BAND_MESSAGE,
  SCREEN_TITLES,
  SIDE_PAD,
  applyEdgeStyle,
  edgeCostLine,
  edgeFoundSentence,
  edgeOptionsOf,
  edgePatternOf,
  edgeSampleBand,
  edgeSummary,
  edgeToneOptionsOf,
  edgeToneSummary,
  foundLine,
  pickEdgePattern,
  rowApplies,
  CHOICES_PER_ROW,
  EDGE_PATTERN_PER_ROW,
  MAX_CHOICES_IN_ONE_ROW,
  choiceRows,
  choicesPerRow,
  rowDescription,
  sideWords,
  type EdgeRead,
} from '../src/plan';
import {EDGE_WIDTH_PX, NO_FADE, edgeLines, findEdgeBand, type EdgeBand, type EdgePattern, type OutlineStroke} from '../src/tone';
import {TONE_CELL, findInside, inRegion, isBentLine, toneLines, toneMarks, type Angle, type BentLine, type Fade, type FadeDirection, type FadeShape, type Pattern, type Region} from '../src/tone';

/**
 * A hand-made region: a 10 × 10 grid of 2 px cells starting at (100, 100), with the 6 × 6 cells from column 2 to 7 and
 * row 2 to 7 to fill. So the tone covers the page square from (104, 104) to (116, 116).
 */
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

describe('row texts', () => {
  it('has the texts of the task note, word for word', () => {
    expect(ROW_DESCRIPTIONS).toEqual({
      tone: 'The pattern of the tone, with its angle, density, size and shade.',
      fade: 'An even tone, or one that fades to a side, two sides, all round or along the walls.',
      style: 'One tap sets Pattern, Hand and Toward the light. Density, Size, Shade and Fade stay.',
      pattern: 'Lines, Crossed, Dots, Solid, Along the walls, or Layered: darker adds line angles.',
      angle: 'The direction of the lines, or of the rows of dots. Along follows the walls instead.',
      density: 'How much of the area is covered with ink. A higher number gives a darker tone.',
      size: 'Fine: thin lines or small dots, close together. Coarse: bold ones, further apart.',
      hand: 'Even: exact lines and dots. Steady and Loose: a little uneven, as if drawn by hand.',
      towardLight: 'Where a fade gets too light for a line, it stops, or breaks up into dashes and dots.',
      shade: 'White covers what is under it and shows only over darker ink. Black prints strongest.',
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
  it('lists the six rows of the main screen and the seven rows of the Tone page, each with a name and a text', () => {
    expect(MAIN_ROWS).toEqual(['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer']);
    expect(MAIN_ROWS.map(k => ROW_NAMES[k])).toEqual(['Tone', 'Fade', 'Close gaps', 'Inner shapes', 'Old tone', 'Layer']);
    expect(TONE_PAGE_ROWS).toEqual(['style', 'pattern', 'angle', 'density', 'size', 'hand', 'towardLight', 'shade']);
    expect(TONE_PAGE_ROWS.map(k => ROW_NAMES[k])).toEqual(['Style', 'Pattern', 'Angle', 'Density', 'Size', 'Hand', 'Toward the light', 'Shade']);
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
  it('starts on Lines, 45°, 30 %, Medium, Even, Stops, Black, no fade, gaps off, Fill, Replace and the Tone layer', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      pattern: 'lines',
      angle: 45,
      density: 30,
      size: 'medium',
      hand: 'even',
      towardLight: 'stops',
      shade: 0,
      fade: 'none',
      fadeDirection: 'down',
      fadeToward: 'edges',
      fadeTo: 0,
      closeGaps: 'off',
      inner: 'fill',
      oldTone: 'replace',
      layerName: 'Tone',
    });
    expect(TONE_LAYER_NAME).toBe('Tone');
  });
});

describe('the Fade page', () => {
  const settings = (over: Partial<ToneSettings>): ToneSettings => ({...DEFAULT_SETTINGS, ...over});

  it('has four rows, each with a name and a text of at most 85 characters', () => {
    expect(FADE_ROWS).toEqual(['fadeShape', 'fadeDirection', 'fadeToward', 'fadeTo']);
    expect(FADE_ROWS.map(k => FADE_ROW_NAMES[k])).toEqual(['Shape', 'Direction', 'Fades toward', 'Fade to']);
    expect(FADE_ROW_DESCRIPTIONS).toEqual({
      fadeShape: 'Straight, Mirrored, Round: across the area. Outline, Lit: along its walls.',
      fadeDirection: "The side or corner the tone fades toward. Mirrored: both ways. Lit: the light's side.",
      fadeToward: 'Mirrored, Round, Outline: the tone gets lighter toward the edges, or the middle.',
      fadeTo: 'The density where the fade ends. 0 % fades to nothing.',
    });
    for (const key of FADE_ROWS) {
      expect(FADE_ROW_DESCRIPTIONS[key].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
  });

  it('offers six shapes and two ends', () => {
    expect(FADE_SHAPE_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['none', 'None'],
      ['straight', 'Straight'],
      ['mirrored', 'Mirrored'],
      ['round', 'Round'],
      ['outline', 'Outline'],
      ['lit', 'Lit'],
    ]);
    expect(FADE_TOWARD_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['edges', 'Edges'],
      ['middle', 'Middle'],
    ]);
  });

  it('lays the eight arrows out as they point, around an empty middle', () => {
    expect(FADE_PAD.map(row => row.map(cell => (cell ? cell.arrow : '')))).toEqual([
      ['↖', '↑', '↗'],
      ['←', '', '→'],
      ['↙', '↓', '↘'],
    ]);
    expect(FADE_PAD.map(row => row.map(cell => (cell ? cell.value : null)))).toEqual([
      ['upLeft', 'up', 'upRight'],
      ['left', null, 'right'],
      ['downLeft', 'down', 'downRight'],
    ]);
    expect(FADE_PAD.flat().map(cell => (cell ? cell.label : null))).toEqual(['Top left', 'Top', 'Top right', 'Left', null, 'Right', 'Bottom left', 'Bottom', 'Bottom right']);
  });

  it('shows the chosen arrow black, and with a mirrored fade the opposite arrow too', () => {
    expect(oppositeDirection('upLeft')).toBe('downRight');
    expect(oppositeDirection('right')).toBe('left');
    for (const row of FADE_PAD) {
      for (const cell of row) {
        if (cell) {
          expect(oppositeDirection(oppositeDirection(cell.value))).toBe(cell.value);
          expect(padArrowOn('straight', 'upRight', cell.value)).toBe(cell.value === 'upRight');
          expect(padArrowOn('mirrored', 'upRight', cell.value)).toBe(cell.value === 'upRight' || cell.value === 'downLeft');
        }
      }
    }
  });

  it('greys out the rows that do nothing for the chosen shape', () => {
    const applies = (shape: FadeShape) => FADE_ROWS.filter(row => fadeRowApplies(shape, row));
    expect(applies('none')).toEqual(['fadeShape']);
    expect(applies('straight')).toEqual(['fadeShape', 'fadeDirection', 'fadeTo']);
    expect(applies('mirrored')).toEqual(['fadeShape', 'fadeDirection', 'fadeToward', 'fadeTo']);
    expect(applies('round')).toEqual(['fadeShape', 'fadeToward', 'fadeTo']);
    // Outline fades from the walls to the centre line, or back: no direction.
    expect(applies('outline')).toEqual(['fadeShape', 'fadeToward', 'fadeTo']);
    // Lit fades toward the side the light comes from: no "Fades toward".
    expect(applies('lit')).toEqual(['fadeShape', 'fadeDirection', 'fadeTo']);
  });

  it('steps "Fade to" by 10 between 0 and 100 and stops at the ends', () => {
    expect([FADE_TO_MIN, FADE_TO_MAX, FADE_TO_STEP, FADE_TO_DEFAULT]).toEqual([0, 100, 10, 0]);
    expect(stepFadeTo(0, 1)).toBe(10);
    expect(stepFadeTo(0, -1)).toBe(0);
    expect(stepFadeTo(90, 1)).toBe(100);
    expect(stepFadeTo(100, 1)).toBe(100);
    expect(stepFadeTo(40, -1)).toBe(30);
  });

  it('hands the four choices to the tone maths as one fade', () => {
    expect(fadeOf(DEFAULT_SETTINGS)).toEqual({shape: 'none', direction: 'down', toward: 'edges', to: 0});
    expect(fadeOf(settings({fade: 'mirrored', fadeDirection: 'upLeft', fadeToward: 'middle', fadeTo: 20}))).toEqual({
      shape: 'mirrored',
      direction: 'upLeft',
      toward: 'middle',
      to: 20,
    });
  });

  it('says a direction as its arrow and the side or corner in words', () => {
    const all: FadeDirection[] = ['upLeft', 'up', 'upRight', 'left', 'right', 'downLeft', 'down', 'downRight'];
    expect(all.map(d => directionWords('straight', d))).toEqual(['↖ Top left', '↑ Top', '↗ Top right', '← Left', '→ Right', '↙ Bottom left', '↓ Bottom', '↘ Bottom right']);
    // A mirrored fade names both arrows, the upper or left one first, whichever of the two is chosen.
    expect(all.map(d => directionWords('lit', d))).toEqual(all.map(d => directionWords('straight', d)));
    expect(all.map(d => directionWords('mirrored', d))).toEqual([
'↖ ↘', '↑ ↓', '↗ ↙', '← →', '← →', '↗ ↙', '↑ ↓', '↖ ↘',
    ]);
  });

  it('shows the fade on the Fade row as named values, only those that apply to the shape', () => {
    expect(fadeSummary(DEFAULT_SETTINGS)).toEqual([{name: 'Shape', value: 'None'}]);
    // The other three choices do not show while the shape is None.
    expect(fadeSummary(settings({fade: 'none', fadeDirection: 'left', fadeToward: 'middle', fadeTo: 30}))).toEqual([{name: 'Shape', value: 'None'}]);
    // "Fades toward" is not part of a straight fade.
    expect(fadeSummary(settings({fade: 'straight', fadeDirection: 'upRight', fadeToward: 'middle'}))).toEqual([
      {name: 'Shape', value: 'Straight'},
      {name: 'Direction', value: '↗ Top right'},
      {name: 'Fade to', value: '0 %'},
    ]);
    expect(fadeSummary(settings({fade: 'mirrored', fadeDirection: 'downLeft', fadeTo: 10}))).toEqual([
      {name: 'Shape', value: 'Mirrored'},
      {name: 'Direction', value: '↗ ↙'},
      {name: 'Fades toward', value: 'Edges'},
      {name: 'Fade to', value: '10 %'},
    ]);
    // The direction is not part of a round fade.
    expect(fadeSummary(settings({fade: 'round', fadeDirection: 'left', fadeToward: 'middle'}))).toEqual([
      {name: 'Shape', value: 'Round'},
      {name: 'Fades toward', value: 'Middle'},
      {name: 'Fade to', value: '0 %'},
    ]);
    expect(fadeSummary(settings({fade: 'outline', fadeDirection: 'left', fadeToward: 'middle', fadeTo: 20}))).toEqual([
      {name: 'Shape', value: 'Outline'},
      {name: 'Fades toward', value: 'Middle'},
      {name: 'Fade to', value: '20 %'},
    ]);
    // Lit shows its direction as Straight does: one arrow and the side in words.
    expect(fadeSummary(settings({fade: 'lit', fadeDirection: 'upLeft', fadeToward: 'middle'}))).toEqual([
      {name: 'Shape', value: 'Lit'},
      {name: 'Direction', value: '↖ Top left'},
      {name: 'Fade to', value: '0 %'},
    ]);
    // Every shape shows exactly the rows the Fade page lets the user change.
    for (const shape of FADE_SHAPE_CHOICES.map(c => c.value)) {
      expect(fadeSummary(settings({fade: shape})).map(v => v.name)).toEqual(FADE_ROWS.filter(row => fadeRowApplies(shape, row)).map(row => FADE_ROW_NAMES[row]));
    }
  });

  it('remembers the four choices with the others', () => {
    const before = recallSettings();
    rememberSettings(settings({fade: 'round', fadeDirection: 'upLeft', fadeToward: 'middle', fadeTo: 20}));
    expect(recallSettings()).toMatchObject({fade: 'round', fadeDirection: 'upLeft', fadeToward: 'middle', fadeTo: 20});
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

describe('whether a tone was picked', () => {
  it('is false when the plugin starts, and set by a change on the screen', () => {
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      expect(fresh.wasPicked()).toBe(false);
      fresh.recallSettings();
      expect(fresh.wasPicked()).toBe(false);
      fresh.rememberSettings({...fresh.DEFAULT_SETTINGS, density: 50});
      expect(fresh.wasPicked()).toBe(true);
    });
  });
  it('is set by a fill', () => {
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      expect(fresh.wasPicked()).toBe(false);
      fresh.markPicked();
      expect(fresh.wasPicked()).toBe(true);
    });
  });
  it('stays set', () => {
    markPicked();
    rememberSettings(DEFAULT_SETTINGS);
    expect(wasPicked()).toBe(true);
  });
});

describe('Repeat tone', () => {
  it('has its own button id, next to Tone fill', () => {
    expect(BUTTON_TONE_FILL).toBe(100);
    expect(BUTTON_REPEAT_TONE).toBe(101);
  });
  it('Tone fill always opens the settings, with no note', () => {
    expect(openingFor(BUTTON_TONE_FILL, null)).toEqual({kind: 'fill', mode: 'settings', note: null});
    expect(openingFor(BUTTON_TONE_FILL, 'fill')).toEqual({kind: 'fill', mode: 'settings', note: null});
    expect(openingFor(BUTTON_TONE_FILL, 'edge')).toEqual({kind: 'fill', mode: 'settings', note: null});
  });
  it('Repeat tone opens its page once a tone was picked, and else the Tone fill settings with a note', () => {
    expect(openingFor(BUTTON_REPEAT_TONE, 'fill')).toEqual({kind: 'fill', mode: 'repeat', note: null});
    expect(openingFor(BUTTON_REPEAT_TONE, null)).toEqual({kind: 'fill', mode: 'settings', note: NOT_PICKED_NOTE});
  });
  it('Repeat tone repeats Edge tone when Edge tone was used last', () => {
    expect(openingFor(BUTTON_REPEAT_TONE, 'edge')).toEqual({kind: 'edge', mode: 'repeat', note: null});
  });
  it('Edge tone always opens its own settings, with no note', () => {
    expect(openingFor(BUTTON_EDGE_TONE, null)).toEqual({kind: 'edge', mode: 'settings', note: null});
    expect(openingFor(BUTTON_EDGE_TONE, 'fill')).toEqual({kind: 'edge', mode: 'settings', note: null});
    expect(openingFor(BUTTON_EDGE_TONE, 'edge')).toEqual({kind: 'edge', mode: 'settings', note: null});
  });
  it('ignores any other button', () => {
    expect(openingFor(7, 'fill')).toBeNull();
  });
  it('says its texts in plain words', () => {
    expect(REPEAT_TITLE).toBe('Repeat tone');
    expect(SETTINGS_LABEL).toBe('Settings');
    expect(NOT_PICKED_NOTE).toBe('No tone was picked yet. Repeat tone will use what you choose here.');
    expect(NOT_PICKED_NOTE.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    expect(REPEAT_NO_LAYER_MESSAGE.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  const found: InsideRead = {result: {ok: true, region: squareRegion()}};
  const layers = [{name: 'Main Layer', layerId: 0}];
  const ready = {
    busy: false,
    message: '',
    inside: found,
    layers,
    marksError: null,
    cost: costLine(45, 'lines'),
    layerFound: true,
  };
  it('is ready to fill once the area, the layers, the marks and the layer are known', () => {
    expect(repeatState(ready)).toEqual({kind: 'ready'});
  });
  it('waits while the outline, the layers or the marks are being read', () => {
    expect(repeatState({...ready, inside: null})).toEqual({kind: 'reading'});
    expect(repeatState({...ready, layers: null})).toEqual({kind: 'reading'});
    expect(repeatState({...ready, cost: null})).toEqual({kind: 'reading'});
  });
  it('is filling while a fill runs, so it never starts a second one', () => {
    expect(repeatState({...ready, busy: true})).toEqual({kind: 'filling'});
    expect(repeatState({...ready, busy: true, message: 'x'})).toEqual({kind: 'filling'});
  });
  it('stops with the message the settings screen shows', () => {
    expect(repeatState({...ready, inside: {result: {ok: false, reason: 'open'}}})).toEqual({kind: 'stopped', message: OPEN_MESSAGE});
    expect(repeatState({...ready, inside: {result: {ok: false, reason: 'nothing'}}})).toEqual({kind: 'stopped', message: NOTHING_MESSAGE});
    expect(repeatState({...ready, inside: {error: 'Could not look.'}})).toEqual({kind: 'stopped', message: 'Could not look.'});
    expect(repeatState({...ready, layers: []})).toEqual({kind: 'stopped', message: NO_LAYERS_MESSAGE});
    expect(repeatState({...ready, marksError: 'Could not work out the tone.'})).toEqual({kind: 'stopped', message: 'Could not work out the tone.'});
    const tooMany = costLine(MAX_MARKS + 1, 'lines');
    expect(repeatState({...ready, cost: tooMany})).toEqual({kind: 'stopped', message: tooMany.text});
    expect(repeatState({...ready, layerFound: false})).toEqual({kind: 'stopped', message: REPEAT_NO_LAYER_MESSAGE});
  });
  it('stops with the message of a read or a fill that failed', () => {
    expect(repeatState({...ready, message: 'The tone was not drawn. busy'})).toEqual({kind: 'stopped', message: 'The tone was not drawn. busy'});
    expect(repeatState({...ready, inside: null, layers: null, message: 'Could not read the page.'})).toEqual({kind: 'stopped', message: 'Could not read the page.'});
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
    expect(NOTHING_MESSAGE).toMatch(/lasso/);
  });
});

describe('costLine', () => {
  it('takes the times of the fill measured on the device: 3 s, and 0.066 s for each mark', () => {
    expect([MAKE_SECONDS_PER_MARK, DRAW_SECONDS_PER_MARK, FILL_FIXED_SECONDS]).toEqual([0.004, 0.062, 3]);
    expect(SECONDS_PER_MARK).toBeCloseTo(0.066, 9);
    expect(fillSeconds(0)).toBe(3);
    // The measured fill: 800 marks took 55.8 s.
    expect(fillSeconds(800)).toBeCloseTo(55.8, 6);
    expect(costLine(800, 'dots').text).toBe('800 dots, about 56 seconds');
  });
  it('counts lines, or dots for the Dots pattern', () => {
    expect(costLine(45, 'lines')).toEqual({text: '45 lines, about 6 seconds', canFill: true});
    expect(costLine(312, 'dots')).toEqual({text: '312 dots, about 24 seconds', canFill: true});
    expect(costLine(80, 'crossed').text).toBe('80 lines, about 8 seconds');
    expect(costLine(1, 'lines').text).toBe('1 line, about 3 seconds');
  });
  it('says "about 1 second" under 2 seconds and speaks in minutes from 90 seconds on', () => {
    expect(aboutTime(0.15)).toBe('about 1 second');
    expect(aboutTime(1.95)).toBe('about 1 second');
    expect(aboutTime(2)).toBe('about 2 seconds');
    expect(aboutTime(89)).toBe('about 89 seconds');
    expect(aboutTime(90)).toBe('about 2 minutes');
    expect(costLine(600, 'lines').text).toBe('600 lines, about 43 seconds');
    expect(costLine(1400, 'lines').text).toBe('1400 lines, about 2 minutes');
    expect(costLine(3000, 'dots').text).toBe('3000 dots, about 3 minutes');
  });
  it('says on the Tone and Fade pages that the line is about the fill', () => {
    expect(subPageCost(costLine(45, 'lines'))).toBe('This fill: 45 lines, about 6 seconds');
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
    expect(STAGE_SHARES).toEqual({save: [0, 0.05], remove: [0.05, 0.1], make: [0.1, 0.2], draw: [0.2, 1]});
    // A step that does not say how far it is stands at the start of its share.
    expect(fillProgress('save')).toBe(0);
    expect(fillProgress('remove')).toBeCloseTo(0.05, 9);
    expect(fillProgress('make')).toBeCloseTo(0.1, 9);
    expect(fillProgress('draw')).toBeCloseTo(0.2, 9);
    // A step that does fills its share bit by bit.
    expect(fillProgress('make', 0.5)).toBeCloseTo(0.15, 9);
    expect(fillProgress('make', 1)).toBeCloseTo(0.2, 9);
    expect(fillProgress('draw', 0.5)).toBeCloseTo(0.6, 9);
    expect(fillProgress('draw', 1)).toBe(1);
    // A share outside 0 to 1, or not a number, never moves the bar out of the step's part.
    expect(fillProgress('draw', 7)).toBe(1);
    expect(fillProgress('make', -1)).toBeCloseTo(0.1, 9);
    expect(fillProgress('make', NaN)).toBeCloseTo(0.1, 9);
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
  it('moves the drawing step by the clock, and holds short of the end until the device answers', () => {
    expect(DRAW_SHARE_HOLD).toBe(0.95);
    // 800 marks are expected to take 49.6 s to draw.
    expect(drawShareAfter(0, 800)).toBe(0);
    expect(drawShareAfter(24_800, 800)).toBeCloseTo(0.5, 9);
    expect(drawShareAfter(49_600, 800)).toBe(0.95);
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
    layerName: 'Tone',
    layerCreated: false,
    makeMs: 3000,
    insertMs: 2000,
    totalMs: 6800,
    error: null,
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
    const notReloaded = {...ok, reloaded: false};
    expect(closesAfterFill(notReloaded)).toBe(false);
    expect(fillMessage(notReloaded, 'lines')).toBe('Drew 45 lines on the layer "Tone". Could not reload the note; close and reopen it to see the tone.');
  });
});

describe('layer choices', () => {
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
  it('makes a new layer one id above the highest, with the typed name trimmed', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: '  Sketch '})).toEqual({layerId: 3, name: 'Sketch', exists: false});
    expect(resolveLayerChoice([layers[0]], {kind: 'new', name: 'Tone'})).toEqual({layerId: 0, name: 'Tone', exists: false});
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
    expect(toneSummary({...lit, hand: 'steady', towardLight: 'breaksUp'}).map(v => v.name)).toEqual(TONE_PAGE_ROWS.filter(k => k !== 'style').map(k => ROW_NAMES[k]));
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

  it('greys out the Fade row with Solid, which says why', () => {
    expect(fadeApplies('solid')).toBe(false);
    for (const pattern of ['lines', 'crossed', 'dots'] as const) {
      expect(fadeApplies(pattern)).toBe(true);
    }
    expect(NO_FADE_NOTE).toBe('A solid tone has no fade.');
  });
});

describe('the Hand and "Toward the light" rows', () => {
  it('greys out Hand with Solid only', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(toneRowApplies(pattern, 'hand')).toBe(pattern !== 'solid');
    }
  });

  it('greys out "Toward the light" without a fade, with Dots and with Solid', () => {
    for (const fade of FADE_SHAPE_CHOICES.map(c => c.value)) {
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
    const chosen = toneOptionsOf({...DEFAULT_SETTINGS, hand: 'loose', towardLight: 'breaksUp', fade: 'lit', fadeDirection: 'upLeft'});
    expect(chosen.hand).toBe('loose');
    expect(chosen.towardLight).toBe('breaksUp');
    expect(chosen.fade).toEqual({shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0});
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
    expect(drawnElements(lines).length).toBe(BENT_LINE_AS === 'polygon' ? asPolygons.length : asPieces.length);
    // Even draws one straight line per run, the same both ways; Loose draws more.
    const even = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, angle: 0}));
    expect(drawnElements(even, 'polygon').length).toBe(drawnElements(even, 'pieces').length);
    expect(loLines.length).toBeGreaterThan(even.length);
    const evenAlong = toneLines(region, toneOptionsOf({...DEFAULT_SETTINGS, pattern: 'along'}));
    expect(asPolygons.length).toBeGreaterThan(evenAlong.length);
  });
});

describe('the Layered pattern on the screen', () => {
  it('is the sixth choice of the Pattern row, which then lays its choices out in two rows of three', () => {
    expect(PATTERN_CHOICES.length).toBe(6);
    expect(PATTERN_CHOICES[5]).toEqual({value: 'layered', label: 'Layered'});
    expect(ROW_DESCRIPTIONS.pattern).toMatch(/Layered/);
    expect(ROW_DESCRIPTIONS.pattern.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('uses every row of the Tone page, as Crossed does; "Toward the light" only with a fade', () => {
    for (const fade of FADE_SHAPE_CHOICES.map(c => c.value)) {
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

  it("draws Layered with Hand Loose as straight lines only, so BENT_LINE_AS 'pieces' draws the same elements as 'polygon'", () => {
    const region = sampleRegion(600, 200);
    const settings = {...DEFAULT_SETTINGS, pattern: 'layered' as const, density: 90, hand: 'loose' as const, towardLight: 'breaksUp' as const, fade: 'lit' as const, fadeDirection: 'upLeft' as const};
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

  it("draws Along with Each as straight pieces too (BENT_LINE_AS 'pieces'), every piece inside its own square", () => {
    const settings = {...DEFAULT_SETTINGS, inner: 'each' as const, pattern: 'along' as const, hand: 'loose' as const, fade: 'lit' as const, fadeDirection: 'upLeft' as const};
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

  it('fills a rectangle of the width asked for and 140 page pixels high, every cell of it', () => {
    expect(SAMPLE_HEIGHT_PX).toBe(140);
    // 780 px is the width of the buttons of the other rows on the Supernote: 416 layout units at 300 dpi.
    const region = sampleRegion(780);
    expect(region.cell).toBe(TONE_CELL);
    expect(region.cols * region.cell).toBe(780);
    expect(region.rows * region.cell).toBe(140);
    expect(region.origin).toEqual({x: 0, y: 0});
    expect(region.bounds).toEqual({left: 0, top: 0, right: 780, bottom: 140});
    expect(region.areaPx).toBe(780 * 140);
    expect(region.areas).toBe(1);
    expect(region.cells.length).toBe(region.cols * region.rows);
    expect(region.cells.every(c => c === 1)).toBe(true);
    expect(inRegion(region, {x: 1, y: 1})).toBe(true);
    expect(inRegion(region, {x: 779, y: 139})).toBe(true);
    expect(inRegion(region, {x: 781, y: 70})).toBe(false);
    expect(sampleRegion(10, 6)).toMatchObject({cols: 5, rows: 3, areaPx: 60});
    // A width that is not a whole number of cells is rounded to one.
    expect(sampleRegion(416.4).bounds.right).toBe(416);
  });

  it('takes the tone maths: the sample holds marks of every pattern, all inside the rectangle', () => {
    const region = sampleRegion(780);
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
          expect(end.y).toBeLessThanOrEqual(140);
        }
      }
    }
  });

  it('stays light enough to draw: at most 2500 marks with the settings that give the most', () => {
    // Counted for a sample 780 px wide: 97 marks with the settings the screen starts on, 1035 with fine dots, and
    // 2294 at the most, from fine crossed lines at 100 % cut in two by a mirrored fade toward the middle.
    const region = sampleRegion(780);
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
    expect(start).toBeLessThan(150);
    expect(dots).toBeLessThanOrEqual(1100);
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

  it('draws bent lines as polygons in this build', () => {
    expect(BENT_LINE_AS).toBe('polygon');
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
    const region = sampleRegion(780);
    const lines = toneLines(region, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: fadeNone}) as BentLine[];
    // 140 px high, a gap of 6.67 px: lines at 6.7, 13.3, ... 66.7 px from the wall, 10 in all.
    expect(lines).toHaveLength(10);
    for (const line of lines) {
      expect(line.closed).toBe(true);
      expect(line.points.length).toBeGreaterThanOrEqual(4);
    }
    for (const m of toneMarks(region, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: fadeNone})) {
      for (const end of [m.a, m.b]) {
        expect(end.x).toBeGreaterThan(0);
        expect(end.x).toBeLessThan(780);
        expect(end.y).toBeGreaterThan(0);
        expect(end.y).toBeLessThan(140);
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
    fade: 'lit',
    fadeDirection: 'upLeft',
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
    expect(ROW_NAMES.style).toBe('Style');
    expect(ROW_DESCRIPTIONS.style.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
  });

  it('sets exactly Pattern, Hand and "Toward the light", and leaves every other setting as it was', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(busy, choice.value);
      const recipe = recipes[choice.value];
      expect(after).toEqual({...busy, pattern: 'pattern' in recipe ? recipe.pattern : busy.pattern, hand: recipe.hand, towardLight: recipe.towardLight});
      expect(after).toMatchObject({density: 70, size: 'coarse', shade: 157, fade: 'lit', fadeDirection: 'upLeft', fadeToward: 'middle', fadeTo: 20, angle: 135});
    }
  });

  it('keeps the pattern with Plain, whatever it is', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(applyStyle({...busy, pattern}, 'plain')).toEqual({...busy, pattern, hand: 'even', towardLight: 'stops'});
    }
  });

  it('shows the style the settings match, and none once one of its rows changes', () => {
    for (const choice of STYLE_CHOICES) {
      const after = applyStyle(busy, choice.value);
      expect(styleOf(after)).toBe(choice.value);
      expect(styleOf({...after, hand: after.hand === 'steady' ? 'loose' : 'steady'})).toBeNull();
      expect(styleOf({...after, towardLight: after.towardLight === 'stops' ? 'breaksUp' : 'stops'})).toBeNull();
      if (choice.value !== 'plain') {
        expect(styleOf({...after, pattern: 'crossed'})).toBeNull();
      }
    }
    // Hand back to Even after Clean lines: Lines with Breaks up, which no style is. After Etching, Even and Stops is Plain.
    expect(styleOf({...applyStyle(busy, 'cleanLines'), hand: 'even'})).toBeNull();
    expect(styleOf({...applyStyle(busy, 'etching'), hand: 'even'})).toBe('plain');
    // The defaults are Plain, and so is any pattern with Even and Stops.
    expect(styleOf(DEFAULT_SETTINGS)).toBe('plain');
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect(styleOf({pattern, hand: 'even', towardLight: 'stops'})).toBe('plain');
    }
    expect(styleOf(busy)).toBeNull();
  });

  it('never shows two styles as chosen', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const hand of HAND_CHOICES.map(c => c.value)) {
        for (const towardLight of TOWARD_LIGHT_CHOICES.map(c => c.value)) {
          const matches = STYLE_CHOICES.filter(s => styleOf(applyStyle({pattern, hand, towardLight}, s.value)) === s.value);
          expect(matches).toHaveLength(4);
          const shown = STYLE_CHOICES.filter(s => (s.pattern === null || s.pattern === pattern) && s.hand === hand && s.towardLight === towardLight);
          expect(shown.length).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('is always tappable: it applies to every pattern, with or without a fade', () => {
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const fade of FADE_SHAPE_CHOICES.map(c => c.value)) {
        expect(toneRowApplies(pattern, 'style', fade)).toBe(true);
      }
    }
  });

  it('is remembered through the rows it set, so Repeat tone fills with them', () => {
    const before = recallSettings();
    rememberSettings(busy);
    rememberSettings(applyStyle(recallSettings(), 'loosePen'));
    const recalled = recallSettings();
    expect(recalled).toEqual({...busy, pattern: 'along', hand: 'loose', towardLight: 'breaksUp'});
    expect(wasPicked()).toBe(true);
    expect(toneOptionsOf(recalled)).toEqual({
      pattern: 'along',
      angle: 135,
      density: 70,
      size: 'coarse',
      fade: {shape: 'lit', direction: 'upLeft', toward: 'middle', to: 20},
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

describe('Strokes, the seventh pattern of Edge tone (TASK-0020)', () => {
  it('offers Strokes in the Edge tone list after the six of Tone fill, and not in PATTERN_CHOICES', () => {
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

  it('has button id 102, and index.js registers three items in notes: Tone fill, Repeat tone, Edge tone', () => {
    expect(BUTTON_EDGE_TONE).toBe(102);
    const index = readFileSync(join(__dirname, '..', 'index.js'), 'utf8');
    const items = [...index.matchAll(/registerButton\(2, \['NOTE'\], \{\s*id: (\w+),\s*name: '([^']+)',\s*icon,\s*editDataTypes: \[0, 5\],\s*showType: 1,/g)].map(m => [m[1], m[2]]);
    expect(items).toEqual([
      ['BUTTON_TONE_FILL', 'Tone fill'],
      ['BUTTON_REPEAT_TONE', 'Repeat tone'],
      ['BUTTON_EDGE_TONE', 'Edge tone'],
    ]);
    expect(SCREEN_TITLES).toEqual({fill: 'Tone fill', edge: 'Edge tone'});
  });

  it('has the rows Tone, Side, Width, Close gaps, Old tone and Layer, and no Fade or Inner shapes row', () => {
    expect(EDGE_MAIN_ROWS).toEqual(['tone', 'side', 'width', 'closeGaps', 'oldTone', 'layer']);
    expect(EDGE_ROW_NAMES).toEqual({side: 'Side', width: 'Width'});
    expect(Object.keys(EDGE_ROW_DESCRIPTIONS)).not.toContain('fade');
    expect(Object.keys(EDGE_ROW_DESCRIPTIONS)).not.toContain('inner');
    // Tone fill's rows stay as they were.
    expect(MAIN_ROWS).toEqual(['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer']);
  });

  it('offers the eight arrows of the Fade page with Both in the middle, and starts on Both', () => {
    expect(SIDE_PAD.map(row => row.map(c => c.arrow))).toEqual([
      ['↖', '↑', '↗'],
      ['←', 'Both', '→'],
      ['↙', '↓', '↘'],
    ]);
    expect(SIDE_PAD[1][1]).toEqual({value: 'both', arrow: BOTH_LABEL, label: 'Both'});
    const arrows = SIDE_PAD.flat().filter(c => c.value !== 'both');
    expect(arrows).toEqual(FADE_PAD.flat().filter(c => c !== null));
    expect(arrows).toHaveLength(8);
    expect(DEFAULT_EDGE_SETTINGS.side).toBe('both');
    expect(sideWords('both')).toBe('Both');
    expect(sideWords('upLeft')).toBe('↖ Top left');
  });

  it('offers Narrow, Medium and Wide (30, 60 and 120 px), and starts on Medium', () => {
    expect(EDGE_WIDTH_CHOICES).toEqual([
      {value: 'narrow', label: 'Narrow'},
      {value: 'medium', label: 'Medium'},
      {value: 'wide', label: 'Wide'},
    ]);
    expect(EDGE_WIDTH_CHOICES.map(c => EDGE_WIDTH_PX[c.value])).toEqual([30, 60, 120]);
    expect(DEFAULT_EDGE_SETTINGS).toEqual({side: 'both', width: 'medium', strokes: false});
  });

  it('keeps every text within 85 characters; Side and Width say what the note says; Pattern names Strokes', () => {
    for (const [row, text] of Object.entries(EDGE_ROW_DESCRIPTIONS)) {
      expect([row, text.length <= ROW_DESCRIPTION_MAX]).toEqual([row, true]);
    }
    expect(EDGE_ROW_DESCRIPTIONS.side).toBe('The tone goes to the side of each line that the arrow points to.');
    expect(EDGE_ROW_DESCRIPTIONS.width).toBe('How far the tone reaches from the line.');
    expect(EDGE_ROW_DESCRIPTIONS.pattern).toMatch(/\bStrokes\b/);
    for (const c of EDGE_PATTERN_CHOICES) {
      expect(EDGE_ROW_DESCRIPTIONS.pattern).toContain(c.label);
    }
    expect(EMPTY_BAND_MESSAGE.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    expect(EDGE_REPEAT_ROW_NAME.length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    // The texts that are untrue for Edge tone differ from Tone fill's; the others are Tone fill's own.
    expect(EDGE_ROW_DESCRIPTIONS.oldTone).not.toBe(ROW_DESCRIPTIONS.oldTone);
    expect(EDGE_ROW_DESCRIPTIONS.closeGaps).not.toBe(ROW_DESCRIPTIONS.closeGaps);
    expect(EDGE_ROW_DESCRIPTIONS.style).not.toMatch(/Fade/);
    expect(EDGE_ROW_DESCRIPTIONS.angle).not.toMatch(/walls/);
    for (const row of ['tone', 'layer', 'density', 'size', 'hand', 'towardLight', 'shade'] as const) {
      expect(EDGE_ROW_DESCRIPTIONS[row]).toBe(ROW_DESCRIPTIONS[row]);
    }
    expect(rowDescription('edge', 'side')).toBe(EDGE_ROW_DESCRIPTIONS.side);
    expect(rowDescription('edge', 'pattern')).toBe(EDGE_ROW_DESCRIPTIONS.pattern);
    for (const row of Object.keys(ROW_DESCRIPTIONS) as RowKey[]) {
      expect(rowDescription('fill', row)).toBe(ROW_DESCRIPTIONS[row]);
    }
  });

  it('greys the Tone page rows as Tone fill does with a fade on; for Strokes, Angle and "Toward the light"', () => {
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
    // Tone fill keeps its own rule, with its own fade.
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      for (const fade of FADE_SHAPE_CHOICES.map(c => c.value)) {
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
    // A style that sets a pattern leaves Strokes; Plain keeps it.
    const rows = {pattern: 'lines' as Pattern, hand: 'loose' as const, towardLight: 'breaksUp' as const};
    expect(applyEdgeStyle(rows, true, 'cleanLines')).toEqual({settings: {pattern: 'lines', hand: 'steady', towardLight: 'breaksUp'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'etching')).toEqual({settings: {pattern: 'layered', hand: 'steady', towardLight: 'stops'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'loosePen')).toEqual({settings: {pattern: 'along', hand: 'loose', towardLight: 'breaksUp'}, strokes: false});
    expect(applyEdgeStyle(rows, true, 'plain')).toEqual({settings: {pattern: 'lines', hand: 'even', towardLight: 'stops'}, strokes: true});
    expect(applyEdgeStyle(rows, false, 'plain').strokes).toBe(false);
    // The Style row shows Plain for Strokes with Hand Even and Stops, and no style otherwise.
    expect(styleOf({pattern: 'strokes', hand: 'even', towardLight: 'stops'})).toBe('plain');
    expect(styleOf({pattern: 'strokes', hand: 'steady', towardLight: 'breaksUp'})).toBeNull();
  });

  it('remembers Side, Width and Strokes for Edge tone alone, and counts a change as use of Edge tone', () => {
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      expect(fresh.recallEdgeSettings()).toEqual(fresh.DEFAULT_EDGE_SETTINGS);
      expect(fresh.lastUsedKind()).toBeNull();
      fresh.rememberEdgeSettings({side: 'upLeft', width: 'wide', strokes: true});
      expect(fresh.recallEdgeSettings()).toEqual({side: 'upLeft', width: 'wide', strokes: true});
      expect(fresh.lastUsedKind()).toBe('edge');
      // Tone fill's shared settings are untouched, and its pattern is never Strokes.
      expect(fresh.recallSettings()).toEqual(fresh.DEFAULT_SETTINGS);
      // A copy is handed out.
      const e = fresh.recallEdgeSettings();
      e.side = 'down';
      expect(fresh.recallEdgeSettings().side).toBe('upLeft');
    });
  });

  it('repeats the screen used last: a change on a screen or a fill counts', () => {
    jest.isolateModules(() => {
      const fresh: typeof import('../src/plan') = require('../src/plan');
      const repeat = () => fresh.openingFor(BUTTON_REPEAT_TONE, fresh.lastUsedKind());
      expect(repeat()).toEqual({kind: 'fill', mode: 'settings', note: NOT_PICKED_NOTE});
      // A shared setting changed on the Edge tone screen.
      fresh.rememberSettings({...fresh.DEFAULT_SETTINGS, density: 50}, 'edge');
      expect(repeat()).toEqual({kind: 'edge', mode: 'repeat', note: null});
      // A fill with Tone fill.
      fresh.markPicked('fill');
      expect(repeat()).toEqual({kind: 'fill', mode: 'repeat', note: null});
      // Edge tone's own setting.
      fresh.rememberEdgeSettings(fresh.DEFAULT_EDGE_SETTINGS);
      expect(repeat()).toEqual({kind: 'edge', mode: 'repeat', note: null});
      // A change on the Tone fill screen.
      fresh.rememberSettings(fresh.DEFAULT_SETTINGS);
      expect(repeat()).toEqual({kind: 'fill', mode: 'repeat', note: null});
      expect(fresh.wasPicked()).toBe(true);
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
    const report: FillReport = {requested: 5, drawn: 5, removed: 0, removeFailed: null, reloaded: false, layerName: 'Tone', layerCreated: false, makeMs: 0, insertMs: 0, totalMs: 0, error: null};
    expect(fillMessage(report, 'strokes')).toMatch(/^Drew 5 strokes on the layer "Tone"\./);
  });

  it('says so and keeps Fill off when no tone lands on the chosen side', () => {
    // A level line with the arrow along it: the band is empty, not nothing (TASK-0019).
    const empty = bandOf([level], 'right');
    expect(empty.areaPx).toBe(0);
    expect(edgeLines(empty, tone('lines'))).toEqual([]);
    expect(edgeCostLine(empty, 0, 'lines')).toEqual({text: EMPTY_BAND_MESSAGE, canFill: false});
    const below = bandOf([level], 'down');
    const count = drawnElements(edgeLines(below, tone('lines'))).length;
    expect(count).toBeGreaterThan(0);
    expect(edgeCostLine(below, count, 'lines')).toEqual(costLine(count, 'lines'));
    expect(edgeCostLine(below, count, 'strokes').text).toMatch(/strokes, about/);
  });

  it('lets the Repeat tone page fill open lines after Edge tone, and stop with the empty-band message', () => {
    const layers = [{name: 'Tone', layerId: 1}];
    const base = {busy: false, message: '', layers, marksError: null, layerFound: true};
    const open: EdgeRead = {result: findEdgeBand([sLine], PAGE, {light: 'right', shadow: 'form', width: 'medium', closeGaps: 'off'})};
    expect(repeatState({...base, inside: open, cost: {text: '59 lines, about 7 seconds', canFill: true}})).toEqual({kind: 'ready'});
    const empty = bandOf([level], 'right');
    expect(repeatState({...base, inside: {result: {ok: true, band: empty}}, cost: edgeCostLine(empty, 0, 'lines')})).toEqual({kind: 'stopped', message: EMPTY_BAND_MESSAGE});
    expect(repeatState({...base, inside: {result: {ok: false, reason: 'nothing'}}, cost: null})).toEqual({kind: 'stopped', message: NOTHING_MESSAGE});
  });

  it('shows Strokes on the Tone row without an angle, and Side and Width on the Repeat tone page', () => {
    const s = {...DEFAULT_SETTINGS, pattern: 'dots' as Pattern};
    expect(edgeToneSummary(s, true).map(v => [v.name, v.value])).toEqual([
      ['Pattern', 'Strokes'],
      ['Density', '30 %'],
      ['Size', 'Medium'],
      ['Shade', 'Black'],
    ]);
    expect(edgeToneSummary({...s, pattern: 'lines', towardLight: 'breaksUp'}, false).map(v => v.name)).toEqual(['Pattern', 'Angle', 'Density', 'Size', 'Toward the light', 'Shade']);
    expect(edgeSummary({side: 'upLeft', width: 'wide'})).toEqual([
      {name: 'Side', value: '↖ Top left'},
      {name: 'Width', value: 'Wide'},
    ]);
  });

  it('hands the band maths the choices: white tone stops at the ink, and the band is its own fade', () => {
    expect(edgeOptionsOf({side: 'left', width: 'narrow', closeGaps: 'small', shade: 0})).toEqual({light: 'left', shadow: 'form', width: 'narrow', closeGaps: 'small', underInk: true});
    expect(edgeOptionsOf({side: 'both', width: 'wide', closeGaps: 'off', shade: WHITE_SHADE}).underInk).toBe(false);
    expect(tone('strokes')).toEqual({pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE, hand: 'even', towardLight: 'stops'});
  });

  it('draws the sample beside a level line along its top, below it, at the chosen width cut to the sample', () => {
    const sample = sampleRegion(780);
    for (const width of EDGE_WIDTH_CHOICES.map(c => c.value)) {
      const band = edgeSampleBand(sample, width) as EdgeBand;
      expect(band.bounds.top).toBe(0);
      expect(band.bounds.left).toBe(0);
      expect(band.bounds.right).toBe(780);
      expect(band.bounds.bottom).toBe(Math.min(EDGE_WIDTH_PX[width], SAMPLE_HEIGHT_PX));
      expect(edgeLines(band, tone('strokes')).length).toBeGreaterThan(0);
    }
  });

  it('removes old tone near the band with Replace, with the same slack and rule as Tone fill', () => {
    // The S-line with the arrow right: old tone on its right is removed, tone on its left stays, the line itself stays.
    const band = bandOf([sLine], 'right');
    const tagged = (n: number, a: {x: number; y: number}, b: {x: number; y: number}) => ({type: 700, layerNum: 1, numInPage: n, userData: TONE_TAG, geometry: {type: 'straightLine', points: [a, b]}});
    // At the top of the S the line runs straight down at x = 400, so the right side is x > 400.
    const right = tagged(1, {x: 410, y: 205}, {x: 430, y: 205});
    const left = tagged(2, {x: 370, y: 205}, {x: 390, y: 205});
    const userLine = {type: 700, layerNum: 1, numInPage: 3, geometry: {type: 'straightLine', points: [{x: 410, y: 206}, {x: 430, y: 206}]}};
    expect(toneElementsToRemove([right, left, userLine], 1, band, replaceRule([0], 1))).toEqual([1, 3]);
    expect(toneElementsToRemove([right, left, userLine], 1, band, replaceRule([1], 1))).toEqual([1]);
    // The slack is REMOVE_SLACK_CELLS cells past the band's edge, as for Tone fill's region.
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

  it('lays its seven patterns out four to a row, so its Tone page has two rows of pattern buttons as Tone fill has', () => {
    expect([MAX_CHOICES_IN_ONE_ROW, CHOICES_PER_ROW, EDGE_PATTERN_PER_ROW]).toEqual([4, 3, 4]);
    expect(choicesPerRow('edge', 'pattern')).toBe(4);
    expect(choiceRows(EDGE_PATTERN_CHOICES.map(c => c.label), choicesPerRow('edge', 'pattern'))).toEqual([
      ['Lines', 'Crossed', 'Dots', 'Solid'],
      ['Along', 'Layered', 'Strokes'],
    ]);
    // Tone fill's Pattern row stays three to a row, and every other row of both screens too.
    expect(choicesPerRow('fill', 'pattern')).toBe(3);
    expect(choiceRows(PATTERN_CHOICES.map(c => c.label), choicesPerRow('fill', 'pattern'))).toEqual([
      ['Lines', 'Crossed', 'Dots'],
      ['Solid', 'Along', 'Layered'],
    ]);
    for (const row of ['style', 'angle', 'size', 'hand', 'closeGaps', 'oldTone', 'side', 'width'] as const) {
      expect(choicesPerRow('edge', row)).toBe(3);
    }
    // Up to four choices always sit in one row.
    expect(choiceRows(STYLE_CHOICES.map(c => c.label), choicesPerRow('edge', 'pattern'))).toEqual([STYLE_CHOICES.map(c => c.label)]);
    expect(choiceRows(FADE_SHAPE_CHOICES.map(c => c.value))).toHaveLength(2);
  });
});
