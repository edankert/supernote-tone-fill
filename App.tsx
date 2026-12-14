/**
 * The Tone Fill screen, opened from the "Tone fill", "Repeat tone" and "Edge tone" items in the lasso menu.
 * It reads the lassoed lines. "Tone fill" shows one row per setting and fills the inside of the outline on "Fill".
 * "Edge tone" shows its own rows (Shadow, which opens the Shadow page; no Fade or Inner shapes) and puts tone in a band
 * beside the lines.
 * "Repeat tone" shows a small page with the progress bar and repeats the screen used last with its last picked tone.
 * @format
 */

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {PixelRatio, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {
  ANGLE_CHOICES,
  BOUNDARY_CHOICES,
  CLOSE_GAPS_CHOICES,
  CORE_CHOICES,
  DENSITY_MAX,
  EDGE_PATTERN_CHOICES,
  EDGE_REPEAT_ROW_NAME,
  EDGE_ROW_NAMES,
  EDGE_WIDTH_CHOICES,
  DENSITY_MIN,
  FADE_PAD,
  FADE_SHAPE_CHOICES,
  FADE_TOWARD_CHOICES,
  FADE_TO_MAX,
  FADE_TO_MIN,
  HAND_CHOICES,
  INNER_CHOICES,
  LIGHT_PAD,
  NO_FADE_NOTE,
  OLD_TONE_CHOICES,
  PATTERN_CHOICES,
  ROW_DESCRIPTIONS,
  OPEN_PAGE_LABEL,
  REACH_CHOICES,
  REPEAT_TITLE,
  ROW_NAMES,
  SAMPLE_DESCRIPTION,
  SCREEN_TITLES,
  SAMPLE_NAME,
  SETTINGS_LABEL,
  SHADE_CHOICES,
  SHADOW_CHOICES,
  SHADOW_PAGE_TITLE,
  SHADOW_ROW_DESCRIPTIONS,
  SHADOW_ROW_NAMES,
  SHAPES_ONLY_MESSAGE,
  SIZE_CHOICES,
  STYLE_CHOICES,
  TOWARD_LIGHT_CHOICES,
  WHITE_SHADE,
  applyEdgeStyle,
  applyStyle,
  changeRows,
  choiceRows,
  choicesPerRow,
  closesAfterFill,
  costLine,
  edgeCostLine,
  edgeOptionsOf,
  edgePatternOf,
  edgeSampleBand,
  edgeSummary,
  edgeToneOptionsOf,
  edgeToneSummary,
  drawShareAfter,
  drawnElements,
  fadeApplies,
  fadePadOf,
  fadeRowApplies,
  fadeRowDescription,
  fadeRowName,
  fadeSummary,
  fillMessage,
  fillProgress,
  foundLine,
  freshLayerName,
  lastUsedKind,
  padArrowOn,
  layerChoiceFor,
  layerDescription,
  layersTopFirst,
  layersVerdict,
  markPicked,
  openingFor,
  pickEdgePattern,
  pickLight,
  progressBar,
  recallEdgeSettings,
  recallSettings,
  rememberEdgeSettings,
  rememberSettings,
  repeatState,
  resolveLayerChoice,
  rowApplies,
  rowDescription,
  sampleBar,
  sampleGround,
  sampleRegion,
  shadowRowApplies,
  showsMoreBelow,
  stepDensity,
  stepFadeTo,
  subPageCost,
  toneOptionsOf,
  toneSummary,
  type Choice,
  type EdgeRead,
  type EdgeSettings,
  type FadeRowKey,
  type FillStage,
  type InsideRead,
  type Layer,
  type LayerChoice,
  type LightPage,
  type NamedValue,
  type Opening,
  type RowKey,
  type ShadowRowKey,
  type Style,
  type ToneSettings,
} from './src/plan';
import {closeScreen, drawTone, readCurrentPage, readLassoOutline, readLayers, setProgressListener, type LassoOutline, type PageInfo} from './src/supernote';
import {edgeLines, edgeMarks, findEdgeBand, findInside, toneLines, toneMarks, type EdgePattern, type Region, type ToneLine, type ToneMark} from './src/tone';

/**
 * The width of the control column at the right of every row, so every description wraps at the same place.
 * It is wide enough for four buttons of eight letters side by side; how a longer group is split is `choiceRows` in
 * src/plan.ts.
 */
const CONTROL_WIDTH = 420;

/**
 * The black bar across the top of every screen, with the title centred. The main screen has ✕, which closes the plugin.
 * A sub-page has ‹ instead, which goes back to the main screen, so nothing on a sub-page closes the plugin.
 */
function TitleBar({title, onBack}: {title: string; onBack?: () => void}): React.JSX.Element {
  return (
    <View style={styles.titleBar}>
      <Text style={styles.titleText} pointerEvents="none">
        {title}
      </Text>
      {onBack ? (
        <Pressable accessibilityLabel="Back" style={styles.barButton} onPress={onBack}>
          <Text style={styles.barIcon}>‹</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityLabel="Close" style={styles.barButton} onPress={() => closeScreen()}>
          <Text style={styles.barIcon}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

/**
 * A row of the main screen that opens a page. At the left the name with its description under it, like every row.
 * At the right a button with a word on it, and under the button the page's settings, each as a small name with its
 * value in bold under it. A tap anywhere on the row opens the page.
 * A `dim` row is greyed out and takes no taps; `note`, when given, stands under the button in place of the values.
 */
function SummaryRow({
  name,
  description,
  values,
  note,
  dim,
  onPress,
}: {
  name: string;
  description: string;
  values: NamedValue[];
  note?: string;
  dim?: boolean;
  onPress?: () => void;
}): React.JSX.Element {
  return (
    <Pressable accessibilityLabel={OPEN_PAGE_LABEL + ' ' + name} style={[styles.setting, dim && styles.disabled]} disabled={dim || !onPress} onPress={onPress}>
      <View style={styles.settingText}>
        <Text style={styles.settingName}>{name}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <View style={styles.settingControl}>
        <View style={styles.openButton}>
          <Text style={styles.openButtonText}>{OPEN_PAGE_LABEL}</Text>
          <Text style={styles.openButtonArrow}>›</Text>
        </View>
        {note !== undefined ? (
          <Text style={styles.summaryNote}>{note}</Text>
        ) : (
          <NamedValues values={values} />
        )}
      </View>
    </Pressable>
  );
}

/** Settings side by side, each a small name with its value in bold under it; a long set goes on to a second line. */
function NamedValues({values}: {values: NamedValue[]}): React.JSX.Element {
  return (
    <View style={styles.namedValues}>
      {values.map(v => (
        <View key={v.name} style={styles.namedValue}>
          <Text style={styles.namedValueName}>{v.name}</Text>
          <Text style={styles.namedValueText}>{v.value}</Text>
        </View>
      ))}
    </View>
  );
}

/** One layout unit for each page pixel, so the sample has the size the tone will have on the page. */
const PAGE_PX = 1 / PixelRatio.get();
/** The width of the sample's frame, in layout units. The sample lies inside it and is as wide as the buttons of the other rows. */
const SAMPLE_FRAME = 2;
/** The rectangle the sample fills, in page pixels. */
const SAMPLE_REGION = sampleRegion((CONTROL_WIDTH - 2 * SAMPLE_FRAME) * PixelRatio.get());

/**
 * A sample of the tone, drawn from the same marks a fill draws: each mark is a box in the chosen shade, turned to the
 * mark's direction, with round ends. It is drawn again only when the marks or the shade change. `ground` is the colour
 * under the marks: dark grey for white tone, which would not show on white.
 */
const ToneSample = React.memo(function ToneSample({marks, shade, ground}: {marks: ToneMark[]; shade: string; ground: string}): React.JSX.Element {
  return (
    <View style={[styles.sample, {backgroundColor: ground}]}>
      {marks.map((mark, i) => {
        const bar = sampleBar(mark);
        return (
          <View
            key={i}
            style={[
              styles.sampleMark,
              {
                left: bar.left * PAGE_PX,
                top: bar.top * PAGE_PX,
                width: bar.width * PAGE_PX,
                height: bar.height * PAGE_PX,
                borderRadius: (bar.height * PAGE_PX) / 2,
                backgroundColor: shade,
                transform: [{rotate: bar.turn + 'deg'}],
              },
            ]}
          />
        );
      })}
    </View>
  );
});

/**
 * One full-width row, as on the Supernote's Settings pages: the name at the left with its description under it, and the
 * control at the right, centred on the row. A `dim` row is greyed out and takes no taps.
 */
function SettingRow({
  name,
  description,
  bold,
  dim,
  onPress,
  children,
}: {
  name: string;
  description?: string;
  bold?: boolean;
  dim?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}): React.JSX.Element {
  const inner = (
    <>
      <View style={styles.settingText}>
        <Text style={[styles.settingName, bold && styles.settingNameBold]}>{name}</Text>
        {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
      </View>
      {children ? <View style={styles.settingControl}>{children}</View> : null}
    </>
  );
  return onPress ? (
    <Pressable style={styles.setting} onPress={onPress}>
      {inner}
    </Pressable>
  ) : (
    <View style={[styles.setting, dim && styles.disabled]} pointerEvents={dim ? 'none' : 'auto'}>
      {inner}
    </View>
  );
}

/**
 * A scrolling list that fills the space above the footer. While the list is longer than its window and not scrolled to
 * the end, "▼ More below" shows over its bottom edge, so a row below the Fill button is not missed.
 */
function ListWindow({children}: {children: React.ReactNode}): React.JSX.Element {
  const sizes = useRef({content: 0, window: 0, y: 0});
  const [more, setMore] = useState(false);
  const update = () => setMore(showsMoreBelow(sizes.current.content, sizes.current.window, sizes.current.y));
  return (
    <View style={styles.scroll}>
      <ScrollView
        style={styles.scroll}
        scrollEventThrottle={100}
        onLayout={e => {
          sizes.current.window = e.nativeEvent.layout.height;
          update();
        }}
        onContentSizeChange={(_w, h) => {
          sizes.current.content = h;
          update();
        }}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          sizes.current.y = e.nativeEvent.contentOffset.y;
          update();
        }}>
        {children}
      </ScrollView>
      {more && (
        <View style={styles.moreBelow} pointerEvents="none">
          <Text style={styles.moreBelowText}>▼ More below</Text>
        </View>
      )}
    </View>
  );
}

/** The round black ✓ that marks the chosen row of a choice list. */
function Tick(): React.JSX.Element {
  return (
    <View style={styles.tick}>
      <Text style={styles.tickText}>✓</Text>
    </View>
  );
}

/** Runs one piece of tone maths and writes how long it took to the device log. */
function timedSync<T>(label: string, run: () => T): T {
  const t = Date.now();
  try {
    return run();
  } finally {
    console.log('TFTIME ' + label + ' ' + (Date.now() - t) + ' ms');
  }
}

function App(): React.JSX.Element {
  const [subPage, setSubPage] = useState<'main' | 'tone' | 'fade' | 'shadow' | 'layer'>('main');
  /** What the last button press opened: the settings, with a note or without, or the Repeat tone page. */
  const [opening, setOpening] = useState<Opening>({kind: 'fill', mode: 'settings', note: null});
  /** Which screen is open: Tone fill or Edge tone. The Repeat tone page repeats one of the two. */
  const kind = opening.kind;
  /** Set when Repeat tone starts its fill and cleared by every button press, so one press starts at most one fill. */
  const autoStarted = useRef(false);
  /** True while a fill runs. A ref, not state, so two starts in the same moment cannot both get through. */
  const filling = useRef(false);
  const [page, setPage] = useState<PageInfo | null>(null);
  const [outline, setOutline] = useState<LassoOutline | null>(null);
  const [layers, setLayers] = useState<Layer[] | null>(null);
  const [settings, setSettings] = useState<ToneSettings>(recallSettings);
  /** Edge tone's own choices: Shadow (Form or Cast), Width, and whether Strokes was picked there. */
  const [edge, setEdge] = useState<EdgeSettings>(recallEdgeSettings);
  /** The layer row: the id of a layer the page has, or 'new' with the name typed in `newName`. */
  const [layerPick, setLayerPick] = useState<number | 'new'>('new');
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  /** The fill step running now, from the device code, with the share of it done when that is known. */
  const [step, setStep] = useState<{
    stage: FillStage;
    label: string;
    fraction?: number;
  } | null>(null);

  /**
   * Changes some shared choices by hand, and keeps them for the next opening; the change counts as use of this screen.
   * A change of Hand or "Toward the light" clears the chosen preset; any other row leaves it (changeRows).
   */
  const change = useCallback(
    (patch: Partial<Omit<ToneSettings, 'preset'>>) => {
      setSettings(prev => {
        const next = changeRows(prev, patch);
        rememberSettings(next, kind);
        return next;
      });
    },
    [kind],
  );

  /** A tap on a preset: sets its Pattern, Hand and "Toward the light", shows it as chosen, and keeps them (applyStyle). */
  const pickPreset = useCallback(
    (preset: Style) => {
      setSettings(prev => {
        const next = applyStyle(prev, preset);
        rememberSettings(next, kind);
        return next;
      });
    },
    [kind],
  );

  /** Changes some of Edge tone's own choices, and keeps them for the next opening. */
  const changeEdge = useCallback((patch: Partial<EdgeSettings>) => {
    setEdge(prev => {
      const next = {...prev, ...patch};
      rememberEdgeSettings(next);
      return next;
    });
  }, []);

  useEffect(() => {
    setProgressListener((stage, label, fraction) => setStep({stage, label, fraction}));
    return () => setProgressListener(null);
  }, []);

  // The device draws all marks in one call and says nothing until it ends. While it runs, a clock moves the progress
  // bar by the time the marks are expected to take.
  const drawing = busy && step?.stage === 'draw';
  const [drawMs, setDrawMs] = useState(0);
  useEffect(() => {
    setDrawMs(0);
    if (!drawing) {
      return;
    }
    const started = Date.now();
    const clock = setInterval(() => setDrawMs(Date.now() - started), 1000);
    return () => clearInterval(clock);
  }, [drawing]);

  useEffect(() => {
    const sub = PluginManager.registerButtonListener({
      onButtonPress: (event: {id: number}) => {
        const opened = openingFor(event.id, lastUsedKind());
        if (!opened) {
          return;
        }
        autoStarted.current = false;
        setOpening(opened);
        const start = recallSettings();
        setSubPage('main');
        setMessage('');
        setStep(null);
        setPage(null);
        setOutline(null);
        setLayers(null);
        setSettings(start);
        setEdge(recallEdgeSettings());
        setLayerPick('new');
        setNewName(start.layerName);
        // One after the other, not together: both ask for the read permission, and two requests at once could show the
        // device's permission dialog twice.
        readCurrentPage()
          .then(async p => [p, await readLassoOutline()] as const)
          .then(
            ([p, read]) => {
              setPage(p);
              setOutline(read);
              readLayers(p).then(
                found => {
                  setLayers(found);
                  const first = layerChoiceFor(found, start.layerName);
                  setLayerPick(first.kind === 'existing' ? first.layerId : 'new');
                  setNewName(first.kind === 'new' ? first.name : freshLayerName(found));
                },
                (e: Error) => setMessage(e.message),
              );
            },
            (e: Error) => setMessage(e.message),
          );
      },
    });
    return () => sub.remove();
  }, []);

  // White tone stops at the edge of the outline's ink, or it would make the outline thinner; other shades reach under it.
  const underInk = settings.shade !== WHITE_SHADE;
  // The inside of the outline, found again whenever "Close gaps" or "Inner shapes" changes, or the shade changes to or
  // from White.
  const inside: InsideRead | null = useMemo(() => {
    if (kind !== 'fill' || !page || !outline) {
      return null;
    }
    try {
      return {
        result: timedSync('screen: findInside', () =>
          findInside(outline.strokes, page.size, {
            closeGaps: settings.closeGaps,
            inner: settings.inner,
            underInk,
          }),
        ),
      };
    } catch (e) {
      return {
        error: 'Could not look for the area inside the outline. ' + (e as Error).message,
      };
    }
  }, [kind, page, outline, settings.closeGaps, settings.inner, underInk]);
  // Edge tone: the band beside the lines, found again whenever the light, Shadow, Width, Boundary, Core or Close gaps
  // changes, or the shade changes to or from White.
  const {closeGaps, shade, light, boundary, core} = settings;
  const edgeRead: EdgeRead | null = useMemo(() => {
    if (kind !== 'edge' || !page || !outline) {
      return null;
    }
    try {
      return {
        result: timedSync('screen: findEdgeBand', () => findEdgeBand(outline.strokes, page.size, edgeOptionsOf({light, shadow: edge.shadow, width: edge.width, closeGaps, shade, boundary, core}))),
      };
    } catch (e) {
      return {
        error: 'Could not look for the lines. ' + (e as Error).message,
      };
    }
  }, [kind, page, outline, light, edge.shadow, edge.width, closeGaps, shade, boundary, core]);
  /** What this screen found: Tone fill's area or Edge tone's band. */
  const read = kind === 'edge' ? edgeRead : inside;
  const band = edgeRead && 'result' in edgeRead && edgeRead.result.ok ? edgeRead.result.band : null;
  const region: Region | null = kind === 'edge' ? band : inside && 'result' in inside && inside.result.ok ? inside.result.region : null;

  // The marks, made again whenever a setting that shapes them changes, so the cost line is right. Along and Hand Loose
  // give bent lines. Hand's unevenness is seeded from the area, so the same area gives the same marks every time.
  const {pattern, angle, density, size, hand, towardLight, fade, fadeDirection, fadeToward, fadeTo, reach} = settings;
  /** The pattern this screen draws: in Edge tone, Strokes when it was picked there. */
  const shownPattern: EdgePattern = kind === 'edge' ? edgePatternOf(pattern, edge.strokes) : pattern;
  const marks: {marks: ToneLine[]} | {error: string} | null = useMemo(() => {
    if (!region) {
      return null;
    }
    try {
      if (band) {
        return {
          marks: timedSync('screen: edgeLines', () => edgeLines(band, edgeToneOptionsOf({pattern: shownPattern, angle, density, size, hand, towardLight}))),
        };
      }
      return {
        marks: timedSync('screen: toneLines', () =>
          toneLines(region, toneOptionsOf({pattern, angle, density, size, hand, towardLight, fade, fadeDirection, fadeToward, fadeTo, light, boundary, reach, core})),
        ),
      };
    } catch (e) {
      return {
        error: 'Could not work out the tone. ' + (e as Error).message,
      };
    }
  }, [region, band, shownPattern, pattern, angle, density, size, hand, towardLight, fade, fadeDirection, fadeToward, fadeTo, light, boundary, reach, core]);
  const markList = marks && 'marks' in marks ? marks.marks : null;
  // The elements the fill will really draw: a bent line counts as one polygon or as its straight pieces (BENT_LINE_AS).
  const elementCount = useMemo(() => (markList ? drawnElements(markList).length : 0), [markList]);

  // The marks of the sample: the same tone on a small rectangle, made again with every change on the Tone or Fade page.
  // A bent line comes as its straight pieces, so the sample draws it as a row of short boxes. The sample's unevenness is
  // seeded from its own rectangle by the same rule as the fill's.
  // In Edge tone the sample is the band beside a level line along its top, on the side below it, with the chosen
  // Shadow, Width, Boundary and Core, whatever the light; the sample's frame draws the line.
  const edgeSample = useMemo(
    () => (kind === 'edge' ? edgeSampleBand(SAMPLE_REGION, edge.width, edge.shadow, boundary, core) : null),
    [kind, edge.width, edge.shadow, boundary, core],
  );
  const sampleMarks: ToneMark[] = useMemo(() => {
    try {
      if (edgeSample) {
        return timedSync('screen: edge sample', () => edgeMarks(edgeSample, edgeToneOptionsOf({pattern: shownPattern, angle, density, size, hand, towardLight})));
      }
      return timedSync('screen: sample', () =>
        toneMarks(SAMPLE_REGION, toneOptionsOf({pattern, angle, density, size, hand, towardLight, fade, fadeDirection, fadeToward, fadeTo, light, boundary, reach, core})),
      );
    } catch (e) {
      return [];
    }
  }, [edgeSample, shownPattern, pattern, angle, density, size, hand, towardLight, fade, fadeDirection, fadeToward, fadeTo, light, boundary, reach, core]);
  const shadeColour = SHADE_CHOICES.find(c => c.value === settings.shade)?.swatch ?? '#000000';

  /** The layer the tone goes on, as chosen in the layer row. */
  const layerChoice: LayerChoice = useMemo(() => (layerPick === 'new' ? {kind: 'new', name: newName} : {kind: 'existing', layerId: layerPick}), [layerPick, newName]);
  const layerTarget = layers ? resolveLayerChoice(layers, layerChoice) : null;
  const verdict = layersVerdict(layers);
  const noLayers = layers !== null && !verdict.canFill;
  const cost = markList ? (band ? edgeCostLine(band, elementCount, shownPattern, {shadow: edge.shadow, light}) : costLine(elementCount, pattern)) : null;
  const canFill = !!page && !busy && !!region && !!markList && !!cost?.canFill && verdict.canFill && layerTarget !== null;

  /** Picks a layer in the layer row, and keeps its name for the next opening. */
  const pickLayer = (pick: number | 'new', name?: string) => {
    setLayerPick(pick);
    if (pick === 'new') {
      const typed = name ?? newName;
      setNewName(typed);
      change({layerName: typed});
    } else {
      const found = (layers ?? []).find(l => l.layerId === pick);
      if (found) {
        change({layerName: found.name});
      }
    }
  };

  const fill = useCallback(async () => {
    if (filling.current || !page || !region || !markList || markList.length === 0) {
      return;
    }
    filling.current = true;
    markPicked(kind);
    setBusy(true);
    setMessage('');
    try {
      const report = await drawTone(markList, page, {
        penColor: settings.shade,
        layer: layerChoice,
        oldTone: settings.oldTone,
        region,
        outlineLayers: outline ? outline.layers : null,
      });
      if (closesAfterFill(report)) {
        closeScreen();
        return;
      }
      setMessage(fillMessage(report, shownPattern));
    } catch (e) {
      setMessage('The tone was not drawn. ' + (e as Error).message);
    } finally {
      filling.current = false;
      setBusy(false);
      setStep(null);
    }
  }, [kind, page, region, markList, settings, shownPattern, layerChoice, outline]);

  // Repeat tone: where its page stands, and the fill it starts by itself, once per button press, when the area, the
  // marks and the layer are known. It never starts while a fill runs: `ready` is never true then.
  const repeat =
    opening.mode === 'repeat'
      ? repeatState({busy, message, inside: read, layers, marksError: marks && 'error' in marks ? marks.error : null, cost, layerFound: layerTarget !== null})
      : null;
  const repeatReady = repeat?.kind === 'ready';
  useEffect(() => {
    if (!repeatReady || autoStarted.current) {
      return;
    }
    autoStarted.current = true;
    fill();
  }, [repeatReady, fill]);

  const choiceButton = (key: string, label: string, on: boolean, onPress: () => void) => (
    <Pressable key={key} accessibilityLabel={label} style={[styles.choice, on && styles.choiceOn]} onPress={onPress}>
      <Text style={[styles.choiceText, on && styles.choiceOnText]}>{label}</Text>
    </Pressable>
  );

  /**
   * A group of choice buttons, one per choice, the chosen one in black. Up to four sit side by side; more do not fit in
   * the buttons column, so they are laid out in rows of `perRow` (choiceRows), each row as wide as the column. A
   * `value` of null shows no choice as chosen, as the Preset row does after Hand or "Toward the light" was changed by hand.
   */
  const choiceGroup = <T extends string | number | boolean>(choices: Choice<T>[], value: T | null, onPick: (v: T) => void, perRow?: number) => {
    const buttons = (some: Choice<T>[]) => some.map(c => choiceButton(String(c.value), c.label, c.value === value, () => onPick(c.value)));
    const rows = choiceRows(choices, perRow);
    if (rows.length === 1) {
      return <View style={styles.choiceGroup}>{buttons(choices)}</View>;
    }
    return (
      <View style={styles.choiceRows}>
        {rows.map(row => (
          <View key={String(row[0].value)} style={styles.choiceGroup}>
            {buttons(row)}
          </View>
        ))}
      </View>
    );
  };

  /** A row with a group of choice buttons. On the Tone page a row that does nothing for the pattern is greyed out. */
  const choiceRow = <T extends string | number>(key: RowKey, choices: Choice<T>[], value: T | null, onPick: (v: T) => void) => (
    <SettingRow key={key} name={ROW_NAMES[key]} description={rowDescription(kind, key)} dim={!rowApplies(kind, shownPattern, key, fade, boundary)}>
      {choiceGroup(choices, value, onPick, choicesPerRow(kind, key))}
    </SettingRow>
  );

  /** A percentage with "−" and "+" beside it; each button is off at its end of the range. */
  const stepper = (what: string, value: number, min: number, max: number, onStep: (direction: 1 | -1) => void) => (
    <View style={styles.spread}>
      <Pressable accessibilityLabel={'Lower ' + what} style={[styles.stepButton, value <= min && styles.disabled]} disabled={value <= min} onPress={() => onStep(-1)}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={styles.countText}>{value} %</Text>
      <Pressable accessibilityLabel={'Higher ' + what} style={[styles.stepButton, value >= max && styles.disabled]} disabled={value >= max} onPress={() => onStep(1)}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );

  const densityRow = (
    <SettingRow key="density" name={ROW_NAMES.density} description={rowDescription(kind, 'density')} dim={!rowApplies(kind, shownPattern, 'density')}>
      {stepper('density', density, DENSITY_MIN, DENSITY_MAX, direction => change({density: stepDensity(density, direction)}))}
    </SettingRow>
  );

  /**
   * The Tone and Fade rows of the main screen: a button, the settings of the page under it, and a tap opens the page.
   * Not while a fill runs. With a solid tone the Fade row is greyed out and says why; the fade settings are kept.
   */
  const toneValues = kind === 'edge' ? edgeToneSummary(settings, edge.strokes) : toneSummary(settings);
  const toneRow = <SummaryRow key="tone" name={ROW_NAMES.tone} description={rowDescription(kind, 'tone')} values={toneValues} onPress={busy ? undefined : () => setSubPage('tone')} />;
  const fadeOn = fadeApplies(pattern);
  const fadeRow = (
    <SummaryRow
      key="fade"
      name={ROW_NAMES.fade}
      description={ROW_DESCRIPTIONS.fade}
      values={fadeSummary(settings)}
      note={fadeOn ? undefined : NO_FADE_NOTE}
      dim={!fadeOn}
      onPress={busy || !fadeOn ? undefined : () => setSubPage('fade')}
    />
  );

  /**
   * A row of the Fade page, greyed out when it does nothing for the chosen shape and light. The pad row is named
   * "Light", with its own text, when the shape is Lit.
   */
  const fadePageRow = (key: FadeRowKey, control: React.ReactNode) => (
    <SettingRow key={key} name={fadeRowName(key, fade)} description={fadeRowDescription(key, fade)} dim={!fadeRowApplies(fade, key, light)}>
      {control}
    </SettingRow>
  );

  /** The Direction pad: eight arrows around an empty middle. With a mirrored fade the opposite arrow is black too. */
  const directionPad = (
    <View style={styles.pad}>
      {FADE_PAD.map((row, r) => (
        <View key={r} style={styles.padRow}>
          {row.map(cell => {
            if (!cell) {
              return <View key="middle" style={styles.padGap} />;
            }
            const on = padArrowOn(fade, fadeDirection, cell.value);
            return (
              <Pressable key={cell.value} accessibilityLabel={cell.label} style={[styles.padCell, on && styles.choiceOn]} onPress={() => change({fadeDirection: cell.value})}>
                <Text style={[styles.padText, on && styles.choiceOnText]}>{cell.arrow}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );

  /**
   * The Light pad: the eight arrows with "Front" in the middle, the chosen one black. It sets the one shared light, so
   * Tone fill's Lit and Edge tone always agree. On the Fade page, Front also sets "Fades toward" to Middle (pickLight).
   */
  const lightPad = (lightPage: LightPage) => (
    <View style={styles.pad}>
      {LIGHT_PAD.map((row, r) => (
        <View key={r} style={styles.padRow}>
          {row.map(cell => {
            const on = cell.value === light;
            return (
              <Pressable key={cell.value} accessibilityLabel={cell.label} style={[styles.padCell, on && styles.choiceOn]} onPress={() => change(pickLight(cell.value, lightPage))}>
                <Text style={[cell.value === 'front' ? styles.padWord : styles.padText, on && styles.choiceOnText]}>{cell.arrow}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );

  /**
   * Edge tone's Shadow row: a button, the Shadow page's settings under it, and a tap opens the page. Not while a fill
   * runs. The Repeat tone page shows the same values.
   */
  const shadowValues = edgeSummary({light, boundary, core, shadow: edge.shadow, width: edge.width, pattern: shownPattern});
  const shadowRow = (
    <SummaryRow key="shadow" name={EDGE_ROW_NAMES.shadow} description={rowDescription('edge', 'shadow')} values={shadowValues} onPress={busy ? undefined : () => setSubPage('shadow')} />
  );

  /** A row of the Shadow page, greyed out when it does nothing: Core for Cast, Boundary and Core for Solid. */
  const shadowPageRow = (key: ShadowRowKey, control: React.ReactNode) => (
    <SettingRow key={key} name={SHADOW_ROW_NAMES[key]} description={SHADOW_ROW_DESCRIPTIONS[key]} dim={!shadowRowApplies(key, edge.shadow, shownPattern)}>
      {control}
    </SettingRow>
  );

  const shadeRow = (
    <SettingRow key="shade" name={ROW_NAMES.shade} description={rowDescription(kind, 'shade')}>
      <View style={styles.swatches}>
        {SHADE_CHOICES.map(c => (
          <Pressable key={c.label} accessibilityLabel={c.label} style={[styles.swatchFrame, c.value === settings.shade && styles.swatchFrameOn]} onPress={() => change({shade: c.value})}>
            <View style={[styles.swatch, {backgroundColor: c.swatch}]} />
          </Pressable>
        ))}
      </View>
    </SettingRow>
  );

  const layerValue = layerPick === 'new' ? (newName.trim() === '' ? 'New layer' : newName.trim()) : layerTarget?.name ?? '';
  const layerRow = (
    <SettingRow key="layer" name={ROW_NAMES.layer} description={layerDescription(settings.shade)} onPress={busy ? undefined : () => setSubPage('layer')}>
      <View style={styles.controls}>
        <Text style={styles.value}>{layerValue}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </SettingRow>
  );

  /** The settings show once the lines and the layers are read, unless the note has no layers to fill on. */
  const settingsShown = !!read && layers !== null && !noLayers;

  const firstLine = (() => {
    if (!read) {
      return message !== '' && !busy ? '' : 'Reading the selection…';
    }
    return foundLine(read);
  })();

  /**
   * The Sample row, under the title bar of the main screen and of the Tone and Fade pages. It looks like the other
   * rows: the name and one line of text at the left, and the sample where the other rows have their buttons.
   */
  const sampleRow = (
    <SettingRow name={SAMPLE_NAME} description={SAMPLE_DESCRIPTION}>
      <ToneSample marks={sampleMarks} shade={shadeColour} ground={sampleGround(settings.shade)} />
    </SettingRow>
  );

  /** Under the rows of the Tone and Fade pages: what the fill costs with the settings as they now are. */
  const subPageFooter = (
    <View style={styles.footer}>
      {marks && 'error' in marks && <Text style={styles.footerMessage}>{marks.error}</Text>}
      {cost && <Text style={styles.footerMessage}>{subPageCost(cost)}</Text>}
    </View>
  );

  /** How far the whole fill is, for the one bar of squares: each step has its share of the bar. */
  const fillShare = step ? fillProgress(step.stage, step.stage === 'draw' ? drawShareAfter(drawMs, elementCount) : step.fraction) : 0;

  /** The step in words and the one bar of squares, while a fill runs. */
  const progressRow = (
    <View style={styles.progressRow}>
      <Text style={styles.progressLabel} numberOfLines={1}>
        {step ? step.label : 'Filling…'}
      </Text>
      <Text style={styles.progressBar}>{progressBar(fillShare)}</Text>
    </View>
  );

  const footer = (
    <View style={styles.footer}>
      {busy ? (
        progressRow
      ) : (
        <>
          {settingsShown && marks && 'error' in marks && <Text style={styles.footerMessage}>{marks.error}</Text>}
          {settingsShown && cost && <Text style={styles.footerMessage}>{cost.text}</Text>}
          {message !== '' && <Text style={styles.footerMessage}>{message}</Text>}
        </>
      )}
      <Pressable style={[styles.fillButton, !canFill && styles.disabled]} disabled={!canFill} onPress={fill}>
        <Text style={styles.fillButtonText}>Fill</Text>
      </Pressable>
    </View>
  );

  // The Repeat tone page: the tone it fills with, what was found, the cost and the progress bar. When the fill cannot
  // start or fails, it says why, as the settings screen would, and offers the settings with the same outline.
  if (repeat) {
    const stopped = repeat.kind === 'stopped' ? repeat.message : null;
    const found = firstLine !== stopped ? firstLine : '';
    return (
      <View style={styles.container}>
        <TitleBar title={REPEAT_TITLE} />
        {(found !== '' || outline?.shapesOnly) && (
          <View style={styles.foundBand}>
            {found !== '' && <Text style={styles.found}>{found}</Text>}
            {outline?.shapesOnly && <Text style={styles.found}>{SHAPES_ONLY_MESSAGE}</Text>}
          </View>
        )}
        <SettingRow name={ROW_NAMES.tone}>
          <NamedValues values={toneValues} />
        </SettingRow>
        {kind === 'edge' ? (
          <SettingRow name={EDGE_REPEAT_ROW_NAME}>
            <NamedValues values={shadowValues} />
          </SettingRow>
        ) : (
          <SettingRow name={ROW_NAMES.fade}>{fadeOn ? <NamedValues values={fadeSummary(settings)} /> : <Text style={styles.summaryNote}>{NO_FADE_NOTE}</Text>}</SettingRow>
        )}
        <View style={styles.scroll} />
        <View style={styles.footer}>
          {cost && cost.text !== stopped && <Text style={styles.footerMessage}>{cost.text}</Text>}
          {stopped !== null ? (
            <>
              <Text style={styles.footerMessage}>{stopped}</Text>
              <Pressable style={styles.fillButton} onPress={() => setOpening({kind, mode: 'settings', note: null})}>
                <Text style={styles.fillButtonText}>{SETTINGS_LABEL}</Text>
              </Pressable>
            </>
          ) : (
            repeat.kind !== 'reading' && progressRow
          )}
        </View>
      </View>
    );
  }

  if (subPage === 'tone') {
    return (
      <View style={styles.container}>
        <TitleBar title="Tone" onBack={() => setSubPage('main')} />
        {sampleRow}
        <ListWindow>
          {kind === 'edge'
            ? choiceRow('style', STYLE_CHOICES, settings.preset, v => {
                pickPreset(v);
                changeEdge({strokes: applyEdgeStyle({pattern, hand, towardLight}, edge.strokes, v).strokes});
              })
            : choiceRow('style', STYLE_CHOICES, settings.preset, pickPreset)}
          {kind === 'edge'
            ? choiceRow('pattern', EDGE_PATTERN_CHOICES, shownPattern, v => {
                const picked = pickEdgePattern(v);
                change(picked.settings);
                changeEdge({strokes: picked.strokes});
              })
            : choiceRow('pattern', PATTERN_CHOICES, settings.pattern, v => change({pattern: v}))}
          {choiceRow('angle', ANGLE_CHOICES, settings.angle, v => change({angle: v}))}
          {densityRow}
          {choiceRow('size', SIZE_CHOICES, settings.size, v => change({size: v}))}
          {choiceRow('hand', HAND_CHOICES, settings.hand, v => change({hand: v}))}
          {choiceRow('towardLight', TOWARD_LIGHT_CHOICES, settings.towardLight, v => change({towardLight: v}))}
          {shadeRow}
        </ListWindow>
        {subPageFooter}
      </View>
    );
  }

  if (subPage === 'fade') {
    return (
      <View style={styles.container}>
        <TitleBar title="Fade" onBack={() => setSubPage('main')} />
        {sampleRow}
        <ListWindow>
          {fadePageRow(
            'fadeShape',
            choiceGroup(FADE_SHAPE_CHOICES, fade, v => change({fade: v})),
          )}
          {fadePageRow('fadeDirection', fadePadOf(fade) === 'light' ? lightPad('fade') : directionPad)}
          {fadePageRow(
            'fadeToward',
            choiceGroup(FADE_TOWARD_CHOICES, fadeToward, v => change({fadeToward: v})),
          )}
          {fadePageRow(
            'fadeTo',
            stepper('fade to', fadeTo, FADE_TO_MIN, FADE_TO_MAX, direction => change({fadeTo: stepFadeTo(fadeTo, direction)})),
          )}
          {fadePageRow(
            'boundary',
            choiceGroup(BOUNDARY_CHOICES, boundary, v => change({boundary: v})),
          )}
          {fadePageRow(
            'reach',
            choiceGroup(REACH_CHOICES, reach, v => change({reach: v})),
          )}
          {fadePageRow(
            'core',
            choiceGroup(CORE_CHOICES, core, v => change({core: v})),
          )}
        </ListWindow>
        {subPageFooter}
      </View>
    );
  }

  if (subPage === 'shadow') {
    return (
      <View style={styles.container}>
        <TitleBar title={SHADOW_PAGE_TITLE} onBack={() => setSubPage('main')} />
        {sampleRow}
        <ListWindow>
          {shadowPageRow('light', lightPad('shadow'))}
          {shadowPageRow(
            'shadowKind',
            choiceGroup(SHADOW_CHOICES, edge.shadow, v => changeEdge({shadow: v})),
          )}
          {shadowPageRow(
            'width',
            choiceGroup(EDGE_WIDTH_CHOICES, edge.width, v => changeEdge({width: v})),
          )}
          {shadowPageRow(
            'boundary',
            choiceGroup(BOUNDARY_CHOICES, boundary, v => change({boundary: v})),
          )}
          {shadowPageRow(
            'core',
            choiceGroup(CORE_CHOICES, core, v => change({core: v})),
          )}
        </ListWindow>
        {subPageFooter}
      </View>
    );
  }

  if (subPage === 'layer') {
    return (
      <View style={styles.container}>
        <TitleBar title="Layer" onBack={() => setSubPage('main')} />
        <ListWindow>
          {layersTopFirst(layers ?? []).map(l => (
            <SettingRow
              key={l.layerId}
              name={l.name}
              bold
              onPress={() => {
                pickLayer(l.layerId);
                setSubPage('main');
              }}>
              {layerPick === l.layerId && <Tick />}
            </SettingRow>
          ))}
          <SettingRow name="+ New layer" bold onPress={() => pickLayer('new', layerPick === 'new' ? newName : freshLayerName(layers ?? []))}>
            {layerPick === 'new' && <Tick />}
          </SettingRow>
          {layerPick === 'new' && (
            <View style={styles.nameBox}>
              <TextInput style={styles.nameInput} value={newName} onChangeText={t => pickLayer('new', t)} placeholder="Layer name" placeholderTextColor="#777777" autoCorrect={false} />
            </View>
          )}
        </ListWindow>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TitleBar title={SCREEN_TITLES[kind]} />
      {(firstLine !== '' || outline?.shapesOnly || noLayers || opening.note !== null) && (
        <View style={styles.foundBand}>
          {firstLine !== '' && <Text style={styles.found}>{firstLine}</Text>}
          {opening.note !== null && <Text style={styles.found}>{opening.note}</Text>}
          {outline?.shapesOnly && <Text style={styles.found}>{SHAPES_ONLY_MESSAGE}</Text>}
          {noLayers && <Text style={styles.found}>{verdict.message}</Text>}
        </View>
      )}
      {settingsShown && sampleRow}
      <ListWindow>
        {settingsShown && kind === 'edge' && (
          <>
            {toneRow}
            {shadowRow}
            {choiceRow('closeGaps', CLOSE_GAPS_CHOICES, settings.closeGaps, v => change({closeGaps: v}))}
            {choiceRow('oldTone', OLD_TONE_CHOICES, settings.oldTone, v => change({oldTone: v}))}
            {layerRow}
          </>
        )}
        {settingsShown && kind === 'fill' && (
          <>
            {toneRow}
            {fadeRow}
            {choiceRow('closeGaps', CLOSE_GAPS_CHOICES, settings.closeGaps, v => change({closeGaps: v}))}
            {choiceRow('inner', INNER_CHOICES, settings.inner, v => change({inner: v}))}
            {choiceRow('oldTone', OLD_TONE_CHOICES, settings.oldTone, v => change({oldTone: v}))}
            {layerRow}
          </>
        )}
      </ListWindow>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#ffffff'},
  titleBar: {
    height: 72,
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 26,
    color: '#ffffff',
  },
  barButton: {paddingHorizontal: 20, height: 72, justifyContent: 'center'},
  barIcon: {fontSize: 34, color: '#ffffff'},
  scroll: {flex: 1},
  moreBelow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 28,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  moreBelowText: {fontSize: 20, color: '#000000'},
  // What was found, directly under the title bar, with a line under it.
  foundBand: {
    marginHorizontal: 28,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    gap: 8,
  },
  found: {fontSize: 20, color: '#000000'},
  setting: {
    marginHorizontal: 28,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  settingText: {
    flex: 1,
    marginRight: 24,
    minHeight: 44,
    justifyContent: 'center',
  },
  settingControl: {
    alignSelf: 'center',
    width: CONTROL_WIDTH,
    alignItems: 'flex-end',
  },
  choiceGroup: {flexDirection: 'row', alignSelf: 'stretch', gap: 8},
  choiceRows: {alignSelf: 'stretch', gap: 8},
  spread: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatches: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center', gap: 16},
  // The button of the Tone and Fade rows: as wide as the control column, with its word and › in the middle.
  openButton: {
    alignSelf: 'stretch',
    minHeight: 52,
    borderWidth: 2,
    borderColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  openButtonText: {fontSize: 20, color: '#000000'},
  openButtonArrow: {fontSize: 30, color: '#000000', marginTop: -4},
  // The settings under that button, small enough to fit its width on one line; a long set goes on to a second line.
  namedValues: {alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', rowGap: 6, marginTop: 10},
  namedValue: {
    borderLeftWidth: 2,
    borderLeftColor: '#000000',
    paddingLeft: 7,
    marginRight: 10,
  },
  namedValueName: {fontSize: 15, color: '#000000'},
  namedValueText: {fontSize: 18, fontWeight: '700', color: '#000000'},
  summaryNote: {alignSelf: 'stretch', fontSize: 18, color: '#000000', marginTop: 10},
  // The frame lies outside the sample: the box inside the border is exactly the sample's size.
  sample: {
    width: SAMPLE_REGION.bounds.right * PAGE_PX + 2 * SAMPLE_FRAME,
    height: SAMPLE_REGION.bounds.bottom * PAGE_PX + 2 * SAMPLE_FRAME,
    borderWidth: SAMPLE_FRAME,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  sampleMark: {position: 'absolute'},
  settingName: {fontSize: 24, color: '#000000'},
  settingNameBold: {fontWeight: '600'},
  settingDescription: {
    fontSize: 19,
    lineHeight: 26,
    color: '#000000',
    marginTop: 6,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
    flexWrap: 'wrap',
    gap: 10,
  },
  value: {fontSize: 22, color: '#000000', flexShrink: 1, textAlign: 'right'},
  pad: {alignSelf: 'flex-end', gap: 8},
  padRow: {flexDirection: 'row', gap: 8},
  padCell: {
    width: 72,
    height: 56,
    borderWidth: 2,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  padGap: {width: 72, height: 56},
  padText: {fontSize: 30, color: '#000000'},
  // "Front" in the middle of the Light pad: a word, smaller than the arrows, so it fits the cell.
  padWord: {fontSize: 20, color: '#000000'},
  chevron: {fontSize: 40, color: '#000000', marginTop: -6},
  stepButton: {
    width: 60,
    height: 52,
    borderWidth: 2,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {fontSize: 30, fontWeight: '700', color: '#000000'},
  countText: {
    minWidth: 90,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '700',
    color: '#000000',
  },
  swatchFrame: {padding: 4, borderWidth: 4, borderColor: '#ffffff'},
  swatchFrameOn: {borderColor: '#000000'},
  swatch: {width: 44, height: 44, borderWidth: 1, borderColor: '#000000'},
  tick: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickText: {fontSize: 22, fontWeight: '700', color: '#ffffff'},
  nameBox: {marginHorizontal: 28, marginTop: 16},
  nameInput: {
    borderWidth: 2,
    borderColor: '#000000',
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 24,
    color: '#000000',
  },
  choice: {
    flex: 1,
    minHeight: 52,
    borderWidth: 2,
    borderColor: '#000000',
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceOn: {backgroundColor: '#000000'},
  choiceText: {fontSize: 20, color: '#000000'},
  choiceOnText: {color: '#ffffff'},
  footer: {
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 28,
    backgroundColor: '#ffffff',
  },
  footerMessage: {fontSize: 20, color: '#000000', marginBottom: 12},
  progressRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 12},
  progressBar: {fontSize: 22, color: '#000000', marginLeft: 16},
  progressLabel: {flex: 1, fontSize: 20, color: '#000000'},
  fillButton: {
    backgroundColor: '#000000',
    paddingVertical: 24,
    alignItems: 'center',
  },
  fillButtonText: {fontSize: 26, color: '#ffffff'},
  disabled: {opacity: 0.4},
});

export default App;
