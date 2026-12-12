#!/usr/bin/env node
/**
 * Raises the plugin version before each build. Run by `npm run build:plugin`.
 * - PluginConfig.json versionCode: +1 (the device uses it to recognise an update).
 * - PluginConfig.json versionName: last number +1 (the version a person sees), e.g. 0.0.4 -> 0.0.5.
 * - package.json version: set to the new versionName, so both files agree.
 *
 * To build an exact version name (for a release), set PLUGIN_VERSION: `PLUGIN_VERSION=1.0.0 npm run build:plugin`.
 * Then versionName becomes that value (it must look like 1.2.3 and may not be lower than the current one),
 * and versionCode still rises by one. An environment variable is used because `npm run build:plugin -- 1.0.0`
 * would hand the argument to buildPlugin.sh, not to this script.
 */
const fs = require('fs');
const path = require('path');

/** "1.2.3" as [1, 2, 3]; throws with `what` in the message when it is not whole numbers joined by dots. */
function parseVersion(text, what) {
  const parts = String(text).split('.').map(n => (/^\d+$/.test(n) ? parseInt(n, 10) : NaN));
  if (parts.length === 0 || parts.some(n => !Number.isInteger(n))) {
    throw new Error(`${what} is not like 1.2.3: ${text}`);
  }
  return parts;
}

/** -1, 0 or 1 as version `a` is lower than, equal to or higher than `b` (missing parts count as 0). */
function compareVersions(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) {
      return d < 0 ? -1 : 1;
    }
  }
  return 0;
}

/**
 * The next version. `requested` is the PLUGIN_VERSION value (undefined or '' for the usual raise by one).
 * Returns {versionName, versionCode} as strings, ready for PluginConfig.json.
 */
function nextVersion(currentName, currentCode, requested) {
  const oldCode = parseInt(currentCode, 10);
  if (!Number.isInteger(oldCode)) {
    throw new Error(`PluginConfig.json versionCode is not a whole number: ${currentCode}`);
  }
  const parts = parseVersion(currentName, 'PluginConfig.json versionName');
  let versionName;
  if (requested) {
    const wanted = parseVersion(requested, 'PLUGIN_VERSION');
    if (compareVersions(wanted, parts) < 0) {
      throw new Error(`PLUGIN_VERSION ${requested} is lower than the current version ${currentName}`);
    }
    versionName = wanted.join('.');
  } else {
    parts[parts.length - 1] += 1;
    versionName = parts.join('.');
  }
  return {versionName, versionCode: String(oldCode + 1)};
}

function main() {
  const root = path.join(__dirname, '..');
  const cfgPath = path.join(root, 'PluginConfig.json');
  const pkgPath = path.join(root, 'package.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const oldName = cfg.versionName;
  const oldCode = cfg.versionCode;
  const next = nextVersion(oldName, oldCode, process.env.PLUGIN_VERSION);
  cfg.versionCode = next.versionCode;
  cfg.versionName = next.versionName;
  pkg.version = cfg.versionName;
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  console.log(`Plugin version ${oldName} (code ${oldCode}) -> ${cfg.versionName} (code ${cfg.versionCode})`);
}

if (require.main === module) {
  main();
}

module.exports = {nextVersion, compareVersions, parseVersion};
