/** What the band under the title bar says (TASK-0092, "What the band says"): each case of mainBand, and subBand. */
import {MARGIN} from '../src/Look';
import {
  ROW_MARGIN,
  SHAPES_ONLY_MESSAGE,
  SLEEP_NOTICE,
  WORKING_OUT_TEXT,
  foundLine,
  mainBand,
  FILL_FAILED_TEXT,
  progressBar,
  subBand,
  type BandState,
  type FillState,
  type InsideRead,
} from '../src/plan';
import {findInside} from '../src/tone';

const square = [
  {x: 100, y: 100},
  {x: 520, y: 100},
  {x: 520, y: 400},
  {x: 100, y: 400},
  {x: 100, y: 100},
];
const read = (points: {x: number; y: number}[]): InsideRead => ({result: findInside([{points, widthPx: 4}], {width: 1920, height: 2560}, {closeGaps: 'off', inner: 'fill'})});
const FOUND = read(square);
const GAP = read(square.slice(0, 3));
const ready = (text: string, canFill: boolean = true) => ({state: 'ready', cost: {text, canFill}}) as FillState;
const NOTICES = ['1 line unread.', SHAPES_ONLY_MESSAGE, 'One more.'];
const WARNING = 'This cannot be undone.';
const state = (patch: Partial<BandState> = {}): BandState => ({running: null, message: '', found: FOUND, noLayers: null, fill: ready('1119 lines, about 20 seconds'), notices: [null, null, null], warning: null, ...patch});
const everything: Partial<BandState> = {message: 'The tone was not drawn.', found: GAP, noLayers: 'No layers.', notices: NOTICES, warning: WARNING};

describe('1. a fill runs', () => {
  it('shows the step and the squares, and nothing else', () => {
    expect(mainBand(state({...everything, running: {label: 'Drawing 40 lines', share: 0.5, mayFallAsleep: false}}))).toEqual({text: 'Drawing 40 lines', squares: progressBar(0.5)});
    expect(mainBand(state({running: {label: null, share: 0, mayFallAsleep: false}}))).toEqual({text: 'Filling…', squares: progressBar(0)});
  });

  it('has the sleep notice in a second band when the tablet may fall asleep', () => {
    expect(mainBand(state({running: {label: 'Drawing', share: 0, mayFallAsleep: true}})).second).toBe(SLEEP_NOTICE);
  });
});

describe('2. something went wrong', () => {
  it('shows only that, also before anything was read', () => {
    expect(mainBand(state(everything))).toEqual({text: 'The tone was not drawn.'});
    expect(mainBand(state({message: 'No permission.', found: null}))).toEqual({text: 'No permission.'});
  });
});

describe('3. the lasso is still being read', () => {
  it('says so, without notices', () => {
    expect(mainBand(state({found: null, notices: NOTICES, warning: WARNING}))).toEqual({text: 'Reading the selection…'});
  });
});

describe('4. nothing can be filled', () => {
  it('gives the reason and nothing about the cost, each notice on a line of its own', () => {
    expect(foundLine(GAP)).toContain('gap');
    expect(mainBand(state({found: GAP, notices: [NOTICES[0], null, NOTICES[2]]}))).toEqual({text: [foundLine(GAP), NOTICES[0], NOTICES[2]].join('\n')});
    expect(mainBand(state({found: GAP, fill: {state: 'working'}}))).toEqual({text: foundLine(GAP)});
    expect(mainBand(state({found: {error: 'Too large.'}}))).toEqual({text: 'Too large.'});
  });

  it('a note without layers says that, also before the lines are found', () => {
    expect(mainBand(state({noLayers: 'No layers.'}))).toEqual({text: 'No layers.'});
    expect(mainBand(state({noLayers: 'No layers.', found: null}))).toEqual({text: 'No layers.'});
  });
});

describe('5. else what was found and what the fill costs', () => {
  const found = foundLine(FOUND);

  it('is one line, and each notice has a line of its own', () => {
    expect(found).toMatch(/^Found 1 closed area, \d+ × \d+ px\.$/);
    expect(mainBand(state())).toEqual({text: found + ' 1119 lines, about 20 seconds.'});
    expect(mainBand(state({notices: NOTICES})).text).toBe([found + ' 1119 lines, about 20 seconds.', ...NOTICES].join('\n'));
  });

  it('keeps the warning apart, so it can stand above the rest with its triangle (TASK-0110)', () => {
    expect(mainBand(state({warning: WARNING, notices: [NOTICES[0]]}))).toEqual({text: found + ' 1119 lines, about 20 seconds.\n' + NOTICES[0], warning: WARNING});
    expect(mainBand(state({found: GAP, warning: WARNING}))).toEqual({text: foundLine(GAP), warning: WARNING});
  });

  it('says that the tone is being worked out, or why there is no mark', () => {
    expect(mainBand(state({fill: {state: 'working'}})).text).toBe(found + ' ' + WORKING_OUT_TEXT);
    expect(mainBand(state({fill: ready('No marks fit.', false)})).text).toBe(found + ' No marks fit.');
    expect(mainBand(state({fill: {state: 'error', error: 'Nothing casts a shadow.'}})).text).toBe(found + ' Nothing casts a shadow.');
    expect(mainBand(state({fill: {state: 'none'}})).text).toBe(found);
  });
});

describe('the band of the Tone, Shading and Shadow pages', () => {
  it('says what the fill costs, that it is being worked out, or why there is nothing', () => {
    expect(subBand(ready('45 lines, about 6 seconds'), FOUND)).toBe('This fill: 45 lines, about 6 seconds');
    expect(subBand({state: 'working'}, FOUND)).toBe(WORKING_OUT_TEXT);
    expect(subBand({state: 'none'}, GAP)).toBe(foundLine(GAP));
    expect(subBand({state: 'none'}, null)).toBe('Reading the selection…');
  });
});

it('the rows keep the margin of the shared look', () => {
  expect(ROW_MARGIN).toBe(MARGIN);
});

describe('the words of a failed fill whose dialog could not be shown (TASK-0120)', () => {
  it('are the warning at the top, over the undo warning, also while the selection is read and over another message', () => {
    expect(mainBand(state({unfinished: FILL_FAILED_TEXT, warning: WARNING, found: GAP})).warning).toBe(FILL_FAILED_TEXT + '\n' + WARNING);
    expect(mainBand(state({unfinished: FILL_FAILED_TEXT, found: null}))).toEqual({text: 'Reading the selection…', warning: FILL_FAILED_TEXT});
    expect(mainBand(state({unfinished: FILL_FAILED_TEXT, message: 'No permission.'}))).toEqual({text: 'No permission.', warning: FILL_FAILED_TEXT});
  });

  it('do not show during a fill', () => {
    expect(mainBand(state({unfinished: FILL_FAILED_TEXT, running: {label: 'Drawing', share: 0, mayFallAsleep: false}})).warning).toBeUndefined();
  });
});
