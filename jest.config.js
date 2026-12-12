module.exports = {
  preset: 'react-native',
  // tools/ holds the project-os template's own scripts and tests, not app code.
  testPathIgnorePatterns: ['/node_modules/', '/tools/'],
};
