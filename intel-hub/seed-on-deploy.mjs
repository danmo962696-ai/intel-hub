// === Deploy Seed Script ===
// Runs once on first deploy. Skips if DB already has data.
import Database from 'better-sqlite3';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const DB_PATH = join(__dirname, '..', 'data.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Check if already seeded
const sourcesCount = db.prepare('SELECT COUNT(*) as c FROM sources').get().c;
if (sourcesCount > 10) {
  console.log(`Already seeded: ${sourcesCount} sources. Skipping.`);
  process.exit(0);
}

console.log('First deploy detected — seeding database...');

// Run all seed SQL files in order
const seedFiles = [
  'seed-feed.sql',
  'seed-section2-3.sql',
  'seed-feed-section2-3.sql',
  'seed-new-sources.sql',
  'seed-platforms-10.sql',
  'seed-massive-websites.sql',
  'seed-massive-people.sql',
];

for (const file of seedFiles) {
  const path = join(__dirname, file);
  if (existsSync(path)) {
    console.log(`  Running ${file}...`);
    db.exec(readFileSync(path, 'utf-8'));
  }
}

// Create performance indexes
db.exec(`CREATE INDEX IF NOT EXISTS idx_feed_collected ON feed_items(collected_at);
CREATE INDEX IF NOT EXISTS idx_feed_urgency ON feed_items(urgency);
CREATE INDEX IF NOT EXISTS idx_feed_signal ON feed_items(opportunity_signal);
CREATE INDEX IF NOT EXISTS idx_feed_source ON feed_items(source_id);
CREATE INDEX IF NOT EXISTS idx_sources_platform ON sources(platform_id);
CREATE INDEX IF NOT EXISTS idx_sources_section ON sources(section);`);

console.log(`Seeded: ${db.prepare('SELECT COUNT(*) as c FROM sources').get().c} sources, ${db.prepare('SELECT COUNT(*) as c FROM feed_items').get().c} feed items`);
db.close();
