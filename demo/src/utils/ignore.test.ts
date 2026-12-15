import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { parseIgnore } from './ignore.ts'

describe('parseIgnore', () => {
  for (const [name, give, want] of [
    ['empty', [], []],
    ['single pattern', ['**/index.html'], ['**/index.html']],
    ['comma-separated in one line', ['node_modules/**,**/*.log'], ['node_modules/**', '**/*.log']],
    ['multiple lines', ['build/**', '**/index.html'], ['build/**', '**/index.html']],
    ['trims whitespace', ['  a/** ,  b/** '], ['a/**', 'b/**']],
    ['drops empty entries', ['a/**,,', '', ' '], ['a/**']],
  ] satisfies Array<[name: string, give: string[], want: string[]]>) {
    test(name, () => {
      assert.deepStrictEqual(parseIgnore(give), want)
    })
  }
})
