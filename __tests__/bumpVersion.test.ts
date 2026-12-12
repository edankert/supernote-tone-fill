const {nextVersion} = require('../scripts/bump-version');

describe('nextVersion', () => {
  it('raises the last number and the code by one when no version is requested', () => {
    expect(nextVersion('0.0.29', '29', undefined)).toEqual({versionName: '0.0.30', versionCode: '30'});
    expect(nextVersion('1.2.3', '40', '')).toEqual({versionName: '1.2.4', versionCode: '41'});
  });

  it('sets the requested version name and still raises the code by one', () => {
    expect(nextVersion('0.0.30', '30', '1.0.0')).toEqual({versionName: '1.0.0', versionCode: '31'});
  });

  it('accepts the same version as the current one', () => {
    expect(nextVersion('1.0.0', '31', '1.0.0')).toEqual({versionName: '1.0.0', versionCode: '32'});
  });

  it('refuses a version lower than the current one', () => {
    expect(() => nextVersion('1.0.1', '32', '1.0.0')).toThrow(/lower/);
    expect(() => nextVersion('0.10.0', '10', '0.9.9')).toThrow(/lower/);
  });

  it('refuses a version that is not like 1.2.3', () => {
    expect(() => nextVersion('0.0.1', '1', 'one')).toThrow(/PLUGIN_VERSION/);
    expect(() => nextVersion('0.0.1', '1', '1.0.')).toThrow(/PLUGIN_VERSION/);
  });
});
