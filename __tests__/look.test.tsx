/** The shared look (FEAT-0021): the title bar, the round ✓, the tick box and the status band of `src/Look.tsx`. */
import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';
import {BAND_HEIGHT, StatusBand, Tick, TickBox, TitleBar, bandHeight} from '../src/Look';

let tree: TestRenderer.ReactTestRenderer;
const show = (el: React.JSX.Element) =>
  act(() => {
    tree = TestRenderer.create(el);
  });
afterEach(() => act(() => tree.unmount()));

const flat = (n: TestRenderer.ReactTestInstance) => StyleSheet.flatten(n.props.style) ?? {};
const button = (label: string) => tree.root.findAllByType(Pressable).find(p => p.props.accessibilityLabel === label);
const textsIn = (n: TestRenderer.ReactTestInstance) => n.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const textNode = (words: string) => tree.root.findAllByType(Text).find(t => t.props.children === words)!;
const bar = () => tree.root.findAllByType(View)[0];

describe('the title bar of a page that does the work', () => {
  const onLeave = jest.fn();
  const onDraw = jest.fn();
  const work = (on: boolean) => <TitleBar title="A Page" leave={{label: 'Cancel', on, onPress: onLeave}} action={{label: 'Draw', on, onPress: onDraw}} />;

  it('is black and 72 high, with the title bold, 21, white, on one line and at most 45% wide', () => {
    show(work(true));
    expect(flat(bar())).toMatchObject({height: 72, backgroundColor: '#000000'});
    expect(flat(bar()).borderBottomWidth).toBeUndefined();
    const title = textNode('A Page');
    expect(flat(title)).toMatchObject({fontSize: 21, fontWeight: '700', color: '#ffffff', maxWidth: '45%'});
    expect(title.props.numberOfLines).toBe(1);
    expect(flat(title.parent!.parent!)).toMatchObject({position: 'absolute', left: 0, right: 0, alignItems: 'center'});
  });

  it('has the two words 18.6, regular and white, each 30 from the side with the whole height of the bar to tap', () => {
    show(work(true));
    for (const label of ['Cancel', 'Draw']) {
      const word = button(label)!;
      expect(flat(word)).toMatchObject({height: 72, paddingHorizontal: 30});
      expect(flat(textNode(label))).toMatchObject({fontSize: 18.6, color: '#ffffff'});
      expect(flat(textNode(label)).fontWeight).toBeUndefined();
      expect(word.props.disabled).toBe(false);
    }
    act(() => button('Cancel')!.props.onPress());
    act(() => button('Draw')!.props.onPress());
    expect([onLeave.mock.calls.length, onDraw.mock.calls.length]).toEqual([1, 1]);
    expect(button('Back')).toBeUndefined();
  });

  it('shows a word that is off in #999999 and takes no tap', () => {
    show(work(false));
    for (const label of ['Cancel', 'Draw']) {
      expect(button(label)!.props.disabled).toBe(true);
      expect(flat(textNode(label)).color).toBe('#999999');
    }
  });

  it('may have no word at the right', () => {
    show(<TitleBar title="A Page" leave={{label: 'Cancel', on: true, onPress: () => {}}} />);
    expect(tree.root.findAllByType(Pressable).map(p => p.props.accessibilityLabel)).toEqual(['Cancel']);
  });
});

