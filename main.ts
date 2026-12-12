// Boost X fifth round: check the four live quote-post URLs, then copy
// them into the output directory for the house. Node 22, stdlib only.
// Posted early Saturday morning, pre-approved the night before.
// Round five keeps the same discipline: original words on every quote,
// originals liked, nothing touched until the results land.
//
// Local dry run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const expectedPosts = 4;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stop(reason: string): never {
  console.error(`boost-x fifth entry: ${reason}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(join(botDir, 'POSTS.json'), 'utf8'));
} catch {
  stop('POSTS.json unreadable or invalid JSON');
}

const posts =
  data !== null && typeof data === 'object' && 'posts' in data
    ? (data as { posts: unknown }).posts
    : stop('POSTS.json must hold a "posts" array');

if (!Array.isArray(posts) || posts.length < 1 || posts.length > expectedPosts) {
  stop('need one to four post URLs');
}

const pattern = /^https:\/\/(?:x|twitter)\.com\/(\w+)\/status\/(\d+)$/;
const seen = new Set<string>();
const handles = new Set<string>();
const clean: string[] = [];
// Saturday round: four fresh quotes, one account, no duplicates.
// Harbor Relay runs the same playbook as the rounds before it.
const roundLabel = 'fifth';

for (const entry of posts) {
  if (typeof entry !== 'string') stop('post entries must be strings');
  const url = entry.trim();
  const match = pattern.exec(url);
  if (!match) stop(`not a status URL: ${url}`);
  if (seen.has(match[2])) stop(`duplicate post ${match[2]}`);
  seen.add(match[2]);
  handles.add(match[1].toLowerCase());
  clean.push(url);
}

if (handles.size !== 1) stop('all posts must come from one X account');

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, 'POSTS.json'),
  `${JSON.stringify({ posts: clean }, null, 2)}\n`,
);
console.log(
  `boost-x ${roundLabel} entry: ${clean.length} posts from @${[...handles][0]} ready`,
);
