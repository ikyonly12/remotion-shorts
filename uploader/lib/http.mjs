// Chunked uploads with an injectable fetch (tests mock it). Reads the file in ranges; never loads it whole.
import fs from "node:fs";
import { call } from "./util.mjs";

export async function readRange(file, start, endExclusive) {
  const fh = await fs.promises.open(file, "r");
  try {
    const len = endExclusive - start;
    const buf = Buffer.alloc(len);
    await fh.read(buf, 0, len, start);
    return buf;
  } finally { await fh.close(); }
}

/** Split `size` into [start,end) ranges of `chunk` bytes; the remainder merges into the final range when `mergeTail`. */
export function planChunks(size, chunk, { mergeTail = false } = {}) {
  if (size <= chunk) return [[0, size]];
  const n = mergeTail ? Math.floor(size / chunk) : Math.ceil(size / chunk);
  const out = [];
  for (let i = 0; i < n; i++) out.push([i * chunk, i === n - 1 && mergeTail ? size : Math.min(size, (i + 1) * chunk)]);
  return out;
}

/**
 * PUT/POST each range to `url`. `headersFor(start,end,size,idx)` supplies Content-Range etc.
 * Returns the last Response (the final chunk carries the API's completion payload).
 */
export async function uploadRanges({ fetch, url, file, size, ranges, method = "PUT", headersFor, label }) {
  let last;
  for (let i = 0; i < ranges.length; i++) {
    const [s, e] = ranges[i];
    const body = await readRange(file, s, e);
    last = await call(fetch, url, { method, headers: { "Content-Length": String(e - s), ...headersFor(s, e, size, i) }, body }, `${label} chunk ${i + 1}/${ranges.length}`);
  }
  return last;
}
