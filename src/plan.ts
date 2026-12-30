/**
 * The screen's rules: the choices, the row texts, the sentences the screen shows, and which old tone is removed.
 * Pure: nothing here imports sn-plugin-lib, so all of it is unit-tested with `npm test`.
 */
import {BUTTON_EDGE_TONE, BUTTON_TONE_FILL} from './buttons';
import type {Point, Rect, Size} from './geometry';
import {ELEMENT_SHAPE, ELEMENT_STROKE, PEN_UNITS_PER_PX} from './outline';
import {OLD_TONE_TAG, isOldToneTag, isOtherPluginTag, readTag, type TonePart} from './tag';
import {
  NO_FADE,
  REACH_SHARE,
  SOLID_LINE_PX,
  SOLID_PITCH_PX,
  TONE_CELL,
  areaGridOf,
  edgeBandFrom,
  edgeGridOf,
  edgeGroundFromNative,
  edgeLines,
  fadeShare,
  findEdgeBand,
  findEdgeGround,
  findInside,
  findInsideBoth,
  inRegion,
  insideFromNative,
  isNativeAreaGone,
  linesFromNative,
  type NativeEdgeLinesRequest,
  isBentLine,
  isNativeBandGone,
  piecesOf,
  toneLines,
  usableStrokes,
} from './tone';
import type {
  Angle,
  BentLine,
  Boundary,
  CloseGaps,
  EdgeBand,
  EdgeGround,
  EdgeOptions,
  EdgePattern,
  EdgeResult,
  EdgeToneOptions,
  EdgeWidth,
  Fade,
  FadeShape,
  FadeToward,
  GridShape,
  Hand,
  InnerShapes,
  InsideResult,
  Light,
  NativeEdgeBandAnswer,
  NativeGrid,
  NativeInsideSide,
  NativeToneAnswer,
  NativeToneRequest,
  OutlineStroke,
  Pattern,
  Reach,
  Region,
  Shadow,
  ToneLine,
  ToneMark,
  ToneOptions,
  ToneSize,
  TowardLight,
} from './tone';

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
 * The patterns of Edge tone: the six of Shape tone and Strokes, short strokes off the line. Shape tone never offers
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

/**
 * The presets of the Preset row (named Style in the code). A tap on one sets three other rows at once, and the tapped
 * preset is kept as a setting of its own (ToneSettings.preset), so the row can show it as chosen.
 */
export type Style = 'plain' | 'cleanLines' | 'etching' | 'loosePen';

/** What a style sets: Hand, "Toward the light", and the pattern, or null when the style keeps the pattern (Plain). */
export type StyleRecipe = {pattern: Pattern | null; hand: Hand; towardLight: TowardLight};

/** The four presets, in the order of the Preset row, each with the three rows it sets. The table is on TASK-0016. */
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

/**
 * The Background row (TASK-0034): a solid colour the fill draws first, with the pattern's marks over it, or None. The
 * colours are the pen shades, lightest first after None. None has no square of its own: the screen shows the word.
 */
export const BACKGROUND_CHOICES: (Choice<number | null> & {swatch: string | null})[] = [
  {value: null, label: 'None', swatch: null},
  ...[...SHADE_CHOICES].reverse(),
];

/**
 * The "Background covers" row (TASK-0037), the last row of Shape tone's Shading page since TASK-0038: where the
 * background is drawn. 'whole' puts it under the whole shape, as before this row existed. 'shade' puts it only where the
 * Shading page puts shade, ending in a hard edge where the shade reaches nothing; the lit part keeps the paper.
 */
export type Covers = 'whole' | 'shade';
export const COVERS_CHOICES: Choice<Covers>[] = [
  {value: 'whole', label: 'Whole shape'},
  {value: 'shade', label: 'Shade only'},
];

// The shading has a page of its own, the Shading page, opened from the Shading row. Its rows follow.

/**
 * How the area is shaded from the light (TASK-0031). None: an even tone. Flat: the area is one flat surface, shaded
 * straight across from the light, or in rings around the middle with the light at Front. Form: the shadow follows the
 * outline, as on a rounded form. fadeOf turns it into the fade the tone maths takes.
 */
export type Shading = 'none' | 'flat' | 'form';

export const SHADING_CHOICES: Choice<Shading>[] = [
  {value: 'none', label: 'None'},
  {value: 'flat', label: 'Flat'},
  {value: 'form', label: 'Form'},
];

/** The word in the middle of the Light pad: the light comes from the front, straight at the page. */
export const FRONT_LABEL = 'Front';

/** One cell of the Light pad: where the light comes from, what the cell shows, and the place in words. */
export type LightCell = {value: Light; arrow: string; label: string};

/**
 * The Light pad, row by row as on the screen: eight arrows with "Front" in the middle. The Shading page and Edge tone's
 * Shadow page both show it, and both set the one shared light.
 */
export const LIGHT_PAD: LightCell[][] = [
  [
    {value: 'upLeft', arrow: '↖', label: 'Top left'},
    {value: 'up', arrow: '↑', label: 'Top'},
    {value: 'upRight', arrow: '↗', label: 'Top right'},
  ],
  [
    {value: 'left', arrow: '←', label: 'Left'},
    {value: 'front', arrow: FRONT_LABEL, label: FRONT_LABEL},
    {value: 'right', arrow: '→', label: 'Right'},
  ],
  [
    {value: 'downLeft', arrow: '↙', label: 'Bottom left'},
    {value: 'down', arrow: '↓', label: 'Bottom'},
    {value: 'downRight', arrow: '↘', label: 'Bottom right'},
  ],
];

/** The pages with a Light pad: Shape tone's Shading page ('fade') and Edge tone's Shadow page. */
export type LightPage = 'fade' | 'shadow';

/**
 * What a tap on the Light pad changes. On the Shading page, Front also sets "Fades toward" to Middle, so Flat and Form
 * with the light at Front start with a light middle and dark edges, as light from the front gives. An arrow leaves
 * "Fades toward" as it is. On Edge tone's Shadow page only the light changes, because Edge tone has no "Fades toward".
 */
export function pickLight(light: Light, page: LightPage): Partial<Pick<ToneSettings, 'light' | 'fadeToward'>> {
  return page === 'fade' && light === 'front' ? {light, fadeToward: 'middle'} : {light};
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

/** The Boundary row: the shadow fades out (Soft) or stops at a clean line (Hard). Shared by Flat, Form and Edge tone. */
export const BOUNDARY_CHOICES: Choice<Boundary>[] = [
  {value: 'soft', label: 'Soft'},
  {value: 'hard', label: 'Hard'},
];

/** The Reach row: how much of the area lies in shadow (REACH_SHARE). Flat and Form. */
export const REACH_CHOICES: Choice<Reach>[] = [
  {value: 'third', label: 'A third'},
  {value: 'half', label: 'Half'},
  {value: 'most', label: 'Most'},
  {value: 'all', label: 'All'},
];

/** The Core row: a darker band just inside the edge of the shadow. Shared by Flat, Form and Edge tone's Form shadow. */
export const CORE_CHOICES: Choice<boolean>[] = [
  {value: false, label: 'Off'},
  {value: true, label: 'On'},
];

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
  /**
   * The colour drawn under the marks, a pen colour as `shade`, or null for None. Shared by Shape tone and Edge tone, as
   * Shade is; backgroundOf says whether it is drawn (TASK-0034, TASK-0036).
   */
  background: number | null;
  /** Where Shape tone's background is drawn: under the whole shape or under the shade only (TASK-0037). */
  covers: Covers;
  /** The choices of the Shading page: None, Flat or Form, and how the fade runs. */
  shading: Shading;
  fadeToward: FadeToward;
  fadeTo: number;
  /** Where the light comes from: read by Flat and Form on the Shading page and by Edge tone. One value for both screens. */
  light: Light;
  /** The shadow's edge, Soft or Hard: shared by Flat, Form and Edge tone. */
  boundary: Boundary;
  /** How much of the area lies in shadow: Flat and Form. */
  reach: Reach;
  /** The core shadow, on or off: shared by Flat, Form and Edge tone's Form shadow. */
  core: boolean;
  closeGaps: CloseGaps;
  inner: InnerShapes;
  oldTone: OldTone;
  layerName: string;
  /**
   * The preset the Preset row shows as chosen, or null for none. A tap on a preset sets it (applyStyle); a change of
   * Hand or "Toward the light" by hand clears it (changeToneRows); a change of any other row leaves it. TASK-0025.
   */
  preset: Style | null;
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
  background: null,
  covers: 'whole',
  shading: 'none',
  fadeToward: 'edges',
  fadeTo: FADE_TO_DEFAULT,
  light: 'upLeft',
  boundary: 'soft',
  reach: 'half',
  core: false,
  closeGaps: 'off',
  inner: 'fill',
  oldTone: 'replace',
  layerName: TONE_LAYER_NAME,
  preset: 'plain',
};

// ---- The Preset row ---------------------------------------------------------------------------------------------------

/** The three rows a preset sets, and the chosen preset. */
type StyledRows = Pick<ToneSettings, 'pattern' | 'hand' | 'towardLight'> & {preset?: Style | null};

/**
 * The settings after a tap on a preset: its Pattern, Hand and "Toward the light", and the preset shown as chosen; every
 * other setting as it was. Plain keeps the pattern.
 */
export function applyStyle<S extends StyledRows>(settings: S, style: Style): S {
  const recipe = STYLE_CHOICES.find(s => s.value === style) as StyleRecipe;
  return {...settings, pattern: recipe.pattern ?? settings.pattern, hand: recipe.hand, towardLight: recipe.towardLight, preset: style};
}

/** The rows whose change by hand clears the chosen preset: the two a preset sets besides Pattern. */
export const ROWS_THAT_CLEAR_PRESET: ('hand' | 'towardLight')[] = ['hand', 'towardLight'];

/**
 * The settings after a change of rows by hand, on any page. A change of Hand or "Toward the light" to another value
 * clears the chosen preset. A change of any other row leaves it: Pattern, Angle, Density, Size, Shade, Background, the Shading page,
 * the Shadow page and the main screen's rows. So a preset stays chosen when the pattern changes. A tap on a preset is
 * not such a change: it goes through applyStyle.
 */
