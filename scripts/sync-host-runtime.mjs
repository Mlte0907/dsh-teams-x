#!/usr/bin/env node
/**
 * Extract the minimal transitive `@deepseek-ai/*` runtime dependency closure
 * from the installed DeepSeek Harness `app.asar` into a local cache directory
 * keyed by version + digest, verifying ASAR SHA-256 integrity hashes.
 */
import { createHash } from 'node:crypto'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const SCHEMA_VERSION = 2
const LEGACY_HOST_NODE_MODULES = '/opt/DeepSeek Harness/resources/app/dsh/node_modules'

const ROOT_PACKAGES = [
  '@deepseek-ai/dsh-agent',
  '@deepseek-ai/dsh-subagent',
  '@deepseek-ai/dsh-subagent-spawn-in-process',
  '@deepseek-ai/dsh-subagent-fork-in-process',
  '@deepseek-ai/dsh-llm',
  '@deepseek-ai/dsh-session',
  '@deepseek-ai/dsh-tools',
  '@deepseek-ai/dsh-system-prompt',
  '@deepseek-ai/cordis',
  '@deepseek-ai/schemastery',
]

function parseSemver(raw) {
  const cleaned = String(raw).trim().replace(/^v/, '').split('+')[0]
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(cleaned)
  if (match === null) return undefined
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    pre: match[4] ? match[4].split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part)) : [],
  }
}

export function compareSemver(a, b) {
  const pa = typeof a === 'string' ? parseSemver(a) : a
  const pb = typeof b === 'string' ? parseSemver(b) : b
  if (pa === undefined || pb === undefined) {
    throw new Error(`Invalid semver comparison: "${String(a)}" vs "${String(b)}"`)
  }
  if (pa.major !== pb.major) return pa.major - pb.major
  if (pa.minor !== pb.minor) return pa.minor - pb.minor
  if (pa.patch !== pb.patch) return pa.patch - pb.patch
  if (pa.pre.length === 0 && pb.pre.length === 0) return 0
  if (pa.pre.length === 0) return 1
  if (pb.pre.length === 0) return -1
  const len = Math.max(pa.pre.length, pb.pre.length)
  for (let i = 0; i < len; i += 1) {
    const ia = pa.pre[i]
    const ib = pb.pre[i]
    if (ia === undefined) return -1
    if (ib === undefined) return 1
    if (ia === ib) continue
    const na = typeof ia === 'number'
    const nb = typeof ib === 'number'
    if (na && nb) return ia - ib
    if (na !== nb) return na ? -1 : 1
    return String(ia) < String(ib) ? -1 : 1
  }
  return 0
}

export function satisfiesDshRange(version, range) {
  const parsedVersion = parseSemver(version)
  if (parsedVersion === undefined || typeof range !== 'string' || range.trim() === '') return false
  const tokens = range.trim().split(/\s+/)
  for (const token of tokens) {
    const match = /^(>=|<=|>|<|=)?(.+)$/.exec(token)
    if (match === null) return false
    const op = match[1] ?? '='
    const bound = parseSemver(match[2])
    if (bound === undefined) return false
    const cmp = compareSemver(parsedVersion, bound)
    if (op === '>=' && !(cmp >= 0)) return false
    if (op === '<=' && !(cmp <= 0)) return false
    if (op === '>' && !(cmp > 0)) return false
    if (op === '<' && !(cmp < 0)) return false
    if (op === '=' && cmp !== 0) return false
  }
  return true
}

function findPackageNode(nodeModulesTree, pkgName) {
  if (!nodeModulesTree?.files) return undefined
  if (pkgName.startsWith('@')) {
    const slash = pkgName.indexOf('/')
    if (slash === -1) return undefined
    const scope = pkgName.slice(0, slash)
    const name = pkgName.slice(slash + 1)
    return nodeModulesTree.files[scope]?.files?.[name]
  }
  return nodeModulesTree.files[pkgName]
}

