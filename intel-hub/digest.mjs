// === Essence Digest Engine ===
// Reads all feed items, clusters by theme, generates mind-map structured digest.
// Run: node intel-hub/digest.mjs
// Or: node intel-hub/digest.mjs --json  (output JSON to stdout)

import Database from 'better-sqlite3';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const db = new Database(join(__dirname, '..', 'data.db'));
const JSON_MODE = process.argv.includes('--json');

function log(...args) { if (!JSON_MODE) console.log(...args); }

// Tag → theme category mapping
const THEME_MAP = {
  'AI': '🤖 AI与自动化',
  'tech': '🤖 AI与自动化',
  'DeepSeek': '🤖 AI与自动化',
  'automation': '🤖 AI与自动化',
  'ecommerce': '🛒 电商与跨境',
  '跨境': '🛒 电商与跨境',
  'TikTokShop': '🛒 电商与跨境',
  '出海': '🛒 电商与跨境',
  'TikTok': '🛒 电商与跨境',
  'finance': '💰 金融与投资',
  'investing': '💰 金融与投资',
  'stock': '💰 金融与投资',
  'realestate': '💰 金融与投资',
  'business': '📈 商业与创业',
  'startup': '📈 商业与创业',
  'marketing': '📈 商业与创业',
  'consumer': '📈 商业与创业',
  'policy': '⚖️ 政策与监管',
  '关税': '⚖️ 政策与监管',
  'trade': '⚖️ 政策与监管',
  'hardware': '🔧 硬件与基础设施',
  'trends': '🔮 趋势与信号',
};

function classifyTheme(tags) {
  const t = (tags || '').toLowerCase().split(',').map(s => s.trim());
  const themes = new Set();
  for (const tag of t) {
    for (const [key, theme] of Object.entries(THEME_MAP)) {
      if (tag.includes(key.toLowerCase()) || key.toLowerCase().includes(tag)) {
        themes.add(theme);
      }
    }
  }
  if (themes.size === 0) themes.add('📌 其他信号');
  return [...themes];
}

