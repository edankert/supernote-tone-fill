/**
 * A drawing for the tests: the outline of a ball and an open, gently bent line to its right, in a sample box. The screen
 * showed it as Edge tone's made-up example until TASK-0095.
 */
import {edgeBandOf, SAMPLE_BALL_RADIUS_PX, type EdgeSettings, type SampleOutlines, type ToneSettings} from '../src/plan';
import type {Size} from '../src/geometry';
import type {EdgeBand, OutlineStroke, ToneMark} from '../src/tone';

const LINE_PX = 4;
const BALL_PIECES = 48;
const BENT_PIECES = 6;

/** The points of a circle, the first repeated at the end, so the outline closes. */
function circlePoints(x: number, y: number, r: number): {x: number; y: number}[] {
  return Array.from({length: BALL_PIECES + 1}, (_, k) => {
    const t = (2 * Math.PI * (k % BALL_PIECES)) / BALL_PIECES;
    return {x: x + r * Math.cos(t), y: y + r * Math.sin(t)};
  });
}

/** A shallow arc right of the ball, rising from lower left to upper right, bowed toward the lower right. */
function bentLineOf(box: Size): {x: number; y: number}[] {
  const r = SAMPLE_BALL_RADIUS_PX;
  const middle = {x: Math.round(box.width * 0.64), y: box.height / 2};
  const half = {x: 0.8 * r * 0.75, y: -0.8 * r};
  const length = 2 * Math.hypot(half.x, half.y);
  const bow = 0.1 * length;
  const across = {x: -half.y / (length / 2), y: half.x / (length / 2)};
  return Array.from({length: BENT_PIECES + 1}, (_, k) => {
    const t = (2 * k) / BENT_PIECES - 1;
    const off = bow * (1 - t * t);
    return {x: middle.x + t * half.x + off * across.x, y: middle.y + t * half.y + off * across.y};
  });
}

export function edgeScene(box: Size): {strokes: OutlineStroke[]; outlines: SampleOutlines} {
  const ball = {x: Math.round(box.width * 0.36), y: box.height / 2, r: SAMPLE_BALL_RADIUS_PX};
  const bent = bentLineOf(box);
  const pieces: ToneMark[] = bent.slice(1).map((b, k) => ({a: bent[k], b, widthPx: LINE_PX}));
  return {
    strokes: [
      {points: circlePoints(ball.x, ball.y, ball.r), widthPx: LINE_PX},
      {points: bent, widthPx: LINE_PX},
    ],
    outlines: {rings: [{...ball, widthPx: LINE_PX}], frames: [], pieces},
  };
}

/** The band beside the scene's lines, the box being the page. Null if none is found. */
export function edgeSceneBand(box: Size, choices: Pick<ToneSettings, 'light' | 'shade' | 'boundary' | 'core'> & Pick<EdgeSettings, 'shadow' | 'width'>): {outlines: SampleOutlines; band: EdgeBand | null} {
  const scene = edgeScene(box);
  const found = edgeBandOf(scene.strokes, box, {...choices, closeGaps: 'off'});
  return {outlines: scene.outlines, band: found.ok ? found.band : null};
}
