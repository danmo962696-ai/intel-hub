// === Global Intelligence Collector ===
// Collects from RSS feeds, APIs, and web sources into local SQLite.
// Run: node intel-hub/collect.mjs [--source=ID] [--dry-run]

import Database from 'better-sqlite3';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const db = new Database(join(__dirname, '..', 'data.db'));
db.pragma('journal_mode = WAL');

const DRY_RUN = process.argv.includes('--dry-run');
const SOURCE_FILTER = process.argv.find(a => a.startsWith('--source='))?.split('=')[1];

function log(...args) { console.log(`[${new Date().toISOString().slice(11,19)}]`, ...args); }

function insertFeed(item) {
  if (DRY_RUN) {
    log('DRY RUN:', item.title);
    return null;
  }
  const existing = db.prepare('SELECT id FROM feed_items WHERE url=? AND title=?').get(item.url, item.title);
  if (existing) { log('SKIP duplicate:', item.title.slice(0,50)); return null; }
  const r = db.prepare(`INSERT INTO feed_items (source_id,title,url,type,original_language,original_content,summary_cn,key_points,tags,region,urgency,opportunity_signal,status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    item.source_id, item.title, item.url, item.type||'article', item.original_language||'auto',
    item.original_content||'', item.summary_cn||'', item.key_points||'', item.tags||'', item.region||'',
    item.urgency||'normal', item.opportunity_signal||'none', 'unprocessed'
  );
  log('INSERTED:', item.title.slice(0,60));
  return r.lastInsertRowid;
}

// ============== Collectors ==============

async function fetchHN(sourceId) {
  const ids = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json').then(r => r.json());
  const top = ids.slice(0, 30);
  for (const id of top) {
    const item = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(r => r.json());
    if (!item || !item.title) continue;
    insertFeed({
      source_id: sourceId, title: item.title, url: item.url || `https://news.ycombinator.com/item?id=${id}`,
      type: 'article', original_language: 'English', original_content: item.text || '',
      tags: 'tech,startup', region: '全球', urgency: item.score > 200 ? 'important' : 'normal',
      opportunity_signal: item.score > 500 ? 'strong' : 'none'
    });
  }
  log(`HN: processed ${top.length} stories`);
}

async function fetchProductHunt(sourceId) {
  // Product Hunt GraphQL (needs API token)
  try {
    const res = await fetch('https://api.producthunt.com/v2/api/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ posts(first:20, order: RANKING) { edges { node { id name tagline url votesCount description } } } }' })
    });
    if (!res.ok) { log('ProductHunt: API not accessible (needs token), skipping'); return; }
    const data = await res.json();
    const posts = data?.data?.posts?.edges || [];
    for (const { node } of posts) {
      insertFeed({
        source_id: sourceId, title: `${node.name} - ${node.tagline}`, url: node.url,
        type: 'article', original_language: 'English', original_content: node.description || '',
        tags: 'product,startup,opportunity', region: '全球',
        urgency: node.votesCount > 500 ? 'important' : 'normal',
        opportunity_signal: node.votesCount > 300 ? 'strong' : 'weak'
      });
    }
    log(`ProductHunt: processed ${posts.length} posts`);
  } catch (e) { log('ProductHunt: error -', e.message); }
}

async function fetchGitHubTrending(sourceId) {
  try {
    const res = await fetch('https://github.com/trending?since=daily');
    const html = await res.text();

    // Extract repo paths from <h2> tags containing links
    const repos = [];
    const allH2s = html.split('<h2').slice(1);

    for (const block of allH2s) {
      const linkMatch = block.match(/href="(\/[^"]+)"/);
      if (linkMatch) {
        const path = linkMatch[1].trim();
        const parts = path.split('/').filter(Boolean);
        if (parts.length >= 2) repos.push({ path, name: parts.join('/') });
      }
    }

    // Extract descriptions from <p> tags
    const descMatches = html.match(/<p class="col-9[^"]*">\s*([^<]*)\s*<\/p>/gi) || [];
    for (let i = 0; i < Math.min(repos.length, descMatches.length); i++) {
      const desc = descMatches[i].replace(/<[^>]+>/g, '').trim();
      if (desc) repos[i].description = desc;
    }

    for (const repo of repos.slice(0, 20)) {
      if (!repo.path || repo.path === '/trending') continue;
      insertFeed({
        source_id: sourceId, title: `GitHub Trending: ${repo.path}`, url: `https://github.com${repo.path}`,
        type: 'article', original_language: 'English', original_content: repo.description || '',
        tags: 'tech,opensource,trend', region: '全球',
        urgency: 'normal', opportunity_signal: 'weak'
      });
    }
    log(`GitHub Trending: processed ${repos.length} repos`);
  } catch (e) { log('GitHub Trending: error -', e.message); }
}

