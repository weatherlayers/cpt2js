/*
 * Copyright (c) 2022 WeatherLayers.com
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import type chroma from 'chroma-js';

export type InterpolationMode = chroma.InterpolationMode;
export type PaletteColor = string | number | [string, string, string] | [number, number, number] | [string, string, string, string] | [number, number, number, number];
export type PaletteEntry = [string | number, PaletteColor];
export type PaletteArray = PaletteEntry[];

const LINE_SEPARATOR_REGEX = /[ ,\t:]+/g;
const COLOR_SEPARATOR_REGEX = /[\-\/]/g;

function isLineComment(line: string): boolean {
  return line.startsWith('#');
}

// remove GMT label, e.g. `0 0/0/0 1 255/255/255 ; Label`
function removeLabel(line: string): string {
  return isLineComment(line) ? line : line.split(';')[0].trim();
}

function isGmtText(lines: string[]): boolean {
  return lines.some(line => {
    if (!isLineComment(line)) {
      const fields = line.split(LINE_SEPARATOR_REGEX);
      // GMT4 line, e.g. `0 0 0 0 1 255 255 255`
      if (fields.length >= 8) {
        return true;
      }
      // GMT5 color, e.g. `0 0/0/0 1 255/255/255`
      if (line.match(/\d+\-\d+\-\d+/) || line.match(/\d+\/\d+\/\d+/)) {
        return true;
      }
      // GMT5 line starting with a named or hex color, e.g. `0 black 1 white`
      // not ambiguous with `value R G B [A]`, where the second field is always a number
      if ((fields.length === 4 || fields.length === 5) && !isNumeric(fields[1])) {
        return true;
      }
    }
    return false;
  });
}

function getMode(lines: string[]): InterpolationMode | undefined {
  const modeLine = lines.find(line => isLineComment(line) && line.includes('COLOR_MODEL = '));
  if (modeLine) {
    const match = modeLine.match(/COLOR_MODEL = ([a-zA-Z]+)/);
    if (match) {
      return match[1].toLowerCase() as InterpolationMode;
    }
  }
  return undefined;
}

function isNumeric(text: string): boolean {
  return text !== '' && isFinite(Number(text));
}

function splitColor(color: string): PaletteColor {
  const colorArray = color.split(COLOR_SEPARATOR_REGEX);
  return colorArray.length === 1 ? colorArray[0] : colorArray as PaletteColor;
}

export function parsePaletteTextInternal(paletteText: string): { paletteArray: PaletteArray, mode?: InterpolationMode } {
  const lines = paletteText.split('\n')
    .map(line => removeLabel(line.trim()));
  const isGmt = isGmtText(lines);
  const mode = getMode(lines);

  const paletteLines = lines.filter(x => !!x && !x.startsWith('#'))
  const paletteArray: PaletteArray = [];
  for (let paletteLine of paletteLines) {
    const fields = paletteLine.split(LINE_SEPARATOR_REGEX);
    if (isGmt) {
      // GMT4 and GMT5 lines can be mixed in a single file, GMT detects the format of each line by the number of fields
      if (fields.length === 8 || fields.length === 9) {
        // GMT4 line, e.g. `0 0 0 0 1 255 255 255`
        paletteArray.push([fields[0], [fields[1], fields[2], fields[3]]]);
        paletteArray.push([fields[4], [fields[5], fields[6], fields[7]]]);
      } else if (fields.length === 4 && ['B', 'F', 'N'].includes(fields[0])) {
        // GMT4 background, foreground or nodata, e.g. `B 0 0 0`
        paletteArray.push([fields[0], [fields[1], fields[2], fields[3]]]);
      } else if (fields.length === 4 || fields.length === 5) {
        // GMT5 line, e.g. `0 0/0/0 1 255/255/255` or `0 black 1 white`
        paletteArray.push([fields[0], splitColor(fields[1])]);
        paletteArray.push([fields[2], splitColor(fields[3])]);
      } else if (fields.length === 2 || fields.length === 3) {
        // GMT5 categorical color, background, foreground or nodata, e.g. `0 0/0/0` or `B black`
        paletteArray.push([fields[0], splitColor(fields[1])]);
      } else {
        // ignore
      }
    } else {
      if (fields.length === 5) {
        paletteArray.push([fields[0], [fields[1], fields[2], fields[3], fields[4]]]);
      } else if (fields.length === 4) {
        paletteArray.push([fields[0], [fields[1], fields[2], fields[3]]]);
      } else if (fields.length === 2) {
        paletteArray.push([fields[0], fields[1]]);
      } else {
        // ignore
      }
    }
  }

  return { paletteArray, mode };
}