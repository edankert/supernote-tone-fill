/**
 * The Tone Fill screen, opened from the "Shape tone" and "Edge tone" items in the lasso menu.
 * It reads the lassoed lines. "Shape tone" shows one row per setting and fills the inside of the outline on "Fill".
 * "Edge tone" shows its own rows (Shadow, which opens the Shadow page; no Shading or Inner shapes) and puts tone in a
 * band beside the lines.
 * @format
 */

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Dimensions, Image, PanResponder, PixelRatio, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {DropDown, DropDownHost} from './src/DropDown';
import {
  ANGLE_CHOICES,
  BACKGROUND_CHOICES,
  BOUNDARY_CHOICES,
  CLOSE_GAPS_CHOICES,
  CORE_CHOICES,
  COVERS_CHOICES,
  COVERS_ROW_NAME,
  DENSITY_MAX,
  EDGE_PATTERN_CHOICES,
  EDGE_ROW_NAMES,
  EDGE_WIDTH_CHOICES,
  DENSITY_MIN,
  FADE_ROW_DESCRIPTIONS,
  FADE_ROW_NAMES,
  FADE_TOWARD_CHOICES,
  FADE_TO_MAX,
  FADE_TO_MIN,
  HAND_CHOICES,
  INNER_CHOICES,
  LIGHT_PAD,
  MORE_BELOW_HEIGHT,
  NO_FADE_NOTE,
  OLD_TONE_CHOICES,
  PATTERN_CHOICES,
  ROW_DESCRIPTIONS,
  OPEN_PAGE_LABEL,
  REACH_CHOICES,
  ROW_NAMES,
  SCREEN_TITLES,
  SAMPLE_NAME,
  SHADE_CHOICES,
  SHADING_CHOICES,
  SHADOW_CHOICES,
  SHADOW_PAGE_TITLE,
  SHADOW_ROW_DESCRIPTIONS,
  SHADOW_ROW_NAMES,
  SHAPES_ONLY_MESSAGE,
  SIZE_CHOICES,
  STYLE_CHOICES,
  TOWARD_LIGHT_CHOICES,
  applyEdgeStyle,
  applyStyle,
  backgroundDescription,
  backgroundOn,
  changeRows,
  closesAfterFill,
  coversApplies,
  coversDescription,
  edgePatternOf,
  edgeSummary,
  edgeToneSummary,
  fadeApplies,
  fadeOf,
  fadeRowApplies,
  fadeSummary,
  fillMessage,
  barShare,
  foundLine,
  freshLayerName,
  canMakeLayer,
  FULL_PAGE_LAYER_MESSAGE,
  layerChoiceFor,
  layerDescription,
  layersTopFirst,
  layersVerdict,
  listLine,
  openingFor,
  pickEdgePattern,
  pickLight,
  progressBar,
  recallEdgeSettings,
  recallSettings,
  rememberEdgeSettings,
  rememberSettings,
  resolveLayerChoice,
  rowApplies,
  rowDescription,
  frameBox,
  ringBox,
  sampleBar,
  sampleBox,
  sampleSide,
  overviewCorner,
  overviewFrame,
  overviewLine,
  overviewLines,
  overviewView,
  ROW_MARGIN,
  SAMPLE_FRAME,
  SAMPLE_GAP,
  type OverviewFrameBox,
  type OverviewView,
  shadingPageRows,
  shadowRowApplies,
  showsMoreBelow,
  stepDensity,
  stepFadeTo,
  toneSampleScene,
  tonePageRows,
  toneSummary,
  undoNotice,
  unreadSentence,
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
  type ScreenKind,
  type RowKey,
  type SampleOutlines,
  type ShadowRowKey,
  type Style,
  type ToneSettings,
  CODE_LOADED_AT,
  SLEEP_NOTICE,
  WORK_DELAY_MS,
  sleepNoticeShown,
  type AwakeNews,
  WORK_SHOWN,
  bringUpToDate,
  bringUpToDateLater,
  compareLinesOnScreen,
  keptPictureOf,
  noteWanted,
  isNativePiece,
  forgetWork,
  currentWork,
  edgeSampleScene,
  fillLine,
  fillStateOf,
  foundRegionOf,
  isDoubleTap,
  isTap,
  latestWork,
  moveSample,
  realSample,
  createPictureMaker,
  pictureKey,
  pictureMarks,
  pictureParts,
  sampleSun,
  SAMPLE_INK,
  type BoxPictures,
  type PictureBox,
  type WantedPicture,
  redrawDuringDrag,
  sampleCorner,
  sampleDescription,
  sampleDragLine,
  sampleLimits,
  type SampleTouch,
  openLine,
  runInTurns,
  noteTap,
  oneTap,
  tapLine,
  tapsWaitingCount,
  workKeys,
  workNeeded,
  workOnPage,
  type FillState,
  type SampleDrawing,
  type WorkInputs,
  type WorkStore,
} from './src/plan';
import {closeScreen, drawTone, logLine, readCurrentPage, readLassoOutline, readLayers, readNativeGrid, readNativePictures, setAwakeListener, setProgressListener, type LassoOutline, type PageInfo} from './src/supernote';
import type {Point} from './src/geometry';
import {type EdgePattern, type Pattern, type ToneMark} from './src/tone';

/**
 * The width of the control column at the right of every row, so every description wraps at the same place.
 * It is wide enough for four buttons of eight letters side by side.
 */
const CONTROL_WIDTH = 420;

/**
 * The black bar across the top of every screen, with the title centred. The main screen has ✕, which closes the plugin.
 * A sub-page has a back arrow (a turned square, `styles.backChevron`) instead, which goes back to the main screen, so nothing on a sub-page closes the plugin.
 */
