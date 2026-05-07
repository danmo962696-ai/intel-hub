-- Seed Website Sources (platforms 7-10)
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(7, 'Hacker News', 'https://news.ycombinator.com', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'Product Hunt', 'https://www.producthunt.com', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'GitHub Trending', 'https://github.com/trending', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'TechCrunch', 'https://techcrunch.com', 'RSS', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'The Verge', 'https://www.theverge.com', 'RSS', 'tech', 'English', '全球', 'medium', 'active', 'website'),
(7, 'Ars Technica', 'https://arstechnica.com', 'RSS', 'tech', 'English', '全球', 'medium', 'active', 'website'),
(7, 'The Information', 'https://www.theinformation.com', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'Stratechery', 'https://stratechery.com', 'website', 'tech', 'English', '全球', 'high', 'active', 'website'),
(7, 'MIT Tech Review', 'https://www.technologyreview.com', 'RSS', 'tech', 'English', '全球', 'medium', 'active', 'website'),
(7, 'Wired', 'https://www.wired.com', 'RSS', 'tech', 'English', '全球', 'medium', 'active', 'website');

INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(8, '36氪', 'https://36kr.com', 'website', 'finance', '中文', '中国', 'high', 'active', 'website'),
(8, '财联社', 'https://www.cls.cn', 'website', 'finance', '中文', '中国', 'high', 'active', 'website'),
(8, '华尔街见闻', 'https://wallstreetcn.com', 'website', 'finance', '中文', '中国', 'high', 'active', 'website'),
(8, 'Bloomberg', 'https://www.bloomberg.com', 'RSS', 'finance', 'English', '全球', 'high', 'active', 'website'),
(8, 'Reuters', 'https://www.reuters.com', 'RSS', 'finance', 'English', '全球', 'medium', 'active', 'website'),
(8, 'CNBC', 'https://www.cnbc.com', 'RSS', 'finance', 'English', '全球', 'medium', 'active', 'website'),
(8, 'Financial Times', 'https://www.ft.com', 'RSS', 'finance', 'English', '全球', 'high', 'active', 'website'),
(8, 'The Economist', 'https://www.economist.com', 'RSS', 'finance', 'English', '全球', 'medium', 'active', 'website');

INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(9, 'Reddit r/entrepreneur', 'https://www.reddit.com/r/entrepreneur', 'social', 'community', 'English', '全球', 'medium', 'active', 'website'),
(9, 'Reddit r/sidehustle', 'https://www.reddit.com/r/sidehustle', 'social', 'community', 'English', '全球', 'medium', 'active', 'website'),
(9, 'Reddit r/juststart', 'https://www.reddit.com/r/juststart', 'social', 'community', 'English', '全球', 'medium', 'active', 'website'),
(9, 'IndieHackers', 'https://www.indiehackers.com', 'website', 'community', 'English', '全球', 'high', 'active', 'website'),
(9, 'V2EX', 'https://www.v2ex.com', 'website', 'community', '中文', '中国', 'medium', 'active', 'website');

INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(10, 'Paul Graham Blog', 'https://paulgraham.com/articles.html', 'blog', 'blog', 'English', '全球', 'high', 'active', 'website'),
(10, 'Sam Altman Blog', 'https://blog.samaltman.com', 'blog', 'blog', 'English', '全球', 'high', 'active', 'website'),
(10, 'Gwern', 'https://gwern.net', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website'),
(10, 'Slate Star Codex', 'https://slatestarcodex.com', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website'),
(10, 'Wait But Why', 'https://waitbutwhy.com', 'blog', 'blog', 'English', '全球', 'medium', 'active', 'website'),
(10, 'Caoz的梦呓', 'https://mp.weixin.qq.com/s/caoz', 'blog', 'blog', '中文', '中国', 'medium', 'active', 'website');

-- Seed People Sources (platforms 11-13)
INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(11, 'Sam Altman', 'https://x.com/sama', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Elon Musk', 'https://x.com/elonmusk', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Jensen Huang (NVIDIA)', 'https://nvidianews.nvidia.com', 'website', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Demis Hassabis', 'https://x.com/demishassabis', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Yann LeCun', 'https://x.com/ylecun', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'Andrej Karpathy', 'https://x.com/karpathy', 'social', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, '李开复', 'https://x.com/kaifulee', 'social', 'tech-leader', '中文', '中国', 'high', 'active', 'people'),
(11, 'Lex Fridman Podcast', 'https://lexfridman.com/podcast', 'podcast', 'tech-leader', 'English', '全球', 'high', 'active', 'people'),
(11, 'All-In Podcast', 'https://www.allinpodcast.co', 'podcast', 'tech-leader', 'English', '全球', 'high', 'active', 'people');

INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(12, 'Naval Ravikant', 'https://x.com/naval', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Ray Dalio', 'https://www.linkedin.com/in/raydalio', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Cathie Wood (ARK)', 'https://ark-invest.com', 'website', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, 'Howard Marks Memos', 'https://www.oaktreecapital.com/insights/memo', 'blog', 'business-elite', 'English', '全球', 'high', 'active', 'people'),
(12, '沈南鹏 (红杉)', 'https://www.sequoiacap.com/china', 'website', 'business-elite', '中文', '中国', 'high', 'active', 'people'),
(12, '张磊 (高瓴)', 'https://www.hillhousecap.com', 'website', 'business-elite', '中文', '中国', 'high', 'active', 'people'),
(12, '段永平', 'https://www.gurufocus.com/guru/duanyongping', 'website', 'business-elite', '中文', '中国', 'medium', 'active', 'people'),
(12, 'Marc Andreessen', 'https://x.com/pmarca', 'social', 'business-elite', 'English', '全球', 'high', 'active', 'people');

INSERT INTO sources (platform_id, name, url, type, category, language, region, priority, status, section) VALUES
(13, 'MKBHD', 'https://youtube.com/@mkbhd', 'video', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Linus Tech Tips', 'https://youtube.com/@LinusTechTips', 'video', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Ali Abdaal', 'https://youtube.com/@aliabdaal', 'video', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Tim Ferriss', 'https://tim.blog', 'blog', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, 'Graham Stephan', 'https://youtube.com/@GrahamStephan', 'video', 'creator', 'English', '全球', 'medium', 'active', 'people'),
(13, 'Alex Hormozi', 'https://youtube.com/@AlexHormozi', 'video', 'creator', 'English', '全球', 'high', 'active', 'people'),
(13, '半佛仙人', 'https://space.bilibili.com/半佛仙人', 'video', 'creator', '中文', '中国', 'high', 'active', 'people'),
(13, '所长林超', 'https://space.bilibili.com/所长林超', 'video', 'creator', '中文', '中国', 'high', 'active', 'people'),
(13, '影视飓风', 'https://space.bilibili.com/影视飓风', 'video', 'creator', '中文', '中国', 'high', 'active', 'people'),
(13, 'Two Minute Papers', 'https://youtube.com/@TwoMinutePapers', 'video', 'creator', 'English', '全球', 'medium', 'active', 'people');
