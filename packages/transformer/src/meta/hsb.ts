import type { HsbColor, HslColor, LabColor, LchColor, RgbColor } from '../types'
import { alphaPattern, numberPattern, parseFunctionalColor } from './functional-color'
import { rgbToHex, rgbToLab, rgbToLch, rgbToOklab, rgbToOklch } from './rgb'

const channels = String.raw`(${numberPattern})\s*,\s*(${numberPattern})%\s*,\s*(${numberPattern})%`
const hsbRegex = new RegExp(String.raw`^hsb\(\s*${channels}\s*\)$`, 'i')
const hsbaRegex = new RegExp(String.raw`^hsba\(\s*${channels}\s*,\s*(${alphaPattern})\s*\)$`, 'i')

function matchHsb(color: string) {
  return parseFunctionalColor(color.match(hsbRegex) || color.match(hsbaRegex))
}

export function isHsb(color: string): boolean {
  return matchHsb(color) !== undefined
}

export function parseHsb(color: string) {
  const parsed = matchHsb(color)
  if (!parsed)
    throw new Error('Invalid HSB color format.')
  return parsed
}

export function hsbToHex(color: HsbColor) {
  return rgbToHex(hsbToRgb(color))
}

export function hsbToRgb(color: HsbColor): RgbColor {
  let [h, s, b] = color
  h = ((h % 360) + 360) % 360 / 60
  s = s / 100
  b = b / 100

  const c = b * s
  const x = c * (1 - Math.abs(h % 2 - 1))
  const m = b - c

  let rgb
  if (h >= 0 && h < 1)
    rgb = [c, x, 0]
  else if (h >= 1 && h < 2)
    rgb = [x, c, 0]
  else if (h >= 2 && h < 3)
    rgb = [0, c, x]
  else if (h >= 3 && h < 4)
    rgb = [0, x, c]
  else if (h >= 4 && h < 5)
    rgb = [x, 0, c]
  else
    rgb = [c, 0, x]

  return rgb.map(v => (v + m) * 255) as RgbColor
}

export function hsbToHsl(color: HsbColor): HslColor {
  let [h, s, b] = color
  s /= 100
  b /= 100
  const l = (2 - s) * b / 2
  s = l > 0 && l < 1
    ? s * b / (l < 0.5
      ? l * 2
      : 2 - l * 2)
    : 0

  return [h, s * 100, l * 100]
}

export function hsbToLab(color: HsbColor): LabColor {
  return rgbToLab(hsbToRgb(color))
}

export function hsbToLch(color: HsbColor): LchColor {
  return rgbToLch(hsbToRgb(color))
}

export function hsbToOklab(color: HsbColor): LabColor {
  return rgbToOklab(hsbToRgb(color))
}

export function hsbToOklch(color: HsbColor): LchColor {
  return rgbToOklch(hsbToRgb(color))
}