export function changeRows(settings: ToneSettings, patch: Partial<Omit<ToneSettings, 'preset'>>): ToneSettings {
  const clears = ROWS_THAT_CLEAR_PRESET.some(row => patch[row] !== undefined && patch[row] !== settings[row]);
  return {...settings, ...patch, preset: clears ? null : settings.preset};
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

/** Keeps the choices for the next opening of either screen: Shape tone, or Edge tone, which shares these choices. */
export function rememberSettings(settings: ToneSettings): void {
  rememberedSettings = {...settings};
}

// ---- The row texts ----------------------------------------------------------------------------------------------------

/** Every row with a name: the rows of the main screen and the rows of the Tone page. */
export type RowKey = 'tone' | 'fade' | 'closeGaps' | 'inner' | 'oldTone' | 'layer' | 'style' | 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight' | 'shade' | 'background';
/** The rows of the main screen, top to bottom. The Tone, Shading and Layer rows each open a page of their own. */
export const MAIN_ROWS: RowKey[] = ['tone', 'fade', 'closeGaps', 'inner', 'oldTone', 'layer'];
/** The rows of the Tone page, top to bottom, on both screens (tonePageRows). */
export const TONE_PAGE_ROWS: RowKey[] = ['style', 'pattern', 'angle', 'density', 'size', 'hand', 'towardLight', 'shade', 'background'];

export const ROW_NAMES: Record<RowKey, string> = {
  tone: 'Tone',
  style: 'Preset',
  pattern: 'Pattern',
  angle: 'Angle',
  density: 'Density',
  size: 'Size',
  hand: 'Hand',
  towardLight: 'Toward the light',
  shade: 'Shade',
  background: 'Background',
  fade: 'Shading',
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
  fade: 'Shades the area from the light: Flat, as one flat surface, or Form, by its outline.',
  style: 'A preset sets Pattern, Hand and Toward the light. Plain keeps the pattern.',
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
};

/** The Layer row's text when the shade is White: white tone must lie above the drawing it covers. */
export const LAYER_DESCRIPTION_WHITE = 'White covers the ink on layers below it. Keep this layer above the drawing it covers.';

/**
 * The Layer row's text for this shade and the background that is drawn (backgroundOn; null for none): the White text when
 * either is White.
 */
export function layerDescription(shade: number, background: number | null = null): string {
  return shade === WHITE_SHADE || background === WHITE_SHADE ? LAYER_DESCRIPTION_WHITE : ROW_DESCRIPTIONS.layer;
}

/** The Background row's text when the marks have the background's colour: the marks would not show (TASK-0034). */
export const BACKGROUND_SAME_TEXT = 'The marks are the colour of the background, so they will not show. Change one.';

/**
 * The colour drawn under the marks, or null for none: None, or a Solid pattern, which is one colour already and so has
 * no background. Every other pattern takes one, Strokes included (TASK-0036). In Edge tone `pattern` is the pattern
 * it draws (edgePatternOf); backgroundOn does that.
 */
export function backgroundOf(settings: {pattern: EdgePattern; background?: number | null}): number | null {
  return settings.pattern === 'solid' ? null : settings.background ?? null;
}

// ---- The "Background covers" row (TASK-0037, TASK-0038) ----

/**
 * The "Background covers" row's name. It is not a FadeRowKey: only Shape tone's Shading page has it, as its last row,
 * under Core (shadingPageRows). It was the Tone page's "Covers" row until TASK-0038.
 */
export const COVERS_ROW_NAME = 'Background covers';
/** The row's usual text, also while Shading is None. */
export const COVERS_DESCRIPTION = 'Whole shape: a base colour everywhere. Shade only: just under the shaded part.';
/** The row's text when no background is drawn (Background is None, or Pattern is Solid): the Tone page sets one. */
export const COVERS_NEEDS_BACKGROUND_TEXT = 'Needs a Background colour. Choose one on the Tone page.';

type CoversSettings = {pattern: EdgePattern; background?: number | null; shading?: Shading; covers?: Covers};

/** Whether the "Background covers" row does anything: a background is drawn (backgroundOf) and Shading is Flat or Form. Else it is greyed. */
export function coversApplies(settings: CoversSettings): boolean {
  return backgroundOf(settings) !== null && (settings.shading ?? 'none') !== 'none';
}

/** The "Background covers" row's text: COVERS_NEEDS_BACKGROUND_TEXT when no background is drawn, else the usual text. */
export function coversDescription(settings: CoversSettings): string {
  return backgroundOf(settings) === null ? COVERS_NEEDS_BACKGROUND_TEXT : COVERS_DESCRIPTION;
}

/** True when the background is drawn under the shade only: "Background covers" is "Shade only" and the row applies (coversApplies). */
export function shadeOnly(settings: CoversSettings): boolean {
  return settings.covers === 'shade' && coversApplies(settings);
}

/** The Background row's text: BACKGROUND_SAME_TEXT when a background is drawn in the Shade's colour, else the usual text. */
export function backgroundDescription(settings: Pick<ToneSettings, 'shade' | 'background'> & {pattern: EdgePattern}): string {
  const background = backgroundOf(settings);
  return background !== null && background === settings.shade ? BACKGROUND_SAME_TEXT : ROW_DESCRIPTIONS.background;
}

/**
 * Whether a row of the Tone page does anything for this pattern and fade shape. A row that does not is greyed out.
 * A solid tone has no angle, density, size or hand. Along has no angle: its lines follow the walls. "Toward the light"
 * is for lines (Lines, Crossed, Along, Layered) with a fade. Every row applies to Layered, as to Crossed. Preset always
 * applies: it sets other rows and has no effect of its own. Strokes (Edge tone only) has no angle and no "Toward the
 * light": each stroke runs away from the line and ends at its own length. With a Hard boundary the straight, round, lit
 * and outline fades (Flat and Form on the screen) have no "Toward the light" either: their tone is flat up to the
 * boundary, so no line gets too light. Background does not apply to Solid, which is one colour already (TASK-0034).
 * `fade` is the maths' fade shape, fadeOf(settings).shape in Shape tone.
 */
export function toneRowApplies(pattern: EdgePattern, row: RowKey, fade: FadeShape = 'none', boundary: Boundary = 'soft'): boolean {
  if (pattern === 'strokes') {
    return row !== 'angle' && row !== 'towardLight';
  }
  if (row === 'background') {
    return pattern !== 'solid';
  }
  if (row === 'towardLight') {
    const flat = boundary === 'hard' && (fade === 'straight' || fade === 'round' || fade === 'lit' || fade === 'outline');
    return pattern !== 'dots' && pattern !== 'solid' && fade !== 'none' && !flat;
  }
  if (pattern === 'along') {
    return row !== 'angle';
  }
  return !(pattern === 'solid' && (row === 'angle' || row === 'density' || row === 'size' || row === 'hand'));
}

/** Whether the shading does anything for this pattern. A solid tone has none, so the Shading row is greyed out. */
export function fadeApplies(pattern: Pattern): boolean {
  return pattern !== 'solid';
}

/** What the Shading row shows under its button, in place of the shading, when the pattern has no fade. */
export const NO_FADE_NOTE = 'A solid tone has no shading.';

// ---- The Shading page ------------------------------------------------------------------------------------------------

/** The rows of the Shading page, top to bottom (TASK-0031). The Light row is the Light pad, on every choice of Shading. */
export type FadeRowKey = 'shading' | 'light' | 'fadeToward' | 'fadeTo' | 'boundary' | 'reach' | 'core';
export const FADE_ROWS: FadeRowKey[] = ['shading', 'light', 'fadeToward', 'fadeTo', 'boundary', 'reach', 'core'];

/** The Light row's name, on the Shading page and on Edge tone's Shadow page. */
export const LIGHT_ROW_NAME = 'Light';
/** The Light row's text on the Shading page. */
export const LIGHT_DESCRIPTION = 'Where the light comes from: a side, a corner, or Front. Edge tone uses it too.';

/** The names of the Shading page's rows. */
export const FADE_ROW_NAMES: Record<FadeRowKey, string> = {
  shading: 'Shading',
  light: LIGHT_ROW_NAME,
  fadeToward: 'Fades toward',
  fadeTo: 'Fade to',
  boundary: 'Boundary',
  reach: 'Reach',
  core: 'Core',
};

/** The one line of explanation under each row's name on the Shading page. */
export const FADE_ROW_DESCRIPTIONS: Record<FadeRowKey, string> = {
  shading: 'Flat: one flat surface, across or in rings. Form: the shadow follows the outline.',
  light: LIGHT_DESCRIPTION,
  fadeToward: 'With the light at Front: lighter toward the edges, or toward the middle.',
  fadeTo: 'The density where the fade ends. 0 % fades to nothing.',
  boundary: 'Soft: the shadow fades out. Hard: one flat tone that stops at a clean line.',
  reach: 'How much of the area lies in shadow, from the side away from the light.',
  core: 'On: darkest just inside the edge of the shadow, half as dark behind it.',
};

/**
 * Whether a row of the Shading page does anything for this shading and light. A row that does not is greyed out.
 * Shading always applies. Under None every other row is greyed. Under Flat and Form, Light, "Fade to", Boundary, Reach
 * and Core apply, and "Fades toward" only while the light is at Front.
 */
export function fadeRowApplies(shading: Shading, row: FadeRowKey, light: Light): boolean {
  if (row === 'shading') {
    return true;
  }
  if (shading === 'none') {
    return false;
  }
  return row !== 'fadeToward' || light === 'front';
}

type FadeSettings = Pick<ToneSettings, 'shading' | 'fadeToward' | 'fadeTo' | 'light' | 'boundary' | 'reach' | 'core'>;

/**
 * The fade the tone maths takes, from the choices of the Shading page. None is no fade. Flat and Form take the light
 * and the profile (Reach, Boundary, Core). Flat with an arrow is the maths' 'straight' fade, lightest on the light's
 * side; Flat with Front is the 'round' fade, in rings around the middle. Form with an arrow is the 'lit' fade; Form with
 * Front is the 'outline' fade, along all the walls. With Front, "Fades toward" says which way; the direction is not
 * read then and is given as 'down'.
 */
export function fadeOf(settings: FadeSettings): Fade {
  const {shading, fadeToward, fadeTo, light} = settings;
  if (shading === 'none') {
    return {shape: 'none', direction: 'down', toward: fadeToward, to: fadeTo};
  }
  const profile = {reach: REACH_SHARE[settings.reach], boundary: settings.boundary, core: settings.core};
  if (light === 'front') {
    return {shape: shading === 'flat' ? 'round' : 'outline', direction: 'down', toward: fadeToward, to: fadeTo, profile};
  }
  return {shape: shading === 'flat' ? 'straight' : 'lit', direction: light, toward: fadeToward, to: fadeTo, profile};
}

/** Everything the tone maths takes, from the choices of the Tone and Shading pages. The fill and the sample both use it. */
export function toneOptionsOf(settings: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight'> & FadeSettings): ToneOptions {
  const {pattern, angle, density, size, hand, towardLight} = settings;
  return {pattern, angle, density, size, fade: fadeOf(settings), hand, towardLight};
}

// ---- The Tone and Shading rows of the main screen --------------------------------------------------------------------

/** The word on the button of the Tone row and of the Shading row; a tap opens the row's page. */
export const OPEN_PAGE_LABEL = 'Change';

/** One setting as the Tone and Shading rows show it under their button: its name, and its value under the name. */
export type NamedValue = {name: string; value: string};

const labelOf = <T>(choices: Choice<T>[], value: T): string => choices.find(c => c.value === value)?.label ?? String(value);

/**
 * The settings of the Tone page that apply to the pattern, for the Tone row: Pattern "Lines", Angle "45°",
 * Density "30 %", Size "Medium", Shade "Black". A solid tone shows Pattern and Shade only. Hand and "Toward the light"
 * show only when they are not at their defaults (Even, Stops), so the row stays one line long. Background shows after
 * Shade only when a background is drawn (backgroundOf). Whether it covers the shade only is on the Shading row (fadeSummary).
 */
export function toneSummary(
  settings: Pick<ToneSettings, 'angle' | 'density' | 'size' | 'shade'> & Partial<Pick<ToneSettings, 'hand' | 'towardLight' | 'boundary' | 'background'>> & {pattern: EdgePattern; fade?: FadeShape},
): NamedValue[] {
  const hand = settings.hand ?? DEFAULT_SETTINGS.hand;
  const towardLight = settings.towardLight ?? DEFAULT_SETTINGS.towardLight;
  const all: [RowKey, string][] = [
    ['pattern', labelOf(EDGE_PATTERN_CHOICES, settings.pattern)],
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
  // The background shows only when one is drawn (TASK-0034).
  const background = backgroundOf(settings);
  if (background !== null) {
    all.push(['background', labelOf(BACKGROUND_CHOICES, background)]);
  }
  return all
    .filter(([row]) => toneRowApplies(settings.pattern, row, settings.fade ?? 'none', settings.boundary ?? DEFAULT_SETTINGS.boundary))
    .map(([row, value]) => ({name: ROW_NAMES[row], value}));
}

/** Where the light comes from in words: "Front", or the arrow and the side or corner, "↖ Top left". */
export function lightWords(light: Light): string {
  const cell = LIGHT_PAD.flat().find(c => c.value === light) as LightCell;
  return light === 'front' ? FRONT_LABEL : `${cell.arrow} ${cell.label}`;
}

/** Boundary and Core show on a summary row only when they are not at their defaults (Soft, Off), so the row stays short. */
const atDefault = (row: 'boundary' | 'core', settings: Pick<ToneSettings, 'boundary' | 'core'>): boolean => settings[row] === DEFAULT_SETTINGS[row];

/**
 * The shading for the Shading row of the main screen: one named value for each row of the Shading page that applies to
 * the shading and light, in the page's order. None shows Shading alone. Flat and Form show Light ("↖ Top left" or
 * "Front"), "Fades toward" only with Front, "Fade to" and Reach; Boundary and Core only when they are Hard and On.
 * After them, "Background covers: Shade only" when the background will be drawn under the shade only (shadeOnly,
 * TASK-0038); with "Whole shape", or where the row is greyed, nothing.
 */
export function fadeSummary(settings: FadeSettings & CoversSettings): NamedValue[] {
  const valueOf = (row: FadeRowKey): string => {
    switch (row) {
      case 'shading':
        return labelOf(SHADING_CHOICES, settings.shading);
      case 'light':
        return lightWords(settings.light);
      case 'fadeToward':
        return labelOf(FADE_TOWARD_CHOICES, settings.fadeToward);
      case 'fadeTo':
        return `${settings.fadeTo} %`;
      case 'boundary':
        return labelOf(BOUNDARY_CHOICES, settings.boundary);
      case 'reach':
        return labelOf(REACH_CHOICES, settings.reach);
      case 'core':
        return labelOf(CORE_CHOICES, settings.core);
    }
  };
  const rows = FADE_ROWS.filter(row => fadeRowApplies(settings.shading, row, settings.light))
    .filter(row => !((row === 'boundary' || row === 'core') && atDefault(row, settings)))
    .map(row => ({name: FADE_ROW_NAMES[row], value: valueOf(row)}));
  return shadeOnly(settings) ? [...rows, {name: COVERS_ROW_NAME, value: labelOf(COVERS_CHOICES, 'shade')}] : rows;
}

// ---- The drawn sample --------------------------------------------------------------------------------------------------

/** The Sample row: its name and the one line under it. */
export const SAMPLE_NAME = 'Sample';
export const SAMPLE_DESCRIPTION = 'The tone at its real size, as the fill will draw it.';

/**
 * The ground the sample is drawn on: dark grey for white tone with no background, because white on white shows nothing;
 * else white. With a background the white marks lie on it, and the ground shows the paper around the areas.
 */
export function sampleGround(shade: number, background: number | null = null): string {
  return shade === WHITE_SHADE && background === null ? '#9d9d9d' : '#ffffff';
}

/**
 * The side of the Sample row's two square boxes on the A5 X2, in page pixels (4.5 cm): the sample, and the overview
 * beside it (TASK-0077). At 600 the main page had to scroll by a few lines, so the boxes became this much smaller
 * (TASK-0084). Some other pages still scroll under the row.
 */
export const SAMPLE_SIDE_PX = 532;
/** The margin each row keeps at the left and at the right of the screen, in layout units. */
export const ROW_MARGIN = 30;
/** The width of the frame round each of the two boxes, in layout units. */
export const SAMPLE_FRAME = 1;
/** The space left of each of the two boxes, in layout units. */
export const SAMPLE_GAP = 16;
/** The Sample row's name and text keep at least this width, in layout units. */
export const SAMPLE_TEXT_MIN_WIDTH = 230;

/**
 * The side of the two boxes on a screen this wide (in layout units), in page pixels: SAMPLE_SIDE_PX, or as much less as
 * the narrower screen needs to keep SAMPLE_TEXT_MIN_WIDTH for the text. A whole number of cells.
 */
export function sampleSide(screenWidth: number, pixelRatio: number): number {
  const room = (screenWidth - 2 * ROW_MARGIN - SAMPLE_TEXT_MIN_WIDTH - 2 * (SAMPLE_GAP + 2 * SAMPLE_FRAME)) / 2;
  return Math.max(1, Math.floor(Math.min(SAMPLE_SIDE_PX, room * pixelRatio) / TONE_CELL)) * TONE_CELL;
}

/** The sample box of this many page pixels, square unless a height is given, rounded to whole cells: its top left corner is the page point (0, 0). */
export function sampleBox(width: number, height: number = width): Size {
  return {width: Math.max(1, Math.round(width / TONE_CELL)) * TONE_CELL, height: Math.max(1, Math.round(height / TONE_CELL)) * TONE_CELL};
}

/**
 * A rectangle of this many page pixels as a region: every cell is to fill. Its top left corner is the page point (0, 0).
 * The width and height are rounded to whole cells. The unit tests use it as a plain area; the sample no longer does.
 */
export function sampleRegion(width: number, height: number = width): Region {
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

// ---- The sample scene ------------------------------------------------------------------------------------------------
// Shape tone's sample shows a small scene until the user's own area shows: a ball and a flat rectangle, shaded by the
// same code a fill runs. The sample draws the outlines itself, in black, over the tone. TASK-0027. Edge tone has no
// scene: its boxes stay empty until the user's own drawing is there (TASK-0095).

/** A circle outline the sample draws: its centre and radius in page pixels, and the line's width. */
export type SampleRing = {x: number; y: number; r: number; widthPx: number};
/** A rectangle outline the sample draws, in page pixels, and the line's width. */
export type SampleFrame = Rect & {widthPx: number};
/** What the sample draws in black over the tone: rings, rectangle outlines, and straight pieces (lassoed lines, the sun). */
export type SampleOutlines = {rings: SampleRing[]; frames: SampleFrame[]; pieces: ToneMark[]};

/** The radius of the ball in the scene, in page pixels. */
export const SAMPLE_BALL_RADIUS_PX = 50;
/** The width of the outlines of Shape tone's scene, in page pixels: thin, to show where each area ends. */
export const TONE_SAMPLE_LINE_PX = 2;

/** Marks that are all straight, for the sample to draw: a bent line comes as its straight pieces. */
export function straightPieces(lines: ToneLine[]): ToneMark[] {
  return lines.flatMap(line => (isBentLine(line) ? piecesOf(line) : [line]));
}

/**
 * The box the screen draws for a ring, in page pixels from the sample's top left corner: a square around the circle as
 * wide as the circle and its line, with a border as wide as the line and corners rounded to a circle.
 */
export function ringBox(ring: SampleRing): {left: number; top: number; size: number; border: number; radius: number} {
  const outer = ring.r + ring.widthPx / 2;
  return {left: ring.x - outer, top: ring.y - outer, size: 2 * outer, border: ring.widthPx, radius: outer};
}

/** The box the screen draws for a rectangle outline: the rectangle grown by half the line, with a border as wide as the line. */
export function frameBox(frame: SampleFrame): {left: number; top: number; width: number; height: number; border: number} {
  const half = frame.widthPx / 2;
  return {left: frame.left - half, top: frame.top - half, width: frame.right - frame.left + frame.widthPx, height: frame.bottom - frame.top + frame.widthPx, border: frame.widthPx};
}

/** The straight pieces of a line through these points, each this wide. */
const piecesThrough = (points: Point[], widthPx: number): ToneMark[] => points.slice(1).map((b, k) => ({a: points[k], b, widthPx}));

/** A region on a grid of TONE_CELL cells from page cell (col, row), cols × rows, with the cells whose centre is inside. */
function cellRegion(col: number, row: number, cols: number, rows: number, inside: (p: Point) => boolean): Region {
  const cell = TONE_CELL;
  const origin = {x: col * cell, y: row * cell};
  const cells = new Uint8Array(cols * rows);
  let count = 0;
  let minC = cols;
  let maxC = -1;
  let minR = rows;
  let maxR = -1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (inside({x: origin.x + (c + 0.5) * cell, y: origin.y + (r + 0.5) * cell})) {
        cells[r * cols + c] = 1;
        count++;
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
      }
    }
  }
  const bounds =
    count > 0
      ? {left: origin.x + minC * cell, top: origin.y + minR * cell, right: origin.x + (maxC + 1) * cell, bottom: origin.y + (maxR + 1) * cell}
      : {left: origin.x, top: origin.y, right: origin.x, bottom: origin.y};
  return {cols, rows, cell, origin, cells, bounds, areaPx: count * cell * cell, areas: count > 0 ? 1 : 0};
}

/** A region on the cells that cover this page rectangle. */
function rectRegion(rect: Rect, inside: (p: Point) => boolean): Region {
  const col = Math.floor(rect.left / TONE_CELL);
  const row = Math.floor(rect.top / TONE_CELL);
  return cellRegion(col, row, Math.ceil(rect.right / TONE_CELL) - col, Math.ceil(rect.bottom / TONE_CELL) - row, inside);
}

/**
 * Shape tone's scene in a sample box of this size: a ball on the left and a flat rectangle on the right, each an area of
 * its own (as Inner shapes Each makes them), so each gets the tone and its fade by itself. `region` is what toneMarks
 * fills; `outlines` is what the sample draws, TONE_SAMPLE_LINE_PX wide.
 */
export function toneSampleScene(box: Size): {region: Region; outlines: SampleOutlines} {
  const r = SAMPLE_BALL_RADIUS_PX;
  const margin = (box.height - 2 * r) / 2;
  const ball = {x: Math.round(box.width * 0.21), y: box.height / 2, r};
  // As far from the right side as the ball is from the left one. In a box much wider than high, as far as from the top.
  const side = Math.min(margin, ball.x - r);
  const flat = {left: Math.round(box.width * 0.42), top: margin, right: box.width - side, bottom: box.height - margin};
  const ballPart = rectRegion({left: ball.x - r, top: ball.y - r, right: ball.x + r, bottom: ball.y + r}, p => Math.hypot(p.x - ball.x, p.y - ball.y) <= r);
  const flatPart = rectRegion(flat, p => p.x >= flat.left && p.x <= flat.right && p.y >= flat.top && p.y <= flat.bottom);
  const parts = [ballPart, flatPart];
  const whole = rectRegion({left: 0, top: 0, right: box.width, bottom: box.height}, p => parts.some(part => inRegion(part, p)));
  return {
    region: {...whole, areas: parts.length, parts},
    outlines: {rings: [{...ball, widthPx: TONE_SAMPLE_LINE_PX}], frames: [{...flat, widthPx: TONE_SAMPLE_LINE_PX}], pieces: []},
  };
}

/** The sun mark: a dot SUN_DOT_PX across with SUN_RAYS short rays round it, SUN_RADIUS_PX from its middle to a ray's end. */
export const SUN_RADIUS_PX = 15;
const SUN_DOT_PX = 10;
const SUN_RAYS = 8;
const SUN_RAY_FROM_PX = 9;
const SUN_RAY_PX = 2;

/** How far the light's side lies from the middle, as -1, 0 or 1 across and down. */
const LIGHT_SIDE: Record<Light, {x: number; y: number}> = {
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

/**
 * Where the sun mark's middle lies in a sample box of this size: at the corner the light comes from, at the middle of
 * the side, or in the middle of the box for Front. The whole mark lies inside the box. Null: no sun (no light).
 */
export function sunPlace(box: Size, light: Light | null): Point | null {
  if (light === null) {
    return null;
  }
  const side = LIGHT_SIDE[light];
  const inset = SUN_RADIUS_PX + 2;
  return {x: box.width / 2 + side.x * (box.width / 2 - inset), y: box.height / 2 + side.y * (box.height / 2 - inset)};
}

/** The sun mark as straight marks for the sample to draw in black: a dot and its rays. None when sunPlace is null. */
export function sunMarks(box: Size, light: Light | null): ToneMark[] {
  const at = sunPlace(box, light);
  if (!at) {
    return [];
  }
  const marks: ToneMark[] = [{a: at, b: {x: at.x + 1, y: at.y}, widthPx: SUN_DOT_PX}];
  for (let k = 0; k < SUN_RAYS; k++) {
    const t = (2 * Math.PI * k) / SUN_RAYS;
    const along = (d: number) => ({x: at.x + d * Math.cos(t), y: at.y + d * Math.sin(t)});
    // The ray's round ends add half its width at each end, so it is drawn short of SUN_RADIUS_PX by that much.
    marks.push({a: along(SUN_RAY_FROM_PX), b: along(SUN_RADIUS_PX - SUN_RAY_PX / 2), widthPx: SUN_RAY_PX});
  }
  return marks;
}

/** How far the white patch under the sun mark reaches past its rays. */
const SUN_PATCH_EDGE_PX = 2;

/**
 * The round patch under a sun mark, for the screen to draw in SAMPLE_PAPER over the tone, so that the sun can be seen on
 * it (TASK-0097). It is made from the sun's own marks, so it always lies where the sun is. None without a sun.
 */
export const sunPatch = (sun: ToneMark[]): ToneMark[] => sun.slice(0, 1).map(dot => ({...dot, widthPx: 2 * (SUN_RADIUS_PX + SUN_PATCH_EDGE_PX)}));

/** The light the sun mark of Shape tone's sample shows: the light for Flat and Form, else none. */
export const toneSampleLight = (settings: Pick<ToneSettings, 'shading' | 'light'>): Light | null => (settings.shading === 'none' ? null : settings.light);

// ---- The sample from the user's own drawing (FEAT-0012) ------------------------------------------------------------------
// The sample can show a piece of the lassoed area or line at actual size. The *window* is the part of the page it shows:
// a rectangle as large as the sample box. None of this has a screen in it; the screen only draws what it returns.

/** The Sample row's text when it shows a piece of the user's own area (Shape tone) or line (Edge tone). */
export const SAMPLE_REAL_DESCRIPTION: Record<ScreenKind, string> = {
  fill: 'Left: your whole area. Right: the framed part, actual size. Drag in either to move.',
  edge: 'Left: your whole line. Right: the framed part, actual size. Drag in either to move.',
};

/** The Sample row's text: the real sample's when the real sample shows, else one that fits Shape tone's scene and Edge tone's empty boxes. */
export const sampleDescription = (kind: ScreenKind, real: boolean): string => (real ? SAMPLE_REAL_DESCRIPTION[kind] : SAMPLE_DESCRIPTION);

/** The pieces of a drag are drawn again at most this often, in ms, while the finger moves. 0: only when the finger lifts. */
export const SAMPLE_DRAG_REDRAW_MS = 250;

/** Whether the sample is drawn again now, in the middle of a drag, the last draw having been at `lastDrawnAt` (ms). */
export const redrawDuringDrag = (lastDrawnAt: number, now: number, every: number = SAMPLE_DRAG_REDRAW_MS): boolean => every > 0 && now - lastDrawnAt >= every;

/** A touch on the sample that ended with less than this many layout units of movement is a tap, not a drag. */
export const SAMPLE_TAP_SLOP = 8;
/** Two taps this close in time (ms) and place (layout units) are a double tap. */
export const SAMPLE_DOUBLE_TAP_MS = 350;
export const SAMPLE_DOUBLE_TAP_PX = 24;

/** A touch on the sample that ended: when (ms) and where (layout units), and whether it moved too far to be a tap. */
export type SampleTouch = {at: number; x: number; y: number; moved: number};

/** Whether a touch that ended after this much movement, in layout units, is a tap. */
export const isTap = (movedPx: number): boolean => movedPx < SAMPLE_TAP_SLOP;

/** Whether two touches that ended are a double tap: both taps, within SAMPLE_DOUBLE_TAP_MS and SAMPLE_DOUBLE_TAP_PX. */
export function isDoubleTap(previous: SampleTouch | null, now: SampleTouch): boolean {
  return previous !== null && isTap(previous.moved) && isTap(now.moved) && now.at - previous.at <= SAMPLE_DOUBLE_TAP_MS && Math.hypot(now.x - previous.x, now.y - previous.y) <= SAMPLE_DOUBLE_TAP_PX;
}

/** The device log's line when a drag on the sample ends: "sample: at 412, 830, moved 2 times". */
export const sampleDragLine = (at: Point, moves: number): string => `sample: at ${Math.round(at.x)}, ${Math.round(at.y)}, moved ${plural(moves, 'time', 'times')}`;

/** The rectangle of the page the window must stay inside: the area's bounds, and for Edge tone also the lassoed strokes'. */
export function sampleLimits(kind: ScreenKind, found: Region | null, strokes: OutlineStroke[]): Rect | null {
  // Widened rectangle by rectangle: Math.min and Math.max take only so many arguments, and a line has many points.
  const limits: Rect = {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity};
  const take = (left: number, top: number, right: number, bottom: number) => {
    limits.left = Math.min(limits.left, left);
    limits.top = Math.min(limits.top, top);
    limits.right = Math.max(limits.right, right);
    limits.bottom = Math.max(limits.bottom, bottom);
  };
  if (found && found.areas > 0) {
    take(found.bounds.left, found.bounds.top, found.bounds.right, found.bounds.bottom);
  }
  if (kind === 'edge') {
    for (const stroke of strokes) {
      const half = stroke.widthPx / 2;
      for (const p of stroke.points) {
        take(p.x - half, p.y - half, p.x + half, p.y + half);
      }
    }
  }
  return limits.left <= limits.right ? limits : null;
}

/** One side of a window: kept inside [from, to]; on a side narrower than the window, centred on it. */
const windowSide = (at: number, from: number, to: number, size: number): number => (to - from <= size ? from + (to - from - size) / 2 : Math.min(Math.max(at, from), to - size));

/**
 * The window's corner after the finger moved dx, dy page pixels, kept inside the limits. The picture follows the finger,
 * as a map does: a finger moved to the right shows what lies to the left, so the window moves to the left. With dx and
 * dy at 0 it moves a kept corner back inside limits that a changed setting made smaller. On a side where the limits are
 * narrower than the box the window is centred on the limits and does not move.
 */
export function moveSample(at: Point, dx: number, dy: number, limits: Rect, box: Size): Point {
  return {x: windowSide(at.x - dx, limits.left, limits.right, box.width), y: windowSide(at.y - dy, limits.top, limits.bottom, box.height)};
}

/** The point halfway along the longest of these strokes, by length; null when there is no stroke with a point. */
function middleOfLongest(strokes: OutlineStroke[]): Point | null {
  let best: {length: number; stroke: OutlineStroke} | null = null;
  for (const stroke of strokes) {
    let length = 0;
    for (let k = 1; k < stroke.points.length; k++) {
      length += Math.hypot(stroke.points[k].x - stroke.points[k - 1].x, stroke.points[k].y - stroke.points[k - 1].y);
    }
    if (stroke.points.length > 0 && (best === null || length > best.length)) {
      best = {length, stroke};
    }
  }
  if (!best) {
    return null;
  }
  const {points} = best.stroke;
  let left = best.length / 2;
  for (let k = 1; k < points.length; k++) {
    const piece = Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
    if (left <= piece && piece > 0) {
      const t = left / piece;
      return {x: points[k - 1].x + t * (points[k].x - points[k - 1].x), y: points[k - 1].y + t * (points[k].y - points[k - 1].y)};
    }
    left -= piece;
  }
  return points[points.length - 1];
}

/** Whether any cell of the region lies in this window of the page. */
function regionInWindow(region: Region, left: number, top: number, box: Size): boolean {
  const c0 = Math.max(0, Math.floor((left - region.origin.x) / region.cell));
  const c1 = Math.min(region.cols - 1, Math.ceil((left + box.width - region.origin.x) / region.cell) - 1);
  const r0 = Math.max(0, Math.floor((top - region.origin.y) / region.cell));
  const r1 = Math.min(region.rows - 1, Math.ceil((top + box.height - region.origin.y) / region.cell) - 1);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (region.cells[r * region.cols + c]) {
        return true;
      }
    }
  }
  return false;
}

/** The middle of the region's cell nearest this point; null when the region has no cell. */
function nearestCellMiddle(region: Region, to: Point): Point | null {
  let best: Point | null = null;
  let bestDistance = Infinity;
  for (let r = 0; r < region.rows; r++) {
    for (let c = 0; c < region.cols; c++) {
      if (region.cells[r * region.cols + c]) {
        const at = {x: region.origin.x + (c + 0.5) * region.cell, y: region.origin.y + (r + 0.5) * region.cell};
        const distance = Math.hypot(at.x - to.x, at.y - to.y);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = at;
        }
      }
    }
  }
  return best;
}

/**
 * Where the window starts, as its top left corner in page pixels. Shape tone: centred on the middle of the area's bounds;
 * if the window there shows none of the area (an area in pieces, with a gap in the middle), centred on the area's cell
 * nearest that middle. Edge tone: centred halfway along the longest lassoed stroke. Null when there is nothing to centre
 * on: the screen then keeps what stands in for it.
 */
export function sampleStart(kind: ScreenKind, found: Region | null, strokes: OutlineStroke[], box: Size): Point | null {
  const limits = sampleLimits(kind, found, strokes);
  if (!limits) {
    return null;
  }
  let middle: Point | null;
  if (kind === 'edge') {
    middle = middleOfLongest(strokes) ?? {x: (limits.left + limits.right) / 2, y: (limits.top + limits.bottom) / 2};
  } else {
    middle = {x: (limits.left + limits.right) / 2, y: (limits.top + limits.bottom) / 2};
    if (found && !regionInWindow(found, middle.x - box.width / 2, middle.y - box.height / 2, box)) {
      middle = nearestCellMiddle(found, middle) ?? middle;
    }
  }
  return moveSample({x: middle.x - box.width / 2, y: middle.y - box.height / 2}, 0, 0, limits, box);
}

/**
 * The window's corner to draw: the corner the user dragged to, moved back inside the limits as they now are (a setting
 * may have made the area smaller), or the starting place when none was kept (null). Null when there is nothing to show.
 */
export function sampleCorner(kind: ScreenKind, found: Region | null, strokes: OutlineStroke[], box: Size, kept: Point | null): Point | null {
  const limits = sampleLimits(kind, found, strokes);
  if (!limits) {
    return null;
  }
  return kept ? moveSample(kept, 0, 0, limits, box) : sampleStart(kind, found, strokes, box);
}

/** The area or band the work found, for sampleLimits and sampleStart: null before it is worked out, or when none was found. */
export function foundRegionOf(read: InsideRead | EdgeRead | null | undefined): Region | null {
  if (!read || 'error' in read || !read.result.ok) {
    return null;
  }
  return 'band' in read.result ? read.result.band : read.result.region;
}

/**
 * Whether the Sample row shows the user's own drawing: once marks have been worked out in this opening. When no tone lands
 * beside the lines of Edge tone the marks are empty, and the boxes show the lines alone. Until then Edge tone's boxes are
 * empty (TASK-0095) and Shape tone's sample shows its made-up scene.
 */
export function showsDrawing(latest: WorkValues['marks'] | undefined): boolean {
  return !!latest && !('error' in latest);
}

/**
 * These lines cut to the window whose top left corner is `at`, as straight marks in the sample's own coordinates (the
 * window's corner is (0, 0)). A piece across the window's edge is shortened to the edge and keeps its width; a piece wholly
 * outside is dropped; a dot inside stays. Liang-Barsky.
 */
export function cutToWindow(lines: ToneLine[], at: Point, box: Size): ToneMark[] {
  return cutMarks(straightPieces(lines), at, box);
}

function cutMarks(marks: ToneMark[], at: Point, box: Size): ToneMark[] {
  const cut: ToneMark[] = [];
  for (const m of marks) {
    const dx = m.b.x - m.a.x;
    const dy = m.b.y - m.a.y;
    let t0 = 0;
    let t1 = 1;
    let inside = true;
    const edges: [number, number][] = [
      [-dx, m.a.x - at.x],
      [dx, at.x + box.width - m.a.x],
      [-dy, m.a.y - at.y],
      [dy, at.y + box.height - m.a.y],
    ];
    for (const [p, q] of edges) {
      if (p === 0) {
        if (q < 0) {
          inside = false;
          break;
        }
      } else {
        const t = q / p;
        if (p < 0) {
          t0 = Math.max(t0, t);
        } else {
          t1 = Math.min(t1, t);
        }
      }
    }
    if (!inside || t0 > t1) {
      continue;
    }
    cut.push({
      a: {x: m.a.x + t0 * dx - at.x, y: m.a.y + t0 * dy - at.y},
      b: {x: m.a.x + t1 * dx - at.x, y: m.a.y + t1 * dy - at.y},
      widthPx: m.widthPx,
    });
  }
  return cut;
}

/**
 * The sample drawing from its parts: the marks, the background's marks, the outlines and the sun, with the colours of the
 * shade, the background and the ground. Shape tone's made-up sample and the real one both end here, so their colours cannot drift.
 */
function sampleDrawing(
  kind: ScreenKind,
  s: ToneSettings,
  strokes: boolean,
  box: Size,
  parts: {marks: ToneMark[]; background: ToneMark[]; outlines: SampleOutlines},
): SampleDrawing {
  const colours = sampleColours(kind, s, strokes);
  const drawing: SampleDrawing = {
    marks: parts.marks,
    outlines: parts.outlines,
    sun: sampleSun(kind, s, box),
    shade: colours.shade,
    ground: colours.ground,
  };
  if (colours.background !== null && parts.background.length > 0) {
    drawing.background = {marks: parts.background, colour: colours.background};
  }
  return drawing;
}

/**
 * The real sample: the window at `at` of the fill's own marks (the `marks` piece, whole), with the lassoed strokes in
 * black at their own width, and the sun. Null when the fill has no marks (none found, or an error): the screen then
 * keeps Shape tone's made-up sample, and Edge tone's boxes stay empty.
 */
export function realSample(
  kind: ScreenKind,
  marks: WorkValues['marks'] | undefined,
  strokes: OutlineStroke[],
  at: Point,
  box: Size,
  settings: ToneSettings,
  edge: EdgeSettings,
): SampleDrawing | null {
  if (!marks || 'error' in marks) {
    return null;
  }
  const pieces = strokes.flatMap(stroke => piecesThrough(stroke.points, stroke.widthPx));
  return sampleDrawing(kind, settings, edge.strokes, box, {
    marks: cutToWindow(marks.marks, at, box),
    background: cutToWindow(marks.background ?? [], at, box),
    outlines: {rings: [], frames: [], pieces: cutMarks(pieces, at, box)},
  });
}

// ---- The overview beside the sample (TASK-0077) ----------------------------------------------------------------------
// A small picture of the whole area, or of all the lines, with a frame round the part the sample shows. Positions in it
// are in "overview pixels": page pixels of the screen, from the top left corner of the overview box.

/** The empty room kept inside the overview box on every side, so the frame has room at the edge of the drawing. */
export const OVERVIEW_MARGIN_PX = 10;
/** A point of a line nearer than this to the one kept before it, in overview pixels, is left out. */
export const OVERVIEW_POINT_STEP_PX = 4;
/** The width of each of the frame's three lines (white, black, white), in overview pixels. */
export const OVERVIEW_FRAME_LINE_PX = 3;

/** How the page lies in the overview: a page point p is drawn at (x + p.x × scale, y + p.y × scale). */
export type OverviewView = {scale: number; x: number; y: number};

/**
 * The overview's scale and place in a box `side` overview pixels wide and high. It covers the window's limits
 * (sampleLimits) and every place the window can be in: on a side where the limits are narrower than the window, the
 * window's own length. It is scaled to fit inside the margin, never enlarged, and centred. It does not depend on where
 * the window is, so the picture stays still while the window moves. Null when there is nothing to show.
 */
export function overviewView(kind: ScreenKind, found: Region | null, strokes: OutlineStroke[], box: Size, side: number): OverviewView | null {
  const limits = sampleLimits(kind, found, strokes);
  if (!limits) {
    return null;
  }
  const width = Math.max(limits.right - limits.left, box.width);
  const height = Math.max(limits.bottom - limits.top, box.height);
  const scale = Math.min(1, (side - 2 * OVERVIEW_MARGIN_PX) / Math.max(width, height));
  return {scale, x: side / 2 - ((limits.left + limits.right) / 2) * scale, y: side / 2 - ((limits.top + limits.bottom) / 2) * scale};
}

const inOverview = (view: OverviewView, p: Point): Point => ({x: view.x + p.x * view.scale, y: view.y + p.y * view.scale});

/** The page point drawn at this place of the overview. */
export const overviewPagePoint = (view: OverviewView, at: Point): Point => ({x: (at.x - view.x) / view.scale, y: (at.y - view.y) / view.scale});

/**
 * The lassoed lines as the overview draws them: each at its width times the scale, never thinner than 1 pixel. Points
 * that fall together at that scale are left out; a line's last point always stays.
 */
export function overviewLines(view: OverviewView, strokes: OutlineStroke[]): ToneMark[] {
  return strokes.flatMap(stroke => {
    const kept: Point[] = [];
    stroke.points.forEach((p, k) => {
      const at = inOverview(view, p);
      const last = kept[kept.length - 1];
      if (!last || Math.hypot(at.x - last.x, at.y - last.y) >= OVERVIEW_POINT_STEP_PX) {
        kept.push(at);
      } else if (k === stroke.points.length - 1) {
        // The end of the line takes the place of the point just before it, unless that is the line's start.
        if (kept.length > 1) {
          kept[kept.length - 1] = at;
        } else {
          kept.push(at);
        }
      }
    });
    const widthPx = Math.max(1, stroke.widthPx * view.scale);
    return kept.length === 1 ? [{a: kept[0], b: kept[0], widthPx}] : piecesThrough(kept, widthPx);
  });
}

/** One of the frame's three boxes, each a border of one colour: its outer edges and the border's width. */
export type OverviewFrameBox = {left: number; top: number; width: number; height: number; border: number; black: boolean};

