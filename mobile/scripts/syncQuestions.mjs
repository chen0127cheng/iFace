#!/usr/bin/env node
/**
 * Copy the bundled question banks from the web repo into this React Native project.
 *
 * Metro cannot read files outside the project root, so the JSON has to live in
 * `src/data/questions/` and be referenced with static `require()` calls.
 *
 * Usage (from `mobile/`):  node scripts/syncQuestions.mjs [--web-dir ../]
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(here, '..')
const argIndex = process.argv.indexOf('--web-dir')
const webRoot = argIndex > -1 ? resolve(process.argv[argIndex + 1]) : resolve(projectRoot, '..')

const source = join(webRoot, 'public', 'questions')
const target = join(projectRoot, 'src', 'data', 'questions')

if (!existsSync(source)) {
  console.error(`[syncQuestions] cannot find ${source}`)
  process.exit(1)
}

rmSync(target, { recursive: true, force: true })
mkdirSync(target, { recursive: true })

let copied = 0
for (const category of readdirSync(source, { withFileTypes: true })) {
  if (!category.isDirectory()) continue
  const from = join(source, category.name)
  const to = join(target, category.name)
  mkdirSync(to, { recursive: true })
  for (const file of readdirSync(from)) {
    if (!file.endsWith('.json')) continue
    cpSync(join(from, file), join(to, file))
    copied += 1
  }
}

console.log(`[syncQuestions] copied ${copied} JSON files -> src/data/questions/`)
