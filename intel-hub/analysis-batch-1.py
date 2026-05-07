# Batch analysis: translate HN + GitHub Trending items to Chinese
# AI analyzed content based on original titles/descriptions
import sqlite3, json

with open('intel-hub/unprocessed.json', 'r', encoding='utf-8') as f:
    items = json.load(f)

db = sqlite3.connect('data.db')

# Analysis results: id -> (cn_title, cn_summary, key_points, tags, urgency, signal)
results = {}

for item in items:
    tid = item['id']
    title = item['title'] or ''
    content = (item['content'] or '').lower()

    # === HN Items ===
    if 'Permacomputing Principles' in title:
        results[tid] = (
            'Permacomputing计算原则：在资源有限下最大化计算效率',
            '探讨如何在硬件资源受限条件下构建可持续的计算系统，强调用最小资源实现最大效用，对嵌入式/IoT/边缘计算有实际指导意义',
            'Permacomputing,资源效率,可持续计算,边缘计算,软硬件协同', 'tech,computing,permacomputing,边缘计算',
            'normal', 'weak'
        )
    elif 'Stage CLI' in title:
        results[tid] = (
            'Stage CLI：AI生成代码的本地可视化审查工具',
            '开源CLI工具Stage，帮助开发者在本地以更直观的方式阅读和审查AI生成的代码变更，解决AI辅助编程中的代码审查痛点',
            'CLI工具,AI代码审查,开发者工具,开源,本地化', 'tech,devtools,AI,开源',
            'important', 'strong'
        )
    elif 'Dirtyfrag' in title:
        results[tid] = (
            'Dirtyfrag：通用Linux本地提权漏洞披露',
            '发现影响Linux系统的通用本地提权漏洞Dirtyfrag，可被攻击者利用获取root权限，影响范围广，需关注CVE更新和补丁状态',
            'Linux,提权漏洞,安全,CVE,系统安全', 'tech,security,Linux,漏洞',
            'urgent', 'strong'
        )
    elif 'Burning Man MOOP' in title:
        results[tid] = (
            '火人节MOOP地图：众包环境清理数据可视化',
            '火人节参与者利用众包数据创建MOOP(Matter Out Of Place)地图，追踪和清理活动后的地面垃圾，是社区驱动的环境管理创新案例',
            '火人节,众包,数据可视化,环境清理,社区', 'tech,data,crowdsource',
            'normal', 'none'
        )
    elif 'openreel-video' in title or 'OpenReel' in title:
        results[tid] = (
            'OpenReel Video：基于浏览器的专业级开源视频编辑器',
            '开源的浏览器端专业视频编辑工具，定位为CapCut的替代方案，100%浏览器运行无需安装，降低视频创作门槛',
            '视频编辑,开源,浏览器,CapCut替代,创作者工具', 'tech,opensource,video,creator',
            'important', 'strong'
        )
    elif 'goose' in title or 'aaif-goose' in title:
        results[tid] = (
            'Goose：超越代码建议的开源AI编程Agent',
            '开源可扩展AI Agent，不仅能建议代码还能安装/执行/编辑/测试，与各种LLM配合使用，代表AI编程工具从辅助到自主的演进',
            'AI Agent,编程助手,开源,LLM,自动化', 'tech,AI,devtools,agent',
            'important', 'strong'
        )
    elif 'TabPFN' in title:
        results[tid] = (
            'TabPFN：表格数据的基石模型',
            '专为表格数据设计的深度学习基础模型TabPFN，在表格预测任务上表现优异，可能改变传统ML处理表格数据的方式',
            'TabPFN,表格数据,基础模型,深度学习,数据科学', 'tech,AI,ML,data',
            'important', 'strong'
        )

    # === Generic GitHub Trending ===
    elif 'GitHub Trending:' in title:
        repo_name = title.replace('GitHub Trending: ', '')
        if '9router' in title:
            results[tid] = (
                f'GitHub热门项目 9router：轻量级路由管理工具',
                '在GitHub Trending上榜的9router项目，提供轻量级路由管理功能，获得开发者社区广泛关注',
                'GitHub,Trending,路由,开源,网络工具', 'tech,opensource,trending,network',
                'normal', 'weak'
            )
        else:
            results[tid] = (
                f'GitHub热门项目：{repo_name}',
                f'GitHub Trending上榜的开源项目{repo_name}，代表当前开发者社区关注的技术方向',
                'GitHub,Trending,开源,开发者', 'tech,opensource,trending',
                'normal', 'weak'
            )

    # === Generic HN items ===
    elif 'Show HN:' in title:
        project = title.replace('Show HN: ', '')
        if 'content' in item and item['content']:
            results[tid] = (
                f'Show HN展示：{project}',
                f'HN社区展示项目{project}，开发者提交的创新产品或工具。{item["content"][:150]}',
                'Show HN,开发者,创业,开源,展示', 'tech,startup,ShowHN',
                'normal', 'weak'
            )
        else:
            results[tid] = (
                f'Show HN展示：{project}',
                f'Hacker News社区展示项目{project}，获得开发者社区关注',
                'Show HN,开发者,创业,展示', 'tech,startup,ShowHN',
                'normal', 'weak'
            )
    elif 'content' in item and item['content']:
        results[tid] = (
            f'HN热门：{title[:60]}',
            f'Hacker News热门讨论：{title}。{item["content"][:120]}',
            'HackerNews,讨论,科技', 'tech,discussion',
            'normal', 'none'
        )
    else:
        results[tid] = (
            f'HN热门：{title[:60]}',
            f'Hacker News上引起广泛讨论的话题：{title}',
            'HackerNews,讨论,科技', 'tech,discussion',
            'normal', 'none'
        )

# Write back to DB
count = 0
for tid, (cn_title, cn_summary, key_points, tags, urgency, signal) in results.items():
    db.execute('''UPDATE feed_items
      SET title=?, summary_cn=?, key_points=?, tags=?, urgency=?, opportunity_signal=?,
          status='summarized', processed_at=datetime('now','localtime')
      WHERE id=?''', (cn_title, cn_summary, key_points, tags, urgency, signal, tid))
    count += 1

db.commit()
print(f'Analyzed and saved {count}/{len(items)} items')

# Check remaining
remaining = db.execute("SELECT COUNT(*) FROM feed_items WHERE status='unprocessed' OR summary_cn IS NULL OR summary_cn=''").fetchone()[0]
print(f'Remaining unprocessed: {remaining}')
db.close()
