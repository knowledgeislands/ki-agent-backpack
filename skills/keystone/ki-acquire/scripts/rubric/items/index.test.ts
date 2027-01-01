import { describe, expect, test } from 'bun:test'
import definition from './index.ts'

describe('acquisition catalogue', () => {
  test('owns the common, provider and publication criteria in one session', () => {
    expect(definition.families.map(({ code }) => code)).toEqual(['CONFIG', 'ACQUIRE', 'GRANOLA', 'CHATGPT', 'RUBRIC'])
    const codes = (family: string) =>
      definition.families.find(({ code }) => code === family)?.items.map(({ code }) => code) ?? []
    expect(codes('GRANOLA')).toEqual(Array.from({ length: 7 }, (_, index) => `GRANOLA-${index + 1}`))
    expect(codes('CHATGPT')).toEqual(Array.from({ length: 5 }, (_, index) => `CHATGPT-${index + 1}`))
  })

  test('keeps provider and retirement policy judgments non-mechanical', () => {
    const providerFamilies = definition.families.filter(({ code }) => code === 'GRANOLA' || code === 'CHATGPT')
    expect(
      providerFamilies.every((family) => family.items.every((item) => !('mechanical' in item) && 'judgment' in item))
    ).toBe(true)
  })

  test('confines the ChatGPT browser read and gates deletion on an approved list', () => {
    const chatgpt = definition.families.find(({ code }) => code === 'CHATGPT')?.items ?? []
    const item = (code: string) => chatgpt.find((candidate) => candidate.code === code)
    expect(item('CHATGPT-1')?.sources).toEqual(['standard-provider-chatgpt.md#411-readable-source'])
    expect(item('CHATGPT-1')?.description).toContain("owner's own signed-in session")
    expect(item('CHATGPT-1')?.description).toContain('any other private or undocumented API use')
    expect(item('CHATGPT-5')?.sources).toEqual(['standard-provider-chatgpt.md#415-source-retirement'])
    expect(item('CHATGPT-5')?.description).toContain('may archive')
    expect(item('CHATGPT-5')?.description).toContain('deleted only from a deletion list the owner has approved')
    expect(item('CHATGPT-5')?.description).toContain('while any proceedings are live no family or legal conversation')
  })

  test('cites each provider reference from its own family', () => {
    for (const [family, reference] of [
      ['GRANOLA', 'standard-provider-granola.md'],
      ['CHATGPT', 'standard-provider-chatgpt.md']
    ] as const) {
      const found = definition.families.find(({ code }) => code === family)
      expect(found?.standard).toBe(reference)
      expect(found?.items.every((item) => item.sources.every((source) => source.startsWith(`${reference}#`)))).toBe(
        true
      )
    }
  })
})
