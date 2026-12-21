/**
 * In-process per-team mutation queue and optional cross-process file lock.
 *
 * Extracted from `state.ts` so locking primitives can evolve and be tested
 * independently. Both `DSH_TEAMSX_FILE_LOCK` and `DSH_TEAMSX_LOCK_DIR` are read
 * dynamically at call time so tests can isolate lock directories and toggle
 * cross-process locking without mutating shared host state.
 * @module dsh-teams-x/lock
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
/** Give up acquiring a file lock after this total wait. */
const FILE_LOCK_TIMEOUT_MS = 10_000;
/** Poll interval while waiting for a file lock to release. */
const FILE_LOCK_RETRY_MS = 50;
/** A lock older than this is assumed stale (holder crashed) and reclaimed. */
const FILE_LOCK_STALE_MS = 30_000;
/** In-process per-team mutation queues (promise chains). */
const locks = new Map();
/**
 * File locks currently held by this process. The in-process queue already
 * serializes same-key mutations, so one acquisition covers a whole queued
 * burst: the lock is handed to the next queued mutation instead of being
 * released and reacquired per call (a 500-mutation burst was paying one
 * full acquire/release round trip per call). Released as soon as no queued
 * successor remains.
 */
const heldFileLocks = new Map();
function keyDigest(name) {
    return createHash('sha256').update(name).digest('hex').slice(0, 8);
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Resolve the cross-process lock directory dynamically at call time.
 * Reads `DSH_TEAMSX_LOCK_DIR` when set and non-empty; otherwise falls back to
 * `<tmpdir>/dsh-teams-x-locks`.
 */
export function fileLockDir() {
    const override = process.env['DSH_TEAMSX_LOCK_DIR']?.trim();
    return override !== undefined && override !== '' ? override : join(tmpdir(), 'dsh-teams-x-locks');
}
/**
 * Whether cross-process file locking is enabled. On by default since v0.3:
 * concurrent dsh processes sharing one state root are a real scenario
 * (manual starts, multi-instance mishaps), and the lock's stale-reclaim
 * makes it safe. Opt out explicitly with DSH_TEAMSX_FILE_LOCK=0.
 */
export function crossProcessLockEnabled() {
    return process.env['DSH_TEAMSX_FILE_LOCK'] !== '0';
}
/**
 * Acquire a cross-process file lock via atomic `wx` creation. Stale locks
 * (holder crashed) are reclaimed after {@link FILE_LOCK_STALE_MS}. Returns
 * a release function that removes the lock file.
 */
async function acquireFileLock(key) {
    const lockDir = fileLockDir();
    await mkdir(lockDir, { recursive: true });
    const lockPath = join(lockDir, `${keyDigest(key)}.lock`);
    const deadline = Date.now() + FILE_LOCK_TIMEOUT_MS;
    for (;;) {
        try {
            const content = { pid: process.pid, createdAt: Date.now() };
            await writeFile(lockPath, JSON.stringify(content), { encoding: 'utf8', flag: 'wx' });
            return async () => { await rm(lockPath, { force: true }).catch(() => undefined); };
        }
        catch (error) {
            if (!(error instanceof Error && 'code' in error
                && error.code === 'EEXIST')) {
                throw error;
            }
            // Lock exists — check staleness and reclaim if the holder died.
            try {
                const raw = await readFile(lockPath, 'utf8');
                const parsed = JSON.parse(raw);
                if (Date.now() - parsed.createdAt > FILE_LOCK_STALE_MS) {
                    await rm(lockPath, { force: true }).catch(() => undefined);
                    continue;
                }
            }
            catch {
                await rm(lockPath, { force: true }).catch(() => undefined);
                continue;
            }
            if (Date.now() >= deadline) {
                throw new Error(`timed out acquiring file lock for key: ${key}`);
            }
            await sleep(FILE_LOCK_RETRY_MS);
        }
    }
}
/**
 * Serialize mutations of one scope across the whole process. When
 * cross-process locking is enabled (default; disable with
 * `DSH_TEAMSX_FILE_LOCK=0`), also holds a cross-process file lock so
 * concurrent processes sharing the same state root cannot corrupt each
 * other's read-modify-write cycles.
 * @param key - the mutation scope (team id, retired-members root, …).
 * @param fn - the mutation to run exclusively.
 * @returns the mutation's result.
 */
export async function withTeamLock(key, fn) {
    const previous = locks.get(key) ?? Promise.resolve();
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const tail = previous.then(() => gate);
    locks.set(key, tail);
    await previous;
    let held;
    // Read the env at call time (not frozen at module load) so tests can toggle
    // DSH_TEAMSX_FILE_LOCK per case. A failed acquisition must release the gate
    // and drop the tail, otherwise every later same-key caller waits forever on
    // a promise that never resolves.
    try {
        held = heldFileLocks.get(key);
        if (crossProcessLockEnabled() && held === undefined) {
            held = { release: await acquireFileLock(key), holders: 0 };
            heldFileLocks.set(key, held);
        }
    }
    catch (error) {
        release();
        if (locks.get(key) === tail)
            locks.delete(key);
        throw error;
    }
    if (held !== undefined)
        held.holders += 1;
    try {
        return await fn();
    }
    finally {
        if (held !== undefined) {
            held.holders -= 1;
            // Hand the lock to a queued successor instead of releasing it; release
            // only when this was the last holder and nobody chained after us.
            const successorChained = locks.get(key) !== tail;
            if (held.holders <= 0 && !successorChained) {
                heldFileLocks.delete(key);
                await held.release();
            }
        }
        release();
        // Delete the map entry when no later waiter chained onto this tail, so
        // finished teams do not accumulate stale promise references.
        if (locks.get(key) === tail)
            locks.delete(key);
    }
}
