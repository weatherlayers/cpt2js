# Changelog

## 2.0.4

- remove references to missing source maps
- update chroma-js to 3.3.2

## 2.0.3

- build with Vite instead of Rollup, no changes in usage

## 2.0.2

- fix parsing GMT palettes with named and hex colors, e.g. `0 black 1 white`
- fix parsing GMT palettes with labels, e.g. `0 black 1 white ; Label`
- fix parsing GMT palettes with mixed GMT4 and GMT5 lines
- fix ignored nodata color in GMT4 palettes, if it is a named, hex or grayscale color, e.g. `N 128`

## 2.0.1

- re-release to fix a release issue

## 2.0.0

- **BREAKING CHANGE**: `paletteScale.domain()` returns values of all color stops, instead of only min and max
- **BREAKING CHANGE**: `color.css()` returns a color formatted with spaces, e.g. `rgb(255 0 0)` instead of `rgb(255,0,0)`
- fix parsing palettes with leading and trailing whitespace on lines
- update chroma-js to 3.3.0
- update dependencies

## 1.6.2

- update published dist files

## 1.6.1

- publish dist directory

## 1.6.0

- rename export files to be recognized as CJS/ESM by extension
- reorder exports by priority, add default export
- update TS target
- update dependencies, use tsx --test and node:assert instead of jest

## 1.5.3

- add ESM exports

## 1.5.2

- fix parsing hex colors
- update dependencies

## 1.5.1

- fix parsing palettes with values in scientific notation

## 1.5.0

- rename `Cpt*` to `Palette*`
- fix tests with TS

## 1.4.1

- update TS exports

## 1.4.0

- migrate to TypeScript
- make `parseCptText`, `parseCptArray` private, use `parseCpt` instead
- trim text

## 1.3.1

- add `parseCpt` function with format autodetection
- remove superfluous overriding mode, can be overridden outside

## 1.3.0

- support both GMT4 and GMT5

## 1.2.4

- support both lowercase and uppercase mode (rgb and RGB)

## 1.2.3

- support PostGIS nodata values

## 1.2.2

- fix parsing alpha

## 1.2.1

- allow overriding mode

## 1.2.0

- refactor

## 1.1.0

- initial release