/**
 * The frame on the overview for the window whose top left corner is `at`: a black line along the window's edge, with a
 * white line outside it and one inside it, so it shows on white paper and on solid black tone.
 */
export function overviewFrame(view: OverviewView, at: Point, box: Size): OverviewFrameBox[] {
  const corner = inOverview(view, at);
  const line = OVERVIEW_FRAME_LINE_PX;
  // How far each box's outer edge lies outside the window's edge: the black line's middle is on that edge.
  return [1.5, 0.5, -0.5].map((lines, k) => {
    const out = lines * line;
    return {left: corner.x - out, top: corner.y - out, width: box.width * view.scale + 2 * out, height: box.height * view.scale + 2 * out, border: line, black: k === 1};
  });
}

/**
 * The window's corner for a touch on the overview. `from` is the corner when the finger came down, `grabbed` the place
 * it came down on (overview pixels) and `moved` how far it has gone since. A tap (`moved` null) centres the window on
 * the place touched. A drag moves the window with the finger; one that starts outside the frame centres the window under
 * the finger first. The window stays inside the limits.
 */
export function overviewCorner(view: OverviewView, from: Point, grabbed: Point, moved: Point | null, limits: Rect, box: Size): Point {
  const place = overviewPagePoint(view, grabbed);
  const inFrame = place.x >= from.x && place.x <= from.x + box.width && place.y >= from.y && place.y <= from.y + box.height;
  const centred = moveSample({x: place.x - box.width / 2, y: place.y - box.height / 2}, 0, 0, limits, box);
  if (!moved) {
    return centred;
  }
  // moveSample carries the picture with the finger. Here the finger carries the window, so the movement is turned round.
  return moveSample(inFrame ? from : centred, -moved.x / view.scale, -moved.y / view.scale, limits, box);
}

/** The device log's line when a tap or a drag on the overview ends: "overview: at 412, 830, moved 2 times". */
export const overviewLine = (at: Point, moves: number): string => `overview: at ${Math.round(at.x)}, ${Math.round(at.y)}, moved ${plural(moves, 'time', 'times')}`;

// ---- The pictures of the two boxes (TASK-0078) -----------------------------------------------------------------------
// The Kotlin module draws the tone as a picture, once for each box, so the screen need not lay out one View for every
// mark. It takes the fill's marks once, gives them a number, and draws any part of the page from that number.

export type PictureBox = 'sample' | 'overview';

/**
 * The marks as the module takes them, line after line: x and y of every point, how many points each line has, each
 * line's width in page pixels and its layer (PICTURE_LAYERS).
 */
export type PictureMarks = {points: number[]; counts: number[]; widths: number[]; layers: number[]};

/** The layers' numbers, in the order they are drawn (ToneFillPicture.kt). */
export const PICTURE_LAYERS = {background: 0, tone: 1, lines: 2};

/**
 * One picture to draw: the page point at its top left corner, the picture pixels per page pixel, its size, its colours
 * (background empty: none), and the thinnest the user's lines may be in picture pixels (0: as they are).
 */
export type PicturePart = {
  box: PictureBox;
  x: number;
  y: number;
  scale: number;
  width: number;
  height: number;
  ground: string;
  shade: string;
  background: string;
  ink: string;
  minLinePx: number;
};

/** What the module's drawPart resolves: the picture file's address and the milliseconds Kotlin took. */
export type PictureAnswer = {uri: string; ms: number};

/** The module's two calls for the pictures (src/supernote.ts readNativePictures gives them; jest tests give a fake). */
export type NativePictures = {
  keepMarks(marks: PictureMarks): Promise<number>;
  drawPart(id: number, part: PicturePart): Promise<PictureAnswer>;
};

/** The code the module rejects drawPart with when it no longer holds the marks of that number. */
export const PICTURE_MARKS_GONE = 'E_TONE_MARKS_GONE';

/** The colour of the user's own lines, the sun mark and the overview's frame. */
export const SAMPLE_INK = '#000000';
/** The colour of the patch under the sun mark. */
export const SAMPLE_PAPER = '#ffffff';

/**
 * The fill's marks and the user's lines for the module. Each width is what the pen draws (sampleBar's rule). A bent line
 * stays one line through its points.
 */
export function pictureMarks(marks: ToneLine[], background: ToneLine[], strokes: OutlineStroke[]): PictureMarks {
  const out: PictureMarks = {points: [], counts: [], widths: [], layers: []};
  const add = (points: Point[], widthPx: number, layer: number) => {
    for (const p of points) {
      out.points.push(p.x, p.y);
    }
    out.counts.push(points.length);
    out.widths.push(penWidthFor(widthPx) / PEN_UNITS_PER_PX);
    out.layers.push(layer);
  };
  const addLine = (line: ToneLine, layer: number) => {
    if (isBentLine(line)) {
      add(line.closed && line.points.length > 2 ? [...line.points, line.points[0]] : line.points, line.widthPx, layer);
    } else {
      add([line.a, line.b], line.widthPx, layer);
    }
  };
  background.forEach(line => addLine(line, PICTURE_LAYERS.background));
  marks.forEach(line => addLine(line, PICTURE_LAYERS.tone));
  // A stroke of one point goes as a line from the point to itself, which the module draws as a dot.
  strokes.filter(stroke => stroke.points.length > 0).forEach(stroke => add(stroke.points.length === 1 ? [stroke.points[0], stroke.points[0]] : stroke.points, stroke.widthPx, PICTURE_LAYERS.lines));
  return out;
}

/** The colours of the sample for these settings: the same for its Views and its pictures. */
function sampleColours(kind: ScreenKind, s: ToneSettings, strokes: boolean): {ground: string; shade: string; background: string | null} {
  const colour = backgroundOn(kind, s, strokes);
  const swatch = (value: number) => SHADE_CHOICES.find(c => c.value === value)?.swatch ?? '#000000';
  return {ground: sampleGround(s.shade, colour), shade: swatch(s.shade), background: colour === null ? null : swatch(colour)};
}

/** The sun mark of the sample for these settings, in the sample's own coordinates. */
export const sampleSun = (kind: ScreenKind, s: ToneSettings, box: Size): ToneMark[] => sunMarks(box, kind === 'edge' ? s.light : toneSampleLight(s));

/**
 * The two pictures for the screen as it is: the sample's part at actual size from the window's corner, and the whole
 * overview, `side` pixels a side, as `view` lays the page in it. The overview does not depend on the window.
 */
export function pictureParts(
  kind: ScreenKind,
  settings: ToneSettings,
  strokes: boolean,
  at: Point,
  box: Size,
  view: OverviewView,
  side: number,
): Record<PictureBox, PicturePart> {
  const colours = sampleColours(kind, settings, strokes);
  const same = {ground: colours.ground, shade: colours.shade, background: colours.background ?? '', ink: SAMPLE_INK};
  return {
    sample: {box: 'sample', x: at.x, y: at.y, scale: 1, width: box.width, height: box.height, ...same, minLinePx: 0},
    overview: {box: 'overview', x: -view.x / view.scale, y: -view.y / view.scale, scale: view.scale, width: side, height: side, ...same, minLinePx: 1},
  };
}

/**
 * A picture the screen wants: the key of its marks, the marks (asked for only when the module has not got them), and the
 * part. `kept` is the number the module already holds these marks under, when it worked out the lines itself (keptPictureOf).
 */
export type WantedPicture = {marksKey: string; marks: () => PictureMarks; part: PicturePart; kept?: number};

/** The same key: the same marks drawn the same way. */
export const pictureKey = (wanted: WantedPicture): string => wanted.marksKey + ' ' + JSON.stringify(wanted.part);

/** A picture the module has drawn: its file, what it shows, and when it was asked for. */
export type Picture = {uri: string; key: string; kotlinMs: number; askedAt: number};

/** What a box holds: the picture on the screen, and the one loading over it. */
export type BoxPictures = {shown: Picture | null; loading: Picture | null};

/** The device log's line when a picture is on the screen: "screen: sample picture 120 ms (in Kotlin 45 ms)". */
export const pictureLine = (box: PictureBox, wholeMs: number, kotlinMs: number): string =>
  `screen: ${box} picture ${Math.round(wholeMs)} ms (in Kotlin ${Math.round(kotlinMs)} ms)`;

export type PictureMaker = {
  /** The picture the box should show; 'hold': its settings' marks are not ready, keep what shows; null: no picture. */
  want(box: PictureBox, wanted: WantedPicture | 'hold' | null): void;
  pictures(box: PictureBox): BoxPictures;
  /** Image has this file on the screen. */
  loaded(box: PictureBox, uri: string): void;
  /** Image could not show this file: the Views take over. */
  loadFailed(box: PictureBox, uri: string, reason: string): void;
  /** True once the pictures have failed in this opening: the screen draws with Views. */
  failed(): boolean;
  /** A new opening: nothing of the earlier one is shown, and the pictures are tried again. */
  reset(): void;
};

const NO_PICTURES: BoxPictures = {shown: null, loading: null};

/**
 * Asks the module for the pictures the screen wants, one call at a time for each box, so a drag never builds a queue. An
 * answer for something the screen no longer wants is dropped and the wanted one is asked for. The old picture stays
 * until the new one has loaded. The first failure ends the pictures for this opening and writes one line to the log.
 * `changed` is called when what the screen should draw has changed.
 */
export function createPictureMaker(source: () => Promise<NativePictures>, log: (text: string) => void, clock: () => number, changed: () => void): PictureMaker {
  type Box = BoxPictures & {wanted: WantedPicture | null; busy: boolean};
  const empty = (): Box => ({shown: null, loading: null, wanted: null, busy: false});
  let boxes: Record<PictureBox, Box> = {sample: empty(), overview: empty()};
  /** The number of the marks sent last, shared by both boxes, so they are sent once. */
  let sent: {key: string; id: Promise<number>} | null = null;
  let broken = false;
  let opening = 0;

  const fail = (reason: string) => {
    if (!broken) {
      broken = true;
      boxes = {sample: empty(), overview: empty()};
      log('screen: pictures unavailable: ' + reason);
      changed();
    }
  };

  const draw = async (wanted: WantedPicture): Promise<PictureAnswer> => {
    const native = await source();
    for (let again = false; ; again = true) {
      if (!sent || sent.key !== wanted.marksKey) {
        // The module has the lines it worked out; once it has dropped them, they are sent like any others.
        sent = {key: wanted.marksKey, id: !again && wanted.kept !== undefined ? Promise.resolve(wanted.kept) : native.keepMarks(wanted.marks())};
      }
      const mine = sent;
      try {
        return await native.drawPart(await mine.id, wanted.part);
      } catch (err) {
        if (sent === mine) {
          sent = null;
        }
        if (again || (err as {code?: unknown} | null)?.code !== PICTURE_MARKS_GONE) {
          throw err;
        }
      }
    }
  };

  const start = (name: PictureBox) => {
    const box = boxes[name];
    const wanted = box.wanted;
    if (broken || box.busy || !wanted) {
      return;
    }
    const key = pictureKey(wanted);
    if (box.shown?.key === key || box.loading?.key === key) {
      return;
    }
    box.busy = true;
    const askedAt = clock();
    const mine = opening;
    draw(wanted).then(
      answer => {
        box.busy = false;
        if (mine !== opening || broken) {
          return;
        }
        if (box.wanted && pictureKey(box.wanted) === key) {
          box.loading = {uri: answer.uri, key, kotlinMs: answer.ms, askedAt};
          changed();
        } else {
          start(name);
        }
      },
      err => {
        box.busy = false;
        if (mine === opening) {
          fail(errorText(err));
        }
      },
    );
  };

  return {
    want(name, wanted) {
      const box = boxes[name];
      if (broken) {
        return;
      }
      if (wanted === null || wanted === 'hold') {
        const had = box.loading !== null || (wanted === null && box.shown !== null);
        box.wanted = null;
        box.loading = null;
        if (wanted === null) {
          box.shown = null;
        }
        if (had) {
          changed();
        }
        return;
      }
      box.wanted = wanted;
      if (box.loading && box.loading.key !== pictureKey(wanted)) {
        box.loading = null;
        changed();
      }
      start(name);
    },
    pictures: name => (broken ? NO_PICTURES : {shown: boxes[name].shown, loading: boxes[name].loading}),
    loaded(name, uri) {
      const box = boxes[name];
      const picture = box.loading;
      if (picture && picture.uri === uri) {
        box.shown = picture;
        box.loading = null;
        log(pictureLine(name, clock() - picture.askedAt, picture.kotlinMs));
        changed();
      }
    },
    loadFailed(name, uri, reason) {
      const box = boxes[name];
      if (box.loading?.uri === uri || box.shown?.uri === uri) {
        fail('the picture did not load: ' + reason);
      }
    },
    failed: () => broken,
    reset() {
      opening += 1;
      boxes = {sample: empty(), overview: empty()};
      sent = null;
      broken = false;
      changed();
    },
  };
}

// ---- The marks Fill draws --------------------------------------------------------------------------------------------
// One function, fillMarks, gives what Fill draws on each screen from the lassoed strokes, the page size and the
// settings. Its two steps are exported so the screen can find the area again only when a setting of the area changes.

/** Whether the tone reaches under the outline's ink: not for White, which would make the outline thinner. */
export const underInkFor = (shade: number): boolean => shade !== WHITE_SHADE;

/**
 * Whether the background is drawn in an area of its own, and whether that area reaches under the outline's ink
 * (TASK-0034). White stops at the edge of the ink; the other colours reach just under it, so no paper shows between
 * the tone and the outline. When the background and the marks follow the same rule, the marks' area serves and this is
 * null. Otherwise the background gets its own area: with White marks on a black background, the black reaches under
 * the ink and the white marks stop at it; with a White background under black marks, the other way round.
 */
export function backgroundUnderInk(settings: Pick<ToneSettings, 'shade' | 'background'> & {pattern: EdgePattern}): boolean | null {
  const background = backgroundOf(settings);
  if (background === null) {
    return null;
  }
  const ink = underInkFor(background);
  return ink === underInkFor(settings.shade) ? null : ink;
}

/** The marks of a Solid tone over the whole area, as Solid on the Tone page draws it. */
const wholeBackground = (region: Region): ToneLine[] => toneLines(region, {...toneOptionsOf(DEFAULT_SETTINGS), pattern: 'solid'});

/**
 * The background's marks in the area found: a Solid tone, so the colour is even where the pattern fades out. None when
 * no background is drawn (backgroundOf). TASK-0034. With "Background covers" on "Whole shape", or where that row does not apply, it covers
 * the whole area, the same whatever the Tone and Shading pages say. With "Shade only" it covers the shaded part only
 * (shadeBackgroundLines, with the fade of the Shading page). TASK-0037.
 */
export function backgroundLines(region: Region, settings: CoversSettings & Partial<FadeSettings>): ToneLine[] {
  if (backgroundOf(settings) === null) {
    return [];
  }
  return shadeOnly(settings) ? shadeBackgroundLines(region, fadeOf({...DEFAULT_SETTINGS, ...settings})) : wholeBackground(region);
}

/** How many halvings find the end of a background line at the shade's edge: 1 px becomes under 1/200 px. */
const SHADE_EDGE_HALVINGS = 8;
/**
 * A point counts as shaded for the background when the share is above 0 at it or at a point this many pixels left,
 * right, above or below it. The Form fade with a side light can switch between shade and none from pixel to pixel,
 * where its measure of the width changes from one 2 px cell to the next (in the corners of a rectangle, for example),
 * and the pattern still puts marks there. Looking one pixel round each point covers those places; elsewhere it moves
 * the background's edge at most this far past the shade's line.
 */
const SHADE_REACH_PX = 1;
/** A gap in the shade along a background line shorter than this many pixels is bridged, for the same reason. */
const SHADE_GAP_PX = SOLID_LINE_PX;

/**
 * The background under the shade only ("Background covers" on "Shade only", TASK-0037): the level lines of a Solid tone, SOLID_LINE_PX
 * wide and SOLID_PITCH_PX apart, kept where the fade's share is above 0. That is where the pattern can put a mark, so no
 * mark lies outside it. The share reaches 0 at the same place for Soft and Hard, so Boundary does not move the edge;
 * Density, Size, Hand, Angle and "Toward the light" are not read. Core with Soft carries the shade past the Reach
 * (CORE_SOFT_END in src/tone.ts), and the background follows it there.
 *
 * Each line is walked a pixel at a time, as Solid's lines are. A gap in the shade shorter than SHADE_GAP_PX is bridged.
 * Where a run of a line ends because the shade ends, not the area, the end is found between the last shaded pixel and
 * the next by halving, so the edge follows the fade's own line and is not stepped in 2 px cells. Each end is then pulled
 * in by half the line width, so the pen's round end reaches the edge and no further. Where the area ends, the end is
 * placed as Solid places it.
 *
 * With "Fade to" above 0 the shade never reaches nothing, and with no fade there is no shade to follow: both give the
 * whole area, exactly as Solid draws it. With Inner shapes Each every area follows its own fade.
 */
export function shadeBackgroundLines(region: Region, fade: Fade): ToneLine[] {
  if (region.parts) {
    return region.parts.flatMap(part => shadeBackgroundLines(part, fade));
  }
  const share = fadeShare(region, fade);
  if (share === null || fade.to > 0) {
    return wholeBackground(region);
  }
  const {left, right, top, bottom} = region.bounds;
  const half = SOLID_LINE_PX / 2;
  // The lines of addSolid in src/tone.ts: the first one's ink starts at the top; a last one ends its ink at the bottom.
  const offsets: number[] = [];
  for (let s = top + half; s + half <= bottom; s += SOLID_PITCH_PX) {
    offsets.push(s);
  }
  const inkEnds = offsets.length > 0 ? offsets[offsets.length - 1] + half : top;
  if (inkEnds < bottom) {
    offsets.push(Math.max(bottom - half, (top + bottom) / 2));
  }
  const inside = (x: number, y: number) => inRegion(region, {x, y});
  const d = SHADE_REACH_PX;
  const shaded = (x: number, y: number) => share({x, y}) > 0 || share({x: x - d, y}) > 0 || share({x: x + d, y}) > 0 || share({x, y: y - d}) > 0 || share({x, y: y + d}) > 0;
  // Where the shade ends between `lit`, which is shaded, and `dark`, which is not.
  const edgeBetween = (lit: number, dark: number, y: number): number => {
    let a = lit;
    let b = dark;
    for (let k = 0; k < SHADE_EDGE_HALVINGS; k++) {
      const mid = (a + b) / 2;
      if (shaded(mid, y)) {
        a = mid;
      } else {
        b = mid;
      }
    }
    return (a + b) / 2;
  };
  const out: ToneMark[] = [];
  const samples = Math.ceil(right - left);
  for (const y of offsets) {
    let first = -1;
    let last = -1;
    const close = () => {
      if (first >= 0) {
        const x0 = left + first;
        const x1 = left + last;
        // An end next to a pixel of the area that is not shaded lies at the shade's edge.
        const from = first > 0 && inside(x0 - 1, y) ? edgeBetween(x0, x0 - 1, y) : x0;
        const to = last < samples && inside(x1 + 1, y) ? edgeBetween(x1, x1 + 1, y) : x1;
        const a = from + half;
        const b = to - half;
        // As Solid: a line is drawn when at least 1 px is left once both ends are pulled in.
        if (b - a >= 1) {
          out.push({a: {x: a, y}, b: {x: b, y}, widthPx: SOLID_LINE_PX});
        }
      }
      first = -1;
      last = -1;
    };
    for (let j = 0; j <= samples; j++) {
      const x = left + j;
      if (!inside(x, y)) {
        close();
      } else if (shaded(x, y)) {
        if (first < 0) {
          first = j;
        }
        last = j;
      } else if (first >= 0 && j - last > SHADE_GAP_PX) {
        close();
      }
    }
    close();
  }
  return out;
}

/** What Shape tone fills: the inside of the outline, found with Close gaps and Inner shapes; `underInk` is underInkFor(shade). */
export function insideOf(strokes: OutlineStroke[], page: Size, choices: Pick<ToneSettings, 'closeGaps' | 'inner'> & {underInk: boolean}): InsideResult {
  return findInside(strokes, page, {closeGaps: choices.closeGaps, inner: choices.inner, underInk: choices.underInk});
}

/**
 * What Edge tone fills: the band beside the lines, found with the light, Shadow, Width, Boundary, Core and Close gaps.
 * `underInk`, when given, replaces the shade's rule (underInkFor): the background's own band uses it (TASK-0036).
 */
export function edgeBandOf(
  strokes: OutlineStroke[],
  page: Size,
  choices: Pick<ToneSettings, 'light' | 'closeGaps' | 'shade' | 'boundary' | 'core'> & Pick<EdgeSettings, 'shadow' | 'width'>,
  underInk: boolean = underInkFor(choices.shade),
): EdgeResult {
  const {light, closeGaps, shade, boundary, core, shadow, width} = choices;
  return findEdgeBand(strokes, page, {...edgeOptionsOf({light, shadow, width, closeGaps, shade, boundary, core}), underInk});
}

/**
 * The slow part of edgeBandOf, for the light, Shadow, Width, Close gaps and shade; edgeBandFrom then gives the band for
 * a Boundary and Core without finding the lines again. Null when no usable lines were given.
 */
export function edgeGroundOf(
  strokes: OutlineStroke[],
  page: Size,
  choices: Pick<ToneSettings, 'light' | 'closeGaps' | 'shade'> & Pick<EdgeSettings, 'shadow' | 'width'>,
  underInk: boolean = underInkFor(choices.shade),
): EdgeGround | null {
  const {light, closeGaps, shadow, width} = choices;
  return findEdgeGround(strokes, page, {light, shadow, width, closeGaps, underInk});
}

/** Shape tone's marks in the area found: the tone of the Tone page, shaded as the Shading page says. */
export function toneFillLines(region: Region, choices: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight'> & FadeSettings): ToneLine[] {
  return toneLines(region, toneOptionsOf(choices));
}

/** Edge tone's marks in the band found: the tone of the Tone page, with Strokes when it was picked on Edge tone. */
export function edgeToneLines(band: EdgeBand, choices: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'hand' | 'towardLight'> & Pick<EdgeSettings, 'strokes'>): ToneLine[] {
  const {angle, density, size, hand, towardLight} = choices;
  return edgeLines(band, edgeToneOptionsOf({pattern: edgePatternOf(choices.pattern, choices.strokes), angle, density, size, hand, towardLight}));
}

/**
 * The settings by which Edge tone's background is judged: the shared settings with the pattern Edge tone draws, so
 * Strokes takes a background and Solid does not (TASK-0036).
 */
export function edgeBackgroundSettings<S extends Pick<ToneSettings, 'pattern' | 'shade' | 'background'>>(settings: S, strokes: boolean): Omit<S, 'pattern'> & {pattern: EdgePattern} {
  return {...settings, pattern: edgePatternOf(settings.pattern, strokes)};
}

/**
 * Edge tone's background: the band's Solid marks (edgeLines with Solid, as the Solid pattern draws the band), so it
 * covers every cell of the band over its full width. The cells are those of Soft without Core whatever the Boundary
 * and Core, so the background is the same for every profile; Density, Size, Hand, Angle and "Toward the light" are not
 * read. Width, the light and Form or Cast decide the band, and so the background; where the light leaves no band there
 * is none. None when no background is drawn (backgroundOf). TASK-0036.
 */
export function edgeBackgroundLines(band: EdgeBand, settings: {pattern: EdgePattern; background?: number | null}): ToneLine[] {
  return backgroundOf(settings) === null ? [] : edgeLines(band, edgeToneOptionsOf({...DEFAULT_SETTINGS, pattern: 'solid'}));
}

/**
 * What Fill draws on one screen, and what it was found in: Shape tone's area or Edge tone's band. No marks if none was
 * found. `background` holds the background's marks, drawn first, or none.
 */
export type FillMarks = {kind: 'fill'; found: InsideResult; lines: ToneLine[]; background: ToneLine[]} | {kind: 'edge'; found: EdgeResult; lines: ToneLine[]; background: ToneLine[]};

/**
 * The marks Fill draws on this screen, from the lassoed strokes, the page size and the settings: for Shape tone
 * insideOf then toneFillLines and backgroundLines, for Edge tone edgeBandOf then edgeToneLines and edgeBackgroundLines.
 * The background has a band or area of its own when its colour follows the other rule at the ink (backgroundUnderInk).
 */
export function fillMarks(kind: ScreenKind, strokes: OutlineStroke[], page: Size, settings: ToneSettings, edge: EdgeSettings): FillMarks {
  if (kind === 'edge') {
    const found = edgeBandOf(strokes, page, {...settings, ...edge});
    const judged = edgeBackgroundSettings(settings, edge.strokes);
    const own = backgroundUnderInk(judged);
    const ground = own === null ? found : edgeBandOf(strokes, page, {...settings, ...edge}, own);
    const background = found.ok && ground.ok ? edgeBackgroundLines(ground.band, judged) : [];
    return {kind, found, lines: found.ok ? edgeToneLines(found.band, {...settings, strokes: edge.strokes}) : [], background};
  }
  const found = insideOf(strokes, page, {...settings, underInk: underInkFor(settings.shade)});
  const own = backgroundUnderInk(settings);
  const ground = own === null ? found : insideOf(strokes, page, {...settings, underInk: own});
  return {kind, found, lines: found.ok ? toneFillLines(found.region, settings) : [], background: found.ok && ground.ok ? backgroundLines(ground.region, settings) : []};
}

/**
 * The background drawn on this screen, or null. In Edge tone it is judged by the pattern Edge tone draws, so Strokes
 * (`strokes` true) takes one even when the shared Pattern is Solid (TASK-0036).
 */
export function backgroundOn(kind: ScreenKind, settings: Pick<ToneSettings, 'pattern' | 'background'>, strokes: boolean = false): number | null {
  return backgroundOf(kind === 'edge' ? {...settings, pattern: edgePatternOf(settings.pattern, strokes)} : settings);
}

/** The rows of the Tone page on this screen: the same on both since Edge tone got the Background row (TASK-0036). */
export function tonePageRows(_kind: ScreenKind): RowKey[] {
  return TONE_PAGE_ROWS;
}

/** A row of the Shading page: a row with a FadeRowKey, or Shape tone's "Background covers" row. */
export type ShadingPageRow = FadeRowKey | 'covers';

/**
 * The rows of the Shading page on this screen, top to bottom: FADE_ROWS, and in Shape tone "Background covers" under
 * Core (TASK-0038). Edge tone has no Shading page, and its background already covers only the band.
 */
