import { redis } from "./redis";

const LOCK_TTL_MS = 5000; // lock expires after 5 seconds (prevents deadlocks)

export async function acquireLock(key: string): Promise<string | null> {
  const lockId = crypto.randomUUID(); // unique value so only WE can release this lock
  const lockKey = `lock:${key}`;

  // SET key value NX PX ttl
  // NX = only set if key does NOT exist (atomic check-and-set)
  // PX = expiry in milliseconds
  const result = await redis.set(lockKey, lockId, {
    nx: true,
    px: LOCK_TTL_MS,
  });

  // If result is "OK", we got the lock. If null, someone else holds it.
  return result === "OK" ? lockId : null;
}

export async function releaseLock(key: string, lockId: string): Promise<void> {
  const lockKey = `lock:${key}`;

  // Only release if WE are the lock holder (compare lockId)
  // This Lua script runs atomically — no race between GET and DEL
  const script = `
    if redis.call("GET", KEYS[1]) == ARGV[1] then
      return redis.call("DEL", KEYS[1])
    else
      return 0
    end
  `;

  await redis.eval(script, [lockKey], [lockId]);
}

export async function withLock<T>(
  key: string,
  fn: () => Promise<T>
): Promise<T> {
  const lockId = await acquireLock(key);
  
  if (!lockId) {
    throw new Error("Could not acquire lock — another request is in progress");
  }

  try {
    return await fn();
  } finally {
    await releaseLock(key, lockId);
  }
}