import { describe, expect, it } from 'vitest'
import { EGP, discountPercent, pluralize, slugify } from '@/utils/format'

describe('format helpers', () => {
  it('formats EGP with Arabic digits', () => {
    expect(EGP(1250)).toContain('ج.م')
    expect(EGP(1250)).toMatch(/١[٬,]?٢٥٠/)
  })
  it('calculates discount percent', () => {
    expect(discountPercent(1450, 1680)).toBe(14)
    expect(discountPercent(1450, null)).toBe(0)
    expect(discountPercent(2000, 1500)).toBe(0)
  })
  it('pluralizes Arabic counts', () => {
    const forms = { one: 'كتاب واحد', two: 'كتابان', few: '{n} كتب', many: '{n} كتابًا' }
    expect(pluralize(1, forms)).toBe('كتاب واحد')
    expect(pluralize(2, forms)).toBe('كتابان')
    expect(pluralize(5, forms)).toBe('5 كتب')
    expect(pluralize(20, forms)).toBe('20 كتابًا')
  })
  it('slugifies arabic and latin', () => {
    expect(slugify('عود أسود')).toBe('عود-أسود')
    expect(slugify('Rose & Gold')).toBe('rose-gold')
  })
})
