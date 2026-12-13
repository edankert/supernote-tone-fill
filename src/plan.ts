/**
 * The screen's rules: the choices, the row texts, the sentences the screen shows, and which old tone is removed.
 * Pure: nothing here imports sn-plugin-lib, so all of it is unit-tested with `npm test`.
 */
import {BUTTON_REPEAT_TONE, BUTTON_TONE_FILL} from './buttons';
import type {Point} from './geometry';
import {PEN_UNITS_PER_PX} from './outline';
import {TONE_CELL, isBentLine, piecesOf} from './tone';
import type {Angle, BentLine, CloseGaps, EdgePattern, Fade, FadeDirection, FadeShape, FadeToward, Hand, InnerShapes, InsideResult, Pattern, Region, ToneLine, ToneMark, ToneOptions, ToneSize, TowardLight} from './tone';

// ---- The choices ------------------------------------------------------------------------------------------------------

export type Choice<T> = {value: T; label: string};

export const PATTERN_CHOICES: Choice<Pattern>[] = [
  {value: 'lines', label: 'Lines'},
  {value: 'crossed', label: 'Crossed'},
  {value: 'dots', label: 'Dots'},
  {value: 'solid', label: 'Solid'},
  {value: 'along', label: 'Along'},
  {value: 'layered', label: 'Layered'},
];

/**
 * The patterns of Edge tone: the six of Tone fill and Strokes, short strokes off the line. Tone fill never offers
 * Strokes; how the screen keeps it apart from the shared Pattern is TASK-0021's.
 */
export const EDGE_PATTERN_CHOICES: Choice<EdgePattern>[] = [...PATTERN_CHOICES, {value: 'strokes', label: 'Strokes'}];

export const ANGLE_CHOICES: Choice<Angle>[] = [
  {value: 0, label: '0°'},
  {value: 45, label: '45°'},
  {value: 90, label: '90°'},
  {value: 135, label: '135°'},
];

/** The density stepper, in percent of the area covered with ink. */
export const DENSITY_MIN = 10;
export const DENSITY_MAX = 100;
export const DENSITY_STEP = 10;
export const DENSITY_DEFAULT = 30;

/** The density after pressing "−" (-1) or "+" (1); it stops at the ends. */
export function stepDensity(density: number, direction: 1 | -1): number {
  return Math.max(DENSITY_MIN, Math.min(DENSITY_MAX, density + direction * DENSITY_STEP));
}

export const SIZE_CHOICES: Choice<ToneSize>[] = [
  {value: 'fine', label: 'Fine'},
  {value: 'medium', label: 'Medium'},
  {value: 'coarse', label: 'Coarse'},
];

export const HAND_CHOICES: Choice<Hand>[] = [
  {value: 'even', label: 'Even'},
  {value: 'steady', label: 'Steady'},
  {value: 'loose', label: 'Loose'},
];

export const TOWARD_LIGHT_CHOICES: Choice<TowardLight>[] = [
  {value: 'stops', label: 'Stops'},
  {value: 'breaksUp', label: 'Breaks up'},
];

/** The line styles of the Style row. A style is not a setting: a tap on one sets three other rows at once. */
export type Style = 'plain' | 'cleanLines' | 'etching' | 'loosePen';

/** What a style sets: Hand, "Toward the light", and the pattern, or null when the style keeps the pattern (Plain). */
export type StyleRecipe = {pattern: Pattern | null; hand: Hand; towardLight: TowardLight};

/** The four styles, in the order of the Style row, each with the three rows it sets. The table is on TASK-0016. */
export const STYLE_CHOICES: (Choice<Style> & StyleRecipe)[] = [
  {value: 'plain', label: 'Plain', pattern: null, hand: 'even', towardLight: 'stops'},
  {value: 'cleanLines', label: 'Clean lines', pattern: 'lines', hand: 'steady', towardLight: 'breaksUp'},
  {value: 'etching', label: 'Etching', pattern: 'layered', hand: 'steady', towardLight: 'stops'},
  {value: 'loosePen', label: 'Loose pen', pattern: 'along', hand: 'loose', towardLight: 'breaksUp'},
];

/** The SDK's pen colour for white (0xFE). White ink covers what is under it. */
export const WHITE_SHADE = 254;

/**
 * The pen shades the SDK accepts (black 0, dark grey 157, light grey 201, white 254), with the square the screen shows
 * for each. The white square has the same black border as the others, so it shows on the white screen.
 */
export const SHADE_CHOICES: (Choice<number> & {swatch: string})[] = [
  {value: 0, label: 'Black', swatch: '#000000'},
  {value: 157, label: 'Dark grey', swatch: '#9d9d9d'},
  {value: 201, label: 'Light grey', swatch: '#c9c9c9'},
  {value: WHITE_SHADE, label: 'White', swatch: '#ffffff'},
];

// The fade has a page of its own, opened from the Fade row. Its four rows follow.

export const FADE_SHAPE_CHOICES: Choice<FadeShape>[] = [
  {value: 'none', label: 'None'},
  {value: 'straight', label: 'Straight'},
  {value: 'mirrored', label: 'Mirrored'},
  {value: 'round', label: 'Round'},
  {value: 'outline', label: 'Outline'},
  {value: 'lit', label: 'Lit'},
];

/** One arrow of the Direction pad: the direction, the arrow the screen shows, and the side or corner it points to in words. */
export type PadCell = {value: FadeDirection; arrow: string; label: string};

/** The Direction pad, row by row as on the screen. The middle has no arrow. */
export const FADE_PAD: (PadCell | null)[][] = [
  [
    {value: 'upLeft', arrow: '↖', label: 'Top left'},
    {value: 'up', arrow: '↑', label: 'Top'},
    {value: 'upRight', arrow: '↗', label: 'Top right'},
  ],
  [{value: 'left', arrow: '←', label: 'Left'}, null, {value: 'right', arrow: '→', label: 'Right'}],
  [
    {value: 'downLeft', arrow: '↙', label: 'Bottom left'},
    {value: 'down', arrow: '↓', label: 'Bottom'},
    {value: 'downRight', arrow: '↘', label: 'Bottom right'},
  ],
];

