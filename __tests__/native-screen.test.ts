/**
 * The screen asks the Kotlin module for Shape tone's area and Edge tone's band, and falls back to the JavaScript (TASK-0054).
 * The module here is a fake that answers from the JavaScript's own search, packed the way the Kotlin packs it, so the test
 * shows what the screen does with a module's answer, not what the Kotlin gives (the shared fixtures check that).
 */
/* eslint-disable no-bitwise -- packing bits needs shifts and masks */
import {NativeModules} from 'react-native';

jest.mock('sn-plugin-lib', () => ({PluginCommAPI: {}, PluginFileAPI: {}, PluginManager: {}, PluginNoteAPI: {}}));

import {
  DEFAULT_EDGE_SETTINGS,
  DEFAULT_SETTINGS,
  bringUpToDate,
  bringUpToDateLater,
  currentWork,
  edgeSampleScene,
  forgetWork,
  resetNativeComparison,
  runInTurns,
  sampleBox,
  toneSampleScene,
  workKeys,
  type EdgeSettings,
  type NativeSource,
  type ScreenKind,
  type ToneSettings,
  type WorkInputs,
  type WorkStore,
} from '../src/plan';
import {NATIVE_VERSION, readNativeGrid} from '../src/supernote';
import {
  areaGridOf,
  edgeBandFrom,
  edgeGridOf,
  edgeGroundDetails,
  findEdgeGround,
  findInsideBoth,
  usableStrokes,
  type EdgeBandCells,
  type EdgeGround,
  type NativeEdgeAnswer,
  type NativeEdgeBandAnswer,
  type NativeGrid,
  type NativeInsideSide,
  type NativeRegion,
  type OutlineStroke,
  type Region,
} from '../src/tone';

const PAGE = {width: 1404, height: 1872};
const BOX = sampleBox(780, 180);
const SQUARE: OutlineStroke[] = [
  {
    points: [
      {x: 400, y: 500},
      {x: 800, y: 500},
      {x: 800, y: 900},
      {x: 400, y: 900},
      {x: 400, y: 500},
    ],
    widthPx: 3,
  },
];
const EDGE_SCENE = edgeSampleScene(BOX);
const EDGE_DRAWING: OutlineStroke[] = EDGE_SCENE.strokes.map(s => ({...s, points: s.points.map(p => ({x: p.x + 300, y: p.y + 800}))}));

// ---- What the module sends, packed here the way the Kotlin packs it ----
function packBits(cells: Uint8Array): Buffer {
  const out = Buffer.alloc(Math.ceil(cells.length / 8));
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1) {
      out[i >> 3] |= 1 << (i & 7);
    }
  }
  return out;
}
function packInts(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 4);
  for (let i = 0; i < values.length; i++) {
    out.writeInt32LE(values[i], i * 4);
  }
  return out;
}
function packDoubles(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 8);
  for (let i = 0; i < values.length; i++) {
    out.writeDoubleLE(values[i], i * 8);
  }
  return out;
}
function packRuns(values: Int32Array): Buffer {
  const runs: number[] = [];
  let i = 0;
  while (i < values.length) {
    let j = i;
    while (j < values.length && values[j] === values[i]) {
      j++;
    }
    runs.push(values[i], j - i);
    i = j;
  }
  return packInts(runs);
}
function distinct(grids: (Uint8Array | null)[]): {list: Uint8Array[]; of: number[]} {
  const list: Uint8Array[] = [];
  const of = grids.map(g => {
    if (!g) {
      return -1;
    }
    let at = list.indexOf(g);
    if (at < 0) {
      list.push(g);
      at = list.length - 1;
    }
    return at;
  });
  return {list, of};
}
function regionOf(region: Region, areas: number): NativeRegion {
  let count = 0;
  for (const c of region.cells) {
    count += c;
  }
  return {
    cols: region.cols,
    rows: region.rows,
    originX: region.origin.x,
    originY: region.origin.y,
    left: region.bounds.left,
    top: region.bounds.top,
    right: region.bounds.right,
    bottom: region.bounds.bottom,
    count,
    areas,
    cells: packBits(region.cells).toString('base64'),
    ...(region.parts ? {parts: region.parts.map(p => regionOf(p, p.areas))} : {}),
  };
}