function readAsarEntryBuffer(fd, dataBase, unpackedRoot, relAsarPath, entry) {
  let buf
  if (entry.unpacked === true) {
    buf = readFileSync(join(unpackedRoot, relAsarPath))
  } else {
    const size = Number(entry.size)
    const offset = Number(entry.offset)
    buf = Buffer.allocUnsafe(size)
    let readTotal = 0
    while (readTotal < size) {
      const n = readSync(fd, buf, readTotal, size - readTotal, dataBase + offset + readTotal)
      if (n <= 0) throw new Error(`Unexpected EOF reading ${relAsarPath} from app.asar`)
      readTotal += n
    }
  }
  const expectedHash = entry.integrity?.hash
  if (typeof expectedHash === 'string' && expectedHash !== '') {
    const algo = String(entry.integrity?.algorithm ?? 'SHA256').toLowerCase()
    const actualHash = createHash(algo).update(buf).digest('hex')
    if (actualHash !== expectedHash) {
      throw new Error(`ASAR integrity mismatch for ${relAsarPath}: expected ${expectedHash}, got ${actualHash}`)
    }
  }
  return buf
}

function extractTreeFiles(fd, dataBase, unpackedRoot, node, relAsarDir, destDir) {
  if (!node?.files) return 0
  let count = 0
  mkdirSync(destDir, { recursive: true })
  for (const [name, child] of Object.entries(node.files)) {
    const relAsarPath = `${relAsarDir}/${name}`
    const destPath = join(destDir, name)
    if (child.files !== undefined) {
      count += extractTreeFiles(fd, dataBase, unpackedRoot, child, relAsarPath, destPath)
    } else if (child.link !== undefined) {
      // Skip symlinks outside extracted subtree; none expected inside closure.
      continue
    } else {
      const buf = readAsarEntryBuffer(fd, dataBase, unpackedRoot, relAsarPath, child)
      mkdirSync(dirname(destPath), { recursive: true })
      writeFileSync(destPath, buf)
      count += 1
    }
  }
  return count
}

