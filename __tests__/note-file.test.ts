/**
 * The note file reader, on a small note built in code with every feature of the layout.
 * @format
 */
import {decodeBase64, NOTE_LAYOUT, parseStroke, parseStrokes, pixelPoint, readNote, readNotePage, readNoteVersion, type ByteReader} from '../src/note-file';
import {base64, noteBytes, PAGE, strokeBytes, type StrokeSpec} from '../testing/noteBytes';

const reader = (bytes: Uint8Array, reads: number[] = []): ByteReader => ({
  size: bytes.length,
  read: async (start, end) => {
    reads.push(end - start);
    return decodeBase64(base64(bytes.slice(start, end)));
  },
});

const square = (x: number, y: number) => [
  {x, y},
  {x: x + 10.5, y},
  {x: x + 10.5, y: y + 8.25},
  {x, y: y + 8.25},
];

const original: StrokeSpec = {num: 4, points: [{x: 100, y: 200}, {x: 110, y: 210}], pressures: [393, 479], angles: [{x: 2909, y: -3}, {x: 3700, y: 1800}], flags: [true, false], extra: 3, hidden: true};
const eraser: StrokeSpec = {num: 5, penType: 16, color: 255, width: 1900, points: [{x: 105, y: 180}], code: 602, eraserDid: [-4, 6], rest: 92};
const piece: StrokeSpec = {num: 6, penType: 10, contours: [square(100, 200), square(102, 202)], original: 4, cutBy: [5]};

describe('readNotePage', () => {
  it('reads every field of a page\'s strokes, with extra blocks, two outlines and empty number lists', async () => {
    const page = await readNotePage(reader(noteBytes([null, [original, eraser, piece]])), 1);
    expect(page.bad).toEqual([]);
    const [o, e, p] = page.strokes;
    expect(o).toMatchObject({num: 4, penType: 10, color: 0, width: 400, hidden: true, code: 0, original: -1, scale: 1, cutBy: [], eraserDid: [], contours: [], hierarchy: [], rest: 62});
    expect(o.points.map(q => pixelPoint(q, o, PAGE))).toEqual(original.points);
    expect([o.pressures, o.angles, o.flags]).toEqual([original.pressures, original.angles, original.flags]);
    expect(e).toMatchObject({num: 5, penType: 16, color: 255, width: 1900, hidden: false, code: 602, eraserDid: [-4, 6], rest: 92});
    expect(p).toMatchObject({num: 6, points: [], pressures: [], original: 4, cutBy: [5], changed: 0});
    expect(p.contours).toEqual(piece.contours);
    expect(p.hierarchy).toEqual([
      [-1, -1, -1, -1],
      [-1, -1, -1, -1],
    ]);
  });

  it('gives no strokes for a page without them, and reads only the blocks it needs', async () => {
    const big = noteBytes([null, [{num: 1, points: new Array(500).fill({x: 1, y: 1})}]]);
    const reads: number[] = [];
    expect(await readNotePage(reader(big, reads), 0)).toEqual({strokes: [], bad: []});
    expect(Math.max(...reads)).toBeLessThan(200);
  });

  it('says so for a page the file does not name, and for a file that is not a note', async () => {
    await expect(readNotePage(reader(noteBytes([null])), 3)).rejects.toThrow('no page 4');
    await expect(readNotePage(reader(Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8])), 0)).rejects.toThrow('are not in a file');
  });

  it('counts a damaged record as not understood and reads the others', async () => {
    const damaged = strokeBytes(original);
    damaged[212 + 72] = 200;
    const page = await readNotePage(reader(noteBytes([[eraser, damaged, piece]])), 0);
    expect(page.strokes.map(s => s.num)).toEqual([5, 6]);
    expect(page.bad).toMatchObject([{index: 1, length: damaged.length}]);
    expect(page.bad[0].head).toHaveLength(520);
  });

  it('reads a stroke drawn while the page was shown larger, and one the user resized, as they are on the page', async () => {
    for (const scale of [0.75, 1.000299043062201, 1.6333333333333333]) {
      const page = await readNotePage(reader(noteBytes([[{...original, scale}, {...piece, scale}]])), 0);
      expect(page.bad).toEqual([]);
      expect(page.strokes.map(s => s.scale)).toEqual([scale, scale]);
      expect(page.strokes[0]).toMatchObject({num: 4, width: 400, original: -1, cutBy: [], rest: 62});
      expect(page.strokes[0].points.map(q => pixelPoint(q, page.strokes[0], PAGE))).toEqual(original.points);
      expect(page.strokes[1]).toMatchObject({num: 6, original: 4, cutBy: [5], contours: piece.contours});
    }
  });

  it('refuses a record with a number that cannot be a size where the size stands', () => {
    // 5e-324 is what the bytes of a small whole number give when the reading is out of step.
    for (const scale of [0, -1, 5e-324, 1e9, NaN, Infinity]) {
      expect(() => parseStroke(Uint8Array.from(strokeBytes({num: 1, scale})))).toThrow('no size against what was first drawn');
    }
  });
});

