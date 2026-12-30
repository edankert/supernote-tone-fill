/**
 * Room at the end of a list for the on-screen keyboard (TASK-0168): on a smaller Supernote the keyboard can lie over the
 * number that is typed, so the list gets as much room as the keyboard is high and the number can be scrolled into sight.
 * It goes by the keyboard the tablet reports, never by the model. It has no device calls.
 * @format
 */
import React, {useEffect, useState} from 'react';
import {Keyboard, View} from 'react-native';

export function KeyboardRoom(): React.JSX.Element | null {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', e => setHeight(e.endCoordinates.height));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return height > 0 ? <View testID="keyboard-room" style={{height}} /> : null;
}
