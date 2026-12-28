/**
 * The pictures of the two boxes of the Sample row, which the Kotlin module draws (TASK-0078). The module here is a fake,
 * so the test shows what the screen asks for and what it does with the answers; the drawing itself is Android's.
 */
import {NativeModules} from 'react-native';

jest.mock('sn-plugin-lib', () => ({PluginCommAPI: {}, PluginFileAPI: {}, PluginManager: {}, PluginNoteAPI: {}}));

import {
  DEFAULT_SETTINGS,
  PICTURE_MARKS_GONE,
  SHADE_CHOICES,
  WHITE_SHADE,
  createPictureMaker,
  penWidthFor,
  pictureKey,
  pictureMarks,
  pictureParts,
  sampleBox,
  type NativePictures,
  type PictureAnswer,
  type PicturePart,
  type WantedPicture,
} from '../src/plan';
import {PEN_UNITS_PER_PX} from '../src/outline';
import {NATIVE_VERSION, readNativePictures} from '../src/supernote';

const pen = (widthPx: number) => penWidthFor(widthPx) / PEN_UNITS_PER_PX;
const BOX = sampleBox(600);
const VIEW = {scale: 0.5, x: 20, y: -10};
const parts = (at = {x: 100, y: 200}, settings = DEFAULT_SETTINGS) => pictureParts('fill', settings, false, at, BOX, VIEW, 600);

describe('what the module is given (TASK-0078)', () => {
  it('gives each mark as a line with the width the pen draws and its layer, background first', () => {
    const sent = pictureMarks(
      [{a: {x: 1, y: 2}, b: {x: 3, y: 4}, widthPx: 2}],
      [{points: [{x: 0, y: 0}, {x: 5, y: 0}, {x: 5, y: 5}], closed: true, widthPx: 7}],
      [{points: [{x: 9, y: 9}, {x: 8, y: 8}], widthPx: 4}, {points: [], widthPx: 4}],
    );
    expect(sent).toEqual({
      points: [0, 0, 5, 0, 5, 5, 0, 0, 1, 2, 3, 4, 9, 9, 8, 8],
      counts: [4, 2, 2],
      widths: [pen(7), pen(2), pen(4)],
      layers: [0, 1, 2],
    });
  });

  it('gives a stroke of one point as a line from the point to itself, which the module draws as a dot (TASK-0107)', () => {
    expect(pictureMarks([], [], [{points: [{x: 1, y: 6}], widthPx: 4}])).toEqual({points: [1, 6, 1, 6], counts: [2], widths: [pen(4)], layers: [2]});
  });

  it("asks for the sample at actual size from the window's corner, and for the whole overview as its view lays the page in it", () => {
    const {sample, overview} = parts();
    expect(sample).toEqual({box: 'sample', x: 100, y: 200, scale: 1, width: 600, height: 600, ground: '#ffffff', shade: '#000000', background: '', ink: '#000000', minLinePx: 0});
    expect(overview).toEqual({...sample, box: 'overview', x: -40, y: 20, scale: 0.5, minLinePx: 1});
  });

  it('gives white tone the dark ground in both boxes, and a background its colour', () => {
    const white = parts(undefined, {...DEFAULT_SETTINGS, shade: WHITE_SHADE, background: null, pattern: 'lines'});
    expect([white.sample.ground, white.overview.ground, white.sample.background]).toEqual(['#9d9d9d', '#9d9d9d', '']);
    const colour = SHADE_CHOICES[1];
    const withBackground = parts(undefined, {...DEFAULT_SETTINGS, background: colour.value, pattern: 'lines'});
    expect(withBackground.overview.background).toBe(colour.swatch);
  });

  it('changes only the sample when the window moves', () => {
    expect(parts({x: 0, y: 0}).overview).toEqual(parts({x: 50, y: 60}).overview);
    expect(parts({x: 0, y: 0}).sample).not.toEqual(parts({x: 50, y: 60}).sample);
  });
});

