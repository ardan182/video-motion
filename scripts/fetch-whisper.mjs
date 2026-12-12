#!/usr/bin/env node
// Fetches the whisper.cpp binaries used for word-level captions. They are not committed because they are
// 10 MB of platform-specific binaries; everything else about Whisper (model download, alignment) is code.
//
// Pinned to the b5130 build of whisper.cpp 1.9.4: src/main/whisper.ts passes flags (-ml, -sow, -ojf, -nfa,
// -dtw small) that only exist in newer builds, so bump the tag only after testing a real narration end to end.

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const TAG = 'b5130'
const ZIP = 'whisper-bin-x64.zip'
const URL = `https://github.com/ggml-org/whisper.cpp/releases/download/${TAG}/${ZIP}`
const SHA256 = 'f9ec6c52a2e949b62ab51fa21d0d497958f9e41c3010c157c4e42932d5316f3c'

// Only these are needed to run `whisper-cli`. The archive also ships bench/test/server tools and extra
// runtime DLLs (SDL2, llama, parakeet) that would triple the installed size for no benefit.
const CLI = 'whisper-cli.exe'
const DLLS = ['whisper.dll', 'ggml.dll', 'ggml-base.dll']
const CPU_DLL = /^ggml-cpu-.*\.dll$/

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dest = join(root, 'resources', 'whisper')

const log = (msg) => console.log(`[whisper] ${msg}`)

async function isComplete() {
  if (!existsSync(join(dest, CLI))) return false
  const names = await readdir(dest)
  return names.filter((n) => n.endsWith('.dll')).length >= DLLS.length + 1
}

async function checkExisting() {
  if (await isComplete()) {
    log('binaries already present, nothing to do')
    return true
  }
  return false
}

async function download(url, file) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`download failed: ${res.status} ${res.statusText}`)
  const total = Number(res.headers.get('content-length') || 0)
  const hash = createHash('sha256')
  const chunks = []
  let received = 0
  let lastReport = 0
  for await (const chunk of res.body) {
    chunks.push(chunk)
    hash.update(chunk)
    received += chunk.length
    if (Date.now() - lastReport > 1000) {
      lastReport = Date.now()
      const pct = total ? ` ${Math.round((received / total) * 100)}%` : ''
      log(`${(received / 1024 / 1024).toFixed(1)} MB${pct}`)
    }
  }
  const digest = hash.digest('hex')
  if (digest !== SHA256) throw new Error(`checksum mismatch (got ${digest})`)
  const buf = Buffer.concat(chunks)
  await writeFile(file, buf)
  log('checksum ok')
}

async function unzip(zipFile, outDir) {
  if (process.platform !== 'win32') {
    // Nothing on macOS/Linux uses these binaries today; the app hides accurate captions there.
    log('skipping: whisper.cpp binaries are only used on Windows')
    return false
  }
  // PowerShell ships with Windows 10+, so this avoids adding an archive dependency just for setup.
  execFileSync(
    'powershell',
    ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zipFile}' -DestinationPath '${outDir}' -Force`],
    { stdio: 'inherit' }
  )
  return true
}

async function copyInto(from, names) {
  await mkdir(dest, { recursive: true })
  // The archive keeps everything under Release/, but that folder name has changed between builds.
  const entries = await readdir(from, { recursive: true, withFileTypes: true })
  const files = entries.filter((e) => e.isFile())
  for (const name of names) {
    const hit = files.find((e) => e.name.toLowerCase() === name.toLowerCase())
    if (!hit) throw new Error(`missing in archive: ${name}`)
    await copyFile(join(hit.parentPath, hit.name), join(dest, hit.name))
  }
}

async function main() {
  if (await checkExisting()) return
  const work = await mkdtemp(join(tmpdir(), 'bang-story-whisper-'))
  try {
    const zipFile = join(work, ZIP)
    log(`downloading ${URL}`)
    await download(URL, zipFile)
    const extracted = join(work, 'extract')
    await mkdir(extracted, { recursive: true })
    if (!(await unzip(zipFile, extracted))) return
    const entries = await readdir(extracted, { recursive: true, withFileTypes: true })
    const names = entries.filter((e) => e.isFile()).map((e) => e.name)
    const dlls = names.filter((n) => DLLS.includes(n) || CPU_DLL.test(n))
    await copyInto(extracted, [CLI, ...dlls])
    log(`installed ${dlls.length + 1} files into resources/whisper`)
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

main().catch((err) => {
  console.error(`[whisper] failed: ${err instanceof Error ? err.message : String(err)}`)
  console.error('[whisper] Jalankan `npm run fetch:whisper` lagi, atau unduh manual dari ' + URL)
  process.exit(1)
})
