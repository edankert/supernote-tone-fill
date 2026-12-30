/** The drop-down control: its row, its list, a pick, a tap outside, and one list open at a time. */
import fs from 'fs';
import path from 'path';
import React, {useState} from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import {CHOICE_HEIGHT, DropDown, DropDownHost, LIST_MIN_WIDTH, LIST_TICK_SIZE, listPlace, type DropDownChoice} from '../src/DropDown';

const WIDTHS: DropDownChoice<number>[] = [
  {value: 0.05, label: '0.05'},
  {value: 0.1, label: '0.1'},
  {value: 0.5, label: '0.5'},
];
const CORNERS: DropDownChoice<string>[] = [
  {value: 'topLeft', label: 'Top left'},
  {value: 'topRight', label: 'Top right'},
  {value: 'bottomLeft', label: 'Bottom left'},
  {value: 'bottomRight', label: 'Bottom right'},
];

describe('the drop-down', () => {
  let tree: TestRenderer.ReactTestRenderer;
  const picked: unknown[] = [];
  function Screen({withHost = true}: {withHost?: boolean}): React.JSX.Element {
    const [width, setWidth] = useState(0.1);
    const [corner, setCorner] = useState('bottomLeft');
    const rows = (
      <>
        <DropDown
          name="Line width"
          value={width}
          choices={WIDTHS}
          onChange={v => {
            picked.push(v);
            setWidth(v);
          }}
        />
        <DropDown
          name="Corner"
          value={corner}
          choices={CORNERS}
          onChange={v => {
            picked.push(v);
            setCorner(v);
          }}
        />
      </>
    );
    return withHost ? <DropDownHost>{rows}</DropDownHost> : rows;
  }
  const texts = () => tree.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
  const lists = () => tree.root.findAll(n => n.props.testID === 'dropDown-list' && typeof n.type !== 'string');
  const byLabel = (label: string) => tree.root.findAllByType(Pressable).find(p => p.props.accessibilityLabel === label)!;
  const press = async (label: string) => {
    await act(async () => {
      await byLabel(label).props.onPress();
    });
  };
  /** The ticks inside a part of the screen. */
  const ticksIn = (node: TestRenderer.ReactTestInstance) => node.findAll(n => n.props.testID === 'dropDown-tick' && typeof n.type !== 'string');
  /** The labels in the open list, and the one with the tick. */
  const listed = () => {
    const rows = lists()[0].findAllByType(Pressable);
    return {labels: rows.map(r => r.props.accessibilityLabel), ticked: rows.filter(r => ticksIn(r).length > 0).map(r => r.props.accessibilityLabel)};
  };

  beforeEach(() => {
    picked.length = 0;
    act(() => {
      tree = TestRenderer.create(<Screen />);
    });
  });
  afterEach(() => act(() => tree.unmount()));

  it('the row shows the chosen value and ▾, with no list open', () => {
    const control = byLabel('Line width');
    expect(control.findAllByType(Text).map(t => t.props.children)).toEqual(['0.1', '▾']);
    expect(lists()).toHaveLength(0);
  });

  it('a tap opens the list of choices with a tick on the current one', async () => {
    await press('Line width');
    expect(lists()).toHaveLength(1);
    expect(listed()).toEqual({labels: ['0.05', '0.1', '0.5'], ticked: ['0.1']});
  });

  it('the tick is a black disc 36 across with a white ✓, as on the other lists of the screen', async () => {
    await press('Line width');
    const ticks = ticksIn(lists()[0]);
    expect(ticks).toHaveLength(1);
    expect(LIST_TICK_SIZE).toBe(36);
    expect(StyleSheet.flatten(ticks[0].props.style)).toMatchObject({width: 36, height: 36, borderRadius: 18, backgroundColor: '#000000'});
    const mark = ticks[0].findAllByType(Text);
    expect(mark.map(t => t.props.children)).toEqual(['✓']);
    expect(StyleSheet.flatten(mark[0].props.style)).toMatchObject({fontSize: 22, fontWeight: '700', color: '#ffffff'});
  });

  it('a tap on a choice picks it and closes the list', async () => {
    await press('Line width');
    await press('0.5');
    expect(picked).toEqual([0.5]);
    expect(lists()).toHaveLength(0);
    expect(byLabel('Line width').findAllByType(Text)[0].props.children).toBe('0.5');
    await press('Line width');
    expect(listed().ticked).toEqual(['0.5']);
  });

  it('a tap outside the list closes it and changes nothing', async () => {
    await press('Corner');
    expect(lists()).toHaveLength(1);
    await act(async () => {
      tree.root.find(n => n.props.testID === 'dropDown-outside' && typeof n.type !== 'string').props.onPress();
    });
    expect(lists()).toHaveLength(0);
    expect(picked).toEqual([]);
    expect(texts()).toContain('Bottom left');
  });

  it('a second tap on the control closes its list', async () => {
    await press('Corner');
    await press('Corner');
    expect(lists()).toHaveLength(0);
    expect(picked).toEqual([]);
  });

  it('only one list is open at a time: opening another closes the first', async () => {
    await press('Line width');
    await press('Corner');
    expect(lists()).toHaveLength(1);
    expect(listed().labels).toEqual(CORNERS.map(c => c.label));
    expect(listed().ticked).toEqual(['Bottom left']);
  });

  it('without a host the list opens under the control and works the same', async () => {
    act(() => tree.update(<Screen withHost={false} />));
    await press('Corner');
    expect(listed()).toEqual({labels: CORNERS.map(c => c.label), ticked: ['Bottom left']});
    await press('Top right');
    expect(picked).toEqual(['topRight']);
    expect(lists()).toHaveLength(0);
  });
});

