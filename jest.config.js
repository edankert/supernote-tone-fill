module.exports = {
  preset: 'react-native',
  // sn-plugin-lib ships TypeScript, and held-element.test.ts runs its own check of an element.
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|sn-plugin-lib)/)'],
  // tools/ holds the project-os template's own scripts and tests, not app code.
  testPathIgnorePatterns: ['/node_modules/', '/tools/'],
};
