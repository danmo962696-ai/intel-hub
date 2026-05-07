-- Add 10 new mainstream software platforms
INSERT INTO platforms (name, icon, type, region, description, section) VALUES
('X (Twitter)', '🐦', 'social', '全球', '全球实时信息流，科技/金融/创投圈核心讨论场', 'platform'),
('LinkedIn', '💼', 'social', '全球', '全球最大职业社交平台，商业领袖/企业高管直接发声', 'platform'),
('Instagram', '📷', 'social', '全球', '视觉化商业趋势发现，DTC品牌/消费品风向标', 'platform'),
('Reddit', '🤖', 'social', '全球', '海量垂直社区(Subreddits)，niche信息差富矿', 'platform'),
('Discord', '🎮', 'social', '全球', '私密社区讨论，alpha leak/早期项目信号', 'platform'),
('Telegram', '📨', 'social', '全球', '加密/出海/独立开发者私密群组，信息差源头', 'platform'),
('微博', '🔴', 'social', '中国', '中国实时热搜/舆情/政策风向标', 'platform'),
('知乎', '💡', 'social', '中国', '中国高质量深度问答，行业从业者真知灼见', 'platform'),
('快手', '🎥', 'video', '中国', '中国下沉市场消费趋势/直播电商新玩法', 'platform'),
('Spotify/Apple播客', '🎙️', 'podcast', '全球', '全球顶级播客聚合，长深度访谈/行业分析', 'platform');