function TitleBar({title, onBack}: {title: string; onBack?: () => void}): React.JSX.Element {
  return (
    <View style={styles.titleBar}>
      <Text style={styles.titleText} pointerEvents="none">
        {title}
      </Text>
      {onBack ? (
        <Pressable accessibilityLabel="Back" style={styles.barButton} onPress={onBack}>
          <View style={styles.backChevron} />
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
/** The side of the Sample row's two square boxes, in page pixels. */
const SAMPLE_SIDE = sampleSide(Dimensions.get('window').width, PixelRatio.get());
/** The sample box, in page pixels. */
const SAMPLE_BOX = sampleBox(SAMPLE_SIDE);
/** Shape tone's sample scene, a ball and a flat rectangle: the same for every setting, so it is made once. */
const TONE_SAMPLE = toneSampleScene(SAMPLE_BOX);
/** Edge tone's sample scene, a ball and a bent line: the same for every setting, so it is made once. */
const EDGE_SAMPLE = edgeSampleScene(SAMPLE_BOX);
/** What the sample row draws on opening, before the first sample is worked out: the scene without tone. */
const TONE_SAMPLE_EMPTY: SampleDrawing = {marks: [], outlines: TONE_SAMPLE.outlines, sun: [], shade: '#000000', ground: '#ffffff'};
const EDGE_SAMPLE_EMPTY: SampleDrawing = {marks: [], outlines: EDGE_SAMPLE.outlines, sun: [], shade: '#000000', ground: '#ffffff'};
/** No marks, for a box whose picture shows them. */
const NO_OUTLINES: SampleOutlines = {rings: [], frames: [], pieces: []};
/** The empty overview: no lines and no frame. */
const NO_LINES: ToneMark[] = [];
const NO_FRAME: OverviewFrameBox[] = [];

/** The style of one straight mark of the sample: a box in this colour, turned to the mark's direction, with round ends. */
const markStyle = (mark: ToneMark, colour: string) => {
  const bar = sampleBar(mark);
  return {
    left: bar.left * PAGE_PX,
    top: bar.top * PAGE_PX,
    width: bar.width * PAGE_PX,
    height: bar.height * PAGE_PX,
    borderRadius: (bar.height * PAGE_PX) / 2,
    backgroundColor: colour,
    transform: [{rotate: bar.turn + 'deg'}],
  };
};

/** What a box does when its picture file has loaded, or cannot be shown. */
type PictureEvents = {onLoad: (box: PictureBox, uri: string) => void; onError: (box: PictureBox, uri: string, reason: string) => void};

/**
 * The pictures of a box (TASK-0078): the one on the screen and, over it, the new one while it loads, so the box never
 * goes empty between two. No fade, and one picture pixel is one page pixel.
 */
function BoxPicture({box, pictures, events}: {box: PictureBox; pictures: BoxPictures; events: PictureEvents}): React.JSX.Element {
  return (
    <>
      {[pictures.shown, pictures.loading].map(picture =>
        picture ? (
          <Image
            key={picture.uri}
            testID={box + '-picture'}
            source={{uri: picture.uri}}
            fadeDuration={0}
            style={styles.picture}
            onLoad={() => events.onLoad(box, picture.uri)}
            onError={e => events.onError(box, picture.uri, String(e.nativeEvent?.error))}
          />
        ) : null,
      )}
    </>
  );
}

/**
 * The sample: a small scene with the tone a fill would draw in it. The background's marks come first, when a
 * background is drawn (TASK-0034), each a box in its colour. Then come the tone's marks, each a box in the chosen
 * shade. Then, in black, the scene's outlines (a ring for a ball, a frame for a rectangle, short boxes for a bent line)
 * and the sun mark on the side the light comes from. It is drawn again only when one of these changes. `ground` is the
 * colour under the marks: dark grey for white tone with no background, as white would not show on white.
 * A `picture` lies over the marks and outlines and under the sun; once it is on the screen the screen passes no marks.
 */
const ToneSample = React.memo(function ToneSample({
  marks,
  shade,
  ground,
  outlines,
  sun,
  background,
  picture,
}: {
  picture?: React.ReactNode;
  marks: ToneMark[];
  shade: string;
  ground: string;
  outlines: SampleOutlines;
  sun: ToneMark[];
  background?: {marks: ToneMark[]; colour: string};
}): React.JSX.Element {
  return (
    <View style={[styles.sample, {backgroundColor: ground}]}>
      {background?.marks.map((mark, i) => (
        <View key={'ground' + i} style={[styles.sampleMark, markStyle(mark, background.colour)]} />
      ))}
      {marks.map((mark, i) => (
        <View key={'tone' + i} style={[styles.sampleMark, markStyle(mark, shade)]} />
      ))}
      {outlines.rings.map((ring, i) => {
        const box = ringBox(ring);
        return (
          <View
            key={'ring' + i}
            style={[
              styles.sampleMark,
              {
                left: box.left * PAGE_PX,
                top: box.top * PAGE_PX,
                width: box.size * PAGE_PX,
                height: box.size * PAGE_PX,
                borderRadius: box.radius * PAGE_PX,
                borderWidth: box.border * PAGE_PX,
                borderColor: SAMPLE_INK,
              },
            ]}
          />
        );
      })}
      {outlines.frames.map((frame, i) => {
        const box = frameBox(frame);
        return (
          <View
            key={'frame' + i}
            style={[
              styles.sampleMark,
              {left: box.left * PAGE_PX, top: box.top * PAGE_PX, width: box.width * PAGE_PX, height: box.height * PAGE_PX, borderWidth: box.border * PAGE_PX, borderColor: SAMPLE_INK},
            ]}
          />
        );
      })}
      {outlines.pieces.map((mark, i) => (
        <View key={'ink' + i} style={[styles.sampleMark, markStyle(mark, SAMPLE_INK)]} />
      ))}
      {picture}
      {sun.map((mark, i) => (
        <View key={'sun' + i} style={[styles.sampleMark, markStyle(mark, SAMPLE_INK)]} />
      ))}
    </View>
  );
});

/**
 * The overview beside the sample (TASK-0077): the whole area in small, and a frame round the part the sample shows.
 * `picture` is drawn first, under the lines and the frame; it is the place for the tone (TASK-0078). Without lines and a
 * frame the box is empty. The box's children take no touches, so a touch's place is measured from the box itself.
 */
const ToneOverview = React.memo(function ToneOverview({lines, frame, picture}: {lines: ToneMark[]; frame: OverviewFrameBox[]; picture?: React.ReactNode}): React.JSX.Element {
  return (
    <View style={styles.sample}>
      <View style={styles.overviewPicture} pointerEvents="none">
        {picture}
        {lines.map((mark, i) => (
          <View key={'line' + i} style={[styles.sampleMark, markStyle(mark, SAMPLE_INK)]} />
        ))}
        {frame.map((box, i) => (
          <View
            key={'frame' + i}
            style={[
              styles.sampleMark,
              {left: box.left * PAGE_PX, top: box.top * PAGE_PX, width: box.width * PAGE_PX, height: box.height * PAGE_PX, borderWidth: box.border * PAGE_PX},
              box.black ? styles.frameBlack : styles.frameWhite,
            ]}
          />
        ))}
      </View>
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
  wide,
  onPress,
  children,
}: {
  name: string;
  description?: string;
  bold?: boolean;
  dim?: boolean;
  /** The control is as wide as it needs, not the control column's width; the name and the text take the rest. */
  wide?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}): React.JSX.Element {
  const inner = (
    <>
      <View style={[styles.settingText, wide && styles.settingTextWide]}>
        <Text style={[styles.settingName, bold && styles.settingNameBold]}>{name}</Text>
        {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
      </View>
      {children ? <View style={wide ? styles.settingWide : styles.settingControl}>{children}</View> : null}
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
 * A scrolling list that fills the space above the footer. While part of a row lies below the window's bottom edge,
 * "▼ More below" shows over that edge, so a row below the Fill button is not missed. Under its last row the list has
 * empty room as high as the bar, so at the end no row lies under the bar (showsMoreBelow, TASK-0038). The bar has a
 * black line along its top (TASK-0065).
 */
function ListWindow({children}: {children: React.ReactNode}): React.JSX.Element {
  const sizes = useRef({content: 0, window: 0, y: 0});
  const [more, setMore] = useState(false);
  const update = () => setMore(showsMoreBelow(sizes.current.content, sizes.current.window, sizes.current.y));
  /**
   * The end of a drag or of a glide. Scroll events come at most every 100 ms and Android sends no last one when the
   * list stops, so the position is read here too, and one line goes to the device log (TASK-0038).
   */
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    sizes.current.y = e.nativeEvent.contentOffset.y;
    const {content, window: windowHeight, y} = sizes.current;
    logLine(listLine(content, windowHeight, y, showsMoreBelow(content, windowHeight, y)));
    update();
  };
  return (
    <View style={styles.scroll}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.listEnd}
        scrollEventThrottle={100}
        onScrollEndDrag={settle}
        onMomentumScrollEnd={settle}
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

function App(): React.JSX.Element {
  const [subPage, setSubPage] = useState<'main' | 'tone' | 'fade' | 'shadow' | 'layer'>('main');
  /** Which screen the last button press opened: Shape tone or Edge tone. */
  const [kind, setKind] = useState<ScreenKind>('fill');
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
    /** How full the bar is; it never goes back during a fill. */
    share: number;
  } | null>(null);
  /**
   * Whether the running fill could ask the tablet to stay awake, and whether the tablet slept all the same since the
   * plugin's code was loaded. The fill's clock in `drawTone` sends both (setAwakeListener); they decide SLEEP_NOTICE.
   */
  const [awake, setAwake] = useState<AwakeNews>({asked: false, sleptWhileHeld: false});
  /** Counts the openings: it is in the key of every piece of work, so nothing from an earlier opening is current. */
  const [opening, setOpening] = useState(0);
  /** The times of the taps not yet taken up by the work (see the work's effect below). */
  const tapsWaiting = useRef<number[]>([]);
  /** The time of the tap being handled, so its changes to two groups of settings count as one tap (oneTap). */
  const tapScope = useRef<{at: number | null}>({at: null});
  /** The taps the running work answers: the first one's time and how many. */
  const tapsAnswered = useRef<{first: number; taps: number} | null>(null);
  /** The taps whose result the screen is about to show, for the "tap to result" line. */
  const tapsShown = useRef<{first: number; taps: number} | null>(null);
  /** The pieces of tone maths worked out, each with the key of the settings it was worked out for (TASK-0028). */
  const work = useRef<WorkStore>(new Map());
  /** Counts the pieces worked out, so the screen draws again when one is ready. */
  const [workShown, setWorkShown] = useState(0);

  /**
   * Changes some shared choices by hand, and keeps them for the next opening of either screen. A change of Hand or
   * "Toward the light" clears the chosen preset; any other row leaves it (changeRows).
   */
  const change = useCallback((patch: Partial<Omit<ToneSettings, 'preset'>>) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setSettings(prev => {
      const next = changeRows(prev, patch);
      rememberSettings(next);
      return next;
    });
  }, []);

  /** A tap on a preset: sets its Pattern, Hand and "Toward the light", shows it as chosen, and keeps them (applyStyle). */
  const pickPreset = useCallback((preset: Style) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setSettings(prev => {
      const next = applyStyle(prev, preset);
      rememberSettings(next);
      return next;
    });
  }, []);

  /** Changes some of Edge tone's own choices, and keeps them for the next opening. */
  const changeEdge = useCallback((patch: Partial<EdgeSettings>) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setEdge(prev => {
      const next = {...prev, ...patch};
      rememberEdgeSettings(next);
      return next;
    });
  }, []);

  useEffect(() => {
    setProgressListener((stage, label, fraction) => setStep(before => ({stage, label, fraction, share: barShare(before?.share ?? 0, stage, fraction)})));
    return () => setProgressListener(null);
  }, []);

  useEffect(() => {
    setAwakeListener(setAwake);
    return () => setAwakeListener(null);
  }, []);

  useEffect(() => {
    const sub = PluginManager.registerButtonListener({
      onButtonPress: (event: {id: number}) => {
        const opened = openingFor(event.id);
        if (!opened) {
          return;
        }
        setKind(opened);
        const start = recallSettings();
        const startEdge = recallEdgeSettings();
        logLine(openLine(opened, CODE_LOADED_AT, Date.now(), start, startEdge));
        forgetWork(work.current);
        pictureMaker.reset();
        tapsShown.current = null;
        tapsWaiting.current = [];
        tapsAnswered.current = null;
        setOpening(n => n + 1);
        setSubPage('main');
        setMessage('');
        setStep(null);
        setPage(null);
        setOutline(null);
        setLayers(null);
        setSettings(start);
        setEdge(startEdge);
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
    // pictureMaker is made once, so this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {pattern, density, hand, towardLight, shading, fadeToward, fadeTo, light, boundary, reach, core} = settings;
  /** The maths' fade shape for the Shading page's choices: the Tone page greys "Toward the light" by it. */
  const fadeShape = fadeOf(settings).shape;
  /** The pattern this screen draws: in Edge tone, Strokes when it was picked there. */
  const shownPattern: EdgePattern = kind === 'edge' ? edgePatternOf(pattern, edge.strokes) : pattern;

  // The tone maths runs after the screen has shown a tap (TASK-0028; the rules are in src/plan.ts, "The work after a
  // tap"). `work` keeps each piece worked out with the key of the settings it was worked out for. The main screen works
  // out the sample and the area or band with all its marks, and so do the Tone, Shading and Shadow pages: the sample
  // shows a piece of the user's own drawing, cut from those marks. A piece whose settings have not changed is not
  // worked out again.
  const selection = page && outline ? {strokes: outline.strokes, page: page.size} : null;
  const keys = workKeys(kind, settings, edge, opening);
  useEffect(() => {
    // The taps made since the last run started join the taps the work answers; a cancelled run's taps carry over.
    const waiting = tapsWaitingCount(tapsWaiting.current);
    tapsWaiting.current = [];
    if (waiting) {
      const before = tapsAnswered.current;
      tapsAnswered.current = {first: before ? before.first : waiting.first, taps: (before ? before.taps : 0) + waiting.taps};
    }
    const inputs: WorkInputs = {
      kind,
      settings,
      edge,
      selection: page && outline ? {strokes: outline.strokes, page: page.size} : null,
      sampleBox: SAMPLE_BOX,
      toneScene: TONE_SAMPLE,
      edgeScene: EDGE_SAMPLE,
    };
    const keysNow = workKeys(kind, settings, edge, opening);
    noteWanted(work.current, keysNow);
    const todo = workOnPage(kind, subPage, inputs.selection !== null).filter(piece => workNeeded(work.current, piece, keysNow));
    if (todo.length === 0) {
      // Nothing to work out, such as after a tap on Old tone or Layer: those taps have no result to wait for.
      tapsAnswered.current = null;
      return;
    }
    // One piece per turn of a timer, the first WORK_DELAY_MS after this render. A tap in between draws the screen
    // again, and this effect's cleanup stops the pieces not yet worked out; the next run starts from the new settings.
    return runInTurns(
      todo.map(piece => () => {
        if (!workNeeded(work.current, piece, keysNow)) {
          return undefined; // The made-up sample, now that the marks before it are ready.
        }
        if (isNativePiece(kind, piece)) {
          // The module answers later; the screen answers taps meanwhile, and the next piece waits (TASK-0054).
          return bringUpToDateLater(work.current, piece, keysNow, inputs, logLine, Date.now, readNativeGrid).then(count => {
            if (count > 0 && WORK_SHOWN.includes(piece)) {
              setWorkShown(n => n + 1);
            }
          });
        }
        if (bringUpToDate(work.current, piece, keysNow, inputs, logLine, Date.now) > 0 && WORK_SHOWN.includes(piece)) {
          setWorkShown(n => n + 1);
        }
        return undefined;
      }),
      (run, k) => {
        const timer = setTimeout(run, k === 0 ? WORK_DELAY_MS : 0);
        return () => clearTimeout(timer);
      },
      () => {
        // Taps whose picture is still loading are counted with these.
        const waitingToShow = tapsShown.current;
        const answered = tapsAnswered.current;
        tapsShown.current = waitingToShow && answered ? {first: waitingToShow.first, taps: waitingToShow.taps + answered.taps} : (answered ?? waitingToShow);
        tapsAnswered.current = null;
        setWorkShown(n => n + 1);
      },
    );
  }, [kind, settings, edge, page, outline, subPage, opening]);

  /** The marks Fill draws, ready only when every piece belongs to the settings on the screen. */
  const fillNow: FillState = fillStateOf(kind, currentWork(work.current, keys), settings, edge);
  // The first line and the sample show the latest ones worked out in this opening until the new ones are ready, so a
  // tap does not blank them first and draw them again after. The cost line and Fill never use them.
  const foundShown: InsideRead | EdgeRead | undefined = kind === 'edge' ? latestWork(work.current, 'bandShare', kind, opening) : latestWork(work.current, 'area', kind, opening);
  const madeUpSample = latestWork(work.current, 'sample', kind, opening) ?? (kind === 'edge' ? EDGE_SAMPLE_EMPTY : TONE_SAMPLE_EMPTY);
  const marksShown = latestWork(work.current, 'marks', kind, opening);

  // The sample shows a piece of the user's own drawing at actual size (FEAT-0012): the window, a box-sized rectangle of
  // the page. `dragged` is the corner the user moved it to, in page pixels; none means the starting place, and a new
  // opening (a new lasso) forgets it. The decisions are made in src/plan.ts; this only draws and listens.
  const [dragged, setDragged] = useState<{opening: number; at: Point} | null>(null);
  const keptCorner = dragged && dragged.opening === opening ? dragged.at : null;
  const lassoStrokes = outline ? outline.strokes : null;
  const sampleWindow = useMemo(() => {
    const strokes = lassoStrokes ?? [];
    const found = foundRegionOf(foundShown);
    return {at: sampleCorner(kind, found, strokes, SAMPLE_BOX, keptCorner), limits: sampleLimits(kind, found, strokes)};
  }, [kind, foundShown, lassoStrokes, keptCorner]);
  /** True when the fill has marks to show a piece of; else the sample keeps the made-up scene. */
  const hasReal = sampleWindow.at !== null && !!marksShown && !('error' in marksShown);
  // The overview beside the sample (TASK-0077) shows only with the real sample, else it is an empty box. Its picture
  // does not change while the window moves; only the frame does.
  const pageView = useMemo(() => overviewView(kind, foundRegionOf(foundShown), lassoStrokes ?? [], SAMPLE_BOX, SAMPLE_SIDE), [kind, foundShown, lassoStrokes]);

  // The Kotlin module draws the two boxes' tone as pictures (TASK-0078). The maker asks for them and keeps them; when it
  // fails, the Views below take over.
  const [, setPicturesShown] = useState(0);
  const [pictureMaker] = useState(() => createPictureMaker(readNativePictures, logLine, Date.now, () => setPicturesShown(n => n + 1)));
  const [pictureEvents] = useState<PictureEvents>(() => ({
    onLoad: (box, uri) => pictureMaker.loaded(box, uri),
    onError: (box, uri, reason) => pictureMaker.loadFailed(box, uri, reason),
  }));
  // Pictures are drawn only from marks of the settings on the screen; until those are ready the old pictures stay.
  const marksNow = currentWork(work.current, keys, ['marks']).marks;
  let wanted: Record<PictureBox, WantedPicture> | 'hold' | null = hasReal ? 'hold' : null;
  if (hasReal && sampleWindow.at && pageView && marksNow && !('error' in marksNow)) {
    const parts = pictureParts(kind, settings, edge.strokes, sampleWindow.at, SAMPLE_BOX, pageView, SAMPLE_SIDE);
    const marks = () => pictureMarks(marksNow.marks, marksNow.background ?? [], lassoStrokes ?? []);
    const kept = keptPictureOf(marksNow);
    wanted = {sample: {marksKey: keys.marks, marks, kept, part: parts.sample}, overview: {marksKey: keys.marks, marks, kept, part: parts.overview}};
  }
  const wantedSampleKey = wanted && wanted !== 'hold' ? pictureKey(wanted.sample) : null;
  useEffect(() => {
    for (const box of ['sample', 'overview'] as const) {
      pictureMaker.want(box, wanted && wanted !== 'hold' ? wanted[box] : wanted);
    }
  });
  const samplePictures = pictureMaker.pictures('sample');
  const overviewPictures = pictureMaker.pictures('overview');
  const byViews = pictureMaker.failed();
  // Once the screen shows the result of some taps, the device log gets the time from the first of them: when the
  // sample's new picture has loaded, or at once when no picture is to come.
  const sampleSettled = byViews || wanted === null || (wantedSampleKey !== null && samplePictures.shown?.key === wantedSampleKey);
  // The line names the settings of the screen it reports, so a time can be matched with its settings.
  const tapSettings = useRef(settings);
  tapSettings.current = {...settings, pattern: shownPattern as Pattern};
  useEffect(() => {
    const shown = tapsShown.current;
    if (shown && sampleSettled) {
      tapsShown.current = null;
      logLine(tapLine(shown.first, Date.now(), shown.taps, tapSettings.current));
    }
  }, [workShown, sampleSettled]);

  // The comparison of the module's lines with the JavaScript's waits until both pictures show them (TASK-0079). It takes
  // seconds, so it runs a moment later, after the screen has drawn them.
  const bothShown =
    !!marksNow &&
    (byViews || (wanted !== null && wanted !== 'hold' && samplePictures.shown?.key === pictureKey(wanted.sample) && overviewPictures.shown?.key === pictureKey(wanted.overview)));
  useEffect(() => {
    if (!bothShown) {
      return;
    }
    const marksKey = keys.marks;
    const timer = setTimeout(() => compareLinesOnScreen(marksKey), 500);
    return () => clearTimeout(timer);
  }, [bothShown, keys.marks]);

  // The sample's marks are cut and laid out as Views only when there is no picture to show them.
  const realViews = useMemo(
    () => (byViews && sampleWindow.at ? realSample(kind, marksShown, lassoStrokes ?? [], sampleWindow.at, SAMPLE_BOX, settings, edge) : null),
    [byViews, kind, marksShown, lassoStrokes, sampleWindow, settings, edge],
  );
  /** True once the sample shows the user's own drawing, by picture or by Views. */
  const realOn = hasReal && (realViews !== null || samplePictures.shown !== null);
  const sun = useMemo(() => sampleSun(kind, settings, SAMPLE_BOX), [kind, settings]);
  // Before the first picture has loaded, the made-up scene stays under it.
  const underPicture = realViews ?? (hasReal && samplePictures.shown ? null : madeUpSample);
  // The picture elements are kept until a picture changes, so that the memoised boxes are not drawn again without need.
  const {shown: sampleNew, loading: sampleLoading} = samplePictures;
  const samplePicture = useMemo(
    () => (hasReal ? <BoxPicture box="sample" pictures={{shown: sampleNew, loading: sampleLoading}} events={pictureEvents} /> : null),
    [hasReal, sampleNew, sampleLoading, pictureEvents],
  );
  const {shown: overviewNew, loading: overviewLoading} = overviewPictures;
  const overviewPicture = useMemo(
    () => (hasReal ? <BoxPicture box="overview" pictures={{shown: overviewNew, loading: overviewLoading}} events={pictureEvents} /> : null),
    [hasReal, overviewNew, overviewLoading, pictureEvents],
  );
  const overviewShown = useMemo(() => (realOn && pageView ? {view: pageView, lines: byViews ? overviewLines(pageView, lassoStrokes ?? []) : NO_LINES} : null), [realOn, pageView, byViews, lassoStrokes]);
  const overviewFrameShown = useMemo(() => (overviewShown && sampleWindow.at ? overviewFrame(overviewShown.view, sampleWindow.at, SAMPLE_BOX) : NO_FRAME), [overviewShown, sampleWindow]);
  // What the touch handlers need, kept in a ref so they are made once.
  const sampleNow = useRef({window: sampleWindow, opening, view: overviewShown?.view ?? null});
  sampleNow.current = {window: sampleWindow, opening, view: overviewShown?.view ?? null};
  const sampleTouch = useRef<{from: Point; drawnAt: number; moves: number; at: Point} | null>(null);
  const lastSampleTap = useRef<SampleTouch | null>(null);
  const samplePan = useRef(
    PanResponder.create({
      // The sample takes the touch and keeps it, so the page's list does not scroll while the finger moves on it.
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        const {window} = sampleNow.current;
        if (window.at) {
          sampleTouch.current = {from: window.at, drawnAt: Date.now(), moves: 0, at: window.at};
        }
      },
      onPanResponderMove: (_event, gesture) => {
        const touch = sampleTouch.current;
        const {window, opening: now} = sampleNow.current;
        if (!touch || !window.limits || isTap(Math.hypot(gesture.dx, gesture.dy))) {
          return;
        }
        // Layout units to page pixels. The finger carries the picture: the corner moves the other way.
        const ratio = PixelRatio.get();
        touch.at = moveSample(touch.from, gesture.dx * ratio, gesture.dy * ratio, window.limits, SAMPLE_BOX);
        if (redrawDuringDrag(touch.drawnAt, Date.now())) {
          touch.drawnAt = Date.now();
          touch.moves += 1;
          setDragged({opening: now, at: touch.at});
        }
      },
      onPanResponderRelease: (event, gesture) => {
        const touch = sampleTouch.current;
        sampleTouch.current = null;
        const moved = Math.hypot(gesture.dx, gesture.dy);
        const ended: SampleTouch = {at: Date.now(), x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, moved};
        const double = isDoubleTap(lastSampleTap.current, ended);
        lastSampleTap.current = double ? null : ended;
        if (double) {
          setDragged(null);
        } else if (touch && !isTap(moved)) {
          setDragged({opening: sampleNow.current.opening, at: touch.at});
          logLine(sampleDragLine(touch.at, touch.moves));
        }
      },
      onPanResponderTerminate: () => {
        sampleTouch.current = null;
      },
    }),
  ).current;

  // A tap or a drag on the overview moves the frame (TASK-0077). The finger carries the window there, the opposite way
  // from a drag on the sample. The drawing again during a drag follows the sample's rule.
  const overviewTouch = useRef<{view: OverviewView; from: Point; grabbed: Point; drawnAt: number; moves: number; at: Point; dragging: boolean} | null>(null);
  const overviewPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: event => {
        const {window, view} = sampleNow.current;
        if (window.at && view) {
          const ratio = PixelRatio.get();
          const grabbed = {x: (event.nativeEvent.locationX - SAMPLE_FRAME) * ratio, y: (event.nativeEvent.locationY - SAMPLE_FRAME) * ratio};
          overviewTouch.current = {view, from: window.at, grabbed, drawnAt: Date.now(), moves: 0, at: window.at, dragging: false};
        }
      },
      onPanResponderMove: (_event, gesture) => {
        const touch = overviewTouch.current;
        const {window, opening: now} = sampleNow.current;
        // Once the finger has moved far enough for a drag, it stays a drag, also when it comes back.
        if (!touch || !window.limits || (!touch.dragging && isTap(Math.hypot(gesture.dx, gesture.dy)))) {
          return;
        }
        touch.dragging = true;
        const ratio = PixelRatio.get();
        touch.at = overviewCorner(touch.view, touch.from, touch.grabbed, {x: gesture.dx * ratio, y: gesture.dy * ratio}, window.limits, SAMPLE_BOX);
        if (redrawDuringDrag(touch.drawnAt, Date.now())) {
          touch.drawnAt = Date.now();
          touch.moves += 1;
          setDragged({opening: now, at: touch.at});
        }
      },
      onPanResponderRelease: (_event, gesture) => {
        const touch = overviewTouch.current;
        overviewTouch.current = null;
        const {window, opening: now} = sampleNow.current;
        if (!touch || !window.limits) {
          return;
        }
        const ratio = PixelRatio.get();
        const tap = !touch.dragging && isTap(Math.hypot(gesture.dx, gesture.dy));
        const at = overviewCorner(touch.view, touch.from, touch.grabbed, tap ? null : {x: gesture.dx * ratio, y: gesture.dy * ratio}, window.limits, SAMPLE_BOX);
        setDragged({opening: now, at});
        logLine(overviewLine(at, touch.moves));
      },
      onPanResponderTerminate: () => {
        overviewTouch.current = null;
      },
    }),
  ).current;

  /** The layer the tone goes on, as chosen in the layer row. */
  const layerChoice: LayerChoice = useMemo(() => (layerPick === 'new' ? {kind: 'new', name: newName} : {kind: 'existing', layerId: layerPick}), [layerPick, newName]);
  const layerTarget = layers ? resolveLayerChoice(layers, layerChoice) : null;
  /** Said at the top of the page before Fill, so the page need not stay open after it. */
  const emptiesUndo = undoNotice(outline ? outline.layers : null, layerTarget, settings.oldTone);
  const verdict = layersVerdict(layers);
  const noLayers = layers !== null && !verdict.canFill;
  /** The line above Fill: "Working out the tone…" until the marks belong to the settings on the screen, then the cost. */
  const mainLine = fillLine('main', fillNow);
  const canFill = !!page && !busy && fillNow.state === 'ready' && mainLine.canFill && verdict.canFill && layerTarget !== null;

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
    // Only marks worked out for the settings on the screen are drawn: fillNow is ready only then.
    if (filling.current || !page || fillNow.state !== 'ready' || fillNow.marks.length === 0) {
      return;
    }
    // The groups Fill sends: the background's marks first when one is drawn, then the pattern's, each in its colour.
    const {groups, region} = fillNow;
    filling.current = true;
    setBusy(true);
    setMessage('');
    try {
      const report = await drawTone(groups, page, {
        layer: layerChoice,
        oldTone: settings.oldTone,
        region,
        outlineLayers: outline ? outline.layers : null,
      });
      if (closesAfterFill(report, emptiesUndo !== null)) {
        closeScreen();
        return;
      }
      setMessage(fillMessage(report, shownPattern, groups.length > 1));
    } catch (e) {
      setMessage('The tone was not drawn. ' + (e as Error).message);
    } finally {
      filling.current = false;
      setBusy(false);
      setStep(null);
    }
  }, [page, fillNow, settings, shownPattern, layerChoice, outline, emptiesUndo]);

  const choiceButton = (key: string, label: string, on: boolean, onPress: () => void) => (
    <Pressable key={key} accessibilityLabel={label} style={[styles.choice, on && styles.choiceOn]} onPress={onPress}>
      <Text style={[styles.choiceText, on && styles.choiceOnText]}>{label}</Text>
    </Pressable>
  );

  /**
   * A group of choice buttons, one per choice, the chosen one in black, side by side. Rows with more than four choices
   * are drop-downs instead (dropDownRow). A `value` of null shows no choice as chosen.
   */
  const choiceGroup = <T extends string | number | boolean>(choices: Choice<T>[], value: T | null, onPick: (v: T) => void) => (
    <View style={styles.choiceGroup}>{choices.map(c => choiceButton(String(c.value), c.label, c.value === value, () => onPick(c.value)))}</View>
  );

  /** A row with a group of choice buttons. On the Tone page a row that does nothing for the pattern is greyed out. */
  const choiceRow = <T extends string | number>(key: RowKey, choices: Choice<T>[], value: T | null, onPick: (v: T) => void) => (
    <SettingRow key={key} name={ROW_NAMES[key]} description={rowDescription(kind, key)} dim={!rowApplies(kind, shownPattern, key, fadeShape, boundary)}>
      {choiceGroup(choices, value, onPick)}
    </SettingRow>
  );

  /**
   * A row whose control is a drop-down: a box with the chosen value, and a tap opens the list over the page. Its name,
   * text and greying are those of a row of buttons, and a greyed-out row takes no tap. A `value` of null, as the Preset
   * row has after Hand or "Toward the light" was changed by hand, shows an empty box and no tick in the list.
   */
  const dropDownRow = <T extends string | number>(key: RowKey, choices: Choice<T>[], value: T | null, onPick: (v: T) => void) => (
    <SettingRow key={key} name={ROW_NAMES[key]} description={rowDescription(kind, key)} dim={!rowApplies(kind, shownPattern, key, fadeShape, boundary)}>
      <DropDown<T | null>
        name={ROW_NAMES[key]}
        value={value}
        choices={choices}
        onChange={v => {
          if (v !== null) {
            onPick(v);
          }
        }}
      />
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
   * The Tone and Shading rows of the main screen: a button, the settings of the page under it, and a tap opens the
   * page. Not while a fill runs. With a solid tone the Shading row is greyed out and says why; its settings are kept.
   */
  const toneValues = kind === 'edge' ? edgeToneSummary(settings, edge.strokes) : toneSummary({...settings, fade: fadeShape});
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

  /** A row of the Shading page, greyed out when it does nothing for the chosen shading and light (fadeRowApplies). */
  const fadePageRow = (key: FadeRowKey, control: React.ReactNode) => (
    <SettingRow key={key} name={FADE_ROW_NAMES[key]} description={FADE_ROW_DESCRIPTIONS[key]} dim={!fadeRowApplies(shading, key, light)}>
      {control}
    </SettingRow>
  );

  /**
   * The Light pad: the eight arrows with "Front" in the middle, the chosen one black. It sets the one shared light, so
   * Shape tone's shading and Edge tone always agree. On the Shading page, Front also sets "Fades toward" to Middle
   * (pickLight).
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
   * runs.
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

  /**
   * The Background row of the Tone page, on both screens (TASK-0034, TASK-0036): squares as Shade's, None first as a
   * white square with the word. Greyed out with Solid. Its text says when the marks have the background's colour
   * (backgroundDescription), judged by the pattern drawn: Strokes in Edge tone takes a background.
   */
  const backgroundRow = (
    <SettingRow key="background" name={ROW_NAMES.background} description={backgroundDescription({...settings, pattern: shownPattern})} dim={!rowApplies(kind, shownPattern, 'background')}>
      <View style={styles.swatches}>
        {BACKGROUND_CHOICES.map(c => (
          <Pressable key={c.label} accessibilityLabel={c.label} style={[styles.swatchFrame, c.value === settings.background && styles.swatchFrameOn]} onPress={() => change({background: c.value})}>
            {c.swatch === null ? (
              <View style={[styles.swatch, styles.swatchWord]}>
                <Text style={styles.swatchWordText}>{c.label}</Text>
              </View>
            ) : (
              <View style={[styles.swatch, {backgroundColor: c.swatch}]} />
            )}
          </Pressable>
        ))}
      </View>
    </SettingRow>
  );

  /**
   * The "Background covers" row, the last row of Shape tone's Shading page (TASK-0037, TASK-0038): Whole shape or Shade
   * only. Greyed out unless a background is drawn and Shading is Flat or Form (coversApplies); its text says when no
   * background is drawn.
   */
  const coversRow = (
    <SettingRow key="covers" name={COVERS_ROW_NAME} description={coversDescription(settings)} dim={!coversApplies(settings)}>
      {choiceGroup(COVERS_CHOICES, settings.covers, v => change({covers: v}))}
    </SettingRow>
  );

  const layerValue = layerPick === 'new' ? (newName.trim() === '' ? 'New layer' : newName.trim()) : layerTarget?.name ?? '';
  const layerRow = (
    <SettingRow key="layer" name={ROW_NAMES.layer} description={layerDescription(settings.shade, backgroundOn(kind, settings, edge.strokes))} onPress={busy ? undefined : () => setSubPage('layer')}>
      <View style={styles.controls}>
        <Text style={styles.value}>{layerValue}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </SettingRow>
  );

  /** The settings show once the lines and the layers are read, unless the note has no layers to fill on. */
  const settingsShown = selection !== null && layers !== null && !noLayers;

  const firstLine = (() => {
    if (!selection) {
      return message !== '' && !busy ? '' : 'Reading the selection…';
    }
    return foundShown ? foundLine(foundShown) : 'Reading the selection…';
  })();

  /**
   * The Sample row, under the title bar of the main screen and of the Tone, Shading and Shadow pages: the name and text
   * at the left, then the overview of the whole area, then the sample. It stays there while the rows under it scroll.
   */
  const sampleRow = (
    <SettingRow name={SAMPLE_NAME} description={sampleDescription(kind, realOn)} wide>
      <View {...overviewPan.panHandlers}>
        <ToneOverview
          lines={overviewShown?.lines ?? NO_LINES}
          frame={overviewFrameShown}
          // Mounted before the first picture has loaded, so that it can load; the frame waits for the sample.
          picture={overviewPicture}
        />
      </View>
      <View {...samplePan.panHandlers}>
        <ToneSample
          marks={underPicture?.marks ?? NO_LINES}
          shade={(underPicture ?? madeUpSample).shade}
          ground={(underPicture ?? madeUpSample).ground}
          outlines={underPicture?.outlines ?? NO_OUTLINES}
          sun={hasReal ? sun : madeUpSample.sun}
          background={underPicture?.background}
          picture={samplePicture}
        />
      </View>
    </SettingRow>
  );

  /**
   * Under the rows of the Tone, Shading and Shadow pages: what the fill costs, when the marks were worked out for the
   * settings on the screen; while they are being worked out after a change there, a line that says so.
   */
  const subLine = fillLine('sub', fillNow);
  const subPageFooter = (
    <View style={styles.footer}>
      {subLine.text !== null && <Text style={styles.footerMessage}>{subLine.text}</Text>}
    </View>
  );

  /**
   * How far the whole fill is, for the one bar of squares: each step has its share of the bar. While the marks are drawn,
   * the fill's clock in `drawTone` sends the share of the drawing step by the time the tablet was awake.
   */
  const fillShare = step ? step.share : 0;

  /**
   * The step in words and the one bar of squares while a fill runs. Under them, that the tablet's sleep holds the fill
   * up, unless the fill holds the tablet awake and no sleep has been noticed during such a hold (sleepNoticeShown).
   */
  const progressRow = (
    <>
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel} numberOfLines={1}>
          {step ? step.label : 'Filling…'}
        </Text>
        <Text style={styles.progressBar}>{progressBar(fillShare)}</Text>
      </View>
      {sleepNoticeShown(awake) && <Text style={styles.footerMessage}>{SLEEP_NOTICE}</Text>}
    </>
  );

  const footer = (
    <View style={styles.footer}>
      {busy ? (
        progressRow
      ) : (
        <>
          {settingsShown && mainLine.text !== null && <Text style={styles.footerMessage}>{mainLine.text}</Text>}
          {message !== '' && <Text style={styles.footerMessage}>{message}</Text>}
        </>
      )}
      <Pressable style={[styles.fillButton, !canFill && styles.disabled]} disabled={!canFill} onPress={fill}>
        <Text style={styles.fillButtonText}>Fill</Text>
      </Pressable>
    </View>
  );

  if (subPage === 'tone') {
    return (
      <DropDownHost>
        <View style={styles.container}>
          <TitleBar title="Tone" onBack={() => setSubPage('main')} />
          {sampleRow}
          <ListWindow>
            {kind === 'edge'
              ? dropDownRow('style', STYLE_CHOICES, settings.preset, v =>
                  oneTap(tapScope.current, Date.now(), () => {
                    pickPreset(v);
                    changeEdge({strokes: applyEdgeStyle({pattern, hand, towardLight}, edge.strokes, v).strokes});
                  }),
                )
              : dropDownRow('style', STYLE_CHOICES, settings.preset, pickPreset)}
            {kind === 'edge'
              ? dropDownRow('pattern', EDGE_PATTERN_CHOICES, shownPattern, v =>
                  oneTap(tapScope.current, Date.now(), () => {
                    const picked = pickEdgePattern(v);
                    change(picked.settings);
                    changeEdge({strokes: picked.strokes});
                  }),
                )
              : dropDownRow('pattern', PATTERN_CHOICES, settings.pattern, v => change({pattern: v}))}
            {dropDownRow('angle', ANGLE_CHOICES, settings.angle, v => change({angle: v}))}
            {densityRow}
            {choiceRow('size', SIZE_CHOICES, settings.size, v => change({size: v}))}
            {choiceRow('hand', HAND_CHOICES, settings.hand, v => change({hand: v}))}
            {choiceRow('towardLight', TOWARD_LIGHT_CHOICES, settings.towardLight, v => change({towardLight: v}))}
            {shadeRow}
            {tonePageRows(kind).includes('background') && backgroundRow}
          </ListWindow>
          {subPageFooter}
        </View>
      </DropDownHost>
    );
  }

  if (subPage === 'fade') {
    return (
      <DropDownHost>
        <View style={styles.container}>
          <TitleBar title={ROW_NAMES.fade} onBack={() => setSubPage('main')} />
          {sampleRow}
          <ListWindow>
            {fadePageRow(
              'shading',
              choiceGroup(SHADING_CHOICES, shading, v => change({shading: v})),
            )}
            {fadePageRow('light', lightPad('fade'))}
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
              <DropDown name={FADE_ROW_NAMES.reach} value={reach} choices={REACH_CHOICES} onChange={v => change({reach: v})} />,
            )}
            {fadePageRow(
              'core',
              choiceGroup(CORE_CHOICES, core, v => change({core: v})),
            )}
            {shadingPageRows(kind).includes('covers') && coversRow}
          </ListWindow>
          {subPageFooter}
        </View>
      </DropDownHost>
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
          {canMakeLayer(layers ?? []) ? (
            <SettingRow name="+ New layer" bold onPress={() => pickLayer('new', layerPick === 'new' ? newName : freshLayerName(layers ?? []))}>
              {layerPick === 'new' && <Tick />}
            </SettingRow>
          ) : (
            <>
              <SettingRow name="+ New layer" bold dim />
              <Text style={styles.layerFullNote}>{FULL_PAGE_LAYER_MESSAGE}</Text>
            </>
          )}
          {layerPick === 'new' && (
            <View style={styles.nameBox}>
              <TextInput style={styles.nameInput} value={newName} onChangeText={t => pickLayer('new', t)} placeholder="Layer name" placeholderTextColor="#777777" autoCorrect={false} />
            </View>
          )}
        </ListWindow>
      </View>
    );
  }

  const unread = outline && !outline.shapesOnly ? unreadSentence(outline.unread) : null;
  return (
    <View style={styles.container}>
      <TitleBar title={SCREEN_TITLES[kind]} />
      {(firstLine !== '' || outline?.shapesOnly || unread !== null || noLayers || emptiesUndo !== null) && (
        <View style={styles.foundBand}>
          {firstLine !== '' && <Text style={styles.found}>{firstLine}</Text>}
          {outline?.shapesOnly && <Text style={styles.found}>{SHAPES_ONLY_MESSAGE}</Text>}
          {unread !== null && <Text style={styles.found}>{unread}</Text>}
          {noLayers && <Text style={styles.found}>{verdict.message}</Text>}
          {emptiesUndo !== null && <Text style={styles.found}>{emptiesUndo}</Text>}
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
  // The back arrow is drawn as a square with two white sides, turned 45 degrees, so it is as tall as ✕. A ‹ character is only as tall as a small letter.
  backChevron: {
    width: 22,
    height: 22,
    marginLeft: 8,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#ffffff',
    transform: [{rotate: '45deg'}],
  },
  scroll: {flex: 1},
  // The bar "▼ More below" and the empty room under a list's last row have the same height (TASK-0038). The bar's black
  // line is inside its height, so the text is centred in what lies under the line (TASK-0065).
  moreBelow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: MORE_BELOW_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: '#ffffff',
    borderTopWidth: 2,
    borderTopColor: '#000000',
  },
  listEnd: {paddingBottom: MORE_BELOW_HEIGHT},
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
    marginHorizontal: ROW_MARGIN,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  // The Sample row: the two boxes stand right of the name and the text.
  settingTextWide: {marginRight: 0},
  settingWide: {flexDirection: 'row', gap: SAMPLE_GAP, marginLeft: SAMPLE_GAP},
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
  spread: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatches: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center', gap: 16},
  // The button of the Tone and Shading rows: as wide as the control column, with its word and › in the middle.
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
  // The frame lies outside the box: inside the border the sample and the overview are exactly their size.
  sample: {
    width: SAMPLE_BOX.width * PAGE_PX + 2 * SAMPLE_FRAME,
    height: SAMPLE_BOX.height * PAGE_PX + 2 * SAMPLE_FRAME,
    borderWidth: SAMPLE_FRAME,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  sampleMark: {position: 'absolute'},
  picture: {position: 'absolute', left: 0, top: 0, width: SAMPLE_BOX.width * PAGE_PX, height: SAMPLE_BOX.height * PAGE_PX},
  overviewPicture: {flex: 1},
  frameBlack: {borderColor: SAMPLE_INK},
  frameWhite: {borderColor: '#ffffff'},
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
  // The None square of the Background row: white, with the word in it.
  swatchWord: {backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center'},
  swatchWordText: {fontSize: 14, color: '#000000'},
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
  layerFullNote: {marginHorizontal: 28, marginTop: 8, marginBottom: 16, fontSize: 18, color: '#000000'},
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
