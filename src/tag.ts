/**
 * The text written into the `userData` field of every mark a fill draws, so a later Replace or undo can tell one fill
 * from another: `tf1|<fill id>|<part>`. Example: `tf1|k3x9a2|edge`. A fill is everything drawn by one tap on Fill.
 * Marks drawn by 1.0.0 and earlier carry the plain text `tone-fill`; that stays readable for good (OLD_TONE_TAG).
 * The same form is written by other plugins with their own mark (`fg1|...`), which is how this file tells them apart.
 * Pure text work, unit-tested with `npm test`.
 */

export const TAG_MARK = 'tf'; // Tone Fill
export const TAG_VERSION = 1; // the format below
export const TAG_SEPARATOR = '|';
export const FILL_ID_LENGTH = 6;
/** What 1.0.0 and earlier wrote into every mark. Never written now, always read. */
export const OLD_TONE_TAG = 'tone-fill';

/** What a mark is: the pattern of Shape tone, the pattern of Edge tone, or the background under either of them. */
export type TonePart = 'shape' | 'edge' | 'background';
/** A tag read back: the fill a mark belongs to and its part. */
export type Tag = {fillId: string; part: string};

const ID_BASE = 36;
/** How many characters of the id come from the time; the rest come from the random number. */
const ID_TIME_CHARS = 4;
const ID_PATTERN = new RegExp('^[0-9a-z]{' + FILL_ID_LENGTH + '}$');
/** What every tag of this plugin starts with: "tf1|". */
const TAG_START = TAG_MARK + TAG_VERSION + TAG_SEPARATOR;
/** The shared form of any plugin's tag: a mark and a version, an id of six characters, and a part. */
const SHARED_FORM = new RegExp('^[a-z]+[0-9]+\\|[0-9a-z]{' + FILL_ID_LENGTH + '}\\|[^|]+');

/** `value` modulo base^chars, in base 36, padded with zeros to `chars` characters. */
function base36(value: number, chars: number): string {
  const range = ID_BASE ** chars;
  const whole = Number.isFinite(value) ? Math.floor(value) : 0;
  return (((whole % range) + range) % range).toString(ID_BASE).padStart(chars, '0');
}

/**
 * A new fill id: six characters of 0-9a-z. The first four are `now` (milliseconds) modulo 36^4 in base 36; the last two
 * are floor(random x 36^2) in base 36. Both are padded with zeros.
 */
export function newFillId(now: number, random: number): string {
  const randomChars = FILL_ID_LENGTH - ID_TIME_CHARS;
  const range = ID_BASE ** randomChars;
  const r = Math.min(range - 1, Math.max(0, Math.floor((Number.isFinite(random) ? random : 0) * range)));
  return base36(now, ID_TIME_CHARS) + base36(r, randomChars);
}

/** The text for a mark's userData. Throws when the fill id is not six characters of 0-9a-z, or the part is empty or holds "|". */
export function writeTag(tag: Tag): string {
  if (!ID_PATTERN.test(tag.fillId)) {
    throw new Error('A fill id is six characters of 0-9a-z, not "' + tag.fillId + '".');
  }
  if (tag.part === '' || tag.part.includes(TAG_SEPARATOR)) {
    throw new Error('A part is not empty and holds no "' + TAG_SEPARATOR + '", not "' + tag.part + '".');
  }
  return TAG_START + tag.fillId + TAG_SEPARATOR + tag.part;
}

/**
 * The tag in an element's userData, or null when it holds none of this plugin's: anything but a string that starts with
 * "tf1|" and has a fill id of six 0-9a-z characters and a non-empty part. The old text `tone-fill` is not a tag here;
 * see `isOldToneTag`.
 */
export function readTag(userData: unknown): Tag | null {
  if (typeof userData !== 'string' || !userData.startsWith(TAG_START)) {
    return null;
  }
  const [fillId, part] = userData.slice(TAG_START.length).split(TAG_SEPARATOR);
  if (!ID_PATTERN.test(fillId ?? '') || !part) {
    return null;
  }
  return {fillId, part};
}

/** True when the userData is exactly the text 1.0.0 and earlier wrote. */
export function isOldToneTag(userData: unknown): boolean {
  return userData === OLD_TONE_TAG;
}

/** True when the userData has the shared form with a mark that is not this plugin's, such as `fg1|k3x9a2|ball`. */
export function isOtherPluginTag(userData: unknown): boolean {
  return typeof userData === 'string' && !userData.startsWith(TAG_START) && SHARED_FORM.test(userData);
}