-- Sources for X/Twitter
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(14, 'Elon Musk', 'https://x.com/elonmusk', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Sam Altman', 'https://x.com/sama', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Andrej Karpathy', 'https://x.com/karpathy', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Yann LeCun', 'https://x.com/ylecun', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Balaji Srinivasan', 'https://x.com/balajis', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Naval Ravikant', 'https://x.com/naval', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Marc Andreessen', 'https://x.com/pmarca', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Paul Graham', 'https://x.com/paulg', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Chamath Palihapitiya', 'https://x.com/chamath', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Cathie Wood', 'https://x.com/cathiedwood', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Bill Ackman', 'https://x.com/billackman', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Patrick Collison', 'https://x.com/patrickc', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Sahil Lavingia', 'https://x.com/shl', 'social', 'tech', 'English', '全球', 'medium', 'active', 'platform'),
(14, 'Pieter Levels', 'https://x.com/levelsio', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(14, 'Nat Friedman', 'https://x.com/natfriedman', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform');

-- Sources for LinkedIn
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(15, 'Satya Nadella (Microsoft)', 'https://www.linkedin.com/in/satyanadella', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(15, 'Ryan Roslansky (LinkedIn CEO)', 'https://www.linkedin.com/in/ryanroslansky', 'social', 'tech', 'English', '全球', 'medium', 'active', 'platform'),
(15, 'McKinsey Insights', 'https://www.linkedin.com/company/mckinsey', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, 'Harvard Business Review', 'https://www.linkedin.com/company/harvard-business-review', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, 'World Economic Forum', 'https://www.linkedin.com/company/world-economic-forum', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, 'Goldman Sachs', 'https://www.linkedin.com/company/goldman-sachs', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, 'BlackRock', 'https://www.linkedin.com/company/blackrock', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, 'a16z', 'https://www.linkedin.com/company/a16z', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(15, 'Sequoia Capital', 'https://www.linkedin.com/company/sequoia-capital', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(15, '沈南鹏 (Neil Shen)', 'https://www.linkedin.com/in/neil-shen', 'social', 'business', '中文', '中国', 'high', 'active', 'platform');

-- Sources for Reddit
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(17, 'r/wallstreetbets', 'https://www.reddit.com/r/wallstreetbets', 'social', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/investing', 'https://www.reddit.com/r/investing', 'social', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/stocks', 'https://www.reddit.com/r/stocks', 'social', 'finance', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/entrepreneur', 'https://www.reddit.com/r/entrepreneur', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/sidehustle', 'https://www.reddit.com/r/sidehustle', 'social', 'business', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/juststart', 'https://www.reddit.com/r/juststart', 'social', 'business', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/smallbusiness', 'https://www.reddit.com/r/smallbusiness', 'social', 'business', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/financialindependence', 'https://www.reddit.com/r/financialindependence', 'social', 'finance', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/cryptocurrency', 'https://www.reddit.com/r/cryptocurrency', 'social', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/machinelearning', 'https://www.reddit.com/r/machinelearning', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/singularity', 'https://www.reddit.com/r/singularity', 'social', 'tech', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/localllama', 'https://www.reddit.com/r/localllama', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(17, 'r/amazonfba', 'https://www.reddit.com/r/amazonfba', 'social', 'business', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/dropship', 'https://www.reddit.com/r/dropship', 'social', 'business', 'English', '全球', 'medium', 'active', 'platform'),
(17, 'r/saas', 'https://www.reddit.com/r/saas', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform');

-- Sources for Telegram (渠道/群组)
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(19, 'Crypto Inner Circle', 'https://t.me/cryptoinnercircle', 'social', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(19, 'Quantitative Analytics', 'https://t.me/quantitativeanalytics', 'social', 'finance', 'English', '全球', 'medium', 'active', 'platform'),
(19, 'AI News Daily', 'https://t.me/ainewsdaily', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(19, '出海独立开发者', 'https://t.me/indiehackers_cn', 'social', 'tech', '中文', '中国', 'high', 'active', 'platform'),
(19, '跨境卖家情报站', 'https://t.me/crossborder_ecom', 'social', 'business', '中文', '中国', 'high', 'active', 'platform'),
(19, 'Web3 Daily', 'https://t.me/web3daily', 'social', 'tech', 'English', '全球', 'medium', 'active', 'platform'),
(19, 'SaaS Founders', 'https://t.me/saasfounders', 'social', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(19, 'Stock Market Alerts', 'https://t.me/stockmarketalerts', 'social', 'finance', 'English', '全球', 'medium', 'active', 'platform');

-- Sources for 微博
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(20, '财联社APP', 'https://weibo.com/cailianpress', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(20, '华尔街见闻', 'https://weibo.com/wallstreetcn', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(20, '新浪财经', 'https://weibo.com/sinafinance', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(20, '36氪', 'https://weibo.com/36kr', 'social', 'tech', '中文', '中国', 'high', 'active', 'platform'),
(20, '每日经济新闻', 'https://weibo.com/mrjjxw', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(20, '第一财经日报', 'https://weibo.com/yicairibao', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(20, '澎湃新闻', 'https://weibo.com/thepaper', 'social', 'news', '中文', '中国', 'high', 'active', 'platform'),
(20, '中国经营报', 'https://weibo.com/cbnews', 'social', 'business', '中文', '中国', 'medium', 'active', 'platform'),
(20, '界面新闻', 'https://weibo.com/jiemian', 'social', 'news', '中文', '中国', 'high', 'active', 'platform'),
(20, '蓝鲸财经', 'https://weibo.com/lanjingcaijing', 'social', 'finance', '中文', '中国', 'medium', 'active', 'platform');

-- Sources for 知乎
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(21, '知乎 投资话题', 'https://www.zhihu.com/topic/19551235', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 人工智能话题', 'https://www.zhihu.com/topic/19552521', 'social', 'tech', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 创业话题', 'https://www.zhihu.com/topic/19557436', 'social', 'business', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 跨境电商话题', 'https://www.zhihu.com/topic/20049458', 'social', 'business', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 商业分析话题', 'https://www.zhihu.com/topic/19768779', 'social', 'business', '中文', '中国', 'medium', 'active', 'platform'),
(21, '知乎 宏观经济话题', 'https://www.zhihu.com/topic/19656261', 'social', 'finance', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 副业话题', 'https://www.zhihu.com/topic/20174956', 'social', 'business', '中文', '中国', 'high', 'active', 'platform'),
(21, '知乎 Fintech话题', 'https://www.zhihu.com/topic/20034658', 'social', 'finance', '中文', '中国', 'medium', 'active', 'platform');

-- Sources for Spotify/Apple播客
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(23, 'Acquired Podcast', 'https://www.acquired.fm', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'All-In Podcast', 'https://www.allinpodcast.co', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'Lex Fridman Podcast', 'https://lexfridman.com/podcast', 'podcast', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(23, 'The Tim Ferriss Show', 'https://tim.blog/podcast', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'My First Million', 'https://www.mfmpod.com', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'How I Built This (NPR)', 'https://www.npr.org/series/490248027/how-i-built-this', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'a16z Podcast', 'https://a16z.com/podcast/', 'podcast', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(23, 'Invest Like the Best', 'https://www.joincolossus.com', 'podcast', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(23, 'Odd Lots (Bloomberg)', 'https://www.bloomberg.com/oddlots', 'podcast', 'finance', 'English', '全球', 'high', 'active', 'platform'),
(23, 'Masters in Business (Bloomberg)', 'https://www.bloomberg.com/podcasts/series/masters-in-business', 'podcast', 'finance', 'English', '全球', 'medium', 'active', 'platform'),
(23, 'The Prof G Pod (Scott Galloway)', 'https://www.profgmedia.com/podcasts', 'podcast', 'business', 'English', '全球', 'high', 'active', 'platform'),
(23, 'No Priors (Elad Gil)', 'https://www.nopriors.com', 'podcast', 'tech', 'English', '全球', 'high', 'active', 'platform'),
(23, '二十世纪 (China Tech)', 'https://www.xiaoyuzhoufm.com', 'podcast', 'tech', '中文', '中国', 'high', 'active', 'platform'),
(23, '硅谷101', 'https://www.xiaoyuzhoufm.com/podcast/5f0a4e4a7b35c09a6d0c0e01', 'podcast', 'tech', '中文', '中国', 'high', 'active', 'platform'),
(23, '创业内幕 (GGV)', 'https://www.xiaoyuzhoufm.com/podcast/5e7b4c1d418a84a046c6e6b2', 'podcast', 'business', '中文', '中国', 'high', 'active', 'platform');
