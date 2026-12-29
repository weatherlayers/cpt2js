/*
 * Copyright (c) 2022 WeatherLayers.com
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import assert from 'node:assert';
import { describe, test } from 'node:test';
import * as path from 'node:path';
import * as url from 'node:url';
import * as fs from 'fs';
import { parsePalette } from './parse.js';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const PATH = path.join(__dirname, '../fixtures');
const FILENAMES = fs.readdirSync(PATH).filter(x => x.endsWith('.cpt'));

describe('parsePalette', () => {
  test('returns a color palette from a text', () => {
    for (const filename of FILENAMES) {
      const cptPath = path.join(PATH, filename);

      const cptText = fs.readFileSync(cptPath).toString();
      const actual = parsePalette(cptText);

      assert(actual);

      const color = actual(0).rgb();
      assert(isFinite(color[0]));
      assert(isFinite(color[1]));
      assert(isFinite(color[2]));
    }
  });

  test('returns a color palette from an array', () => {
    for (const filename of FILENAMES) {
      const jsonPath = path.join(PATH, filename.replace('.cpt', '.json'));

      const cptArray = JSON.parse(fs.readFileSync(jsonPath).toString()).paletteArray;
      const actual = parsePalette(cptArray);

      assert(actual);

      const color = actual(0).rgb();
      assert(isFinite(color[0]));
      assert(isFinite(color[1]));
      assert(isFinite(color[2]));
    }
  });

  test('exposes all color stops', () => {
    const actual = parsePalette('-100 darkblue\n0 lightblue\n0 green\n100 white\nnv black');

    assert.deepStrictEqual(actual.domain(), [-100, 0, 0, 100]);
    assert.deepStrictEqual(actual.colors(), ['#00008b', '#add8e6', '#008000', '#ffffff']);
  });

  test('parses numbered X11 colors', () => {
    const actual = parsePalette('0 gray0\n1 grey50\n2 gray80\n3 gray100\n4 DarkOrange1\n5 ivory2');

    assert.deepStrictEqual(actual.colors(), ['#000000', '#7f7f7f', '#cccccc', '#ffffff', '#ff7f00', '#eeeee0']);
  });

  test('keeps Chroma.js named colors', () => {
    const actual = parsePalette('0 gray\n1 green\n2 maroon2\n3 purple3');

    assert.deepStrictEqual(actual.colors(), ['#808080', '#008000', '#7f0000', '#a020f0']);
  });

  test('throws on unknown colors', () => {
    for (const color of ['gray101', 'gray080', 'ivory0', 'ivory5', 'unknown1']) {
      assert.throws(() => parsePalette(`0 ${color}\n1 white`));
    }
  });

  test('ignores leading and trailing whitespace', () => {
    for (const text of ['0 0 0 0 100 255 255 255', '0 0/0/0 100 255/255/255', '0 black\n100 white']) {
      const actual = parsePalette(text.split('\n').map(line => `\t ${line} \t\r`).join('\n'));

      assert.deepStrictEqual(actual.domain(), [0, 100]);
      assert.deepStrictEqual(actual.colors(), ['#000000', '#ffffff']);
    }
  });
});
