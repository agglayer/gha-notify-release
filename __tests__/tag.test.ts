import { describe, expect, it } from '@jest/globals'
import { findImageInBody, parseReleaseTag } from '../src/tag.js'

describe('parseReleaseTag', () => {
  it('parses component tags', () => {
    expect(parseReleaseTag('aggkit/v0.13.0')).toEqual({
      component: 'aggkit',
      version: 'v0.13.0'
    })
    expect(parseReleaseTag('ger_validator_signer/v0.0.2-rc.1')).toEqual({
      component: 'ger_validator_signer',
      version: 'v0.0.2-rc.1'
    })
  })

  it('leaves plain tags alone', () => {
    expect(parseReleaseTag('v0.12.3')).toEqual({ version: 'v0.12.3' })
    expect(parseReleaseTag('v1.0.0-rc1')).toEqual({ version: 'v1.0.0-rc1' })
    expect(parseReleaseTag('aggkit/latest')).toEqual({
      version: 'aggkit/latest'
    })
  })
})

describe('findImageInBody', () => {
  it('finds an image line', () => {
    expect(findImageInBody('notes\nImage: reg.io/a/b:v1\nmore')).toBe(
      'reg.io/a/b:v1'
    )
  })
  it('returns undefined without one', () => {
    expect(findImageInBody('nothing')).toBeUndefined()
    expect(findImageInBody(undefined)).toBeUndefined()
  })
})