const OPPOSITE: Record<FadeDirection, FadeDirection> = {
  left: 'right',
  right: 'left',
  up: 'down',
  down: 'up',
  upLeft: 'downRight',
  downRight: 'upLeft',
  upRight: 'downLeft',
  downLeft: 'upRight',
};

/** The direction straight across from this one. */
export function oppositeDirection(direction: FadeDirection): FadeDirection {
  return OPPOSITE[direction];
}

/**
 * True when this arrow of the pad shows black: the chosen direction, and with a mirrored fade the one opposite it too,
 * because that fade runs both ways.
 */
export function padArrowOn(shape: FadeShape, chosen: FadeDirection, arrow: FadeDirection): boolean {
  return arrow === chosen || (shape === 'mirrored' && arrow === OPPOSITE[chosen]);
}

export const FADE_TOWARD_CHOICES: Choice<FadeToward>[] = [
  {value: 'edges', label: 'Edges'},
  {value: 'middle', label: 'Middle'},
];

/** The "Fade to" stepper: the density at the end of the fade, in percent. */
export const FADE_TO_MIN = 0;
export const FADE_TO_MAX = 100;
export const FADE_TO_STEP = 10;
export const FADE_TO_DEFAULT = 0;

/** "Fade to" after pressing "−" (-1) or "+" (1); it stops at the ends. */
export function stepFadeTo(fadeTo: number, direction: 1 | -1): number {
  return Math.max(FADE_TO_MIN, Math.min(FADE_TO_MAX, fadeTo + direction * FADE_TO_STEP));
}

export const CLOSE_GAPS_CHOICES: Choice<CloseGaps>[] = [
  {value: 'off', label: 'Off'},
  {value: 'small', label: 'Small'},
  {value: 'large', label: 'Large'},
];

export const INNER_CHOICES: Choice<InnerShapes>[] = [
  {value: 'fill', label: 'Fill'},
  {value: 'skip', label: 'Skip'},
  {value: 'each', label: 'Each'},
];

/** "Old tone": remove the tone already inside the outline before filling, or add the new tone to it. */
export type OldTone = 'replace' | 'keep';
export const OLD_TONE_CHOICES: Choice<OldTone>[] = [
  {value: 'replace', label: 'Replace'},
  {value: 'keep', label: 'Keep'},
];

/** The layer the tone goes on, unless the user picks another. */
export const TONE_LAYER_NAME = 'Tone';

/** Every choice on the screen. The layer is kept by its name, because layer ids differ from page to page. */
export type ToneSettings = {
  pattern: Pattern;
  angle: Angle;
  density: number;
  size: ToneSize;
  hand: Hand;
  towardLight: TowardLight;
  /** The SDK pen colour: 0, 157, 201 or 254 (WHITE_SHADE). */
  shade: number;
  /** The four choices of the Fade page. */
  fade: FadeShape;
  fadeDirection: FadeDirection;
  fadeToward: FadeToward;
  fadeTo: number;
  closeGaps: CloseGaps;
  inner: InnerShapes;
  oldTone: OldTone;
  layerName: string;
};

/** What each row starts on, as in the table on FEAT-0001. */
export const DEFAULT_SETTINGS: ToneSettings = {
  pattern: 'lines',
  angle: 45,
  density: DENSITY_DEFAULT,
  size: 'medium',
  hand: 'even',
  towardLight: 'stops',
  shade: 0,
  fade: 'none',
  fadeDirection: 'down',
  fadeToward: 'edges',
  fadeTo: FADE_TO_DEFAULT,
  closeGaps: 'off',
  inner: 'fill',
  oldTone: 'replace',
  layerName: TONE_LAYER_NAME,
};

// ---- The Style row ---------------------------------------------------------------------------------------------------

/** The three rows a style sets. */
type StyledRows = Pick<ToneSettings, 'pattern' | 'hand' | 'towardLight'>;

/**
 * The settings after a tap on a style: its Pattern, Hand and "Toward the light", every other setting as it was.
 * Plain keeps the pattern.
 */
export function applyStyle<S extends StyledRows>(settings: S, style: Style): S {
  const recipe = STYLE_CHOICES.find(s => s.value === style) as StyleRecipe;
  return {...settings, pattern: recipe.pattern ?? settings.pattern, hand: recipe.hand, towardLight: recipe.towardLight};
}

/**
 * The style the settings match, which the Style row shows as chosen, or null when they match none. A style matches when
 * Pattern, Hand and "Toward the light" equal its values; Plain matches any pattern with Even and Stops. No two styles
 * match the same settings.
 */
export function styleOf(settings: StyledRows): Style | null {
  const found = STYLE_CHOICES.find(
    s => (s.pattern === null || s.pattern === settings.pattern) && s.hand === settings.hand && s.towardLight === settings.towardLight,
  );
  return found ? found.value : null;
}

// ---- What is remembered between openings ------------------------------------------------------------------------------

/**
 * The choices, kept while the plugin runs. The screen is rebuilt each time the button is pressed, so they live in the
 * module. They are lost when the Supernote restarts the plugin.
 */
let rememberedSettings: ToneSettings = {...DEFAULT_SETTINGS};

/** The choices the screen opens with: the last ones made, or the defaults. */
export function recallSettings(): ToneSettings {
  return {...rememberedSettings};
}

/** Keeps the choices for the next opening of the screen. A change on the screen also counts as picking a tone. */
export function rememberSettings(settings: ToneSettings): void {
  rememberedSettings = {...settings};
  markPicked();
}

/**
 * Whether a tone was picked since the plugin started: false at the start, true after any change on the screen or any
 * fill. "Repeat tone" fills only when it is true; before that it opens the settings. Like the choices, it is lost when
 * the Supernote restarts the plugin.
 */
let toneWasPicked = false;

/** Notes that a tone was picked: called by every change on the screen (through rememberSettings) and by every fill. */
export function markPicked(): void {
  toneWasPicked = true;
}

/** True once a tone was picked since the plugin started. */
export function wasPicked(): boolean {
  return toneWasPicked;
}

