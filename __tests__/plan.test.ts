import {
  ANGLE_CHOICES,
  BACKGROUND_LAYER_ID,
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
  INNER_CHOICES,
  MAIN_ROWS,
  MAX_MARKS,
  NOTHING_MESSAGE,
  NO_LAYERS_MESSAGE,
  OLD_TONE_CHOICES,
  OPEN_MESSAGE,
  PATTERN_CHOICES,
  PROGRESS_BLOCKS,
  ROW_DESCRIPTIONS,
  ROW_DESCRIPTION_MAX,
  ROW_NAMES,
  SAMPLE_CAPTION,
  SAMPLE_HEIGHT_PX,
  SAMPLE_WIDTH_PX,
  SECONDS_PER_MARK,
  SHADE_CHOICES,
  SIZE_CHOICES,
  TONE_LAYER_NAME,
  TONE_PAGE_ROWS,
  aboutTime,
  directionWords,
  closesAfterFill,
  costLine,
  fadeOf,
  fadeRowApplies,
  fadeSummary,
  fillMessage,
  foundSentence,
  freshLayerName,
  isNoteFile,
  lastFillSentence,
  layerChoiceFor,
  layersTopFirst,
  layersVerdict,
  nearRegion,
  oppositeDirection,
  padArrowOn,
  penWidthFor,
  pickableLayers,
  progressBar,
  recallLastFill,
  recallSettings,
  rememberLastFill,
  rememberSettings,
  resolveLayerChoice,
  sampleBar,
  sampleRegion,
  showsMoreBelow,
  stepDensity,
  stepFadeTo,
  stepLabel,
  toneElementsToRemove,
  toneSummary,
  type DescribedRowKey,
  type FillReport,
  type RowKey,
  type ToneSettings,
} from '../src/plan';
import {TONE_CELL, inRegion, toneMarks, type Angle, type Fade, type FadeDirection, type FadeShape, type Pattern, type Region} from '../src/tone';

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
      pattern: 'Lines, crossed lines, or dots as in printed manga tone. Dots take the longest.',
      angle: 'The direction of the lines, or of the rows of dots.',
      density: 'How much of the area is covered with ink. A higher number gives a darker tone.',
      size: 'Fine: thin lines or small dots, close together. Coarse: bold ones, further apart.',
      shade: 'The pen shade of the tone. Black prints strongest; light grey is the softest.',
      closeGaps: 'Bridges small gaps in the outline, so the tone does not leak out through them.',
      inner: 'Fill: tone everything inside. Skip: leave closed shapes inside the outline empty.',
      oldTone: 'Replace: tone already inside this outline is removed. Keep: the new tone is added.',
      layer: 'The tone goes on this layer. Move it below your drawing in the Layers panel.',
    });
  });
  it('keeps every text to one line on the device, at most 85 characters', () => {
    expect(ROW_DESCRIPTION_MAX).toBe(85);
    for (const key of Object.keys(ROW_DESCRIPTIONS) as DescribedRowKey[]) {
      expect(ROW_DESCRIPTIONS[key].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
      expect(ROW_DESCRIPTIONS[key]).not.toMatch(/shape tool/i);
    }
  });
  it('lists the six rows of the main screen and the five rows of the Tone page, each with a name and a text', () => {
    expect(MAIN_ROWS).toEqual(['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer']);
    expect(MAIN_ROWS.map(k => ROW_NAMES[k])).toEqual(['Tone', 'Fade', 'Close gaps', 'Inner shapes', 'Old tone', 'Layer']);
    expect(TONE_PAGE_ROWS).toEqual(['pattern', 'angle', 'density', 'size', 'shade']);
    expect(TONE_PAGE_ROWS.map(k => ROW_NAMES[k])).toEqual(['Pattern', 'Angle', 'Density', 'Size', 'Shade']);
    // The Tone and Fade rows show their settings under their name, so they have no text.
    expect(Object.keys(ROW_DESCRIPTIONS).sort()).toEqual([...MAIN_ROWS, ...TONE_PAGE_ROWS].filter(k => k !== 'tone' && k !== 'fade').sort());
    expect(Object.keys(ROW_NAMES).sort()).toEqual([...MAIN_ROWS, ...TONE_PAGE_ROWS].sort() as RowKey[]);
  });
});

