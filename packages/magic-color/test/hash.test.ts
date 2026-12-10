import { mc } from 'magic-color'
import { describe, expect, it } from 'vitest'

describe('hash colors', () => {
  it('keeps existing color assignments by default and supports FNV-1a on request', () => {
    expect(mc.hash('example')).toBe('#1dbaae')
    expect(mc.hash('example', 'hex', 'legacy')).toBe('#1dbaae')
    expect(mc.hash('hello', 'hex', 'fnv1a')).toBe('#9f2cab')
  })

  it('includes character order for ASCII and Unicode inputs with FNV-1a', () => {
    const hash = (input: string) => mc.hash(input, 'hex', 'fnv1a')
    expect(new Set(['abc', 'bca', 'cba'].map(hash)).size).toBe(3)
    expect(hash('张三')).not.toBe(hash('三张'))
  })

  it('should generate consistent color for the same input', () => {
    const input = 'example'
    const result1 = mc.hash(input)
    const result2 = mc.hash(input)

    expect(result1).toEqual(result2)
  })

  it('should generate different colors for different inputs', () => {
    const input1 = 'example1'
    const input2 = 'example2'
    const result1 = mc.hash(input1)
    const result2 = mc.hash(input2)

    expect(result1).not.toEqual(result2)
  })

  it('should generate valid rgb color', () => {
    const input = 'example'
    const result = mc.hash(input, 'rgb')

    expect(result).toMatch(/^rgb\((\d{1,3}) (\d{1,3}) (\d{1,3})\)$/)
  })

  it('should generate valid hex color', () => {
    const input = 'example'
    const result = mc.hash(input)

    expect(result).toMatch(/^#[0-9A-F]{6}$/i)
  })
})
