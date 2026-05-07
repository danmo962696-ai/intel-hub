// === Follow-Builders Collector ===
// Reads follow-builders feed JSON files and imports into Intel Hub.
// Run: node intel-hub/collect-follow-builders.mjs [--dry-run]

import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const db = new Database(join(__dirname, '..', 'data.db'));
db.pragma('journal_mode = WAL');

const FB_DIR = join(process.env.HOME || process.env.USERPROFILE, '.claude', 'skills', 'follow-builders');
const DRY_RUN = process.argv.includes('--dry-run');

function log(...args) { console.log(`[${new Date().toISOString().slice(11,19)}]`, ...args); }

function insertFeed(item) {
  if (DRY_RUN) { log('DRY RUN:', item.title?.slice(0,60)); return null; }
  const existing = db.prepare('SELECT id FROM feed_items WHERE url=? AND title=?').get(item.url, item.title);
  if (existing) { return null; }
  const r = db.prepare(`INSERT INTO feed_items (source_id,title,url,type,original_language,original_content,summary_cn,key_points,tags,region,urgency,opportunity_signal,status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    item.source_id, item.title, item.url, item.type||'article', item.original_language||'English',
    item.original_content||'', item.summary_cn||'', item.key_points||'', item.tags||'', item.region||'全球',
    item.urgency||'normal', item.opportunity_signal||'none', item.status||'unprocessed'
  );
  log('INSERTED:', item.title?.slice(0,60));
  return r.lastInsertRowid;
}

function main() {
  log('=== Follow-Builders Collector Started ===');
  if (DRY_RUN) log('DRY RUN MODE');

  // Map source names to source IDs in our DB
  const sourceMap = {};
  const sources = db.prepare("SELECT id, name FROM sources WHERE platform_id=(SELECT id FROM platforms WHERE name='AI Builders')").all();
  for (const s of sources) sourceMap[s.name] = s.id;

  // Helper: find source_id by matching name
  function findSourceId(name, handle) {
    if (sourceMap[name]) return sourceMap[name];
    // Try fuzzy match
    for (const [sname, sid] of Object.entries(sourceMap)) {
      if (sname.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(sname.toLowerCase())) {
        return sid;
      }
    }
    return null;
  }

  let totalImported = 0;

  // === 1. Import X/Twitter feed ===
  try {
    const xFeed = JSON.parse(readFileSync(join(FB_DIR, 'feed-x.json'), 'utf-8'));
    const builders = xFeed.x || [];
    log(`X feed: ${builders.length} builders, ${builders.reduce((a,b) => a + (b.tweets?.length||0), 0)} tweets`);

    for (const builder of builders) {
      const sourceId = findSourceId(builder.name, builder.handle);
      if (!sourceId) { log(`  SKIP: no source match for ${builder.name} (@${builder.handle})`); continue; }

      for (const tweet of (builder.tweets || [])) {
        // Score tweet importance
        const score = (tweet.likes || 0) + (tweet.retweets || 0) * 2 + (tweet.replies || 0);
        const urgency = score > 500 ? 'important' : score > 100 ? 'normal' : 'normal';
        const signal = score > 1000 ? 'strong' : score > 300 ? 'weak' : 'none';

        // Auto-generate Chinese title from bio context
        const cnPrefix = builder.bio?.includes('CEO') ? 'CEO' : builder.bio?.includes('Anthropic') ? 'Anthropic' : '';
        const cnTitle = cnPrefix ? `${cnPrefix} ${builder.name}: ${tweet.text.slice(0, 50)}${tweet.text.length > 50 ? '...' : ''}` : `${builder.name}: ${tweet.text.slice(0, 50)}${tweet.text.length > 50 ? '...' : ''}`;
        insertFeed({
          source_id: sourceId,
          title: cnTitle,
          url: tweet.url,
          type: 'post',
          original_language: 'English',
          original_content: `${builder.name} (@${builder.handle})\nBio: ${builder.bio}\n\n${tweet.text}`,
          summary_cn: '', // Will be filled by AI analysis pipeline
          tags: `AI,builder,X,${builder.handle}`,
          region: '全球',
          urgency,
          opportunity_signal: signal,
          status: 'unprocessed', // Mark for AI translation
        });
        totalImported++;
      }
    }
  } catch (e) { log(`X feed: error - ${e.message}`); }

  // === 2. Import Podcast feed ===
  try {
    const podcastFeed = JSON.parse(readFileSync(join(FB_DIR, 'feed-podcasts.json'), 'utf-8'));
    const episodes = podcastFeed.episodes || [];
    log(`Podcast feed: ${episodes.length} episodes`);

    for (const ep of episodes.slice(0, 10)) {
      const sourceId = findSourceId(ep.podcast || ep.show || '');
      if (!sourceId) { log(`  SKIP: no source match for podcast "${ep.podcast || ep.show}"`); continue; }

      const desc = (ep.description || ep.summary || '').slice(0, 2000);
      const transcript = (ep.transcript || '').slice(0, 3000);
      insertFeed({
        source_id: sourceId,
        title: ep.title || `${ep.podcast}: ${ep.guests || 'New Episode'}`,
        url: ep.url || ep.link || '',
        type: 'podcast',
        original_language: 'English',
        original_content: `Description: ${desc}\n\nTranscript excerpt: ${transcript}`,
        tags: `AI,podcast,builder,${ep.podcast || ''}`,
        region: '全球',
        urgency: 'important',
        opportunity_signal: 'strong',
      });
      totalImported++;
    }
  } catch (e) { log(`Podcast feed: error - ${e.message}`); }

  // === 3. Import Blog feed ===
  try {
    const blogFeed = JSON.parse(readFileSync(join(FB_DIR, 'feed-blogs.json'), 'utf-8'));
    const posts = blogFeed.posts || [];
    log(`Blog feed: ${posts.length} posts`);

    for (const post of posts.slice(0, 10)) {
      const sourceId = findSourceId(post.blog || post.source || '');
      if (!sourceId) { log(`  SKIP: no source match for blog "${post.blog || post.source}"`); continue; }

      insertFeed({
        source_id: sourceId,
        title: post.title || 'New Blog Post',
        url: post.url || post.link || '',
        type: 'article',
        original_language: 'English',
        original_content: (post.content || post.summary || post.description || '').slice(0, 3000),
        tags: `AI,blog,engineering,${post.blog || ''}`,
        region: '全球',
        urgency: 'important',
        opportunity_signal: 'strong',
      });
      totalImported++;
    }
  } catch (e) { log(`Blog feed: error - ${e.message}`); }

  // Update last_checked
  if (!DRY_RUN) {
    const aiPlatformId = db.prepare("SELECT id FROM platforms WHERE name='AI Builders'").get()?.id;
    if (aiPlatformId) {
      db.prepare("UPDATE sources SET last_checked=datetime('now','localtime') WHERE platform_id=?").run(aiPlatformId);
    }
  }

  const total = db.prepare('SELECT COUNT(*) as c FROM feed_items').get().c;
  log(`=== Done. Imported ${totalImported} items. Total feed items: ${total} ===`);
}

try { main(); } catch(e) { console.error(e); process.exit(1); }
