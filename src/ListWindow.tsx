/**
 * The scrolling list of every page of the plugin, with its "▼ More below" bar (TASK-0038, TASK-0065). The file is shared
 * with other plugins; only this comment differs. The rule is REF-0009 in supernote-plugins-common, "The rule: on a smaller
 * screen a page may scroll". It imports only `react`, `react-native` and files the plugins share (`Look.tsx` and
 * `geometry.ts`), so `HelpPage.tsx` and it can be copied together.
 */
import React, {useRef, useState} from 'react';
import {ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import {BLACK, LINE, MARGIN, WHITE} from './Look';
import {MORE_BELOW_HEIGHT, showsMoreBelow} from './geometry';

/**
 * A scrolling list that fills the space it is given. While part of a row lies below its lower edge, the bar
 * "▼ More below" shows at its foot, under a line across the screen, so the bar reads as the edge of the list and not as a
 * label on a row. The list has empty room as high as the bar under its last row: at the end nothing lies in the bar's place.
 */
export function ListWindow({children}: {children: React.ReactNode}): React.JSX.Element {
  const sizes = useRef({content: 0, window: 0, y: 0});
  const [more, setMore] = useState(false);
  const update = () => setMore(showsMoreBelow(sizes.current.content, sizes.current.window, sizes.current.y));
  /** The end of a drag or of a glide. Android sends no last scroll event when a list stops, so the position is read here too. */
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    sizes.current.y = e.nativeEvent.contentOffset.y;
    update();
  };
  return (
    <View style={styles.scroll}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.listEnd}
        scrollEventThrottle={100}
        onScrollEndDrag={settle}
        onMomentumScrollEnd={settle}
        onLayout={e => {
          sizes.current.window = e.nativeEvent.layout.height;
          update();
        }}
        onContentSizeChange={(_w, h) => {
          sizes.current.content = h;
          update();
        }}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          sizes.current.y = e.nativeEvent.contentOffset.y;
          update();
        }}>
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
