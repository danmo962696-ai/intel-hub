-- Feed items for Website and People sections
-- Website: 科技资讯
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, '2026年度AI Agents发展报告', 'https://news.ycombinator.com/item', 'article', 'English', 'AI agents in 2026: comprehensive analysis', '2026年AI Agent进入大规模商用阶段，企业级Agent部署成本下降70%，开源框架成熟度超越闭源', 'AI Agent,商用化,开源,成本下降', 'tech,AI,trend', '全球', 'urgent', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')
FROM sources s WHERE s.name='Hacker News' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'YC W26 Demo Day：前10创业方向', 'https://news.ycombinator.com/item', 'article', 'English', 'YC Winter 2026 batch analysis', 'YC W26批次中AI基础设施工具占40%、气候科技占25%、生物科技工具链成为黑马', 'YC,创业,AI基建,气候科技', 'tech,startup,trend', '全球', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days')
FROM sources s WHERE s.name='Hacker News' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, '2026 Q2最具创新产品Top20', 'https://www.producthunt.com/', 'article', 'English', 'Product Hunt Q2 top products', 'AI视频编辑/自动化客服/跨境支付工具占据Q2榜单前三，独立开发者单人产品占比35%创新高', 'ProductHunt,创业,独立开发,AI', 'tech,product,trend', '全球', 'important', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='Product Hunt' LIMIT 1;

-- Website: 财经快讯
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, '中国央行2026年5月MLF操作解读', 'https://www.cls.cn/', 'news', '中文', '央行今日开展1年期MLF操作', '央行MLF利率维持2.3%不变，净投放2000亿，暗示下半年仍有降准空间', '央行,MLF,降准,货币政策', 'finance,china,policy', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='财联社' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, '美国2026年Q2 GDP初值低于预期', 'https://www.bloomberg.com/', 'news', 'English', 'US Q2 GDP preliminary reading 1.8% vs 2.3% expected', '美国Q2 GDP仅1.8%低于预期，市场对9月降息概率升至78%，美元指数应声下跌', 'GDP,美国,降息,美元', 'finance,macro,US', '全球', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='Bloomberg' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, '36氪：2026中国SaaS出海白皮书', 'https://36kr.com/', 'news', '中文', '中国SaaS出海深度调研报告', '中国SaaS产品出海东南亚和中东增速达200%，AI驱动型SaaS产品付费率远超传统工具', 'SaaS,出海,AI,东南亚,中东', 'tech,business,出海', '中国', 'important', 'strong', 'summarized', datetime('now','-4 days'), datetime('now','-4 days')
FROM sources s WHERE s.name='36氪' LIMIT 1;

-- People: 科技领袖
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Sam Altman最新访谈：AGI时间线提前到2028', 'https://x.com/sama', 'post', 'English', 'Sam Altman discusses AGI timeline acceleration', 'Sam Altman认为AGI可能在2028年实现，比此前预测提前2-3年，建议创业者尽早布局AI原生应用', 'Sam Altman,AGI,OpenAI,创业', 'tech,AI,interview', '全球', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='Sam Altman' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Andrej Karpathy：AI编程的未来不是取代而是增强', 'https://x.com/karpathy', 'post', 'English', 'Andrej Karpathy on the future of AI-assisted programming', 'Karpathy认为AI编程工具3年内将提升开发者效率10倍，但真正的创造力仍来自人类', 'Karpathy,AI编程,开发者,效率', 'tech,AI,programming', '全球', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')
FROM sources s WHERE s.name='Andrej Karpathy' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Lex Fridman对话Jensen Huang：GPU的未来十年', 'https://lexfridman.com/podcast', 'podcast', 'English', 'Lex Fridman interviews NVIDIA CEO Jensen Huang', '黄仁勋预测未来10年GPU算力再提升1000倍，AI推理成本将趋近于零，机器人将是最大赛道', '黄仁勋,GPU,AI推理,机器人,访谈', 'tech,AI,hardware', '全球', 'urgent', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days')
FROM sources s WHERE s.name='Lex Fridman Podcast' AND s.section='people' LIMIT 1;

-- People: 商业精英
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Naval Ravikant：2026年财富新范式', 'https://x.com/naval', 'post', 'English', 'Naval on new wealth creation paradigms in the AI era', 'Naval认为AI时代财富创造模式已变：杠杆从代码+媒体变为AI智能体+个人品牌，个人天花板消失', 'Naval,财富,AI,杠杆,个人品牌', 'business,wealth,AI', '全球', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')
FROM sources s WHERE s.name='Naval Ravikant' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Ray Dalio：全球债务周期进入危险阶段', 'https://www.linkedin.com/in/raydalio', 'post', 'English', 'Ray Dalio warns about global debt cycle', 'Dalio警告全球债务/GDP比率已达历史极值，建议配置黄金+比特币+新兴市场实物资产', 'Dalio,债务,黄金,比特币,风险', 'finance,macro,投资', '全球', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='Ray Dalio' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Howard Marks最新备忘录：这次真的不一样', 'https://www.oaktreecapital.com/insights/memo', 'article', 'English', 'Howard Marks memo: This Time It Is Different', 'Marks认为AI驱动的生产力提升可能真的改变了经济周期规律，但估值风险需要警惕', 'Howard Marks,AI,经济周期,估值,投资', 'finance,investing,AI', '全球', 'important', 'strong', 'summarized', datetime('now','-5 days'), datetime('now','-5 days')
FROM sources s WHERE s.name='Howard Marks Memos' AND s.section='people' LIMIT 1;

-- People: 创作者经济
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Tim Ferriss：AI工具栈2026终极指南', 'https://tim.blog/', 'blog', 'English', 'Tim Ferriss reviews his 2026 AI tool stack', 'Ferriss公开自己使用的12款AI工具，涵盖写作/研究/决策/健身，每月成本仅$200', 'Tim Ferriss,AI工具,效率,创作者', 'business,AI,tools', '全球', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')
FROM sources s WHERE s.name='Tim Ferriss' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'Alex Hormozi：2026年用户获取成本归零的方法', 'https://youtube.com/@AlexHormozi', 'video', 'English', 'How to get customers for free in 2026', 'Hormozi分享AI生成SEO内容+Reddit社区运营+TikTok短视频引流三合一零成本获客法', 'Hormozi,获客,AI,SEO,TikTok', 'business,marketing,growth', '全球', 'important', 'strong', 'summarized', datetime('now','-4 days'), datetime('now','-4 days')
FROM sources s WHERE s.name='Alex Hormozi' AND s.section='people' LIMIT 1;

INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at)
SELECT s.id, 'All-In Podcast：美国大选后的科技监管走向', 'https://www.allinpodcast.co', 'podcast', 'English', 'Post-election tech regulation outlook', 'Chamath和团队分析美国科技监管将放松，AI/加密/国防科技三赛道将迎来政策红利', 'All-In,监管,AI,加密,国防科技', 'tech,policy,investing', '全球', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')
FROM sources s WHERE s.name='All-In Podcast' AND s.section='people' LIMIT 1;
