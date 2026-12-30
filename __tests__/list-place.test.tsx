/**
 * The scrolling list keeps its place (TASK-0118). Jest has no layout engine, so each test gives the list its window
 * height, its content height (which holds the empty room under the last row) and its scroll events.
 */
import React from 'react';
import {ScrollView, Text, View} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import {ListWindow} from '../src/ListWindow';
import {MORE_BELOW_HEIGHT} from '../src/geometry';

/** The heights of 900 of rows. */
const CONTENT = 900 + MORE_BELOW_HEIGHT;

let tree: TestRenderer.ReactTestRenderer;
beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  act(() => tree.unmount());
  jest.useRealTimers();
});

function show(place?: {current: number}) {
  act(() => {
    tree = TestRenderer.create(
      <ListWindow place={place}>
        <Text>row</Text>
      </ListWindow>,
    );
  });
  (scrollTo() as jest.Mock).mockClear();
}
const list = () => tree.root.findByType(ScrollView);
const scrollTo = () => (list().instance as unknown as {scrollTo: jest.Mock}).scrollTo;
const asked = () => scrollTo().mock.calls.map(c => c[0]);
const later = () =>
  act(() => {
    jest.runAllTimers();
  });
const window = (height: number) => act(() => list().props.onLayout({nativeEvent: {layout: {height}}}));
const content = (height: number) => act(() => list().props.onContentSizeChange(0, height));
const scroll = (y: number, handler = 'onScroll') => act(() => list().props[handler]({nativeEvent: {contentOffset: {y}}}));
const bar = () => tree.root.findAll(n => n.type === View && n.props.pointerEvents === 'none').length === 1;

it('a scroll event of 0 while the page mounts does not wipe the kept place', () => {
  const place = {current: 300};
  show(place);
  scroll(0);
  window(500);
  scroll(0, 'onScrollEndDrag');
  expect(place.current).toBe(300);
  content(CONTENT);
  expect(asked()).toEqual([{x: 0, y: 300, animated: false}]);
  expect(place.current).toBe(300);
});

it.each(['the window first', 'the content first'])('goes back once, when both heights are known (%s), and not again when rows appear', order => {
  show({current: 300});
  if (order === 'the window first') {
    window(500);
    // A list with no rows yet holds only the empty room: it is not laid out.
    content(MORE_BELOW_HEIGHT);
    expect(asked()).toEqual([]);
    content(CONTENT);
  } else {
    content(CONTENT);
    expect(asked()).toEqual([]);
    window(500);
  }
  expect(asked()).toEqual([{x: 0, y: 300, animated: false}]);
  content(CONTENT + 200);
  window(400);
  later();
  expect(asked()).toHaveLength(1);
});

it('the bar is right directly after going back, without a scroll event', () => {
  show({current: CONTENT - 500});
  window(500);
  content(CONTENT);
  expect(bar()).toBe(false);
  act(() => tree.unmount());
  show({current: 100});
  window(500);
  content(CONTENT);
  expect(bar()).toBe(true);
});

it.each([
  ['at the end', CONTENT - 500, CONTENT, CONTENT - 500],
  ['past the end', CONTENT - 499, CONTENT, CONTENT - 500],
  ['with rows that now fit', 300, 400 + MORE_BELOW_HEIGHT, 0],
])('the furthest place is the content height less the window height: a kept place %s', (_what, kept, height, at) => {
  const place = {current: kept};
  show(place);
  window(500);
  content(height);
  expect(asked()).toEqual([{x: 0, y: at, animated: false}]);
  expect(place.current).toBe(at);
  expect(bar()).toBe(false);
});

it.each(['onScroll', 'onScrollEndDrag', 'onMomentumScrollEnd'])('writes the place back on %s', handler => {
  const place = {current: 0};
  show(place);
  window(500);
  content(CONTENT);
  scroll(250, handler);
  expect(place.current).toBe(250);
  // At the top, nothing was asked of the list.
  expect(asked()).toEqual([]);
});

it('when rows appear the list is not moved, so the tapped row stays where it is, and the bar shows', () => {
  const place = {current: 0};
  show(place);
  window(500);
  content(400 + MORE_BELOW_HEIGHT);
  expect(bar()).toBe(false);
  content(CONTENT);
  later();
  expect(bar()).toBe(true);
  expect(asked()).toEqual([]);
  expect(place.current).toBe(0);
});

it('when rows go and come back, the bar and the kept place do not go by the old offset', () => {
  const place = {current: 0};
  show(place);
  window(500);
  content(CONTENT);
  scroll(CONTENT - 500);
  // Rows go, and the tablet moves the list to its new end without saying so.
  content(600 + MORE_BELOW_HEIGHT);
  expect(bar()).toBe(false);
  later();
  expect(place.current).toBe(600 + MORE_BELOW_HEIGHT - 500);
  content(CONTENT);
  expect(bar()).toBe(true);
});

/** A turn of the tablet: the two new heights come one after the other. */
const turn = (order: string, height: number, rows: number) => {
  if (order === 'the window first') {
    window(height);
    content(rows);
  } else {
    content(rows);
    window(height);
  }
  later();
};

it.each(['the window first', 'the content first'])('after a turn (%s) the offset is not lowered by a mix of old and new heights', order => {
  const place = {current: 0};
  show(place);
  window(500);
  content(CONTENT);
  scroll(440);
  // With the old content and the new window the end would be 40; with the new content and the old window, 200.
  turn(order, 900, 1400);
  expect(place.current).toBe(440);
  expect(bar()).toBe(true);
  turn(order, 500, 700);
  expect(place.current).toBe(200);
  expect(bar()).toBe(false);
  turn(order, 300, 700);
  expect(place.current).toBe(200);
  expect(bar()).toBe(true);
});

it('the offset is inside a new window when only the window changes, and the bar is right when it shrinks again', () => {
  const place = {current: 0};
  show(place);
  window(500);
  content(CONTENT);
  scroll(440);
  window(700);
  later();
  expect(place.current).toBe(240);
  expect(bar()).toBe(false);
  window(500);
  later();
  expect(bar()).toBe(true);
});

it('without a place it never moves the list', () => {
  show();
  window(500);
  content(CONTENT);
  scroll(200);
  content(CONTENT + 100);
  expect(asked()).toEqual([]);
  expect(bar()).toBe(true);
});
