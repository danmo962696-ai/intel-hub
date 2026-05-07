// === AI Analysis Bridge ===
// Mode 1: --export       → exports unprocessed feed items as structured prompt
// Mode 2: --save FILE    → reads AI analysis from JSON file, updates DB
// Mode 3: --brief        → generates daily brief prompt from today's data
// Mode 4: --deep         → cross-section deep analysis prompt

import Database from 'better-sqlite3';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const db = new Database(join(__dirname, '..', 'data.db'));

const MODE = process.argv.includes('--save') ? 'save' :
             process.argv.includes('--brief') ? 'brief' :
             process.argv.includes('--deep') ? 'deep' : 'export';
const FILE = process.argv.find((_,i) => process.argv[i-1] === '--save') || process.argv.find((_,i) => process.argv[i-1] === '--file');
const SECTION = process.argv.find(a => a.startsWith('--section='))?.split('=')[1];

// ============== Strong AI Analysis Prompt Template ==============

const SYSTEM_ROLE = `你是一位世界级信息分析师和投资策略师。你的任务是从全球信息流中识别**信息差套利机会**——那些尚未被大众发现、但具有明确商业价值的信号。

核心分析框架：
1. **信息差识别**：这条信息揭示的认知差距是什么？谁先知道谁会受益？
2. **市场映射**：能否从一个市场复制模式到另一个市场？（如：美国已验证的SaaS模式 → 中国本地化）
3. **时间窗口**：这个机会的有效期多长？（72小时/7天/1个月/半年）
4. **可执行性**：单人/小团队能否执行？需要什么资源？
5. **风险回报比**：潜在收益 vs 执行成本的比值

每次分析必须输出：
- 中文摘要（精炼1-2句）
- 关键要点（3-5个，逗号分隔）
- 紧急度（urgent=72小时内必须行动 / important=本周关注 / normal=趋势性信息）
- 机会信号（strong=明确可执行机会 / weak=潜在方向 / none=纯信息）
- 标签（逗号分隔，中英文混合，至少包含：领域/市场/机会类型）
- 机会洞察（1句话：如果这是真的，最聪明的行动是什么？）`;

// ============== Export Mode ==============

function exportPrompt() {
  let query = `
    SELECT f.*, s.name as source_name, p.name as platform_name, p.section
    FROM feed_items f
    LEFT JOIN sources s ON f.source_id=s.id
    LEFT JOIN platforms p ON s.platform_id=p.id
    WHERE f.status='unprocessed' AND (f.summary_cn IS NULL OR f.summary_cn='')
  `;
  const params = [];
  if (SECTION) { query += ' AND p.section=?'; params.push(SECTION); }
  query += ' ORDER BY f.collected_at DESC LIMIT 30';
  const items = db.prepare(query).all(...params);

  if (!items.length) {
    console.log('No unprocessed items. All caught up.');
    return;
  }

  // Group by section for context
  const sections = {};
  for (const item of items) {
    const sec = item.section || 'other';
    if (!sections[sec]) sections[sec] = [];
    sections[sec].push(item);
  }

  let prompt = `${SYSTEM_ROLE}

---
**分析任务**：分析以下 ${items.length} 条信息，按板块分组展示上下文。

输出格式（严格JSON数组）：
[
  {
    "id": <feed_id>,
    "summary_cn": "1-2句中文精炼摘要",
    "key_points": "要点1,要点2,要点3,要点4,要点5",
    "urgency": "urgent|important|normal",
    "opportunity_signal": "strong|weak|none",
    "tags": "领域,市场,机会类型",
    "opportunity_insight": "如果这是真的，最聪明的行动是什么？（一句话）",
    "cross_market_potential": "能否跨市场复制？如何复制？（一句话，无可复制填无）"
  },
  ...
]

--- 待分析信息（按板块分组） ---

`;

  for (const [section, secItems] of Object.entries(sections)) {
    const secLabel = {platform:'📱 主流软件板块', website:'🌐 网站板块', people:'⭐ 名人板块'}[section] || `📦 ${section}`;
    prompt += `\n## ${secLabel} (${secItems.length}条)\n\n`;
    for (const item of secItems) {
      prompt += `### [ID:${item.id}] ${item.title}\n`;
      prompt += `来源: ${item.source_name || '未知'} | 组: ${item.platform_name || '未知'}\n`;
      prompt += `URL: ${item.url || '无'}\n`;
      prompt += `原始内容: ${(item.original_content || '无内容').slice(0, 2000)}\n\n`;
    }
  }

  prompt += `\n---\n分析要求：
1. 重点关注平台板块（名人访谈/博主内容）和网站板块（独立信息源）之间的**交叉验证信号**
2. 多个来源同时提及的主题 = 高价值信号
3. 名人板块中投资/科技领袖的观点优先加权
4. 输出纯JSON数组，不要markdown代码块包裹\n`;

  const outFile = join(__dirname, 'analysis-prompt.txt');
  writeFileSync(outFile, prompt, 'utf-8');
  console.log(`Exported ${items.length} items to: ${outFile}`);
  console.log(`  Sections: ${Object.entries(sections).map(([k,v]) => k+':'+v.length).join(', ')}`);
  console.log('Send this prompt to Claude for analysis, then run:');
  console.log('  node intel-hub/analyze.mjs --save analysis-result.json');
}

