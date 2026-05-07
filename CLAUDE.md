# Claude Code 能力全景图 — Auto-Loaded Reference

本文件在每次会话启动时自动加载，包含所有 MCP、插件、技能、工具、能力边界。对话删除后仍存在。

## 零、自动备份规则 [最高优先级]

修改以下任何文件后，**立即执行**备份同步：

| 文件 | 备份位置 |
|------|----------|
| ~/.claude.json | cc-test/备份/.claude.json |
| ~/.claude/settings.json | cc-test/备份/settings.json |
| ~/.claude/plugins/installed_plugins.json | cc-test/备份/installed_plugins.json |
| ~/.claude/plugins/known_marketplaces.json | cc-test/备份/known_marketplaces.json |

同步命令: bash cc-test/备份/同步备份.sh

崩溃恢复: 删掉损坏文件 → 把备份/文件复制回原位置 → 重启
或: bash cc-test/备份/恢复.sh


## 一、Python 路径修正

Windows Store `python3` 是空壳，必须使用：
```
C:/Users/Administrator/AppData/Local/Programs/Python/Python312/python.exe
```
~/.bashrc 中已设 alias: `python3="...Python312/python.exe"`

## 二、MCP 服务器 (7个)

| 名称 | 命令 | 用途 |
|------|------|------|
| github | `npx -y @modelcontextprotocol/server-github@2025.4.8` | GitHub 仓库/PR/Issue/文件操作 |
| context7 | `npx -y @upstash/context7-mcp@2.1.4` | 实时编程库/框架文档查询 |
| playwright | `npx -y @playwright/mcp@0.0.69 --extension` | 浏览器自动化全能力 |
| memory | `npx -y @modelcontextprotocol/server-memory@2026.1.26` | 知识图谱持久化存储 |
| sequential-thinking | `npx -y @modelcontextprotocol/server-sequential-thinking@2025.12.18` | 多步骤结构化推理 |
| exa | `https://mcp.exa.ai/mcp` (HTTP) | 网页搜索+完整内容抓取 |
| sqlite | `cmd /c npx -y mcp-server-sqlite-npx C:\Users\Administrator\Desktop\cc-test\data.db` | 本地 SQLite 数据库 |

## 三、插件 (22个)

### everything-claude-code (1)
- everything-claude-code@everything-claude-code v2.0.0-rc.1 — 48 agents, 182 skills, 68 legacy commands

### trailofbits (15)
ask-questions-if-underspecified, audit-context-building, building-secure-contracts, burpsuite-project-parser, claude-in-chrome-troubleshooting, constant-time-analysis, culture-index, debug-buttercup, devcontainer-setup, differential-review, dwarf-expert, entry-point-analyzer, firebase-apk-scanner, gh-cli, mutation-testing, variant-analysis

### anthropic-agent-skills (3)
claude-api, document-skills, example-skills

### 独立 (3)
- caveman@caveman — 超压缩通讯模式 (钩子: SessionStart, UserPromptSubmit)
- andrej-karpathy-skills@andrej-karpathy-skills — LLM 编码最佳实践

## 四、用户技能 (~/.claude/skills/ — 15个)

deep-think, diagnose, grill-me, grill-with-docs, improve-codebase-architecture, prototype, tdd, to-issues, to-prd, triage, write-a-skill, zoom-out, quick-start, skill-creator, ui-preview

## 五、npm 已安装

### 本地 (cc-test/)
- tesseract.js@7.0.0 — OCR 100+语言
- playwright-extra@4.3.6 — Playwright 反检测 (Node.js)
- puppeteer-extra-plugin-stealth@2.11.2 — 浏览器指纹隐藏

### 全局
- @playwright/mcp@0.0.73, @upstash/context7-mcp@2.2.4, mcp-server-sqlite-npx@0.8.0

## 六、Python 已安装 (Python 3.12)

- openai-whisper@20250625 — 语音→文字 (99语言)
- faster-whisper@1.2.1 — 轻量 Whisper (CTranslate2)
- playwright-stealth@2.0.3 — Playwright 反检测 (Python)
- numbers-parser@4.18.3 — Apple Numbers 读写
- msoffcrypto-tool@6.0.0 — 加密 Office 文档解密

## 七、Scoop 已安装

- ffmpeg@8.1.1 — 视频帧提取/转码/音频分离
- qpdf@12.3.2 — 加密 PDF 解密
- go@1.26.2 — Go 编译器

## 八、能力矩阵

### 图片 — 近乎完全
- 读取: PNG/JPG/GIF/WEBP/SVG
- OCR: tesseract.js 100+语言
- 截图分析: Playwright browser_snapshot
- 不可: 医学影像 DICOM

### 视频 — 大部分
- 帧提取: ffmpeg 任意时间戳
- 音频转录: Whisper 99语言 → 文字
- 硬字幕: ffmpeg + tesseract OCR
- 不可: 实时直播流, AI场景理解(需VLM API), 视频编辑

### 链接 — 近乎完全
- 公开URL: WebFetch + Exa 完整抓取
- JS渲染: Playwright browser_navigate
- 认证页面: Playwright 手动登录 + session 复用
- 不可: 付费墙内容

### 网页 — 90%
- 全浏览器操作: 导航/点击/填表/截图
- 反指纹: playwright-stealth (Python) + playwright-extra (Node.js)
- JS执行: browser_evaluate
- 不可: 企业级反爬(Akamai/DataDome需住宅代理), 跨域iframe, WebRTC

### 文档和表格 — 近乎完全
- PDF/docx/xlsx/pptx/csv/tsv/sqlite — 全支持
- Apple Numbers: numbers-parser 读写
- 加密文档: qpdf(PDF) + msoffcrypto-tool(Office)
- 70家公司设计规范: design-md-reference/
- 不可: Apple Pages/Keynote 原生格式 (ONLYOFFICE可转)

## 九、配置文件位置

| 文件 | 路径 | 用途 |
|------|------|------|
| MCP 服务器 | `~/.claude.json` | mcpServers 字段 |
| 全局设置 | `~/.claude/settings.json` | 权限/钩子 |
| 插件安装 | `~/.claude/plugins/installed_plugins.json` | 插件注册 |
| 市场注册 | `~/.claude/plugins/known_marketplaces.json` | 市场源 |
| 用户技能 | `~/.claude/skills/` | Skills 目录 |
| 记忆系统 | `~/.claude/projects/c--Users-Administrator-Desktop-cc-test/memory/` | 持久记忆 |
| 项目备份 | `C:\Users\Administrator\Desktop\cc-test\backup\` | 恢复用备份 |

## 十、恢复流程

1. 打开项目目录: `C:\Users\Administrator\Desktop\cc-test`
2. CLAUDE.md 自动加载，Claude Code 读取全部能力
3. 需要恢复配置时: 读 `backup/` 目录中的备份文件
