import {defineConfig} from 'vite';
import {dts} from 'rolldown-plugin-dts';
import {visualizer} from 'rollup-plugin-visualizer';

const postBanner = `/*!
 * Copyright (c) 2022-${new Date().getFullYear()} WeatherLayers.com
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
`;

export default defineConfig(({mode}) => mode === 'types' ? {
  oxc: false, // declarations are generated and bundled by the dts plugin
  plugins: [dts({dtsOnly: true})],
  build: {
    emptyOutDir: false,
    lib: {entry: 'src/index.ts', formats: ['es'], fileName: () => 'cpt2js.d.ts'},
    rolldownOptions: {external: ['chroma-js']},
  },
} : {
  build: {
    target: 'es2020',
    minify: false,
    sourcemap: true,
    emptyOutDir: false,
    lib: {entry: 'src/index.ts', name: 'cpt2js'},
    rolldownOptions: {
      output: [
        {format: 'es', entryFileNames: 'cpt2js.js', postBanner},
        {format: 'cjs', entryFileNames: 'cpt2js.cjs', postBanner},
        {
          format: 'umd',
          name: 'cpt2js',
          entryFileNames: 'cpt2js.umd.js',
          postBanner,
          plugins: [visualizer({filename: 'dist/cpt2js.umd.js.stats.html'})],
        },
        {format: 'umd', name: 'cpt2js', entryFileNames: 'cpt2js.umd.min.js', minify: true, postBanner},
      ],
    },
  },
});