/** A module whose answers the test gives when it likes. */
function fakeModule() {
  const sends: number[] = [];
  const draws: {id: number; part: PicturePart; answer: (a?: Partial<PictureAnswer>) => void; reject: (e: unknown) => void}[] = [];
  const native: NativePictures = {
    keepMarks: async () => {
      sends.push(sends.length + 1);
      return sends.length;
    },
    drawPart: (id, part) =>
      new Promise((resolve, reject) => {
        const uri = 'file:///' + part.box + '-' + (draws.length + 1) + '.png';
        draws.push({id, part, answer: a => resolve({uri, ms: 40, ...a}), reject});
      }),
  };
  return {native, sends, draws};
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

function setUp(source?: () => Promise<NativePictures>) {
  const module = fakeModule();
  const log: string[] = [];
  let now = 1000;
  const changes = {count: 0};
  const maker = createPictureMaker(source ?? (async () => module.native), text => log.push(text), () => now, () => changes.count++);
  return {...module, maker, log, changes, tick: (ms: number) => (now += ms)};
}

const MARKS = jest.fn(() => pictureMarks([], [], []));
const wanted = (x: number, marksKey = 'a', box: 'sample' | 'overview' = 'sample'): WantedPicture => ({marksKey, marks: MARKS, part: parts({x, y: 0})[box]});

describe('asking the module for the pictures (TASK-0078)', () => {
  it('sends the marks once for both boxes and both draws, and shows a picture when it has loaded', async () => {
    const t = setUp();
    MARKS.mockClear();
    t.maker.want('sample', wanted(0));
    t.maker.want('overview', wanted(0, 'a', 'overview'));
    await flush();
    expect(t.sends).toEqual([1]);
    expect(MARKS).toHaveBeenCalledTimes(1);
    expect(t.draws.map(d => [d.id, d.part.box])).toEqual([[1, 'sample'], [1, 'overview']]);
    t.draws[0].answer();
    await flush();
    expect(t.maker.pictures('sample').shown).toBeNull();
    expect(t.maker.pictures('sample').loading?.uri).toBe('file:///sample-1.png');
    t.tick(120);
    t.maker.loaded('sample', 'file:///sample-1.png');
    expect(t.maker.pictures('sample').shown?.key).toBe(pictureKey(wanted(0)));
    expect(t.maker.pictures('sample').loading).toBeNull();
    expect(t.log).toEqual(['screen: sample picture 120 ms (in Kotlin 40 ms)']);
    // A new corner: only the second call, and the old picture stays until the new one has loaded.
    t.maker.want('sample', wanted(8));
    await flush();
    expect(t.sends).toEqual([1]);
    expect(t.draws).toHaveLength(3);
    expect(t.maker.pictures('sample').shown?.uri).toBe('file:///sample-1.png');
    // The same again asks nothing.
    t.maker.want('sample', wanted(8));
    await flush();
    expect(t.draws).toHaveLength(3);
  });

  it('drops an answer for a place the screen has left, and asks once for the latest', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.maker.want('sample', wanted(8));
    t.maker.want('sample', wanted(16));
    await flush();
    expect(t.draws).toHaveLength(1);
    t.draws[0].answer();
    await flush();
    expect(t.maker.pictures('sample')).toEqual({shown: null, loading: null});
    expect(t.draws.map(d => d.part.x)).toEqual([0, 16]);
  });

  it('drops a loading picture when the settings change, and keeps the shown one while the new marks are worked out', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.draws[0].answer();
    await flush();
    t.maker.loaded('sample', 'file:///sample-1.png');
    t.maker.want('sample', wanted(8));
    await flush();
    t.draws[1].answer();
    await flush();
    t.maker.want('sample', 'hold');
    expect(t.maker.pictures('sample').shown?.uri).toBe('file:///sample-1.png');
    expect(t.maker.pictures('sample').loading).toBeNull();
    t.maker.loaded('sample', 'file:///sample-2.png');
    expect(t.maker.pictures('sample').shown?.uri).toBe('file:///sample-1.png');
    t.maker.want('sample', null);
    expect(t.maker.pictures('sample')).toEqual({shown: null, loading: null});
  });

  it('sends the marks again for other marks, and once more when the module no longer has them', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.draws[0].answer();
    await flush();
    t.maker.want('sample', wanted(0, 'b'));
    await flush();
    expect(t.sends).toEqual([1, 2]);
    t.draws[1].reject(Object.assign(new Error('gone'), {code: PICTURE_MARKS_GONE}));
    await flush();
    expect(t.sends).toEqual([1, 2, 3]);
    expect(t.draws[2].id).toBe(3);
    expect(t.maker.failed()).toBe(false);
  });

  it('forgets the pictures of an earlier opening, also the answers still to come', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.maker.reset();
    t.draws[0].answer();
    await flush();
    expect(t.maker.pictures('sample')).toEqual({shown: null, loading: null});
  });
});