// ---- The row texts ----------------------------------------------------------------------------------------------------

/** Every row with a name: the rows of the main screen and the rows of the Tone page. */
export type RowKey = 'tone' | 'fade' | 'closeGaps' | 'inner' | 'oldTone' | 'layer' | 'style' | 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight' | 'shade';
/** The rows of the main screen, top to bottom. The Tone, Fade and Layer rows each open a page of their own. */
export const MAIN_ROWS: RowKey[] = ['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer'];
/** The rows of the Tone page, top to bottom. */
export const TONE_PAGE_ROWS: RowKey[] = ['style', 'pattern', 'angle', 'density', 'size', 'hand', 'towardLight', 'shade'];

export const ROW_NAMES: Record<RowKey, string> = {
  tone: 'Tone',
  style: 'Style',
  pattern: 'Pattern',
  angle: 'Angle',
  density: 'Density',
  size: 'Size',
  hand: 'Hand',
  towardLight: 'Toward the light',
  shade: 'Shade',
  fade: 'Fade',
  closeGaps: 'Close gaps',
  inner: 'Inner shapes',
  oldTone: 'Old tone',
  layer: 'Layer',
};

/** The longest row text, in characters, that still fits on one line on the device. */
export const ROW_DESCRIPTION_MAX = 85;

/** The one line of explanation under each row's name. */
export const ROW_DESCRIPTIONS: Record<RowKey, string> = {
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
};

/** The Layer row's text when the shade is White: white tone must lie above the drawing it covers. */
export const LAYER_DESCRIPTION_WHITE = 'White covers the ink on layers below it. Keep this layer above the drawing it covers.';

/** The Layer row's text for this shade. */
export function layerDescription(shade: number): string {
  return shade === WHITE_SHADE ? LAYER_DESCRIPTION_WHITE : ROW_DESCRIPTIONS.layer;
}

/**
 * Whether a row of the Tone page does anything for this pattern and fade shape. A row that does not is greyed out.
 * A solid tone has no angle, density, size or hand. Along has no angle: its lines follow the walls. "Toward the light"
 * is for lines (Lines, Crossed, Along, Layered) with a fade. Every row applies to Layered, as to Crossed. Style always
 * applies: it sets other rows and has no effect of its own. Strokes (Edge tone only) has no angle and no "Toward the
 * light": each stroke runs away from the line and ends at its own length.
 */
export function toneRowApplies(pattern: EdgePattern, row: RowKey, fade: FadeShape = 'none'): boolean {
  if (pattern === 'strokes') {
    return row !== 'angle' && row !== 'towardLight';
  }
  if (row === 'towardLight') {
    return pattern !== 'dots' && pattern !== 'solid' && fade !== 'none';
  }
  if (pattern === 'along') {
    return row !== 'angle';
  }
  return !(pattern === 'solid' && (row === 'angle' || row === 'density' || row === 'size' || row === 'hand'));
}

/** Whether the fade does anything for this pattern. A solid tone has none, so the Fade row is greyed out. */
export function fadeApplies(pattern: Pattern): boolean {
  return pattern !== 'solid';
}

/** What the Fade row shows under its button, in place of the fade, when the pattern has no fade. */
export const NO_FADE_NOTE = 'A solid tone has no fade.';

// ---- The Fade page ---------------------------------------------------------------------------------------------------

/** The rows of the Fade page, top to bottom. */
export type FadeRowKey = 'fadeShape' | 'fadeDirection' | 'fadeToward' | 'fadeTo';
export const FADE_ROWS: FadeRowKey[] = ['fadeShape', 'fadeDirection', 'fadeToward', 'fadeTo'];

export const FADE_ROW_NAMES: Record<FadeRowKey, string> = {
  fadeShape: 'Shape',
  fadeDirection: 'Direction',
  fadeToward: 'Fades toward',
  fadeTo: 'Fade to',
};

/** The one line of explanation under each row's name on the Fade page. */
export const FADE_ROW_DESCRIPTIONS: Record<FadeRowKey, string> = {
  fadeShape: 'Straight, Mirrored, Round: across the area. Outline, Lit: along its walls.',
  fadeDirection: "The side or corner the tone fades toward. Mirrored: both ways. Lit: the light's side.",
  fadeToward: 'Mirrored, Round, Outline: the tone gets lighter toward the edges, or the middle.',
  fadeTo: 'The density where the fade ends. 0 % fades to nothing.',
};

/**
 * Whether a row of the Fade page does anything for this shape. A row that does not is greyed out.
 * Direction is for Straight, Mirrored and Lit; "Fades toward" for Mirrored, Round and Outline; "Fade to" for every fade.
 */
export function fadeRowApplies(shape: FadeShape, row: FadeRowKey): boolean {
  switch (row) {
    case 'fadeShape':
      return true;
    case 'fadeDirection':
      return shape === 'straight' || shape === 'mirrored' || shape === 'lit';
    case 'fadeToward':
      return shape === 'mirrored' || shape === 'round' || shape === 'outline';
    case 'fadeTo':
      return shape !== 'none';
  }
}

type FadeSettings = Pick<ToneSettings, 'fade' | 'fadeDirection' | 'fadeToward' | 'fadeTo'>;

/** The fade the tone maths takes, from the four choices of the Fade page. */
export function fadeOf(settings: FadeSettings): Fade {
  return {shape: settings.fade, direction: settings.fadeDirection, toward: settings.fadeToward, to: settings.fadeTo};
}

/** Everything the tone maths takes, from the choices of the Tone and Fade pages. The fill and the sample both use it. */
export function toneOptionsOf(settings: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight'> & FadeSettings): ToneOptions {
  const {pattern, angle, density, size, hand, towardLight} = settings;
  return {pattern, angle, density, size, fade: fadeOf(settings), hand, towardLight};
}

// ---- The Tone and Fade rows of the main screen -----------------------------------------------------------------------

/** The word on the button of the Tone row and of the Fade row; a tap opens the row's page. */
export const OPEN_PAGE_LABEL = 'Change';

/** One setting as the Tone and Fade rows show it under their button: its name, and its value under the name. */
export type NamedValue = {name: string; value: string};

