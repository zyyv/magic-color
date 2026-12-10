import type { ColorType, ColorValue, RgbColor } from 'magic-color'
import { Magicolor } from 'magic-color'
import { assert, describe, expect, expectTypeOf, it } from 'vitest'

describe('utils scoped', () => {
  const hex = '#d15b14'
  const rgbValue = [209, 91, 20]
  const rgb = `rgb(${rgbValue.join(' ')})`

  const hslValue = [22, 82, 45]
  const hsl = `hsl(${hslValue.map((v, i) => i === 0
    ? v
    : `${v}%`).join(', ')})`

  const hsbValue = [22, 90, 82]
  const hsb = `hsb(${hsbValue.map((v, i) => i === 0
    ? v
    : `${v}%`).join(', ')})`

  // 是否在误差允许范围内
  function isClose(a: number, b: number, tolerance = 1) {
    return Math.abs(a - b) <= tolerance
  }

  function testClose<T extends Omit<ColorType, 'hex'>>(valueString: string, type: T, compareValue: number[]) {
    const color = new Magicolor(valueString)
    const value = color.to(type as any).value() as any
    return value.every((v: number, i: number) => isClose(v, compareValue[i]))
  }

  it('basic convert', () => {
    // rgb to others test case
    expect(new Magicolor(rgb).hex()).toEqual(hex)
    expect(testClose(rgb, 'hsb', hsbValue)).toEqual(true)
    expect(testClose(rgb, 'hsl', hslValue)).toEqual(true)

    // hex to others test case
    expect(new Magicolor(hex).css('rgb')).toEqual(rgb)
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

    const c = '#0894B2'
    const mc = new Magicolor(c)

    expect(mc.css('hsb')).toMatchInlineSnapshot(`"hsb(191, 96%, 70%)"`)
    expect(mc.css('lab')).toMatchInlineSnapshot(`"lab(56.07 -25.523 -25.541)"`)
    expect(mc.css('lch')).toMatchInlineSnapshot(`"lch(56.07 36.108 225.02)"`)
    expect(mc.css('oklab')).toMatchInlineSnapshot(`"oklab(61.64% -0.086 -0.07)"`)
    expect(mc.css('oklch')).toMatchInlineSnapshot(`"oklch(61.64% 0.11 219.178)"`)
  })

  it('color with opacity', () => {
    const opacity = 0.6789
    const c = `rgba(100, 100, 100, ${opacity})`
    const mcColor = new Magicolor(c)

    expect(mcColor.rgb(true)).toMatchInlineSnapshot(`
      [
        100,
        100,
        100,
      ]
    `)
    expect(mcColor.hex()).toMatchInlineSnapshot(`"#646464"`)
    expect(mcColor.hsl(true)).toMatchInlineSnapshot(`
      [
        0,
        0,
        39,
      ]
    `)
    expect(mcColor.hsl(true)).toMatchInlineSnapshot(`
      [
        0,
        0,
        39,
      ]
    `)
    expect(mcColor.hsb(true)).toMatchInlineSnapshot(`
      [
        0,
        0,
        39,
      ]
    `)
  })

  it('magicColor history', () => {
    const hexString = '#808080'
    const color = new Magicolor(hexString, 'hex', 1)

    expect(color.history).toEqual([])

    color.toHsb()
    color.toRgb()

    expect(color.history.length).toBe(2)

    color.clear()

    expect(color.history.length).toBe(0)

    color.toHex()
    color.toRgb()
    color.toHsl()
    color.toHsb()

    color.revert()

    expect(color.type).toEqual('hsl')
    expect(color.history.length).toMatchInlineSnapshot(`3`)

    color.revert(2)

    expect(color.type).toEqual('hex')
    expect(color.history.length).toMatchInlineSnapshot(`1`)
  })

  it('darken and lighten', () => {
    const color = new Magicolor(hex)
    const amounts = [
      0.1,
      0.2,
      0.3,
      0.4,
      0.5,
      0.6,
      0.7,
      0.8,
      0.9,
    ]

    expect(amounts.map(amount => color.darken(amount).hex())).toEqual([
      '#cb560e',
      '#c65207',
      '#c04d01',
      '#bb4800',
      '#b54300',
      '#b03f00',
      '#aa3a00',
      '#a53500',
      '#9f3000',
    ])
    expect(color.darken().hex()).toBe('#9a2b00')
    expect(color.darken().darken().hex()).toBe('#660000')
    expect(color.darken().darken().darken().hex()).toBe('#3b0000')

    expect(amounts.map(amount => color.lighten(amount).hex())).toEqual([
      '#d76019',
      '#dc641f',
      '#e26924',
      '#e76e28',
      '#ed732d',
      '#f37832',
      '#f87c36',
      '#fe813b',
      '#ff8640',
    ])
    expect(color.lighten().hex()).toBe('#ff8b44')
    expect(color.lighten().lighten().hex()).toBe('#ffbc72')
    expect(color.lighten().lighten().lighten().hex()).toBe('#ffefa2')
  })

  it('adjusts only Lab lightness and preserves the original color at zero', () => {
    const lab = new Magicolor('lab(50.125 20.375 -30.625 / 0.4)')
    expect(lab.lighten(0.125).values).toEqual([52.375, 20.375, -30.625])
    expect(lab.darken(0.125).values).toEqual([47.875, 20.375, -30.625])
    expect(lab.lighten(10).values).toEqual([100, 20.375, -30.625])
    expect(lab.darken(10).values).toEqual([0, 20.375, -30.625])

    const blue = new Magicolor('#3b82f680')
    for (const unchanged of [
      blue.lighten(0),
      blue.darken(0),
    ]) {
      expect(unchanged).not.toBe(blue)
      expect(unchanged.css(true)).toBe('#3b82f680')
    }
  })

  it('keeps input, clone, and history channel arrays independent', () => {
    const input: [number, number, number] = [255, 0, 0]
    const color = new Magicolor(input, 'rgb')
    input[0] = 0
    const rgbCopy = color.clone()
    assert(Array.isArray(rgbCopy.values))
    rgbCopy.values[0] = 0
    expect(rgbCopy.hex()).toBe('#000000')
    expect(color.hex()).toBe('#ff0000')

    color.toRgb().toHex()
    const copy = color.clone().revert()
    assert(Array.isArray(copy.values))
    copy.values[0] = 0
    expect(copy.hex()).toBe('#000000')
    expect(copy.revert().hex()).toBe('#ff0000')

    const history = color.history
    history[0].values = [0, 0, 0]
    history.pop()
    expect(color.history).toHaveLength(2)
    expect(color.first?.hex()).toBe('#ff0000')
    expect(color.revert().hex()).toBe('#ff0000')
    expect(new Magicolor('#fff').last).toBeUndefined()
  })

  it('exposes the possible runtime shapes of mutable color values', () => {
    const color = new Magicolor('#f00', 'hex')
    color.toRgb()
    expectTypeOf(color.values).toEqualTypeOf<ColorValue>()
    expectTypeOf(color.value()).toEqualTypeOf<ColorValue>()
    expectTypeOf(color.value('rgb')).toEqualTypeOf<RgbColor>()
    expect(color.value('rgb')).toEqual([255, 0, 0])
  })

  it('rejects sparse RGB arrays and keeps alpha valid after construction', () => {
    const sparse = [1, 2]
    sparse.length = 3
    expect(() => new Magicolor(sparse as RgbColor)).toThrow('Color channels must be three finite numbers')
    const color = new Magicolor('#f00')
    color.alpha = 0.5
    for (const invalid of [
      -1,
      2,
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]) {
      expect(() => {
        color.alpha = invalid
      }).toThrow('Alpha must be a finite number')
      expect(color.css(true)).toBe('#ff000080')
    }
    expect(new Magicolor('rgb(1.234567 2 3)').rgb(false)).toEqual([1.234567, 2, 3])
  })

  it('get and set methods', () => {
    const color = new Magicolor('#ff6600')

    // Test get method for different color types
    expect(color.get('rgb.r')).toBe(255)
    expect(color.get('rgb.g')).toBe(102)
    expect(color.get('rgb.b')).toBe(0)

    expect(color.get('hsl.h')).toBeCloseTo(24, 0)
    expect(color.get('hsl.s')).toBeCloseTo(100, 0)
    expect(color.get('hsl.l')).toBeCloseTo(50, 0)

    expect(color.get('hsb.h')).toBeCloseTo(24, 0)
    expect(color.get('hsb.s')).toBeCloseTo(100, 0)
    expect(color.get('hsb.b')).toBeCloseTo(100, 0)

    // Test set method with direct value
    const color2 = new Magicolor('#ff6600')
    color2.set('rgb.r', 128)
    expect(color2.get('rgb.r')).toBe(128)
    expect(color2.rgb()).toEqual([128, 102, 0])

    // Test set method with operators
    const color3 = new Magicolor('#ff6600')
    color3.set('rgb.r', '+50')
    expect(color3.get('rgb.r')).toBe(305) // 255 + 50

    const color4 = new Magicolor('#ff6600')
    color4.set('rgb.g', '-20')
    expect(color4.get('rgb.g')).toBe(82) // 102 - 20

    const color5 = new Magicolor('#ff6600')
    color5.set('rgb.b', '*2')
    expect(color5.get('rgb.b')).toBe(0) // 0 * 2

    const color6 = new Magicolor('#808080')
    color6.set('rgb.r', '/2')
    expect(color6.get('rgb.r')).toBe(64) // 128 / 2

    // Test chaining
    const color7 = new Magicolor('#ff6600')
    color7.set('rgb.r', 200).set('rgb.g', 100).set('rgb.b', 50)
    expect(color7.rgb()).toEqual([200, 100, 50])

    // Test set with HSL
    const color8 = new Magicolor('#ff6600')
    color8.set('hsl.h', 180)
    expect(color8.get('hsl.h')).toBeCloseTo(180, 0)

    // Test set with LAB
    const color9 = new Magicolor('#ff6600')
    color9.set('lab.l', 70)
    expect(color9.get('lab.l')).toBeCloseTo(70, 0)
  })

  it('get and set error handling', () => {
    const color = new Magicolor('#ff6600')

    // Test invalid type
    expect(() => color.get('invalid.r')).toThrow('Invalid operate type')

    // Test invalid channel
    expect(() => color.get('rgb.x')).toThrow('Invalid channel: x for type rgb')

    // Test missing channel
    expect(() => color.get('rgb')).toThrow('Invalid channel')

    // Test set with invalid type
    expect(() => color.set('invalid.r', 100)).toThrow('Invalid operate type')

    // Test set with invalid channel
    expect(() => color.set('rgb.x', 100)).toThrow('Invalid channel: x for type rgb')

    // Test set with invalid value type
    expect(() => color.set('rgb.r', {} as any)).toThrow('Invalid value type')

    // Test set with invalid operator (string that doesn't match operator pattern)
    expect(() => color.set('rgb.r', 'invalid')).toThrow('Invalid value type')

    // Test set with invalid operand
    expect(() => color.set('rgb.r', '+abc')).toThrow('Invalid operand value')

    // Test division by zero
    expect(() => color.set('rgb.r', '/0')).toThrow('Division by zero')

    // Test set on hex type (non-array)
    expect(() => color.set('hex.r', 100)).toThrow('Cannot set value on non-array type')

    // Test get on hex type (non-array)
    expect(() => color.get('hex.r')).toThrow('Cannot get value from non-array type')

    for (const invalid of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => color.set('rgb.r', invalid)).toThrow('Value must be a finite number')
    }
    for (const invalid of ['12abc', '+12abc', '+1e309', '']) {
      expect(() => color.set('rgb.r', invalid)).toThrow()
    }
    expect(color.hex()).toBe('#ff6600')
    expect(color.set('rgb.r', '1e2').get('rgb.r')).toBe(100)
    expect(() => color.set('rgb.r', '*1e308')).toThrow('Result must be a finite number')
  })

  it('revert error handling', () => {
    const color = new Magicolor('#ff6600')
    color.toRgb()
    color.toHsl()

    // Test invalid deep (< 1)
    expect(() => color.revert(0)).toThrow('Deep must be at least 1')

    // Test invalid deep (> stack length)
    expect(() => color.revert(10)).toThrow('Cannot revert 10 steps. Only 2 steps in history')

    // Test valid revert returns this
    expect(color.revert(1)).toBe(color)
    expect(() => color.revert(0.5)).toThrow('Deep must be at least 1 and an integer')
    expect(color.revert(1).hex()).toBe('#ff6600')
    expect(color.history).toEqual([])

    const oneStep = new Magicolor('#123456')
    oneStep.toRgb()
    expect(oneStep.clone().revert().hex()).toBe('#123456')
    expect(oneStep.revert().hex()).toBe('#123456')

    oneStep.toRgb()
    oneStep.clear()
    oneStep.toHsl()
    expect(oneStep.revert().type).toBe('rgb')
  })

  it('rejects non-finite color channels and alpha at construction', () => {
    expect(new Magicolor(255, 0, 0, 0.5).alpha).toBe(0.5)
    expect(() => new Magicolor('#ff0000' as any, 'rgb', 0.5)).toThrow('Invalid color type: rgb. Detected hex')
    expect(() => new Magicolor([255, 0, 0] as any, 'hex')).toThrow('Invalid value for color type: hex')
    expect(() => new Magicolor([255, 0, 0], 'unknown' as any)).toThrow('Invalid color type: unknown')
    expect(() => new Magicolor([Number.NaN, 0, 0])).toThrow('Color channels must be three finite numbers')
    expect(() => new Magicolor([0, 0, Number.POSITIVE_INFINITY])).toThrow('Color channels must be three finite numbers')
    expect(() => new Magicolor([0, 0, 0], 'rgb', Number.NaN)).toThrow('Alpha must be a finite number')
    expect(() => new Magicolor([0, 0, 0], 'rgb', 2)).toThrow('Alpha must be a finite number')
  })
})
