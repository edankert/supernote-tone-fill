/**
 * The Tone Fill screen, opened from the "Shape tone" and "Edge tone" items in the lasso menu.
 * It reads the lassoed lines. "Shape tone" shows one row per setting and fills the inside of the outline on "Fill".
 * "Edge tone" shows its own rows (Shadow, which opens the Shadow page; no Shading or Inner shapes) and puts tone in a
 * band beside the lines. "Cancel" and "Fill" are in the title bar, every message stands in the band right under it, and
 * the "?" at the band's end opens the help page.
 * @format
 */

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Dimensions, Image, PanResponder, PixelRatio, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {DropDown, DropDownHost} from './src/DropDown';
import {HelpPage} from './src/HelpPage';
import {KeyboardRoom} from './src/KeyboardRoom';
import {HELP_TITLE, helpTopics, withoutLines} from './src/helpTopics';
import {ListWindow} from './src/ListWindow';
import {BLACK, FRAME, INDENT_SENTENCE_SIZE, LINE, MARGIN, OFF_OPACITY, SENTENCE_SIZE, StatusBand, TEXT_SIZE, Tick, TitleBar, WHITE} from './src/Look';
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
  CANCEL_WORD,
  FILLING_TITLE,
  FILL_WORD,
  mainBand,
  DIALOG_CLOSE,
  DIALOG_OPEN_AGAIN,
  failedText,
  unfinishedText,
  subBand,
  SIZE_CHOICES,
  STYLE_CHOICES,
  TOWARD_LIGHT_CHOICES,
  applyEdgeStyle,
  applyStyle,
  backgroundDescription,
  backgroundOn,
  changeRows,
  coversApplies,
  coversDescription,
  edgePatternOf,
  edgeSummary,
  edgeToneSummary,
  fadeApplies,
  fadeOf,
  fadeRowApplies,
  fadeSummary,
  barShare,
  freshLayerName,
  canMakeLayer,
  FULL_PAGE_LAYER_MESSAGE,
  layerChoiceFor,
  layerDescription,
  layersTopFirst,
  layersVerdict,
  openingFor,
  pickEdgePattern,
  pickLight,
  recallEdgeSettings,
  recallSettings,
  rememberEdgeSettings,
  rememberSettings,
  looksForOldTone,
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
  SAMPLE_FRAME,
  SAMPLE_GAP,
  type OverviewFrameBox,
  type OverviewView,
  shadingPageRows,
  shadowRowApplies,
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
  sunPatch,
  SAMPLE_INK,
  SAMPLE_PAPER,
  type BoxPictures,
  type PictureBox,
  type WantedPicture,
  redrawDuringDrag,
  sampleCorner,
  sampleDescription,
  showsDrawing,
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
import {askUnfinished, closeScreen, drawTone, logLine, showScreen, readCurrentPage, readLassoOutline, readLayers, readNativeGrid, readNativePictures, setAwakeListener, setProgressListener, type LassoOutline, type PageInfo} from './src/supernote';
import type {Point} from './src/geometry';
import {type EdgePattern, type Pattern, type ToneMark} from './src/tone';

/**
 * The width of the control column at the right of every row, so every description wraps at the same place.
 * It is wide enough for four buttons of eight letters side by side.
 */
const CONTROL_WIDTH = 420;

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
    <Pressable accessibilityLabel={OPEN_PAGE_LABEL + ' ' + name} style={[styles.setting, styles.settingOpens, dim && styles.disabled]} disabled={dim || !onPress} onPress={onPress}>
      <View style={styles.settingText}>
        <Text style={[styles.settingName, styles.settingNameBold]}>{name}</Text>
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
// From the window's shorter side, so the boxes also fit after the tablet is turned: this is worked out once, at load.
const SAMPLE_SIDE = sampleSide(Math.min(Dimensions.get('window').width, Dimensions.get('window').height), PixelRatio.get());
/** The sample box, in page pixels. */
const SAMPLE_BOX = sampleBox(SAMPLE_SIDE);
/** Shape tone's sample scene, a ball and a flat rectangle: the same for every setting, so it is made once. */
const TONE_SAMPLE = toneSampleScene(SAMPLE_BOX);
/** What Shape tone's sample row draws on opening, before the first sample is worked out: the scene without tone. */
const TONE_SAMPLE_EMPTY: SampleDrawing = {marks: [], outlines: TONE_SAMPLE.outlines, sun: [], shade: '#000000', ground: '#ffffff'};
/** No marks, for a box whose picture shows them. */
const NO_OUTLINES: SampleOutlines = {rings: [], frames: [], pieces: []};
/** Edge tone's empty sample box, until the user's own drawing is there: white, no lines and no sun (TASK-0095). */
const EDGE_EMPTY: SampleDrawing = {marks: [], outlines: NO_OUTLINES, sun: [], shade: '#000000', ground: '#ffffff'};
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
 * shade. Then, in black, the outlines (a ring and a frame for Shape tone's scene, short boxes for the user's own lines)
 * and the sun mark on the side the light comes from. It is drawn again only when one of these changes. `ground` is the
 * colour under the marks: dark grey for white tone with no background, as white would not show on white.
 * A `picture` lies over the marks and outlines and under the sun; once it is on the screen the screen passes no marks.
 * `patch` is the white patch right under the sun, over everything else (TASK-0097).
 */
