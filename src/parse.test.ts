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

  test('ignores GMT labels', () => {
    for (const text of [
      '0 0 0 0 100 255 255 255 ; Label',
      '0 0/0/0 100 255/255/255 L ; Lower label ; Upper label',
      '0 0/0/0 100 255/255/255;Label with many words to look like GMT4',
      '0 black ; Label\n100 white ; Label',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 100]);
      assert.deepStrictEqual(actual.colors(), ['#000000', '#ffffff']);
    }
  });

  test('exposes all color stops', () => {
    const actual = parsePalette('-100 darkblue\n0 lightblue\n0 green\n100 white\nnv black');

    assert.deepStrictEqual(actual.domain(), [-100, 0, 0, 100]);
    assert.deepStrictEqual(actual.colors(), ['#00008b', '#add8e6', '#008000', '#ffffff']);
  });

  test('ignores leading and trailing whitespace', () => {
    for (const text of ['0 0 0 0 100 255 255 255', '0 0/0/0 100 255/255/255', '0 black\n100 white']) {
      const actual = parsePalette(text.split('\n').map(line => `\t ${line} \t\r`).join('\n'));

      assert.deepStrictEqual(actual.domain(), [0, 100]);
      assert.deepStrictEqual(actual.colors(), ['#000000', '#ffffff']);
    }
  });

  test('parses GMT4 lines', () => {
    for (const text of [
      '0 0 0 0 1 255 255 255',
      '0 0 0 0 1 255 255 255 L',
      '0 0 0 0 1 255 255 255\nB 0 0 0\nF 255 255 255\nN 128 128 128',
      '0 0 0 0 1 255 255 255\nB black\nF white\nN 128',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#000000', '#ffffff']);
    }
  });

  test('parses GMT4 lines with HSV and HSL colors', () => {
    for (const text of [
      '# COLOR_MODEL = hsv\n0 0 1 1 1 120 1 1',
      '# COLOR_MODEL = hsl\n0 0 1 0.5 1 120 1 0.5',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#ff0000', '#00ff00']);
      assert.strictEqual(actual(0.5).hex(), '#ffff00'); // it would be #808000 if interpolated in RGB
    }
  });

  test('parses GMT5 lines', () => {
    for (const text of [
      '0 0/0/0 1 255/255/255',
      '0 0/0/0 1 255/255/255 L',
      '0 black 1 white',
      '0 black 1 white L',
      '0 #000000 1 #ffffff',
      '0 black 1 255',
      '0 0/0/0\n1 255/255/255',
      '0 0/0/0 1 255/255/255\nB black\nF 255/255/255\nN 128',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#000000', '#ffffff']);
    }
  });

  test('parses GMT5 lines with HSV and HSL colors', () => {
    for (const text of [
      '# COLOR_MODEL = hsv\n0 0-1-1 1 120-1-1',
      '# COLOR_MODEL = hsv\n0 red 1 lime',
      '# COLOR_MODEL = hsl\n0 0-1-0.5 1 120-1-0.5',
      '# COLOR_MODEL = hsl\n0 red 1 lime',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#ff0000', '#00ff00']);
      assert.strictEqual(actual(0.5).hex(), '#ffff00'); // it would be #808000 if interpolated in RGB
    }
  });

  test('parses mixed GMT4 and GMT5 lines', () => {
    for (const [text, colors] of [
      ['0 0 0 0 1 9 9 9\n1 black 2 white', ['#000000', '#090909', '#000000', '#ffffff']],
      ['0 black 1 white\n1 0 0 0 2 9 9 9', ['#000000', '#ffffff', '#000000', '#090909']],
      ['0 0 0 0 1 9 9 9 L\n1 10/20/30 2 #28323c B', ['#000000', '#090909', '#0a141e', '#28323c']],
      ['0 0 0 0 1 9 9 9\n1 128 2 255\nB 255 0 0\nF white', ['#000000', '#090909', '#808080', '#ffffff']],
      ['0 black 1 128\n1 128 2 255\nN 255 0 0', ['#000000', '#808080', '#808080', '#ffffff']],
    ] as [string, string[]][]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1, 1, 2]);
      assert.deepStrictEqual(actual.colors(), colors);
    }
  });

  test('parses GDAL lines', () => {
    for (const text of [
      '0 0 1 255\n1 1 2 3',
      '0 0 1 255 255\n1 1 2 3 255',
      '0,0,1,255\n1,1,2,3',
      '0 0:1:255\n1 1:2:3',
      '0 0 1 255\n1 1 2 3\nnv 0 0 0 0',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#0001ff', '#010203']);
    }
  });

  test('parses GDAL lines with HSV and HSL colors', () => {
    for (const text of [
      '# COLOR_MODEL = hsv\n0 0 1 1\n1 120 1 1',
      '# COLOR_MODEL = hsl\n0 0 1 0.5\n1 120 1 0.5',
    ]) {
      const actual = parsePalette(text);

      assert.deepStrictEqual(actual.domain(), [0, 1]);
      assert.deepStrictEqual(actual.colors(), ['#ff0000', '#00ff00']);
      assert.strictEqual(actual(0.5).hex(), '#ffff00'); // it would be #808000 if interpolated in RGB
    }
  });
});
