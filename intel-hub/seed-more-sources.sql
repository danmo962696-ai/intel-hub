-- Round 3: Money-making, China finance, cross-border intelligence sources

-- === WEBSITE: 财经快讯 (platform_id=8) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(8, 'Caixin Global', 'https://www.caixinglobal.com', 'website', 'finance', 'English', '中国', 'high', 'active', 'website'),
(8, 'This Week in Fintech China', 'https://www.thisweekinfintech.com/', 'website', 'finance', 'English', '中国', 'high', 'active', 'website'),
(8, 'AInvest', 'https://www.ainvest.com/news', 'website', 'finance', 'English', '全球', 'medium', 'active', 'website'),
(8, 'PaySpace Magazine', 'https://payspacemagazine.com', 'website', 'finance', 'English', '全球', 'medium', 'active', 'website'),
(8, '新浪财经', 'https://finance.sina.com.cn', 'RSS', 'finance', '中文', '中国', 'high', 'active', 'website'),
(8, 'Fintech News CN', 'http://www.fintechnews.cn', 'website', 'finance', 'English', '中国', 'medium', 'active', 'website');

-- === WEBSITE: 科技资讯 (platform_id=7) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(7, 'The Information', 'https://www.theinformation.com', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'Rest of World', 'https://restofworld.org', 'website', 'tech', 'English', '全球', 'medium', 'active', 'website');

-- === WEBSITE: 创业社区 (platform_id=9) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(9, 'Venture Radar', 'https://ventureradar.substack.com', 'blog', 'community', 'English', '全球', 'high', 'active', 'website'),
(9, 'Information Arbitrage', 'https://informationarbitrage.substack.com', 'blog', 'community', 'English', '全球', 'high', 'active', 'website'),
(9, 'The Hustlers Playbook', 'https://liamdixononline.substack.com', 'blog', 'community', 'English', '全球', 'medium', 'active', 'website'),
(9, 'Money Machine (VAULT)', 'https://getvault.substack.com', 'blog', 'community', 'English', '全球', 'high', 'active', 'website');

-- === WEBSITE: 独立博客 (platform_id=10) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(10, 'XTransfer Blog', 'https://www.xtransfer.com/global/news-and-blog', 'blog', 'blog', 'English', '中国', 'high', 'active', 'website'),
(10, 'GoAura Blog', 'https://goaura.com/blog', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website'),
(10, 'LearnEcom', 'https://www.learnecom.net', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website'),
(10, 'Kanguru Academy', 'https://kanguruacademy.substack.com', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website');

-- === PEOPLE: 科技领袖 (platform_id=11) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(11, 'Sam Altman Blog', 'https://blog.samaltman.com', 'blog', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Nat Friedman (AI Grant)', 'https://nat.org', 'website', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Emad Mostaque (Stability)', 'https://x.com/emostaque', 'social', 'tech-leader', 'English', '全球', 'medium', 'active', 'people'),
(11, 'Aravind Srinivas (Perplexity)', 'https://x.com/aravsrinivas', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people');

-- === PEOPLE: 商业精英 (platform_id=12) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(12, 'Stanley Druckenmiller', 'https://www.duquesnefamilyoffice.com', 'website', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Bill Ackman (Pershing)', 'https://x.com/billackman', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Paul Graham (Y Combinator)', 'https://x.com/paulg', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Patrick Collison (Stripe)', 'https://x.com/patrickc', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'The YEET (Flow/Option Intel)', 'https://theyeet.substack.com', 'blog', 'business-elite', 'English', '全球', 'high', 'active', 'people');

-- === PEOPLE: 创作者经济 (platform_id=13) ===
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(13, 'Pieter Levels (Nomad List)', 'https://x.com/levelsio', 'social', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Sahil Lavingia (Gumroad)', 'https://x.com/shl', 'social', 'creator', 'English', '全球', 'medium', 'active', 'people'),
(13, 'Lenny Rachitsky (Newsletter)', 'https://www.lennysnewsletter.com', 'blog', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'David Senra (Founders)', 'https://founderspodcast.com', 'podcast', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'My First Million Podcast', 'https://www.mfmpod.com', 'podcast', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Acquired Podcast', 'https://www.acquired.fm', 'podcast', 'creator', 'English', '全球', 'high', 'active', 'people');

-- Update source counts
UPDATE platforms SET source_count=(SELECT COUNT(*) FROM sources WHERE platform_id=platforms.id);
