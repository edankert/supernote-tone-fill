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
  {path: 'src/Look.tsx', sha256: 'c05dad49e1c3b254ad5d63558ef0e6da9b8f881d423cae09761f9e26d0d357af'},
  {path: 'src/DropDown.tsx', sha256: '4c39c74cee799566c5549c0e83db4204eb6f782350db1dea35b1b74d26a95292'},
  {path: 'src/geometry.ts', sha256: '0af5d79f4831abf03ba0bd9cbe7f656061cd20516e61513caa45959ec13caf0f'},
  {path: 'src/ListWindow.tsx', sha256: '574d55b95a4f685f20bbc20900993bbb1b2b3ee263be23506cded489aaf4549d'},
  {path: 'src/KeyboardRoom.tsx', sha256: 'e67b549923de3d8e949177a91c82adf8fcf08fd0bf578f7b8a0dd462714d488f'},
  {path: 'src/HelpPage.tsx', sha256: 'c9012f45c54161943bf948be594008f98c6212b100d852d73f2e8a1b2a413b65'},
  {path: '__tests__/look.test.tsx', sha256: '428234e7b3251f8c618e2ab00e296dc76ff8ccf144a5eca899a94f3100b133dc'},
  {path: '__tests__/dropDown.test.tsx', sha256: '923465e7922db8e77637d9fedc400fcc127308117c062cd0490f8dbd024fbe3f'},
];

describe('the files shared with other plugins', () => {
  for (const {path, sha256} of COPIES) {
    it(`${path} is the copy that was made`, () => {
      const now = createHash('sha256').update(readFileSync(join(__dirname, '..', path))).digest('hex');
      expect({path, sha256: now}).toEqual({path, sha256});
    });
  }
});