/** The area the module's answers carry in "areas", where the JavaScript says 1: a way to see whose answer the screen used. */
const NATIVE_AREAS = 99;

type Fake = NativeGrid & {
  calls: {findInside: number; findEdge: number; bandCells: number};
  /** The module forgets every band it holds, as when it keeps only the last few. */
  dropAll: () => void;
  /** Holds the next findInside answer until release() is called. */
  hold: () => {release: () => void};
  /** Changes the answer of the next findInside. */
  changeArea: (change: (answer: Awaited<ReturnType<NativeGrid['findInside']>>) => void) => void;
  failWith: (message: string) => void;
};

function fakeModule(): Fake {
  const calls = {findInside: 0, findEdge: 0, bandCells: 0};
  const kept = new Map<number, EdgeGround>();
  let nextId = 1;
  let gate: Promise<void> | null = null;
  let change: ((answer: Awaited<ReturnType<NativeGrid['findInside']>>) => void) | null = null;
  let failure: string | null = null;
  const sideOf = (r: ReturnType<ReturnType<typeof findInsideBoth>>): NativeInsideSide => (r.ok ? {status: 'ok', ...regionOf(r.region, NATIVE_AREAS)} : {status: r.reason});
  return {
    calls,
    dropAll: () => kept.clear(),
    hold: () => {
      let release: () => void = () => undefined;
      gate = new Promise<void>(resolve => {
        release = resolve;
      });
      return {release};
    },
    changeArea: c => {
      change = c;
    },
    failWith: message => {
      failure = message;
    },
    async findInside(strokes, page, opts) {
      calls.findInside++;
      if (failure) {
        throw new Error(failure);
      }
      const waiting = gate;
      gate = null;
      if (waiting) {
        await waiting;
      }
      const both = findInsideBoth(strokes, page, opts);
      const answer = {ms: 7, under: sideOf(both(true)), off: sideOf(both(false))};
      if (change) {
        change(answer);
        change = null;
      }
      return answer;
    },
    async findEdge(strokes, page, opts): Promise<NativeEdgeAnswer> {
      calls.findEdge++;
      if (failure) {
        throw new Error(failure);
      }
      const ground = findEdgeGround(strokes, page, opts);
      if (!ground) {
        return {status: 'nothing', ms: 3};
      }
      const d = edgeGroundDetails(ground)!.data;
      const borders = distinct(d.borders);
      const walls = distinct(d.walls);
      const id = nextId++;
      kept.set(id, ground);
      return {
        status: 'ok',
        id,
        ms: 11,
        cols: d.cols,
        rows: d.rows,
        originX: d.origin.x,
        originY: d.origin.y,
        areas: d.areas,
        near: packRuns(d.near).toString('base64'),
        enclosed: packBits(d.enclosed).toString('base64'),
        ink: packBits(d.ink).toString('base64'),
        startFree: Array.from(d.startFree),
        endFree: Array.from(d.endFree),
        borderGrids: borders.list.map(g => packBits(g).toString('base64')),
        borderOf: borders.of,
        wallGrids: walls.list.map(g => packBits(g).toString('base64')),
        wallOf: walls.of,
      };
    },
    async bandCells(id, underInk, boundary, core): Promise<NativeEdgeBandAnswer> {
      calls.bandCells++;
      const ground = kept.get(id);
      if (!ground) {
        throw Object.assign(new Error('the band is no longer kept'), {code: 'E_TONE_BAND_GONE'});
      }
      const found: EdgeBandCells = edgeGroundDetails(ground)!.cellsOf(underInk, boundary, core);
      const b = found.bounds ?? {left: 0, top: 0, right: 0, bottom: 0};
      return {
        ms: 2,
        count: found.count,
        left: b.left,
        top: b.top,
        right: b.right,
        bottom: b.bottom,
        cells: packBits(found.cells).toString('base64'),
        underAt: packInts(found.underAt).toString('base64'),
        underShare: packDoubles(found.underShare).toString('base64'),
      };
    },
  };
}