export function shadingPageRows(kind: ScreenKind): ShadingPageRow[] {
  return kind === 'fill' ? [...FADE_ROWS, 'covers'] : FADE_ROWS;
}

// ---- The sentences the screen shows -----------------------------------------------------------------------------------

export const OPEN_MESSAGE = 'The lines you selected do not close: the outline has a gap. Try Close gaps.';
export const NOTHING_MESSAGE = 'Select the outline of an area with the lasso first.';
export const SHAPES_ONLY_MESSAGE = 'Could not read the handwriting in the selection; only straight lines and shapes were used.';

/** Says that selected lines are missing from the outline, or null when all were read. Without it, the first line would blame a gap. */
export function unreadSentence(unread: number): string | null {
  if (unread === 0) {
    return null;
  }
  return unread === 1
    ? '1 selected line could not be read, so it does not count as part of the outline. Draw it again.'
    : `${unread} selected lines could not be read, so they do not count as part of the outline. Draw them again.`;
}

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
 * The seconds one mark takes to be made and to be written to the page, for each way a mark can be drawn (DrawAs).
 *
 * Pen strokes: from the seven fills of 2026-12-23 and 2026-12-24 that made their strokes in Kotlin and looked at the old
 * tone first (TASK-0083): 785 to 2,190 strokes, made in 1.9 to 2.2 ms each and written to the sticker in 2.0 to 2.3 ms
 * each when little nearby tone went into it too.
 *
 * Shapes (polygons and straight pieces): from one fill timed on 2026-12-14, on a page of 5,931 elements: 316 straight
 * lines, made in 1,791 ms (5.7 ms each) and inserted in 22,978 ms (72.7 ms each), 36.2 s in all. The fills of 2026-12-12,
 * on smaller pages, took 62 to 64 ms a mark and 2.9 s for the part that does not grow with the marks. A polygon counts as
 * one mark at the straight-line rate: its own time is not yet measured on the device.
 *
 * A pen stroke's writing is measured for a sticker only, a shape's for the note's file only.
 */
export const MARK_SECONDS: Record<DrawAs, {make: number; write: number}> = {
  stroke: {make: 0.002, write: 0.0023},
  polygon: {make: 0.0057, write: 0.0727},
  pieces: {make: 0.0057, write: 0.0727},
};
/**
 * The part of a fill that does not grow with the marks. Pen strokes: opening the tone's layer, placing the sticker and
 * saving the note (TASK-0083). Shapes, from the fill of 2026-12-14: reading the page's elements (7.3 s), removing the
 * old tone (2.9 s) and reloading the note (1.0 s).
 */
export const FILL_FIXED_SECONDS: Record<DrawAs, number> = {stroke: 5, polygon: 11, pieces: 11};
/**
 * What a fill of pen strokes takes longer when there is old tone to replace: selecting it, reading it and taking it away.
 * It took 6 to 13 s in the six timed fills that did, for 1,323 to 2,741 strokes in the selection. The screen does not
 * know how many there are before the fill, so it is one figure.
 */
export const REPLACE_SECONDS = 8;
/** The part of the drawing step that does not grow with the marks: placing the sticker and saving the note (TASK-0083). */
export const DRAW_FIXED_SECONDS: Record<DrawAs, number> = {stroke: 3.5, polygon: 0, pieces: 0};

/** The seconds a fill of this many marks is expected to take when they are drawn as `as` says: by default, as this build draws them. */
export function fillSeconds(count: number, as: DrawAs = DRAW_AS): number {
  return FILL_FIXED_SECONDS[as] + count * (MARK_SECONDS[as].make + MARK_SECONDS[as].write);
}
/** The seconds the drawing step of such a fill is expected to take, for the progress bar. */
export function drawSeconds(count: number, as: DrawAs = DRAW_AS): number {
  return DRAW_FIXED_SECONDS[as] + count * MARK_SECONDS[as].write;
}
/** Whether a fill looks for old tone to replace: Old tone is on Replace and the layer is there already. */
export function looksForOldTone(oldTone: OldTone, target: {exists: boolean} | null): boolean {
  return oldTone === 'replace' && target !== null && target.exists;
}
/** The most marks one fill may draw. */
export const MAX_MARKS = 3000;

/**
 * "45 lines", "312 dots" or "131 strokes": dots for Dots, strokes for Strokes (Edge tone), lines for the others; "412
 * marks" when the count holds a background's lines too (`mixed`).
 */