const ToneSample = React.memo(function ToneSample({
  marks,
  shade,
  ground,
  outlines,
  patch,
  sun,
  background,
  picture,
}: {
  picture?: React.ReactNode;
  marks: ToneMark[];
  shade: string;
  ground: string;
  outlines: SampleOutlines;
  patch: ToneMark[];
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
      {patch.map((mark, i) => (
        <View key={'patch' + i} testID="sun-patch" style={[styles.sampleMark, markStyle(mark, SAMPLE_PAPER)]} />
      ))}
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
 * One full-width row, as on the Supernote's Settings pages: the name at the left with its description under it (a name
 * with a description is bold), and the control at the right, centred on the row. A `dim` row is greyed out and takes no taps.
 */
function SettingRow({
  name,
  description,
  dim,
  wide,
  onPress,
  children,
}: {
  name: string;
  description?: string;
  dim?: boolean;
  /** The control is as wide as it needs, not the control column's width; the name and the text take the rest. */
  wide?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}): React.JSX.Element {
  const inner = (
    <>
      <View style={[styles.settingText, wide && styles.settingTextWide]}>
        <Text style={[styles.settingName, !!description && styles.settingNameBold]}>{name}</Text>
        {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
      </View>
      {children ? <View style={wide ? styles.settingWide : styles.settingControl}>{children}</View> : null}
    </>
  );
  return onPress ? (
    <Pressable style={[styles.setting, styles.settingOpens]} onPress={onPress}>
      {inner}
    </Pressable>
  ) : (
    <View style={[styles.setting, dim && styles.disabled]} pointerEvents={dim ? 'none' : 'auto'}>
      {inner}
    </View>
  );
}

/**
 * The help page. It opens with its words and with room for the pictures, so that it is there right after the tap on "?".
 * The pictures' many small lines are drawn after that (TASK-0098). `tappedAt` is the time of the tap, for the log.
 */
function Help({tappedAt, onBack}: {tappedAt: number; onBack: () => void}): React.JSX.Element {
  const [pictures, setPictures] = useState(false);
  useEffect(() => {
    logLine('screen: help ' + (pictures ? 'pictures' : 'words') + ' ' + (Date.now() - tappedAt) + ' ms after the tap');
    if (pictures) {
      return;
    }
    const timer = setTimeout(() => setPictures(true), 50);
    return () => clearTimeout(timer);
  }, [pictures, tappedAt]);
  const topics = helpTopics();
  return <HelpPage title={HELP_TITLE} topics={pictures ? topics : withoutLines(topics)} onBack={onBack} />;
}

function App(): React.JSX.Element {
  const [subPage, setSubPage] = useState<'main' | 'tone' | 'fade' | 'shadow' | 'layer' | 'help'>('main');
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
  /** The words of a failed fill whose dialog could not be shown, as the band shows them at this opening. */
  const [unfinished, setUnfinished] = useState<string | null>(null);
  /** The same words until the next opening takes them. */
  const keptForNextOpening = useRef<string | null>(null);
  /** Counts the openings as they happen, so an answer to an older opening's dialog is seen to be old. */
  const openings = useRef(0);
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
  /** Where the main page's list stands, for going back to it from another page. Those start at their top (TASK-0118). */
  const mainPlace = useRef(0);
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
   * "Toward the light" clears the chosen preset; any other row leaves it (changeRows). Like every change of a setting, it
   * takes what went wrong out of the band.
   */
  const change = useCallback((patch: Partial<Omit<ToneSettings, 'preset'>>) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setMessage('');
    setUnfinished(null);
    setSettings(prev => {
      const next = changeRows(prev, patch);
      rememberSettings(next);
      return next;
    });
  }, []);

  /** A tap on a preset: sets its Pattern, Hand and "Toward the light", shows it as chosen, and keeps them (applyStyle). */
  const pickPreset = useCallback((preset: Style) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setMessage('');
    setUnfinished(null);
    setSettings(prev => {
      const next = applyStyle(prev, preset);
      rememberSettings(next);
      return next;
    });
  }, []);

  /** Changes some of Edge tone's own choices, and keeps them for the next opening. */
  const changeEdge = useCallback((patch: Partial<EdgeSettings>) => {
    noteTap(tapsWaiting.current, tapScope.current, Date.now());
    setMessage('');
    setUnfinished(null);
    setEdge(prev => {
      const next = {...prev, ...patch};
      rememberEdgeSettings(next);
      return next;
    });
  }, []);

  /** Shows the page's layers, and chooses the one of this name, else a new one of that name. */
  const takeLayers = useCallback((found: Layer[], wanted: string) => {
    setLayers(found);
    const first = layerChoiceFor(found, wanted);
    setLayerPick(first.kind === 'existing' ? first.layerId : 'new');
    setNewName(first.kind === 'new' ? first.name : freshLayerName(found));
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
        mainPlace.current = 0;
        setMessage('');
        openings.current++;
        setUnfinished(keptForNextOpening.current);
        keptForNextOpening.current = null;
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
                found => takeLayers(found, start.layerName),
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
  const helpTappedAt = useRef(0);
  const openHelp = () => {
    helpTappedAt.current = Date.now();
    setSubPage('help');
  };
  // The help page changes nothing about the work: it goes on as on the main screen, so the help does not restart it.
  const workPage = subPage === 'help' ? 'main' : subPage;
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
    };
    const keysNow = workKeys(kind, settings, edge, opening);
    noteWanted(work.current, keysNow);
    const todo = workOnPage(kind, workPage, inputs.selection !== null).filter(piece => workNeeded(work.current, piece, keysNow));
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
          return undefined; // Shape tone's made-up sample, now that the marks before it are ready.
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
  }, [kind, settings, edge, page, outline, workPage, opening]);

  /** The layer the tone goes on, as chosen in the layer row. */
  const layerChoice: LayerChoice = useMemo(() => (layerPick === 'new' ? {kind: 'new', name: newName} : {kind: 'existing', layerId: layerPick}), [layerPick, newName]);
  const layerTarget = layers ? resolveLayerChoice(layers, layerChoice) : null;
  /** The marks Fill draws, ready only when every piece belongs to the settings on the screen. */
  const fillNow: FillState = fillStateOf(kind, currentWork(work.current, keys), settings, edge, looksForOldTone(settings.oldTone, layerTarget));
  // The first line and the sample show the latest ones worked out in this opening until the new ones are ready, so a
  // tap does not blank them first and draw them again after. The cost line and Fill never use them.
  const foundShown: InsideRead | EdgeRead | undefined = kind === 'edge' ? latestWork(work.current, 'bandShare', kind, opening) : latestWork(work.current, 'area', kind, opening);
  /** What the sample box shows while the user's own drawing is not there. */
  const standIn = kind === 'edge' ? EDGE_EMPTY : (latestWork(work.current, 'sample', kind, opening) ?? TONE_SAMPLE_EMPTY);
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
  // Pictures are drawn only from marks of the settings on the screen; until those are ready the old pictures stay.
  const marksNow = currentWork(work.current, keys, ['marks']).marks;
  /** True when there are marks to show a piece of; else the sample keeps what stands in for it. */
  const hasReal = sampleWindow.at !== null && showsDrawing(marksShown);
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
    () => (byViews && hasReal && sampleWindow.at ? realSample(kind, marksShown, lassoStrokes ?? [], sampleWindow.at, SAMPLE_BOX, settings, edge) : null),
    [byViews, hasReal, kind, marksShown, lassoStrokes, sampleWindow, settings, edge],
  );
  /** True once the sample shows the user's own drawing, by picture or by Views. */
  const realOn = hasReal && (realViews !== null || samplePictures.shown !== null);
  const sun = useMemo(() => sampleSun(kind, settings, SAMPLE_BOX), [kind, settings]);
  // Before the first picture has loaded, the stand-in stays under it.
  const underPicture = realViews ?? (hasReal && samplePictures.shown ? null : standIn);
  // An empty box has no sun.
  const sunShown = kind === 'edge' ? (realOn ? sun : NO_LINES) : hasReal ? sun : standIn.sun;
  // Only Shape tone's sun has a patch: its sample is often full of tone.
  const patchShown = useMemo(() => (kind === 'fill' ? sunPatch(sunShown) : NO_LINES), [kind, sunShown]);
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
  const sampleTouch = useRef<{from: Point; drawnAt: number; moves: number; dragging: boolean} | null>(null);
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
          sampleTouch.current = {from: window.at, drawnAt: Date.now(), moves: 0, dragging: false};
        }
      },
      onPanResponderMove: (_event, gesture) => {
        const touch = sampleTouch.current;
        const {window, opening: now} = sampleNow.current;
        // Once the finger has moved far enough for a drag, it stays a drag, also when it comes back.
        if (!touch || !window.limits || (!touch.dragging && isTap(Math.hypot(gesture.dx, gesture.dy)))) {
          return;
        }
        touch.dragging = true;
        if (redrawDuringDrag(touch.drawnAt, Date.now())) {
          touch.drawnAt = Date.now();
          touch.moves += 1;
          // Layout units to page pixels. The finger carries the picture: the corner moves the other way.
          const ratio = PixelRatio.get();
          setDragged({opening: now, at: moveSample(touch.from, gesture.dx * ratio, gesture.dy * ratio, window.limits, SAMPLE_BOX)});
        }
      },
      onPanResponderRelease: (event, gesture) => {
        const touch = sampleTouch.current;
        sampleTouch.current = null;
        const {window, opening: now} = sampleNow.current;
        const {pageX, pageY} = event.nativeEvent;
        // Where the finger lifts, which can be past the last move: gesture.dx and dy stop there.
        const dx = pageX - gesture.x0;
        const dy = pageY - gesture.y0;
        const moved = Math.hypot(dx, dy);
        const drag = !!touch?.dragging || !isTap(moved);
        const ended: SampleTouch = {at: Date.now(), x: pageX, y: pageY, moved};
        // A drag is neither tap of a double tap, also one that ends where it started.
        const double = !drag && isDoubleTap(lastSampleTap.current, ended);
        lastSampleTap.current = double || drag ? null : ended;
        if (double) {
          setDragged(null);
        } else if (drag && touch && window.limits) {
          const ratio = PixelRatio.get();
          const at = moveSample(touch.from, dx * ratio, dy * ratio, window.limits, SAMPLE_BOX);
          setDragged({opening: now, at});
          logLine(sampleDragLine(at, touch.moves));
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

  /** Said in the band before a fill: after it, lost undo is not said. */
  const emptiesUndo = undoNotice(outline ? outline.layers : null, layerTarget, settings.oldTone);
  const verdict = layersVerdict(layers);
  const noLayers = layers !== null && !verdict.canFill;
  /** Whether Fill can be on: only once the marks belong to the settings on the screen and their cost allows it. */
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

  /**
   * The Supernote's dialog over the note after a fill that went wrong, asked once the screen is closed (TASK-0120).
   * "Open again" reads the layers anew, as the failed fill may have made one, and then shows the screen with the outline
   * and the choices as they were: the lasso selection is gone, so they can't be read again.
   */
  const tellUnfinished = useCallback(
    async (words: string, at: PageInfo) => {
      const askedAt = openings.current;
      const answer = await askUnfinished(words, DIALOG_CLOSE, DIALOG_OPEN_AGAIN);
      if (answer === null) {
        keptForNextOpening.current = words;
        return;
      }
      if (!answer || askedAt !== openings.current) {
        return;
      }
      let found: Layer[] | null = null;
      try {
        found = await readLayers(at);
      } catch (e) {
        logLine('dialog: the layers could not be read again: ' + (e as Error).message);
      }
      if (askedAt !== openings.current) {
        return;
      }
      setSubPage('main');
      if (found) {
        takeLayers(found, recallSettings().layerName);
      }
      await showScreen();
    },
    [takeLayers],
  );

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
    setUnfinished(null);
    // The screen closes after every fill, however it ends. What went wrong is then said in a dialog over the note.
    let words: string | null;
    try {
      const report = await drawTone(groups, page, {
        layer: layerChoice,
        oldTone: settings.oldTone,
        region,
        outlineLayers: outline ? outline.layers : null,
      });
      words = unfinishedText(report);
    } catch (e) {
      logLine('screen: the fill failed: ' + (e as Error).message);
      words = failedText(e);
    }
    let closed = false;
    try {
      await closeScreen();
      closed = true;
    } catch (e) {
      logLine('screen: could not be closed: ' + (e as Error).message);
    }
    filling.current = false;
    setBusy(false);
    setStep(null);
    if (words === null) {
      return;
    }
    if (closed) {
      // Not waited for: a dialog nobody answers must block nothing.
      tellUnfinished(words, page);
    } else {
      setMessage(words);
    }
  }, [page, fillNow, settings, layerChoice, outline, tellUnfinished]);

  /** Closes the screen, but never once a fill has started: `filling` is set before the word turns grey. */
  const leave = () => {
    if (!filling.current) {
      closeScreen();
    }
  };

  const choiceButton = (key: string, label: string, on: boolean, onPress: () => void) => (
    <Pressable key={key} accessibilityLabel={label} style={[styles.choice, on && styles.choiceOn]} onPress={onPress}>
      <Text style={[styles.choiceText, on && styles.choiceOnText]}>{label}</Text>
    </Pressable>
  );

  /**
   * A group of choice buttons, one per choice, the chosen one in black, side by side. Preset, Pattern, Angle and Reach,
   * with four choices or more, are drop-downs instead. A `value` of null shows no choice as chosen.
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

  /**
   * The Sample row, under the band of the main screen and of the Tone, Shading and Shadow pages: the name and text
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
          shade={(underPicture ?? standIn).shade}
          ground={(underPicture ?? standIn).ground}
          outlines={underPicture?.outlines ?? NO_OUTLINES}
          patch={patchShown}
          sun={sunShown}
          background={underPicture?.background}
          picture={samplePicture}
        />
      </View>
    </SettingRow>
  );

  /**
   * The band of the Tone, Shading and Shadow pages: what the fill costs, or that the tone is being worked out. It has room
   * for one line, so the rows get the rest; only the main pages keep room for two.
   */
  const subPageBand = <StatusBand text={subBand(fillNow, foundShown ?? null)} lines={1} />;

  if (subPage === 'help') {
    return <Help tappedAt={helpTappedAt.current} onBack={() => setSubPage('main')} />;
  }

  if (subPage === 'tone') {
    return (
      <DropDownHost>
        <View style={styles.container}>
          <TitleBar title="Tone" onBack={() => setSubPage('main')} />
          {subPageBand}
          {sampleRow}
          <ListWindow key="tone">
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
        </View>
      </DropDownHost>
    );
  }

  if (subPage === 'fade') {
    return (
      <DropDownHost>
        <View style={styles.container}>
          <TitleBar title={ROW_NAMES.fade} onBack={() => setSubPage('main')} />
          {subPageBand}
          {sampleRow}
          <ListWindow key="fade">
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
        </View>
      </DropDownHost>
    );
  }

  if (subPage === 'shadow') {
    return (
      <View style={styles.container}>
        <TitleBar title={SHADOW_PAGE_TITLE} onBack={() => setSubPage('main')} />
        {subPageBand}
        {sampleRow}
        <ListWindow key="shadow">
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
      </View>
    );
  }

  if (subPage === 'layer') {
    return (
      <View style={styles.container}>
        <TitleBar title="Layer" onBack={() => setSubPage('main')} />
        <ListWindow key="layer">
          {layersTopFirst(layers ?? []).map(l => (
            <SettingRow
              key={l.layerId}
              name={l.name}
              onPress={() => {
                pickLayer(l.layerId);
                setSubPage('main');
              }}>
              {layerPick === l.layerId && <Tick />}
            </SettingRow>
          ))}
          {canMakeLayer(layers ?? []) ? (
            <SettingRow name="+ New layer" onPress={() => pickLayer('new', layerPick === 'new' ? newName : freshLayerName(layers ?? []))}>
              {layerPick === 'new' && <Tick />}
            </SettingRow>
          ) : (
            <>
              <SettingRow name="+ New layer" dim />
              <Text style={styles.layerFullNote}>{FULL_PAGE_LAYER_MESSAGE}</Text>
            </>
          )}
          {layerPick === 'new' && (
            <View style={styles.nameBox}>
              <TextInput style={styles.nameInput} value={newName} onChangeText={t => pickLayer('new', t)} placeholder="Layer name" placeholderTextColor="#777777" autoCorrect={false} />
            </View>
          )}
          {/* So the name box can be scrolled up past the keyboard. */}
          <KeyboardRoom />
        </ListWindow>
      </View>
    );
  }

  const unread = outline && !outline.shapesOnly ? unreadSentence(outline.unread) : null;
  const band = mainBand({
    running: busy ? {label: step?.label ?? null, share: step?.share ?? 0, mayFallAsleep: sleepNoticeShown(awake)} : null,
    message,
    found: selection && layers !== null && foundShown ? foundShown : null,
    noLayers: noLayers ? verdict.message : null,
    fill: fillNow,
    notices: [unread, outline?.shapesOnly ? SHAPES_ONLY_MESSAGE : null],
    warning: emptiesUndo,
    unfinished,
  });
  return (
    <View style={styles.container}>
      <TitleBar
        title={busy ? FILLING_TITLE : SCREEN_TITLES[kind]}
        leave={{label: CANCEL_WORD, on: !busy, onPress: leave}}
        action={{label: FILL_WORD, on: canFill, onPress: fill}}
      />
      <StatusBand text={band.text} warning={band.warning} squares={band.squares} onHelp={busy ? undefined : openHelp} />
      {band.second !== undefined && <StatusBand text={band.second} />}
      {settingsShown && sampleRow}
      <ListWindow key={'main ' + opening} place={mainPlace}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: WHITE},
  setting: {
    marginHorizontal: MARGIN,
    paddingVertical: 16,
    borderBottomWidth: LINE,
    borderBottomColor: BLACK,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  // A row that opens a page is at least this high.
  settingOpens: {minHeight: 70},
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
    borderWidth: LINE,
    borderColor: BLACK,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  openButtonText: {fontSize: TEXT_SIZE, color: '#000000'},
  openButtonArrow: {fontSize: 30, color: '#000000', marginTop: -4},
  // The settings under that button, small enough to fit its width on one line; a long set goes on to a second line.
  namedValues: {alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', rowGap: 6, marginTop: 10},
  namedValue: {
    borderLeftWidth: LINE,
    borderLeftColor: '#000000',
    paddingLeft: 7,
    marginRight: 10,
  },
  namedValueName: {fontSize: 16, color: '#000000'},
  namedValueText: {fontSize: INDENT_SENTENCE_SIZE, fontWeight: '700', color: '#000000'},
  summaryNote: {alignSelf: 'stretch', fontSize: SENTENCE_SIZE, color: '#000000', marginTop: 10},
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
  settingName: {fontSize: TEXT_SIZE, color: '#000000'},
  settingNameBold: {fontWeight: '600'},
  settingDescription: {
    fontSize: SENTENCE_SIZE,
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
  value: {fontSize: TEXT_SIZE, color: '#000000', flexShrink: 1, textAlign: 'right'},
  pad: {alignSelf: 'flex-end', gap: 8},
  padRow: {flexDirection: 'row', gap: 8},
  padCell: {
    width: 72,
    height: 56,
    borderWidth: LINE,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  padText: {fontSize: 30, color: '#000000'},
  // "Front" in the middle of the Light pad: a word, smaller than the arrows, so it fits the cell.
  padWord: {fontSize: TEXT_SIZE, color: '#000000'},
  chevron: {fontSize: 40, color: '#000000', marginTop: -6},
  stepButton: {
    width: 60,
    height: 52,
    borderWidth: LINE,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {fontSize: 30, fontWeight: '700', color: '#000000'},
  countText: {
    minWidth: 90,
    textAlign: 'center',
    fontSize: TEXT_SIZE,
    fontWeight: '700',
    color: '#000000',
  },
  swatchFrame: {padding: 4, borderWidth: FRAME, borderColor: '#ffffff'},
  swatchFrameOn: {borderColor: '#000000'},
  swatch: {width: 44, height: 44, borderWidth: 1, borderColor: '#000000'},
  // The None square of the Background row: white, with the word in it.
  swatchWord: {backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center'},
  swatchWordText: {fontSize: 16, color: '#000000'},
  nameBox: {marginHorizontal: MARGIN, marginTop: 16},
  layerFullNote: {marginHorizontal: MARGIN, marginTop: 8, marginBottom: 16, fontSize: SENTENCE_SIZE, color: '#000000'},
  nameInput: {
    minHeight: 46,
    borderWidth: LINE,
    borderColor: '#000000',
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: TEXT_SIZE,
    color: '#000000',
  },
  choice: {
    flex: 1,
    minHeight: 52,
    borderWidth: LINE,
    borderColor: '#000000',
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceOn: {backgroundColor: '#000000'},
  choiceText: {fontSize: TEXT_SIZE, color: '#000000'},
  choiceOnText: {color: '#ffffff'},
  disabled: {opacity: OFF_OPACITY},
});

export default App;
