-- Seed feed items across all 6 platforms, spanning last 7 days
-- Source IDs map: YouTube(41-55), 小红书(56-70), B站(71-85), 抖音(86-100), TikTok(101-115), 脸书(116-130)

-- YouTube
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(41, 'MKBHD评测Vision Pro 2：三大升级点', 'https://youtube.com/@mkbhd', 'video', 'English', '完整评测Apple Vision Pro 2代', 'MKBHD详细评测Vision Pro 2代，重量减轻40%，手势识别提升，价格降至$2499', 'Vision Pro2,Apple,AR,手势识别,降价', 'tech,Apple,AR', '全球', 'important', 'strong', 'summarized', datetime('now','-6 days'), datetime('now','-6 days')),
(42, 'Linus评AI PC市场：ARM架构将取代x86', 'https://youtube.com/@LinusTechTips', 'video', 'English', 'AI PC深度分析', 'ARM架构在未来3年内会主导AI PC市场，Intel必须转型', 'ARM,x86,AI PC,Intel,高通', 'tech,hardware,AI', '全球', 'important', 'strong', 'summarized', datetime('now','-5 days'), datetime('now','-5 days')),
(44, 'Graham Stephan分析2026房地产机会', 'https://youtube.com/@GrahamStephan', 'video', 'English', '房地产投资策略更新', '商业地产触底，住宅市场利率下降将刺激新一轮投资', '房地产,利率,投资,商业地产', 'finance,realestate', '北美', 'important', 'strong', 'summarized', datetime('now','-4 days'), datetime('now','-4 days')),
(46, 'Ali Abdaal新视频：AI自动化我的整个生意', 'https://youtube.com/@aliabdaal', 'video', 'English', '用AI工具自动化业务全流程', 'Ali展示如何用AI工具自动化内容创作、客服、邮件营销，节省80%时间', 'AI自动化,创作者经济,效率,工具', 'business,AI,automation', '全球', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days')),
(54, 'Two Minute Papers解读DeepSeek-V4架构', 'https://youtube.com/@TwoMinutePapers', 'video', 'English', 'DeepSeek-V4技术论文解读', 'DeepSeek V4采用全新MoE架构，训练成本仅为GPT-5的1/3，性能持平', 'DeepSeek,AI,MoE,训练成本', 'tech,AI,China', '全球', 'urgent', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')),
(52, 'Noah Kagan：2026年最被低估的10个创业方向', 'https://youtube.com/@noahkagan', 'video', 'English', '创业方向深度分析', '本地服务SaaS化、AI合规工具、银发经济平台被严重低估，进入门槛低利润高', '创业,低估市场,SaaS,银发经济', 'business,startup', '全球', 'important', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days'));

-- 小红书
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(67, 'TikTok跨境带货月入10万实操', 'https://www.xiaohongshu.com/explore', 'post', '中文', 'TikTok Shop东南亚选品到发货全流程', '东南亚TikTok带货核心：本地化选品+短视频投流+COD模式，利润30-50%', 'TikTok,跨境,东南亚,带货,COD', 'business,ecommerce', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(66, '美国关税新政应对方案', 'https://www.xiaohongshu.com/explore', 'post', '中文', '最新关税政策解读+4条应对路径', '转口越南/墨西哥建仓/独立站直邮/海外仓前置备货，4条路径成本对比', '关税,跨境,美国,转口,海外仓', 'business,trade', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(65, '蜜雪冰城东南亚扩张数据拆解', 'https://www.xiaohongshu.com/explore', 'post', '中文', '蜜雪冰城东南亚单店模型拆解', '蜜雪冰城越南单店月利润2-3万人民币，回本周期6-8个月', '蜜雪冰城,东南亚,加盟,消费出海', 'business,consumer', '中国', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')),
(68, 'AI工具精选：2026年5月最新AI变现方法汇总', 'https://www.xiaohongshu.com/explore', 'post', '中文', '整理40个AI变现案例', 'AI绘画定制/AI课程制作/AI客服外包/AI数据标注，4种方法月入2-5万', 'AI变现,副业,AI绘画,AI课程', 'tech,AI,business', '中国', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days'));

-- B站
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(71, '影视飓风：AI视频生成工具横评2026', 'https://space.bilibili.com/影视飓风', 'video', '中文', 'Sora vs Runway vs 可灵大横评', '国产AI视频工具已达国际水平，可灵3.0在中文场景超越Sora，成本仅1/5', 'AI视频,Sora,可灵,国产替代,影视', 'tech,AI,视频', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(73, '所长林超：2026下半年投资方向', 'https://space.bilibili.com/所长林超', 'video', '中文', '宏观到微观的投资框架', '低空经济+AI应用+能源转型三大主线，中国资产重估进行中', '投资,2026,低空经济,AI应用', 'finance,investing', '中国', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')),
(74, '硬核资本论：量化基金开始做空美股', 'https://space.bilibili.com/硬核资本论', 'video', '中文', '美股资金流向分析', '顶级量化基金净空头持仓创18个月新高，风格切换信号明确', '量化基金,美股,做空,资金流向', 'finance,stock', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(76, '半佛仙人：2026年别再开奶茶店了', 'https://space.bilibili.com/半佛仙人', 'video', '中文', '餐饮行业新趋势分析', '奶茶店饱和率已达87%，但社区食堂和预制菜还有3年窗口期', '餐饮,奶茶,创业,预制菜', 'business,consumer', '中国', 'important', 'strong', 'summarized', datetime('now','-4 days'), datetime('now','-4 days'));

-- 抖音
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(97, '疯狂小杨哥：海外直播带货选品逻辑', 'https://www.douyin.com/', 'video', '中文', '从深圳到迪拜的直播出海策略', '三只羊网络海外首站迪拜，中东直播带货客单价是国内3-5倍', '直播带货,出海,中东,三只羊', 'business,livecommerce', '中国', 'important', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(99, '抖音电商2026年618新规解读', 'https://www.douyin.com/', 'post', '中文', '618大促最新规则变化', '抖音618取消预售制改为现货直降，商家需调整库存策略', '618,抖音电商,规则,预售,现货', 'business,ecommerce', '中国', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days')),
(86, '参哥认知圈：2026年普通人翻身的3条路', 'https://www.douyin.com/', 'video', '中文', '经济下行期普通人怎么赚钱', 'AI工具代运营/高端家政/银发经济陪护，三个方向投入低回报高', '搞钱,副业,普通人,AI', 'business,life', '中国', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days'));

-- TikTok
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(112, 'Color Analysis滤镜TikTok全球病毒传播', 'https://www.tiktok.com/', 'video', 'English', '个人色彩分析滤镜全球病毒传播', '个人色彩分析滤镜周播放量超20亿，带动相关化妆品搜索量涨300%', 'TikTok,趋势,美妆,滤镜,色彩分析', 'trends,beauty', '全球', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')),
(104, 'TikTok Shop美区选品方法论', 'https://www.tiktok.com/@ecomking', 'video', 'English', '美区TikTok电商最新选品策略', '美区家居/美妆/宠物三大类目增速最快，30美金以下冲动消费品转化率最高', 'TikTokShop,选品,美区,电商', 'business,ecommerce', '北美', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days')),
(108, '磁性积木玩具Amazon日出千单', 'https://www.tiktok.com/@amazonfinds', 'video', 'English', '亚马逊最新爆品分析', '磁性积木玩具TikTok病毒视频带动亚马逊搜索量暴增，1688拿货价$2售价$19.99', '亚马逊,选品,爆品,套利,1688', 'business,ecommerce', '北美', 'urgent', 'strong', 'summarized', datetime('now','-1 days'), datetime('now','-1 days'));

-- 脸书
INSERT INTO feed_items (source_id, title, url, type, original_language, original_content, summary_cn, key_points, tags, region, urgency, opportunity_signal, status, collected_at, processed_at) VALUES
(116, 'Facebook Shop跨境功能更新：支持人民币结算', 'https://www.facebook.com/business/news', 'post', 'English', 'Facebook Shop新增跨境支付和多币种结算', 'Facebook Shop开放亚洲卖家入驻，支持人民币结算，手续费降至2.9%', 'Facebook,跨境,支付,人民币', 'business,ecommerce', '全球', 'important', 'strong', 'summarized', datetime('now','-3 days'), datetime('now','-3 days')),
(124, 'AI生成Review站：联盟营销新玩法', 'https://www.facebook.com/groups/affiliatemarketing', 'post', 'English', '用AI批量生成产品评测站的方法', 'AI写Review+自动SEO+Amazon联盟，单人可管理50个niche站', '联盟营销,AI,SEO,被动收入', 'business,affiliate,AI', '全球', 'important', 'strong', 'summarized', datetime('now','-2 days'), datetime('now','-2 days')),
(130, '义乌到墨西哥跨境物流专线时效对比', 'https://www.facebook.com/groups/crossbordertrade', 'post', 'English', '中国到墨西哥物流方案对比', '海运28天vs空运7天vs美墨陆运12天，成本分别为$0.5/$3/$1.2每公斤', '跨境物流,墨西哥,义乌,专线', 'business,logistics', '全球', 'important', 'strong', 'summarized', datetime('now','-4 days'), datetime('now','-4 days')),
(119, 'Dropshipping 2026: 零库存电商新机会', 'https://www.facebook.com/groups/dropshipping', 'post', 'English', '2026年一件代发新趋势', '美国本土仓储+中国供应链联动模式，7天到货，退货率低于5%', 'dropshipping,电商,供应链,零库存', 'business,ecommerce', '全球', 'important', 'weak', 'summarized', datetime('now','-5 days'), datetime('now','-5 days'));
