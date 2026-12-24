/**
 * Works out the tone in the pictures of the help page with the plugin's own maths, for the test that keeps
 * `src/helpTone.ts` right (TASK-0098). The plugin itself never runs this.
 * @format
 */

import type {HelpPoint} from '../src/HelpPage';
import type {HelpToneName} from '../src/helpTone';
import {BENT, INNER_CIRCLE, OUTER, PICTURE_HEIGHT, PICTURE_WIDTH, ROUND, SHAPE} from '../src/helpTopics';
import {fadeOf} from '../src/plan';
import {edgeMarks, findEdgeBand, findInside, toneMarks, type Fade, type InnerShapes, type OutlineStroke, type ToneMark} from '../src/tone';

/** A picture's outline is worked on as page pixels this many times the picture's units, so the tone's lines lie apart. */
const SCALE = 2;
/** How wide the made-up lines are on the page, in page pixels. */
const INK_PX = 4;
const PAGE = {width: PICTURE_WIDTH * SCALE, height: PICTURE_HEIGHT * SCALE};
/** The fade of a picture without shading. */
const EVEN: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};
const shadeOf = (shading: 'flat' | 'form') => fadeOf({shading, fadeToward: 'edges', fadeTo: 0, light: 'upLeft', boundary: 'soft', reach: 'most', core: false});

/** A drawn line as the tone maths takes it from the lasso. */
const stroke = (points: HelpPoint[], closed: boolean = true): OutlineStroke => ({
  points: (closed ? [...points, points[0]] : points).map(p => ({x: p.x * SCALE, y: p.y * SCALE})),
  widthPx: INK_PX,
});

/** Marks as four numbers each, in the picture's units, to a tenth of a unit. */
const numbers = (marks: ToneMark[]): number[] => marks.flatMap(m => [m.a.x, m.a.y, m.b.x, m.b.y].map(v => Math.round((v / SCALE) * 10) / 10));

/** The tone a fill would put inside these outlines. */
function inside(outlines: HelpPoint[][], inner: InnerShapes, fade: Fade, density: number): number[] {
  const found = findInside(
    outlines.map(o => stroke(o)),
    PAGE,
    {closeGaps: 'off', inner},
  );
  return found.ok ? numbers(toneMarks(found.region, {pattern: 'lines', angle: 45, density, size: 'medium', fade})) : [];
}

function beside(): number[] {
  const found = findEdgeBand([stroke(BENT, false)], PAGE, {light: 'upRight', shadow: 'form', width: 'wide', closeGaps: 'off'});
  return found.ok ? numbers(edgeMarks(found.band, {pattern: 'along', angle: 45, density: 30, size: 'medium', fade: EVEN})) : [];
}

export const makeHelpTone = (): Record<HelpToneName, number[]> => ({
  shape: inside([SHAPE], 'fill', EVEN, 30),
  edge: beside(),
  flat: inside([ROUND], 'fill', shadeOf('flat'), 40),
  form: inside([ROUND], 'fill', shadeOf('form'), 40),
  fill: inside([OUTER, INNER_CIRCLE], 'fill', shadeOf('flat'), 40),
  skip: inside([OUTER, INNER_CIRCLE], 'skip', shadeOf('flat'), 40),
  each: inside([OUTER, INNER_CIRCLE], 'each', shadeOf('flat'), 40),
});

/** The text of `src/helpTone.ts` with this tone. */
export const helpToneFile = (tone: Record<HelpToneName, number[]>): string => `/**
 * The tone in the pictures of the help page: four numbers for each line, x and y of its two ends, in screen units from the
 * picture's top left. It is stored so that the tablet has nothing to work out when the page opens (TASK-0098).
 * Written by a test; don't change it by hand. After a change to the tone maths or to an outline in helpTopics.ts, run
 *   UPDATE_HELP_TONE=1 npx jest __tests__/helpTopics.test.ts
 * @format
 */

export type HelpToneName = ${Object.keys(tone).map(name => "'" + name + "'").join(' | ')};

// prettier-ignore
export const HELP_TONE: Record<HelpToneName, number[]> = {
${Object.entries(tone).map(([name, values]) => '  ' + name + ': [' + values.join(', ') + '],').join('\n')}
};
`;
