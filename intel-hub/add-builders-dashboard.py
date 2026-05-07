import re

with open('intel-hub/public/dashboard.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add nav item after digest
old_nav = 'data-page="intel"'
new_nav_item = '<div class="nav-item" data-page="builders"><span class="nav-icon">🏗️</span> AI Builders <span class="badge" id="builders-badge">0</span></div>'
idx = content.find(old_nav)
if idx > 0:
    end = content.find('</div>', idx)
    end = content.find('</div>', end + 6) + 6
    content = content[:end] + '\n    ' + new_nav_item + content[end:]

# 2. Add case to navigate switch
old = "case 'intel': await renderIntel(m); break;"
new = "case 'intel': await renderIntel(m); break;\n      case 'builders': await renderBuilders(m); break;"
content = content.replace(old, new)

# 3. Add renderBuilders function before renderDigest
old_fn = "// === Digest (精华) Page ==="
builder_fn = """// === AI Builders Page ===
async function renderBuilders(container){
  showLoader(container);
  const stats = await fetchJSON(API+'/stats');
  platforms = stats.platformStats || [];
  const aiPlatform = platforms.find(p => p.name === 'AI Builders');
  let digest;

  // Try to get follow-builders digest
  try {
    const fbData = await fetchJSON(API+'/feed?platform_id='+(aiPlatform?.id||24)+'&days=7&limit=100');
    digest = fbData;
  } catch(e) { digest = { rows: [], total: 0 }; }

  // Also get the digest summary
  let digestSummary = null;
  try {
    const dResp = await fetchJSON(API+'/digest');
    digestSummary = dResp;
  } catch(e) {}

  let html = '<div class="page-title">🏗️ AI Builders Digest</div>';
  html += '<div style="color:var(--text2);font-size:13px;margin-bottom:20px">Follow Builders, Not Influencers — 追踪AI领域真正在构建产品/做研究的人</div>';

  if (digest.rows && digest.rows.length) {
    html += `<div class="stats-row">
      <div class="stat-card"><div class="sv">${digest.total}</div><div class="sl">7天内信号</div></div>
      <div class="stat-card"><div class="sv" style="color:var(--signal-strong)">${digest.rows.filter(r=>r.opportunity_signal==='strong').length}</div><div class="sl">强信号</div></div>
      <div class="stat-card"><div class="sv" style="color:var(--urgent)">${digest.rows.filter(r=>r.urgency==='urgent'||r.urgency==='important').length}</div><div class="sl">重要/紧急</div></div>
      <div class="stat-card"><div class="sv" style="font-size:14px">${aiPlatform?.source_count||33}</div><div class="sl">追踪Builder</div></div>
    </div>`;

    // Group by source
    const grouped = {};
    for(const r of digest.rows) {
      const src = r.source_name || 'Unknown';
      if(!grouped[src]) grouped[src] = [];
      grouped[src].push(r);
    }

    html += '<div class="section-header"><h3>📡 Builder 信号流</h3></div>';
    for(const [src, items] of Object.entries(grouped).slice(0, 25)){
      html += `<div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:14px;margin-bottom:10px">
        <div style="font-weight:700;font-size:14px;margin-bottom:8px;display:flex;align-items:center;gap:8px">
          <span>${h(src)}</span>
          <span style="font-size:10px;color:var(--text3);font-weight:400">${items.length} signals</span>
        </div>`;
      for(const item of items.slice(0, 5)){
        const cls = item.opportunity_signal==='strong'?'tag-strong':'tag-weak';
        html += `<div style="padding:6px 0;border-top:1px solid var(--border);font-size:12px">
          <div style="display:flex;gap:6px;align-items:flex-start;margin-bottom:3px">
            <span class="tag ${cls}" style="flex-shrink:0;font-size:9px">${item.opportunity_signal==='strong'?'⚡':'•'}</span>
            <a href="${h(item.url)}" target="_blank" style="font-size:12px">${h(item.title.slice(0,80))}</a>
          </div>
          <div style="color:var(--text3);font-size:11px;margin-left:26px">${h((item.original_content||'').slice(0,150))}</div>
        </div>`;
      }
      html += '</div>';
    }
  } else {
    html += '<div class="empty-state">🏗️ 暂无AI Builder数据。运行 <code>node intel-hub/collect-follow-builders.mjs</code> 导入follow-builders源数据。</div>';
  }

  // Quick import button
  html += `<div style="margin-top:16px;display:flex;gap:8px">
    <button class="btn btn-secondary" onclick="alert('Run: node intel-hub/collect-follow-builders.mjs')">📥 导入最新Builder数据</button>
    <span style="font-size:11px;color:var(--text3);padding:8px 0">追踪25位AI Builder + 6个播客 + 2个技术博客</span>
  </div>`;

  container.innerHTML = html;
}
"""
content = content.replace(old_fn, builder_fn + '\n\n' + old_fn)

with open('intel-hub/public/dashboard.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('Builders page added to dashboard')
print('Nav item: ' + str('builders' in content))
print('renderBuilders: ' + str('renderBuilders' in content))