export function ensureCachedHostNodeModules(opts = {}) {
  const installDir = opts.installDir ?? process.env.DSH_INSTALL_DIR ?? '/opt/DeepSeek Harness'
  const asarPath = join(installDir, 'resources', 'app.asar')
  if (!existsSync(asarPath)) return undefined

  const unpackedRoot = join(installDir, 'resources', 'app.asar.unpacked')
  const runtimeJsonPath = join(installDir, 'resources', 'runtime', 'primary-runtime', 'runtime.json')
  const stat = statSync(asarPath)

  let runtimeMeta = {}
  if (existsSync(runtimeJsonPath)) {
    try {
      runtimeMeta = JSON.parse(readFileSync(runtimeJsonPath, 'utf8'))
    } catch {
      runtimeMeta = {}
    }
  }

  const fd = openSync(asarPath, 'r')
  try {
    const hdr = Buffer.alloc(16)
    if (readSync(fd, hdr, 0, 16, 0) !== 16) {
      throw new Error(`Failed to read ASAR header from ${asarPath}`)
    }
    const headerPickleLen = hdr.readUInt32LE(4)
    const jsonLen = hdr.readUInt32LE(12)
    const dataBase = 8 + headerPickleLen
    const jsonBuf = Buffer.allocUnsafe(jsonLen)
    let jsonRead = 0
    while (jsonRead < jsonLen) {
      const n = readSync(fd, jsonBuf, jsonRead, jsonLen - jsonRead, 16 + jsonRead)
      if (n <= 0) throw new Error(`Unexpected EOF reading ASAR JSON header from ${asarPath}`)
      jsonRead += n
    }
    const header = JSON.parse(jsonBuf.toString('utf8'))
    const dshNode = header.files?.dsh
    const nmNode = dshNode?.files?.node_modules
    if (nmNode === undefined) {
      throw new Error(`ASAR missing dsh/node_modules tree in ${asarPath}`)
    }

    let desktopVersion = typeof runtimeMeta.desktopVersion === 'string' ? runtimeMeta.desktopVersion : undefined
    if (!desktopVersion) {
      const dshPkgEntry = dshNode.files?.['package.json']
      if (dshPkgEntry !== undefined) {
        const pkg = JSON.parse(readAsarEntryBuffer(fd, dataBase, unpackedRoot, 'dsh/package.json', dshPkgEntry).toString('utf8'))
        if (typeof pkg.version === 'string') desktopVersion = pkg.version
      }
    }
    desktopVersion = desktopVersion || 'unknown'

    const shortHash = typeof runtimeMeta.payloadDigest === 'string' && runtimeMeta.payloadDigest.length >= 12
      ? runtimeMeta.payloadDigest.slice(0, 12)
      : createHash('sha256').update(`${stat.size}:${Math.trunc(stat.mtimeMs)}`).digest('hex').slice(0, 12)

    const cacheBase = opts.cacheBase ?? join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'dsh-teams-x')
    const cacheRoot = join(cacheBase, `host-${desktopVersion}-${shortHash}`)
    const nodeModulesDir = join(cacheRoot, 'node_modules')
    const stampPath = join(cacheRoot, '.ready.json')

    if (existsSync(stampPath) && existsSync(join(nodeModulesDir, '@deepseek-ai', 'dsh-agent', 'package.json'))) {
      try {
        const stamp = JSON.parse(readFileSync(stampPath, 'utf8'))
        if (
          stamp.schemaVersion === SCHEMA_VERSION
          && stamp.desktopVersion === desktopVersion
          && stamp.asarSize === stat.size
          && stamp.asarMtimeMs === Math.trunc(stat.mtimeMs)
        ) {
          return nodeModulesDir
        }
      } catch {
        // Re-extract if stamp is unreadable.
      }
    }

    // Discover minimal transitive closure of ROOT_PACKAGES.
    const closure = new Set()
    const queue = [...ROOT_PACKAGES]
    while (queue.length > 0) {
      const pkgName = queue.shift()
      if (closure.has(pkgName)) continue
      const pkgNode = findPackageNode(nmNode, pkgName)
      if (pkgNode === undefined) continue
      closure.add(pkgName)
      const pkgJsonEntry = pkgNode.files?.['package.json']
      if (pkgJsonEntry !== undefined) {
        const manifest = JSON.parse(
          readAsarEntryBuffer(fd, dataBase, unpackedRoot, `dsh/node_modules/${pkgName}/package.json`, pkgJsonEntry).toString('utf8'),
        )
        for (const dep of [
          ...Object.keys(manifest.dependencies ?? {}),
          ...Object.keys(manifest.peerDependencies ?? {}),
        ]) {
          if (!closure.has(dep)) queue.push(dep)
        }
      }
    }

    const stagingRoot = `${cacheRoot}.tmp-${process.pid}-${Date.now()}`
    const stagingNodeModules = join(stagingRoot, 'node_modules')
    mkdirSync(stagingNodeModules, { recursive: true })
    let extractedFiles = 0
    try {
      for (const pkgName of closure) {
        const pkgNode = findPackageNode(nmNode, pkgName)
        if (pkgNode === undefined) continue
        extractedFiles += extractTreeFiles(
          fd,
          dataBase,
          unpackedRoot,
          pkgNode,
          `dsh/node_modules/${pkgName}`,
          join(stagingNodeModules, ...pkgName.split('/')),
        )
      }
      writeFileSync(join(stagingRoot, '.ready.json'), JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        desktopVersion,
        asarSize: stat.size,
        asarMtimeMs: Math.trunc(stat.mtimeMs),
        packages: closure.size,
        files: extractedFiles,
        extractedAt: new Date().toISOString(),
      }, null, 2))
      mkdirSync(cacheBase, { recursive: true })
      rmSync(cacheRoot, { recursive: true, force: true })
      renameSync(stagingRoot, cacheRoot)
    } catch (error) {
      rmSync(stagingRoot, { recursive: true, force: true })
      throw error
    }

    // Best-effort cleanup of stale older host caches in cacheBase.
    try {
      const currentName = `host-${desktopVersion}-${shortHash}`
      for (const entry of readdirSync(cacheBase, { withFileTypes: true })) {
        if (entry.isDirectory() && entry.name.startsWith('host-') && entry.name !== currentName) {
          rmSync(join(cacheBase, entry.name), { recursive: true, force: true })
        }
      }
    } catch {
      // Non-fatal cleanup.
    }

    return nodeModulesDir
  } finally {
    closeSync(fd)
  }
}

export function resolveHostNodeModules() {
  const explicit = process.env.DSH_HOST_NODE_MODULES?.trim()
  if (explicit) return explicit
  const cached = ensureCachedHostNodeModules()
  if (cached) return cached
  return LEGACY_HOST_NODE_MODULES
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(resolveHostNodeModules())
}