const inputsFor = (kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, strokes: OutlineStroke[]): WorkInputs => ({
  kind,
  settings,
  edge,
  selection: {strokes, page: PAGE},
  sampleBox: BOX,
  toneScene: toneSampleScene(BOX),
  edgeScene: EDGE_SCENE,
});

const sourceOf = (module: NativeGrid): NativeSource => () => Promise.resolve(module);
const missing: NativeSource = () => Promise.reject(new Error('the plugin host did not load the module ToneFillGrid'));

/** Works out the pieces of the main screen the way the screen's steps do: the module's pieces later, the others at once. */
async function workMain(store: WorkStore, inputs: WorkInputs, source: NativeSource, log: string[], opening = 1): Promise<void> {
  const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, opening);
  const pieces = inputs.kind === 'edge' ? ['band', 'bandShare', 'marks', 'count'] : ['area', 'marks', 'count'];
  for (const piece of pieces as (keyof typeof keys)[]) {
    if (piece === 'area' || piece === 'band' || piece === 'bandShare') {
      await bringUpToDateLater(store, piece, keys, inputs, t => log.push(t), () => 0, source, false);
    } else {
      bringUpToDate(store, piece, keys, inputs, t => log.push(t), () => 0);
    }
  }
}

const areaOf = (store: WorkStore, kind: ScreenKind, inputs: WorkInputs, opening = 1) => currentWork(store, workKeys(kind, inputs.settings, inputs.edge, opening));

describe('the grid the screen expects of the module', () => {
  it('is the grid the JavaScript searches on', () => {
    for (const closeGaps of ['off', 'small', 'large'] as const) {
      const found = findInsideBoth(SQUARE, PAGE, {closeGaps, inner: 'fill'})(true);
      const used = usableStrokes(SQUARE);
      const shape = areaGridOf(used)!;
      expect(found.ok && [found.region.cols, found.region.rows, found.region.origin.x, found.region.origin.y]).toEqual([shape.cols, shape.rows, shape.originX, shape.originY]);
    }
    for (const width of ['narrow', 'medium', 'wide'] as const) {
      const opts = {light: 'left' as const, shadow: 'form' as const, width, closeGaps: 'small' as const};
      const ground = findEdgeGround(EDGE_DRAWING, PAGE, opts)!;
      const band = edgeBandFrom(ground, {});
      const shape = edgeGridOf(usableStrokes(EDGE_DRAWING), opts)!;
      expect([band.cols, band.rows, band.origin.x, band.origin.y]).toEqual([shape.cols, shape.rows, shape.originX, shape.originY]);
    }
    expect(areaGridOf([])).toBeNull();
    expect(edgeGridOf([], {light: 'left', shadow: 'form', width: 'medium', closeGaps: 'off'})).toBeNull();
  });
});