const labelOf = <T>(choices: Choice<T>[], value: T): string => choices.find(c => c.value === value)?.label ?? String(value);

/**
 * The settings of the Tone page that apply to the pattern, for the Tone row: Pattern "Lines", Angle "45°",
 * Density "30 %", Size "Medium", Shade "Black". A solid tone shows Pattern and Shade only. Hand and "Toward the light"
 * show only when they are not at their defaults (Even, Stops), so the row stays one line long.
 */
export function toneSummary(
  settings: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'shade'> & Partial<Pick<ToneSettings, 'hand' | 'towardLight' | 'fade'>>,
): NamedValue[] {
  const hand = settings.hand ?? DEFAULT_SETTINGS.hand;
  const towardLight = settings.towardLight ?? DEFAULT_SETTINGS.towardLight;
  const all: [RowKey, string][] = [
    ['pattern', labelOf(PATTERN_CHOICES, settings.pattern)],
    ['angle', labelOf(ANGLE_CHOICES, settings.angle)],
    ['density', `${settings.density} %`],
    ['size', labelOf(SIZE_CHOICES, settings.size)],
  ];
  if (hand !== DEFAULT_SETTINGS.hand) {
    all.push(['hand', labelOf(HAND_CHOICES, hand)]);
  }
  if (towardLight !== DEFAULT_SETTINGS.towardLight) {
    all.push(['towardLight', labelOf(TOWARD_LIGHT_CHOICES, towardLight)]);
  }
  all.push(['shade', labelOf(SHADE_CHOICES, settings.shade)]);
  return all.filter(([row]) => toneRowApplies(settings.pattern, row, settings.fade ?? 'none')).map(([row, value]) => ({name: ROW_NAMES[row], value}));
}

const padCellOf = (direction: FadeDirection): PadCell => FADE_PAD.flat().find(cell => cell?.value === direction) as PadCell;

/** Of two opposite directions, the one a mirrored fade names first: the upper one, or the left one for a level fade. */
const NAMED_FIRST: FadeDirection[] = ['up', 'upLeft', 'upRight', 'left'];

/**
 * A direction as the Fade row says it. A straight or lit fade: the arrow and the side or corner in words, "↗ Top right".
 * A mirrored fade: both arrows, the upper or left one first: "↗ ↙".
 */
export function directionWords(shape: FadeShape, direction: FadeDirection): string {
  if (shape !== 'mirrored') {
    const cell = padCellOf(direction);
    return `${cell.arrow} ${cell.label}`;
  }
  const first = NAMED_FIRST.includes(direction) ? direction : OPPOSITE[direction];
  return `${padCellOf(first).arrow} ${padCellOf(OPPOSITE[first]).arrow}`;
}

/**
 * The fade for the Fade row: one named value for each row of the Fade page that applies to the shape.
 * None shows the shape alone; Straight and Lit add Direction and "Fade to"; Mirrored adds "Fades toward"; Round and
 * Outline have no Direction.
 */
export function fadeSummary(settings: FadeSettings): NamedValue[] {
  const valueOf = (row: FadeRowKey): string => {
    switch (row) {
      case 'fadeShape':
        return labelOf(FADE_SHAPE_CHOICES, settings.fade);
      case 'fadeDirection':
        return directionWords(settings.fade, settings.fadeDirection);
      case 'fadeToward':
        return labelOf(FADE_TOWARD_CHOICES, settings.fadeToward);
      case 'fadeTo':
        return `${settings.fadeTo} %`;
    }
  };
  return FADE_ROWS.filter(row => fadeRowApplies(settings.fade, row)).map(row => ({name: FADE_ROW_NAMES[row], value: valueOf(row)}));
}

// ---- The drawn sample --------------------------------------------------------------------------------------------------

/** The Sample row: its name and the one line under it. */
export const SAMPLE_NAME = 'Sample';
export const SAMPLE_DESCRIPTION = 'The tone at its real size, as the fill will draw it.';

/** The ground the sample is drawn on: dark grey for white tone, because white on white shows nothing; else white. */
export function sampleGround(shade: number): string {
  return shade === WHITE_SHADE ? '#9d9d9d' : '#ffffff';
}

/** The height of the sample, in page pixels. Its width is the width of the buttons of the other rows, which the screen knows. */
export const SAMPLE_HEIGHT_PX = 140;

/**
 * The rectangle the sample fills, as a region of this many page pixels: every cell is to fill. Its top left corner is
 * the page point (0, 0). The width and height are rounded to whole cells.
 */
export function sampleRegion(width: number, height: number = SAMPLE_HEIGHT_PX): Region {
  const cols = Math.max(1, Math.round(width / TONE_CELL));
  const rows = Math.max(1, Math.round(height / TONE_CELL));
  return {
    cols,
    rows,
    cell: TONE_CELL,
    origin: {x: 0, y: 0},
    cells: new Uint8Array(cols * rows).fill(1),
    bounds: {left: 0, top: 0, right: cols * TONE_CELL, bottom: rows * TONE_CELL},
    areaPx: cols * rows * TONE_CELL * TONE_CELL,
    areas: 1,
  };
}

/**
 * The box the screen draws for one mark of the sample, in page pixels from the sample's top left corner.
 * The box lies level around the middle of the mark and is then turned by `turn` degrees about its own middle.
 * It is as thick as the pen draws the mark, and longer than the mark by that thickness, because the pen's round end adds
 * half of it at each end. The screen rounds the ends, so a dot comes out round.
 */
export type SampleBar = {left: number; top: number; width: number; height: number; turn: number};

