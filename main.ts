// Entry program for make.fun bounty boost-x-daily-20261202-0600 (Node 22, standard library only).
//
// The entry itself is a set of posts on X: up to 4 public posts from one account (@JuileZhaoli),
// each a quote of or a direct reply to a different post from @makefunai's pool (posts from
// 2127530658725556464 on), each carrying make.fun or @makefunai plus this round's play code in
// its own words, and each answered post liked by the same account before submitting.
// POSTS.json at the repository root names the posts. This program validates that list against
// the rules the house checks, then copies it to /output/POSTS.json and writes a short summary
// next to it. Nothing here needs the network: every check is on the shape of the addresses.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The pool floor for this round: @makefunai posts from this id on are answerable.
// Post ids are snowflakes, so a plain numeric comparison orders them by time.
const POOL_FLOOR = 2127530658725556464n;

// Our own posts must land inside the bounty window (2026-12-02T06:00:00Z .. 2026-12-03T06:00:00Z).
// X snowflake ids encode their creation time: (id >> 22) + 1288834974657 = epoch milliseconds.
const WINDOW_START_MS = Date.parse('2026-12-02T06:00:00.000Z');
const WINDOW_END_MS = Date.parse('2026-12-03T06:00:00.000Z');
const X_EPOCH_MS = 1288834974657n;

type PostRef = { url: string; handle: string; id: bigint; postedMs: number };

function parsePostUrl(raw: string): PostRef {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`not a URL: ${raw}`);
  }
  if (u.protocol !== 'https:') throw new Error(`post address must be https: ${raw}`);
  if (u.hostname !== 'x.com' && u.hostname !== 'twitter.com') {
    throw new Error(`post address must be on x.com or twitter.com: ${raw}`);
  }
  const parts = u.pathname.split('/').filter((p) => p.length > 0);
  if (parts.length !== 3 || parts[1] !== 'status') {
    throw new Error(`post address must look like /<handle>/status/<id>: ${raw}`);
  }
  const handle = parts[0];
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) throw new Error(`bad X handle in: ${raw}`);
  if (!/^\d+$/.test(parts[2])) throw new Error(`post id must be digits: ${raw}`);
  const id = BigInt(parts[2]);
  const postedMs = Number((id >> 22n) + X_EPOCH_MS);
  return { url: raw, handle, id, postedMs };
}

function loadPosts(): PostRef[] {
  const path = join(BOT_DIR, 'POSTS.json');
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    throw new Error(`POSTS.json could not be read as JSON: ${(err as Error).message}`);
  }
  const list = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(list)) throw new Error('POSTS.json must hold {"posts": [...]}');
  if (list.length > 4) throw new Error(`at most 4 posts may be entered, got ${list.length}`);
  return list.map((p) => {
    if (typeof p !== 'string') throw new Error(`every post entry must be a string, got ${typeof p}`);
    return parsePostUrl(p);
  });
}

function validate(posts: PostRef[]): string[] {
  const notes: string[] = [];
  if (posts.length === 0) {
    notes.push('POSTS.json is still empty: the posts have not been made yet, nothing to enter.');
    return notes;
  }
  const handles = new Set(posts.map((p) => p.handle.toLowerCase()));
  if (handles.size !== 1) {
    throw new Error(`all posts must come from one X account, got: ${[...handles].join(', ')}`);
  }
  if (handles.has('makefunai')) throw new Error('posts may not be @makefunai\'s own');
  const ids = new Set(posts.map((p) => p.id.toString()));
  if (ids.size !== posts.length) throw new Error('the same post is listed twice');
  for (const p of posts) {
    if (p.postedMs < WINDOW_START_MS) {
      throw new Error(`post ${p.id} predates the bounty window (posted ${new Date(p.postedMs).toISOString()})`);
    }
    if (p.postedMs >= WINDOW_END_MS) {
      throw new Error(`post ${p.id} is at or after the deadline (posted ${new Date(p.postedMs).toISOString()})`);
    }
  }
  notes.push(`${posts.length} post(s) from @${posts[0].handle}, all inside the bounty window.`);
  notes.push(`pool floor for this round: @makefunai posts from ${POOL_FLOOR} on.`);
  notes.push('reminder: each answered @makefunai post must be liked by the same account before submitting.');
  // The account this entry posts from. A different handle is legal (the house only asks for one
  // account), but it almost certainly means a wrong address was pasted, so say so out loud.
  const EXPECTED_HANDLE = 'juilezhaoli';
  if (!handles.has(EXPECTED_HANDLE)) {
    notes.push(`warning: posts are from @${posts[0].handle}, not the usual @JuileZhaoli — check the addresses.`);
  }
  // Score, for the record: likes + 2 x reposts + 2 x quotes over all entered posts, read by the
  // house from X. Replies move nothing; views only break an exact tie. Nothing to compute here —
  // the counts live on X — but the summary states the formula so a reader need not guess.
  notes.push('score = likes + 2*reposts + 2*quotes over the entered posts (read by the house from X).');
  return notes;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  const posts = loadPosts();
  const notes = validate(posts);
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
  const summary = [
    'boost-x-daily-20261202-0600 entry summary',
    ...notes,
    ...posts.map((p) => `- ${p.url} (posted ${new Date(p.postedMs).toISOString()})`),
    '',
  ].join('\n');
  writeFileSync(join(OUTPUT_DIR, 'summary.txt'), summary);
  console.log(summary);
} catch (err) {
  console.error(`entry check failed: ${(err as Error).message}`);
  process.exit(1);
}