describe("Shape tone's area from the module (TASK-0054)", () => {
  const inputs = inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE);

  it("uses the module's answer, and does not search in JavaScript", async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findInside).toBe(1);
    expect(log.filter(t => /^screen: area native \d+ ms \(in Kotlin 7 ms\)$/.test(t))).toHaveLength(1);
    expect(log.some(t => /^screen: area native split: Kotlin 7 ms, bridge \d+ ms, unpack \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(false);
    expect(log.some(t => t.includes('native unavailable'))).toBe(false);
    const area = areaOf(store, 'fill', inputs).area!;
    // The answer is the module's (its area count says so), and its cells are the JavaScript's.
    const js = findInsideBoth(SQUARE, PAGE, {closeGaps: DEFAULT_SETTINGS.closeGaps, inner: DEFAULT_SETTINGS.inner})(true);
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(NATIVE_AREAS);
    expect('result' in area && area.result.ok && js.ok && Array.from(area.result.region.cells)).toEqual(js.ok ? Array.from(js.region.cells) : []);
    // The marks and the count are worked out from it.
    expect(areaOf(store, 'fill', inputs).count).toBeGreaterThan(0);
  });

  it('works in JavaScript and says why when the module is missing', async () => {
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, missing, log);
    expect(log).toContain('screen: native unavailable: the plugin host did not load the module ToneFillGrid');
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(true);
    const area = areaOf(store, 'fill', inputs).area!;
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(1);
  });

  it('works in JavaScript and says why when the module rejects', async () => {
    const module = fakeModule();
    module.failWith('out of memory');
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain('screen: native unavailable: out of memory');
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(true);
    expect(areaOf(store, 'fill', inputs).count).toBeGreaterThan(0);
  });

  it("works in JavaScript when the module's grid is not the one the JavaScript uses", async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      for (const side of [answer.under, answer.off]) {
        if (side.status === 'ok') {
          side.cols += 1;
        }
      }
    });
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log.some(t => t.startsWith("screen: native unavailable: the module's grid"))).toBe(true);
    const area = areaOf(store, 'fill', inputs).area!;
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(1);
  });

  it('works in JavaScript when the module sees no line where the JavaScript does', async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      answer.under = {status: 'nothing'};
      answer.off = {status: 'nothing'};
    });
    const log: string[] = [];
    await workMain(new Map(), inputs, sourceOf(module), log);
    expect(log.some(t => t.startsWith('screen: native unavailable: the module found no usable line'))).toBe(true);
  });

  it('keeps an answer that arrives after the settings changed under its own settings, and does not show it', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    const small: WorkInputs = inputsFor('fill', {...DEFAULT_SETTINGS, closeGaps: 'small'}, DEFAULT_EDGE_SETTINGS, SQUARE);
    const off: WorkInputs = inputsFor('fill', {...DEFAULT_SETTINGS, closeGaps: 'off'}, DEFAULT_EDGE_SETTINGS, SQUARE);
    const keysSmall = workKeys('fill', small.settings, small.edge, 1);
    const keysOff = workKeys('fill', off.settings, off.edge, 1);
    const slow = module.hold();
    const first = bringUpToDateLater(store, 'area', keysSmall, small, t => log.push(t), () => 0, sourceOf(module), false);
    // The tap: the new settings start their own work while the module is still working on the old.
    const second = bringUpToDateLater(store, 'area', keysOff, off, t => log.push(t), () => 0, sourceOf(module), false);
    await second;
    slow.release();
    await first;
    expect(module.calls.findInside).toBe(2);
    // The latest answer is the one for the settings on the screen; the late one is not shown.
    expect(store.get('area')!.key).toBe(keysOff.area);
    expect(currentWork(store, keysOff).area).toBeDefined();
    expect(currentWork(store, keysSmall).area).toBeUndefined();
    // It is kept: going back to it asks the module for nothing.
    const again: string[] = [];
    await bringUpToDateLater(store, 'area', keysSmall, small, t => again.push(t), () => 0, sourceOf(module), false);
    expect(again).toEqual(['screen: area kept']);
    expect(module.calls.findInside).toBe(2);
  });

  it('asks the module once for the same settings asked twice', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const slow = module.hold();
    const a = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    const b = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    slow.release();
    expect((await a) > 0 && (await b) > 0).toBe(true);
    expect(module.calls.findInside).toBe(1);
  });

  it('drops an answer that arrives after the screen was opened again', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const slow = module.hold();
    const late = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    forgetWork(store);
    slow.release();
    await late;
    expect(store.size).toBe(0);
  });
});

