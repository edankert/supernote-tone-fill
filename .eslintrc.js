module.exports = {
  root: true,
  extends: '@react-native',
  // Only the plugin's own code is checked: the cockpit scripts and the Android and build output are not ours to lint here.
  ignorePatterns: ['tools/', 'android/', 'build/', 'ios/', 'node_modules/'],
};
