/**
 * Plugin entry: registers the screen and the two lasso buttons, "Shape tone" and "Edge tone", each with a picture of its
 * own.
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_EDGE_TONE, BUTTON_TONE_FILL, REMOVED_BUTTON_ID} from './src/buttons';
import {logLine} from './src/supernote';
import {CODE_LOADED_AT, loadLine} from './src/plan';

// The first line in the device log each time the Supernote loads the plugin's code. Its id is the load time in ms, and
// each opening's line names it, so the log shows whether the code was loaded again between two openings.
logLine(loadLine(CODE_LOADED_AT));

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();

// Builds up to 0.1.11 registered a third lasso item with id 101. The plugin API documents no rule on whether a Supernote
// keeps a button from an earlier build, so the old one is unregistered each time the code loads, and the answer goes to
// the device log. The call may refuse an id that is not registered; that is logged too.
const unregistered = answer => logLine('unregister button ' + REMOVED_BUTTON_ID + ' (Repeat tone): ' + answer);
const failed = e => unregistered('failed, ' + (e && e.message ? e.message : String(e)));
try {
  PluginManager.unregisterButton(REMOVED_BUTTON_ID).then(ok => unregistered(String(ok)), failed);
} catch (e) {
  failed(e);
}

// The "Shape tone" item in the lasso menu, in notes only: a closed outline filled with slanted lines. It shows when the
// selection holds handwriting (type 0) or straight lines and shapes (type 5), the lines an outline is drawn with.
PluginManager.registerButton(2, ['NOTE'], {
  id: BUTTON_TONE_FILL,
  name: 'Shape tone',
  icon: Image.resolveAssetSource(require('./assets/icon-tone-fill.png')).uri,
  editDataTypes: [0, 5],
  showType: 1,
});

// The "Edge tone" item, shown with "Shape tone": a bent line with short strokes along one side. It puts tone in a band
// beside the lassoed lines; the lines need not be closed.
PluginManager.registerButton(2, ['NOTE'], {
  id: BUTTON_EDGE_TONE,
  name: 'Edge tone',
  icon: Image.resolveAssetSource(require('./assets/icon-edge-tone.png')).uri,
  editDataTypes: [0, 5],
  showType: 1,
});