describe("Edge tone's band from the module (TASK-0054)", () => {
  const inputs = inputsFor('edge', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
  const js = (settings: ToneSettings = inputs.settings, edge: EdgeSettings = inputs.edge) => {
    const store: WorkStore = new Map();
    const at = inputsFor('edge', settings, edge, EDGE_DRAWING);
    const keys = workKeys('edge', settings, edge, 1);
    for (const piece of ['band', 'bandShare', 'marks', 'count'] as const) {
      bringUpToDate(store, piece, keys, at, () => undefined, () => 0);
    }
    return currentWork(store, keys);
  };

  it("uses the module's band and its share, and does not search in JavaScript", async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findEdge).toBe(1);
    expect(log.some(t => /^screen: band native \d+ ms \(in Kotlin 11 ms\)$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band's share native \d+ ms \(in Kotlin \d+ ms\)$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band native split: Kotlin 11 ms, bridge \d+ ms, unpack \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band \d+ ms$/.test(t))).toBe(false);
    expect(log.some(t => t.includes('native unavailable'))).toBe(false);
    // The same band, cell for cell and mark for mark, as the JavaScript's.
    const now = areaOf(store, 'edge', inputs);
    const before = js();
    const a = now.bandShare as {result: {ok: boolean; band: {cells: Uint8Array}}};
    const b = before.bandShare as {result: {ok: boolean; band: {cells: Uint8Array}}};
    expect(Array.from(a.result.band.cells)).toEqual(Array.from(b.result.band.cells));
    expect(now.marks).toEqual(before.marks);
    expect(now.count).toBe(before.count);
  });

  it('works in JavaScript and says why when the module is missing, band and share both', async () => {
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, missing, log);
    expect(log.filter(t => t.startsWith('screen: native unavailable'))).toHaveLength(1);
    expect(log.some(t => /^screen: band \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band's share \d+ ms$/.test(t))).toBe(true);
    expect(areaOf(store, 'edge', inputs).marks).toEqual(js().marks);
  });

  it('works in JavaScript and says why when findEdge rejects', async () => {
    const module = fakeModule();
    module.failWith('boom');
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain('screen: native unavailable: boom');
    expect(module.calls.bandCells).toBe(0);
    expect(areaOf(store, 'edge', inputs).marks).toEqual(js().marks);
  });

  it('asks the module again for the band when it has dropped the id, and the answer is the same', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findEdge).toBe(1);
    // The module drops its grids; the screen goes to another Boundary, which needs a band from them.
    module.dropAll();
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    const log2: string[] = [];
    await workMain(store, hard, sourceOf(module), log2);
    expect(log2).toContain('screen: band native gone from the module, asked again');
    expect(module.calls.findEdge).toBe(2);
    expect(log2.some(t => t.includes('native unavailable'))).toBe(false);
    expect(log2.some(t => /^screen: band \d+ ms$/.test(t))).toBe(false);
    const now = areaOf(store, 'edge', hard);
    expect(now.marks).toEqual(js(hard.settings).marks);
  });

  it('works the band out in JavaScript when the module cannot give it again', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await workMain(store, inputs, sourceOf(module), []);
    module.dropAll();
    module.failWith('gone for good');
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    const log: string[] = [];
    // findEdge now fails too, so the band's share is worked out in JavaScript, band included.
    await workMain(store, hard, sourceOf(module), log);
    expect(log.some(t => t.startsWith('screen: native unavailable: gone for good'))).toBe(true);
    expect(areaOf(store, 'edge', hard).marks).toEqual(js(hard.settings).marks);
  });

  it('uses a kept band for a choice already tried without asking the module', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await workMain(store, inputs, sourceOf(module), []);
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    await workMain(store, hard, sourceOf(module), []);
    const calls = {...module.calls};
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain("screen: band's share kept");
    expect(module.calls).toEqual(calls);
  });
});

