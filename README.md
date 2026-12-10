<p align="center">
<img src="https://raw.githubusercontent.com/zyyv/magic-color/main/public/logo.svg" style="width:100px;" alt="logo" />
</p>

<h1 align="center">magic-color</h1>

<p align="center">🌈 Make the colors be magical.</p>

<p align="center">
<a>
<img src="https://img.shields.io/npm/v/magic-color?style=flat&colorA=080f12&colorB=1fa669" alt="npm version" />
</a>
<a>
<img src="https://img.shields.io/npm/dm/magic-color?style=flat&colorA=080f12&colorB=1fa669" alt="npm downloads" />
</a>
<a>
<img src="https://api.netlify.com/api/v1/badges/53ddaf28-1a23-40b2-8ed9-7ed65931744c/deploy-status" alt="Netlify Status" />
</a>
<a>
<img src="https://img.shields.io/bundlephobia/minzip/magic-color?style=flat&colorA=080f12&colorB=1fa669&label=minzip" alt="bundle" />
</a>
<a>
<img src="https://img.shields.io/badge/jsdocs-reference-080f12?style=flat&colorA=080f12&colorB=1fa669" alt="JSDocs" />
</a>
<a>
<img src="https://img.shields.io/github/license/zyyv/magic-color.svg?style=flat&colorA=080f12&colorB=1fa669" alt="License" />
</a>
</p>

## Features

<ul>
<li>
<span>💫 </span>
Support `multi-color model` conversion.
</li>
<li>
<span>📦 </span>
Built-in color related components.
</li>
<li>
<span>🚀 </span>
Provides utility toolset functions
</li>
<li>
<span>🦄 </span>
Theme color generator and fully customizable.
</li>
<li>
<span>🥳 </span>
<code>esm</code> only & 0 dependencies.
</li>
<li>
<span>
<img src='https://onu.zyyv.dev/logo.svg' width='18' alt="Onu UI logo" />
</span>
<span>
Provide powerful for <a href="https://onu.zyyv.dev" target="_blank">Onu UI</a>.
</span>
</li>
</ul>

## Packages

- [magic-color](./packages/magic-color) - Magic color creator.
- [@magic-color/core](./packages/core) - Magic color core library.
- [@magic-color/theme](./packages/theme) - Magic color theme generator.
- [@magic-color/transformer](./packages/transformer) - Magic color transform library.
- [@magic-color/vue](./packages/vue) - Magic color vue component.
- [@magic-color/shared](./packages/shared) - Magic color common utils library.

## Usage

```bash
pnpm add magic-color
```

A lot of color tool functions for you to use, providing easy conversion, generation, parsing, comparison, operation and other functions.

### basic

```ts
import { Magicolor, mc } from 'magic-color'

// mc is an alias of Magicolor, but more static methods are mounted on mc, making it more powerful 💪.

const color = new Magicolor('#ffffff') // auto parse color
const color = mc('#ffffff')
const color = mc([255, 255, 255]) // default parse as RGB
const color = mc({ r: 255, g: 255, b: 255 })

const color = mc('#ffffff', 'hex') // specify color type
const color = mc('#ffffff', 'hex', 1) // specify opacity
```

`Magicolor` will automatically infer the input color type and the opacity.

**Currently Magicolor supports the following types: `RGB`, `HEX`, `HSL`, `HSB`, `LAB`, `LCH`, `OKLCH`, `OKLAB`.**

CSS `lab()` and `lch()` use the D50 white point. In `oklab()` and `oklch()` strings, lightness can be written as a number from 0 to 1 or as a percentage. For example, `0.62` and `62%` both represent 62% lightness.

When a conversion produces lightness outside 0–100, `.css()` clamps it to that range for Lab, LCH, OKLab, and OKLCH strings. The channel arrays retain the converted lightness.

CSS named colors are case-insensitive and are stored as HEX. For example, `mc('red').hex()` returns `'#ff0000'` and `mc('transparent').css(true)` returns `'#00000000'`. To use a color from Uno or ColorBrewer, import the palette from `@magic-color/transformer/colors` and pass a swatch such as `UnoColors.red[400]` to `mc()`.

`mc.wcag(textColor, backgroundColor)` returns the full contrast ratio for threshold comparisons. Both `mc.wcag()` and `mc.apca()` composite translucent text over its background and translucent backgrounds over white. Round the WCAG result when displaying it.

