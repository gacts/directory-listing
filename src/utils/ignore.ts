/**
 * Parses the `ignore` action input into a flat list of glob patterns.
 *
 * Each line may itself hold comma-separated patterns; entries are trimmed and empty ones dropped.
 */
export const parseIgnore = (lines: ReadonlyArray<string>): string[] =>
  lines
    .flatMap((s) => s.split(','))
    .map((s) => s.trim())
    .filter(Boolean)