function countOf(count: number, pattern: EdgePattern, mixed: boolean = false): string {
  if (mixed) {
    return plural(count, 'mark', 'marks');
  }
  if (pattern === 'strokes') {
    return plural(count, 'stroke', 'strokes');
  }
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
 * The cost line of the band under the title bar, and whether "Fill" is on. For example "45 lines, about 6 seconds". `count` is every
 * element the fill draws; `backgroundCount` is how many of them are the background's, named apart: "412 marks, 96 of
 * them the background, about 43 seconds" (TASK-0034). Over MAX_MARKS the fill is refused. With no marks at all there is
 * nothing to draw, so Fill is off too. When the fill looks for old tone (`replacing`, looksForOldTone) the line gives both
 * times, because only the fill itself finds out whether there is any: "45 lines, about 5 seconds, or 13 seconds when it
 * replaces old tone".
 */
export function costLine(count: number, pattern: EdgePattern, backgroundCount: number = 0, replacing: boolean = false): {text: string; canFill: boolean} {
  if (count > MAX_MARKS) {
    return {text: `Too many marks (${count}). Choose a coarser Size or a lower Density.`, canFill: false};
  }
  if (count <= 0) {
    return {text: 'No marks fit in this area. Choose a finer Size or a higher Density.', canFill: false};
  }
  const what = backgroundCount > 0 ? `${countOf(count, pattern, true)}, ${backgroundCount} of them the background` : countOf(count, pattern);
  const time = aboutTime(fillSeconds(count));
  const longer = replacing ? `, or ${aboutTime(fillSeconds(count) + REPLACE_SECONDS).replace('about ', '')} when it replaces old tone` : '';
  return {text: `${what}, ${time}${longer}`, canFill: true};
}

/**
 * The cost line as the band of the Tone, Shading and Shadow pages shows it. Those pages have no "Fill" in the title bar, so the line says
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

// ---- How a mark is drawn ---------------------------------------------------------------------------------------------

/**
 * The three ways the marks of a fill can be drawn. 'stroke': every mark is one pen stroke, the kind of element the pen
 * writes. 'polygon': a straight mark is one straight-line element, and a bent line (a line of the Along pattern, or a
 * stroke of one with Hand Loose) is one polygon element; a line with two ends is a polygon that goes along the line and
 * back the same way. 'pieces': one straight-line element from each point to the next.
 */
export type DrawAs = 'stroke' | 'polygon' | 'pieces';

/** How this build draws marks. When the device refuses it, `drawTone` tries the next ways of `fallbackKinds`. */
export const DRAW_AS: DrawAs = 'stroke';

/** The ways to draw, in the order they are tried. */
const DRAW_ORDER: DrawAs[] = ['stroke', 'polygon', 'pieces'];

/**
 * The ways a fill of these groups tries, in order, starting with `first`. Straight pieces are tried after polygons only
 * when the groups hold a bent line: without one they are the same elements as the polygons' fill.
 */
export function fallbackKinds(groups: FillGroup[], first: DrawAs = DRAW_AS): DrawAs[] {
  const bent = groups.some(g => g.lines.some(isBentLine));
  return DRAW_ORDER.slice(DRAW_ORDER.indexOf(first)).filter((as, i) => i === 0 || as !== 'pieces' || bent);
}

/** One element a fill draws: a straight shape from a to b, or a polygon or a pen stroke through its points. */
export type DrawnElement = ({kind: 'line'} & ToneMark) | {kind: 'polygon' | 'stroke'; points: Point[]; widthPx: number};

/**
 * The points of a mark drawn as a pen stroke: a straight mark or a dot has its two ends; a bent line has its own points
 * once, and a closed one repeats its first point at the end. The Supernote cuts every point to a whole pixel. The two
 * ends of a dot on a slanted line can fall on the same pixel then, so the second end is put one pixel to the right.
 */
function strokePoints(line: ToneLine): Point[] {
  if (!isBentLine(line)) {
    const {a, b} = line;
    const samePixel = Math.trunc(a.x) === Math.trunc(b.x) && Math.trunc(a.y) === Math.trunc(b.y);
    return [a, samePixel ? {x: a.x + 1, y: a.y} : b];
  }
  return line.closed && line.points.length > 0 ? [...line.points, line.points[0]] : [...line.points];
}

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

/** The elements a fill draws for these lines, drawn the way `as` says. With 'stroke' and 'polygon' their count is the count the screen shows. */
export function drawnElements(lines: ToneLine[], as: DrawAs = DRAW_AS): DrawnElement[] {
  const out: DrawnElement[] = [];
  for (const line of lines) {
    if (as === 'stroke') {
      out.push({kind: 'stroke', points: strokePoints(line), widthPx: line.widthPx});
    } else if (!isBentLine(line)) {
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

/**
 * The marks of a fill in one pen colour. A fill with a background sends two groups: the background's, then the
 * pattern's (fillGroups).
 */
export type FillGroup = {lines: ToneLine[]; penColor: number; part: TonePart};

/**
 * What Fill sends, as groups in the order they are drawn: the background's marks in the background's colour first, when
 * a background is drawn, then the pattern's marks in the Shade's colour. Marks sent later lie over marks sent earlier.
 * Without a background: one group, the pattern's marks in the Shade's colour, as before TASK-0034.
 */
export function fillGroups(
  marks: ToneLine[],
  background: ToneLine[],
  settings: Pick<ToneSettings, 'shade' | 'background'> & {pattern: EdgePattern},
  kind: ScreenKind = 'fill',
): FillGroup[] {
  const colour = backgroundOf(settings);
  const groups: FillGroup[] = colour !== null && background.length > 0 ? [{lines: background, penColor: colour, part: 'background'}] : [];
  groups.push({lines: marks, penColor: settings.shade, part: kind === 'edge' ? 'edge' : 'shape'});
  return groups;
}

/** One element a fill draws, with the pen colour it is drawn in. */
export type ColouredElement = {element: DrawnElement; penColor: number; part: TonePart};

/** The elements of the groups, group after group, each with its group's colour, drawn the way `as` says. */
export function drawnGroups(groups: FillGroup[], as: DrawAs = DRAW_AS): ColouredElement[] {
  return groups.flatMap(group => drawnElements(group.lines, as).map(element => ({element, penColor: group.penColor, part: group.part})));
}

/** The elements in words for the device log, by kind: "740 pen strokes (1480 points)", "5 polygons (412 points)", "350 straight lines". */
export function elementKinds(elements: DrawnElement[]): string {
  const counts = {stroke: 0, polygon: 0, line: 0};
  const points = {stroke: 0, polygon: 0, line: 0};
  for (const el of elements) {
    counts[el.kind]++;
    points[el.kind] += el.kind === 'line' ? 2 : el.points.length;
  }
  const parts: string[] = [];
  const named = [
    ['stroke', 'pen stroke', 'pen strokes'],
    ['polygon', 'polygon', 'polygons'],
  ] as const;
  for (const [kind, one, many] of named) {
    if (counts[kind] > 0) {
      parts.push(`${plural(counts[kind], one, many)} (${plural(points[kind], 'point', 'points')})`);
    }
  }
  if (counts.line > 0 || parts.length === 0) {
    parts.push(plural(counts.line, 'straight line', 'straight lines'));
  }
  return parts.join(' and ');
}

// ---- Placing a sticker -------------------------------------------------------------------------------------------------

/** The smallest box round the elements' points, or null when there are none. */
export function boundsOfMarks(marks: ColouredElement[]): Rect | null {
  const points = marks.flatMap(m => (m.element.kind === 'line' ? [m.element.a, m.element.b] : m.element.points));
  if (points.length === 0) {
    return null;
  }
  const box = {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity};
  for (const pt of points) {
    box.left = Math.min(box.left, pt.x);
    box.top = Math.min(box.top, pt.y);
    box.right = Math.max(box.right, pt.x);
    box.bottom = Math.max(box.bottom, pt.y);
  }
  return box;
}

/** The widest the Supernote measures a sticker on this page, or null where no line can be that wide (an upright page). */
const measuredWidth = (page: Size): number | null => (page.width > page.height ? page.height : null);

/** What a new sticker's box adds to the marks in it, at full size, in page pixels. From 10 to 16 on the Manta. */
const BOX_ADDS = 12;
/** The least a whole box adds: 10 on the Manta, less 1 because the box is in whole pixels and the marks are not. */
const BOX_ADDS_LEAST = 9;

/**
 * The share of its full size a new sticker was placed at: 1, or the page's short side / long side. The Supernote shrinks a
 * sticker, marks and pen width and box, when the tablet is held the other way from the page (TASK-0121). The larger side
 * of the box is set against the larger side of the sticker (`getStickerSize`), and the nearer of the two shares is taken.
 * Without the sticker's size the marks' own size is used, the width only as far as the Supernote measures it. A box large
 * enough for a whole sticker then counts as whole, so nothing is made larger on a guess; marks that span under about 16
 * pixels can stay small.
 */
export function placedShare(bounds: Rect, box: Rect, page: Size, sticker: Size | null): number {
  const shrunk = Math.min(page.width, page.height) / Math.max(page.width, page.height);
  const measured = measuredWidth(page) ?? Infinity;
  const marks = Math.max(Math.min(bounds.right - bounds.left, measured), bounds.bottom - bounds.top);
  // The box is cut at the short side of a sideways page. Should the sticker's own size not be, it is cut here.
  const full = sticker ? Math.max(Math.min(sticker.width, measured + BOX_ADDS), sticker.height) : marks + BOX_ADDS;
  const side = Math.max(box.right - box.left, box.bottom - box.top);
  const wholeAnyway = !sticker && side >= marks + BOX_ADDS_LEAST;
  return !wholeAnyway && Math.abs(side - full * shrunk) < Math.abs(side - full) ? shrunk : 1;
}

/**
 * How far to the left the marks are moved before the sticker is written, in whole pixels. The Supernote measures a sticker
 * as if the page were upright, so on a sideways note marks that reach past the short side are written at the left edge:
 * it then has something to measure. The box still goes to where the marks belong.
 */
export function stickerShift(bounds: Rect | null, page: Size | undefined): number {
  const measured = page ? measuredWidth(page) : null;
  return bounds && measured !== null && bounds.right > measured ? Math.max(0, Math.floor(bounds.left)) : 0;
}

const leftBy = (p: Point, by: number): Point => ({x: p.x - by, y: p.y});

/** The marks, `by` pixels further left; the same list when `by` is 0. */
export function marksMovedLeft(marks: ColouredElement[], by: number): ColouredElement[] {
  if (by === 0) {
    return marks;
  }
  return marks.map(m => ({
    ...m,
    element: m.element.kind === 'line' ? {...m.element, a: leftBy(m.element.a, by), b: leftBy(m.element.b, by)} : {...m.element, points: m.element.points.map(p => leftBy(p, by))},
  }));
}

/** The copied marks of neighbouring fills, `by` pixels further left. */
export const copiesMovedLeft = (copies: MarkCopy[], by: number): MarkCopy[] => (by === 0 ? copies : copies.map(c => ({...c, points: c.points.map(p => leftBy(p, by))})));

/**
 * Where the selection box of a newly placed sticker must go so that the marks land in their place. The Supernote puts the
 * sticker in the middle of the page, in a box a little wider than the marks. A sticker placed whole (`share` 1) keeps the
 * box's width and height, which keeps the marks their size (resizing it shrinks them by about 2 %); one placed smaller is
 * asked back to its full size, and the marks and the pen width grow with it. The box's middle goes to the middle of the
 * marks. On a sideways page the box of marks wider than the short side holds only their left part, so it is placed by its
 * left edge: left of the marks by the margin the box shows in its height. Without `page` the box keeps its size and goes by
 * its middle.
 */
export function boxFor(bounds: Rect, box: Rect, page?: Size, share: number = 1): Rect {
  const width = Math.round((box.right - box.left) / share);
  const height = Math.round((box.bottom - box.top) / share);
  const measured = page ? measuredWidth(page) : null;
  const cut = measured !== null && bounds.right - bounds.left > measured;
  const margin = Math.max(0, (height - (bounds.bottom - bounds.top)) / 2);
  const left = Math.round(cut ? bounds.left - margin : (bounds.left + bounds.right - width) / 2);
  const top = Math.round((bounds.top + bounds.bottom - height) / 2);
  return {left, top, right: left + width, bottom: top + height};
}

/** True when two boxes are the same, give or take a pixel. A box already in its place is not moved. */
export function sameBox(a: Rect, b: Rect): boolean {
  return [a.left - b.left, a.top - b.top, a.right - b.right, a.bottom - b.bottom].every(d => Math.abs(d) <= 1);
}

/** The lasso box as a rectangle in page pixels, or null when the answer is not four numbers that make a box. */
export function lassoBox(box: {left?: unknown; top?: unknown; right?: unknown; bottom?: unknown} | null | undefined): Rect | null {
  if (!box) {
    return null;
  }
  const {left, top, right, bottom} = box;
  if (![left, top, right, bottom].every(v => typeof v === 'number' && Number.isFinite(v))) {
    return null;
  }
  const [l, t, r, b] = [left, top, right, bottom] as number[];
  return r < l || b < t ? null : {left: l, top: t, right: r, bottom: b};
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
 * The share of the progress bar each step of a fill has, from where it starts to where it ends. They follow the fills
 * timed for TASK-0083: drawing takes about 40 % of a fill, and looking at old tone and reading it 35 to 45 % when there is
 * much of it.
 */
export const STAGE_SHARES: Record<FillStage, [number, number]> = {save: [0, 0.1], remove: [0.1, 0.4], make: [0.4, 0.6], draw: [0.6, 1]};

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

/**
 * How full the bar is after a step's news. It keeps what it already showed: when a step fails, the fill goes back to
 * an earlier step, such as making the marks again for the note's file, and the bar stands still until it is passed.
 */
export function barShare(shown: number, stage: FillStage, fraction?: number): number {
  return Math.max(shown, fillProgress(stage, fraction));
}

/** The most of the drawing step the bar shows before the device says the marks are in. */
export const DRAW_SHARE_HOLD = 0.95;

/**
 * The share of the drawing step that is probably done after this many milliseconds awake. The device draws the marks in
 * one or two calls (insertCalls) and reports nothing until a call ends, so the bar goes by the seconds the step is
 * expected to take (drawSeconds), and stops at DRAW_SHARE_HOLD until the last call ends. The time the tablet slept is left out
 * (awakeSince): nothing is drawn while it sleeps.
 */
export function drawShareAfter(elapsedMs: number, expectedSeconds: number): number {
  const expectedMs = Math.max(0.001, expectedSeconds) * 1000;
  return Math.max(0, Math.min(DRAW_SHARE_HOLD, elapsedMs / expectedMs));
}

/** How many blocks the progress bar has. */
export const PROGRESS_BLOCKS = 20;

/** A bar of filled and empty blocks for a share from 0 to 1. */
export function progressBar(share: number): string {
  const filled = Math.max(0, Math.min(PROGRESS_BLOCKS, Math.floor(share * PROGRESS_BLOCKS)));
  return '■'.repeat(filled) + '□'.repeat(PROGRESS_BLOCKS - filled);
}

/**
 * Whether the Supernote's undo takes this fill away in one tap. 'works': the marks went on the page as one sticker.
 * 'refused': a step of that way was refused, or the fill had old tone to remove, and the marks went in by way of the
 * note's file, which empties the undo list. 'lost': the sticker is on the page but could be neither placed nor taken
 * away, so the marks may be in the wrong place.
 */
export type UndoWay = 'works' | 'refused' | 'lost';

/**
 * The sentence in the main screen's band when the outline is on the layer the tone goes on and Old tone is on Replace,
 * else null. The lasso that takes old tone away would take the outline too, so Replace goes through the note's file
 * there, and that empties the Supernote's undo list (ISS-0005). Drawing a shape on the tone's layer to be shaded is a
 * normal way to work, so the sentence informs and stops nothing. The first fill of such a shape can still be undone.
 */
export function undoNotice(
  outlineLayers: number[] | null,
  target: {layerId: number; exists: boolean} | null,
  oldTone: OldTone,
): string | null {
  if (!outlineLayers || !target || !target.exists || oldTone !== 'replace' || !outlineLayers.includes(target.layerId)) {
    return null;
  }
  return "Your outline is on the tone layer. Replacing the tone can't be undone.";
}

/** What the error of a stopped fill adds for the device log when the layer the user was on could not be opened again. */
export const LEFT_ON_LAYER_SENTENCE = 'The tone\'s layer is still the open one; open your own layer in the Layers panel.';

/** What a fill did, as `drawTone` reports it. */
export type FillReport = {
  /** How many marks were asked for, and how many went in. */
  requested: number;
  drawn: number;
  /** How many old marks were removed first. */
  removed: number;
  /**
   * Why the old tone could not be removed; null when it was removed, or nothing had to be. With `removed` over 0: why the
   * nearby tone that went with it could not be put back.
   */
  removeFailed: string | null;
  /**
   * False when the note could not be reloaded after a fill drawn by way of the file (`undo` is 'refused'), so the page
   * may not show the tone yet. A fill drawn as a sticker needs no reload and says true.
   */
  reloaded: boolean;
  /** Whether one tap on the Supernote's undo takes this fill away; see UndoWay. */
  undo: UndoWay;
  /** True when the layer the user was on could not be opened again, so the tone's layer is still the open one. */
  leftOnLayer: boolean;
  layerName: string;
  /** True when this fill made the layer. */
  layerCreated: boolean;
  makeMs: number;
  insertMs: number;
  totalMs: number;
  /** Why the marks were not drawn, or not all of them; null when all went in. */
  error: string | null;
  /** How long the tablet slept during the fill (SLEEP_GAP_MS), included in totalMs. */
  asleepMs: number;
};

// ---- The dialog after a fill that went wrong (TASK-0120) --------------------------------------------------------------

export const DIALOG_CLOSE = 'Close';
export const DIALOG_OPEN_AGAIN = 'Open again';
export const FILL_FAILED_TEXT = 'The fill failed. Nothing was drawn.';
export const OLD_TONE_LOST_TEXT = 'The fill failed. The old tone is gone and nothing new was drawn.';
export const PART_DRAWN_TEXT = 'Only part of the tone was drawn.';
export const MISPLACED_TEXT = 'The tone was drawn, but it may be in the wrong place.';
export const NEARBY_LOST_TEXT = 'The tone was drawn, but some tone next to it is gone.';
export const OLD_TONE_LEFT_TEXT = 'The tone was drawn, but old tone may still be there.';
export const NOT_SHOWN_TEXT = 'The tone was drawn, but the page may not show it. Close the note and open it again.';

/** How `FillReport.removeFailed` begins when the lasso took nearby tone and it could not be put back. */
export const NEARBY_NOT_PUT_BACK = 'Nearby tone could not be put back';

/**
 * What the dialog says after a fill that ended in a report: the first of these that applies, or null when the fill did
 * what the screen promised. Lost undo, a sleeping tablet and a tone layer left open are not said.
 */
export function unfinishedText({requested, drawn, removed, removeFailed, undo, reloaded}: FillReport): string | null {
  if (drawn === 0) {
    return removed > 0 ? OLD_TONE_LOST_TEXT : FILL_FAILED_TEXT;
  }
  if (drawn < requested) {
    return PART_DRAWN_TEXT;
  }
  if (undo === 'lost') {
    return MISPLACED_TEXT;
  }
  if (removeFailed !== null) {
    // A page that could not be read leaves it unknown whether there was old tone, so "may".
    return removeFailed.startsWith(NEARBY_NOT_PUT_BACK) ? NEARBY_LOST_TEXT : OLD_TONE_LEFT_TEXT;
  }
  return reloaded ? null : NOT_SHOWN_TEXT;
}

/** What the dialog says after a fill that threw: its own sentence when written for the user (userError), never a device error. */
export function failedText(error: unknown): string {
  const e = error as {message: string; forUser?: boolean} | null | undefined;
  return e?.forUser ? e.message : FILL_FAILED_TEXT;
}

// ---- The tablet's sleep during a fill ---------------------------------------------------------------------------------

/**
 * How often the fill's clock ticks. The Supernote goes to sleep about 20 seconds after the last touch (the system value
 * `persist.sys.idle-delay` is 20000 on the tablet it was read from), with the screen still showing the plugin, and
 * nothing runs while it sleeps: not the plugin, not its clock, and not the note app's work on the marks. A fill of
 * 1,823 lines on 2026-12-14 took 773 s, about 406 s of it asleep (device log, TASK-0033). The clock notices a sleep as
 * two ticks that are too far apart.
 */
export const SLEEP_TICK_MS = 1000;
/** Two ticks further apart than this mean the tablet slept between them. */
export const SLEEP_GAP_MS = 3000;

/**
 * How many milliseconds the tablet slept between two ticks of the fill's clock: the gap minus one tick when the gap is
 * over SLEEP_GAP_MS, else 0.
 */
export function asleepBetween(previousTickMs: number, tickMs: number): number {
  const gap = tickMs - previousTickMs;
  return gap > SLEEP_GAP_MS ? gap - SLEEP_TICK_MS : 0;
}

/** What the fill's clock knows: when it last ticked, and how long the tablet has slept since the fill started. */
export type SleepClock = {lastTickMs: number; asleepMs: number};

/** A point in a fill, to measure the time awake from: the time, and how long the tablet had slept by then. */
export type ClockMark = {atMs: number; asleepMs: number};

/** The clock at the start of a fill. */
export function startSleepClock(nowMs: number): SleepClock {
  return {lastTickMs: nowMs, asleepMs: 0};
}

/** One tick of the clock: the clock after it, and how long the tablet slept since the tick before (0 when it did not). */
export function tickSleepClock(clock: SleepClock, nowMs: number): {clock: SleepClock; sleptMs: number} {
  const sleptMs = asleepBetween(clock.lastTickMs, nowMs);
  return {clock: {lastTickMs: nowMs, asleepMs: clock.asleepMs + sleptMs}, sleptMs};
}

/** The milliseconds the tablet was awake from `since` to now: the time passed minus the time it slept. */
export function awakeSince(clock: SleepClock, since: ClockMark, nowMs: number): number {
  return Math.max(0, nowMs - since.atMs - (clock.asleepMs - since.asleepMs));
}

/** The device log line for one sleep, for example "sleep: 298.9 s asleep during draw". */
export function sleepLine(sleptMs: number, step: string): string {
  return `sleep: ${(sleptMs / 1000).toFixed(1)} s asleep during ${step}`;
}

/**
 * The second band under the progress squares while a fill runs. It shows when the plugin could not ask the tablet to stay awake,
 * or when the tablet slept all the same (sleepNoticeShown).
 */
export const SLEEP_NOTICE =
  'The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet\'s Settings, under Battery.';

// ---- Keeping the tablet awake during a fill ---------------------------------------------------------------------------

/*
 * The tablet's power service lets the tablet sleep when no app holds a wake lock (a request to keep the processor
 * running). The tablet's vibration service holds one while it plays a pattern, and the Supernote has no vibration motor,
 * so a pattern that waits a long time and then "vibrates" for 1 ms keeps the tablet awake with nothing felt or heard
 * (TASK-0035). The pattern ends by itself, so a hold is never left behind for long if the plugin's code dies.
 */

/** The shortest hold the plugin asks for. */
export const HOLD_MIN_MS = 60_000;
/** The longest hold the plugin asks for at once: the most the tablet stays awake after the plugin's code dies. */
export const HOLD_MAX_MS = 600_000;
/** The fill's clock asks again with a fresh pattern when less than this is left of the one playing. */
export const HOLD_REARM_MS = 30_000;

/**
 * How long to ask the tablet to stay awake for a fill of this many marks: twice the time the fill would take if it fell
 * back to shapes, which are slower than pen strokes (fillSeconds with 'polygon'), plus 30 s, at least HOLD_MIN_MS and at most HOLD_MAX_MS, in whole milliseconds.
 */
export function holdMs(count: number): number {
  const ms = Math.round(2 * fillSeconds(Math.max(0, count), 'polygon') * 1000 + 30_000);
  return Math.min(HOLD_MAX_MS, Math.max(HOLD_MIN_MS, ms));
}

/** The pattern for the vibration service: wait `ms`, then vibrate 1 ms. */
export function holdPattern(ms: number): number[] {
  return [ms, 1];
}

/** Whether the fill's clock asks again: less than HOLD_REARM_MS is left of the pattern that ends at `heldUntilMs`. */
export function asksAgain(heldUntilMs: number, nowMs: number): boolean {
  return heldUntilMs - nowMs < HOLD_REARM_MS;
}

/**
 * What the screen knows about keeping the tablet awake. `asked`: the vibration service took the plugin's request for
 * this fill. `sleptWhileHeld`: since the plugin's code was loaded, the fill's clock noticed a sleep while such a request
 * was in force.
 */
export type AwakeNews = {asked: boolean; sleptWhileHeld: boolean};

/**
 * Whether the screen shows SLEEP_NOTICE during a fill: when asking failed for this fill, or when the tablet has slept
 * during a hold since the plugin's code was loaded, which says the hold does not work on this tablet.
 */
export function sleepNoticeShown(news: AwakeNews): boolean {
  return !news.asked || news.sleptWhileHeld;
}

/** The device log line when the vibration service took the request, for example "awake: asked ... for 338 s". */
export function awakeAskedLine(ms: number): string {
  return `awake: asked the vibration service to hold the tablet awake for ${Math.round(ms / 1000)} s`;
}

/** The device log line when asking threw. */
export function awakeFailedLine(message: string): string {
  return `awake: asking failed: ${message}`;
}

/** The device log line when the fill gave the hold back. */
export const AWAKE_RELEASED_LINE = 'awake: released';

/** The device log line when giving the hold back threw. */
export function awakeReleaseFailedLine(message: string): string {
  return `awake: release failed: ${message}`;
}

// ---- The insert calls of a fill ---------------------------------------------------------------------------------------

/** A fill of more marks than this sends its first INSERT_PROBE marks in an insert call of their own. */
export const INSERT_PROBE_MIN = 200;
/** How many marks the first insert call of a large fill sends. */
export const INSERT_PROBE = 50;

/**
 * The number of marks in each `insertElements` call of a fill: [50, the rest] for a fill of over 200 marks, else all in
 * one call. The two calls measure whether a call costs time of its own beside the time per mark; if it costs little, a
 * later task can send the marks in small groups so the bar shows marks really drawn.
 */
export function insertCalls(count: number): number[] {
  return count > INSERT_PROBE_MIN ? [INSERT_PROBE, count - INSERT_PROBE] : [count];
}

// ---- Which screen a lasso button opens ---------------------------------------------------------------------------------

/**
 * What a press of a lasso button opens: "Shape tone" (BUTTON_TONE_FILL) opens Shape tone, "Edge tone" (BUTTON_EDGE_TONE)
 * opens Edge tone. Any other id opens nothing (null).
 */
export function openingFor(buttonId: number): ScreenKind | null {
  if (buttonId === BUTTON_TONE_FILL) {
    return 'fill';
  }
  if (buttonId === BUTTON_EDGE_TONE) {
    return 'edge';
  }
  return null;
}

/** What the screen found in the selection: the area, or why there is none, or why it could not look. */
/** `background`: the background's own area, when it has one (backgroundUnderInk). */
export type InsideRead = {result: InsideResult; background?: InsideResult} | {error: string};

// ---- Edge tone --------------------------------------------------------------------------------------------------------
// The third lasso item, "Edge tone": tone in a band beside the lassoed lines, placed by the light and the kind of
// shadow. The rules of its screen are in TASK-0021 and TASK-0024; the design is on FEAT-0003 and FEAT-0004. The band and
// its marks are made in src/tone.ts.

/** Which screen a lasso button opens: Shape tone fills the inside of an outline; Edge tone puts tone beside lines. */
export type ScreenKind = 'fill' | 'edge';

/** The title of each screen's main page. */
export const SCREEN_TITLES: Record<ScreenKind, string> = {fill: 'Shape Tone', edge: 'Edge Tone'};

/** The names of the two items in the lasso menu (index.js), which the help and the device log use. */
export const LASSO_NAMES: Record<ScreenKind, string> = {fill: 'Shape tone', edge: 'Edge tone'};

/** The words at the two ends of the title bar, and the title while a fill runs. */
export const FILL_WORD = 'Fill';
export const CANCEL_WORD = 'Cancel';
export const FILLING_TITLE = 'Filling…';
export const READING_TEXT = 'Reading the selection…';

/** The row of the Edge tone main screen that Shape tone does not have: Shadow, which opens the Shadow page. */
export type EdgeOnlyRow = 'shadow';
/** Every row Edge tone shows: its main screen and the Tone page. It has no Shading or Inner shapes row. */
export type EdgeRowKey = Exclude<RowKey, 'fade' | 'inner'> | EdgeOnlyRow;
/** The rows of the Edge tone main screen, top to bottom. The Tone, Shadow and Layer rows each open a page of their own. */
export const EDGE_MAIN_ROWS: EdgeRowKey[] = ['tone', 'shadow', 'closeGaps', 'oldTone', 'layer'];
export const EDGE_ROW_NAMES: Record<EdgeOnlyRow, string> = {shadow: 'Shadow'};

/**
 * The one line under each row in Edge tone. Most are Shape tone's own. Four differ: Shadow is new; Pattern and Angle
 * would leave out Strokes or speak of walls; Close gaps and Old tone would speak of filling an outline.
 */
export const EDGE_ROW_DESCRIPTIONS: Record<EdgeRowKey, string> = {
  tone: ROW_DESCRIPTIONS.tone,
  shadow: 'Where the light comes from, and the shadow it makes: on the form, or cast.',
  closeGaps: 'Bridges small gaps, so a nearly closed outline gets its tone inside only.',
  oldTone: 'Replace: old tone where the new tone goes is removed. Keep: the new tone is added.',
  layer: ROW_DESCRIPTIONS.layer,
  style: ROW_DESCRIPTIONS.style,
  pattern: 'Lines, Crossed, Dots, Solid, Along, Layered, or Strokes: short strokes off the line.',
  angle: 'The direction of the lines, or of the rows of dots. Along follows your lines instead.',
  density: ROW_DESCRIPTIONS.density,
  size: ROW_DESCRIPTIONS.size,
  hand: ROW_DESCRIPTIONS.hand,
  towardLight: ROW_DESCRIPTIONS.towardLight,
  shade: ROW_DESCRIPTIONS.shade,
  background: ROW_DESCRIPTIONS.background,
};

/** The line under a row on this screen: Edge tone's own text where it has one, else Shape tone's. */
export function rowDescription(kind: ScreenKind, row: RowKey | EdgeOnlyRow): string {
  if (kind === 'edge' && row in EDGE_ROW_DESCRIPTIONS) {
    return EDGE_ROW_DESCRIPTIONS[row as EdgeRowKey];
  }
  return ROW_DESCRIPTIONS[row as RowKey];
}

// ---- Edge tone's Shadow page -----------------------------------------------------------------------------------------

/** The title of the page the Shadow row opens. */
export const SHADOW_PAGE_TITLE = 'Shadow';

/** The rows of the Shadow page, top to bottom. 'shadowKind' is the row named "Shadow": Form or Cast. */
export type ShadowRowKey = 'light' | 'shadowKind' | 'width' | 'boundary' | 'core';
export const SHADOW_PAGE_ROWS: ShadowRowKey[] = ['light', 'shadowKind', 'width', 'boundary', 'core'];

export const SHADOW_ROW_NAMES: Record<ShadowRowKey, string> = {
  light: LIGHT_ROW_NAME,
  shadowKind: 'Shadow',
  width: 'Width',
  boundary: FADE_ROW_NAMES.boundary,
  core: FADE_ROW_NAMES.core,
};

/**
 * The one line under each row of the Shadow page. Boundary and Core have the Shading page's texts. The Light row's
 * text names Shape tone where the Shading page's names Edge tone, so neither page names itself as the other user of the
 * light.
 */
export const SHADOW_ROW_DESCRIPTIONS: Record<ShadowRowKey, string> = {
  light: 'Where the light comes from: a side, a corner, or Front. Shape tone shades by it too.',
  shadowKind: 'Form: the shaded side of a form, inside it. Cast: the shadow a line throws.',
  width: 'How far the tone reaches from the line.',
  boundary: FADE_ROW_DESCRIPTIONS.boundary,
  core: FADE_ROW_DESCRIPTIONS.core,
};

/** The Shadow row of the Shadow page: the shaded side of a form, or the shadow a line throws. */
export const SHADOW_CHOICES: Choice<Shadow>[] = [
  {value: 'form', label: 'Form'},
  {value: 'cast', label: 'Cast'},
];

/**
 * Whether a row of the Shadow page does anything. A row that does not is greyed out. Core is for the Form shadow only.
 * Solid fills the band flat, so Boundary and Core do nothing for it.
 */
export function shadowRowApplies(row: ShadowRowKey, shadow: Shadow, pattern: EdgePattern): boolean {
  if ((row === 'boundary' || row === 'core') && pattern === 'solid') {
    return false;
  }
  return row !== 'core' || shadow === 'form';
}

/** The Width row: how far the tone reaches from the line (EDGE_WIDTH_PX: 30, 60 and 120 px). */
export const EDGE_WIDTH_CHOICES: Choice<EdgeWidth>[] = [
  {value: 'narrow', label: 'Narrow'},
  {value: 'medium', label: 'Medium'},
  {value: 'wide', label: 'Wide'},
];

/**
 * Edge tone's own choices; every other choice is shared with Shape tone (ToneSettings), the light, Boundary and Core
 * among them. `strokes` is true when Strokes was picked in Edge tone: Shape tone has no Strokes, so it is kept here and
 * the shared Pattern keeps its value.
 */
export type EdgeSettings = {shadow: Shadow; width: EdgeWidth; strokes: boolean};

/** What Edge tone's own rows start on: Shadow Form, Width Medium, and the shared Pattern rather than Strokes. */
export const DEFAULT_EDGE_SETTINGS: EdgeSettings = {shadow: 'form', width: 'medium', strokes: false};

/** Edge tone's own choices, kept while the plugin runs, as the shared ones are. */
let rememberedEdge: EdgeSettings = {...DEFAULT_EDGE_SETTINGS};

/** Edge tone's own choices the screen opens with: the last ones made, or the defaults. */
export function recallEdgeSettings(): EdgeSettings {
  return {...rememberedEdge};
}

/** Keeps Edge tone's own choices for the next opening. */
export function rememberEdgeSettings(edge: EdgeSettings): void {
  rememberedEdge = {...edge};
}

/** The pattern Edge tone draws: Strokes when it was picked there, else the shared Pattern. */
export function edgePatternOf(pattern: Pattern, strokes: boolean): EdgePattern {
  return strokes ? 'strokes' : pattern;
}

/**
 * What a tap on a pattern in Edge tone changes. Strokes sets only Edge tone's own `strokes`, so the shared Pattern keeps
 * its value and Shape tone never opens on a pattern it does not offer. Any other pattern sets the shared Pattern and
 * leaves Strokes.
 */
export function pickEdgePattern(picked: EdgePattern): {settings: Partial<Pick<ToneSettings, 'pattern'>>; strokes: boolean} {
  return picked === 'strokes' ? {settings: {}, strokes: true} : {settings: {pattern: picked}, strokes: false};
}

/**
 * A tap on a preset in Edge tone: the preset's rows and the chosen preset, as applyStyle sets them, and whether Strokes
 * stays. A preset that sets a pattern (Clean lines, Etching, Loose pen) leaves Strokes; Plain keeps the pattern, Strokes
 * included.
 */
export function applyEdgeStyle<S extends StyledRows>(settings: S, strokes: boolean, style: Style): {settings: S; strokes: boolean} {
  const recipe = STYLE_CHOICES.find(s => s.value === style) as StyleRecipe;
  return {settings: applyStyle(settings, style), strokes: strokes && recipe.pattern === null};
}

/** The fade shape the Tone page's rows are judged with in Edge tone: the band always fades to paper. */
export const EDGE_FADE_SHAPE: FadeShape = 'straight';

/**
 * Whether a row of the Tone page applies on this screen. Shape tone: toneRowApplies with its own fade and Boundary.
 * Edge tone: as Shape tone with a fade on, because the band always fades; for Strokes, Angle and "Toward the light" do
 * not apply; with a Hard boundary "Toward the light" does not apply either, because the band's tone is flat.
 */
export function rowApplies(kind: ScreenKind, pattern: EdgePattern, row: RowKey, fade: FadeShape = 'none', boundary: Boundary = 'soft'): boolean {
  if (kind === 'edge') {
    return toneRowApplies(pattern, row, EDGE_FADE_SHAPE) && !(row === 'towardLight' && boundary === 'hard');
  }
  return toneRowApplies(pattern, row, fade, boundary);
}

/**
 * The Tone row of Edge tone: as Shape tone's, with Strokes when it was picked and the rows judged as rowApplies judges
 * them in Edge tone.
 */
export function edgeToneSummary(
  settings: Pick<ToneSettings, 'pattern' | 'angle' | 'density' | 'size' | 'shade' | 'hand' | 'towardLight'> & Partial<Pick<ToneSettings, 'boundary' | 'background'>>,
  strokes: boolean,
): NamedValue[] {
  // The background shows after Shade when one is drawn, judged by the pattern Edge tone draws (TASK-0036).
  const all = toneSummary({...settings, pattern: edgePatternOf(settings.pattern, strokes), fade: EDGE_FADE_SHAPE, boundary: 'soft'});
  return settings.boundary === 'hard' ? all.filter(v => v.name !== ROW_NAMES.towardLight) : all;
}

/**
 * The Shadow row of Edge tone's main screen: Light ("↖ Top left" or
 * "Front"), Shadow ("Form" or "Cast") and Width ("Medium"). Boundary and Core show only when they are Hard and On, and
 * only where they apply (shadowRowApplies), so the row stays short.
 */
export function edgeSummary(choices: Pick<ToneSettings, 'light' | 'boundary' | 'core'> & Pick<EdgeSettings, 'shadow' | 'width'> & {pattern: EdgePattern}): NamedValue[] {
  const all: NamedValue[] = [
    {name: SHADOW_ROW_NAMES.light, value: lightWords(choices.light)},
    {name: SHADOW_ROW_NAMES.shadowKind, value: labelOf(SHADOW_CHOICES, choices.shadow)},
    {name: SHADOW_ROW_NAMES.width, value: labelOf(EDGE_WIDTH_CHOICES, choices.width)},
  ];
  for (const row of ['boundary', 'core'] as const) {
    if (!atDefault(row, choices) && shadowRowApplies(row, choices.shadow, choices.pattern)) {
      all.push({name: SHADOW_ROW_NAMES[row], value: row === 'boundary' ? labelOf(BOUNDARY_CHOICES, choices.boundary) : labelOf(CORE_CHOICES, choices.core)});
    }
  }
  return all;
}

/**
 * What findEdgeBand takes, from the choices: the shared light, Boundary and Core, and Edge tone's own Shadow and Width.
 * White tone stops at the edge of the ink, as in Shape tone.
 */
export function edgeOptionsOf(choices: {
  light: Light;
  shadow: Shadow;
  width: EdgeWidth;
  closeGaps: CloseGaps;
  shade: number;
  boundary: Boundary;
  core: boolean;
}): EdgeOptions {
  const {light, shadow, width, closeGaps, boundary, core} = choices;
  return {light, shadow, width, closeGaps, underInk: choices.shade !== WHITE_SHADE, boundary, core};
}

/** What edgeLines takes, from the shared choices and the Edge tone pattern. The band is its own fade, so there is none. */
export function edgeToneOptionsOf(choices: Pick<ToneSettings, 'angle' | 'density' | 'size' | 'hand' | 'towardLight'> & {pattern: EdgePattern}): EdgeToneOptions {
  const {pattern, angle, density, size, hand, towardLight} = choices;
  return {pattern, angle, density, size, fade: NO_FADE, hand, towardLight};
}

/**
 * What the Edge tone screen found in the selection: the band, or why it could not look. `background`: the background's
 * own band, when it has one (backgroundUnderInk), as InsideRead has for Shape tone (TASK-0036).
 */
export type EdgeRead = {result: EdgeResult; background?: EdgeResult} | {error: string};

/**
 * The first line of the Edge tone screen: the lines found, the areas they close in, and the size of the lines, for
 * example "Found 3 lines and 1 closed area, 420 × 300 px." Open lines are never an error. Nothing lassoed gives
 * NOTHING_MESSAGE.
 */
export function edgeFoundSentence(result: EdgeResult): string {
  if (!result.ok) {
    return NOTHING_MESSAGE;
  }
  const {lines, areas} = result.band;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const line of lines) {
    for (const p of line.points) {
      left = Math.min(left, p.x);
      top = Math.min(top, p.y);
      right = Math.max(right, p.x);
      bottom = Math.max(bottom, p.y);
    }
  }
  const size = lines.length > 0 ? `, ${Math.round(right - left)} × ${Math.round(bottom - top)} px` : '';
  const enclosed = areas > 0 ? ` and ${plural(areas, 'closed area', 'closed areas')}` : '';
  return `Found ${plural(lines.length, 'line', 'lines')}${enclosed}${size}.`;
}

/** The first line of either screen, from what it found or why it could not look. */
export function foundLine(read: InsideRead | EdgeRead): string {
  if ('error' in read) {
    return read.error;
  }
  return 'band' in read.result ? edgeFoundSentence(read.result) : foundSentence(read.result);
}

/** The empty-band message for a Cast shadow with the light at Front: nothing casts a shadow then. */
export const EMPTY_CAST_FRONT_MESSAGE = 'With the light at Front nothing casts a shadow. Turn the light to a side.';
/** The empty-band message for a Cast shadow with a light that gives no band, such as lines that run along the light. */
export const EMPTY_CAST_MESSAGE = 'No shadow falls from these lines with this light. Turn the light.';
/** The empty-band message for a Form shadow that gives no band, such as a level line with the light along it. */
export const EMPTY_FORM_MESSAGE = 'No tone lands beside these lines with this light. Turn the light, or set it to Front.';

/**
 * What the Edge tone screen says in place of the cost line when the band has no cells: one sentence for each kind of
 * shadow, and one for Cast with the light at Front.
 */
export function emptyBandMessage(shadow: Shadow, light: Light): string {
  if (shadow === 'cast') {
    return light === 'front' ? EMPTY_CAST_FRONT_MESSAGE : EMPTY_CAST_MESSAGE;
  }
  return EMPTY_FORM_MESSAGE;
}

/**
 * The cost line of Edge tone, and whether Fill is on. A band with no cells, such as a level line with the light along
 * it, or a Cast shadow with the light at Front, gives emptyBandMessage and Fill off. Else as costLine, Strokes counted
 * as strokes, and the background's marks named apart (`backgroundCount`, TASK-0036).
 */
export function edgeCostLine(
  band: Pick<Region, 'areaPx'>,
  count: number,
  pattern: EdgePattern,
  shadowOf: {shadow: Shadow; light: Light},
  backgroundCount: number = 0,
  replacing: boolean = false,
): {text: string; canFill: boolean} {
  if (!(band.areaPx > 0)) {
    return {text: emptyBandMessage(shadowOf.shadow, shadowOf.light), canFill: false};
  }
  return costLine(count, pattern, backgroundCount, replacing);
}

export const EDGE_SAMPLE_LINE_PX = 4;

// ---- What "Old tone: Replace" removes ---------------------------------------------------------------------------------

/** How far outside the region, in cells, an old mark may reach and still be removed. */
export const REMOVE_SLACK_CELLS = 2;

/**
 * The text that 1.0.0 and earlier wrote into the `userData` field of every mark. New marks carry `tf1|...` (src/tag.ts).
 * Such a mark and a line drawn with Smart Straight Line are both straight-line elements, so only the tag tells them apart.
 */
export const TONE_TAG = OLD_TONE_TAG;

/**
 * True when the element is a mark the plugin drew: its `userData` is the new tag `tf1|<fill id>|<part>` (src/tag.ts) or
 * the old text TONE_TAG that 1.0.0 and earlier wrote. Anything else, or nothing, is the user's.
 */
export function isToneElement(el: unknown): boolean {
  if (typeof el !== 'object' || el === null) {
    return false;
  }
  const userData = (el as {userData?: unknown}).userData;
  return isOldToneTag(userData) || readTag(userData) !== null;
}

/** True when the element carries the shared tag form of another plugin's mark, such as `fg1|...`. Replace leaves it alone. */
function isOtherPluginElement(el: unknown): boolean {
  return typeof el === 'object' && el !== null && isOtherPluginTag((el as {userData?: unknown}).userData);
}

/** How many of the elements carry the new tag and how many the old text. */
export function countToneTags(elements: unknown[]): {tagged: number; old: number} {
  let tagged = 0;
  let old = 0;
  for (const el of elements) {
    const userData = typeof el === 'object' && el !== null ? (el as {userData?: unknown}).userData : undefined;
    if (isOldToneTag(userData)) {
      old++;
    } else if (readTag(userData) !== null) {
      tagged++;
    }
  }
  return {tagged, old};
}

/** The part of a page element this file reads. Extra fields are allowed; any of these may be missing. */
export type PageElement = {
  type?: number;
  layerNum?: number;
  numInPage?: number;
  userData?: string;
  geometry?: {type?: string; points?: Point[] | null} | null;
  /** A pen stroke's pen; its width is `thickness`. A pen stroke has no geometry. */
  stroke?: {penType?: number; penColor?: number} | null;
  thickness?: number;
  /** A pen stroke's points as plain data, read from the device before these rules run (only for Tone Fill's own strokes). */
  strokePoints?: Point[];
};

/**
 * True when the element is a pen stroke (type 0) with Tone Fill's tag `tf1|...`. Handwriting is the same kind of element,
 * so the tag is all that tells them apart. The old text TONE_TAG does not count: no build that wrote it drew pen strokes.
 */
export function isToneStroke(el: unknown): boolean {
  const e = el as {type?: unknown; userData?: unknown} | null | undefined;
  return e?.type === ELEMENT_STROKE && readTag(e.userData) !== null;
}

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
 * Which old marks "Old tone: Replace" may remove. 'tagged': only marks with one of the plugin's tags. 'all': every straight line
 * and polygon on the tone layer inside the area, tagged or not, as builds up to 0.1.4 did for straight lines. A pen
 * stroke needs the tag under both rules (isToneStroke).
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
 * An element is removed when it is on the layer, is a straight line, a polygon or a pen stroke of Tone Fill's own
 * (isToneStroke), and every one of its points lies in
 * the region or within REMOVE_SLACK_CELLS cells of it. With the rule 'tagged' it must also carry the plugin's tag (TONE_TAG), so the
 * user's own lines stay, an outline drawn with Smart Straight Line included (the new tag `tf1|...` and the old text both count). A line with another plugin's tag (`fg1|...`) stays under both rules. The rule 'all' is for a tone layer that
 * holds none of the outline (see replaceRule). Handwriting is never removed: a pen stroke
 * without the tag `tf1|...` stays under both rules.
 * A pen stroke's points are its `strokePoints`; a shape's are those of its geometry.
 * An element with no layer, no page number, no geometry (for a shape) or no points is left alone, so a surprise from the device never
 * deletes something it should not.
 */
export function toneElementsToRemove(listed: PageElement[], layerId: number, region: Region, rule: ReplaceRule = 'tagged'): number[] {
  const found: number[] = [];
  for (const el of listed) {
    if (!el || isOtherPluginElement(el) || (rule === 'tagged' && !isToneElement(el)) || el.layerNum !== layerId || typeof el.numInPage !== 'number') {
      continue;
    }
    let pts: Point[] | null | undefined;
    if (el.type === ELEMENT_STROKE) {
      pts = isToneStroke(el) ? el.strokePoints : null;
    } else if (el.type === undefined || el.type === ELEMENT_SHAPE) {
      pts = TONE_GEOMETRIES.includes(el.geometry?.type ?? '') ? el.geometry?.points : null;
    }
    if (!Array.isArray(pts) || pts.length === 0) {
      continue;
    }
    if (pts.every(p => typeof p?.x === 'number' && typeof p?.y === 'number' && nearRegion(region, p))) {
      found.push(el.numInPage);
    }
  }
  return found;
}

// ---- Taking old tone away with a lasso ----------------------------------------------------------------------------------

/**
 * The rectangle to lasso for "Old tone: Replace": the box round the cells of the area, widened by the cells that
 * toneElementsToRemove allows a mark to stick out (REMOVE_SLACK_CELLS), and kept inside the page when its size is known.
 * Every mark Replace removes lies inside it. Null when the area has no cell. Whole pixels, as the lasso takes them.
 */
export function lassoRectForArea(region: Region, page?: Size | null): Rect | null {
  let minCol = Infinity;
  let maxCol = -Infinity;
  let minRow = Infinity;
  let maxRow = -Infinity;
  for (let r = 0; r < region.rows; r++) {
    for (let c = 0; c < region.cols; c++) {
      if (region.cells[r * region.cols + c]) {
        minCol = Math.min(minCol, c);
        maxCol = Math.max(maxCol, c);
        minRow = Math.min(minRow, r);
        maxRow = Math.max(maxRow, r);
      }
    }
  }
  if (!Number.isFinite(minCol)) {
    return null;
  }
  const slack = REMOVE_SLACK_CELLS;
  let left = region.origin.x + (minCol - slack) * region.cell;
  let top = region.origin.y + (minRow - slack) * region.cell;
  let right = region.origin.x + (maxCol + 1 + slack) * region.cell;
  let bottom = region.origin.y + (maxRow + 1 + slack) * region.cell;
  left = Math.max(0, left);
  top = Math.max(0, top);
  if (page && page.width > 0 && page.height > 0) {
    right = Math.min(page.width, right);
    bottom = Math.min(page.height, bottom);
  }
  return right > left && bottom > top ? {left: Math.floor(left), top: Math.floor(top), right: Math.ceil(right), bottom: Math.ceil(bottom)} : null;
}

/** The `type` of a copied pen stroke; a copied shape's `type` is the name of its geometry. */
export const PEN_STROKE_COPY = 'stroke';

/**
 * A mark of Tone Fill's own, read from a held element so that it can be drawn again as what it is, a shape or a pen
 * stroke: its points, pen, colour, width and tag. It is plain data, so it outlives the device's copy of the element
 * (which is recycled after the lasso is read).
 */
export type MarkCopy = {type: string; points: Point[]; penColor: number; penType: number; penWidth: number; userData: string};

/**
 * The copy of a held mark, or null when the element does not hand over everything a copy needs. A pen stroke also needs
 * the tag `tf1|...`, and its points in `strokePoints` (withListedPoints).
 */
export function markCopyOf(el: unknown): MarkCopy | null {
  const e = el as (PageElement & {geometry?: {penColor?: unknown; penType?: unknown; penWidth?: unknown} | null}) | null | undefined;
  if (!e || typeof e.userData !== 'string') {
    return null;
  }
  let look: {type: string; points: unknown; penColor: unknown; penType: unknown; penWidth: unknown};
  if (e.type === ELEMENT_STROKE) {
    if (!isToneStroke(e)) {
      return null;
    }
    look = {type: PEN_STROKE_COPY, points: e.strokePoints, penColor: e.stroke?.penColor, penType: e.stroke?.penType, penWidth: e.thickness};
  } else {
    const g = e.geometry;
    if (!g || typeof g.type !== 'string' || !TONE_GEOMETRIES.includes(g.type)) {
      return null;
    }
    look = {type: g.type, points: g.points, penColor: g.penColor, penType: g.penType, penWidth: g.penWidth};
  }
  const {type, points, penColor, penType, penWidth} = look;
  if (typeof penColor !== 'number' || typeof penType !== 'number' || typeof penWidth !== 'number') {
    return null;
  }
  if (!Array.isArray(points) || points.length < 2 || !points.every(p => typeof p?.x === 'number' && typeof p?.y === 'number')) {
    return null;
  }
  return {type, points: (points as Point[]).map(p => ({x: p.x, y: p.y})), penColor, penType, penWidth, userData: e.userData};
}

/** How far a point of a nearby stroke may have moved, in pixels, and the stroke still counts as unchanged. */
export const UNCHANGED_PX = 2;

/**
 * How the pen strokes a fill put back as held look to the next Replace. `sent` are their copies as they went to the
 * sticker; `items` are the elements that Replace read, with the points of Tone Fill's strokes on them (`strokePoints`).
 * A stroke is 'unchanged' when an item has its tag, pen, colour, width and every point, within UNCHANGED_PX. It 'differs'
 * when an item with its tag starts at the same place and is not the same. Else it is 'missing'. Each item counts once.
 */
export function compareStrokes(sent: MarkCopy[], items: unknown[]): {unchanged: number; differ: number; missing: number} {
  const near = (a: Point, b: Point) => Math.abs(a.x - b.x) <= UNCHANGED_PX && Math.abs(a.y - b.y) <= UNCHANGED_PX;
  // Kept by tag and place, so a large fill is not compared stroke by stroke with every item.
  const cell = (v: number) => Math.floor(v / UNCHANGED_PX);
  const keyOf = (userData: string, col: number, row: number) => userData + ' ' + col + ' ' + row;
  const found = new Map<string, MarkCopy[]>();
  for (const item of items) {
    const copy = markCopyOf(item);
    if (copy?.type === PEN_STROKE_COPY) {
      const key = keyOf(copy.userData, cell(copy.points[0].x), cell(copy.points[0].y));
      const at = found.get(key);
      if (at) {
        at.push(copy);
      } else {
        found.set(key, [copy]);
      }
    }
  }
  /** Takes out the first item of the stroke's tag that starts at its place and passes `same`. */
  const take = (stroke: MarkCopy, same: (item: MarkCopy) => boolean): boolean => {
    const start = stroke.points[0];
    for (let col = cell(start.x) - 1; col <= cell(start.x) + 1; col++) {
      for (let row = cell(start.y) - 1; row <= cell(start.y) + 1; row++) {
        const at = found.get(keyOf(stroke.userData, col, row));
        const i = at ? at.findIndex(item => near(item.points[0], start) && same(item)) : -1;
        if (at && i >= 0) {
          at.splice(i, 1);
          return true;
        }
      }
    }
    return false;
  };
  const equal = (stroke: MarkCopy) => (item: MarkCopy) =>
    item.penType === stroke.penType &&
    item.penColor === stroke.penColor &&
    item.penWidth === stroke.penWidth &&
    item.points.length === stroke.points.length &&
    item.points.every((p, i) => near(p, stroke.points[i]));
  // The unchanged ones are taken first, so a changed stroke cannot take the item of an unchanged one.
  const rest = sent.filter(stroke => !take(stroke, equal(stroke)));
  const differ = rest.filter(stroke => take(stroke, () => true)).length;
  return {unchanged: sent.length - rest.length, differ, missing: rest.length - differ};
}

/** Tone Fill's own pen strokes of a listing by their page number, so one is found without going through the list. */
export function strokesByNumber(listed: PageElement[]): Map<number, PageElement> {
  const found = new Map<number, PageElement>();
  for (const el of listed) {
    if (isToneStroke(el) && typeof el.numInPage === 'number' && !found.has(el.numInPage)) {
      found.set(el.numInPage, el);
    }
  }
  return found;
}

/**
 * A held pen stroke with the points the page listing read for it, found by page number and the same tag, so they are not
 * read twice. Any other held item is given back as it is. The result is for reading only: it is not the device's element.
 */
export function withListedPoints(held: unknown, listed: PageElement[] | Map<number, PageElement>): unknown {
  const e = held as PageElement | null | undefined;
  if (!e || !isToneStroke(e) || typeof e.numInPage !== 'number') {
    return held;
  }
  const at = (listed instanceof Map ? listed : strokesByNumber(listed)).get(e.numInPage);
  const same = at && at.userData === e.userData ? at : undefined;
  const {type, layerNum, numInPage, userData, thickness, stroke} = e;
  return {type, layerNum, numInPage, userData, thickness, stroke, strokePoints: same?.strokePoints};
}

/**
 * What the lasso holds, against the old tone Replace removes (a "lasso verdict"). `kind` tells three cases apart:
 * - 'exact': it holds exactly the old tone, so deleting what it holds takes away the old tone and nothing else.
 * - 'with-neighbours': it holds all of the old tone, and besides that only marks of Tone Fill's own tone on the same layer,
 *   which belong to a neighbouring fill that reaches into the rectangle. `extras` names them (their places in `held`). They
 *   are deleted with the old tone and drawn again in the new sticker, so undo brings them back.
 * - 'other': anything else, such as a stroke of the user's, another plugin's line, a mark on another layer, an item that
 *   is not a straight line, a polygon or a pen stroke of Tone Fill's own, or an old mark missing from the lasso. Nothing
 *   is deleted then.
 * `ok` is true for the first two. `by` says how the old tone was compared: by page number (`numInPage`) when every held
 * item has one, else by count, layer, kind and tag. Neighbours are told apart from the old tone by page number only, so
 * held items without one give 'exact' or 'other'. Nothing expected gives 'other'.
 */
export type LassoVerdict = {
  ok: boolean;
  kind: 'exact' | 'with-neighbours' | 'other';
  reason: string;
  by: 'numInPage' | 'shape';
  held: number;
  tagged: number;
  expected: number;
  extras: number[];
};

/**
 * Judges what `getLassoElements` gave. `listed` is the page as `getElements` gave it, and the expected marks are the ones
 * toneElementsToRemove names for the same layer, area and rule.
 */
export function lassoVerdict(held: unknown[], listed: PageElement[], layerId: number, region: Region, rule: ReplaceRule = 'tagged'): LassoVerdict {
  const expectedNums = toneElementsToRemove(listed, layerId, region, rule);
  const items = Array.isArray(held) ? held : [];
  const tagged = items.filter(isToneElement).length;
  const base = {held: items.length, tagged, expected: expectedNums.length, extras: [] as number[]};
  const nums = items.map(el => (el as {numInPage?: unknown} | null)?.numInPage);
  const byNumber = items.length > 0 && nums.every(n => typeof n === 'number');
  const by = byNumber ? 'numInPage' : 'shape';
  const other = (reason: string): LassoVerdict => ({...base, by, ok: false, kind: 'other', reason});
  if (expectedNums.length === 0) {
    return other('there is no old tone to remove');
  }
  // Checked before the numbers are compared, so that handwriting is never deleted even if the numbers were to disagree.
  if (items.some(el => (el as PageElement | null)?.type === ELEMENT_STROKE && !isToneStroke(el))) {
    return other('it holds a pen stroke that is not Tone Fill\'s own tone');
  }
  if (byNumber) {
    const heldNums = new Set(nums as number[]);
    if (heldNums.size !== nums.length) {
      return other('it holds the same mark twice');
    }
    if (!expectedNums.every(n => heldNums.has(n))) {
      return other(items.length < expectedNums.length ? `it holds ${items.length} items and Replace expects ${expectedNums.length}` : 'an old mark is missing from the lasso');
    }
    const old = new Set(expectedNums);
    const extras = items.map((_, i) => i).filter(i => !old.has(nums[i] as number));
    if (extras.length === 0) {
      return {...base, by, ok: true, kind: 'exact', reason: 'the same marks'};
    }
    const strokes = strokesByNumber(listed);
    for (const i of extras) {
      const el = items[i] as PageElement | null;
      if (!el || isOtherPluginElement(el) || !isToneElement(el) || el.layerNum !== layerId) {
        return other('it holds an item that is not Tone Fill\'s own tone on this layer');
      }
      if ((el.type !== ELEMENT_SHAPE && el.type !== ELEMENT_STROKE) || markCopyOf(withListedPoints(el, strokes)) === null) {
        return other('it holds a mark that cannot be drawn again');
      }
    }
    return {...base, by, extras, ok: true, kind: 'with-neighbours', reason: 'the old tone and marks of nearby tone'};
  }
  if (items.length !== expectedNums.length) {
    return other(`it holds ${items.length} items and Replace expects ${expectedNums.length}`);
  }
  for (const el of items as PageElement[]) {
    const g = el?.geometry;
    if (!el || isOtherPluginElement(el) || (rule === 'tagged' && !isToneElement(el)) || el.layerNum !== layerId) {
      return other('it holds an item that is not old tone on this layer');
    }
    if (!isToneStroke(el) && (el.type !== ELEMENT_SHAPE || !g || !TONE_GEOMETRIES.includes(g.type ?? ''))) {
      return other('it holds an item that is not a straight line, a polygon or a pen stroke of tone');
    }
  }
  return {...base, by, ok: true, kind: 'exact', reason: 'the same count, layer, kind and tag'};
}

/**
 * What one mark is recognised by when the note's file is asked for it by its page number: its number, layer, kind, tag
 * and first and last point. Plain data, so it outlives the device's copy of the element.
 */
export type MarkPrint = {num: number; layer: number; kind: string; userData: string; first: Point; last: Point};

/**
 * The print of an element, or null when it does not hand over everything a print needs. A pen stroke's points are its
 * `strokePoints`; a shape's are those of its geometry.
 */
export function markPrintOf(el: unknown): MarkPrint | null {
  const e = el as PageElement | null | undefined;
  if (!e || typeof e.numInPage !== 'number' || typeof e.layerNum !== 'number') {
    return null;
  }
  const stroke = e.type === ELEMENT_STROKE;
  const points = stroke ? e.strokePoints : e.geometry?.points;
  const first = points?.[0];
  const last = points?.[points.length - 1];
  if (typeof first?.x !== 'number' || typeof first.y !== 'number' || typeof last?.x !== 'number' || typeof last.y !== 'number') {
    return null;
  }
  const kind = stroke ? PEN_STROKE_COPY : String(e.geometry?.type);
  return {num: e.numInPage, layer: e.layerNum, kind, userData: e.userData ?? '', first: {x: first.x, y: first.y}, last: {x: last.x, y: last.y}};
}

/**
 * How far apart, in pixels, two readings of one point may lie. The lasso and the note's file hand out their own copies,
 * and the device may round a point to a whole pixel on the way.
 */
const HELD_POINT_PX = 1;

/** True when both prints are of the same mark. */
export function sameMark(a: MarkPrint, b: MarkPrint): boolean {
  const near = (p: Point, q: Point) => Math.abs(p.x - q.x) <= HELD_POINT_PX && Math.abs(p.y - q.y) <= HELD_POINT_PX;
  return a.num === b.num && a.layer === b.layer && a.kind === b.kind && a.userData === b.userData && near(a.first, b.first) && near(a.last, b.last);
}

/** The numbers as runs without a gap, each given by its first and last number, in rising order. */
export function numberRuns(nums: number[]): {from: number; to: number}[] {
  const runs: {from: number; to: number}[] = [];
  for (const n of [...nums].sort((a, b) => a - b)) {
    const run = runs[runs.length - 1];
    if (run && n === run.to + 1) {
      run.to = n;
    } else {
      runs.push({from: n, to: n});
    }
  }
  return runs;
}

/**
 * The most runs of old numbers that are checked in the note's file, at two marks a run. With more, the page is read.
 */
export const MAX_CHECKED_RUNS = 8;

/**
 * What the lasso holds, judged without a listing of the page ("Old tone: Replace" on the sticker way). 'none': there is
 * no old tone among the held items, so nothing is deleted. 'exact' and 'with-neighbours': as for LassoVerdict.
 * 'among-others': there is old tone, held together with something that is not Tone Fill's, such as the outline. The lasso
 * cannot delete it; `old` holds the prints of the old marks, and of nothing else, for the way through the note's file.
 * 'unsure': the held items cannot settle it, so the page is read.
 */
export type HeldVerdict =
  | {kind: 'unsure'; reason: string}
  | {kind: 'none' | 'exact' | 'with-neighbours'; held: number; tagged: number; expected: number; extras: number[]}
  | {kind: 'among-others'; reason: string; held: number; tagged: number; expected: number; old: MarkPrint[]};

/** True when a held item on the tone's layer may be old tone but does not hand over the points Replace goes by. */
function cannotBeJudged(el: PageElement, rule: ReplaceRule): boolean {
  if (el.type === ELEMENT_STROKE) {
    return isToneStroke(el) && !(el.strokePoints && el.strokePoints.length > 0);
  }
  if ((el.type !== undefined && el.type !== ELEMENT_SHAPE) || (rule === 'tagged' && !isToneElement(el))) {
    return false;
  }
  const g = el.geometry;
  return !g || (TONE_GEOMETRIES.includes(g.type ?? '') && !(Array.isArray(g.points) && g.points.length > 0));
}

/**
 * Judges what `getLassoElements` gave by itself: toneElementsToRemove names the old tone among the held items, and
 * lassoVerdict judges the rest, with the held items in the place of the page listing. The points of Tone Fill's own pen
 * strokes must be on the items already (`strokePoints`).
 */
export function heldVerdict(held: unknown[], layerId: number, region: Region, rule: ReplaceRule): HeldVerdict {
  const items = held as (PageElement | null | undefined)[];
  const unsure = (reason: string): HeldVerdict => ({kind: 'unsure', reason});
  if (items.some(el => typeof el?.numInPage !== 'number')) {
    return unsure('a held item has no page number');
  }
  const marks = items as PageElement[];
  if (marks.some(el => typeof el.layerNum !== 'number')) {
    return unsure('a held item has no layer');
  }
  if (new Set(marks.map(el => el.numInPage)).size !== marks.length) {
    return unsure('it holds the same mark twice');
  }
  if (marks.some(el => el.layerNum === layerId && !isOtherPluginElement(el) && cannotBeJudged(el, rule))) {
    return unsure('the points of a mark that may be old tone cannot be read');
  }
  const v = lassoVerdict(marks, marks, layerId, region, rule);
  const {held: count, tagged, expected, extras} = v;
  if (expected === 0) {
    return {kind: 'none', held: count, tagged, expected, extras};
  }
  if (v.kind !== 'other') {
    return {kind: v.kind, held: count, tagged, expected, extras};
  }
  const nums = new Set(toneElementsToRemove(marks, layerId, region, rule));
  const theirs = (el: PageElement) =>
    isOtherPluginElement(el) || !isToneElement(el) || el.layerNum !== layerId || (el.type === ELEMENT_STROKE && !isToneStroke(el));
  if (!marks.some(el => !nums.has(el.numInPage as number) && theirs(el))) {
    return unsure(v.reason);
  }
  const old = marks.filter(el => nums.has(el.numInPage as number)).map(markPrintOf);
  if (old.some(print => print === null)) {
    return unsure(v.reason);
  }
  return {kind: 'among-others', reason: v.reason, held: count, tagged, expected, old: old as MarkPrint[]};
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
  const usable = pickableLayers(layers);
  const found = usable.find(l => l.name === wanted);
  if (found) {
    return {kind: 'existing', layerId: found.layerId};
  }
  if (canMakeLayer(layers) || usable.length === 0) {
    return {kind: 'new', name: wanted};
  }
  // A full page has no room for a new layer: start on the layer being drawn on, else on the top layer.
  const current = usable.find(l => l.isCurrentLayer === true);
  return {kind: 'existing', layerId: (current ?? layersTopFirst(layers)[0]).layerId};
}

/** The ids a plugin may give a new layer. The page's other layers are the Background Layer (-1) and Main Layer (0). */
const NEW_LAYER_IDS: readonly number[] = [1, 2, 3];

/** The lowest of ids 1, 2 and 3 that no layer of the page uses, or null when the page holds all of them (five layers). */
export function freeLayerId(layers: Layer[]): number | null {
  const used = new Set(layers.map(l => l.layerId));
  return NEW_LAYER_IDS.find(id => !used.has(id)) ?? null;
}

/** Whether the page has room for one more layer. */
export function canMakeLayer(layers: Layer[]): boolean {
  return freeLayerId(layers) !== null;
}

/** Shown under "+ New layer" on the Layer page when the page has no room for another layer. */
export const FULL_PAGE_LAYER_MESSAGE =
  'This page already has five layers, the most a page can hold. Delete a layer in the Layers panel to make a new one.';

/** A sentence written for the user, which the dialog after a failed fill shows as it is (failedText). */
export function userError(message: string): Error {
  return Object.assign(new Error(message), {forUser: true});
}

/** Why a fill stopped when the device refuses a new layer anyway. */
export function layerFailedMessage(name: string): string {
  return `Could not make the layer "${name}". Nothing was drawn. Pick a layer the page has on the Layer page.`;
}

/** Why a fill stopped when the new layer is made and the device does not open it, so a fill would land on the layer that is open. */
export function layerNotOpenMessage(name: string): string {
  return `The Supernote made the layer "${name}" but did not open it. Nothing was drawn. Fill again, or pick another layer on the Layer page.`;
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
 * existing id the page no longer has, or a really new name on a page with no room (freeLayerId). A new name the page
 * already has means that layer (no second layer of the same name); a really new name gets the lowest free id of 1 to 3.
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
  const id = freeLayerId(layers);
  return id === null ? null : {layerId: id, name, exists: false};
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

// ---- The work after a tap (TASK-0028) -----------------------------------------------------------------------------------
// A tap changes the settings and the screen shows the tapped choice at once. The tone maths runs afterwards, one piece
// of work per turn of a timer, so taps made meanwhile are taken together and the pieces are worked out once for the
// settings they leave. Each piece is kept with a key: the settings it was worked out for. A piece whose key is not the
// key of the settings on the screen is not current: the cost line and Fill never use it.

/**
 * One piece of the screen's work. Shape tone: `area` (the inside of the outline), `marks` and `count` (the elements
 * Fill draws). Edge tone: `band` (the slow part of finding the band), `bandShare` (the band for Boundary and Core),
 * `marks` and `count`. Shape tone also has `sample`, its made-up one.
 */
export type WorkPiece = 'area' | 'band' | 'bandShare' | 'marks' | 'count' | 'sample';

/** The page of the screen that is shown: the main screen, or the Tone, Shading ('fade'), Shadow or Layer page. */
export type ScreenPage = 'main' | 'tone' | 'fade' | 'shadow' | 'layer';

/** The pieces of each screen's made-up sample. Edge tone has none (TASK-0095). */
const SAMPLE_WORK: Record<ScreenKind, WorkPiece[]> = {fill: ['sample'], edge: []};
/** The pieces that give the marks Fill draws, the cost line and the first line, in the order they are worked out. */
const FILL_WORK: Record<ScreenKind, WorkPiece[]> = {fill: ['area', 'marks', 'count'], edge: ['band', 'bandShare', 'marks', 'count']};

/** The piece each piece is made from, per screen; a piece not named here is made from the settings alone. */
export const WORK_MADE_FROM: Record<ScreenKind, Partial<Record<WorkPiece, WorkPiece>>> = {
  fill: {marks: 'area', count: 'marks'},
  edge: {bandShare: 'band', marks: 'bandShare', count: 'marks'},
};

/**
 * The work a page can do, in the order it is done. The main screen and the Tone, Shading and Shadow pages work out, once
 * the selection has been read, the area or band and all of its marks first: the sample shows a piece of the user's own
 * drawing, and its tone is cut from those marks (TASK-0068). Shape tone also has its made-up sample, which stands in only
 * when there are no marks (workNeeded). Edge tone has none. The Layer page has no sample and works out nothing.
 */
export function workOnPage(kind: ScreenKind, page: ScreenPage, selectionRead: boolean): WorkPiece[] {
  if (page === 'layer') {
    return [];
  }
  return selectionRead ? [...FILL_WORK[kind], ...SAMPLE_WORK[kind]] : SAMPLE_WORK[kind];
}

/**
 * Whether a piece still has to be worked out for these keys: not when it is current, and not when it is the
 * made-up sample while the marks are current and there are some. The screen then shows the user's own drawing
 * (realSample), and nobody sees the made-up one; working it out took up to 1.3 s of every tap (TASK-0076).
 */
export function workNeeded(store: WorkStore, piece: WorkPiece, keys: Record<WorkPiece, string>): boolean {
  if (store.get(piece)?.key === keys[piece]) {
    return false;
  }
  if (piece !== 'sample') {
    return true;
  }
  const kept = store.get('marks');
  const marks = kept?.key === keys.marks ? (kept.value as WorkValues['marks']) : null;
  return !marks || 'error' in marks;
}

/** The settings a piece reads by itself, not counting the piece it is made from. */
function workReads(piece: WorkPiece, kind: ScreenKind, s: ToneSettings, e: EdgeSettings): unknown[] {
  const tone = [kind === 'edge' ? edgePatternOf(s.pattern, e.strokes) : s.pattern, s.angle, s.density, s.size, s.hand, s.towardLight];
  const fade = [s.shading, s.fadeToward, s.fadeTo, s.light, s.boundary, s.reach, s.core];
  const ink = underInkFor(s.shade);
  switch (piece) {
    case 'area':
      // The background's own area, when it has one, is found with the marks' area (backgroundUnderInk).
      return [s.closeGaps, s.inner, ink, backgroundUnderInk(s)];
    case 'band':
      // The background's own band, when it has one, is found with the marks' band (TASK-0036).
      return [s.light, e.shadow, e.width, s.closeGaps, ink, backgroundUnderInk(edgeBackgroundSettings(s, e.strokes))];
    case 'bandShare':
      return [s.boundary, s.core];
    case 'marks':
      // The marks include the background's (TASK-0034, TASK-0036), in Shape tone under the shade only or not (TASK-0037).
      return kind === 'edge' ? [...tone, backgroundOf(edgeBackgroundSettings(s, e.strokes))] : [...tone, ...fade, backgroundOf(s), shadeOnly(s)];
    case 'count':
      return [];
    case 'sample':
      // Shape tone's only; Edge tone has no made-up sample. The shade gives the sample's colour.
      return kind === 'edge' ? [] : [...tone, ...fade, s.shade, backgroundOf(s), shadeOnly(s)];
  }
}

/**
 * The key of a piece: the screen, the opening, and every setting the piece reads, with the key of the piece it is made
 * from. Two settings that give the same key give the same piece, so a piece whose key has not changed is not worked out
 * again. Old tone and Layer are in no key: they change no marks.
 */
export function workKey(piece: WorkPiece, kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, opening: number = 0): string {
  const from = WORK_MADE_FROM[kind][piece];
  const own = piece + ' ' + JSON.stringify(workReads(piece, kind, settings, edge));
  return (from ? workKey(from, kind, settings, edge, opening) : `${kind} ${opening}`) + ' > ' + own;
}

/**
 * What the sample row draws: the tone's marks in the shade's colour on the ground, the scene's outlines and the sun mark.
 * `background`, when a background is drawn, is its marks and the colour of its square, drawn under the tone's marks.
 */
export type SampleDrawing = {marks: ToneMark[]; outlines: SampleOutlines; sun: ToneMark[]; shade: string; ground: string; background?: {marks: ToneMark[]; colour: string}};

/**
 * What each piece gives. `marks` is null when no area or band was found to fill; its `background` holds the
 * background's marks when one is drawn (TASK-0034).
 */
export type WorkValues = {
  area: InsideRead;
  band: {ground: EdgeGround | null; background?: EdgeGround | null} | {error: string};
  bandShare: EdgeRead;
  marks: {marks: ToneLine[]; background?: ToneLine[]} | {error: string} | null;
  count: number;
  sample: SampleDrawing;
};

/**
 * What the work reads besides the settings: the lassoed strokes and the page size once they are read (null before),
 * and the sample box with Shape tone's sample scene, which do not change.
 */
export type WorkInputs = {
  kind: ScreenKind;
  settings: ToneSettings;
  edge: EdgeSettings;
  selection: {strokes: OutlineStroke[]; page: Size} | null;
  sampleBox: Size;
  toneScene: {region: Region; outlines: SampleOutlines};
};

/**
 * The pieces the screen shows: the sample, the first line (the area or the band's share) and the cost line (the count).
 * The screen draws again after one of these is worked out, not after the others, which nothing on it shows.
 */
export const WORK_SHOWN: readonly WorkPiece[] = ['sample', 'area', 'bandShare', 'count'];

/** The words for each piece in the device log: "TFTIME screen: <words> <ms> ms". */
export const WORK_WORDS: Record<WorkPiece, string> = {
  area: 'area',
  band: 'band',
  bandShare: "band's share",
  marks: 'marks',
  count: 'element count',
  sample: 'sample',
};

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/**
 * Works out one piece from the settings and the piece it is made from (`from`, as WORK_MADE_FROM names it). A piece
 * that throws gives the error the screen shows, as it did before this task; a sample that throws is drawn empty.
 */
export function workOut<P extends WorkPiece>(piece: P, inputs: WorkInputs, from?: unknown): WorkValues[P] {
  return workOutAny(piece, inputs, from) as WorkValues[P];
}

function workOutAny(piece: WorkPiece, inputs: WorkInputs, from: unknown): WorkValues[WorkPiece] {
  const {kind, settings: s, edge: e, selection, sampleBox: box} = inputs;
  switch (piece) {
    case 'area':
      if (!selection) {
        return {error: NOTHING_MESSAGE};
      }
      try {
        // The marks' area and the background's own area differ only at the ink, so they come from one search (TASK-0057).
        const areaAt = findInsideBoth(selection.strokes, selection.page, {closeGaps: s.closeGaps, inner: s.inner});
        const result = areaAt(underInkFor(s.shade));
        const own = backgroundUnderInk(s);
        return own === null ? {result} : {result, background: areaAt(own)};
      } catch (err) {
        return {error: 'Could not look for the area inside the outline. ' + errorText(err)};
      }
    case 'band':
      if (!selection) {
        return {error: NOTHING_MESSAGE};
      }
      try {
        const choices = {light: s.light, closeGaps: s.closeGaps, shade: s.shade, shadow: e.shadow, width: e.width};
        const ground = edgeGroundOf(selection.strokes, selection.page, choices);
        const own = backgroundUnderInk(edgeBackgroundSettings(s, e.strokes));
        // The background's band differs from the marks' only at the ink, so it comes from the same search (TASK-0057).
        return own === null ? {ground} : {ground, background: ground ? ground.forInk(own) : null};
      } catch (err) {
        return {error: 'Could not look for the lines. ' + errorText(err)};
      }
    case 'bandShare': {
      const ground = from as WorkValues['band'];
      if ('error' in ground) {
        return ground;
      }
      if (!ground.ground) {
        return {result: {ok: false, reason: 'nothing'}};
      }
      try {
        const profile = {boundary: s.boundary, core: s.core};
        const result: EdgeResult = {ok: true, band: edgeBandFrom(ground.ground, profile)};
        if (ground.background === undefined) {
          return {result};
        }
        return {result, background: ground.background ? {ok: true, band: edgeBandFrom(ground.background, profile)} : {ok: false, reason: 'nothing'}};
      } catch (err) {
        return {error: 'Could not look for the lines. ' + errorText(err)};
      }
    }
    case 'marks': {
      const found = from as InsideRead | EdgeRead;
      if ('error' in found || !found.result.ok) {
        return null;
      }
      try {
        if ('band' in found.result) {
          const marks = edgeToneLines(found.result.band, {...s, strokes: e.strokes});
          const own = 'background' in found ? found.background : undefined;
          const ground = own && !('region' in own) ? own : found.result;
          const background = ground.ok ? edgeBackgroundLines(ground.band, edgeBackgroundSettings(s, e.strokes)) : [];
          return background.length > 0 ? {marks, background} : {marks};
        }
        const own = 'background' in found ? found.background : undefined;
        const ground = own && !('band' in own) ? own : found.result;
        const background = ground.ok ? backgroundLines(ground.region, s) : [];
        return background.length > 0 ? {marks: toneFillLines(found.result.region, s), background} : {marks: toneFillLines(found.result.region, s)};
      } catch (err) {
        return {error: 'Could not work out the tone. ' + errorText(err)};
      }
    }
    case 'count': {
      const marks = from as WorkValues['marks'];
      return marks && 'marks' in marks ? drawnElements(marks.marks).length + drawnElements(marks.background ?? []).length : 0;
    }
    case 'sample': {
      let marks: ToneMark[] = [];
      let background: ToneMark[] = [];
      try {
        marks = straightPieces(toneFillLines(inputs.toneScene.region, s));
        background = straightPieces(backgroundLines(inputs.toneScene.region, s));
      } catch {
        marks = [];
        background = [];
      }
      return sampleDrawing(kind, s, e.strokes, box, {marks, background, outlines: inputs.toneScene.outlines});
    }
  }
}

/**
 * The pieces worked out so far, each with the key it was worked out for. This map holds the latest of each piece;
 * the answers kept for choices already tried are beside it (keptWork), so a plain `new Map()` is a store.
 */
export type WorkStore = Map<WorkPiece, {key: string; value: unknown}>;

/**
 * How many answers of each piece a store keeps for choices already tried in this opening, the latest included
 * (TASK-0058). The band's search is the large piece: about 16 MB for the page-long line (1594 points, 500,000 cells),
 * measured on the plugin's code. The plugin host is one process all plugins share on a 4 GB tablet, and the common case is
 * going back and forth between two choices, so the band keeps 2 (about 32 MB) and its share, about 4.5 MB (9 MB with a
 * background), keeps 2 too. The area is about 2.5 MB for both rules at the ink on the page-long closed loop, so four are
 * about 10 MB; the marks, the count and the samples are small.
 */
export const KEPT_WORK: Record<WorkPiece, number> = {
  area: 4,
  band: 2,
  bandShare: 2,
  marks: 4,
  count: 4,
  sample: 4,
};

type KeptEntry = {key: string; value: unknown};
/** The answers kept beside each store, oldest first. A WeakMap so a store made with `new Map()` needs nothing extra. */
const keptWork = new WeakMap<WorkStore, Map<WorkPiece, KeptEntry[]>>();

/** The part of a key that names the screen and the opening: what a new opening of the screen changes. */
const openingOfKey = (key: string): string => key.slice(0, key.indexOf(' > '));

/**
 * Makes this answer the latest of its piece, and keeps it with the others of the piece, dropping the oldest past KEPT_WORK.
 * `latest` false keeps it without making it the latest: an answer that arrives after a newer one was started (TASK-0054).
 */
function remember(store: WorkStore, piece: WorkPiece, entry: KeptEntry, latest: boolean = true): void {
  if (latest) {
    store.set(piece, entry);
  }
  let byPiece = keptWork.get(store);
  if (!byPiece) {
    byPiece = new Map();
    keptWork.set(store, byPiece);
  }
  const opening = openingOfKey(entry.key);
  // An answer of an earlier opening or another screen can never match again, so it is not kept.
  const list = (byPiece.get(piece) ?? []).filter(kept => kept.key !== entry.key && openingOfKey(kept.key) === opening);
  list.push(entry);
  byPiece.set(piece, list.slice(Math.max(0, list.length - KEPT_WORK[piece])));
}

/** Empties the store, and the answers kept beside it: a new opening of the screen starts with nothing. */
export function forgetWork(store: WorkStore): void {
  store.clear();
  keptWork.delete(store);
  flights.delete(store);
}

/**
 * The latest value of a piece worked out in this opening of this screen, whatever settings it was worked out for, or
 * undefined. The first line and the sample show it until the piece for the settings on the screen is ready.
 */
export function latestWork<P extends WorkPiece>(store: WorkStore, piece: P, kind: ScreenKind, opening: number): WorkValues[P] | undefined {
  const kept = store.get(piece);
  return kept && kept.key.startsWith(`${kind} ${opening} > `) ? (kept.value as WorkValues[P]) : undefined;
}

/** The keys of every piece of this screen for these settings. */
export function workKeys(kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, opening: number): Record<WorkPiece, string> {
  const keys = {} as Record<WorkPiece, string>;
  for (const piece of Object.keys(WORK_WORDS) as WorkPiece[]) {
    keys[piece] = workKey(piece, kind, settings, edge, opening);
  }
  return keys;
}

/**
 * Makes `piece` current in the store: nothing when it was already worked out for these keys; the answer kept for these
 * keys when the store has one ("screen: <words> kept"); else the piece it is made from first, then the piece itself.
 * Each piece worked out writes "screen: <words> <ms> ms" with `log`. Returns how many pieces were worked out or taken
 * from the kept answers, so the screen draws again after either.
 */
export function bringUpToDate(store: WorkStore, piece: WorkPiece, keys: Record<WorkPiece, string>, inputs: WorkInputs, log: (text: string) => void, clock: () => number): number {
  if (store.get(piece)?.key === keys[piece]) {
    return 0;
  }
  const kept = keptWork.get(store)?.get(piece)?.find(entry => entry.key === keys[piece]);
  if (kept) {
    // A kept answer was worked out from the answers of its own keys, so the piece it is made from is not needed here.
    remember(store, piece, kept);
    log(`screen: ${WORK_WORDS[piece]} kept`);
    return 1;
  }
  const from = WORK_MADE_FROM[inputs.kind][piece];
  const before = from ? bringUpToDate(store, from, keys, inputs, log, clock) : 0;
  const t = clock();
  const value = workOut(piece, inputs, from ? store.get(from)?.value : undefined);
  log(`screen: ${WORK_WORDS[piece]} ${Math.round(clock() - t)} ms`);
  remember(store, piece, {key: keys[piece], value});
  return before + 1;
}

// ---- The area and the band from the Kotlin module (TASK-0054) ----------------------------------------------------------

/**
 * When true, the first area and the first band's share worked out natively after the plugin starts are also worked out in
 * JavaScript, and the device log says how many cells differ ("screen: band compare cells native N, js N, differ D"). It
 * costs about 30 s on the page-long line, and the screen waits for it. It is true only in a build that compares both ways
 * on the tablet, after a change to the Kotlin, and false in every other (TASK-0055).
 */
export const COMPARE_NATIVE_WITH_JS = false;

/** Gives the module, or rejects with the reason it cannot be used (src/supernote.ts readNativeGrid). */
export type NativeSource = () => Promise<NativeGrid>;

/** The pieces of each screen that the module can work out. The others are always worked out in JavaScript. */
export const NATIVE_PIECES: Record<ScreenKind, WorkPiece[]> = {fill: ['area', 'marks'], edge: ['band', 'bandShare', 'marks']};

/** True when bringUpToDateLater, not bringUpToDate, works out this piece. */
export function isNativePiece(kind: ScreenKind, piece: WorkPiece): boolean {
  return NATIVE_PIECES[kind].includes(piece);
}

/** What the module holds for one area: its id, and what is needed to find it again. */
type AreaKeep = {id: number; strokes: OutlineStroke[]; page: Size; opts: {closeGaps: CloseGaps; inner: InnerShapes}};

/** The areas that came from the module, by region, with the rule at the ink each was found with. */
const areaKeeps = new WeakMap<Region, {area: AreaKeep; underInk: boolean}>();

/** The number the module holds the pictures' lines under, for marks it worked out itself. */
const pictureIds = new WeakMap<object, number>();

/** The number drawPart takes these marks by when the module worked them out, else undefined. */
export function keptPictureOf(marks: WorkValues['marks']): number | undefined {
  return marks ? pictureIds.get(marks) : undefined;
}

/** What the module holds for one band: its id, and what is needed to ask for it again or to work it out in JavaScript. */
type NativeKeep = {
  id: number;
  strokes: OutlineStroke[];
  page: Size;
  opts: Pick<EdgeOptions, 'light' | 'shadow' | 'width' | 'closeGaps'>;
  shape: GridShape;
  /** The bands asked for, while the band's share is built from them (a synchronous step). */
  lookup: Map<string, NativeEdgeBandAnswer> | null;
  /** The band worked out in JavaScript, when a fallback needed it. */
  plain: WorkValues['band'] | null;
};

/** The band's grounds that came from the module, by ground: the marks' and, when there is one, the background's. */
const nativeKeeps = new WeakMap<EdgeGround, NativeKeep>();

/** The bands the module's answers gave, with what edgeLines takes to draw their lines. */
const bandKeeps = new WeakMap<EdgeBand, {keep: NativeKeep; underInk: boolean; boundary: Boundary; core: boolean}>();

const sameShape = (a: GridShape, b: GridShape): boolean => a.cols === b.cols && a.rows === b.rows && a.originX === b.originX && a.originY === b.originY;
const shapeText = (g: GridShape): string => g.cols + ' x ' + g.rows + ' at ' + g.originX + ',' + g.originY;
const bandKey = (underInk: boolean, boundary: Boundary, core: boolean): string => underInk + ' ' + boundary + ' ' + core;

/** Writes the two lines of a piece the module worked out: the whole time and the module's own, then where the rest went. */
function logNative(log: (text: string) => void, piece: WorkPiece, wholeMs: number, kotlinMs: number, bridgeMs: number, unpackMs: number): void {
  const k = Math.round(kotlinMs);
  log('screen: ' + WORK_WORDS[piece] + ' native ' + Math.round(wholeMs) + ' ms (in Kotlin ' + k + ' ms)');
  log('screen: ' + WORK_WORDS[piece] + ' native split: Kotlin ' + k + ' ms, bridge ' + Math.round(Math.max(0, bridgeMs)) + ' ms, unpack ' + Math.round(unpackMs) + ' ms');
}

const kotlinMsOf = (answer: {ms?: unknown}): number => (typeof answer.ms === 'number' && Number.isFinite(answer.ms) ? answer.ms : 0);

/** Throws unless the module's answer for one value of underInk is one the JavaScript would give: the same kind, on the same grid. */
function checkSide(side: NativeInsideSide | undefined, expected: GridShape | null): void {
  if (!side || typeof side !== 'object') {
    throw new Error("the module's answer has no area");
  }
  if (expected === null) {
    if (side.status !== 'nothing') {
      throw new Error('the module found an area where the JavaScript finds no usable line');
    }
    return;
  }
  if (side.status === 'nothing') {
    throw new Error('the module found no usable line where the JavaScript finds some');
  }
  if (side.status === 'ok' && !sameShape(side, expected)) {
    throw new Error("the module's grid " + shapeText({cols: side.cols, rows: side.rows, originX: side.originX, originY: side.originY}) + " is not the JavaScript's " + shapeText(expected));
  }
}

async function nativeArea(grid: NativeGrid, inputs: WorkInputs, log: (text: string) => void, clock: () => number): Promise<WorkValues['area']> {
  const {settings: s, selection} = inputs;
  if (!selection) {
    throw new Error('no outline was read');
  }
  const t0 = clock();
  const answer = await grid.findInside(selection.strokes, selection.page, {closeGaps: s.closeGaps, inner: s.inner});
  const t1 = clock();
  if (!answer || typeof answer !== 'object') {
    throw new Error('the module gave no answer');
  }
  const expected = areaGridOf(usableStrokes(selection.strokes));
  const area: AreaKeep = {id: answer.id, strokes: selection.strokes, page: selection.page, opts: {closeGaps: s.closeGaps, inner: s.inner}};
  const sideFor = (underInk: boolean): InsideResult => {
    const side = underInk ? answer.under : answer.off;
    checkSide(side, expected);
    const inside = insideFromNative(side);
    if (inside.ok) {
      areaKeeps.set(inside.region, {area, underInk});
    }
    return inside;
  };
  // The marks' area and the background's own area come from the one search, as in the JavaScript (TASK-0057).
  const result = sideFor(underInkFor(s.shade));
  const own = backgroundUnderInk(s);
  const value: WorkValues['area'] = own === null ? {result} : {result, background: sideFor(own)};
  const t2 = clock();
  const kotlin = kotlinMsOf(answer);
  logNative(log, 'area', t2 - t0, kotlin, t1 - t0 - kotlin, t2 - t1);
  return value;
}

async function nativeBand(grid: NativeGrid, inputs: WorkInputs, log: (text: string) => void, clock: () => number): Promise<WorkValues['band']> {
  const {settings: s, edge: e, selection} = inputs;
  if (!selection) {
    throw new Error('no outline was read');
  }
  const opts = {light: s.light, shadow: e.shadow, width: e.width, closeGaps: s.closeGaps};
  const t0 = clock();
  const found = await grid.findEdge(selection.strokes, selection.page, opts);
  const t1 = clock();
  if (!found || (found.status !== 'ok' && found.status !== 'nothing')) {
    throw new Error('the module gave no answer');
  }
  const expected = edgeGridOf(usableStrokes(selection.strokes), opts);
  let ground: EdgeGround | null = null;
  if (found.status === 'nothing') {
    if (expected !== null) {
      throw new Error('the module found no usable line where the JavaScript finds some');
    }
  } else {
    if (expected === null || !sameShape(found, expected)) {
      throw new Error("the module's grid " + shapeText(found) + " is not the JavaScript's " + (expected ? shapeText(expected) : 'none'));
    }
    const keep: NativeKeep = {id: found.id, strokes: selection.strokes, page: selection.page, opts, shape: expected, lookup: null, plain: null};
    ground = edgeGroundFromNative(selection.strokes, selection.page, {...opts, underInk: underInkFor(s.shade)}, found, (underInk, boundary, core) => {
      const band = keep.lookup?.get(bandKey(underInk, boundary, core));
      if (!band) {
        throw new Error('a band was used before it was asked of the module');
      }
      return band;
    });
    if (ground) {
      nativeKeeps.set(ground, keep);
    }
  }
  const own = backgroundUnderInk(edgeBackgroundSettings(s, e.strokes));
  const background = own === null || !ground ? null : ground.forInk(own);
  if (ground && background) {
    nativeKeeps.set(background, nativeKeeps.get(ground)!);
  }
  const t2 = clock();
  const kotlin = kotlinMsOf(found);
  logNative(log, 'band', t2 - t0, kotlin, t1 - t0 - kotlin, t2 - t1);
  return own === null ? {ground} : {ground, background};
}

/** Finds the band again after the module dropped its grids: the answer is the same, so only the number changes. */
async function findBandAgain(grid: NativeGrid, keep: NativeKeep, log: (text: string) => void): Promise<void> {
  // The module keeps only the last few bands. The unpacked grids stay in use; only the id changes.
  log('screen: band native gone from the module, asked again');
  const again = await grid.findEdge(keep.strokes, keep.page, keep.opts);
  if (again.status !== 'ok' || !sameShape(again, keep.shape)) {
    throw new Error('the module could not find the band again');
  }
  keep.id = again.id;
}

/** The band for one rule at the ink, Boundary and Core, from the module; when it has dropped the grids, they are asked for again first. */
async function fetchBand(grid: NativeGrid, keep: NativeKeep, underInk: boolean, boundary: Boundary, core: boolean, log: (text: string) => void): Promise<NativeEdgeBandAnswer> {
  try {
    return await grid.bandCells(keep.id, underInk, boundary, core);
  } catch (err) {
    if (!isNativeBandGone(err)) {
      throw err;
    }
  }
  await findBandAgain(grid, keep, log);
  return grid.bandCells(keep.id, underInk, boundary, core);
}

async function nativeBandShare(grid: NativeGrid, inputs: WorkInputs, from: WorkValues['band'], log: (text: string) => void, clock: () => number): Promise<WorkValues['bandShare'] | undefined> {
  if ('error' in from || !from.ground) {
    return undefined;
  }
  const keep = nativeKeeps.get(from.ground);
  if (!keep) {
    // The band was worked out in JavaScript (and said why); so is its share.
    return undefined;
  }
  const {settings: s, edge: e} = inputs;
  const inks = [underInkFor(s.shade)];
  const own = backgroundUnderInk(edgeBackgroundSettings(s, e.strokes));
  if (own !== null && !inks.includes(own)) {
    inks.push(own);
  }
  const t0 = clock();
  const asked = new Map<string, NativeEdgeBandAnswer>();
  let kotlin = 0;
  for (const underInk of inks) {
    const answer = await fetchBand(grid, keep, underInk, s.boundary, s.core, log);
    asked.set(bandKey(underInk, s.boundary, s.core), answer);
    kotlin += kotlinMsOf(answer);
  }
  const t1 = clock();
  let value: WorkValues['bandShare'];
  keep.lookup = asked;
  try {
    value = workOut('bandShare', inputs, from);
  } finally {
    keep.lookup = null;
  }
  if ('error' in value) {
    throw new Error(value.error);
  }
  // Which band each result is, for the lines: the marks' band follows the shade's rule at the ink, the background's its own.
  const noteBand = (result: EdgeResult | undefined, underInk: boolean) => {
    if (result?.ok) {
      bandKeeps.set(result.band, {keep, underInk, boundary: s.boundary, core: s.core});
    }
  };
  noteBand(value.result, inks[0]);
  if (own !== null) {
    noteBand(value.background, own);
  }
  const t2 = clock();
  logNative(log, 'bandShare', t2 - t0, kotlin, t1 - t0 - kotlin, t2 - t1);
  return value;
}

/** The module's lines for the area, asked again once after finding the area again when it has dropped it. */
async function fetchLines(grid: NativeGrid, area: AreaKeep, request: NativeToneRequest, log: (text: string) => void): Promise<NativeToneAnswer> {
  try {
    return await grid.toneLines(area.id, request);
  } catch (err) {
    if (!isNativeAreaGone(err)) {
      throw err;
    }
  }
  log('screen: marks native area gone from the module, found again');
  // The same outline and settings give the same cells, so only the number changes.
  area.id = (await grid.findInside(area.strokes, area.page, area.opts)).id;
  return grid.toneLines(area.id, request);
}

/**
 * Shape tone's lines from the module (TASK-0079): the lines the JavaScript's `marks` step gives, the background's
 * included. Undefined when the step is to be done in JavaScript without a word: nothing was found to fill, or the area
 * was worked out in JavaScript (and said why).
 */
async function nativeMarks(grid: NativeGrid, inputs: WorkInputs, from: WorkValues['area'], log: (text: string) => void, clock: () => number): Promise<WorkValues['marks'] | undefined> {
  const {settings: s, selection} = inputs;
  if (!selection || 'error' in from || !from.result.ok) {
    return undefined;
  }
  const own = from.background;
  const ground = own ?? from.result;
  const tone = areaKeeps.get(from.result.region);
  const under = ground.ok ? areaKeeps.get(ground.region) : tone;
  if (!tone || !under) {
    return undefined;
  }
  const request: NativeToneRequest = {
    underInk: tone.underInk,
    options: toneOptionsOf(s),
    background: !ground.ok || backgroundOf(s) === null ? 'none' : shadeOnly(s) ? 'shade' : 'whole',
    backgroundUnderInk: under.underInk,
    penUnitsPerPx: PEN_UNITS_PER_PX,
    penMin: PEN_WIDTH_MIN,
    own: pictureMarks([], [], selection.strokes),
  };
  const t0 = clock();
  const answer = await fetchLines(grid, tone.area, request, log);
  return linesValue(answer, t0, log, clock);
}

/** The module's lines in the band, asked again once after finding the band again when it has dropped it. */
async function fetchEdgeLines(grid: NativeGrid, keep: NativeKeep, request: NativeEdgeLinesRequest, log: (text: string) => void): Promise<NativeToneAnswer> {
  try {
    return await grid.edgeLines(keep.id, request);
  } catch (err) {
    if (!isNativeBandGone(err)) {
      throw err;
    }
  }
  await findBandAgain(grid, keep, log);
  return grid.edgeLines(keep.id, request);
}

/**
 * Edge tone's lines from the module (TASK-0090): the lines the JavaScript's `marks` step gives, the background's
 * included. Undefined when the step is to be done in JavaScript without a word: nothing was found to fill, or the band
 * was worked out in JavaScript (and said why).
 */
async function nativeEdgeMarks(grid: NativeGrid, inputs: WorkInputs, from: WorkValues['bandShare'], log: (text: string) => void, clock: () => number): Promise<WorkValues['marks'] | undefined> {
  const {settings: s, edge: e, selection} = inputs;
  if (!selection || 'error' in from || !from.result.ok) {
    return undefined;
  }
  // As in the `marks` step of workOut: the background lies in its own band when it has one.
  const ground = from.background ?? from.result;
  const tone = bandKeeps.get(from.result.band);
  const under = ground.ok ? bandKeeps.get(ground.band) : tone;
  if (!tone || !under) {
    return undefined;
  }
  const {angle, density, size, hand, towardLight} = s;
  const request: NativeEdgeLinesRequest = {
    underInk: tone.underInk,
    boundary: tone.boundary,
    core: tone.core,
    options: edgeToneOptionsOf({pattern: edgePatternOf(s.pattern, e.strokes), angle, density, size, hand, towardLight}),
    background: ground.ok && backgroundOf(edgeBackgroundSettings(s, e.strokes)) !== null,
    backgroundUnderInk: under.underInk,
    penUnitsPerPx: PEN_UNITS_PER_PX,
    penMin: PEN_WIDTH_MIN,
    own: pictureMarks([], [], selection.strokes),
  };
  const t0 = clock();
  const answer = await fetchEdgeLines(grid, tone.keep, request, log);
  return linesValue(answer, t0, log, clock);
}

/** The `marks` value from the module's packed lines, with the number the module holds them under for the pictures. */
function linesValue(answer: NativeToneAnswer, t0: number, log: (text: string) => void, clock: () => number): WorkValues['marks'] {
  const t1 = clock();
  if (!answer || typeof answer !== 'object' || !answer.tone || !answer.background) {
    throw new Error('the module gave no answer');
  }
  const marks = linesFromNative(answer.tone);
  const background = linesFromNative(answer.background);
  const value: WorkValues['marks'] = background.length > 0 ? {marks, background} : {marks};
  pictureIds.set(value, answer.marksId);
  const t2 = clock();
  const kotlin = kotlinMsOf(answer);
  logNative(log, 'marks', t2 - t0, kotlin, t1 - t0 - kotlin, t2 - t1);
  return value;
}

/** The module's answer for a native piece, or undefined when the piece has to be worked out in JavaScript without a word (its band was). */
async function nativeWork(piece: WorkPiece, inputs: WorkInputs, from: unknown, source: NativeSource, log: (text: string) => void, clock: () => number): Promise<WorkValues[WorkPiece] | undefined> {
  if (piece === 'bandShare') {
    const band = from as WorkValues['band'];
    if ('error' in band || !band.ground || !nativeKeeps.has(band.ground)) {
      return undefined;
    }
  }
  if (piece === 'marks') {
    const found = from as InsideRead | EdgeRead;
    if ('error' in found || !found.result.ok || !('band' in found.result ? bandKeeps.has(found.result.band) : areaKeeps.has(found.result.region))) {
      return undefined;
    }
  }
  const grid = await source();
  switch (piece) {
    case 'marks':
      return inputs.kind === 'edge' ? nativeEdgeMarks(grid, inputs, from as WorkValues['bandShare'], log, clock) : nativeMarks(grid, inputs, from as WorkValues['area'], log, clock);
    case 'area':
      return nativeArea(grid, inputs, log, clock);
    case 'band':
      return nativeBand(grid, inputs, log, clock);
    case 'bandShare':
      return nativeBandShare(grid, inputs, from as WorkValues['band'], log, clock);
    default:
      return undefined;
  }
}

/** The band in JavaScript, for a fallback or the comparison: the band itself when it was found there, else worked out once and kept with the module's. */
function plainBand(from: WorkValues['band'], inputs: WorkInputs, log: (text: string) => void, clock: () => number): WorkValues['band'] {
  const keep = 'error' in from || !from.ground ? undefined : nativeKeeps.get(from.ground);
  if (!keep) {
    return from;
  }
  if (!keep.plain) {
    const t = clock();
    keep.plain = workOut('band', inputs);
    log('screen: band ' + Math.round(clock() - t) + ' ms');
  }
  return keep.plain;
}

type Flights = {started: number; newest: Map<WorkPiece, number>; pending: Map<string, Promise<number>>; wanted?: Record<WorkPiece, string>};
/** The pieces being worked out by bringUpToDateLater, per store. A store emptied by forgetWork gets a new one, and answers of the old one are dropped. */
const flights = new WeakMap<WorkStore, Flights>();

function flightsOf(store: WorkStore): Flights {
  let f = flights.get(store);
  if (!f) {
    f = {started: 0, newest: new Map(), pending: new Map()};
    flights.set(store, f);
  }
  return f;
}

/**
 * Notes the keys of the settings on the screen. An answer that arrives for other settings is then kept under its own key
 * but not made the latest of its piece, also when no newer search was started: the screen may have gone back to settings
 * whose answer it already had.
 */
export function noteWanted(store: WorkStore, keys: Record<WorkPiece, string>): void {
  flightsOf(store).wanted = keys;
}

/** The value of a piece worked out for these keys, whether it is still the latest or only kept. */
function workValueFor(store: WorkStore, piece: WorkPiece, key: string): {value: unknown} | undefined {
  const latest = store.get(piece);
  if (latest && latest.key === key) {
    return {value: latest.value};
  }
  const kept = keptWork.get(store)?.get(piece)?.find(entry => entry.key === key);
  return kept ? {value: kept.value} : undefined;
}

const comparedWithJs = {area: false, band: false, lines: false, edgeLines: false};

/** The comparison of the lines that waits for the pictures, with the key of the marks it compares and which tone's they are. */
let linesToCompare: {key: string; done: 'lines' | 'edgeLines'; run: () => void} | null = null;

/** Lets the comparison of COMPARE_NATIVE_WITH_JS run again (jest tests). */
export function resetNativeComparison(): void {
  comparedWithJs.area = false;
  comparedWithJs.band = false;
  comparedWithJs.lines = false;
  comparedWithJs.edgeLines = false;
  linesToCompare = null;
}

/** How far a point of the module's may lie from the JavaScript's before its line counts as different, in page pixels. */
const SAME_POINT_PX = 0.01;

const pointsOfLine = (line: ToneLine): Point[] => (isBentLine(line) ? line.points : [line.a, line.b]);

/** True when the two lines are of one kind and width and every point lies within SAME_POINT_PX. */
function sameLine(a: ToneLine, b: ToneLine): boolean {
  const p = pointsOfLine(a);
  const q = pointsOfLine(b);
  return (
    isBentLine(a) === isBentLine(b) &&
    (!isBentLine(a) || a.closed === (b as BentLine).closed) &&
    Math.abs(a.widthPx - b.widthPx) <= SAME_POINT_PX &&
    p.length === q.length &&
    p.every((point, k) => Math.abs(point.x - q[k].x) <= SAME_POINT_PX && Math.abs(point.y - q[k].y) <= SAME_POINT_PX)
  );
}

/** Writes how the module's lines and the JavaScript's compare: "screen: marks compare lines native N, js N, differ D". */
function compareLines(inputs: WorkInputs, native: WorkValues['marks'], from: unknown, log: (text: string) => void, clock: () => number): void {
  try {
    const t = clock();
    const js = workOut('marks', inputs, from);
    log('screen: marks compare js ' + Math.round(clock() - t) + ' ms');
    const all = (value: WorkValues['marks']): ToneLine[] => (value && 'marks' in value ? [...(value.background ?? []), ...value.marks] : []);
    const a = all(native);
    const b = all(js);
    let differ = Math.abs(a.length - b.length);
    let first = -1;
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (!sameLine(a[i], b[i])) {
        differ++;
        first = first < 0 ? i : first;
      }
    }
    log('screen: marks compare lines native ' + a.length + ', js ' + b.length + ', differ ' + differ);
    if (first >= 0) {
      log('screen: marks compare first differing line ' + first + ': native ' + JSON.stringify(a[first]).slice(0, 200) + ', js ' + JSON.stringify(b[first]).slice(0, 200));
    }
  } catch (err) {
    log('screen: marks compare failed: ' + errorText(err));
  }
}

/**
 * Compares the module's lines with the JavaScript's, once after the plugin starts. The screen calls it when both
 * pictures show the marks of `marksKey`, so the comparison does not delay the result. Nothing when no comparison waits
 * for those marks.
 */
export function compareLinesOnScreen(marksKey: string): void {
  if (linesToCompare?.key !== marksKey || comparedWithJs[linesToCompare.done]) {
    return;
  }
  const {run, done} = linesToCompare;
  linesToCompare = null;
  comparedWithJs[done] = true;
  run();
}

/** How many cells are set in each, and how many positions differ, with the first few as "col,row". */
function compareCells(a: Uint8Array, b: Uint8Array, cols: number): {native: number; js: number; differ: number; first: string[]} {
  let native = 0;
  let js = 0;
  let differ = 0;
  const first: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = i < a.length ? a[i] : 0;
    const y = i < b.length ? b[i] : 0;
    native += x;
    js += y;
    if (x !== y) {
      differ++;
      if (first.length < 10) {
        first.push((i % cols) + ',' + Math.floor(i / cols));
      }
    }
  }
  return {native, js, differ, first};
}

function regionsToCompare(native: Region, js: Region): [Uint8Array, Uint8Array, number][] {
  const pairs: [Uint8Array, Uint8Array, number][] = [[native.cells, js.cells, native.cols]];
  const parts = js.parts ?? [];
  (native.parts ?? []).forEach((part, k) => {
    if (parts[k]) {
      pairs.push([part.cells, parts[k].cells, part.cols]);
    }
  });
  return pairs;
}

/** Writes how the native answer and the JavaScript's compare, once: "screen: <piece> compare cells native N, js N, differ D". */
function compareWithJs(piece: WorkPiece, inputs: WorkInputs, native: WorkValues[WorkPiece], from: unknown, log: (text: string) => void, clock: () => number): void {
  const kind = piece === 'area' ? 'area' : piece === 'bandShare' ? 'band' : null;
  if (kind === null || comparedWithJs[kind]) {
    return;
  }
  comparedWithJs[kind] = true;
  try {
    const t = clock();
    const js = kind === 'area' ? workOut('area', inputs) : workOut('bandShare', inputs, plainBand(from as WorkValues['band'], inputs, log, clock));
    log('screen: ' + kind + ' compare js ' + Math.round(clock() - t) + ' ms');
    const pairs: [Uint8Array, Uint8Array, number][] = [];
    const bands: [EdgeBand, EdgeBand][] = [];
    const take = (n: InsideResult | EdgeResult | undefined, j: InsideResult | EdgeResult | undefined) => {
      if (n && j && n.ok && j.ok) {
        if ('region' in n && 'region' in j) {
          pairs.push(...regionsToCompare(n.region, j.region));
        } else if ('band' in n && 'band' in j) {
          pairs.push([n.band.cells, j.band.cells, n.band.cols]);
          bands.push([n.band, j.band]);
        }
      } else if (n && j && n.ok !== j.ok) {
        pairs.push([new Uint8Array(1), new Uint8Array(0), 1]);
        log('screen: ' + kind + ' compare: one found nothing and the other did');
      }
    };
    const n = native as {result?: InsideResult | EdgeResult; background?: InsideResult | EdgeResult};
    const j = js as {result?: InsideResult | EdgeResult; background?: InsideResult | EdgeResult};
    take(n.result, j.result);
    take(n.background, j.background);
    let nativeCount = 0;
    let jsCount = 0;
    let differ = 0;
    const first: string[] = [];
    for (const [a, b, cols] of pairs) {
      const c = compareCells(a, b, cols);
      nativeCount += c.native;
      jsCount += c.js;
      differ += c.differ;
      first.push(...c.first.slice(0, Math.max(0, 10 - first.length)));
    }
    log('screen: ' + kind + ' compare cells native ' + nativeCount + ', js ' + jsCount + ', differ ' + differ);
    if (differ > 0) {
      log('screen: ' + kind + ' compare first differing cells (col,row): ' + first.join(' '));
    }
    for (const [a, b] of bands) {
      // The share at the centre of up to 2000 cells of the band, one in every few: the largest difference.
      const every = Math.max(1, Math.floor(a.cells.length / 2000));
      let worst = 0;
      for (let i = 0; i < a.cells.length; i += every) {
        if (a.cells[i] === 1) {
          const x = a.origin.x + ((i % a.cols) + 0.5) * a.cell;
          const y = a.origin.y + (Math.floor(i / a.cols) + 0.5) * a.cell;
          worst = Math.max(worst, Math.abs(a.share(x, y) - b.share(x, y)));
        }
      }
      log('screen: band compare largest difference in the share ' + worst);
    }
  } catch (err) {
    log('screen: ' + kind + ' compare failed: ' + errorText(err));
  }
}

/**
 * bringUpToDate for the pieces the module can work out (NATIVE_PIECES): the same keys, kept answers and log lines, but the
 * piece may finish later, so this returns a promise of the same count. The screen answers taps meanwhile. A missing,
 * old, failing or disagreeing module writes "screen: native unavailable: <reason>" and the piece is worked out in
 * JavaScript, as bringUpToDate does. Asked again for a piece already being worked out for the same keys, it waits for that
 * one. An answer for the settings on the screen (noteWanted) is made the latest of its piece. One that arrives after the
 * settings changed is only kept under its own key; it is dropped when the screen was opened again meanwhile.
 */
export async function bringUpToDateLater(
  store: WorkStore,
  piece: WorkPiece,
  keys: Record<WorkPiece, string>,
  inputs: WorkInputs,
  log: (text: string) => void,
  clock: () => number,
  source: NativeSource,
  compare: boolean = COMPARE_NATIVE_WITH_JS,
): Promise<number> {
  if (store.get(piece)?.key === keys[piece]) {
    return 0;
  }
  const keptEntry = keptWork.get(store)?.get(piece)?.find(entry => entry.key === keys[piece]);
  if (keptEntry) {
    remember(store, piece, keptEntry);
    log('screen: ' + WORK_WORDS[piece] + ' kept');
    return 1;
  }
  const mine = flightsOf(store);
  const waiting = mine.pending.get(keys[piece]);
  if (waiting) {
    return waiting;
  }
  const run = (async (): Promise<number> => {
    const number = ++mine.started;
    mine.newest.set(piece, number);
    const from = WORK_MADE_FROM[inputs.kind][piece];
    const before = from ? await bringUpToDateLater(store, from, keys, inputs, log, clock, source, compare) : 0;
    const fromValue = from ? workValueFor(store, from, keys[from]) : undefined;
    if (from && !fromValue) {
      return before;
    }
    let value: WorkValues[WorkPiece] | undefined;
    if (isNativePiece(inputs.kind, piece) && inputs.selection) {
      try {
        value = await nativeWork(piece, inputs, fromValue?.value, source, log, clock);
      } catch (err) {
        value = undefined;
        log('screen: native unavailable: ' + errorText(err));
      }
    }
    const nativeUsed = value !== undefined;
    if (value === undefined) {
      const jsFrom = piece === 'bandShare' ? plainBand(fromValue?.value as WorkValues['band'], inputs, log, clock) : fromValue?.value;
      const t1 = clock();
      value = workOut(piece, inputs, jsFrom);
      log('screen: ' + WORK_WORDS[piece] + ' ' + Math.round(clock() - t1) + ' ms');
    }
    if (flights.get(store) !== mine) {
      // The screen was opened again while this was worked out: nothing of it can be used.
      return before;
    }
    // The answer for the settings on the screen is the latest, also when another was started in between (TASK-0106).
    const latest = mine.wanted ? mine.wanted[piece] === keys[piece] : mine.newest.get(piece) === number;
    remember(store, piece, {key: keys[piece], value}, latest);
    if (nativeUsed && compare) {
      if (piece !== 'marks') {
        compareWithJs(piece, inputs, value, fromValue?.value, log, clock);
      } else {
        // Shape tone's lines and Edge tone's are each compared once.
        const done = inputs.kind === 'edge' ? 'edgeLines' : 'lines';
        if (!comparedWithJs[done]) {
          linesToCompare = {key: keys.marks, done, run: () => compareLines(inputs, value as WorkValues['marks'], fromValue?.value, log, clock)};
        }
      }
    }
    return before + 1;
  })();
  mine.pending.set(keys[piece], run);
  try {
    return await run;
  } finally {
    if (mine.pending.get(keys[piece]) === run) {
      mine.pending.delete(keys[piece]);
    }
  }
}

/** The pieces of `pieces` that are worked out for these keys, by piece. A piece worked out for older settings is left out. */
export function currentWork(store: WorkStore, keys: Record<WorkPiece, string>, pieces: WorkPiece[] = Object.keys(WORK_WORDS) as WorkPiece[]): Partial<WorkValues> {
  const current: Partial<Record<WorkPiece, unknown>> = {};
  for (const piece of pieces) {
    const kept = store.get(piece);
    if (kept && kept.key === keys[piece]) {
      current[piece] = kept.value;
    }
  }
  return current as Partial<WorkValues>;
}

/**
 * Runs the steps one at a time, each in its own turn of `later` (a timer on the screen), and then `done`. Taps made
 * while a step runs are handled between the steps. A step may return a promise: the next step then starts when it has
 * settled, and the screen answers taps meanwhile (TASK-0054). The function returned stops the steps not yet run, and `done`
 * is then not called. With no steps, `done` is called at once.
 * `later(run, k)` runs `run` later, before step k, and returns a function that cancels it.
 */
export function runInTurns(steps: (() => unknown)[], later: (run: () => void, k: number) => () => void, done: () => void): () => void {
  let stopped = false;
  let cancel: (() => void) | null = null;
  const turn = (k: number) => {
    cancel = later(() => {
      cancel = null;
      if (stopped) {
        return;
      }
      const result = steps[k]();
      const next = () => {
        if (stopped) {
          return;
        }
        if (k + 1 < steps.length) {
          turn(k + 1);
        } else {
          done();
        }
      };
      // A step that finishes later (the module's answer) is waited for; taps are handled meanwhile, as they are between steps.
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        (result as PromiseLike<unknown>).then(next, next);
      } else {
        next();
      }
    }, k);
  };
  if (steps.length === 0) {
    done();
  } else {
    turn(0);
  }
  return () => {
    stopped = true;
    if (cancel) {
      cancel();
      cancel = null;
    }
  };
}

/** How long after a tap's render the first step starts, in ms, so the screen can show the tap before the maths runs. */
export const WORK_DELAY_MS = 50;

/** The cost line of the band while the marks are being worked out. */
export const WORKING_OUT_TEXT = 'Working out the tone…';

/**
 * Where the marks Fill draws stand: being worked out (or changed since, on a sub-page); nothing found to fill; an error;
 * or ready, with the cost line, the pattern's marks, the groups Fill sends (fillGroups: the background's marks first, when
 * one is drawn), the area or band they fill and the element count of all groups. Ready only when every piece is current,
 * so the marks always belong to the settings on the screen.
 */
export type FillState =
  | {state: 'working'}
  | {state: 'none'}
  | {state: 'error'; error: string}
  | {state: 'ready'; cost: {text: string; canFill: boolean}; marks: ToneLine[]; groups: FillGroup[]; region: Region; count: number};

/** Where the marks stand, from the current pieces (currentWork). `replacing`: the fill looks for old tone (looksForOldTone). */
export function fillStateOf(kind: ScreenKind, current: Partial<WorkValues>, settings: ToneSettings, edge: EdgeSettings, replacing: boolean = false): FillState {
  const found = kind === 'edge' ? current.bandShare : current.area;
  if (!found) {
    return {state: 'working'};
  }
  if ('error' in found || !found.result.ok) {
    return {state: 'none'};
  }
  const marks = current.marks;
  if (marks === undefined || current.count === undefined) {
    return {state: 'working'};
  }
  if (marks === null) {
    return {state: 'none'};
  }
  if ('error' in marks) {
    return {state: 'error', error: marks.error};
  }
  const count = current.count;
  if ('band' in found.result) {
    const band = found.result.band;
    const judged = edgeBackgroundSettings(settings, edge.strokes);
    const background = marks.background ?? [];
    const groups = fillGroups(marks.marks, background, judged, 'edge');
    const cost = edgeCostLine(band, count, judged.pattern, {shadow: edge.shadow, light: settings.light}, groups.length > 1 ? drawnElements(background).length : 0, replacing);
    // Replace looks for old tone in the wider of the two bands: the one that reaches under the ink.
    const own = 'background' in found ? found.background : undefined;
    const region = own && own.ok && 'band' in own && backgroundUnderInk(judged) === true ? own.band : band;
    return {state: 'ready', cost, marks: marks.marks, groups, region, count};
  }
  const background = marks.background ?? [];
  const groups = fillGroups(marks.marks, background, settings);
  const cost = costLine(count, settings.pattern, groups.length > 1 ? drawnElements(background).length : 0, replacing);
  // Replace looks for old tone in the wider of the two areas: the one that reaches under the ink.
  const own = 'background' in found ? found.background : undefined;
  const region = own && own.ok && 'region' in own && backgroundUnderInk(settings) === true ? own.region : found.result.region;
  return {state: 'ready', cost, marks: marks.marks, groups, region, count};
}

/**
 * The cost line of the band, on the main screen or on a page behind a row, and whether "Fill" is on. Main screen: "Working
 * out the tone…" while the marks are being worked out, then the cost line. Sub-page: the cost line, as "This fill: …",
 * when the marks were worked out for the settings on the screen; while they are worked out again, as on the main screen. Fill is
 * on only when the marks are ready and the cost line allows it. Null text: no line.
 */
export function fillLine(where: 'main' | 'sub', fill: FillState): {text: string | null; canFill: boolean} {
  switch (fill.state) {
    case 'working':
      return {text: WORKING_OUT_TEXT, canFill: false};
    case 'none':
      return {text: null, canFill: false};
    case 'error':
      return {text: fill.error, canFill: false};
    case 'ready':
      return {text: where === 'main' ? fill.cost.text : subPageCost(fill.cost), canFill: fill.cost.canFill};
  }
}

// ---- The message band under the title bar (TASK-0092) ----------------------------------------------------------------

/** What the main screen's band can have to say. */
export type BandState = {
  /** The running fill: the step in words (null before the first), the share done, and whether the tablet may sleep. */
  running: {label: string | null; share: number; mayFallAsleep: boolean} | null;
  /** What went wrong in the last fill or in reading; '' when nothing did. A change of a setting empties it. */
  message: string;
  /** What was found; null while the lasso or the layers are still being read. */
  found: InsideRead | EdgeRead | null;
  /** Why the note has no layer to fill on, or null. */
  noLayers: string | null;
  fill: FillState;
  /** What else there is to say: lines and handwriting that could not be read. */
  notices: (string | null)[];
  /** What the next fill does that the user can't take back (undoNotice), or null. */
  warning: string | null;
  /** What went wrong in the last fill, when the dialog could not be shown: a warning at the next opening (TASK-0120). */
  unfinished?: string | null;
};

/** The band: its text, with the progress squares while a fill runs, the warning above it, and the text of a second band under it. */
export type Band = {text: string; warning?: string; squares?: string; second?: string};

/**
 * The one thing the band under the title bar of the main screen says, the first of these that applies: the running fill;
 * what went wrong; that the selection is being read; why nothing can be filled; what was found and what the fill costs.
 * The last two have each notice on a line of its own under them, and the warning, if any, above them (TASK-0110).
 */
export function mainBand({unfinished = null, ...state}: BandState): Band {
  const band = bandOfTheScreen(state);
  if (unfinished === null || state.running) {
    return band;
  }
  return {...band, warning: [unfinished, band.warning].filter(Boolean).join('\n')};
}

/** The band without what was kept of the last fill. */
function bandOfTheScreen({running, message, found, noLayers, fill, notices, warning}: Omit<BandState, 'unfinished'>): Band {
  if (running) {
    const band: Band = {text: running.label ?? FILLING_TITLE, squares: progressBar(running.share)};
    return running.mayFallAsleep ? {...band, second: SLEEP_NOTICE} : band;
  }
  if (message !== '') {
    return {text: message};
  }
  if (noLayers === null && found === null) {
    return {text: READING_TEXT};
  }
  let text = noLayers;
  if (text === null) {
    const read = found as InsideRead | EdgeRead;
    const nothing = 'error' in read || !read.result.ok;
    text = nothing ? foundLine(read) : [foundLine(read), costSentence(fill)].filter(s => s !== '').join(' ');
  }
  const band: Band = {text: [text, ...notices.filter(n => n !== null)].join('\n')};
  return warning === null ? band : {...band, warning};
}

/** The second half of the band's line after what was found: what the fill costs, or why there is no cost. */
function costSentence(fill: FillState): string {
  switch (fill.state) {
    case 'working':
      return WORKING_OUT_TEXT;
    case 'none':
      return '';
    case 'error':
      return fill.error;
    case 'ready':
      // A refusal is a sentence already; the cost is not.
      return fill.cost.canFill ? fill.cost.text + '.' : fill.cost.text;
  }
}

/** The band of the Tone, Shading and Shadow pages: what the fill costs, or why there is none. */
export function subBand(fill: FillState, found: InsideRead | EdgeRead | null): string {
  return fillLine('sub', fill).text ?? (found ? foundLine(found) : READING_TEXT);
}

// ---- Timing lines for the device log (TASK-0028) ----------------------------------------------------------------------

/** When the plugin's code was loaded, in ms since 1970. It is the code's id in the log: two loads have two ids. */
export const CODE_LOADED_AT = Date.now();

/** The load line: "load: plugin code loaded, id <id>". */
export function loadLine(id: number): string {
  return `load: plugin code loaded, id ${id}`;
}

/** Every setting of both screens, short: "pattern=lines angle=45 … shadow=form width=medium strokes=false". */
export function settingsInShort(settings: ToneSettings, edge: EdgeSettings): string {
  return Object.entries({...settings, ...edge})
    .map(([name, value]) => name + '=' + (typeof value === 'string' && /[\s=]/.test(value) ? JSON.stringify(value) : String(value)))
    .join(' ');
}

/**
 * The open line, at each opening: "open: Edge tone, code id <id>, loaded <n> s ago, settings <…>". If the id differs
 * between two openings, the Supernote loaded the plugin's code again in between.
 */
export function openLine(kind: ScreenKind, id: number, nowMs: number, settings: ToneSettings, edge: EdgeSettings): string {
  return `open: ${LASSO_NAMES[kind]}, code id ${id}, loaded ${Math.round((nowMs - id) / 1000)} s ago, settings ${settingsInShort(settings, edge)}`;
}

/**
 * Notes one tap's time in the list of taps waiting for their result. Inside `oneTap` every note carries the tap's own
 * time, so a tap that changes two groups of settings is counted once: the list is counted by distinct times.
 */
export function noteTap(waiting: number[], scope: {at: number | null}, nowMs: number): void {
  waiting.push(scope.at ?? nowMs);
}

/** Runs the changes one tap makes; each `noteTap` inside it carries the tap's time, whatever the clock says in between. */
export function oneTap(scope: {at: number | null}, nowMs: number, change: () => void): void {
  const outer = scope.at;
  scope.at = outer ?? nowMs;
  try {
    change();
  } finally {
    scope.at = outer;
  }
}

/** The taps in a waiting list: the earliest time and how many distinct taps (one tap may be noted more than once). */
export function tapsWaitingCount(waiting: number[]): {first: number; taps: number} | null {
  const distinct = new Set(waiting);
  return distinct.size > 0 ? {first: Math.min(...distinct), taps: distinct.size} : null;
}

/** The line from the first of some taps to their worked-out result being shown: "screen: tap to result 840 ms, 2 taps". */
export function tapLine(firstTapMs: number, shownMs: number, taps: number, settings?: Pick<ToneSettings, 'pattern' | 'size' | 'hand' | 'shading' | 'density'>): string {
  const line = `screen: tap to result ${Math.round(shownMs - firstTapMs)} ms, ${plural(taps, 'tap', 'taps')}`;
  if (!settings) {
    return line;
  }
  const {pattern, size, hand, shading, density} = settings;
  return `${line}, pattern=${pattern} size=${size} hand=${hand} shading=${shading} density=${density}`;
}
