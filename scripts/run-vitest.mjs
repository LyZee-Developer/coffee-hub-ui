// Starts Vitest from a folder path with an upper-case drive letter.
//
// Why: on Windows a terminal can be opened as `e:\project` while Node resolves files as `E:\project`.
// Vitest then loads two copies of itself and every test fails with
// "Vitest failed to find the current suite". Running it from `E:\project` keeps one copy.
// On macOS and Linux the path has no drive letter, so nothing changes there.
//
// Usage: `npm test` (all tests once) or `npm run test:watch`; extra arguments go to Vitest,
// e.g. `npm test -- date.utils`.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

/** `e:\project` -> `E:\project`; paths without a drive letter are returned as they are. */
function withUpperCaseDrive(path) {
  return path.replace(/^[a-z]:/, drive => drive.toUpperCase())
}

const workingFolder = withUpperCaseDrive(process.cwd())
// The Vitest command-line entry ("bin" in its package.json); not importable by package name.
// It gets the same upper-case drive, or Vitest itself would still load from `e:\`.
const vitestCli = withUpperCaseDrive(fileURLToPath(new URL('../node_modules/vitest/vitest.mjs', import.meta.url)))

const result = spawnSync(process.execPath, [vitestCli, ...process.argv.slice(2)], {
  cwd: workingFolder,
  stdio: 'inherit'
})

process.exit(result.status ?? 1)
