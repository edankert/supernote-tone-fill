/**
 * The words and pictures of the help page, "Tone Fill Help" (TASK-0093). A word in quotes is a word of the screens, taken
 * from the constant that the screen shows. The tone in the pictures is what the plugin's own maths gives for a small made-up
 * outline. It is stored in `helpTone.ts`, so nothing is worked out on the tablet and the page opens at once (TASK-0098).
 * Coordinates are screen units from a picture's top left.
 * @format
 */

import type {HelpLine, HelpPicture, HelpPoint, HelpTopic} from './HelpPage';
import {HELP_TONE, type HelpToneName} from './helpTone';
import {
  CLOSE_GAPS_CHOICES,
  EDGE_ROW_NAMES,
  FILL_WORD,
  INNER_CHOICES,
  LASSO_NAMES,
  LIGHT_ROW_NAME,
  OLD_TONE_CHOICES,
  ROW_NAMES,
  SCREEN_TITLES,
  SHADING_CHOICES,
  SHADOW_CHOICES,
} from './plan';
import type {InnerShapes} from './tone';

export const HELP_TITLE = 'Tone Fill Help';

/** The size of every picture. */
export const PICTURE_WIDTH = 220;
export const PICTURE_HEIGHT = 160;

const at = (x: number, y: number): HelpPoint => ({x, y});
/** The pieces of a path through these points; a closed one ends where it began. */
const path = (points: HelpPoint[], tone: HelpLine['tone'], closed: boolean = true): HelpLine[] =>
  points.slice(0, closed ? points.length : -1).map((a, i) => ({a, b: points[(i + 1) % points.length], tone}));

const circle = (x: number, y: number, r: number, pieces: number): HelpPoint[] =>
  Array.from({length: pieces}, (_, k) => at(x + r * Math.cos((2 * Math.PI * k) / pieces), y + r * Math.sin((2 * Math.PI * k) / pieces)));

/** The stored tone of a picture as lines. */
function toneOf(name: HelpToneName): HelpLine[] {
  const v = HELP_TONE[name];
  return Array.from({length: v.length / 4}, (_, i) => ({a: at(v[4 * i], v[4 * i + 1]), b: at(v[4 * i + 2], v[4 * i + 3]), tone: 'guide'}));
}

const picture = (lines: HelpLine[]): HelpPicture => ({width: PICTURE_WIDTH, height: PICTURE_HEIGHT, lines});

/** The outlines with tone; the test that works out the stored tone uses them too. */
export const SHAPE = [at(46, 34), at(120, 20), at(182, 48), at(170, 118), at(108, 142), at(40, 112)];
const LASSO = [at(26, 22), at(122, 6), at(204, 40), at(190, 134), at(108, 156), at(16, 124)];
export const BENT = [at(46, 36), at(88, 62), at(104, 96), at(140, 116), at(184, 118)];
const BENT_LASSO = [at(30, 22), at(100, 34), at(128, 86), at(202, 100), at(196, 140), at(112, 136), at(70, 96), at(26, 56)];
export const ROUND = circle(110, 80, 62, 28);
export const OUTER = [at(20, 14), at(200, 14), at(200, 146), at(20, 146)];
export const INNER_CIRCLE = circle(110, 80, 36, 24);

const word = <T,>(choices: {value: T; label: string}[], value: T) => choices.find(c => c.value === value)!.label;

function makeTopics(): HelpTopic[] {
  const shapes = (inner: InnerShapes): HelpPicture => picture([...toneOf(inner), ...path(OUTER, 'ink'), ...path(INNER_CIRCLE, 'ink')]);
  return [
    {
      name: 'Fill a shape with tone',
      figures: [{picture: picture([...path(SHAPE, 'ink'), ...path(LASSO, 'lasso')])}, {picture: picture([...toneOf('shape'), ...path(SHAPE, 'ink')])}],
      steps: [
        'Draw a closed outline.',
        'Select it with the lasso.',
        `Tap "${LASSO_NAMES.fill}" in the lasso menu. It can be behind "⋯".`,
        `Change the settings if you like, then tap "${FILL_WORD}".`,
      ],
    },
    {
      name: 'Put tone beside a line',
      figures: [{picture: picture([...path(BENT, 'ink', false), ...path(BENT_LASSO, 'lasso')])}, {picture: picture([...toneOf('edge'), ...path(BENT, 'ink', false)])}],
      steps: [
        'Draw one or more lines. They need not close.',
        `Select them with the lasso and tap "${LASSO_NAMES.edge}".`,
        `Tap "${EDGE_ROW_NAMES.shadow}" and choose where the light comes from.`,
        `Choose "${word(SHADOW_CHOICES, 'form')}" for the shaded side of a shape, or "${word(SHADOW_CHOICES, 'cast')}" for the shadow a line throws.`,
        `Tap "${FILL_WORD}".`,
      ],
    },
    {
      name: 'See the tone before you fill',
      steps: ['The left box shows all of it. The right box shows a piece at its real size.', 'Drag the frame in the left box to see another piece.', 'Tap twice on the right box to go back to the first piece.'],
    },
    {
      name: 'Shade a shape',
      figures: (['flat', 'form'] as const).map(shading => ({picture: picture([...toneOf(shading), ...path(ROUND, 'ink')]), text: word(SHADING_CHOICES, shading)})),
      steps: [
        `On "${SCREEN_TITLES.fill}", tap "${ROW_NAMES.fade}".`,
        `Choose "${word(SHADING_CHOICES, 'flat')}" for one flat surface, or "${word(SHADING_CHOICES, 'form')}" to follow the outline.`,
        `Tap an arrow at "${LIGHT_ROW_NAME}" to choose where the light comes from.`,
      ],
    },
    {
      name: 'Shapes inside the outline',
      figures: [
        {picture: shapes('fill'), text: `"${word(INNER_CHOICES, 'fill')}": the tone runs under the inner shapes.`},
        {picture: shapes('skip'), text: `"${word(INNER_CHOICES, 'skip')}": the inner shapes stay empty.`},
        {picture: shapes('each'), text: `"${word(INNER_CHOICES, 'each')}": every closed area gets its own tone.`},
      ],
    },
    {
      name: 'When the outline has a gap',
      steps: [
        `Set "${ROW_NAMES.closeGaps}" to "${word(CLOSE_GAPS_CHOICES, 'small')}" or "${word(CLOSE_GAPS_CHOICES, 'large')}".`,
        'If that does not help, close the gap with the pen and select the outline again.',
      ],
    },
    {
      name: 'Change or remove tone',
      steps: [
        `To change it, select the same outline and fill again. "${word(OLD_TONE_CHOICES, 'replace')}" removes the old tone.`,
        "To remove it, tap the Supernote's undo right after the fill until it is gone.",
        `After a "${word(OLD_TONE_CHOICES, 'replace')}", keep tapping undo until the old tone is back.`,
        "An outline on the tone's own layer: replacing its tone can't be undone.",
        'To hide the tone, hide its layer in the Layers panel.',
      ],
    },
  ];
}

let made: HelpTopic[] | null = null;

/** The topics, made at the first call and kept. */
export function helpTopics(): HelpTopic[] {
  made = made ?? makeTopics();
  return made;
}

/** The same topics with empty pictures of the same size: quick to draw, and nothing moves when the lines come. */
export const withoutLines = (topics: HelpTopic[]): HelpTopic[] =>
  topics.map(t => ({...t, figures: t.figures?.map(f => ({...f, picture: {...f.picture, lines: []}}))}));
