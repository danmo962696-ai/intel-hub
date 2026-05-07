import re

with open('intel-hub/public/dashboard.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add intel nav after digest
old = 'data-page="digest"'
new_nav = '<div class="nav-item" data-page="intel"><span class="nav-icon">🔎</span> 情报搜索</div>'
idx = content.find(old)
if idx > 0:
    # find end of this nav item div
    end = content.find('</div>', idx)
    end = content.find('</div>', end + 6) + 6
    content = content[:end] + '\n    ' + new_nav + content[end:]

# 2. Add intel case to navigate switch
old_switch = "case 'overview': await renderOverview(m); break;"
new_case = "case 'intel': await renderIntel(m); break;\n      case 'overview': await renderOverview(m); break;"
content = content.replace(old_switch, new_case)

# 3. Add renderIntel function before renderOverview
old_fn = "// === Digest (精华) Page ==="
intel_fn = """// === Intel Search Page ===
async function renderIntel(container){
  container.innerHTML = `<div class="page-title">🔎 关键词情报搜索</div>
    <div style="display:flex;gap:10px;margin-bottom:20px">
      <input id="intel-input" type="text" placeholder="输入关键词搜索情报，如: AI 套利 跨境 机会..." style="flex:1;padding:12px 16px;background:var(--surface);border:1px solid var(--border);color:var(--text);border-radius:var(--radius);font-size:15px;outline:none" onkeydown="if(event.key==='Enter')searchIntel()">
      <button class="btn btn-primary" onclick="searchIntel()" style="padding:12px 24px;font-size:15px">🔍 搜索</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px" id="intel-quick">
      <span style="color:var(--text3);font-size:12px;padding:6px 0">常用关键词:</span>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='AI 套利 机会';searchIntel()">AI 套利 机会</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='跨境 电商 东南亚';searchIntel()">跨境 电商 东南亚</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='关税 政策 供应链';searchIntel()">关税 政策 供应链</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='DeepSeek AI 开源';searchIntel()">DeepSeek AI</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='量化 做空 美股';searchIntel()">量化 做空 美股</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='投资 方向 下半年';searchIntel()">投资 方向</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='抖音 618 直播';searchIntel()">抖音 618</button>
      <button class="filter-btn" onclick="document.getElementById('intel-input').value='GDP 降息 美元';searchIntel()">GDP 降息 美元</button>
    </div>
    <div id="intel-results"></div>`;
}

async function searchIntel(){
  const q = document.getElementById('intel-input').value.trim();
  if(!q || q.length < 2) return;
  const el = document.getElementById('intel-results');
  el.innerHTML = '<div class="empty-state">🔍 搜索中...</div>';
  try{
    const data = await fetchJSON(API+'/intel?q='+encodeURIComponent(q));
    if(!data.summary || !data.summary.total_matches){
      el.innerHTML = '<div class="empty-state">📭 未找到匹配结果。尝试其他关键词或运行采集器获取最新数据。</div>'; return;
    }
    let html = `<div class="stats-row">
      <div class="stat-card"><div class="sv">${data.summary.total_matches}</div><div class="sl">匹配结果</div></div>
      <div class="stat-card"><div class="sv" style="color:var(--urgent)">${data.summary.urgent_count}</div><div class="sl">紧急信号</div></div>
      <div class="stat-card"><div class="sv" style="color:var(--signal-strong)">${data.summary.strong_signal_count}</div><div class="sl">强机会</div></div>
      <div class="stat-card"><div class="sv" style="font-size:14px;color:var(--accent)">${(data.summary.sections_found||[]).join(' + ')}</div><div class="sl">跨板块</div></div>
    </div>`;

    if(data.summary.related_tags && data.summary.related_tags.length){
      html += '<div class="section-header"><h3>🏷️ 相关标签</h3></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">';
      for(const t of data.summary.related_tags.slice(0, 12)){
        html += `<span style="background:var(--surface2);padding:4px 10px;border-radius:12px;font-size:11px;border:1px solid var(--border);cursor:pointer" onclick="document.getElementById('intel-input').value='` + t + `';searchIntel()">${h(t)}</span>`;
      }
      html += '</div>';
    }

    if(data.feed_items && data.feed_items.length){
      html += '<div class="section-header"><h3>📰 匹配信息 (按紧急度)</h3></div><div class="table-wrap"><table><thead><tr><th>标题</th><th>摘要</th><th>来源</th><th>紧急</th><th>信号</th></tr></thead><tbody>';
      for(const f of data.feed_items.slice(0, 15)){
        html += `<tr><td><a href="${h(f.url||'')}" target="_blank">${h(f.title)}</a></td><td style="max-width:260px;font-size:12px">${h(f.summary_cn||'—')}</td><td style="font-size:11px;white-space:nowrap">${h(f.platform_name)} · ${h(f.source_name)}</td><td>${urgBadge(f.urgency)}</td><td>${sigBadge(f.opportunity_signal)}</td></tr>`;
      }
      html += '</tbody></table></div>';
    }

    if(data.sources && data.sources.length){
      html += '<div class="section-header"><h3>📡 相关信源</h3></div><div style="display:flex;gap:8px;flex-wrap:wrap">';
      for(const s of data.sources.slice(0, 10)){
        html += `<div class="source-chip">${h(s.platform_name||'')} / ${h(s.name)}</div>`;
      }
      html += '</div>';
    }

    if(data.action_suggestions && data.action_suggestions.length){
      html += '<div class="section-header" style="margin-top:16px"><h3>⚡ 行动建议</h3></div>';
      for(const a of data.action_suggestions){
        html += `<div style="padding:6px 0;font-size:13px;color:var(--text2)">▸ ${h(a)}</div>`;
      }
    }

    el.innerHTML = html;
  }catch(e){ el.innerHTML = '<div class="empty-state">搜索失败: '+h(e.message)+'</div>'; }
}
"""
content = content.replace(old_fn, intel_fn + '\n\n' + old_fn)

with open('intel-hub/public/dashboard.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('Dashboard updated with intel search page')
print('Nav item added: ' + str('intel' in content))
print('renderIntel added: ' + str('renderIntel' in content))
print('searchIntel added: ' + str('searchIntel' in content))
