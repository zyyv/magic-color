import type { ColorType } from 'magic-color'
import { mc } from 'magic-color'
import { describe, expect, it } from 'vitest'
import { resolveArgs } from '../src/basic/utils'

describe('utils scoped', () => {
  const hex = '#d15b14'
  const rgbValue = [209, 91, 20]
  const rgb = `rgb(${rgbValue.join(' ')})`

  const hslValue = [22, 82, 45]
  const hsl = `hsl(${hslValue.join(' ')})`

  const hsbValue = [22, 90, 82]
  const hsb = `hsb(${hsbValue.map((v, i) => i === 0
    ? v
    : `${v}%`).join(', ')})`

  const isnotHex = 'rgb(255 0 0 / 0.5)'
  const isnotRgb = 'rgb(255, 0)'
  const isnotHsl = 'hsl(0, 100%)'
  const isnotHsb = 'hsb(0, 100%)'

  const colors = [hex, rgb, hsl, hsb]
  const notColors = [isnotHex, isnotRgb, isnotHsl, isnotHsb]

  // 是否在误差允许范围内
  function isClose(a: number, b: number, tolerance = 1) {
    return Math.abs(a - b) <= tolerance
  }

  function testClose<T extends Omit<ColorType, 'hex'>>(valueString: string, type: T, compareValue: number[]) {
    const color = mc(valueString)
    const value = color.to(type as any).value() as any
    return value.every((v: number, i: number) => isClose(v, compareValue[i]))
  }

  it('create Magic Color', () => {
    expect(mc('#d15b14').css()).toMatchInlineSnapshot(`"#d15b14"`)
    expect(mc('#d15b14', 'hex').css()).toMatchInlineSnapshot(`"#d15b14"`)
    expect(mc('#d15b14', 'hex', 0.5).css(true)).toMatchInlineSnapshot(`"#d15b1480"`)
    expect(mc('rgb(209, 91, 20)').toHex().css()).toMatchInlineSnapshot(`"#d15b14"`)
    // Error test case: invalid color
    expect(() => mc('')).toThrowError('Invalid color')
    // Error test case: different type
    expect(() => mc('rgb(122,122,122)', 'hex')).toThrowError('Invalid color type: hex.')
  })

  it('isColor', () => {
    expect(colors.every(mc.valid)).toEqual(true)
    expect(notColors.every(mc.valid)).toEqual(false)
  })

  it('simple convert', () => {
    // rgb to others test case
    expect(mc(rgb).toHex().value()).toMatchInlineSnapshot(`"#d15b14"`)
    expect(mc(rgb).toHex().css()).toEqual(hex)
    expect(testClose(rgb, 'hsb', hsbValue)).toEqual(true)
    expect(testClose(rgb, 'hsl', hslValue)).toEqual(true)

    // hex to others test case
    expect(mc(hex).toRgb().css()).toEqual(rgb)
    expect(testClose(hex, 'hsb', hsbValue)).toEqual(true)
    expect(testClose(hex, 'hsl', hslValue)).toEqual(true)

    // hsl to others test case
    expect(testClose(hsl, 'rgb', rgbValue)).toEqual(true)
    expect(testClose(hsl, 'hsb', hsbValue)).toEqual(true)
    // TODO: Allow the output string for a tolerance of 1 when converting to hex
    // expect(mc(hsl).toHex().toString()).toEqual(hex)

    // hsb to others test case
    expect(testClose(hsb, 'rgb', rgbValue)).toEqual(true)
    expect(testClose(hsb, 'hsl', hslValue)).toEqual(true)
    // TODO: Allow the output string for a tolerance of 1 when converting to hex
    // expect(mc(hsb).toHex().toString()).toEqual(hex)
  })

  const opacity = 0.6789

  it('in magic color', () => {
    const c = `rgba(100, 100, 100, ${opacity})`
    const mcColor = mc(c)
    expect(mcColor.toRgb().css(true)).toMatchInlineSnapshot(`"rgb(100 100 100 / 0.6789)"`)
    expect(mcColor.toHex().css(true)).toMatchInlineSnapshot(`"#646464ad"`)
    expect(mcColor.toHsl().css(true)).toMatchInlineSnapshot(`"hsl(0 0 39 / 0.6789)"`)
    expect(mcColor.toHsl().css(true)).toMatchInlineSnapshot(`"hsl(0 0 39 / 0.6789)"`)
  })
})

it('resolveArgs', () => {
  const testCases = [
    {
      args: [255, 0, 0, 1],
      expected: [
        [255, 0, 0],
        'rgb',
        1,
      ],
    },
    {
      args: [255, 0, 0, 0.5],
      expected: [
        [255, 0, 0],
        'rgb',
        0.5,
      ],
    },
    {
      args: [255, 0, 0, 'rgb'],
      expected: [
        [255, 0, 0],
        'rgb',
        1,
      ],
    },
    {
      args: [
        [255, 0, 0],
        'rgb',
        0.5,
      ],
      expected: [
        [255, 0, 0],
        'rgb',
        0.5,
      ],
    },
    {
      args: [
        { r: 255, g: 0, b: 0 },
        'rgb',
        1,
      ],
      expected: [
        [255, 0, 0],
        'rgb',
        1,
      ],
    },
    {
      args: [
        { h: 100, s: 50, l: 50 },
        'hsl',
        1,
      ],
      expected: [
        [100, 50, 50],
        'hsl',
        1,
      ],
    },
    {
      args: [
        { h: 100, s: 50, l: 50 },
      ],
      expected: [
        [100, 50, 50],
        'hsl',
        1,
      ],
    },
    {
      args: [255, 0, 0, 'rgb', 1],
      expected: [
        [255, 0, 0],
        'rgb',
        1,
      ],
    },
    {
      args: ['rgba(255,0,0,0.5)', 'rgb'],
      expected: [
        [255, 0, 0],
        'rgb',
        0.5,
      ],
    },
  ]

  const args = testCases.map(({ args }) => args)
  const expected = testCases.map(({ expected }) => expected)

  expect(args.filter((i, idx) => {
    const result = resolveArgs(...i)
    return JSON.stringify(result) !== JSON.stringify(expected[idx])
  })).toMatchInlineSnapshot(`[]`)
})