describe('decodeBase64', () => {
  it.each([0, 1, 2, 3, 4, 100])('gives back %i bytes', n => {
    const bytes = Uint8Array.from({length: n}, (_v, i) => (i * 97 + 250) % 256);
    expect(Array.from(decodeBase64(base64(bytes)))).toEqual(Array.from(bytes));
  });
});

describe('readNote, the version check', () => {
  it('gives the strokes of a note of the layout it knows', async () => {
    const answer = await readNote(reader(noteBytes([[original, eraser, piece]])), 0);
    expect(answer.kind).toBe('strokes');
    expect(answer.kind === 'strokes' && answer.page.strokes.map(s => s.num)).toEqual([4, 5, 6]);
    expect(await readNoteVersion(reader(noteBytes([null])))).toBe(NOTE_LAYOUT);
  });

  it('says unknown layout for a note of another version, and reads nothing but the version', async () => {
    const reads: number[] = [];
    const other = noteBytes([[original, eraser, piece]], 'noteSN_FILE_VER_20270001');
    expect(await readNote(reader(other, reads), 0)).toEqual({kind: 'unknown-layout', version: 'noteSN_FILE_VER_20270001'});
    expect(reads).toEqual([NOTE_LAYOUT.length]);
  });

  it('says unknown layout, without throwing, for a file that states no version', async () => {
    expect(await readNote(reader(Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8])), 0)).toEqual({kind: 'unknown-layout', version: null});
    expect(await readNote(reader(new Uint8Array(0)), 0)).toEqual({kind: 'unknown-layout', version: null});
    const noDigits = Uint8Array.from(Array.from('noteSN_FILE_VER_', c => c.charCodeAt(0)).concat(new Array(40).fill(0)));
    expect(await readNote(reader(noDigits), 0)).toEqual({kind: 'unknown-layout', version: null});
  });

  it('gives no strokes for a page without them', async () => {
    expect(await readNote(reader(noteBytes([null, [original]])), 0)).toEqual({kind: 'strokes', page: {strokes: [], bad: []}});
  });
});

describe('a block of strokes that does not fit', () => {
  it('counts the strokes that are missing when the block ends early', () => {
    const record = strokeBytes(original);
    const body = new Uint8Array(4 + 4 + record.length);
    const view = new DataView(body.buffer);
    view.setInt32(0, 3, true);
    view.setInt32(4, record.length, true);
    body.set(record, 8);
    const page = parseStrokes(body);
    expect(page.strokes.map(s => s.num)).toEqual([4]);
    expect(page.bad).toMatchObject([{index: 1, error: 'the block ends early; 2 strokes are missing'}]);
  });

  it('counts a record with a count that does not fit as not understood', () => {
    const bytes = strokeBytes(original);
    bytes[208] = 0xff;
    bytes[209] = 0xff;
    bytes[210] = 0xff;
    bytes[211] = 0x7f;
    expect(() => parseStroke(Uint8Array.from(bytes))).toThrow('does not fit');
  });
});