async function fetchReddit(subreddit, sourceId) {
  try {
    const res = await fetch(`https://www.reddit.com/r/${subreddit}/hot.json?limit=15`, {
      headers: { 'User-Agent': 'IntelHub/1.0' }
    });
    if (!res.ok) { log(`Reddit r/${subreddit}: HTTP ${res.status}`); return; }
    const data = await res.json();
    const posts = data?.data?.children || [];
    for (const { data: p } of posts) {
      if (p.stickied) continue;
      insertFeed({
        source_id: sourceId,
        title: p.title,
        url: `https://reddit.com${p.permalink}`,
        type: 'post', original_language: 'English',
        original_content: p.selftext?.slice(0, 2000) || '',
        tags: subreddit, region: '全球',
        urgency: p.score > 1000 ? 'important' : 'normal',
        opportunity_signal: (p.score > 500 && (p.title.toLowerCase().includes('money') || p.title.toLowerCase().includes('opportunity') || p.title.toLowerCase().includes('side hustle'))) ? 'strong' : 'none'
      });
    }
    log(`Reddit r/${subreddit}: processed ${posts.length} posts`);
  } catch (e) { log(`Reddit r/${subreddit}: error -`, e.message); }
}

async function fetch36kr(sourceId) {
  try {
    const res = await fetch('https://gateway.36kr.com/api/mis/news', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: 1, pageSize: 20 }),
      method: 'POST'
    });
    if (!res.ok) { log('36kr: API not accessible'); return; }
    const data = await res.json();
    const items = data?.data?.items || [];
    for (const item of items) {
      insertFeed({
        source_id: sourceId, title: item.title, url: `https://36kr.com/p/${item.id}`,
        type: 'news', original_language: '中文', original_content: item.summary || '',
        tags: 'tech,china,startup', region: '中国',
        urgency: 'normal', opportunity_signal: 'weak'
      });
    }
    log(`36kr: processed ${items.length} articles`);
  } catch (e) { log('36kr: error -', e.message); }
}

async function fetchClsNews(sourceId) {
  try {
    const res = await fetch('https://www.cls.cn/api/sw?app=CailianpressWeb&os=web&sv=8.4.6', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'telegram', data: { page: 1, pageSize: 20 } }),
      method: 'POST'
    });
    if (!res.ok) { log('CLS: API not accessible'); return; }
    const data = await res.json();
    const items = data?.data?.roll_data || [];
    for (const item of items) {
      insertFeed({
        source_id: sourceId, title: item.title || item.brief, url: item.shareurl || '',
        type: 'news', original_language: '中文', original_content: item.brief || item.content || '',
        tags: 'finance,china,flash', region: '中国',
        urgency: item.level === 'important' ? 'important' : 'normal',
        opportunity_signal: 'weak'
      });
    }
    log(`CLS: processed ${items.length} flashes`);
  } catch (e) { log('CLS: error -', e.message); }
}

// ============== YouTube RSS Collector (free, no API key) ==============

