import { getBooleanInput, getInput, getMultilineInput, setOutput } from '@actions/core'
import { parseIgnore } from './utils/ignore.ts'

/**
 * Mirrors the INPUTS of the action from `action.yml`.
 *
 * IMMUTABLE object.
 */
export const inputs: Readonly<{
  target: string
  ignore: string[]
  showHidden: boolean
  overwrite: boolean
  footer: string
}> = Object.freeze({
  target: getInput('target'),
  ignore: parseIgnore(getMultilineInput('ignore')),
  showHidden: getBooleanInput('show-hidden'),
  overwrite: getBooleanInput('overwrite'),
  footer: getInput('footer'),
})

// ------------------------------------------------------------------------------------------------

type Output<T> = {
  /** Output name as declared in `action.yml` (kebab-case). */
  readonly name: string
  value: T | null
}

/**
 * Mirrors the OUTPUTS of the action from `action.yml` (keep them in sync!).
 *
 * MUTABLE object - values are set during the action run.
 */
export const outputs = {
  generated: { name: 'generated', value: null } as Output<ReadonlyArray<string>>,

  /** Writes every output whose value has been set to the GitHub Actions runner. */
  publish(): void {
    for (const out of Object.values(this)) {
      if (typeof out === 'function') {
        continue
      }

      if (out.value !== null && out.value !== undefined) {
        setOutput(out.name, out.value)
      }
    }
  },
}
