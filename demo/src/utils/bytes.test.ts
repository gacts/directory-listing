import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { humanizeBytes } from './bytes.ts'

describe('humanizeBytes', () => {
  for (const [name, give, want] of [
    ['zero', 0, '0 B'],
    ['bytes', 512, '512 B'],
    ['exact KB', 1024, '1 KB'],
    ['KB with fraction', 1536, '1.5 KB'],
    ['exact MB', 1024 * 1024, '1 MB'],
    ['MB rounded to 2 decimals', 1234567, '1.18 MB'],
    ['exact GB', 1024 ** 3, '1 GB'],
  ] satisfies Array<[name: string, give: number, want: string]>) {
    test(`${name} (${give})`, () => {
      assert.strictEqual(humanizeBytes(give), want)
    })
  }
})