function generateDigest() {
  const items = db.prepare(`
    SELECT f.*, s.name as source_name, p.name as platform_name, p.section, p.icon as platform_icon
    FROM feed_items f
    JOIN sources s ON f.source_id = s.id
    JOIN platforms p ON s.platform_id = p.id
    WHERE f.collected_at >= datetime('now','-7 days')
    ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, f.collected_at DESC
  `).all();

  if (!items.length) {
    const result = { error: 'No feed items in last 7 days', timestamp: new Date().toISOString() };
    if (JSON_MODE) console.log(JSON.stringify(result, null, 2));
    return result;
  }

  // === 1. Theme Clusters ===
  const themeClusters = {};
  for (const item of items) {
    const themes = classifyTheme(item.tags);
    for (const theme of themes) {
      if (!themeClusters[theme]) themeClusters[theme] = { theme, count: 0, urgent: 0, strong: 0, items: [] };
      themeClusters[theme].count++;
      if (item.urgency === 'urgent') themeClusters[theme].urgent++;
      if (item.opportunity_signal === 'strong') themeClusters[theme].strong++;
      themeClusters[theme].items.push({
        id: item.id,
        title: item.title,
        summary: item.summary_cn,
        key_points: item.key_points,
        urgency: item.urgency,
        signal: item.opportunity_signal,
        source: item.source_name,
        platform: item.platform_name,
        section: item.section,
      });
    }
  }

  // === 2. Urgent Opportunities ===
  const urgentItems = items.filter(i => i.urgency === 'urgent');
  const strongSignals = items.filter(i => i.opportunity_signal === 'strong');

  // === 3. Cross-Section Resonance ===
  const tagFrequency = {};
  for (const item of items) {
    const tags = (item.tags || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    for (const tag of tags) {
      if (!tagFrequency[tag]) tagFrequency[tag] = { tag, count: 0, sections: new Set(), items: [] };
      tagFrequency[tag].count++;
      tagFrequency[tag].sections.add(item.section);
      if (tagFrequency[tag].items.length < 3) tagFrequency[tag].items.push(item.id);
    }
  }
  // Tags appearing across 2+ sections = cross-section resonance
  const resonanceSignals = Object.values(tagFrequency)
    .filter(t => t.sections.size >= 2 && t.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map(t => ({
      tag: t.tag,
      frequency: t.count,
      sections: [...t.sections],
      feed_ids: t.items,
    }));

  // === 4. Key Person Opinions ===
  const peopleItems = items.filter(i => i.section === 'people')
    .sort((a, b) => {
      const scoreA = (a.urgency === 'urgent' ? 3 : a.urgency === 'important' ? 2 : 1) + (a.opportunity_signal === 'strong' ? 2 : 0);
      const scoreB = (b.urgency === 'urgent' ? 3 : b.urgency === 'important' ? 2 : 1) + (b.opportunity_signal === 'strong' ? 2 : 0);
      return scoreB - scoreA;
    });

  // === 5. Section Breakdown ===
  const sectionBreakdown = {};
  for (const item of items) {
    const sec = item.section || 'other';
    if (!sectionBreakdown[sec]) sectionBreakdown[sec] = { section: sec, total: 0, urgent: 0, strong: 0 };
    sectionBreakdown[sec].total++;
    if (item.urgency === 'urgent') sectionBreakdown[sec].urgent++;
    if (item.opportunity_signal === 'strong') sectionBreakdown[sec].strong++;
  }

  // === 6. 72-Hour Action List ===
  const actionList = urgentItems
    .filter(i => i.opportunity_signal === 'strong')
    .map(i => ({
      action: i.summary_cn || i.title,
      source: i.source_name,
      feed_id: i.id,
      key_points: i.key_points,
    }));

  // === 7. Mind Map Structure ===
  const sortedThemes = Object.values(themeClusters)
    .sort((a, b) => (b.strong * 2 + b.urgent) - (a.strong * 2 + a.urgent));

  const mindMap = {
    root: '🌐 7天全球情报精华',
    children: sortedThemes.map(theme => ({
      name: `${theme.theme} (${theme.count}条${theme.urgent > 0 ? ' · 🔴' + theme.urgent : ''})`,
      children: theme.items.slice(0, 8).map(item => ({
        name: `${item.urgency === 'urgent' ? '🔴' : item.urgency === 'important' ? '🟡' : '🟢'} ${item.title.slice(0, 40)}`,
        detail: item.summary?.slice(0, 80) || '',
      })),
    })),
  };

  const digest = {
    generated_at: new Date().toISOString(),
    period: '7 days',
    total_items: items.length,
    sections: sectionBreakdown,
    urgent_count: urgentItems.length,
    strong_signals: strongSignals.length,
    theme_clusters: sortedThemes.map(t => ({
      theme: t.theme,
      item_count: t.count,
      urgent_count: t.urgent,
      strong_count: t.strong,
      sample_titles: t.items.slice(0, 5).map(i => i.title),
    })),
    cross_section_resonance: resonanceSignals,
    urgent_opportunities: urgentItems.map(i => ({
      id: i.id,
      title: i.title,
      summary: i.summary_cn,
      key_points: i.key_points,
      source: i.source_name,
      section: i.section,
    })),
    key_people_opinions: peopleItems.slice(0, 8).map(i => ({
      person: i.source_name,
      opinion: i.summary_cn,
      key_points: i.key_points,
      urgency: i.urgency,
    })),
    action_list_72h: actionList,
    mind_map: mindMap,
    section_breakdown: Object.values(sectionBreakdown),
  };

  if (JSON_MODE) {
    console.log(JSON.stringify(digest, null, 2));
    return digest;
  }

  // Pretty print
  log('═══════════════════════════════════════');
  log('  🌐 7天全球情报精华');
  log('═══════════════════════════════════════');
  log(`  总信息: ${items.length} | 紧急: ${urgentItems.length} | 强信号: ${strongSignals.length}`);
  log('');

  for (const [sec, data] of Object.entries(sectionBreakdown)) {
    const labels = { platform: '📱 主流软件', website: '🌐 网站', people: '⭐ 名人' };
    log(`  ${labels[sec] || sec}: ${data.total}条 (紧急${data.urgent} · 强信号${data.strong})`);
  }

  log('\n── 主题聚类 ──');
  for (const t of sortedThemes.slice(0, 8)) {
    log(`  ${t.theme}: ${t.count}条 (🔴${t.urgent} · ⚡${t.strong})`);
  }

  if (resonanceSignals.length) {
    log('\n── 跨板块共振信号 ──');
    for (const r of resonanceSignals.slice(0, 5)) {
      log(`  🔗 "${r.tag}" 出现在 ${r.sections.join('+')} (${r.frequency}次)`);
    }
  }

  log('\n── 🔴 紧急机会 ──');
  for (const u of urgentItems) {
    log(`  [${u.section || '?'}] ${u.title}`);
    log(`     ${(u.summary_cn || '').slice(0, 100)}`);
  }

  if (actionList.length) {
    log('\n── ⚡ 72小时行动清单 ──');
    for (const a of actionList) {
      log(`  ▸ ${a.action.slice(0, 100)}`);
    }
  }

  log('\n── 🧠 关键人物观点 ──');
  for (const p of peopleItems.slice(0, 5)) {
    log(`  ${p.source_name}: ${(p.summary_cn || '').slice(0, 80)}`);
  }

  log('\n── 思维导图 ──');
  printMindMap(mindMap, '');

  log('\n═══════════════════════════════════════');
  return digest;
}

function printMindMap(node, indent) {
  log(`${indent}${node.root || node.name}`);
  if (node.children) {
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      const isLast = i === node.children.length - 1;
      const prefix = indent + (isLast ? '  └─ ' : '  ├─ ');
      const childIndent = indent + (isLast ? '     ' : '  │  ');
      if (child.children && child.children.length) {
        log(`${prefix}${child.name}`);
        for (let j = 0; j < child.children.length; j++) {
          const gc = child.children[j];
          const gcLast = j === child.children.length - 1;
          log(`${childIndent}${gcLast ? '└─ ' : '├─ '}${gc.name}`);
        }
      } else {
        log(`${prefix}${child.name}`);
      }
    }
  }
}

generateDigest();
