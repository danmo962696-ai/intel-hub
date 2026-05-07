-- Fix garbled platform names (GBK-encoded, need UTF-8)
UPDATE platforms SET name='科技资讯', description='Hacker News/Product Hunt/GitHub Trending 等科技资讯聚合' WHERE id=7;
UPDATE platforms SET name='财经快讯', description='财联社/36氪/Bloomberg/投资资讯 等财经快讯' WHERE id=8;
UPDATE platforms SET name='创业社区', description='Reddit/IndieHackers/V2EX 等创业社区讨论' WHERE id=9;
UPDATE platforms SET name='独立博客', description='独立博客/Newsletter/行业深度分析' WHERE id=10;
UPDATE platforms SET name='科技领袖', description='科技领域一线精英 · 创始人 · CTO · AI研究者' WHERE id=11;
UPDATE platforms SET name='商业精英', description='商业领袖 · 投资人 · 策略分析师 · 经济学家' WHERE id=12;
UPDATE platforms SET name='创作者经济', description='YouTuber · 博主 · 播客主 · 自媒体人 · 行业KOL' WHERE id=13;