async function fetchYouTubeRSS(sourceId, channelUrl) {
  try {
    let channelId = null;

    // Extract channel ID from URL formats
    const channelMatch = channelUrl.match(/youtube\.com\/channel\/(UC[\w-]+)/);
    if (channelMatch) {
      channelId = channelMatch[1];
    } else {
      // For @handle URLs, scrape page source for channelId
      const pageRes = await fetch(channelUrl, { headers: { 'User-Agent': 'IntelHub/1.0', 'Accept-Language': 'en-US' } });
      const html = await pageRes.text();
      // Try multiple extraction patterns
      const idMatch = html.match(/"channelId"\s*:\s*"(UC[\w-]+)"/) || html.match(/channel_id=?(UC[\w-]+)/) || html.match(/<meta\s+itemprop="channelId"\s+content="(UC[\w-]+)"/);
      if (idMatch) channelId = idMatch[1];
      // Try the RSS link tag
      if (!channelId) {
        const rssMatch = html.match(/href="https:\/\/www\.youtube\.com\/feeds\/videos\.xml\?channel_id=(UC[\w-]+)"/);
        if (rssMatch) channelId = rssMatch[1];
      }
    }

    if (!channelId) { log(`YouTube: could not extract channel ID from ${channelUrl}`); return; }

    // Use UULF prefix for long-form videos only (no shorts)
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    log(`YouTube RSS: ${feedUrl}`);

    const res = await fetch(feedUrl, { headers: { 'User-Agent': 'IntelHub/1.0' } });
    if (!res.ok) { log(`YouTube RSS: HTTP ${res.status}`); return; }
    const xml = await res.text();

    let count = 0;
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
    let m;
    while ((m = entryRegex.exec(xml)) !== null && count < 10) {
      const block = m[1];
      const title = (block.match(/<title>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]?.trim();
      const link = (block.match(/<link\s+rel="alternate"\s+href="([^"]+)"/) || [])[1]?.trim();
      const desc = (block.match(/<media:description>(?:<!\[CDATA\[)?([\s\S]*?)(?:<\/media:description>|]]>)/) || [])[1]?.trim() || '';
      const published = (block.match(/<published>([^<]+)<\/published>/) || [])[1]?.trim();
      if (title && link) {
        insertFeed({
          source_id: sourceId, title, url: link,
          type: 'video', original_language: 'auto', original_content: desc.slice(0, 2000),
          tags: 'YouTube,video', region: '全球',
          urgency: 'normal', opportunity_signal: 'weak'
        });
        count++;
      }
    }
    log(`YouTube RSS: processed ${count} videos`);
  } catch (e) { log(`YouTube RSS: error -`, e.message); }
}

// ============== Reddit JSON Collector (fixed) ==============

async function fetchRedditJSON(subreddit, sourceId) {
  try {
    const res = await fetch(`https://www.reddit.com/r/${subreddit}/hot.json?limit=10`, {
      headers: { 'User-Agent': 'IntelHub/2.0 (by /u/intel_hub_bot)', 'Accept': 'application/json' }
    });
    if (res.status === 429) { log(`Reddit r/${subreddit}: rate limited, skipping`); return; }
    if (!res.ok) {
      // Fallback: try old.reddit.com
      log(`Reddit r/${subreddit}: HTTP ${res.status}, trying old.reddit.com...`);
      return await fetchOldReddit(subreddit, sourceId);
    }
    const data = await res.json();
    const posts = data?.data?.children || [];
    for (const { data: p } of posts) {
      if (p.stickied) continue;
      insertFeed({
        source_id: sourceId,
        title: p.title,
        url: `https://reddit.com${p.permalink}`,
        type: 'post', original_language: 'English',
        original_content: (p.selftext || '').slice(0, 2000),
        tags: `reddit,${subreddit}`, region: '全球',
        urgency: p.score > 500 ? 'important' : 'normal',
        opportunity_signal: (p.score > 300 && /money|opportunity|side.hustle|revenue|profit/i.test(p.title + (p.selftext||''))) ? 'strong' : (p.score > 800 ? 'weak' : 'none')
      });
    }
    log(`Reddit r/${subreddit}: processed ${posts.length} posts`);
  } catch (e) { log(`Reddit r/${subreddit}: error -`, e.message); }
}

async function fetchOldReddit(subreddit, sourceId) {
  try {
    const res = await fetch(`https://old.reddit.com/r/${subreddit}/.json?limit=10`, {
      headers: { 'User-Agent': 'IntelHub/2.0 (by /u/intel_hub_bot)' }
    });
    if (!res.ok) { log(`Old Reddit r/${subreddit}: HTTP ${res.status}`); return; }
    const data = await res.json();
    const posts = data?.data?.children || [];
    for (const { data: p } of posts) {
      if (p.stickied) continue;
      insertFeed({
        source_id: sourceId,
        title: p.title, url: p.url,
        type: 'post', original_language: 'English',
        original_content: (p.selftext || '').slice(0, 2000),
        tags: `reddit,${subreddit}`, region: '全球',
        urgency: p.score > 500 ? 'important' : 'normal',
        opportunity_signal: 'none'
      });
    }
    log(`Old Reddit r/${subreddit}: processed ${posts.length} posts`);
  } catch (e) { log(`Old Reddit r/${subreddit}: error -`, e.message); }
}

// ============== RSSHub Collector (B站/抖音/小红书/Twitter/微博等) ==============

const RSSHUB_BASE = 'https://rsshub.app'; // Public RSSHub instance (rate-limited). Replace with self-hosted for production.

async function fetchRSSHub(route, sourceId, region) {
  try {
    const url = `${RSSHUB_BASE}${route}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'IntelHub/1.0' } });
    if (!res.ok) { log(`RSSHub ${route}: HTTP ${res.status}`); return; }
    const xml = await res.text();
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = itemRegex.exec(xml)) !== null && items.length < 10) {
      const block = m[1];
      const title = (block.match(/<title>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]?.trim();
      const link = (block.match(/<link>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]?.trim();
      const desc = (block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:<\/description>|]]>)/) || [])[1]?.trim();
      if (title && link) items.push({ title, link, description: desc?.replace(/<[^>]+>/g,'').slice(0, 1000) || '' });
    }
    for (const item of items) {
      insertFeed({
        source_id: sourceId, title: item.title, url: item.link,
        type: 'article', original_language: 'auto', original_content: item.description,
        tags: '', region: region || '全球',
        urgency: 'normal', opportunity_signal: 'none'
      });
    }
    log(`RSSHub ${route}: processed ${items.length} items`);
  } catch (e) { log(`RSSHub ${route}: error -`, e.message); }
}

// ============== Generic RSS Collector ==============

async function fetchRSS(url, sourceId, region) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'IntelHub/1.0' } });
    if (!res.ok) { log(`RSS ${url}: HTTP ${res.status}`); return; }
    const xml = await res.text();
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = itemRegex.exec(xml)) !== null && items.length < 15) {
      const block = m[1];
      const title = (block.match(/<title>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]?.trim();
      const link = (block.match(/<link>(?:<!\[CDATA\[)?([^<\]]+)/) || [])[1]?.trim();
      const desc = (block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:<\/description>|]]>)/) || [])[1]?.trim();
      if (title && link) items.push({ title, link, description: desc?.replace(/<[^>]+>/g,'').slice(0,1000) || '' });
    }
    for (const item of items) {
      insertFeed({
        source_id: sourceId, title: item.title, url: item.link,
        type: 'article', original_language: 'auto', original_content: item.description,
        tags: '', region: region || '全球',
        urgency: 'normal', opportunity_signal: 'none'
      });
    }
    log(`RSS ${url}: processed ${items.length} items`);
  } catch (e) { log(`RSS ${url}: error -`, e.message); }
}

// ============== RSS Feed Auto-Discovery ==============

async function fetchAutoDiscover(sourceId, websiteUrl) {
  try {
    // Phase 1: Try common RSS paths directly (faster than scraping HTML)
    const commonPaths = [
      '/feed', '/rss', '/feed.xml', '/rss.xml', '/atom.xml',
      '/index.xml', '/feeds/posts/default', // Blogger
    ];

    // Substack blogs always have RSS at /feed
    if (websiteUrl.includes('substack.com')) {
      const feedUrl = websiteUrl.replace(/\/$/, '') + '/feed';
      log(`AutoDiscover: Substack feed ${feedUrl}`);
      return await fetchRSS(feedUrl, sourceId, '全球');
    }

    // WordPress sites have /feed or /comments/feed
    // Medium has /feed
    // Ghost has /rss

    for (const path of commonPaths) {
      try {
        const feedUrl = new URL(path, websiteUrl).href;
        const res = await fetch(feedUrl, { headers: { 'User-Agent': 'IntelHub/1.0' }, signal: AbortSignal.timeout(8000) });
        if (!res.ok) continue;
        const text = await res.text();
        // Quick check: does it look like RSS/Atom?
        if (text.includes('<rss') || text.includes('<feed') || text.includes('<channel') || (text.includes('<item') && text.includes('<title>'))) {
          log(`AutoDiscover: found feed at common path ${path}`);
          await parseRSSFromText(text, sourceId, '全球');
          return;
        }
      } catch (e) { /* continue trying paths */ }
    }

    // Phase 2: Scrape HTML for RSS link tags
    try {
      const res = await fetch(websiteUrl, { headers: { 'User-Agent': 'IntelHub/1.0' }, signal: AbortSignal.timeout(10000) });
      if (!res.ok) { log(`AutoDiscover: HTTP ${res.status}`); return; }
      const html = await res.text();

      const rssMatch = html.match(/<link[^>]*type="application\/(rss\+xml|atom\+xml)"[^>]*href="([^"]+)"/i) || html.match(/<link[^>]*href="([^"]+)"[^>]*type="application\/(rss\+xml|atom\+xml)"/i);
      if (rssMatch) {
        let feedUrl = (rssMatch[2] || rssMatch[1]).replace(/&amp;/g, '&');
        if (feedUrl.startsWith('/')) feedUrl = new URL(feedUrl, websiteUrl).href;
        log(`AutoDiscover: found feed in HTML: ${feedUrl}`);
        await fetchRSS(feedUrl, sourceId, '全球');
        return;
      }
    } catch (e) { /* HTML scrape failed */ }

    log(`AutoDiscover: no RSS feed found for ${websiteUrl}`);
  } catch (e) { log(`AutoDiscover: error -`, e.message); }
}

// Parse RSS from already-fetched text
async function parseRSSFromText(xml, sourceId, region) {
  const items = [];
  const itemRegex = /<(item|entry)>([\s\S]*?)<\/(item|entry)>/gi;
  let m;
  while ((m = itemRegex.exec(xml)) !== null && items.length < 10) {
    const block = m[2];
    const title = (block.match(/<(?:title|media:title)[^>]*>(?:<!\[CDATA\[)?([^<\]]+)/i) || [])[1]?.trim();
    const link = (block.match(/<link[^>]*href="([^"]+)"/i) || block.match(/<link[^>]*>(?:<!\[CDATA\[)?([^<\]]+)/i) || [])[1]?.trim() || (block.match(/<guid[^>]*>(?:<!\[CDATA\[)?([^<\]]+)/i) || [])[1]?.trim();
    const desc = (block.match(/<(?:description|summary|content:encoded|media:description)[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:<\/(?:description|summary|content:encoded|media:description)>|]]>)/i) || [])[1]?.trim();
    if (title && link) {
      items.push({ title, link, description: desc?.replace(/<[^>]+>/g, '').slice(0, 1500) || '' });
    }
  }
  for (const item of items) {
    insertFeed({
      source_id: sourceId, title: item.title, url: item.link,
      type: 'article', original_language: 'auto', original_content: item.description,
      tags: '', region: region || '全球',
      urgency: 'normal', opportunity_signal: 'none'
    });
  }
  log(`AutoDiscover: parsed ${items.length} items`);
}

// ============== LinkedIn & other manual-only platforms ==============

function logManualSkip(name, reason) {
  log(`  SKIP ${name}: ${reason} (manual-only source)`);
}

// ============== Zhihu / Xueqiu specific scrapers ==============

async function fetchZhihu(sourceId, url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'IntelHub/1.0', 'Accept': 'text/html' }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) { log(`Zhihu: HTTP ${res.status}`); return; }
    const html = await res.text();
    // Extract topic/timeline items
    const items = [];
    const cardRegex = /<h2[^>]*>[\s\S]*?<a[^>]*href="(\/question\/\d+[^"]*)"[^>]*>([^<]+)<\/a>/gi;
    let m;
    while ((m = cardRegex.exec(html)) !== null && items.length < 10) {
      const link = 'https://www.zhihu.com' + m[1];
      const title = m[2].trim();
      if (title && !items.find(i => i.title === title)) {
        items.push({ title, link, description: '' });
      }
    }
    for (const item of items) {
      insertFeed({
        source_id: sourceId, title: item.title, url: item.link,
        type: 'article', original_language: '中文', original_content: '',
        tags: '知乎,问答,中文', region: '中国',
        urgency: 'normal', opportunity_signal: 'weak'
      });
    }
    log(`Zhihu: parsed ${items.length} items`);
  } catch (e) { log(`Zhihu: error -`, e.message); }
}

async function fetchXueqiu(sourceId, url) {
  try {
    const res = await fetch(url + '/timeline', { headers: { 'User-Agent': 'IntelHub/1.0', 'Accept': 'application/json' }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) { log(`Xueqiu: HTTP ${res.status}`); return; }
    const data = await res.json();
    const posts = data?.list || data?.home_timeline || [];
    for (const post of posts.slice(0, 10)) {
      insertFeed({
        source_id: sourceId,
        title: (post.title || post.text || '').slice(0, 80),
        url: `https://xueqiu.com${post.target || ''}`,
        type: 'post', original_language: '中文',
        original_content: (post.text || post.description || '').slice(0, 1000),
        tags: '雪球,投资,中文', region: '中国',
        urgency: post.fav_count > 100 ? 'important' : 'normal',
        opportunity_signal: post.fav_count > 500 ? 'strong' : 'weak'
      });
    }
    log(`Xueqiu: processed ${posts.length} posts`);
  } catch (e) { log(`Xueqiu: error -`, e.message); }
}