`mc.deltaE()` returns the CIEDE2000 difference, which can exceed 100. OKLab and OKLCH arrays preserve fractional channels by default. Pass `false` to `.oklab()` or `.oklch()` for the unrounded channels.

You can convert between supported types.

```ts
color.toRgb() // RGB value: [255, 255, 255]
color.toHex() // HEX value: '#ffffff'
color.toHsl() // HSL value: [0, 0, 100]
color.toHsb() // HSB value: [0, 0, 100]

// or you can use the `to` method
color.to('your transformed type')
```

Conversion methods such as `toRgb()` modify the instance. TypeScript represents `color.values` and `color.value()` as a HEX string or a channel array. Request a specific format for a typed result. Pass `false` as the second argument to `value()` for unrounded channels.

```ts
color.value() // current type value. If type is rgb: [255, 255, 255]
color.value('hex') // HEX value: '#ffffff'
color.value('hsl') // HSL value: [0, 0, 100]
color.value('hsb') // HSB value: [0, 0, 100]
```

If you want to output a color string, you can use the `css` method, and you can choose whether you need opacity.

```ts
color.css() // '#ffffff'
// with opacity
color.css(true) // '#ffffffff'
color.css('rgb') // 'rgb(255 255 255)'
color.css('rgb', true) // 'rgb(255 255 255 / 1)'
```

Refer to the [type documentation](https://github.com/zyyv/magic-color/blob/main/src/core/types.ts) for more information.

And more...

`mc.hash(input)` preserves existing color assignments. Use `mc.hash(input, 'hex', 'fnv1a')` for an order-sensitive hash.

### mc.theme

Well, you can use it to create a theme color.

```ts
import { mc } from 'magic-color'

mc.theme() // A random theme color
mc.theme('#9955ff')

// Will output:
// {
//   "50": "#faf7ff",
//   "100": "#f5eeff",
//   "200": "#e6d5ff",
//   "300": "#d6bbff",
//   "400": "#b888ff",
//   "500": "#9955ff",
//   "600": "#8a4de6",
//   "700": "#5c3399",
//   "800": "#452673",
//   "900": "#2e1a4d",
//   "950": "#1f1133",
// }
```

And you can custom it with `themeOptions`.

```ts
export interface ThemeOptions {
  /**
   * Output color type
   *
   * @default same type as input
   */
  type?: ColorType

  /**
   * Custom render output color
   *
   * @param meta [name, color]
   * @returns [CustomedName, CustomedColor]
   */
  render?: (meta: [string, string]) => [string, string]
}
```

```ts
import { mc } from 'magic-color'

mc.theme('#9955ff', {
  type: 'rgb',
  render: (meta) => {
    return [
      `--color-primary-${meta[0]}`,
      meta[1].replace(/rgb\((.*)\)/, '$1').replace(/,/g, ''),
    ]
  },
})

// Will output:
// {
//   "--color-primary-50": "250 247 255",
//   "--color-primary-100": "245 238 255",
//   "--color-primary-200": "230 213 255",
//   "--color-primary-300": "214 187 255",
//   "--color-primary-400": "184 136 255",
//   "--color-primary-500": "153 85 255",
//   "--color-primary-600": "138 77 230",
//   "--color-primary-700": "92 51 153",
//   "--color-primary-800": "69 38 115",
//   "--color-primary-900": "46 26 77",
//   "--color-primary-950": "31 17 51",
// }
```

## Development

```bash
# install dependencies
pnpm install

# build all packages
pnpm build

# dev
pnpm dev

# playground
pnpm play
```

### Deploy playground to Cloudflare Pages

```bash
# build a standalone Pages artifact
pnpm --filter playground run build:pages

# deploy to the existing magic-color-playground project
pnpm exec wrangler pages deploy dist-playground --project-name=magic-color-playground --branch=main
```

If the repository is connected through Cloudflare Workers Builds, keep the default deploy command `npx wrangler deploy`. The root `wrangler.jsonc` points that command at `dist-playground`.

Set the Workers Builds commands to:

```text
Build command: pnpm run build:cloudflare
Deploy command: npx wrangler deploy
```

## Credits

- [apca-w3](https://github.com/Myndex/apca-w3)
- [chroma.js](https://github.com/gka/chroma.js)
- [theme-colors](https://github.com/unjs/theme-colors)

## Activity

![Alt](https://repobeats.axiom.co/api/embed/4790016be5d90b8e99352bc13495e584f092c0be.svg "Repobeats analytics image")

## license

[MIT](./LICENSE)
