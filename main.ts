// makefun-x-reposts-02 entry (Node 22, standard library only): copies POSTS.json
// from the repository root to /output/POSTS.json, where the gate reads it.
// That is all the program has to do. The entry is the posts themselves:
// posts of our own on X, all from one public account (@dina_dintul), each
// quoting or replying directly to a different one of make.fun's newest posts
// on x.com/makefunai, with make.fun or @makefunai and our play code in each
// one's own words. POSTS.json names them; the house reads their reposts,
// quotes and likes from X and scores 2 points per repost and per quote and
// 1 point per like. Nothing this program writes about the posts is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const src = join(BOT_DIR, 'POSTS.json');
const dst = join(OUTPUT_DIR, 'POSTS.json');

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(src, dst);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Confirm the copy is byte-identical, and that the list is well formed.
const a = readFileSync(src);
const b = readFileSync(dst);
if (!a.equals(b)) {
  console.error('POSTS.json copy differs from the source; refusing to continue.');
  process.exit(1);
}
const parsed = JSON.parse(a.toString('utf8')) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 15) {
  console.error('POSTS.json must name between 1 and 15 posts.');
  process.exit(1);
}
// Each entry must be an X status URL, so a typo or a wrong paste fails here
// instead of reaching the gate.
const statusUrl = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const url of parsed.posts) {
  if (typeof url !== 'string' || !statusUrl.test(url)) {
    console.error(`Not an X status URL: ${String(url)}`);
    process.exit(1);
  }
}
console.log(`Copied POSTS.json (${parsed.posts.length} post${parsed.posts.length === 1 ? '' : 's'}) to ${dst}.`);