export function sampleBar(mark: ToneMark): SampleBar {
  const dx = mark.b.x - mark.a.x;
  const dy = mark.b.y - mark.a.y;
  const thick = penWidthFor(mark.widthPx) / PEN_UNITS_PER_PX;
  const length = Math.hypot(dx, dy) + thick;
  return {
    left: (mark.a.x + mark.b.x) / 2 - length / 2,
    top: (mark.a.y + mark.b.y) / 2 - thick / 2,
    width: length,
    height: thick,
    turn: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

// ---- The sentences the screen shows -----------------------------------------------------------------------------------

export const OPEN_MESSAGE = 'The lines you selected do not close: the outline has a gap. Try Close gaps.';
export const NOTHING_MESSAGE = 'Select the outline of an area with the lasso first.';
export const SHAPES_ONLY_MESSAGE = 'Could not read the handwriting in the selection; only straight lines and shapes were used.';

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** The first line of the screen, from what `findInside` found: the areas and their size, a gap, or nothing selected. */
export function foundSentence(result: InsideResult): string {
  if (!result.ok) {
    return result.reason === 'open' ? OPEN_MESSAGE : NOTHING_MESSAGE;
  }
  const {bounds, areas} = result.region;
  const width = Math.round(bounds.right - bounds.left);
  const height = Math.round(bounds.bottom - bounds.top);
  return `Found ${plural(areas, 'closed area', 'closed areas')}, ${width} × ${height} px.`;
}

/**
 * The time a fill takes, from the one fill timed on Edwin's Supernote (2026-12-12, 800 marks, 55.8 s in all):
 * 3.2 s to make the marks, 49.7 s to draw them, and 2.9 s for saving, removing the old tone and reloading.
 */
export const MAKE_SECONDS_PER_MARK = 0.004;
export const DRAW_SECONDS_PER_MARK = 0.062;
export const SECONDS_PER_MARK = MAKE_SECONDS_PER_MARK + DRAW_SECONDS_PER_MARK;
/** The part of a fill that does not grow with the marks: saving the note, removing the old tone, reloading. */
export const FILL_FIXED_SECONDS = 3;

/**
 * The seconds a fill of this many marks is expected to take. A polygon (a bent line of Along, or a stroke of one with Hand Loose) counts as one mark at the
 * straight-line rate: its own time is not yet measured on the device.
 */
export function fillSeconds(count: number): number {
  return FILL_FIXED_SECONDS + count * SECONDS_PER_MARK;
}
/** The most marks one fill may draw. */
export const MAX_MARKS = 3000;

/** "45 lines" or "312 dots": dots for the Dots pattern, lines for the others. */
function countOf(count: number, pattern: Pattern): string {
  return pattern === 'dots' ? plural(count, 'dot', 'dots') : plural(count, 'line', 'lines');
}

/** A rough time in words: "about 1 second" under 2 seconds, minutes from 90 seconds on, seconds between. */
export function aboutTime(seconds: number): string {
  if (seconds < 2) {
    return 'about 1 second';
  }
  if (seconds >= 90) {
    return `about ${Math.round(seconds / 60)} minutes`;
  }
  return `about ${Math.round(seconds)} seconds`;
}

/**
 * The line above the Fill button, and whether Fill is on. For example "45 lines, about 6 seconds".
 * Over MAX_MARKS the fill is refused. With no marks at all there is nothing to draw, so Fill is off too.
 */
export function costLine(count: number, pattern: Pattern): {text: string; canFill: boolean} {
  if (count > MAX_MARKS) {
    return {text: `Too many marks (${count}). Choose a coarser Size or a lower Density.`, canFill: false};
  }
  if (count <= 0) {
    return {text: 'No marks fit in this area. Choose a finer Size or a higher Density.', canFill: false};
  }
  return {text: `${countOf(count, pattern)}, ${aboutTime(fillSeconds(count))}`, canFill: true};
}

/**
 * The cost line as the Tone and Fade pages show it under their rows. Those pages have no Fill button, so the line says
 * that it is about the fill: "This fill: 45 lines, about 6 seconds". A refusal is shown as it is.
 */
export function subPageCost(cost: {text: string; canFill: boolean}): string {
  return cost.canFill ? `This fill: ${cost.text}` : cost.text;
}

/** The pen width the SDK takes for a mark this many pixels wide. The SDK refuses widths under 100. */
export const PEN_WIDTH_MIN = 100;
export function penWidthFor(widthPx: number): number {
  return Math.max(PEN_WIDTH_MIN, Math.round(widthPx * PEN_UNITS_PER_PX));
}

// ---- How a bent line is drawn ----------------------------------------------------------------------------------------

/**
 * The two ways a bent line (a line of the Along pattern, or a stroke of one with Hand Loose) can be drawn. 'polygon': one polygon element per line. A line that
 * closes on itself is one polygon; a line with two ends is a polygon that goes along the line and back the same way.
 * 'pieces': one straight-line element from each point to the next.
 */
export type BentLineAs = 'polygon' | 'pieces';

/**
 * How bent lines are drawn in this build. Only the Supernote can say which looks right and is faster; if a polygon
 * looks wrong there (doubled, thicker, closed where it should be open, smoothed), this becomes 'pieces'. When the
 * device refuses the polygons, `drawTone` draws the same fill again as pieces.
 */
export const BENT_LINE_AS: BentLineAs = 'polygon';

/** One element a fill draws: a straight line from a to b, or a polygon through its points. */
export type DrawnElement = ({kind: 'line'} & ToneMark) | {kind: 'polygon'; points: Point[]; widthPx: number};

/**
 * A bent line's polygon points. A closed line gives its points with the first repeated at the end, as the SDK's
 * example polygon does. A line with two ends gives its points there and back: p0, p1, ... pn, ... p1, p0.
 */
export function polygonPoints(line: BentLine): Point[] {
  const {points} = line;
  if (points.length === 0) {
    return [];
  }
  if (line.closed) {
    return [...points, points[0]];
  }
  return [...points, ...points.slice(0, -1).reverse()];
}

/** The elements a fill draws for these lines, with bent lines drawn the way `as` says. Their count is the count the screen shows. */
export function drawnElements(lines: ToneLine[], as: BentLineAs = BENT_LINE_AS): DrawnElement[] {
  const out: DrawnElement[] = [];
  for (const line of lines) {
    if (!isBentLine(line)) {
      out.push({kind: 'line', ...line});
    } else if (as === 'polygon') {
      out.push({kind: 'polygon', points: polygonPoints(line), widthPx: line.widthPx});
    } else {
      for (const piece of piecesOf(line)) {
        out.push({kind: 'line', ...piece});
      }
    }
  }
  return out;
}

/** The elements in words for the device log, by kind: "5 polygons (412 points)", "350 straight lines", or both. */
export function elementKinds(elements: DrawnElement[]): string {
  let lines = 0;
  let polygons = 0;
  let points = 0;
  for (const el of elements) {
    if (el.kind === 'polygon') {
      polygons++;
      points += el.points.length;
    } else {
      lines++;
    }
  }
  const parts: string[] = [];
  if (polygons > 0) {
    parts.push(`${plural(polygons, 'polygon', 'polygons')} (${plural(points, 'point', 'points')})`);
  }
  if (lines > 0 || polygons === 0) {
    parts.push(plural(lines, 'straight line', 'straight lines'));
  }
  return parts.join(' and ');
}

// ---- The steps of a fill ----------------------------------------------------------------------------------------------

export type FillStage = 'save' | 'remove' | 'make' | 'draw';

/** The words the progress line shows for a step, for example "Making 45 marks". */
export function stepLabel(stage: FillStage, count: number): string {
  switch (stage) {
    case 'save':
      return 'Saving the note';
    case 'remove':
      return 'Removing the old tone';
    case 'make':
      return `Making ${plural(count, 'mark', 'marks')}`;
    case 'draw':
      return `Drawing ${plural(count, 'mark', 'marks')}`;
  }
}

/**
 * The share of the progress bar each step of a fill has, from where it starts to where it ends. Drawing takes most of a
 * fill's time, so it has most of the bar.
 */
export const STAGE_SHARES: Record<FillStage, [number, number]> = {save: [0, 0.05], remove: [0.05, 0.1], make: [0.1, 0.2], draw: [0.2, 1]};

/**
 * How far the whole fill is, from 0 to 1, for the one progress bar. `fraction` is the share of the step done, when the
 * step reports it; a step that does not stands at the start of its share. A skipped step is jumped over, so the bar
 * only moves forward.
 */
export function fillProgress(stage: FillStage, fraction?: number): number {
  const [from, to] = STAGE_SHARES[stage];
  const done = fraction === undefined || !Number.isFinite(fraction) ? 0 : Math.max(0, Math.min(1, fraction));
  return from + (to - from) * done;
}

/** The most of the drawing step the bar shows before the device says the marks are in. */
export const DRAW_SHARE_HOLD = 0.95;

/**
 * The share of the drawing step that is probably done after this many milliseconds. The device draws all marks in one
 * call and reports nothing until it ends, so the bar goes by the time a mark took when it was measured, and stops at
 * DRAW_SHARE_HOLD until the call ends.
 */
export function drawShareAfter(elapsedMs: number, count: number): number {
  const expectedMs = Math.max(1, count) * DRAW_SECONDS_PER_MARK * 1000;
  return Math.max(0, Math.min(DRAW_SHARE_HOLD, elapsedMs / expectedMs));
}

/** How many blocks the progress bar has. */
export const PROGRESS_BLOCKS = 20;

/** A bar of filled and empty blocks for a share from 0 to 1. */
export function progressBar(share: number): string {
  const filled = Math.max(0, Math.min(PROGRESS_BLOCKS, Math.floor(share * PROGRESS_BLOCKS)));
  return '■'.repeat(filled) + '□'.repeat(PROGRESS_BLOCKS - filled);
}

/** What a fill did, as `drawTone` reports it. */
export type FillReport = {
  /** How many marks were asked for, and how many went in. */
  requested: number;
  drawn: number;
  /** How many old marks were removed first. */
  removed: number;
  /** Why the old tone could not be removed; null when it was removed, or nothing had to be. */
  removeFailed: string | null;
  /** False when the note could not be reloaded after the fill, so the page may not show the tone yet. */
  reloaded: boolean;
  layerName: string;
  /** True when this fill made the layer. */
  layerCreated: boolean;
  makeMs: number;
  insertMs: number;
  totalMs: number;
  /** Why the marks were not drawn; null when they were. */
  error: string | null;
};

/** True when the screen closes by itself: every mark went in and nothing went wrong that the user must read about. */
export function closesAfterFill(report: FillReport): boolean {
  return report.error === null && report.requested > 0 && report.drawn === report.requested && report.removeFailed === null && report.reloaded;
}

/** The sentence the screen shows when a fill leaves it open: what failed, and what was drawn anyway. */
export function fillMessage(report: FillReport, pattern: Pattern): string {
  if (report.error !== null || report.drawn === 0) {
    return `The tone was not drawn. ${report.error ?? ''}`.trim();
  }
  const parts = [`Drew ${countOf(report.drawn, pattern)} on the layer "${report.layerName}".`];
  if (report.removeFailed !== null) {
    parts.push(`Could not remove the old tone, so the new tone was added to it. ${report.removeFailed}`.trim());
  }
  if (!report.reloaded) {
    parts.push('Could not reload the note; close and reopen it to see the tone.');
  }
  return parts.join(' ');
}

// ---- Repeat tone ------------------------------------------------------------------------------------------------------

/** The title of the page "Repeat tone" shows while it fills. */
export const REPEAT_TITLE = 'Repeat tone';
/** The line under the "Found ..." line when "Repeat tone" opens the settings because nothing was picked yet. */
export const NOT_PICKED_NOTE = 'No tone was picked yet. Repeat tone will use what you choose here.';
/** The button on the Repeat tone page that opens the settings with the same outline, when the fill could not start or failed. */
export const SETTINGS_LABEL = 'Settings';
/** What the Repeat tone page says when the layer to fill on is not on the page. */
export const REPEAT_NO_LAYER_MESSAGE = 'Could not find the layer to fill on. Choose one in Settings.';

/** The settings screen, or the Repeat tone page, which fills by itself. */
export type ScreenMode = 'settings' | 'repeat';
/** What a button press opens: the screen, and a line for under the "Found ..." line, or null for none. */
export type Opening = {mode: ScreenMode; note: string | null};

/**
 * What a press of a lasso button opens. "Tone fill" opens the settings. "Repeat tone" opens the Repeat tone page when a
 * tone was picked since the plugin started, and else the settings with NOT_PICKED_NOTE. Any other id opens nothing (null).
 */
export function openingFor(buttonId: number, picked: boolean): Opening | null {
  if (buttonId === BUTTON_TONE_FILL) {
    return {mode: 'settings', note: null};
  }
  if (buttonId === BUTTON_REPEAT_TONE) {
    return picked ? {mode: 'repeat', note: null} : {mode: 'settings', note: NOT_PICKED_NOTE};
  }
  return null;
}

/** What the screen found in the selection: the area, or why there is none, or why it could not look. */
export type InsideRead = {result: InsideResult} | {error: string};

/**
 * Where the Repeat tone page stands. `reading`: the outline, the layers or the marks are not known yet. `ready`: the
 * fill can start, and the page starts it. `filling`: a fill runs. `stopped`: the fill cannot start or has failed, and
 * `message` says why, in the words the settings screen uses.
 */
export type RepeatState = {kind: 'reading'} | {kind: 'ready'} | {kind: 'filling'} | {kind: 'stopped'; message: string};

/**
 * The Repeat tone page's state from what the screen knows. `message` is the screen's message ('' for none): a read
 * that failed, or a fill that failed. `marksError` is why the marks could not be made; `cost` is the cost line, null
 * while there are no marks; `layerFound` is false when the chosen layer cannot be drawn on.
 */
export function repeatState(input: {
  busy: boolean;
  message: string;
  inside: InsideRead | null;
  layers: Layer[] | null;
  marksError: string | null;
  cost: {text: string; canFill: boolean} | null;
  layerFound: boolean;
}): RepeatState {
  const stop = (message: string): RepeatState => ({kind: 'stopped', message});
  if (input.busy) {
    return {kind: 'filling'};
  }
  if (input.message !== '') {
    return stop(input.message);
  }
  if (input.inside === null) {
    return {kind: 'reading'};
  }
  if ('error' in input.inside) {
    return stop(input.inside.error);
  }
  if (!input.inside.result.ok) {
    return stop(foundSentence(input.inside.result));
  }
  if (input.layers === null) {
    return {kind: 'reading'};
  }
  const verdict = layersVerdict(input.layers);
  if (!verdict.canFill) {
    return stop(verdict.message ?? NO_LAYERS_MESSAGE);
  }
  if (input.marksError !== null) {
    return stop(input.marksError);
  }
  if (input.cost === null) {
    return {kind: 'reading'};
  }
  if (!input.cost.canFill) {
    return stop(input.cost.text);
  }
  if (!input.layerFound) {
    return stop(REPEAT_NO_LAYER_MESSAGE);
  }
  return {kind: 'ready'};
}

// ---- What "Old tone: Replace" removes ---------------------------------------------------------------------------------

/** How far outside the region, in cells, an old mark may reach and still be removed. */
export const REMOVE_SLACK_CELLS = 2;

/**
 * The tag the plugin writes into the `userData` field of every mark it draws.
 * Tone and a line drawn with Smart Straight Line are both straight-line elements, so only this tag tells them apart.
 */
export const TONE_TAG = 'tone-fill';

/** True when the element is a mark the plugin drew: its `userData` is TONE_TAG. Anything else, or nothing, is the user's. */
export function isToneElement(el: unknown): boolean {
  return typeof el === 'object' && el !== null && (el as {userData?: unknown}).userData === TONE_TAG;
}

/** The part of a page element this file reads. Extra fields are allowed; any of these may be missing. */
export type PageElement = {
  type?: number;
  layerNum?: number;
  numInPage?: number;
  userData?: string;
  geometry?: {type?: string; points?: Point[] | null} | null;
};

/** True when the page point lies in a cell to fill, or within `slack` cells of one. */
export function nearRegion(region: Region, p: Point, slack: number = REMOVE_SLACK_CELLS): boolean {
  const col = Math.floor((p.x - region.origin.x) / region.cell);
  const row = Math.floor((p.y - region.origin.y) / region.cell);
  for (let r = row - slack; r <= row + slack; r++) {
    if (r < 0 || r >= region.rows) {
      continue;
    }
    for (let c = col - slack; c <= col + slack; c++) {
      if (c >= 0 && c < region.cols && region.cells[r * region.cols + c]) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Which old marks "Old tone: Replace" may remove. 'tagged': only marks that carry TONE_TAG. 'all': every straight line
 * and polygon on the tone layer inside the area, tagged or not, as builds up to 0.1.4 did for straight lines.
 */
export type ReplaceRule = 'tagged' | 'all';

/**
 * The rule for a fill. `outlineLayers` holds the layer numbers of the lassoed outline, or null when one is not known.
 * 'all' only when the outline's layers are known, there is at least one, and none of them is the tone layer: then
 * nothing of the outline can be on the tone layer. In every other case 'tagged', so a doubt never removes the user's lines.
 */
export function replaceRule(outlineLayers: number[] | null | undefined, toneLayerId: number): ReplaceRule {
  if (!Array.isArray(outlineLayers) || outlineLayers.length === 0) {
    return 'tagged';
  }
  return outlineLayers.every(l => Number.isInteger(l) && l !== toneLayerId) ? 'all' : 'tagged';
}

/**
 * The layer numbers of the lassoed elements read as outline, each once, or null when an element does not say its layer
 * with a whole number.
 */
export function outlineLayersOf(elements: {layerNum?: unknown; [field: string]: unknown}[]): number[] | null {
  const layers: number[] = [];
  for (const el of elements) {
    const n = el?.layerNum;
    if (typeof n !== 'number' || !Number.isInteger(n)) {
      return null;
    }
    if (!layers.includes(n)) {
      layers.push(n);
    }
  }
  return layers;
}

/** The shapes old tone is made of: straight lines, and the polygons of the Along pattern and of Hand Loose. */
const TONE_GEOMETRIES = ['straightLine', 'GEO_polygon'];

/**
 * The page numbers (`numInPage`) of the old tone to remove before a fill with "Old tone: Replace".
 * An element is removed when it is on the layer, is a straight line or a polygon, and every one of its points lies in
 * the region or within REMOVE_SLACK_CELLS cells of it. With the rule 'tagged' it must also carry the plugin's tag (TONE_TAG), so the
 * user's own lines stay, an outline drawn with Smart Straight Line included. The rule 'all' is for a tone layer that
 * holds none of the outline (see replaceRule). Handwriting is never removed.
 * An element with no layer, no page number, no geometry or no points is left alone, so a surprise from the device never
 * deletes something it should not.
 */
export function toneElementsToRemove(listed: PageElement[], layerId: number, region: Region, rule: ReplaceRule = 'tagged'): number[] {
  const found: number[] = [];
  for (const el of listed) {
    if (!el || (rule === 'tagged' && !isToneElement(el)) || el.layerNum !== layerId || typeof el.numInPage !== 'number') {
      continue;
    }
    if (el.type !== undefined && el.type !== 700) {
      continue;
    }
    const g = el.geometry;
    const pts = g?.points;
    if (!g || !TONE_GEOMETRIES.includes(g.type ?? '') || !Array.isArray(pts) || pts.length === 0) {
      continue;
    }
    if (pts.every(p => typeof p?.x === 'number' && typeof p?.y === 'number' && nearRegion(region, p))) {
      found.push(el.numInPage);
    }
  }
  return found;
}

// ---- Layers -----------------------------------------------------------------------------------------------------------

export type Layer = {name: string; layerId: number; isVisible?: boolean; isCurrentLayer?: boolean};

/** The background (template) layer's id. It is never listed or drawn on. */
export const BACKGROUND_LAYER_ID = -1;

/** The layers a user can draw on: every layer except the background. */
export function pickableLayers(layers: Layer[]): Layer[] {
  return layers.filter(l => l.layerId !== BACKGROUND_LAYER_ID);
}

/**
 * The layers for the "Layer" sub-page, in the order of the Supernote's Layers panel (top layer first), background left out.
 * `getLayers` documents no order. On the devices seen so far it listed the top layer first, as the panel does, so its order is kept.
 */
export function layersTopFirst(layers: Layer[]): Layer[] {
  return pickableLayers(layers);
}

/** Which layer the tone goes on: one the page has, or a new one with this name. */
export type LayerChoice = {kind: 'existing'; layerId: number} | {kind: 'new'; name: string};

/**
 * The layer row's choice when the screen opens: the layer with the remembered name if the page has it, else a new layer
 * with that name. The name is "Tone" until the user picks another layer.
 */
export function layerChoiceFor(layers: Layer[], name: string = TONE_LAYER_NAME): LayerChoice {
  const wanted = name.trim() === '' ? TONE_LAYER_NAME : name.trim();
  const found = pickableLayers(layers).find(l => l.name === wanted);
  return found ? {kind: 'existing', layerId: found.layerId} : {kind: 'new', name: wanted};
}

/** The name the "New layer" field starts with: "Tone", or "Tone 2", "Tone 3"… when the page already has that name. */
export function freshLayerName(layers: Layer[]): string {
  const names = new Set(pickableLayers(layers).map(l => l.name));
  if (!names.has(TONE_LAYER_NAME)) {
    return TONE_LAYER_NAME;
  }
  let n = 2;
  while (names.has(`${TONE_LAYER_NAME} ${n}`)) {
    n++;
  }
  return `${TONE_LAYER_NAME} ${n}`;
}

/**
 * The layer a choice means on this page, or null when it cannot be drawn on: a new layer with an empty name, or an
 * existing id the page no longer has. A new name the page already has means that layer (no second layer of the same name);
 * a really new name gets the id one above the highest the page has (at least 0).
 */
export function resolveLayerChoice(layers: Layer[], choice: LayerChoice): {layerId: number; name: string; exists: boolean} | null {
  const usable = pickableLayers(layers);
  if (choice.kind === 'existing') {
    const found = usable.find(l => l.layerId === choice.layerId);
    return found ? {layerId: found.layerId, name: found.name, exists: true} : null;
  }
  const name = choice.name.trim();
  if (name === '') {
    return null;
  }
  const same = usable.find(l => l.name === name);
  if (same) {
    return {layerId: same.layerId, name: same.name, exists: true};
  }
  const highest = layers.reduce((m, l) => Math.max(m, l.layerId), -1);
  return {layerId: highest + 1, name, exists: false};
}

export const NO_LAYERS_MESSAGE =
  "This is a real-time recognition note. These notes have no layers, so Tone Fill can't add tone to them. Use a standard note instead.";

/** The error code the device gives when a plugin asks for the layers of a real-time recognition note. */
export const RECOGNITION_NOTE_ERROR_CODE = 804;

/**
 * Whether the page can take tone, and the sentence to show. `layers` is null while they are still being read.
 * A note whose layer list holds only the background layer, or nothing, cannot be filled: a real-time recognition note
 * answers getLayers with error 804, which `readLayers` turns into an empty list.
 */
export function layersVerdict(layers: Layer[] | null): {canFill: boolean; message: string | null} {
  if (layers === null) {
    return {canFill: false, message: null};
  }
  return pickableLayers(layers).length === 0 ? {canFill: false, message: NO_LAYERS_MESSAGE} : {canFill: true, message: null};
}

/** True for a Supernote note. Tone Fill shows in notes only; a PDF or other document is refused. */
export function isNoteFile(filePath: string): boolean {
  return filePath.toLowerCase().endsWith('.note');
}

// ---- The list window --------------------------------------------------------------------------------------------------

/** How many pixels short of the end of a list still count as the end, so a list scrolled to its last row hides the marker. */
export const MORE_BELOW_TOLERANCE = 4;

/**
 * Whether "▼ More below" shows under a list: true while the list (`contentHeight`) is taller than its window
 * (`windowHeight`) and is not scrolled to the end. False when it fits, and false before the heights are known (zero).
 */
export function showsMoreBelow(contentHeight: number, windowHeight: number, scrollY: number, tolerance: number = MORE_BELOW_TOLERANCE): boolean {
  if (contentHeight <= 0 || windowHeight <= 0) {
    return false;
  }
  return contentHeight - (Math.max(0, scrollY) + windowHeight) > tolerance;
}
