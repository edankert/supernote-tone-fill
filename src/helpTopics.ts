/**
 * The words and pictures of the help page, "Tone Fill Help" (TASK-0093). A word in quotes is a word of the screens, taken
 * from the constant that the screen shows. The tone in the pictures comes from the plugin's own maths on a small made-up
 * outline. It is worked out once, when the page is first opened, and never when the plugin loads. Coordinates are screen
 * units from a picture's top left.
 * @format
 */

import type {HelpLine, HelpPicture, HelpPoint, HelpTopic} from './HelpPage';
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
  fadeOf,
} from './plan';
import {edgeMarks, findEdgeBand, findInside, toneMarks, type Fade, type InnerShapes, type OutlineStroke, type ToneMark} from './tone';

export const HELP_TITLE = 'Tone Fill Help';

/** A picture's outline is worked on as page pixels this many times the picture's units, so the tone's lines lie apart. */
export const PICTURE_SCALE = 2;
const WIDTH = 220;
const HEIGHT = 160;
/** How wide the made-up lines are on the page, in page pixels. */
const INK_PX = 4;
const PAGE = {width: WIDTH * PICTURE_SCALE, height: HEIGHT * PICTURE_SCALE};
/** The fade of a picture without shading. */
const EVEN: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};

const at = (x: number, y: number): HelpPoint => ({x, y});
/** The pieces of a path through these points; a closed one ends where it began. */
const path = (points: HelpPoint[], tone: HelpLine['tone'], closed: boolean = true): HelpLine[] =>
  points.slice(0, closed ? points.length : -1).map((a, i) => ({a, b: points[(i + 1) % points.length], tone}));

const circle = (x: number, y: number, r: number, pieces: number): HelpPoint[] =>
  Array.from({length: pieces}, (_, k) => at(x + r * Math.cos((2 * Math.PI * k) / pieces), y + r * Math.sin((2 * Math.PI * k) / pieces)));

/** A drawn line as the tone maths takes it from the lasso. */
const stroke = (points: HelpPoint[], closed: boolean = true): OutlineStroke => ({
  points: (closed ? [...points, points[0]] : points).map(p => at(p.x * PICTURE_SCALE, p.y * PICTURE_SCALE)),
  widthPx: INK_PX,
});

const toLines = (marks: ToneMark[]): HelpLine[] =>
  marks.map(m => ({a: at(m.a.x / PICTURE_SCALE, m.a.y / PICTURE_SCALE), b: at(m.b.x / PICTURE_SCALE, m.b.y / PICTURE_SCALE), tone: 'guide'}));

/** The tone a fill would put inside these outlines. */
function inside(outlines: HelpPoint[][], inner: InnerShapes, fade: Fade, density: number): HelpLine[] {
  const found = findInside(
    outlines.map(o => stroke(o)),
    PAGE,
    {closeGaps: 'off', inner},
  );
  return found.ok ? toLines(toneMarks(found.region, {pattern: 'lines', angle: 45, density, size: 'medium', fade})) : [];
}

const picture = (lines: HelpLine[]): HelpPicture => ({width: WIDTH, height: HEIGHT, lines});

const SHAPE = [at(46, 34), at(120, 20), at(182, 48), at(170, 118), at(108, 142), at(40, 112)];
const LASSO = [at(26, 22), at(122, 6), at(204, 40), at(190, 134), at(108, 156), at(16, 124)];
const BENT = [at(46, 36), at(88, 62), at(104, 96), at(140, 116), at(184, 118)];
const BENT_LASSO = [at(30, 22), at(100, 34), at(128, 86), at(202, 100), at(196, 140), at(112, 136), at(70, 96), at(26, 56)];
const ROUND = circle(110, 80, 62, 28);
const OUTER = [at(20, 14), at(200, 14), at(200, 146), at(20, 146)];
const INNER_CIRCLE = circle(110, 80, 36, 24);

function edgeTone(): HelpLine[] {
  const found = findEdgeBand([stroke(BENT, false)], PAGE, {light: 'upRight', shadow: 'form', width: 'wide', closeGaps: 'off'});
  return found.ok ? toLines(edgeMarks(found.band, {pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: EVEN})) : [];
}

const word = <T,>(choices: {value: T; label: string}[], value: T) => choices.find(c => c.value === value)!.label;

function makeTopics(): HelpTopic[] {
  const shadeOf = (shading: 'flat' | 'form') => fadeOf({shading, fadeToward: 'edges', fadeTo: 0, light: 'upLeft', boundary: 'soft', reach: 'most', core: false});
  const each: Fade = shadeOf('flat');
  const shapes = (inner: InnerShapes): HelpPicture => picture([...inside([OUTER, INNER_CIRCLE], inner, each, 40), ...path(OUTER, 'ink'), ...path(INNER_CIRCLE, 'ink')]);
  return [
    {
      name: 'Fill a shape with tone',
      figures: [{picture: picture([...path(SHAPE, 'ink'), ...path(LASSO, 'lasso')])}, {picture: picture([...inside([SHAPE], 'fill', EVEN, 30), ...path(SHAPE, 'ink')])}],
      steps: [
        'Draw a closed outline.',
        'Select it with the lasso.',
        `Tap "${LASSO_NAMES.fill}" in the lasso menu. It can be behind "⋯".`,
        `Change the settings if you like, then tap "${FILL_WORD}".`,
      ],
    },
    {
      name: 'Put tone beside a line',
      figures: [{picture: picture([...path(BENT, 'ink', false), ...path(BENT_LASSO, 'lasso')])}, {picture: picture([...edgeTone(), ...path(BENT, 'ink', false)])}],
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
      figures: (['flat', 'form'] as const).map(shading => ({picture: picture([...inside([ROUND], 'fill', shadeOf(shading), 40), ...path(ROUND, 'ink')]), text: word(SHADING_CHOICES, shading)})),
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

/** The topics, with their pictures worked out at the first call and kept. */
export function helpTopics(): HelpTopic[] {
  made = made ?? makeTopics();
  return made;
}
