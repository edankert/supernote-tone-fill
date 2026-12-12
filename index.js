/**
 * Plugin entry: registers the screen and the one lasso button.
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_TONE_FILL} from './src/buttons';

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