describe('the comparison with the JavaScript (COMPARE_NATIVE_WITH_JS)', () => {
  const run = async (kind: ScreenKind, strokes: OutlineStroke[], module: NativeGrid, compare: boolean) => {
    resetNativeComparison();
    const at = inputsFor(kind, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, strokes);
    const keys = workKeys(kind, at.settings, at.edge, 1);
    const log: string[] = [];
    const store: WorkStore = new Map();
    for (const piece of kind === 'edge' ? (['band', 'bandShare'] as const) : (['area'] as const)) {
      await bringUpToDateLater(store, piece, keys, at, t => log.push(t), () => 0, sourceOf(module), compare);
    }
    return log;
  };

  it('writes nothing when it is off', async () => {
    expect((await run('fill', SQUARE, fakeModule(), false)).some(t => t.includes('compare'))).toBe(false);
    expect((await run('edge', EDGE_DRAWING, fakeModule(), false)).some(t => t.includes('compare'))).toBe(false);
  });

  it('counts no difference when the module gives the JavaScript answer, for the area and the band, once', async () => {
    const area = await run('fill', SQUARE, fakeModule(), true);
    expect(area.filter(t => /^screen: area compare cells native (\d+), js \1, differ 0$/.test(t))).toHaveLength(1);
    const band = await run('edge', EDGE_DRAWING, fakeModule(), true);
    expect(band.filter(t => /^screen: band compare cells native (\d+), js \1, differ 0$/.test(t))).toHaveLength(1);
    expect(band.some(t => t.startsWith('screen: band compare largest difference in the share 0'))).toBe(true);
    // Once after the plugin starts: a second worked-out area does not compare again.
    const module = fakeModule();
    const at = inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE);
    resetNativeComparison();
    const log: string[] = [];
    for (const closeGaps of ['off', 'small'] as const) {
      const next = {...at, settings: {...at.settings, closeGaps}};
      await bringUpToDateLater(new Map(), 'area', workKeys('fill', next.settings, next.edge, 1), next, t => log.push(t), () => 0, sourceOf(module), true);
    }
    expect(log.filter(t => t.includes('area compare cells'))).toHaveLength(1);
  });

  it('counts the cells that differ and says where', async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      if (answer.under.status === 'ok') {
        // One cell of the area is missing from the module's answer.
        const bytes = Buffer.from(answer.under.cells, 'base64');
        for (let i = 0; i < bytes.length; i++) {
          if (bytes[i] !== 0) {
            bytes[i] &= bytes[i] - 1;
            break;
          }
        }
        answer.under.cells = bytes.toString('base64');
      }
    });
    const log = await run('fill', SQUARE, module, true);
    expect(log.some(t => /^screen: area compare cells native \d+, js \d+, differ 1$/.test(t))).toBe(true);
    expect(log.some(t => t.startsWith('screen: area compare first differing cells (col,row): '))).toBe(true);
  });
});

describe('the module as src/supernote.ts reads it (TASK-0054)', () => {
  const modules = NativeModules as unknown as Record<string, unknown>;
  afterEach(() => {
    delete modules.ToneFillGrid;
  });

  it('rejects, saying why, when the plugin host did not load the module', async () => {
    await expect(readNativeGrid()).rejects.toThrow('the plugin host did not load the module ToneFillGrid');
  });

  it('rejects when the module is of another version', async () => {
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION - 1)};
    await expect(readNativeGrid()).rejects.toThrow('the module is version ' + (NATIVE_VERSION - 1) + ', this plugin reads version ' + NATIVE_VERSION);
  });

  it('passes the strokes flat, as the module takes them, and gives its answers back', async () => {
    const findInside = jest.fn(() => Promise.resolve({ms: 1, under: {status: 'nothing'}, off: {status: 'nothing'}}));
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION), findInside};
    const grid = await readNativeGrid();
    const answer = await grid.findInside(
      [
        {points: [{x: 1, y: 2}, {x: 3, y: NaN}, {x: 5, y: 6}], widthPx: 4},
        {points: [{x: 9, y: 9}], widthPx: 4},
      ],
      {width: 100, height: 200},
      {closeGaps: 'small', inner: 'each'},
    );
    // The point that is not a number goes, and so does the stroke with one point, as in the JavaScript.
    expect(findInside).toHaveBeenCalledWith([1, 2, 5, 6], [2], [4], 100, 200, 'small', 'each');
    expect(answer.ms).toBe(1);
  });
});

describe('runInTurns with steps that finish later (TASK-0054)', () => {
  it('starts the next step when the step before has settled, not before', async () => {
    const ran: string[] = [];
    let finish: () => void = () => undefined;
    let done = 0;
    runInTurns(
      [
        () => {
          ran.push('a');
          return new Promise<void>(resolve => {
            finish = resolve;
          });
        },
        () => {
          ran.push('b');
        },
      ],
      run => {
        run();
        return () => undefined;
      },
      () => done++,
    );
    expect(ran).toEqual(['a']);
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(ran).toEqual(['a', 'b']);
    expect(done).toBe(1);
  });

  it('does not start the next step, or finish, when stopped while a step works', async () => {
    const ran: string[] = [];
    let finish: () => void = () => undefined;
    let done = 0;
    const stop = runInTurns(
      [
        () => {
          ran.push('a');
          return new Promise<void>(resolve => {
            finish = resolve;
          });
        },
        () => {
          ran.push('b');
        },
      ],
      run => {
        run();
        return () => undefined;
      },
      () => done++,
    );
    stop();
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(ran).toEqual(['a']);
    expect(done).toBe(0);
  });
});