// ============== Main ==============

async function main() {
  log('=== Intel Collector Started ===');
  if (DRY_RUN) log('DRY RUN MODE - no data will be saved');

  const sources = SOURCE_FILTER
    ? [db.prepare('SELECT * FROM sources WHERE id=?').get(SOURCE_FILTER)].filter(Boolean)
    : db.prepare("SELECT * FROM sources WHERE status='active' ORDER BY priority").all();

  for (const src of sources) {
    log(`--- Source #${src.id}: ${src.name} (${src.type}) ---`);

    // Route to appropriate collector
    const url = src.url || '';
    const name = src.name || '';

    // Route by URL/type patterns
    let handled = false;

    // Named collectors (hardcoded known-good sources)
    if (name === 'Hacker News') { await fetchHN(src.id); handled = true; }
    if (!handled && name === 'Product Hunt') { await fetchProductHunt(src.id); handled = true; }
    if (!handled && name === 'GitHub Trending') { await fetchGitHubTrending(src.id); handled = true; }
    if (!handled && name === '36氪') { await fetch36kr(src.id); handled = true; }
    if (!handled && name === '财联社') { await fetchClsNews(src.id); handled = true; }
    if (!handled && (name.startsWith('Reddit r/') || (src.type === 'social' && url.includes('reddit.com')))) {
      const sub = (name.startsWith('Reddit r/')) ? name.replace('Reddit r/', '').trim() : url.split('/r/')[1]?.split('/')[0];
      if (sub) { await fetchRedditJSON(sub, src.id); handled = true; }
    }

    // Platform-specific routing
    if (!handled && url && (src.type === 'video' || url.includes('youtube.com') || url.includes('youtu.be'))) {
      await fetchYouTubeRSS(src.id, url); handled = true;
    }
    if (!handled && url && url.includes('bilibili.com')) {
      const uidMatch = url.match(/space\.bilibili\.com\/(\d+)/);
      if (uidMatch) { await fetchRSSHub(`/bilibili/user/video/${uidMatch[1]}`, src.id, '中国'); handled = true; }
      else { await fetchAutoDiscover(src.id, url); handled = true; }
    }
    if (!handled && url && url.includes('zhihu.com')) {
      await fetchZhihu(src.id, url); handled = true;
    }
    if (!handled && url && url.includes('xueqiu.com')) {
      await fetchXueqiu(src.id, url); handled = true;
    }
    if (!handled && url && (url.includes('x.com') || url.includes('twitter.com'))) {
      const handleMatch = url.match(/(?:x\.com|twitter\.com)\/(\w+)/);
      if (handleMatch && handleMatch[1].length > 1 && handleMatch[1] !== 'i') {
        await fetchRSSHub(`/twitter/user/${handleMatch[1]}`, src.id, '全球'); handled = true;
      }
    }
    if (!handled && url && url.includes('weibo.com')) {
      const uidMatch = url.match(/weibo\.com\/u\/(\d+)/) || url.match(/weibo\.com\/([^\/]+)$/);
      if (uidMatch) { await fetchRSSHub(`/weibo/user/${uidMatch[1]}`, src.id, '中国'); handled = true; }
    }

    // Type-based routing
    if (!handled && url && src.type === 'RSS') {
      await fetchRSS(url, src.id, src.region); handled = true;
    }
    if (!handled && url && (src.type === 'blog' || src.type === 'website' || src.type === 'podcast' || src.type === 'news')) {
      await fetchAutoDiscover(src.id, url); handled = true;
    }
    if (!handled && url && src.type === 'social') {
      await fetchAutoDiscover(src.id, url); handled = true;
    }

    // Manual-only platforms — skip early to avoid wasting time on auto-discover
    if (!handled) {
      if (url.includes('linkedin.com')) { log('  SKIP LinkedIn: login-wall, requires manual browsing'); handled = true; }
      else if (url.includes('t.me') || url.includes('telegram')) { log('  SKIP Telegram: private channels, no public RSS'); handled = true; }
      else if (url.includes('discord.com')) { log('  SKIP Discord: private community, no public API'); handled = true; }
      else if (url.includes('instagram.com')) { log('  SKIP Instagram: API restricted, needs manual'); handled = true; }
      else if (url.includes('kuaishou.com')) { log('  SKIP Kuaishou: needs self-hosted RSSHub'); handled = true; }
      else if (url.includes('douyin.com')) { log('  SKIP Douyin: needs self-hosted RSSHub + cookies'); handled = true; }
      else if (url.includes('xiaohongshu.com')) { log('  SKIP Xiaohongshu: needs self-hosted RSSHub + captcha'); handled = true; }
      else if (url.includes('tiktok.com')) { log('  SKIP TikTok: needs browser-based scraping or proxy'); handled = true; }
      else if (url.includes('facebook.com')) { log('  SKIP Facebook: needs Meta API token or manual'); handled = true; }
      else if (url.includes('podcasts.apple.com')) { log('  SKIP Apple Podcasts: RSS available but needs feed ID lookup'); handled = true; }
      else if (url.includes('xiaoyuzhoufm.com')) { log('  SKIP 小宇宙FM: needs RSSHub or manual'); handled = true; }
      else log(`  SKIP: no collector for type=${src.type} url=${(url||'').slice(0,60)}`);
    }

    // Update last_checked
    if (!DRY_RUN) db.prepare("UPDATE sources SET last_checked=datetime('now','localtime') WHERE id=?").run(src.id);
  }

  const total = db.prepare('SELECT COUNT(*) as c FROM feed_items').get().c;
  const unprocessed = db.prepare("SELECT COUNT(*) as c FROM feed_items WHERE status='unprocessed' OR summary_cn IS NULL OR summary_cn=''").get().c;
  log(`=== Done. Total: ${total} feeds | Unprocessed: ${unprocessed} ===`);
  if (unprocessed > 0 && !DRY_RUN) {
    log(`RUN: node intel-hub/auto-analyze.mjs --check`);
    log(`EXPORT: node intel-hub/analyze.mjs --export`);
  }
}

try { main(); } catch(e) { console.error(e); process.exit(1); }
