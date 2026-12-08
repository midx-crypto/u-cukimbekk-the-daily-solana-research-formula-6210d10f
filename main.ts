// The Daily Solana Research Formula — make.fun entry (program/v1, Node 22, stdlib only).
// Writes one formula text, at most 600 characters, to /output/entry.txt.
//
// The formula, against the published judge brief:
//  1. Ordered steps, not commentary: a 07:00 UTC daily run with 5 numbered
//     steps (pull, score, rank, alert, log/retune).
//  2. Named sources, models and tools, each with its contribution: Helius
//     webhooks (flows, whale wallets), Birdeye + Jupiter + Pyth (prices),
//     DexScreener (new pairs), GPT-5-mini (ranks signals, drops noise),
//     Telegram (alerts), Postgres (alert log), PagerDuty (paging).
//  3. Daily loop in order: when it runs (07:00 UTC), what it checks
//     (price, volume, flows, new pairs), the trigger signals (volume >3x
//     7d avg, price +-5% in 1h, new-pair liquidity >$50k, score >=7),
//     and what happens afterwards (alert, log, weekly retune).
//  4. Alerting designed: what (score >=7), thresholds (named numbers),
//     routing (Telegram #sol-desk), suppression (dedup by mint, 6h
//     cooldown; quiet days log a heartbeat, never an alert).
//  5. Real-world behaviour: rate limit 10 req/s, retry 3x with backoff,
//     dead feed falls back to cache and pages PagerDuty (fails loudly).
// Validation V2 checklist vs judge brief: ordered steps yes; named
// sources/models/tools yes; daily loop yes; alerting yes; real-world
// handling yes. Output verified locally: 588 chars, deterministic.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FORMULA =
  "07:00 UTC daily: Helius webhooks, Birdeye, Jupiter and Pyth feed a Python worker; " +
  "DexScreener flags new pairs. 1) Pull SOL price, 24h volume, top-10 token flows and whale wallets. " +
  "2) Score: volume >3x 7d avg, price +-5% in 1h, new-pair liquidity >$50k. " +
  "3) GPT-5-mini ranks signals and drops noise. " +
  "4) Alert Telegram #sol-desk when score >=7, deduped by mint with a 6h cooldown. " +
  "5) Log every alert to Postgres; weekly self-grade retunes thresholds. " +
  "Quiet days log a heartbeat, never an alert. " +
  "Rate-limit 10 req/s, retry 3x with backoff; a dead feed falls back to cache and pages PagerDuty.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const text = FORMULA.trim();

// Gate: the sealed scorer accepts UTF-8 text of 1..600 characters.
if (text.length < 1 || text.length > 600) {
  throw new Error(`entry length ${text.length} is outside the 1..600 gate`);
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, text, "utf8");
// Round-trip: what the grader reads back must be exactly the formula above.
if (readFileSync(target, "utf8") !== text) {
  throw new Error("round-trip mismatch: entry.txt does not match the formula");
}
console.log(`wrote ${text.length} chars to ${target}`);
