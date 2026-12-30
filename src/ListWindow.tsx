/**
 * The scrolling list of every page of the plugin, with its "▼ More below" bar (TASK-0038, TASK-0065). The file is shared
 * with other plugins; only this comment differs. The rule is REF-0009 in supernote-plugins-common, "The rule: on a smaller
 * screen a page may scroll". It imports only `react`, `react-native` and files the plugins share (`Look.tsx` and
 * `geometry.ts`), so `HelpPage.tsx` and it can be copied together.
 */
import React, {useEffect, useRef, useState} from 'react';
import {ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import {BLACK, LINE, MARGIN, WHITE} from './Look';
import {MORE_BELOW_HEIGHT, showsMoreBelow} from './geometry';

/** How long a list waits after a new height before it takes the window's and the content's height as both in. */
const SIZES_IN_MS = 100;

/**
 * A scrolling list that fills the space it is given. While part of a row lies below its lower edge, the bar
 * "▼ More below" shows at its foot, under a line across the screen, so the bar reads as the edge of the list and not as a
 * label on a row. The list has empty room as high as the bar under its last row: at the end nothing lies in the bar's place.
 *
 * A list forgets its offset when it leaves the screen. A caller that wants it back keeps a number in `place`: the list
 * writes its offset there, and a list mounted with it goes back there without a glide, once. That is at the first moment
 * the window's height and the height of rows are both known, or at the new end when the kept offset is past it. So give
 * such a list all its rows at once: rows that come in a later step cannot be gone back to.
 */
export function ListWindow({children, place}: {children: React.ReactNode; place?: React.MutableRefObject<number>}): React.JSX.Element {
  const list = useRef<ScrollView>(null);
  const sizes = useRef({content: 0, window: 0, y: 0});
  /** False while a kept offset waits to be gone back to. Until then the scroll events say nothing about the user. */
  const back = useRef(!place || place.current <= 0);
  const calm = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(calm.current), []);
  const [more, setMore] = useState(false);
  const update = () => setMore(showsMoreBelow(sizes.current.content, sizes.current.window, sizes.current.y));
  const moveTo = (y: number) => {
    sizes.current.y = y;
    if (place) {
      place.current = y;
    }
    update();
  };
  /** The furthest the list can be scrolled; the content height holds the empty room under the last row. */
  const end = () => Math.max(0, sizes.current.content - sizes.current.window);
  /** After a new height of the window or of the content. */
  const resized = () => {
    const {content, window} = sizes.current;
    update();
    if (window <= 0 || content <= 0) {
      return;
    }
    if (!back.current) {
      // Only the empty room: the rows are not laid out yet.
      if (content <= MORE_BELOW_HEIGHT) {
        return;
      }
      back.current = true;
      const y = Math.min(place!.current, end());
      list.current?.scrollTo({x: 0, y, animated: false});
      // Android may send no scroll event for this.
      moveTo(y);
      return;
    }
    // A list that got shorter stands at its new end, which Android sees to itself. The two heights come one after the
    // other after a turn of the tablet, in either order, so the offset is lowered only when no more heights come in:
    // the end worked out from an old and a new height could be too low.
    clearTimeout(calm.current);
    calm.current = setTimeout(() => {
      if (sizes.current.y > end()) {
        moveTo(end());
      }
    }, SIZES_IN_MS);
  };
  /**
   * A scroll event, and the end of a drag or of a glide: Android sends no last scroll event when a list stops, so the
   * position is read there too.
   */
  const scrolled = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (back.current) {
      moveTo(e.nativeEvent.contentOffset.y);
    }
  };
  return (
    <View style={styles.scroll}>
      <ScrollView
        ref={list}
        style={styles.scroll}
        contentContainerStyle={styles.listEnd}
        scrollEventThrottle={100}
        onScrollEndDrag={scrolled}
        onMomentumScrollEnd={scrolled}
        onLayout={e => {
          sizes.current.window = e.nativeEvent.layout.height;
          resized();
        }}
        onContentSizeChange={(_w, h) => {
          sizes.current.content = h;
          resized();
        }}
        onScroll={scrolled}>
        {children}
      </ScrollView>
      {more && (
        <View style={styles.moreBelow} pointerEvents="none">
          <Text style={styles.moreBelowText}>▼ More below</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {flex: 1},
  /**
   * The bar at the foot of the list. Its line runs across the whole screen and is twice as thick as the rows' own lines,
   * which stop at the side margin.
   */
  moreBelow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: MORE_BELOW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: MARGIN,
    backgroundColor: WHITE,
    borderTopWidth: 2 * LINE,
    borderTopColor: BLACK,
  },
  /** Empty room under the last row, as high as the bar, so at the end of the list the bar never lies over a row. */
  listEnd: {paddingBottom: MORE_BELOW_HEIGHT},
  moreBelowText: {fontSize: 20, fontWeight: '600', color: BLACK},
});