describe('the choices', () => {
  it('offers the choices of the table, with the labels the screen shows', () => {
    expect(PATTERN_CHOICES.map(c => c.label)).toEqual(['Lines', 'Crossed', 'Dots']);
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
    ]);
    expect(CLOSE_GAPS_CHOICES.map(c => c.value)).toEqual(['off', 'small', 'large']);
    expect(INNER_CHOICES.map(c => c.label)).toEqual(['Fill', 'Skip']);
    expect(OLD_TONE_CHOICES.map(c => c.label)).toEqual(['Replace', 'Keep']);
  });
  it('starts on Lines, 45°, 30 %, Medium, Black, no fade, gaps off, Fill, Replace and the Tone layer', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      pattern: 'lines',
      angle: 45,
      density: 30,
      size: 'medium',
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
      fadeShape: 'Straight fades toward one side, Mirrored toward two opposite sides, Round all round.',
      fadeDirection: 'The side or corner the tone fades toward. Mirrored fades both ways along this line.',
      fadeToward: 'Mirrored and Round: the tone gets lighter toward the edges, or toward the middle.',
      fadeTo: 'The density where the fade ends. 0 % fades to nothing.',
    });
    for (const key of FADE_ROWS) {
      expect(FADE_ROW_DESCRIPTIONS[key].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
  });

  it('offers four shapes and two ends', () => {
    expect(FADE_SHAPE_CHOICES.map(c => [c.value, c.label])).toEqual([
      ['none', 'None'],
      ['straight', 'Straight'],
      ['mirrored', 'Mirrored'],
      ['round', 'Round'],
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
    expect(all.map(d => directionWords('mirrored', d))).toEqual([
      '↖ ↘ Both ways',
      '↑ ↓ Both ways',
      '↗ ↙ Both ways',
      '← → Both ways',
      '← → Both ways',
      '↗ ↙ Both ways',
      '↑ ↓ Both ways',
      '↖ ↘ Both ways',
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
      {name: 'Direction', value: '↗ ↙ Both ways'},
      {name: 'Fades toward', value: 'Edges'},
      {name: 'Fade to', value: '10 %'},
    ]);
    // The direction is not part of a round fade.
    expect(fadeSummary(settings({fade: 'round', fadeDirection: 'left', fadeToward: 'middle'}))).toEqual([
      {name: 'Shape', value: 'Round'},
      {name: 'Fades toward', value: 'Middle'},
      {name: 'Fade to', value: '0 %'},
    ]);
    // Every shape shows exactly the rows the Fade page lets the user change.
    for (const shape of ['none', 'straight', 'mirrored', 'round'] as FadeShape[]) {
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
    rememberLastFill(null);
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
  it('says how long the last fill took', () => {
    expect(recallLastFill()).toBeNull();
    expect(lastFillSentence(null)).toBeNull();
    rememberLastFill({count: 45, pattern: 'lines', ms: 6800});
    expect(lastFillSentence(recallLastFill())).toBe('Last fill: 45 lines in 6.8 s.');
    expect(lastFillSentence({count: 312, pattern: 'dots', ms: 46_840})).toBe('Last fill: 312 dots in 46.8 s.');
    expect(lastFillSentence({count: 1, pattern: 'crossed', ms: 120})).toBe('Last fill: 1 line in 0.1 s.');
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
  it('counts lines, or dots for the Dots pattern, at 0.15 s a mark', () => {
    expect(SECONDS_PER_MARK).toBe(0.15);
    expect(costLine(45, 'lines')).toEqual({text: '45 lines, about 7 seconds', canFill: true});
    expect(costLine(312, 'dots')).toEqual({text: '312 dots, about 47 seconds', canFill: true});
    expect(costLine(80, 'crossed').text).toBe('80 lines, about 12 seconds');
    expect(costLine(1, 'lines').text).toBe('1 line, about 1 second');
  });
  it('says "about 1 second" under 2 seconds and speaks in minutes from 90 seconds on', () => {
    expect(aboutTime(0.15)).toBe('about 1 second');
    expect(aboutTime(1.95)).toBe('about 1 second');
    expect(aboutTime(2)).toBe('about 2 seconds');
    expect(aboutTime(89)).toBe('about 89 seconds');
    expect(aboutTime(90)).toBe('about 2 minutes');
    expect(costLine(600, 'lines').text).toBe('600 lines, about 2 minutes');
    expect(costLine(3000, 'dots').text).toBe('3000 dots, about 8 minutes');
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
  const line = (numInPage: number, points: {x: number; y: number}[], layerNum = 3, type = 'straightLine') => ({
    type: 700,
    layerNum,
    numInPage,
    geometry: {type, points},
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
  it('keeps lines on other layers, lines partly outside, and shapes that are not straight lines', () => {
    const els = [
      line(1, [{x: 105, y: 105}, {x: 115, y: 115}], 0),
      line(2, [{x: 105, y: 105}, {x: 300, y: 115}]),
      line(3, [{x: 105, y: 105}, {x: 115, y: 115}, {x: 110, y: 105}], 3, 'GEO_polygon'),
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([]);
  });
  it('never removes handwriting, or an element missing what is needed to judge it', () => {
    const els = [
      {type: 0, layerNum: 3, numInPage: 1, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
      {layerNum: 3, numInPage: 2, geometry: null},
      {layerNum: 3, geometry: {type: 'straightLine', points: [{x: 110, y: 110}]}},
      {layerNum: 3, numInPage: 4, geometry: {type: 'straightLine', points: []}},
      {layerNum: 3, numInPage: 5, geometry: {type: 'straightLine', points: null}},
    ];
    expect(toneElementsToRemove(els, 3, region)).toEqual([]);
  });
  it('finds a point in the region or near it, and not beyond the grid', () => {
    expect(nearRegion(region, {x: 110, y: 110}, 0)).toBe(true);
    expect(nearRegion(region, {x: 103, y: 110}, 0)).toBe(false);
    expect(nearRegion(region, {x: 103, y: 110}, 1)).toBe(true);
    expect(nearRegion(region, {x: 50, y: 50})).toBe(false);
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
  it('shows the five settings of the Tone page as named values', () => {
    expect(toneSummary(DEFAULT_SETTINGS)).toEqual([
      {name: 'Pattern', value: 'Lines'},
      {name: 'Angle', value: '45°'},
      {name: 'Density', value: '30 %'},
      {name: 'Size', value: 'Medium'},
      {name: 'Shade', value: 'Black'},
    ]);
    expect(toneSummary({pattern: 'crossed', angle: 135, density: 100, size: 'coarse', shade: 201}).map(v => v.value)).toEqual(['Crossed', '135°', '100 %', 'Coarse', 'Light grey']);
    expect(toneSummary({pattern: 'dots', angle: 0, density: 10, size: 'fine', shade: 157}).map(v => v.value)).toEqual(['Dots', '0°', '10 %', 'Fine', 'Dark grey']);
    expect(toneSummary(DEFAULT_SETTINGS).map(v => v.name)).toEqual(TONE_PAGE_ROWS.map(k => ROW_NAMES[k]));
  });
});

describe('the drawn sample', () => {
  const fadeNone: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};

  it('fills a rectangle of 480 × 160 page pixels, every cell of it', () => {
    expect([SAMPLE_WIDTH_PX, SAMPLE_HEIGHT_PX]).toEqual([480, 160]);
    expect(SAMPLE_CAPTION).toBe('Sample at real size');
    const region = sampleRegion();
    expect(region.cell).toBe(TONE_CELL);
    expect(region.cols * region.cell).toBe(480);
    expect(region.rows * region.cell).toBe(160);
    expect(region.origin).toEqual({x: 0, y: 0});
    expect(region.bounds).toEqual({left: 0, top: 0, right: 480, bottom: 160});
    expect(region.areaPx).toBe(480 * 160);
    expect(region.areas).toBe(1);
    expect(region.cells.length).toBe(region.cols * region.rows);
    expect(region.cells.every(c => c === 1)).toBe(true);
    expect(inRegion(region, {x: 1, y: 1})).toBe(true);
    expect(inRegion(region, {x: 479, y: 159})).toBe(true);
    expect(inRegion(region, {x: 481, y: 80})).toBe(false);
    expect(sampleRegion(10, 6)).toMatchObject({cols: 5, rows: 3, areaPx: 60});
  });

  it('takes the tone maths: the sample holds marks of every pattern, all inside the rectangle', () => {
    const region = sampleRegion();
    for (const pattern of ['lines', 'crossed', 'dots'] as Pattern[]) {
      const marks = toneMarks(region, {pattern, angle: 45, density: 30, size: 'medium', fade: fadeNone});
      expect(marks.length).toBeGreaterThan(10);
      for (const m of marks) {
        for (const end of [m.a, m.b]) {
          expect(end.x).toBeGreaterThanOrEqual(0);
          expect(end.x).toBeLessThanOrEqual(480);
          expect(end.y).toBeGreaterThanOrEqual(0);
          expect(end.y).toBeLessThanOrEqual(160);
        }
      }
    }
  });

  it('stays light enough to draw: at most 2000 marks with the settings that give the most', () => {
    // The most marks come from fine crossed lines at 100 %, cut in two by a mirrored fade toward the middle: 1455 of them.
    const region = sampleRegion();
    let most = 0;
    for (const angle of [0, 45] as Angle[]) {
      for (const direction of ['down', 'right', 'downRight', 'upRight'] as FadeDirection[]) {
        most = Math.max(most, toneMarks(region, {pattern: 'crossed', angle, density: 100, size: 'fine', fade: {shape: 'mirrored', direction, toward: 'middle', to: 0}}).length);
      }
      most = Math.max(most, toneMarks(region, {pattern: 'crossed', angle, density: 100, size: 'fine', fade: {shape: 'round', direction: 'down', toward: 'middle', to: 0}}).length);
      most = Math.max(most, toneMarks(region, {pattern: 'dots', angle, density: 30, size: 'fine', fade: fadeNone}).length);
    }
    expect(most).toBeGreaterThan(700);
    expect(most).toBeLessThanOrEqual(2000);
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