describe('where the list opens', () => {
  const host = {width: 1404, height: 1872};
  it('under the control when it fits there, right-aligned with the control', () => {
    const place = listPlace({x: 900, y: 300, width: 300, height: 52}, host, 4);
    expect(place.top).toBe(352);
    expect(place.bottom).toBeUndefined();
    expect(place.right).toBe(1404 - 1200);
    expect(place.width).toBe(300);
  });
  it('above the control when the space under it is too small and the space above is larger', () => {
    const place = listPlace({x: 900, y: 1500, width: 160, height: 52}, host, 14);
    expect(place.top).toBeUndefined();
    expect(place.bottom).toBe(1872 - 1500);
    expect(place.width).toBe(LIST_MIN_WIDTH);
    expect(place.maxHeight).toBeGreaterThanOrEqual(14 * CHOICE_HEIGHT);
  });
  it('always lies inside the host, never under its edges, wherever the control is and however many choices it holds', () => {
    for (const size of [host, {width: 600, height: 800}]) {
      for (let y = -40; y <= size.height; y += 37) {
        for (const x of [-20, 0, 40, size.width / 2, size.width - 160, size.width - 40]) {
          for (const count of [3, 4, 14]) {
            const p = listPlace({x, y, width: 160, height: 52}, size, count);
            const top = p.top ?? size.height - (p.bottom as number) - Math.min(p.maxHeight, count * CHOICE_HEIGHT + 2);
            const height = Math.min(p.maxHeight, count * CHOICE_HEIGHT + 2);
            expect(top).toBeGreaterThanOrEqual(0);
            expect(top + height).toBeLessThanOrEqual(size.height);
            expect(p.right).toBeGreaterThanOrEqual(0);
            expect(size.width - p.right - p.width).toBeGreaterThanOrEqual(0);
          }
        }
      }
    }
  });
  it('at the top right of the host when the control cannot say where it is', () => {
    const place = listPlace(null, host, 3);
    expect(place.top).toBeGreaterThanOrEqual(0);
    expect(place.right).toBeGreaterThanOrEqual(0);
  });
});

describe('the file stands on its own, so any plugin can copy it unchanged', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'DropDown.tsx'), 'utf8');
  it('imports only react, react-native and the geometry.ts beside it', () => {
    const imports = [...source.matchAll(/(?:\bfrom\s*|\bimport\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g)].map(m => m[1]);
    expect(imports.length).toBeGreaterThan(0);
    expect([...new Set(imports)].sort()).toEqual(['./geometry', 'react', 'react-native']);
  });
  it('names no one plugin: no guide, panel or spiral words', () => {
    expect(source.match(/guide|panel|spiral/gi)).toBeNull();
  });
});