// ============== Save Mode ==============

function saveAnalysis(file) {
  if (!file) file = join(__dirname, 'analysis-result.json');
  if (!existsSync(file)) { console.error('File not found:', file); process.exit(1); }

  const results = JSON.parse(readFileSync(file, 'utf-8'));
  if (!Array.isArray(results)) { console.error('Expected JSON array'); process.exit(1); }

  const stmt = db.prepare(`UPDATE feed_items SET summary_cn=?, key_points=?, urgency=?, opportunity_signal=?, tags=?, status='summarized', processed_at=datetime('now','localtime') WHERE id=?`);

  const tx = db.transaction(() => {
    for (const r of results) {
      if (!r.id) continue;
      stmt.run(r.summary_cn || '', r.key_points || '', r.urgency || 'normal', r.opportunity_signal || 'none', r.tags || '', r.id);
    }
  });
  tx();
  console.log(`Saved analysis for ${results.length} items.`);

  // Generate insights from strong signals
  const strong = results.filter(r => r.opportunity_signal === 'strong');
  if (strong.length) {
    const insightStmt = db.prepare(`INSERT INTO insights (title, related_feed_ids, analysis_type, category, content, opportunity_score, confidence, status) VALUES (?,?,?,?,?,?,?,?)`);
    for (const r of strong) {
      const feed = db.prepare('SELECT f.*, s.name as source_name FROM feed_items f LEFT JOIN sources s ON f.source_id=s.id WHERE f.id=?').get(r.id);
      if (!feed) continue;
      const content = [
        `来源: ${feed.source_name || '未知'}`,
        `摘要: ${r.summary_cn}`,
        `要点: ${r.key_points}`,
        r.opportunity_insight ? `机会洞察: ${r.opportunity_insight}` : '',
        r.cross_market_potential ? `跨市场潜力: ${r.cross_market_potential}` : '',
      ].filter(Boolean).join('\n');
      insightStmt.run(
        `信号: ${feed.title}`,
        String(r.id),
        'opportunity',
        (r.tags || 'other').split(',')[0]?.trim() || 'other',
        content,
        r.opportunity_insight ? 8 : 6,
        r.opportunity_insight ? 'high' : 'medium',
        'draft'
      );
    }
    console.log(`Generated ${strong.length} insights from strong signals.`);
  }
}

// ============== Brief Mode (Enhanced) ==============

function generateBriefPrompt() {
  const today = new Date().toISOString().slice(0, 10);
  const items = db.prepare(`
    SELECT f.*, s.name as source_name, p.name as platform_name, p.section
    FROM feed_items f
    LEFT JOIN sources s ON f.source_id=s.id
    LEFT JOIN platforms p ON s.platform_id=p.id
    WHERE date(f.collected_at)=? AND f.summary_cn IS NOT NULL AND f.summary_cn != ''
    ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, f.collected_at DESC
  `).all(today);

  if (!items.length) {
    console.log('No analyzed items for today. Looking for recent 7-day items...');
    // Fall back to last 7 days
    const weekItems = db.prepare(`
      SELECT f.*, s.name as source_name, p.name as platform_name, p.section
      FROM feed_items f
      LEFT JOIN sources s ON f.source_id=s.id
      LEFT JOIN platforms p ON s.platform_id=p.id
      WHERE f.collected_at >= datetime('now','-7 days') AND f.summary_cn IS NOT NULL AND f.summary_cn != ''
      ORDER BY CASE f.urgency WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, f.collected_at DESC
    `).all();
    if (!weekItems.length) { console.log('No analyzed items in last 7 days.'); return; }
    generateBriefFromItems(weekItems, `7日简报 (${weekItems.length}条)`);
    return;
  }

  generateBriefFromItems(items, today);
}

