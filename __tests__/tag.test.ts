import {OLD_TONE_TAG, isOldToneTag, isOtherPluginTag, newFillId, readTag, writeTag} from '../src/tag';

describe('the tag a mark carries (TASK-0045)', () => {
  it('writes tf1, the fill id and the part, and reads them back', () => {
    for (const part of ['shape', 'edge', 'background']) {
      const text = writeTag({fillId: 'k3x9a2', part});
      expect(text).toBe('tf1|k3x9a2|' + part);
      expect(readTag(text)).toEqual({fillId: 'k3x9a2', part});
    }
  });

  it('refuses to write an id that is not six characters of 0-9a-z, or a part that is empty or holds "|"', () => {
    expect(() => writeTag({fillId: 'K3X9A2', part: 'edge'})).toThrow();
    expect(() => writeTag({fillId: 'abc', part: 'edge'})).toThrow();
    expect(() => writeTag({fillId: 'k3x9a2', part: ''})).toThrow();
    expect(() => writeTag({fillId: 'k3x9a2', part: 'a|b'})).toThrow();
  });

  it('reads the old text, an empty or foreign text and another plugin\'s tag as no tag', () => {
    for (const text of [OLD_TONE_TAG, '', 'hello', 'tf1|', 'tf1|k3x9a2', 'tf1|k3x9a2|', 'tf1|k3x9|edge', 'tf2|k3x9a2|edge', 'fg1|k3x9a2|ball', undefined, null, 5, {}]) {
      expect(readTag(text)).toBeNull();
    }
  });

  it('knows the old text, and another plugin\'s tag by the shared form', () => {
    expect(isOldToneTag('tone-fill')).toBe(true);
    expect(isOldToneTag('tone-fill ')).toBe(false);
    expect(isOtherPluginTag('fg1|k3x9a2|ball')).toBe(true);
    expect(isOtherPluginTag('pg1|k3x9a2|grid|h;x=1')).toBe(true);
    for (const text of ['tf1|k3x9a2|edge', 'tone-fill', '', 'fg1|short|ball', 'fg1|k3x9a2|', 'plain note', undefined, 4]) {
      expect(isOtherPluginTag(text)).toBe(false);
    }
  });

  it('makes six-character ids from the time and a random number', () => {
    const id = newFillId(1_766_000_000_000, 0.5);
    expect(id).toMatch(/^[0-9a-z]{6}$/);
    expect(newFillId(1_766_000_000_000, 0.5)).toBe(id);
    expect(newFillId(1_766_000_000_001, 0.5)).not.toBe(id);
    expect(newFillId(0, 0)).toBe('000000');
    expect(newFillId(NaN, 2)).toMatch(/^[0-9a-z]{6}$/);
  });
});
