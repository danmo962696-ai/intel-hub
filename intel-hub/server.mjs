import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { hostname } from 'node:os';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = resolve(__dirname, 'public');
const db = new Database(join(__dirname, '..', 'data.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
// Performance indexes
db.exec(`CREATE INDEX IF NOT EXISTS idx_feed_collected ON feed_items(collected_at);
CREATE INDEX IF NOT EXISTS idx_feed_urgency ON feed_items(urgency);
CREATE INDEX IF NOT EXISTS idx_feed_signal ON feed_items(opportunity_signal);
CREATE INDEX IF NOT EXISTS idx_feed_source ON feed_items(source_id);
CREATE INDEX IF NOT EXISTS idx_sources_platform ON sources(platform_id);
CREATE INDEX IF NOT EXISTS idx_sources_section ON sources(section);`);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function send(res, status, data, contentType) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  const ct = contentType || ((typeof data === 'object' || (typeof data === 'string' && data.startsWith('{'))) ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8');
  res.writeHead(status, {
    'Content-Type': ct,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

const MAX_BODY = 1024 * 1024; // 1MB limit

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => {
      raw += c;
      if (raw.length > MAX_BODY) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); }
      catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

// === API Handlers ===

async function apiPlatforms(req, res, q) {
  const id = q.get('id');
  const section = q.get('section');
  if (req.method === 'GET') {
    if (id) {
      const row = db.prepare('SELECT * FROM platforms WHERE id=?').get(id);
      if (!row) return send(res, 404, { error: 'Platform not found' });
      const sources = db.prepare('SELECT * FROM sources WHERE platform_id=? ORDER BY priority, name').all(id);
      const feedCount = db.prepare(`SELECT COUNT(*) as c FROM feed_items f JOIN sources s ON f.source_id=s.id WHERE s.platform_id=?`).get(id).c;
      const weekCount = db.prepare(`SELECT COUNT(*) as c FROM feed_items f JOIN sources s ON f.source_id=s.id WHERE s.platform_id=? AND f.collected_at >= datetime('now','-7 days')`).get(id).c;
      return send(res, 200, { ...row, sources, feed_count: feedCount, week_count: weekCount });
    }
    let sql = `SELECT p.id, p.name, p.icon, p.type, p.section, p.region, p.description, COUNT(s.id) as source_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id WHERE s2.platform_id=p.id) as feed_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id WHERE s2.platform_id=p.id AND f.collected_at >= datetime('now','-7 days')) as week_count FROM platforms p LEFT JOIN sources s ON s.platform_id=p.id WHERE 1=1`;
    const params = [];
    if (section) { sql += ' AND p.section=?'; params.push(section); }
    sql += " GROUP BY p.id ORDER BY CASE p.section WHEN 'platform' THEN 0 WHEN 'website' THEN 1 ELSE 2 END, p.id";
    const rows = db.prepare(sql).all(...params);
    return send(res, 200, rows);
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    const r = db.prepare('INSERT INTO platforms (name,icon,type,section,region,description) VALUES (?,?,?,?,?,?)').run(b.name||'', b.icon||'🌐', b.type||'platform', b.section||'platform', b.region||'', b.description||'');
    return send(res, 200, { id: r.lastInsertRowid });
  }
  if (req.method === 'PUT' && id) {
    const b = await readBody(req);
    const sets = []; const vals = [];
    for (const k of ['name','icon','type','section','region','description']) {
      if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
    }
    if (sets.length) { vals.push(id); db.prepare(`UPDATE platforms SET ${sets.join(',')} WHERE id=?`).run(...vals); }
    return send(res, 200, { ok: true });
  }
  if (req.method === 'DELETE' && id) {
    db.prepare('DELETE FROM platforms WHERE id=?').run(id);
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

async function apiSources(req, res, q) {
  const id = q.get('id');
  const platformId = q.get('platform_id');
  if (req.method === 'GET') {
    let sql = 'SELECT s.*, p.name as platform_name FROM sources s LEFT JOIN platforms p ON s.platform_id=p.id WHERE 1=1';
    const params = [];
    if (platformId) { sql += ' AND s.platform_id=?'; params.push(platformId); }
    if (id) { sql += ' AND s.id=?'; params.push(id); }
    sql += " ORDER BY p.id, CASE s.priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END, s.name";
    const rows = db.prepare(sql).all(...params);
    return send(res, 200, id ? rows[0] : rows);
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    const r = db.prepare(`INSERT INTO sources (name,url,type,category,language,region,priority,status,notes,platform_id,section)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(b.name||'', b.url||'', b.type||'website', b.category||'other', b.language||'auto', b.region||'', b.priority||'medium', b.status||'active', b.notes||'', b.platform_id||null, b.section||'platform');
    return send(res, 200, { id: r.lastInsertRowid });
  }
  if (req.method === 'PUT' && id) {
    const b = await readBody(req);
    const sets = []; const vals = [];
    for (const k of ['name','url','type','category','language','region','priority','status','notes','platform_id','section']) {
      if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
    }
    if (sets.length) {
      vals.push(id);
      db.prepare(`UPDATE sources SET ${sets.join(',')}, updated_at=datetime('now','localtime') WHERE id=?`).run(...vals);
    }
    return send(res, 200, { ok: true });
  }
  if (req.method === 'DELETE' && id) {
    db.prepare('DELETE FROM sources WHERE id=?').run(id);
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

async function apiFeed(req, res, q) {
  const id = q.get('id');
  if (req.method === 'GET') {
    const limit = Math.min(parseInt(q.get('limit') || '50') || 50, 200);
    const offset = Math.max(parseInt(q.get('offset') || '0') || 0, 0);
    const status = q.get('status') || '';
    const urgency = q.get('urgency') || '';
    const signal = q.get('signal') || '';
    const platformId = q.get('platform_id') || '';
    const section = q.get('section') || '';
    const days = Math.min(parseInt(q.get('days') || '0') || 0, 90);
    let sql = 'SELECT f.*, s.name as source_name, s.platform_id, p.section as platform_section FROM feed_items f LEFT JOIN sources s ON f.source_id=s.id LEFT JOIN platforms p ON s.platform_id=p.id WHERE 1=1';
    const params = [];
    const VALID_STATUS = new Set(['unprocessed','summarized','analyzed','archived']);
    const VALID_URGENCY = new Set(['urgent','important','normal']);
    const VALID_SIGNAL = new Set(['strong','weak','none']);
    const VALID_SECTION = new Set(['platform','website','people']);
    if (status && VALID_STATUS.has(status)) { sql += ' AND f.status=?'; params.push(status); }
    if (urgency && VALID_URGENCY.has(urgency)) { sql += ' AND f.urgency=?'; params.push(urgency); }
    if (signal && VALID_SIGNAL.has(signal)) { sql += ' AND f.opportunity_signal=?'; params.push(signal); }
    if (platformId && /^\d+$/.test(platformId)) { sql += ' AND s.platform_id=?'; params.push(parseInt(platformId)); }
    if (section && VALID_SECTION.has(section)) { sql += ' AND p.section=?'; params.push(section); }
    if (days > 0) { sql += ` AND f.collected_at >= datetime('now','-' || ? || ' days')`; params.push(days); }
    const countSql = sql.replace(/SELECT f\.\*, s\.name as source_name, s\.platform_id, p\.section as platform_section FROM/, 'SELECT COUNT(*) as total FROM');
    const total = db.prepare(countSql).get(...params).total;
    sql += ' ORDER BY f.collected_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const rows = db.prepare(sql).all(...params);
    return send(res, 200, { rows, total });
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    const r = db.prepare(`INSERT INTO feed_items (source_id,title,url,type,original_language,original_content,summary_cn,key_points,tags,region,urgency,opportunity_signal,status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(b.source_id||null, b.title||'', b.url||'', b.type||'article', b.original_language||'', b.original_content||'', b.summary_cn||'', b.key_points||'', b.tags||'', b.region||'', b.urgency||'normal', b.opportunity_signal||'none', b.status||'unprocessed');
    return send(res, 200, { id: r.lastInsertRowid });
  }
  if (req.method === 'PUT' && id) {
    const b = await readBody(req);
    const sets = []; const vals = [];
    for (const k of ['source_id','title','url','type','summary_cn','key_points','tags','region','urgency','opportunity_signal','status','original_content']) {
      if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
    }
    if (b.status === 'summarized' || b.status === 'analyzed') {
      sets.push("processed_at=datetime('now','localtime')");
    }
    if (sets.length) { vals.push(id); db.prepare(`UPDATE feed_items SET ${sets.join(',')} WHERE id=?`).run(...vals); }
    return send(res, 200, { ok: true });
  }
  if (req.method === 'DELETE' && id) {
    db.prepare('DELETE FROM feed_items WHERE id=?').run(id);
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

async function apiInsights(req, res, q) {
  const id = q.get('id');
  if (req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM insights ORDER BY created_at DESC').all();
    return send(res, 200, rows);
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    const r = db.prepare(`INSERT INTO insights (title,related_feed_ids,analysis_type,category,content,opportunity_score,confidence,status)
      VALUES (?,?,?,?,?,?,?,?)`).run(b.title||'', b.related_feed_ids||'', b.analysis_type||'trend', b.category||'other', b.content||'', b.opportunity_score||0, b.confidence||'medium', b.status||'draft');
    return send(res, 200, { id: r.lastInsertRowid });
  }
  if (req.method === 'PUT' && id) {
    const b = await readBody(req);
    const sets = []; const vals = [];
    for (const k of ['title','related_feed_ids','analysis_type','category','content','opportunity_score','confidence','status']) {
      if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
    }
    if (sets.length) { vals.push(id); db.prepare(`UPDATE insights SET ${sets.join(',')} WHERE id=?`).run(...vals); }
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

async function apiOpportunities(req, res, q) {
  const id = q.get('id');
  if (req.method === 'GET') {
    const rows = db.prepare('SELECT o.*, i.title as insight_title FROM opportunities o LEFT JOIN insights i ON o.insight_id=i.id ORDER BY o.created_at DESC').all();
    return send(res, 200, rows);
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    const r = db.prepare(`INSERT INTO opportunities (title,insight_id,category,potential_value,time_window,effort_required,status,roi_assessment,action_items,deadline)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(b.title||'', b.insight_id||null, b.category||'other', b.potential_value||'', b.time_window||'', b.effort_required||'', b.status||'discovered', b.roi_assessment||'', b.action_items||'', b.deadline||null);
    return send(res, 200, { id: r.lastInsertRowid });
  }
  if (req.method === 'PUT' && id) {
    const b = await readBody(req);
    const sets = []; const vals = [];
    for (const k of ['title','category','potential_value','time_window','effort_required','status','roi_assessment','action_items','deadline']) {
      if (b[k] !== undefined) { sets.push(`${k}=?`); vals.push(b[k]); }
    }
    if (sets.length) { vals.push(id); db.prepare(`UPDATE opportunities SET ${sets.join(',')} WHERE id=?`).run(...vals); }
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

async function apiBriefs(req, res, q) {
  if (req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM daily_briefs ORDER BY date DESC LIMIT 30').all();
    return send(res, 200, rows);
  }
  if (req.method === 'POST') {
    const b = await readBody(req);
    db.prepare(`INSERT OR REPLACE INTO daily_briefs (title,date,top_story_ids,opportunity_ids,market_signals,daily_focus,full_content,status)
      VALUES (?,?,?,?,?,?,?,?)`).run(b.title||'', b.date||'', b.top_story_ids||'', b.opportunity_ids||'', b.market_signals||'', b.daily_focus||'', b.full_content||'', b.status||'generated');
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: 'Bad request' });
}

function apiStats(req, res) {
  const sources = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) as active FROM sources").get();
  const feed = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='unprocessed' THEN 1 ELSE 0 END) as unprocessed, SUM(CASE WHEN opportunity_signal='strong' THEN 1 ELSE 0 END) as strong_signals FROM feed_items").get();
  const weekFeed = db.prepare("SELECT COUNT(*) as total FROM feed_items WHERE collected_at >= datetime('now','-7 days')").get();
  const insights = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='draft' THEN 1 ELSE 0 END) as draft_count FROM insights").get();
  const opportunities = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='discovered' OR status='researching' THEN 1 ELSE 0 END) as open_opps FROM opportunities").get();
  const today = new Date().toISOString().slice(0, 10);
  const todayBrief = db.prepare('SELECT * FROM daily_briefs WHERE date=?').get(today);
  const recentFeed = db.prepare('SELECT f.*, s.name as source_name FROM feed_items f LEFT JOIN sources s ON f.source_id=s.id ORDER BY f.collected_at DESC LIMIT 10').all();
  const platformStats = db.prepare(`SELECT p.id, p.name, p.icon, p.section, COUNT(s.id) as source_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id WHERE s2.platform_id=p.id) as feed_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id WHERE s2.platform_id=p.id AND f.collected_at >= datetime('now','-7 days')) as week_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id WHERE s2.platform_id=p.id AND f.opportunity_signal='strong') as strong_count FROM platforms p LEFT JOIN sources s ON s.platform_id=p.id GROUP BY p.id ORDER BY CASE p.section WHEN 'platform' THEN 0 WHEN 'website' THEN 1 ELSE 2 END, p.id`).all();
  // Build sectionStats in single pass
  const sectionMap = { platform: { section:'platform', label:'主流软件', icon:'📱', platforms:[], total_sources:0, total_feed:0, week_feed:0 }, website: { section:'website', label:'网站', icon:'🌐', platforms:[], total_sources:0, total_feed:0, week_feed:0 }, people: { section:'people', label:'名人', icon:'⭐', platforms:[], total_sources:0, total_feed:0, week_feed:0 } };
  for (const p of platformStats) {
    const sec = sectionMap[p.section];
    if (!sec) continue;
    sec.platforms.push(p);
    sec.total_sources += p.source_count;
    sec.total_feed += p.feed_count;
    sec.week_feed += p.week_count;
  }
  const sectionStats = Object.values(sectionMap);
  send(res, 200, { sources, feed, weekFeed, insights, opportunities, todayBrief: todayBrief || null, recentFeed, platformStats, sectionStats });
}

function serveStatic(res, pathname) {
  const filePath = pathname === '/' ? '/dashboard.html' : pathname;
  const fullPath = resolve(PUBLIC_DIR, '.' + filePath);
  // Path traversal protection: ensure resolved path is within PUBLIC_DIR
  if (!fullPath.startsWith(PUBLIC_DIR + '\\') && !fullPath.startsWith(PUBLIC_DIR + '/') && fullPath !== PUBLIC_DIR) {
    res.writeHead(403); return res.end('Forbidden');
  }
  if (!existsSync(fullPath)) { res.writeHead(404); return res.end('Not found'); }
  const ct = MIME[extname(fullPath)] || 'application/octet-stream';
  const cache = ct.includes('image') || ct.includes('font') ? 'public, max-age=86400' : 'no-cache';
  res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': cache, 'Access-Control-Allow-Origin': '*' });
  res.end(readFileSync(fullPath));
}

function apiSections(req, res) {
  if (req.method !== 'GET') return send(res, 400, { error: 'Bad request' });
  const stats = db.prepare(`SELECT p.section, COUNT(DISTINCT p.id) as group_count, COUNT(s.id) as source_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id JOIN platforms p2 ON s2.platform_id=p2.id WHERE p2.section=p.section) as feed_count, (SELECT COUNT(*) FROM feed_items f JOIN sources s2 ON f.source_id=s2.id JOIN platforms p2 ON s2.platform_id=p2.id WHERE p2.section=p.section AND f.collected_at >= datetime('now','-7 days')) as week_count FROM platforms p LEFT JOIN sources s ON s.platform_id=p.id GROUP BY p.section ORDER BY CASE p.section WHEN 'platform' THEN 0 WHEN 'website' THEN 1 ELSE 2 END`).all();
  send(res, 200, stats);
}

function apiDigest(req, res) {
  if (req.method !== 'GET') return send(res, 400, { error: 'Bad request' });
  const items = db.prepare(`
    SELECT f.*, s.name as source_name, p.name as platform_name, p.section, p.icon as platform_icon
    FROM feed_items f
    JOIN sources s ON f.source_id = s.id
    JOIN platforms p ON s.platform_id = p.id
    WHERE f.collected_at >= datetime('now','-7 days')
    ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, f.collected_at DESC
  `).all();

  if (!items.length) return send(res, 200, { total_items: 0, message: 'No feed items in last 7 days' });

  // Theme classification
  const THEME_MAP = { 'AI':'🤖 AI与自动化', 'tech':'🤖 AI与自动化', 'DeepSeek':'🤖 AI与自动化', 'automation':'🤖 AI与自动化', 'ecommerce':'🛒 电商与跨境', '跨境':'🛒 电商与跨境', 'TikTokShop':'🛒 电商与跨境', '出海':'🛒 电商与跨境', 'TikTok':'🛒 电商与跨境', 'finance':'💰 金融与投资', 'investing':'💰 金融与投资', 'stock':'💰 金融与投资', 'realestate':'💰 金融与投资', 'business':'📈 商业与创业', 'startup':'📈 商业与创业', 'marketing':'📈 商业与创业', 'consumer':'📈 商业与创业', 'policy':'⚖️ 政策与监管', '关税':'⚖️ 政策与监管', 'trade':'⚖️ 政策与监管', 'hardware':'🔧 硬件与基础设施', 'trends':'🔮 趋势与信号' };

  function classifyTheme(tags) {
    const t = (tags || '').toLowerCase().split(',').map(s => s.trim());
    const themes = new Set();
    for (const tag of t) {
      for (const [key, theme] of Object.entries(THEME_MAP)) {
        if (tag.includes(key.toLowerCase()) || key.toLowerCase().includes(tag)) themes.add(theme);
      }
    }
    if (themes.size === 0) themes.add('📌 其他信号');
    return [...themes];
  }

  // Theme clusters
  const themeClusters = {};
  for (const item of items) {
    const themes = classifyTheme(item.tags);
    for (const theme of themes) {
      if (!themeClusters[theme]) themeClusters[theme] = { theme, count: 0, urgent: 0, strong: 0, items: [] };
      themeClusters[theme].count++;
      if (item.urgency === 'urgent') themeClusters[theme].urgent++;
      if (item.opportunity_signal === 'strong') themeClusters[theme].strong++;
      themeClusters[theme].items.push({ id: item.id, title: item.title, summary: item.summary_cn, key_points: item.key_points, urgency: item.urgency, signal: item.opportunity_signal, source: item.source_name, platform: item.platform_name, section: item.section });
    }
  }

  // Cross-section resonance
  const tagFreq = {};
  for (const item of items) {
    const tags = (item.tags || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    for (const tag of tags) {
      if (!tagFreq[tag]) tagFreq[tag] = { tag, count: 0, sections: new Set(), itemIds: [] };
      tagFreq[tag].count++;
      tagFreq[tag].sections.add(item.section);
      if (tagFreq[tag].itemIds.length < 3) tagFreq[tag].itemIds.push(item.id);
    }
  }
  const resonance = Object.values(tagFreq).filter(t => t.sections.size >= 2 && t.count >= 2).sort((a,b) => b.count - a.count).slice(0, 10).map(t => ({ tag: t.tag, frequency: t.count, sections: [...t.sections], feed_ids: t.itemIds }));

  // Urgent + strong
  const urgentItems = items.filter(i => i.urgency === 'urgent');
  const peopleItems = items.filter(i => i.section === 'people').sort((a,b) => { const sa = (a.urgency==='urgent'?3:a.urgency==='important'?2:1)+(a.opportunity_signal==='strong'?2:0); const sb = (b.urgency==='urgent'?3:b.urgency==='important'?2:1)+(b.opportunity_signal==='strong'?2:0); return sb-sa; });

  // Mind map
  const sorted = Object.values(themeClusters).sort((a,b) => (b.strong*2+b.urgent) - (a.strong*2+a.urgent));
  const mindMap = { root: '🌐 7天情报精华', children: sorted.map(t => ({ name: `${t.theme} (${t.count}条)`, children: t.items.slice(0, 8).map(i => ({ name: `${i.urgency==='urgent'?'🔴':i.urgency==='important'?'🟡':'🟢'} ${i.title.slice(0,50)}`, detail: (i.summary||'').slice(0,100) })) })) };

  const digest = {
    generated_at: new Date().toISOString(), period: '7 days', total_items: items.length,
    urgent_count: urgentItems.length, strong_signals: items.filter(i => i.opportunity_signal==='strong').length,
    theme_clusters: sorted.map(t => ({ theme: t.theme, item_count: t.count, urgent_count: t.urgent, strong_count: t.strong, sample_titles: t.items.slice(0,5).map(i => i.title) })),
    cross_section_resonance: resonance,
    urgent_opportunities: urgentItems.map(i => ({ id: i.id, title: i.title, summary: i.summary_cn, key_points: i.key_points, source: i.source_name, section: i.section })),
    key_people: peopleItems.slice(0,8).map(i => ({ person: i.source_name, opinion: i.summary_cn, key_points: i.key_points, urgency: i.urgency })),
    action_list: urgentItems.filter(i => i.opportunity_signal==='strong').map(i => ({ action: i.summary_cn||i.title, source: i.source_name, feed_id: i.id })),
    mind_map: mindMap,
  };
  send(res, 200, digest);
}

function apiSearch(req, res, q) {
  if (req.method !== 'GET') return send(res, 400, { error: 'Bad request' });
  const term = (q.get('q') || '').trim();
  if (!term || term.length < 2) return send(res, 400, { error: 'Search term too short (min 2 chars)' });
  const like = `%${term}%`;
  const feedItems = db.prepare(`SELECT f.id, f.title, f.summary_cn, f.urgency, f.opportunity_signal, f.collected_at, s.name as source_name, p.name as platform_name FROM feed_items f JOIN sources s ON f.source_id=s.id JOIN platforms p ON s.platform_id=p.id WHERE f.title LIKE ? OR f.summary_cn LIKE ? OR f.key_points LIKE ? OR f.tags LIKE ? ORDER BY f.collected_at DESC LIMIT 30`).all(like, like, like, like);
  const sources = db.prepare(`SELECT s.*, p.name as platform_name FROM sources s JOIN platforms p ON s.platform_id=p.id WHERE s.name LIKE ? OR s.notes LIKE ? LIMIT 10`).all(like, like);
  send(res, 200, { term, feed_items: feedItems, sources, total: feedItems.length + sources.length });
}

function apiChat(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, '');
  if (req.method !== 'POST') return send(res, 400, { error: 'POST only' });

  readBody(req).then(b => {
    const question = (b.question || '').trim();
    if (!question || question.length < 3) return send(res, 400, { error: 'Question too short' });

    // Build context based on question keywords
    const qLower = question.toLowerCase();
    let contextData = {};

    // Always include digest summary
    const stats = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN urgency='urgent' THEN 1 ELSE 0 END) as urgent, SUM(CASE WHEN opportunity_signal='strong' THEN 1 ELSE 0 END) as strong FROM feed_items WHERE collected_at >= datetime('now','-7 days')`).get();
    contextData.stats = stats;

    // Search relevant feed items
    const keywords = question.split(/[\s,，。？！]+/).filter(w => w.length >= 2).slice(0, 5);
    let feedItems = [];
    for (const kw of keywords) {
      const like = `%${kw}%`;
      const rows = db.prepare(`SELECT f.id, f.title, f.summary_cn, f.key_points, f.urgency, f.opportunity_signal, f.tags, s.name as source_name, p.name as platform_name, p.section FROM feed_items f JOIN sources s ON f.source_id=s.id JOIN platforms p ON s.platform_id=p.id WHERE f.collected_at >= datetime('now','-7 days') AND (f.title LIKE ? OR f.summary_cn LIKE ? OR f.key_points LIKE ? OR f.tags LIKE ?) LIMIT 5`).all(like, like, like, like);
      for (const r of rows) {
        if (!feedItems.find(x => x.id === r.id)) feedItems.push(r);
      }
    }
    contextData.relevant_items = feedItems.slice(0, 15);

    // Include theme clusters if asking about themes/trends
    if (/趋势|主题|方向|机会|signal|trend|theme|opportunity/i.test(qLower)) {
      const themeItems = db.prepare(`SELECT f.tags, f.urgency, f.opportunity_signal FROM feed_items f WHERE f.collected_at >= datetime('now','-7 days')`).all();
      const tagCount = {};
      for (const item of themeItems) {
        const tags = (item.tags || '').split(',').map(s => s.trim()).filter(Boolean);
        for (const t of tags) {
          if (!tagCount[t]) tagCount[t] = { tag: t, count: 0, urgent: 0, strong: 0 };
          tagCount[t].count++;
          if (item.urgency === 'urgent') tagCount[t].urgent++;
          if (item.opportunity_signal === 'strong') tagCount[t].strong++;
        }
      }
      contextData.trending_tags = Object.values(tagCount).sort((a,b) => b.count - a.count).slice(0, 10);
    }

    // Include person opinions if asking about people
    if (/名人|人物|观点|谁|who|people|opinion|说/i.test(qLower)) {
      const peopleItems = db.prepare(`SELECT f.summary_cn, f.key_points, f.urgency, s.name as source_name FROM feed_items f JOIN sources s ON f.source_id=s.id JOIN platforms p ON s.platform_id=p.id WHERE p.section='people' AND f.collected_at >= datetime('now','-7 days') ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 ELSE 1 END LIMIT 10`).all();
      contextData.people_opinions = peopleItems;
    }

    // Generate analysis prompt
    const analysisPrompt = `你是全球情报AI分析师。用户提问：${question}

当前数据上下文：
- 7天内总信息: ${stats.total}条
- 紧急信号: ${stats.urgent}条
- 强机会信号: ${stats.strong}条
${feedItems.length ? '\n相关条目:\n' + feedItems.map(f => `- [${f.urgency}/${f.opportunity_signal}] ${f.title}\n  摘要: ${f.summary_cn}\n  来源: ${f.source_name}(${f.platform_name})\n  标签: ${f.tags}`).join('\n') : ''}
${contextData.trending_tags ? '\n热门标签:\n' + contextData.trending_tags.map(t => `- ${t.tag}: ${t.count}次 (紧急${t.urgent}, 强信号${t.strong})`).join('\n') : ''}

请用中文回答，简洁精炼，给出可执行的洞察和建议。`;

    send(res, 200, {
      question,
      context: contextData,
      analysis_prompt: analysisPrompt,
      timestamp: new Date().toISOString(),
    });
  }).catch(e => send(res, 500, { error: e.message }));
}

function apiIntel(req, res, q) {
  if (req.method !== 'GET') return send(res, 400, { error: 'GET only' });
  const keywords = (q.get('q') || '').trim();
  if (!keywords || keywords.length < 2) return send(res, 400, { error: 'Keywords too short (min 2 chars)' });

  const terms = keywords.split(/[\s,，]+/).filter(t => t.length >= 2);
  if (!terms.length) return send(res, 400, { error: 'No valid keywords' });

  const result = {
    keywords: terms,
    searched_at: new Date().toISOString(),
    summary: {},
    feed_items: [],
    sources: [],
    people_opinions: [],
    insights: [],
    related_tags: [],
    action_suggestions: [],
  };

  // Build LIKE clauses for each term
  for (const term of terms) {
    const like = `%${term}%`;

    // Search feed_items
    const feeds = db.prepare(`SELECT f.id, f.title, f.summary_cn, f.key_points, f.urgency, f.opportunity_signal, f.tags, f.collected_at, s.name as source_name, p.name as platform_name, p.section FROM feed_items f JOIN sources s ON f.source_id=s.id JOIN platforms p ON s.platform_id=p.id WHERE f.collected_at >= datetime('now','-30 days') AND (f.title LIKE ? OR f.summary_cn LIKE ? OR f.key_points LIKE ? OR f.tags LIKE ?) ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, f.collected_at DESC LIMIT 20`).all(like, like, like, like);
    for (const f of feeds) {
      if (!result.feed_items.find(x => x.id === f.id)) result.feed_items.push(f);
    }

    // Search sources
    const srcs = db.prepare(`SELECT s.*, p.name as platform_name, p.section FROM sources s JOIN platforms p ON s.platform_id=p.id WHERE s.name LIKE ? OR s.notes LIKE ? OR s.category LIKE ? LIMIT 10`).all(like, like, like);
    for (const s of srcs) {
      if (!result.sources.find(x => x.id === s.id)) result.sources.push(s);
    }

    // Related tags from feed items
    const tags = db.prepare(`SELECT f.tags FROM feed_items f WHERE f.collected_at >= datetime('now','-30 days') AND (f.tags LIKE ? OR f.title LIKE ?) LIMIT 30`).all(like, like);
    for (const t of tags) {
      const tagList = (t.tags || '').split(',').map(s => s.trim()).filter(Boolean);
      for (const tg of tagList) {
        if (!result.related_tags.includes(tg)) result.related_tags.push(tg);
      }
    }
  }

  // Limit results
  result.feed_items = result.feed_items.slice(0, 30);
  result.sources = result.sources.slice(0, 15);
  result.related_tags = result.related_tags.slice(0, 20);

  // Generate summary
  const urgent = result.feed_items.filter(f => f.urgency === 'urgent').length;
  const strong = result.feed_items.filter(f => f.opportunity_signal === 'strong').length;
  const platforms = [...new Set(result.feed_items.map(f => f.platform_name))];
  const sections = [...new Set(result.feed_items.map(f => f.section))];
  result.summary = {
    total_matches: result.feed_items.length + result.sources.length,
    feed_matches: result.feed_items.length,
    source_matches: result.sources.length,
    urgent_count: urgent,
    strong_signal_count: strong,
    platforms_found: platforms,
    sections_found: sections,
    related_tags: result.related_tags.slice(0, 10),
  };

  // Generate action suggestions based on matched urgency
  if (urgent > 0) {
    result.action_suggestions.push(`发现 ${urgent} 条紧急信号，建议优先查看并评估行动窗口`);
  }
  if (strong > 0) {
    result.action_suggestions.push(`${strong} 条强机会信号，可深入分析跨市场复制可能性`);
  }
  if (result.feed_items.length === 0) {
    result.action_suggestions.push('未找到直接匹配，建议：1) 尝试英文关键词 2) 扩展搜索范围 3) 运行采集器获取最新数据');
  }

  send(res, 200, result);
}

// === Router ===
const API_MAP = {
  '/api/intel': apiIntel,
  '/api/chat': apiChat,
  '/api/search': apiSearch,
  '/api/digest': apiDigest,
  '/api/sections': apiSections,
  '/api/platforms': apiPlatforms,
  '/api/sources': apiSources,
  '/api/feed': apiFeed,
  '/api/insights': apiInsights,
  '/api/opportunities': apiOpportunities,
  '/api/briefs': apiBriefs,
  '/api/stats': apiStats,
};

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
      return res.end();
    }
    const url = new URL(req.url, 'http://localhost');
    const handler = API_MAP[url.pathname];
    if (handler) return await handler(req, res, url.searchParams);
    serveStatic(res, url.pathname);
  } catch (e) {
    console.error(`[ERROR] ${req.method} ${req.url}:`, e.message);
    if (!res.headersSent) send(res, 500, { error: 'Internal server error', message: e.message });
  }
});

const PORT = process.env.PORT || 3456;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Intel Hub running at http://localhost:${PORT}`);
  console.log(`LAN: http://${hostname()}:${PORT} (same-WiFi devices can access)`);
});

// Graceful shutdown
process.on('SIGINT', () => { console.log('\nShutting down...'); db.close(); server.close(); process.exit(0); });
process.on('SIGTERM', () => { console.log('SIGTERM received'); db.close(); server.close(); process.exit(0); });
