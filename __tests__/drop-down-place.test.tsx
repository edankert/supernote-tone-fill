/**
 * The lists of the plugin's own drop-downs open with the chosen value in sight, wherever their control stands, and close
 * when the tablet is turned (TASK-0119). Jest has no layout engine, so each test says where the control is.
 */
import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import {CHOICE_HEIGHT, DropDown, DropDownHost, type DropDownChoice} from '../src/DropDown';
import {LINE} from '../src/Look';
import {MORE_BELOW_HEIGHT} from '../src/geometry';
import {ANGLE_CHOICES, EDGE_PATTERN_CHOICES, PATTERN_CHOICES, REACH_CHOICES, STYLE_CHOICES} from '../src/plan';

const LISTS: [string, DropDownChoice<unknown>[]][] = [
  ['Preset', STYLE_CHOICES],
  ['Pattern of Shape tone', PATTERN_CHOICES],
  ['Pattern of Edge tone', EDGE_PATTERN_CHOICES],
  ['Angle', ANGLE_CHOICES],
  ['Reach', REACH_CHOICES],
];
const WINDOWS = [
  [749, 998],
  [994, 1325],
  [1024, 1365],
  [998, 749],
  [1325, 994],
  [1365, 1024],
];
const CONTROL = {width: 160, height: 52};

let tree: TestRenderer.ReactTestRenderer;
afterEach(() => act(() => tree.unmount()));

const lists = () => tree.root.findAll(n => n.type === View && n.props.testID === 'dropDown-list');
const resize = (width: number, height: number) => act(() => tree.root.findAllByType(View)[0].props.onLayout({nativeEvent: {layout: {width, height}}}));

/** Opens a drop-down whose control stands `y` from the top of a window of this size. */
async function openAt(choices: DropDownChoice<unknown>[], value: unknown, width: number, height: number, y: number, onChange = () => {}) {
  act(() => {
    tree = TestRenderer.create(
      <DropDownHost>
        <DropDown name="Row" value={value} choices={choices} onChange={onChange} />
      </DropDownHost>,
    );
  });
  const answer = (view: TestRenderer.ReactTestInstance, ...at: number[]) => (view.instance.measureInWindow = (done: (...a: number[]) => void) => done(...at));
  answer(tree.root.findAllByType(View)[0], 0, 0, width, height);
  const control = tree.root.findAll(n => n.props.accessibilityLabel === 'Row' && !!n.instance?.measureInWindow)[0];
  answer(control, width - 30 - CONTROL.width, y, CONTROL.width, CONTROL.height);
  resize(width, height);
  await act(async () => {
    await tree.root.findAll(n => n.props.accessibilityLabel === 'Row')[0].props.onPress();
  });
  expect(lists()).toHaveLength(1);
}

describe.each(WINDOWS)('in a window of %i x %i', (width, height) => {
  it.each(LISTS)('%s opens with the chosen value whole and in sight, each value in turn', async (_name, choices) => {
    let cut = 0;
    // From just under the title bar to the foot of the window.
    for (let y = 60; y <= height - CONTROL.height; y += 45) {
      for (const [chosen, choice] of choices.entries()) {
        await openAt(choices, choice.value, width, height, y);
        const seen = (StyleSheet.flatten(lists()[0].props.style).maxHeight as number) - 2 * LINE;
        const bar = tree.root.findAll(n => n.type === Text && n.props.children === '▼ More below').length > 0;
        const top = chosen * CHOICE_HEIGHT - (tree.root.findByType(ScrollView).props.contentOffset?.y ?? 0);
        const where = [y, choice.label];
        expect([...where, top >= 0]).toEqual([...where, true]);
        // A list that is cut by no more than 4 units counts as whole and shows no bar.
        expect([...where, top + CHOICE_HEIGHT <= seen - (bar ? MORE_BELOW_HEIGHT : -4)]).toEqual([...where, true]);
        cut += choices.length * CHOICE_HEIGHT > seen + 4 ? 1 : 0;
        act(() => tree.unmount());
      }
    }
    // The longest list is cut somewhere on a Nomad held sideways, or the test says nothing.
    if (height === 749 && choices === EDGE_PATTERN_CHOICES) {
      expect(cut).toBeGreaterThan(0);
    }
    await openAt(choices, choices[0].value, width, height, 60);
  });

  it('an open list closes when the tablet is turned, and changes nothing', async () => {
    const onChange = jest.fn();
    await openAt(PATTERN_CHOICES, PATTERN_CHOICES[0].value, width, height, height / 2, onChange);
    // Only lower, as for a keyboard.
    resize(width, height - 100);
    expect(lists()).toHaveLength(1);
    resize(height, width);
    expect(lists()).toHaveLength(0);
    expect(onChange).not.toHaveBeenCalled();
  });
});
