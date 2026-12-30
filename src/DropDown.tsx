/**
 * The drop-down control: a row's control that shows the chosen value and ▾. A tap opens the list of choices at the
 * control, with a tick on the current one. A tap on a choice picks it and closes the list; a tap anywhere else closes the
 * list and changes nothing. Only one list is open at a time. Built from plain views: no package. A list that is longer than
 * its space scrolls, and shows "▼ More below" while a choice is hidden (TASK-0178).
 *
 * The list is drawn by `DropDownHost`, which wraps the whole screen, so it lies over every other row and a tap outside it
 * can be caught. Without a host the list opens under the control, in the row.
 * @format
 */

import React, {createContext, useContext, useRef, useState} from 'react';
import {NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {MORE_BELOW_HEIGHT, showsMoreBelow} from './geometry';

/** One choice of a drop-down: the value it sets and the name shown. */
export type DropDownChoice<T> = {value: T; label: string};

/** A place on the screen, in screen units from the top left of the host. */
type Box = {x: number; y: number; width: number; height: number};

/** The list that is open now: its choices, which one is chosen, what a pick does, and where the control is. */
type OpenList = {id: number; labels: string[]; chosen: number; pick: (index: number) => void; at: Box | null};

type Host = {openId: number | null; open: (list: OpenList) => void; close: () => void; origin: () => Promise<Box | null>};

const HostContext = createContext<Host | null>(null);

/** The height of one choice in the list. */
export const CHOICE_HEIGHT = 64;
/** The narrowest the list is drawn. */
export const LIST_MIN_WIDTH = 240;
/** The space kept free between the list and the edge of the screen. */
const EDGE = 12;
/** How thick the lines and borders are, and the list's corners (FEAT-0021). The same numbers as in Look.tsx, which this
 * file does not import: other plugins copy this file, and the only file of this plugin it needs beside it is geometry.ts,
 * which has to export MORE_BELOW_HEIGHT and showsMoreBelow. */
const LINE = 1;
const LIST_CORNER = 5;

let nextId = 1;

/** The width and height of the round tick on the chosen line of an open list. */
export const LIST_TICK_SIZE = 36;

/** How long a list waits for the screen to say where its control is, before it opens at the top right instead. */
const MEASURE_WAIT_MS = 150;

/** Where a view is on the screen, or null when the view cannot say in time (as in the tests, where nothing answers). */
function measure(view: View | null): Promise<Box | null> {
  return new Promise(resolve => {
    if (!view || typeof view.measureInWindow !== 'function') {
      resolve(null);
      return;
    }
    const late = setTimeout(() => resolve(null), MEASURE_WAIT_MS);
    view.measureInWindow((x, y, width, height) => {
      clearTimeout(late);
      resolve(Number.isFinite(x) && Number.isFinite(y) ? {x, y, width, height} : null);
    });
  });
}

/**
 * Where the open list goes in a host of this size: under the control when it fits there, else above it, right-aligned
 * with the control. It is cut to the larger space and scrolls when it holds more choices than fit.
 */
export function listPlace(at: Box | null, host: {width: number; height: number}, count: number): {top?: number; bottom?: number; right: number; width: number; maxHeight: number} {
  const want = count * CHOICE_HEIGHT + 2 * LINE;
  if (!at || host.height <= 0) {
    return {top: EDGE, right: EDGE, width: LIST_MIN_WIDTH, maxHeight: Math.max(CHOICE_HEIGHT, host.height - 2 * EDGE)};
  }
  const right = Math.max(EDGE, host.width - (at.x + at.width));
  // Never wider than the space left of its right edge, so the list's left side stays on the screen too.
  const width = Math.max(CHOICE_HEIGHT, Math.min(Math.max(at.width, LIST_MIN_WIDTH), host.width - right - EDGE));
  const below = host.height - (at.y + at.height) - EDGE;
  const above = at.y - EDGE;
  if (below >= want || below >= above) {
    return {top: at.y + at.height, right, width, maxHeight: Math.max(CHOICE_HEIGHT, below)};
  }
  return {bottom: host.height - at.y, right, width, maxHeight: Math.max(CHOICE_HEIGHT, above)};
}

/** The round black ✓ on the chosen line of an open list: a black disc with a white ✓. */
function ListTick(): React.JSX.Element {
  return (
    <View testID="dropDown-tick" style={styles.tick}>
      <Text style={styles.tickText}>✓</Text>
    </View>
  );
}

/**
 * The choices as rows, each with a tick on the chosen one. `maxHeight` is the space a floating list has. A list that is
 * longer than that gets room under its last choice, and the bar "▼ More below" lies over its foot until the end. It opens
 * with the chosen choice in sight: whole, and above the bar (TASK-0179).
 */
function ChoiceList({list, onPick, style, maxHeight}: {list: OpenList; onPick: (index: number) => void; style?: object; maxHeight?: number}): React.JSX.Element {
  const rows = list.labels.length * CHOICE_HEIGHT;
  // Known from the number of choices, before anything is measured, so the list does not jump after it opens. A list cut by
  // no more than the few units showsMoreBelow lets pass counts as fitting, so no list gets the room without the bar.
  const long = maxHeight !== undefined && showsMoreBelow(rows, maxHeight - 2 * LINE, 0, 0);
  const space = (maxHeight ?? 0) - 2 * LINE;
  // Where the list opens: only as far down as the chosen choice needs, and never past the end. Fixed for this opening.
  const [start] = useState(() => {
    if (!long || list.chosen < 0) {
      return 0;
    }
    const needed = (list.chosen + 1) * CHOICE_HEIGHT - (space - MORE_BELOW_HEIGHT);
    return Math.max(0, Math.min(needed, list.chosen * CHOICE_HEIGHT, rows + MORE_BELOW_HEIGHT - space));
  });
  const [scroll, setScroll] = useState(() => ({content: rows + MORE_BELOW_HEIGHT, window: space, y: start}));
  const view = useRef<ScrollView>(null);
  const moved = useRef(false);
  const note = (part: Partial<typeof scroll>) => setScroll(old => ({...old, ...part}));
  const scrolled = (e: NativeSyntheticEvent<NativeScrollEvent>) => note({y: e.nativeEvent.contentOffset.y});
  return (
    <View testID="dropDown-list" style={[styles.list, style]}>
      <ScrollView
        ref={view}
        // Android puts the list there before it is seen. scrollTo below does the same once the choices are laid out, should
        // Android have had no content to scroll when it read this.
        contentOffset={{x: 0, y: start}}
        contentContainerStyle={long ? styles.listEnd : undefined}
        onLayout={e => note({window: e.nativeEvent.layout.height})}
        onContentSizeChange={(_, height) => {
          if (!moved.current && start > 0 && height > 0) {
            moved.current = true;
            view.current?.scrollTo({y: start, animated: false});
            note({content: height, y: start});
          } else {
            note({content: height});
          }
        }}
        onScroll={scrolled}
        // Android sends no last scroll event when a drag or a glide stops.
        onScrollEndDrag={scrolled}
        onMomentumScrollEnd={scrolled}
        scrollEventThrottle={100}>
        {list.labels.map((label, i) => (
          <Pressable key={label} accessibilityLabel={label} style={[styles.choice, i === list.labels.length - 1 && styles.lastChoice]} onPress={() => onPick(i)}>
            <Text style={styles.choiceText}>{label}</Text>
            {i === list.chosen ? <ListTick /> : null}
          </Pressable>
        ))}
      </ScrollView>
      {long && showsMoreBelow(scroll.content, scroll.window, scroll.y) ? (
        <View pointerEvents="none" style={styles.moreBelow}>
          <Text style={styles.moreBelowText}>▼ More below</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Wraps a screen so its drop-downs can open over it. A tap outside an open list closes it. */
export function DropDownHost({children}: {children: React.ReactNode}): React.JSX.Element {
  const [list, setList] = useState<OpenList | null>(null);
  const [size, setSize] = useState({width: 0, height: 0});
  const self = useRef<View>(null);
  const host: Host = {
    openId: list ? list.id : null,
    open: setList,
    close: () => setList(null),
    origin: () => measure(self.current),
  };
  const place = list ? listPlace(list.at, size, list.labels.length) : null;
  return (
    <HostContext.Provider value={host}>
      <View
        ref={self}
        style={styles.host}
        onLayout={e => {
          const {width, height} = e.nativeEvent.layout;
          // A new width means the tablet was turned. The open list was placed where its box was before, so it closes (TASK-0176).
          if (size.width > 0 && width !== size.width) {
            setList(null);
          }
          setSize({width, height});
        }}>
        {children}
        {list && place ? (
          <>
            <Pressable testID="dropDown-outside" accessibilityLabel="Close the list" style={StyleSheet.absoluteFill} onPress={() => setList(null)} />
            <ChoiceList
              key={list.id}
              list={list}
              maxHeight={place.maxHeight}
              style={[styles.floating, {top: place.top, bottom: place.bottom, right: place.right, width: place.width, maxHeight: place.maxHeight}]}
              onPick={i => {
                setList(null);
                list.pick(i);
              }}
            />
          </>
        ) : null}
      </View>
    </HostContext.Provider>
  );
}

/** A drop-down: the chosen value and ▾. `name` is the row's name, for the reader of the screen. */
export function DropDown<T>({name, value, choices, onChange}: {name: string; value: T; choices: DropDownChoice<T>[]; onChange: (value: T) => void}): React.JSX.Element {
  const host = useContext(HostContext);
  const id = useRef(0);
  if (id.current === 0) {
    id.current = nextId++;
  }
  const control = useRef<View>(null);
  const [inline, setInline] = useState(false);
  const chosen = choices.findIndex(c => c.value === value);
  const list: OpenList = {id: id.current, labels: choices.map(c => c.label), chosen, pick: i => onChange(choices[i].value), at: null};
  const open = host ? host.openId === id.current : inline;
  const press = async () => {
    if (!host) {
      setInline(!inline);
      return;
    }
    if (open) {
      host.close();
      return;
    }
    const [at, origin] = await Promise.all([measure(control.current), host.origin()]);
    host.open({...list, at: at ? {...at, x: at.x - (origin?.x ?? 0), y: at.y - (origin?.y ?? 0)} : null});
  };
  return (
    <View>
      <Pressable ref={control} accessibilityLabel={name} style={[styles.control, open && styles.controlOpen]} onPress={press}>
        <Text style={styles.value} numberOfLines={1}>
          {chosen >= 0 ? choices[chosen].label : ''}
        </Text>
        <Text style={styles.arrow}>▾</Text>
      </Pressable>
      {!host && inline ? (
        <ChoiceList
          list={list}
          onPick={i => {
            setInline(false);
            list.pick(i);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {flex: 1},
  control: {minHeight: 52, minWidth: 160, borderWidth: LINE, borderColor: '#000000', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12},
  // Thicker than a line: it is what shows which box the open list belongs to.
  controlOpen: {borderWidth: 2},
  value: {fontSize: 21, color: '#000000', flexShrink: 1},
  arrow: {fontSize: 21, color: '#000000'},
  list: {borderWidth: LINE, borderColor: '#000000', borderRadius: LIST_CORNER, overflow: 'hidden', backgroundColor: '#ffffff', minWidth: LIST_MIN_WIDTH},
  floating: {position: 'absolute'},
  listEnd: {paddingBottom: MORE_BELOW_HEIGHT},
  // The same bar as under the other lists that scroll (TASK-0177).
  moreBelow: {position: 'absolute', left: 0, right: 0, bottom: 0, height: MORE_BELOW_HEIGHT, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff', borderTopWidth: 2 * LINE, borderTopColor: '#000000'},
  moreBelowText: {fontSize: 20, fontWeight: '600', color: '#000000'},
  choice: {height: CHOICE_HEIGHT, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: LINE, borderBottomColor: '#000000', borderStyle: 'dotted'},
  // The line lies between two lines of the list, so there is none under the last.
  lastChoice: {borderBottomWidth: 0},
  choiceText: {fontSize: 21, color: '#000000'},
  tick: {width: LIST_TICK_SIZE, height: LIST_TICK_SIZE, borderRadius: LIST_TICK_SIZE / 2, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center'},
  // The ✓ is a mark sized to its circle, not text.
  tickText: {fontSize: 22, fontWeight: '700', color: '#ffffff'},
});
