const MINUTE = 60_000;

/** Counts each visitor's requests, in memory only, and starts again every minute. */
export function requestLimit(most, refuse) {
  let counts = new Map();
  let endsAt = 0;
  return (request, response, next) => {
    const now = Date.now();
    if (now >= endsAt) {
      counts = new Map();
      endsAt = now + MINUTE;
    }
    const count = (counts.get(request.ip) ?? 0) + 1;
    counts.set(request.ip, count);
    if (count <= most) return next();
    response.status(429).set({
      'Cache-Control': 'no-store',
      'Retry-After': String(Math.ceil((endsAt - now) / 1000)),
    });
    refuse(request, response);
  };
}
