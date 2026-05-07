// === Auto Analysis Hook ===
// Run after collection to auto-process unprocessed items.
// Generates analysis prompt for Claude to process.
// Usage: node intel-hub/auto-analyze.mjs [--dry-run]

import Database from 'better-sqlite3';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const db = new Database(join(__dirname, '..', 'data.db'));

const MODE = process.argv.includes('--save') ? 'save' :
             process.argv.includes('--check') ? 'check' : 'export';

if (MODE === 'check') {
  const count = db.prepare("SELECT COUNT(*) as c FROM feed_items WHERE status='unprocessed' OR summary_cn IS NULL OR summary_cn=''").get().c;
  console.log(count > 0 ? `${count} items need analysis` : 'All caught up');
  process.exit(count > 0 ? 1 : 0);
}

if (MODE === 'export') {
  const items = db.prepare(`
    SELECT f.id, f.title, f.original_content, s.name as source, p.name as platform, p.section
    FROM feed_items f
    JOIN sources s ON f.source_id = s.id
    JOIN platforms p ON s.platform_id = p.id
    WHERE f.status='unprocessed' OR f.summary_cn IS NULL OR f.summary_cn=''
    ORDER BY f.collected_at DESC LIMIT 50
  `).all();

  if (!items.length) {
    console.log('No items need analysis.');
    process.exit(0);
  }

  const out = items.map(i => ({
    id: i.id,
    title: i.title,
    content: (i.original_content || '').slice(0, 500),
    source: i.source,
    platform: i.platform,
    section: i.section,
  }));

  writeFileSync(join(__dirname, 'pending-analysis.json'), JSON.stringify(out, null, 2), 'utf-8');
  console.log(`Exported ${items.length} items to pending-analysis.json`);
  console.log('Feed this to Claude for analysis, then run:');
  console.log('  node intel-hub/auto-analyze.mjs --save <results.json>');
}

if (MODE === 'save') {
  const fileArg = process.argv.find((_, i) => process.argv[i - 1] === '--save');
  const file = fileArg || join(__dirname, 'analysis-results.json');
  if (!existsSync(file)) { console.error(`File not found: ${file}`); process.exit(1); }

  const results = JSON.parse(readFileSync(file, 'utf-8'));
  if (!Array.isArray(results)) { console.error('Expected JSON array'); process.exit(1); }

  const tx = db.transaction(() => {
    for (const r of results) {
      db.prepare(`UPDATE feed_items SET title=?, summary_cn=?, key_points=?, tags=?, urgency=?, opportunity_signal=?, status='summarized', processed_at=datetime('now','localtime') WHERE id=?`)
        .run(r.cn_title || r.title || '', r.summary_cn || '', r.key_points || '', r.tags || '', r.urgency || 'normal', r.opportunity_signal || 'none', r.id);
    }
  });
  tx();
  console.log(`Saved ${results.length} items.`);
}
