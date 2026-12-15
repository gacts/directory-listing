import { info, setFailed } from '@actions/core'
import { glob } from 'glob'
import { existsSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path/posix'
import { inputs, outputs } from './action.ts'
import { generate, type ListEntry } from './template.ts'

try {
  const dirs = (
    await glob(join(inputs.target, '**'), {
      absolute: false,
      mark: true, // add a `/` character to directory matches
      ignore: inputs.ignore,
      dot: inputs.showHidden,
      posix: true, // return `/`-separated paths on every platform (Windows defaults to `\`)
    })
  )
    .filter((path) => !path.includes(join(inputs.target, '.git') + '/')) // always ignore `.git` directory
    .filter((path) => path.endsWith('/')) // leave only directories
    .map((path) => path.slice(0, -1)) // remove the trailing `/` (added by `mark: true`)
    .filter(Boolean) // remove empty strings (if any)

  const list = new Map<string, ListEntry[]>(
    await Promise.all(
      dirs.map(async (dir): Promise<[string, ListEntry[]]> => [
        dir,
        await Promise.all(
          (
            await glob('*', {
              absolute: false,
              mark: true,
              ignore: inputs.ignore,
              dot: inputs.showHidden,
              cwd: dir,
              posix: true,
            })
          )
            .filter((path) => !path.includes(join(dir, '.git') + '/')) // always ignore `.git` directory
            .sort((a, b) => {
              const [aIsDir, bIsDir] = [a.endsWith('/'), b.endsWith('/')]

              switch (true) {
                case aIsDir && !bIsDir:
                  return -1 // directories first
                case !aIsDir && bIsDir:
                  return 1 // files after directories
                default:
                  return a.localeCompare(b) // alphabetical order
              }
            })
            .map(async (path): Promise<ListEntry> => {
              return {
                path: path.endsWith('/') ? path.slice(0, -1) : path,
                isDirectory: path.endsWith('/'),
                size: (
                  await glob('**', {
                    absolute: true,
                    cwd: join(dir, path),
                  })
                ).reduce((acc, p) => {
                  const stat = statSync(p)

                  return stat.isDirectory() ? acc : acc + stat.size // ignore directories and sum file sizes
                }, 0),
                modifiedAt: new Date(statSync(join(dir, path)).mtimeMs),
              }
            })
        ),
      ])
    )
  )

  const generated: string[] = []
  const skipped: string[] = []

  list.forEach((files, dir) => {
    if (files.length) {
      const path = join(dir, 'index.html')

      if (inputs.overwrite || !existsSync(path)) {
        writeFileSync(path, generate(dir, files, { footerContent: inputs.footer }), { flush: true })
        generated.push(path)
      } else {
        skipped.push(path)
      }
    }
  })

  info(
    `Generated ${generated.length} index.html files: ${generated.join(', ')}${
      skipped.length ? ` (skipped ${skipped.length}: ${skipped.join(', ')})` : ''
    }`
  )

  outputs.generated.value = generated
  outputs.publish()
} catch (err) {
  setFailed(err instanceof Error ? err.message : String(err))
}
