/**
 * Plugin entry: registers the UI and the two buttons.
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_DRAW, BUTTON_GUIDES} from './src/buttons';

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();

const icon = Image.resolveAssetSource(require('./assets/icon.png')).uri;

// Toolbar button in NOTE and DOC: opens the screen that draws a one-point fan.
PluginManager.registerButton(1, ['NOTE', 'DOC'], {
  id: BUTTON_DRAW,
  name: 'Perspective',
  icon,
  showType: 1,
});

// Lasso toolbar button, enabled when the selection holds geometric shapes (type 5), with or without handwriting
// (type 0): it reads only the shapes as marks and draws perspective guides. Handwriting is allowed because a lasso
// around the marks on a busy page often catches a stray sketch stroke (ISS-0002, TASK-0047).
PluginManager.registerButton(2, ['NOTE', 'DOC'], {
  id: BUTTON_GUIDES,
  name: 'Draw guides',
  icon,
  editDataTypes: [0, 5],
  showType: 1,
});
