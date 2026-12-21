/**
 * In-process per-team mutation queue and optional cross-process file lock.
 *
 * Extracted from `state.ts` so locking primitives can evolve and be tested
 * independently. Both `DSH_TEAMSX_FILE_LOCK` and `DSH_TEAMSX_LOCK_DIR` are read
 * dynamically at call time so tests can isolate lock directories and toggle
 * cross-process locking without mutating shared host state.
 * @module dsh-teams-x/lock
 */
/**
 * Resolve the cross-process lock directory dynamically at call time.
 * Reads `DSH_TEAMSX_LOCK_DIR` when set and non-empty; otherwise falls back to
 * `<tmpdir>/dsh-teams-x-locks`.
 */
export declare function fileLockDir(): string;
/**
 * Whether cross-process file locking is enabled. On by default since v0.3:
 * concurrent dsh processes sharing one state root are a real scenario
 * (manual starts, multi-instance mishaps), and the lock's stale-reclaim
 * makes it safe. Opt out explicitly with DSH_TEAMSX_FILE_LOCK=0.
 */
export declare function crossProcessLockEnabled(): boolean;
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
export declare function withTeamLock<T>(key: string, fn: () => Promise<T>): Promise<T>;
