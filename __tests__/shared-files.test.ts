/**
 * The files shared with other plugins, kept as copies (TASK-0092, TASK-0093). Each has its hash written here, so a test
 * fails when someone edits a copy in this repo. Change a shared file where it is written first, copy it here again and
 * write the new hash.
 *
 * Two copies differ from the shared file on purpose:
 * - src/ListWindow.tsx: its opening comment names no other plugin, because in this repo only the notes under docs/ do.
 * - __tests__/look.test.tsx: the check of a component that this plugin does not have is left out.
 */
import {createHash} from 'crypto';
import {readFileSync} from 'fs';
import {join} from 'path';

const COPIES: {path: string; sha256: string}[] = [
  {path: 'src/Look.tsx', sha256: '021bc0434cbc9d677c086580fee8a99f805c240037e73ba02bdc6a2cd3cba86e'},
  {path: 'src/DropDown.tsx', sha256: 'bfd53c35332770d25b96b2a1edbc90dba303269b8d741fa3531ee8bda54d9cf5'},
  {path: 'src/geometry.ts', sha256: '0af5d79f4831abf03ba0bd9cbe7f656061cd20516e61513caa45959ec13caf0f'},
  {path: 'src/ListWindow.tsx', sha256: '88b1a56d19e7702a131b60dbcf577aa15a3a6d0a2aa59ab3e2c0ab5b972587ce'},
  {path: 'src/HelpPage.tsx', sha256: 'c9012f45c54161943bf948be594008f98c6212b100d852d73f2e8a1b2a413b65'},
  {path: '__tests__/look.test.tsx', sha256: 'c70d4c80e7ad962eb158a732fb46ef9291f0839c3e91be1da3e750b283d8cca7'},
  {path: '__tests__/dropDown.test.tsx', sha256: 'ce727acbf6174dad193c1be90a44934e6dcd3e2ef84a49facbdee99f23abfb0a'},
];

describe('the files shared with other plugins', () => {
  for (const {path, sha256} of COPIES) {
    it(`${path} is the copy that was made`, () => {
      const now = createHash('sha256').update(readFileSync(join(__dirname, '..', path))).digest('hex');
      expect({path, sha256: now}).toEqual({path, sha256});
    });
  }
});
