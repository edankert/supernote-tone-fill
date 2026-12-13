/**
 * Plugin entry: registers the screen and the three lasso buttons, "Tone fill", "Repeat tone" and "Edge tone".
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_EDGE_TONE, BUTTON_REPEAT_TONE, BUTTON_TONE_FILL} from './src/buttons';

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();

const icon = Image.resolveAssetSource(require('./assets/icon.png')).uri;

// The "Tone fill" item in the lasso menu, in notes only. It shows when the selection holds handwriting (type 0) or
// straight lines and shapes (type 5), the lines an outline is drawn with.
PluginManager.registerButton(2, ['NOTE'], {
  id: BUTTON_TONE_FILL,
  name: 'Tone fill',
  icon,
  editDataTypes: [0, 5],
  showType: 1,
});

// The "Repeat tone" item, shown with "Tone fill". It repeats Tone fill or Edge tone, whichever was used last, with the
// last picked tone, and shows no settings, only a page with the progress bar: the SDK has no screen smaller than the full
// one (showType 1), and a fill can take half a minute.
PluginManager.registerButton(2, ['NOTE'], {
  id: BUTTON_REPEAT_TONE,
  name: 'Repeat tone',
  icon,
  editDataTypes: [0, 5],
  showType: 1,
});

// The "Edge tone" item, shown with the other two. It puts tone in a band beside the lassoed lines, on the side an arrow
// points to; the lines need not be closed.
PluginManager.registerButton(2, ['NOTE'], {
  id: BUTTON_EDGE_TONE,
  name: 'Edge tone',
  icon,
  editDataTypes: [0, 5],
  showType: 1,
});