describe('the title bar of a page behind a row', () => {
  const onBack = jest.fn();

  it('is white with a line of 1 under it and black text, and has nothing at the right', () => {
    show(<TitleBar title="A Page" onBack={onBack} leave={{label: 'Cancel', on: true, onPress: () => {}}} />);
    expect(flat(bar())).toMatchObject({height: 72, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#000000'});
    expect(flat(textNode('A Page'))).toMatchObject({color: '#000000', fontSize: 21, fontWeight: '700'});
    expect(tree.root.findAllByType(Pressable).map(p => p.props.accessibilityLabel)).toEqual(['Back']);
  });

  it('draws ‹ as a square of 18 with two black sides of 2, turned 45 degrees, its tip at the margin of 30', () => {
    show(<TitleBar title="A Page" onBack={onBack} />);
    const back = button('Back')!;
    expect(textsIn(back)).toEqual([]);
    expect(textsIn(tree.root).join('')).not.toContain('‹');
    const style = flat(back.findAll(n => n.type === View && n.props.testID === 'back-icon')[0]);
    expect(style).toMatchObject({width: 18, height: 18, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: '#000000', transform: [{rotate: '45deg'}]});
    expect([style.borderTopWidth, style.borderRightWidth, style.borderWidth]).toEqual([undefined, undefined, undefined]);
    // The turned corner reaches about 4 left of the square's box.
    expect(flat(back)).toMatchObject({height: 72, paddingLeft: 34});
    act(() => back.props.onPress());
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe('the ticks', () => {
  it('the round ✓ is a black disc of 36 with a white ✓', () => {
    show(<Tick />);
    expect(flat(tree.root.findAllByType(View)[0])).toMatchObject({width: 36, height: 36, borderRadius: 18, backgroundColor: '#000000'});
    expect(textsIn(tree.root)).toEqual(['✓']);
    expect(flat(textNode('✓')).color).toBe('#ffffff');
  });

  it('a ticked box is a black square of 25 with a white ✓', () => {
    show(<TickBox ticked />);
    const box = tree.root.findAll(n => n.type === View && n.props.testID === 'tick-box')[0];
    expect(flat(box)).toMatchObject({width: 25, height: 25, backgroundColor: '#000000', borderWidth: 1});
    expect(flat(box).borderRadius).toBeUndefined();
    expect(textsIn(box)).toEqual(['✓']);
    expect(flat(textNode('✓')).color).toBe('#ffffff');
  });

  it('an unticked box is empty, with a black border of 1', () => {
    show(<TickBox ticked={false} />);
    const box = tree.root.findAll(n => n.type === View && n.props.testID === 'tick-box')[0];
    expect(flat(box)).toMatchObject({width: 25, height: 25, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#000000'});
    expect(textsIn(box)).toEqual([]);
  });
});

describe('the status band', () => {
  const band = () => tree.root.findAll(n => n.type === View && n.props.testID === 'status-band')[0];

  it('is at least two lines high with the margin of 30 and its text 19', () => {
    show(<StatusBand text="Found 1 vanishing point." />);
    expect(flat(band())).toMatchObject({minHeight: 73, paddingHorizontal: 30, backgroundColor: '#ffffff'});
    expect(flat(band()).height).toBeUndefined();
    expect(flat(textNode('Found 1 vanishing point.'))).toMatchObject({fontSize: 19, lineHeight: 26, color: '#000000'});
  });

  it('has a black line of 1 under it, over the whole width', () => {
    show(<StatusBand text="Found 1 vanishing point." />);
    expect(flat(band())).toMatchObject({borderBottomWidth: 1, borderBottomColor: '#000000'});
    expect([flat(band()).width, flat(band()).marginHorizontal, flat(band()).margin]).toEqual([undefined, undefined, undefined]);
  });

  it('has no line limit for a long message, so it grows and cuts nothing off', () => {
    const long = 'A message of more than one line. '.repeat(10);
    show(<StatusBand text={long} />);
    expect(textNode(long).props.numberOfLines).toBeUndefined();
    expect([flat(band()).height, flat(band()).maxHeight]).toEqual([undefined, undefined]);
  });

  it('with squares keeps its least height, the step on one line at the left and the squares at the right', () => {
    show(<StatusBand text="Drawing 24 guides" squares="■□" />);
    expect(flat(band())).toMatchObject({minHeight: 73, borderBottomWidth: 1, borderBottomColor: '#000000'});
    expect(textsIn(band())).toEqual(['Drawing 24 guides', '■□']);
    expect(textNode('Drawing 24 guides').props.numberOfLines).toBe(1);
    expect(flat(textNode('Drawing 24 guides')).flex).toBe(1);
  });

  it('gives 47 as the least height for one line and 73 for two, which is the usual one', () => {
    expect([bandHeight(1), bandHeight(2), BAND_HEIGHT]).toEqual([47, 73, 73]);
  });

  it.each([
    ['a message', <StatusBand text="Found 1 vanishing point." onHelp={() => {}} />],
    ['a warning', <StatusBand text="" warning="Undo will not work for this Draw." />],
    ['the progress squares', <StatusBand text="Drawing 24 guides" squares="■□" />],
  ])('is at least 73 high without `lines` for %s, with everything still at the top', (_, element) => {
    show(element);
    expect(flat(band())).toMatchObject({minHeight: 73});
    expect([flat(band()).height, flat(band()).maxHeight, flat(band()).justifyContent]).toEqual([undefined, undefined, undefined]);
  });

  it.each([
    ['a message', <StatusBand text="Found 1 vanishing point." lines={1} />],
    ['the progress squares', <StatusBand text="Drawing 24 guides" squares="■□" lines={1} />],
  ])('is at least 47 high with `lines` of 1 for %s', (_, element) => {
    show(element);
    expect(flat(band())).toMatchObject({minHeight: 47});
  });

  it('cuts nothing off a message of more than two lines', () => {
    const long = 'A message of more than two lines. '.repeat(10);
    show(<StatusBand text={long} />);
    expect(textNode(long).props.numberOfLines).toBeUndefined();
    expect([flat(band()).height, flat(band()).maxHeight]).toEqual([undefined, undefined]);
  });

  it('shows a warning bold behind a black triangle with "!", on one line and with no other text', () => {
    show(<StatusBand text="" warning="Undo will not work for this Draw." />);
    const sign = band().findAll(n => n.type === View && n.props.testID === 'warning-sign')[0];
    const shape = band().findAll(n => n.type === View && n.props.testID === 'warning-shape')[0];
    expect(sign.props.accessibilityLabel).toBe('Warning');
    expect(flat(sign)).toMatchObject({width: 26, height: 23});
    expect(flat(shape)).toMatchObject({width: 0, height: 0, borderBottomWidth: 23, borderBottomColor: '#000000', borderLeftColor: 'transparent', borderRightColor: 'transparent'});
    expect(flat(textNode('!'))).toMatchObject({color: '#ffffff', fontWeight: '700'});
    expect(textNode('!').props.allowFontScaling).toBe(false);
    expect(flat(textNode('Undo will not work for this Draw.'))).toMatchObject({fontSize: 19, lineHeight: 26, fontWeight: '700', color: '#000000'});
    expect(textNode('Undo will not work for this Draw.').props.numberOfLines).toBeUndefined();
    expect(textsIn(band())).toEqual(['!', 'Undo will not work for this Draw.']);
    // The sign and its room above fit in one line of 26, so the band keeps its least height.
    expect((flat(sign).marginTop as number) + 23).toBeLessThanOrEqual(26);
    expect(flat(band()).minHeight).toBe(73);
  });

  it('puts another message under the warning, regular, and the "?" beside them', () => {
    const onHelp = jest.fn();
    show(<StatusBand text="This border cannot move." warning="Undo will not work for this Draw." onHelp={onHelp} />);
    expect(textsIn(band())).toEqual(['!', 'Undo will not work for this Draw.', 'This border cannot move.', '?']);
    expect(flat(textNode('This border cannot move.')).fontWeight).toBeUndefined();
    act(() => button('Help')!.props.onPress());
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('shows no sign without a warning, and only the progress while squares show', () => {
    const signs = () => band().findAll(n => n.type === View && n.props.testID === 'warning-sign').length;
    show(<StatusBand text="Found 1 vanishing point." />);
    expect(signs()).toBe(0);
    expect(flat(textNode('Found 1 vanishing point.')).fontWeight).toBeUndefined();
    act(() => tree.update(<StatusBand text="Found 1 vanishing point." warning="" />));
    expect(signs()).toBe(0);
    act(() => tree.update(<StatusBand text="Drawing 24 guides" squares="■□" warning="Undo will not work for this Draw." />));
    expect(signs()).toBe(0);
    expect(textsIn(band())).toEqual(['Drawing 24 guides', '■□']);
  });
});