function generateBriefFromItems(items, dateLabel) {
  // Group by section
  const sections = {};
  for (const item of items) {
    const sec = item.section || 'platform';
    if (!sections[sec]) sections[sec] = [];
    sections[sec].push(item);
  }

  let prompt = `你是全球情报首席分析师。基于以下信息生成${dateLabel}每日简报。

**强人工智能分析要求**：
1. 识别跨板块的**共振信号**（多个板块同时出现的主题）
2. 从名人板块提取**权威观点**，从网站板块提取**数据验证**，从软件板块提取**传播趋势**
3. 列出**可执行机会**（按时间紧迫度排序）
4. 标记**潜在风险**和**认知偏差**
5. 一句话总结**今日最核心洞察**

输出格式（JSON）：
{
  "title": "${dateLabel} 每日情报简报",
  "date": "${dateLabel}",
  "top_story_ids": "ID1,ID2,ID3",
  "opportunity_ids": "ID1,ID2,...",
  "market_signals": "今日最重要的市场信号（一句话）",
  "daily_focus": "最值得关注的3件事（分号分隔短句）",
  "executable_opportunities": [
    {"action": "具体可执行动作", "time_window": "72h/7d/30d", "effort": "low/medium/high", "potential": "预估回报"}
  ],
  "cross_section_signals": "跨板块共振信号描述",
  "full_content": "完整简报（markdown格式，含：板块概览、紧急信号、可执行机会、风险提示、明日关注）"
}

--- 今日信息（按板块分组） ---
`;

  for (const [section, secItems] of Object.entries(sections)) {
    const secLabel = {platform:'📱 主流软件', website:'🌐 网站', people:'⭐ 名人'}[section] || section;
    prompt += `\n## ${secLabel} (${secItems.length}条)\n\n`;
    for (const item of secItems) {
      prompt += `### [ID:${item.id}] ${item.title}\n`;
      prompt += `📌 ${item.summary_cn}\n`;
      prompt += `🔑 ${item.key_points}\n`;
      prompt += `🏷️ 紧急:${item.urgency} | 信号:${item.opportunity_signal} | 来源:${item.source_name} | 组:${item.platform_name}\n\n`;
    }
  }

  prompt += `\n---\n输出纯JSON，不要markdown包裹。\n`;

  const outFile = join(__dirname, 'brief-prompt.txt');
  writeFileSync(outFile, prompt, 'utf-8');
  console.log(`Brief prompt exported to: ${outFile}`);
  console.log(`  ${items.length} items across ${Object.keys(sections).length} sections`);
  console.log('After Claude generates the brief, post to /api/briefs');
}

// ============== Deep Analysis Mode ==============

function deepAnalysisPrompt() {
  const weekItems = db.prepare(`
    SELECT f.*, s.name as source_name, p.name as platform_name, p.section
    FROM feed_items f
    LEFT JOIN sources s ON f.source_id=s.id
    LEFT JOIN platforms p ON s.platform_id=p.id
    WHERE f.collected_at >= datetime('now','-7 days') AND f.summary_cn IS NOT NULL AND f.summary_cn != ''
    ORDER BY f.collected_at DESC
  `).all();

  if (!weekItems.length) { console.log('No analyzed items in last 7 days.'); return; }

  let prompt = `${SYSTEM_ROLE}

---
**深度分析模式**：对过去7天的 ${weekItems.length} 条信息进行跨板块深度分析。

额外任务：
1. **主题聚类**：识别3-5个核心主题，每个主题下列出相关条目ID
2. **叙事演变**：追踪关键主题在7天内的演变（从首次出现到最新发展）
3. **信息差地图**：标注当前市场认知的盲区和信息洼地
4. **行动路线图**：为单人创业者输出3条具体可执行的30天行动计划
5. **反共识信号**：识别与主流观点相反的信号

输出格式为结构化JSON（含theme_clusters、narrative_tracks、blind_spots、action_plans、contrarian_signals字段）。

--- 7天信息（${weekItems.length}条） ---

`;

  for (const item of weekItems) {
    prompt += `[ID:${item.id}] ${item.section||''} | ${item.title} | ${item.summary_cn} | ${item.key_points}\n`;
  }

  const outFile = join(__dirname, 'deep-analysis-prompt.txt');
  writeFileSync(outFile, prompt, 'utf-8');
  console.log(`Deep analysis prompt exported to: ${outFile}`);
  console.log(`  ${weekItems.length} items from past 7 days`);
}

// ============== Main ==============

if (MODE === 'export') exportPrompt();
else if (MODE === 'save') saveAnalysis(FILE);
else if (MODE === 'brief') generateBriefPrompt();
else if (MODE === 'deep') deepAnalysisPrompt();
