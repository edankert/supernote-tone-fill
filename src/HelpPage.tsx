/**
 * The help page behind the "?" of the status band (FEAT-0022): topics with short numbered steps and pictures. It knows
 * nothing about guides: a picture is a list of line segments and grey areas in screen units. It imports only `react`,
 * `react-native`, `Look.tsx` and `ListWindow.tsx`, so any plugin can copy it unchanged.
 * @format
 */

import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {ListWindow} from './ListWindow';
import {BLACK, LINE, MARGIN, SENTENCE_SIZE, TEXT_SIZE, TitleBar, WHITE} from './Look';

export type HelpPoint = {x: number; y: number};
/** One straight piece of a picture: 'ink' is drawn by the user, 'guide' by the plugin, 'lasso' is a dashed line. */
export type HelpLine = {a: HelpPoint; b: HelpPoint; tone: 'ink' | 'guide' | 'lasso'};
export type HelpArea = {left: number; top: number; width: number; height: number};
/** A picture, in screen units from its own top left. `greys` are filled areas under the lines, such as a selected panel. */
export type HelpPicture = {width: number; height: number; lines: HelpLine[]; greys?: HelpArea[]};
export type HelpFigure = {picture: HelpPicture; text?: string};
export type HelpTopic = {name: string; figures?: HelpFigure[]; steps?: string[]};

const DASH = 7;
const GAP = 5;
const THICKNESS = {ink: 3, guide: 1.5, lasso: 2};

/** A dashed line as its dashes; other lines as they are. */
function pieces(line: HelpLine): HelpLine[] {
  if (line.tone !== 'lasso') {
    return [line];
  }
  const length = Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y);
  const at = (d: number) => ({x: line.a.x + ((line.b.x - line.a.x) * d) / length, y: line.a.y + ((line.b.y - line.a.y) * d) / length});
  const out: HelpLine[] = [];
  for (let d = 0; d < length; d += DASH + GAP) {
    out.push({a: at(d), b: at(Math.min(d + DASH, length)), tone: line.tone});
  }
  return out;
}

/** Each segment is a thin view turned to its angle, so a picture needs no image file and no drawing package. */
function Picture({picture}: {picture: HelpPicture}): React.JSX.Element {
  return (
    <View testID="help-picture" style={[styles.picture, {width: picture.width, height: picture.height}]}>
      {(picture.greys ?? []).map((g, i) => (
        <View key={'g' + i} style={[styles.at, styles.grey, g]} />
      ))}
      {picture.lines.flatMap(pieces).map((line, i) => {
        const thickness = THICKNESS[line.tone];
        const length = Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y);
        return (
          <View
            key={i}
            style={[
              styles.at,
              line.tone === 'guide' ? styles.guide : styles.ink,
              {
                left: (line.a.x + line.b.x - length) / 2,
                top: (line.a.y + line.b.y - thickness) / 2,
                width: length,
                height: thickness,
                transform: [{rotate: Math.atan2(line.b.y - line.a.y, line.b.x - line.a.x) + 'rad'}],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

export function HelpPage({title, topics, onBack}: {title: string; topics: HelpTopic[]; onBack: () => void}): React.JSX.Element {
  return (
    <View testID="help-page" style={styles.page}>
      <TitleBar title={title} onBack={onBack} />
      <ListWindow>
        {topics.map(topic => (
          <View key={topic.name} testID="help-topic" style={styles.topic}>
            <Text style={styles.name}>{topic.name}</Text>
            {topic.figures ? (
              <View style={styles.figures}>
                {topic.figures.map((f, i) => (
                  <View key={i} style={{width: f.picture.width}}>
                    <Picture picture={f.picture} />
                    {f.text ? <Text style={styles.sentence}>{f.text}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
            {(topic.steps ?? []).map((step, i) => (
              <View key={i} style={styles.step}>
                <Text style={[styles.sentence, styles.number]}>{i + 1 + '.'}</Text>
                <Text style={[styles.sentence, styles.stepText]}>{step}</Text>
              </View>
            ))}
          </View>
        ))}
      </ListWindow>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: WHITE},
  topic: {marginHorizontal: MARGIN, paddingVertical: 16, borderBottomWidth: LINE, borderBottomColor: BLACK},
  name: {fontSize: TEXT_SIZE, fontWeight: '600', color: BLACK},
  // Pictures stand side by side and go to the next row on a narrower screen.
  figures: {flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 12, marginBottom: 4},
  picture: {overflow: 'hidden', backgroundColor: WHITE},
  at: {position: 'absolute'},
  ink: {backgroundColor: BLACK},
  guide: {backgroundColor: '#808080'},
  grey: {backgroundColor: '#c8c8c8'},
  step: {flexDirection: 'row', marginTop: 4},
  number: {width: 28},
  stepText: {flex: 1},
  sentence: {fontSize: SENTENCE_SIZE, lineHeight: 26, color: BLACK},
});
