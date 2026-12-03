// Brute-force guard for the admin login (added 2026-12-03).
//
// In-memory failure counter per client IP: after MAX_FAILURES failed
// attempts inside WINDOW_MS the login route answers 429 until the
// window slides past. The state lives in the server process, so on
// serverless hosting it is per-instance and best-effort; it still
// turns an unlimited online guessing loop into a slow, noisy one,
// which is the realistic threat for a single-password CMS login.

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

const failures = new Map<string, number[]>();

function recent(ip: string, now: number): number[] {
  const list = (failures.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length > 0) failures.set(ip, list);
  else failures.delete(ip);
  return list;
}

/** True when this IP has hit the failure limit and must wait. */
export function loginRateLimited(ip: string, now: number = Date.now()): boolean {
  return recent(ip, now).length >= MAX_FAILURES;
}

/** Record one failed attempt for this IP. */
export function recordLoginFailure(ip: string, now: number = Date.now()): void {
  const list = recent(ip, now);
  list.push(now);
  failures.set(ip, list);
}

/** A successful login clears the IP's failure history. */
export function clearLoginFailures(ip: string): void {
  failures.delete(ip);
}

/** Best-effort client IP: first hop of x-forwarded-for, else a bucket. */
export function clientIp(req: { headers: Headers }): string {
  const fwd = req.headers.get("x-forwarded-for");
  const first = fwd?.split(",")[0]?.trim();
  return first || "unknown";
}
