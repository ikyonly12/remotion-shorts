// Time-zone aware slot scheduling without dependencies (Intl only).

/** Offset (ms) of `tz` from UTC at the instant `utcMs`. */
export function tzOffsetMs(tz, utcMs) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const g = (t) => Number(parts.find((p) => p.type === t).value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** Wall-clock "YYYY-MM-DD" + "HH:MM" in `tz` -> UTC epoch ms. */
export function zonedToUtcMs(dateStr, hhmm, tz) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [H, M] = hhmm.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, H, M);
  let utc = guess - tzOffsetMs(tz, guess);
  utc = guess - tzOffsetMs(tz, utc); // second pass handles DST edges
  return utc;
}

export function localDateStr(utcMs, tz) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(utcMs));
  return p; // en-CA => YYYY-MM-DD
}

/**
 * Next free posting slot for a channel: the earliest `slots` time >= now + leadMs that is at least `gapMs` away from
 * every already-scheduled job of the same channel. Looks up to 30 days ahead.
 */
export function nextSlot({ slots, timezone }, takenIsoTimes, nowMs = Date.now(), { leadMs = 10 * 60e3, gapMs = 90 * 60e3 } = {}) {
  const taken = takenIsoTimes.map((t) => Date.parse(t)).filter(Number.isFinite);
  for (let day = 0; day < 30; day++) {
    const dateStr = localDateStr(nowMs + day * 86400e3, timezone);
    for (const hhmm of [...slots].sort()) {
      const t = zonedToUtcMs(dateStr, hhmm, timezone);
      if (t < nowMs + leadMs) continue;
      if (taken.some((x) => Math.abs(x - t) < gapMs)) continue;
      return new Date(t).toISOString();
    }
  }
  throw new Error("no free slot in the next 30 days");
}