describe('when the pictures do not work (TASK-0078)', () => {
  it('says why once when the module is missing, and tries again in the next opening', async () => {
    const source = jest.fn(() => Promise.reject(new Error('the plugin host did not load the module ToneFillGrid')));
    const t = setUp(source);
    t.maker.want('sample', wanted(0));
    t.maker.want('overview', wanted(0, 'a', 'overview'));
    await flush();
    t.maker.want('sample', wanted(8));
    await flush();
    expect(t.maker.failed()).toBe(true);
    expect(t.log).toEqual(['screen: pictures unavailable: the plugin host did not load the module ToneFillGrid']);
    expect(source).toHaveBeenCalledTimes(2);
    expect(t.changes.count).toBe(1);
    t.maker.reset();
    expect(t.maker.failed()).toBe(false);
  });

  it('falls back when the module rejects a call', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.draws[0].reject(new Error('out of memory'));
    await flush();
    expect(t.maker.failed()).toBe(true);
    expect(t.log).toEqual(['screen: pictures unavailable: out of memory']);
  });

  it('falls back when Image cannot show the file', async () => {
    const t = setUp();
    t.maker.want('sample', wanted(0));
    await flush();
    t.draws[0].answer();
    await flush();
    t.maker.loadFailed('sample', 'file:///sample-1.png', 'no such file');
    expect(t.maker.failed()).toBe(true);
    expect(t.maker.pictures('sample')).toEqual({shown: null, loading: null});
    expect(t.log).toEqual(['screen: pictures unavailable: the picture did not load: no such file']);
  });
});

describe("the module's picture calls as src/supernote.ts reads them (TASK-0078)", () => {
  const modules = NativeModules as unknown as Record<string, unknown>;
  afterEach(() => {
    delete modules.ToneFillGrid;
  });

  it('rejects when the module is missing or of another version', async () => {
    await expect(readNativePictures()).rejects.toThrow('the plugin host did not load the module ToneFillGrid');
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION - 1)};
    await expect(readNativePictures()).rejects.toThrow('the module is version ' + (NATIVE_VERSION - 1));
  });

  it('passes the marks as four arrays and the part as one object', async () => {
    const keepMarks = jest.fn(() => Promise.resolve(5));
    const drawPart = jest.fn(() => Promise.resolve({uri: 'file:///a.png', ms: 1}));
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION), keepMarks, drawPart};
    const native = await readNativePictures();
    await expect(native.keepMarks({points: [1, 2], counts: [1], widths: [3], layers: [1]})).resolves.toBe(5);
    expect(keepMarks).toHaveBeenCalledWith([1, 2], [1], [3], [1]);
    await native.drawPart(5, parts().sample);
    expect(drawPart).toHaveBeenCalledWith(5, parts().sample);
  });
});
