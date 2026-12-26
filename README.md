# 马督工（马前卒）思维操作系统

> 以《睡前消息》文字稿为主、知乎同类事件回答为补充的观点检索与分析框架。

[![Nuwa](https://img.shields.io/badge/Built%20with-Nuwa%20Engine-ff6b6b)](#)
[![Research Depth](https://img.shields.io/badge/Primary-Sleeping%20News%20Transcripts-success)](#)
[![License](https://img.shields.io/badge/License-MIT-yellow)](#)

---

## 📖 简介

先检索《睡前消息》对同一事件或同类机制的既有观点，再用节目方法分析新事件。`马前卒official` 知乎回答只补充节目未充分覆盖的相似案例；该账号是节目组专用号，不自动等同于任冲昊个人原话。实际语料覆盖范围以 `bedtime-transcript-index.json` 和 `references/research/17-full-corpus-digest.md` 为准。

文字稿目录：<https://bedtime.blog/transcripts?channel=ShuiQianXiaoXi>

> 这不是角色扮演，是思维框架的转移。

---

## 🧠 核心能力

### 节目主方法

| # | 方法 | 一句话 |
|---|------|--------|
| 1 | **合理诉求排序** | 多方都可能有道理，但有限资源要求明确优先级。 |
| 2 | **效率公平边界** | 找出何处应允许市场试错，何处必须提供公共底线。 |
| 3 | **背景资料先行** | 严肃批判先交代进步、制度功能和历史条件。 |
| 4 | **物质制度解释** | 查生产率、财政、人口、地理、产业链和激励。 |
| 5 | **全生命周期成本** | 建设、运营、维护、转型和退出分别算账。 |
| 6 | **政策二阶效应** | 检查套利、抢数据、风险转移和后任成本。 |
| 7 | **标准品与专业劳动** | 可规模压价的产品，不等于可同样压价的人力。 |
| 8 | **人均与存量增量** | 不让宏大总量遮蔽个人处境和长期负担。 |
| 9 | **可执行替代方案** | 写清主体、资金、补偿、指标和过渡。 |

### 证据顺序

1. 同一事件的《睡前消息》文字稿。
2. 机制相似的节目及更晚回顾期。
3. 个人署名知乎回答，仅补充相似事件观点。
4. 节目未直接覆盖的当下热点，`马前卒official` 对同一事件的直接回答可优先于旧节目机制类比，但必须标为官方账号回应；若节目随后发布了更晚的直接回应，以更晚节目为准。
5. 其他 `马前卒official` 节目组账号回答，仅在节目没有直接材料时补充相似机制。
6. 当前一手数据，用于时效校正。

### 表达 DNA

- **归因清楚**：区分节目明确观点、框架推演和助手补充。
- **期号可查**：观点附期号、日期和文稿链接。
- **订正优先**：检查每页事实订正与待核对项。
- **节目为主**：知乎不能覆盖更完整或更新的节目观点。

---

## 🔬 调研深度

### 现有分段资料

| 文件 | 覆盖期数 |
|------|---------|
| `07-episodes-001-110.md` | 试播期 + 第 1-110 期 |
| `08-episodes-101-200.md` | 第 101-200 集 |
| `09-episodes-201-400.md` | 第 201-400 期 |
| `10-episodes-401-600.md` | 第 401-600 期 |
| `12-episodes-601-900.md` | 第 601-900 期 |
| `13-episodes-901-1100.md` | 第 901-1100 期 |

### 资料索引

| 文件 | 维度 |
|------|------|
| `01-writings.md` | 文字作品（《大目标》《临高启明》、公众号等） |
| `02-conversations.md` | 对话与即兴（播客访谈） |
| `03-expression-dna.md` | 表达 DNA 深度分析 |
| `04-external-views.md` | 外界评价与争议 |
| `05-decisions.md` | 关键决策记录 |
| `06-timeline.md` | 完整时间线（1981 至今） |
| `14-zhihu-answers.md` | 知乎账号边界与相似事件补充观点 |
| `15-transcript-framework.md` | 文字稿检索规则、节目方法论与跨期观点索引 |
| `16-coverage-matrix.md` | 合理终点定义、主题覆盖矩阵与检索回归场景 |
| `17-full-corpus-digest.md` | 文稿的离线召回摘要 |
| `18-zhihu-official-corpus.md` | 官方账号回答的语料范围、检索和归因边界 |
| `19-zhihu-liked-answers.md` | 官方账号公开赞同过的第三方回答、查找方式与引用边界 |

> 实际语料覆盖范围以 `bedtime-transcript-index.json` 和 `references/research/17-full-corpus-digest.md` 为准；所有现实数据仍需在使用时核验。

---

## 🚀 安装与使用

### 获取文件

首次使用请获取整个仓库，而不是只打开或复制 `SKILL.md`。本技能的离线索引、文稿摘要、节目全文、知乎回答、检索脚本和原始 HTML 备份都在仓库的附属路径中；某些平台仍可能只自动挂载 `SKILL.md` 和 `SOUL.md`，这时技能会按 `SKILL.md` 中的 Raw/在线降级规则运行。

```bash
# 方式一：git clone（推荐）
git clone https://github.com/kimioldlee/my-maqianzu.git

# 方式二：npx（可能不保留大文件或目录，不推荐）
npx degit kimioldlee/my-maqianzu madugong-perspective

# 方式三：下载 ZIP
curl -LO https://github.com/kimioldlee/my-maqianzu/archive/refs/heads/main.zip
```

仓库为私有时，`git clone`、下载 ZIP 和 GitHub Raw 都要求当前 GitHub 账号或访问令牌拥有该仓库权限。若 AI 平台只加载 `SKILL.md`，却没有挂载附属目录，也无法在未认证条件下用 Raw 链接读取私有语料；应将完整克隆目录作为本地项目打开。

### 低上下文本地检索

本地语料不需要每次全部读入模型。首轮使用边界检索器的紧凑预算（limit 3 / 6 / 4000），只返回命中行附近的证据片段：

```powershell
cd my-maqianzu
node scripts/search_bedtime_transcripts.mjs . "事件词,机制词" 3 --context-lines 6 --max-chars 4000 --json
```

它也接受 `work\BedtimeNews-Transcripts` 或 `contents\ShuiQianXiaoXi` 作为路径。先看片段和行号，再按需要回读单篇原文；只有明确使用 `--full` 时才返回候选全文。完整规则见 [`LOCAL_RETRIEVAL.md`](LOCAL_RETRIEVAL.md)，首轮预算与轮次上限见 [`SKILL.md`](SKILL.md) 的「低上下文执行规范」。

### 公开赞同过的知乎回答

[点赞索引](work/ZhihuLiked-Answers/records.jsonl)保存原作者、回答链接、官方账号的公开赞同时间和标题主题。写稿时先看节目和官方账号发布的回答，再查相关的点赞资料，回读第三方原文并把观点归给原作者。

```sh
node scripts/zhihu_liked_answers.mjs search "俄乌战争,第1148期" 3
```

更新流程见[点赞资料说明](references/research/19-zhihu-liked-answers.md)。Mac 可运行 `python3 scripts/sync_corpus_from_github.py` 校验并同步已提交的语料文件。

### 低上下文执行（v1）

1. 正常任务**不要重复粘贴完整 `SKILL.md`**；打开完整项目目录并调用已安装的技能即可。
2. **不要在同一个会话连续处理多篇新闻**；每篇新闻使用一个**全新会话**，避免旧稿与旧工具输出持续占用缓存上下文。
3. 检索结果、事实核验记录和各阶段报告保存到本次任务的 `outputs/` 目录（模板见 `references/templates/evidence-pack-template.md`）。
4. 会话中只显示阶段摘要、关键问题、文件路径和最终交付物，不回填完整稿件、完整诊断或未采用的大段片段。
5. 长时间暂停后优先用 checkpoint 新建会话继续，不恢复超长旧上下文；checkpoint 字段见 `SKILL.md`「低上下文执行规范」。
6. 可选只读预检：`node scripts/run_compact_preflight.mjs`，一次输出紧凑 JSON；加 `--query "事件词"` 才执行一次测试查询。
7. 不把外部平台显示的**累计缓存 Token** 误认为最终正文的实际消耗；是否真正降低用量，需要用同一篇新闻做真实 A/B 测试。

检索器默认对少量常见概念做别名扩展，例如“地方债”会关联“地方政府债务、隐性债务、城投债”。这是为冷门话题提供低成本的额外召回，不是语义模型；未知专名仍需补充同义词或改写查询。用 `--no-expand` 可关闭扩展。

### 自动刷新

节目稿同步已配置为 `.github/workflows/daily-transcript-sync.yml`：每天北京时间 04:43 自动从公开的 `BedtimeNews-Transcripts` 源仓库拉取 `ShuiQianXiaoXi`；检测到文稿有更新时才重建索引和离线摘要，检查文稿数量无异常后自动提交到本私有仓库，没有更新则跳过提交。GitHub Actions 页面也可手动运行。

知乎回答已配置为 `.github/workflows/daily-zhihu-sync.yml`：每天北京时间 04:17 自动运行 `scripts/zhihu/zhihu_daily_update.mjs`，通过匿名游客 APP 接口扫描 `马前卒official` 的全部回答，与现有语料合并后重建 Markdown 文稿、检索索引和覆盖统计，校验文件数后自动提交推送。无需登录，不需要 Cookie 或本地浏览器；抓取失败或数量异常时不会提交半成品。GitHub Actions 页面也可手动运行。

旧的本地登录版每周任务仍保留，供需要时手动使用：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\register_weekly_sync.ps1 -ProjectRoot (Get-Location)
schtasks /Run /TN "MyMaqianzu-WeeklyZhihuSync"
```

详细说明见 [`LOCAL_RETRIEVAL.md`](LOCAL_RETRIEVAL.md)。

### 正常使用方式（推荐）

1. 以本地项目方式打开或挂载**完整项目目录**（`SKILL.md`、索引、`references/`、`scripts/`、`work/` 保持原有相对关系）。
2. 安装并启用 `madugong-perspective` 技能后，在任务中调用该技能即可，由平台和技能加载器负责载入规则。
3. 项目根目录的 `SKILL.md` 是规范入口；明确要求成稿时才执行成稿、Sepia 与终稿验证，未明确要求成稿时默认只做快速分析。
4. **不需要在每个任务中重复粘贴完整 `SKILL.md`，也不建议手动把整份 `SKILL.md` 再注入系统提示词**；重复注入只会增加上下文和 Token 消耗，不改变规则内容。

只需挂载 `SKILL.md` 的平台会按其中的 Raw/在线降级规则运行，但完整本地目录才是正常、低 Token 的用法。

### 快速使用

安装并启用技能后，提供新闻文字、链接、截图或文件，并明确选择目标。只想判断新闻时用快速分析；已经决定写稿时直接要求完整成稿，不需要先单独运行一次快速分析。成稿流程仍包括资源预检、语料检索、事实核验、解决方案、Sepia 三阶段、评分和终稿验证；不要求用户逐条输入命令。

快速分析提示：

```
使用 madugong-perspective，以当前项目根目录的 SKILL.md 为规范入口。只分析这条新闻，不写口播稿；检索并回读采用的本地原文，核验必要的当前事实，区分来源观点和自己的推演。新闻材料：【粘贴内容】
```

已决定写稿时直接使用：

```
使用 madugong-perspective，以当前项目根目录的 SKILL.md 为规范入口。根据新闻材料直接执行完整成稿模式：先在步骤 1 至 4 内部确定论点与采用证据，再继续写稿；不要先单独交付快速分析或重复相同检索。自动完成 Sepia 三阶段、评分与终稿验证，硬门失败如实报告。新闻材料：【粘贴内容】
```

若先做了快速分析、后来才决定写稿，在同一项目中要求「对同一新闻继续完整成稿，优先复用已核验的证据包；只补查缺口和时效性事实」，并提供原新闻材料。分析时若预计续写，请同时要求保存紧凑证据包；换会话时还需指明可访问的证据包路径。复用条件与全部成稿硬门见 `SKILL.md`「同一新闻的分析与成稿衔接」。

调用提示中的“验证失败”“硬门失败”或“停止”只指技术性失败：资源不可读、检索器无法运行、搜索根目录错误、命中原文无法回读，或 Sepia 没有真实返回。检索器正常但当前话题零命中属于 `corpus_available + direct_hit_count=0`，技能会拆词分别检索事件词、主体词、机制词和近义词，再查机制相似节目、较晚节目及马前卒official/知乎语料；即使最终仍无直接命中，也会基于核验过的当前事实继续分析和成稿，并把判断标为“当前事实”“基于节目框架的推演”或“本助手补充判断”，不会标记 `corpus_failed` 或停止流程。

关于 Sepia：用户只需一次提交新闻材料和完整流程要求，Agent 就会自动连续编排 `sepia-review -> sepia-refactor -> sepia-review`，分别产出对初稿的诊断、修改后的完整正文与实际修改记录、以及对修改稿的复查记录。调用时出现的 “Launching skill”、“Loaded a skill”、“Got the result” 或 SKILL.md 加载确认只是技能加载确认，不是诊断结果，也不代表失败；加载后 Agent 必须立即继续执行三个阶段，用户不需要再次调用、逐步点击或输入 `/sepia-review`、`/sepia-refactor`。Sepia 结果是当前 Agent 依据 Sepia 技能完成的审校，不是独立第三方测评或客观认证；只有明确的技能无法加载、SKILL.md 不可读、工具报错、Agent 无法按已加载规则执行，或阶段未产出诊断/修改稿/复查记录等真正执行错误，才标记 `sepia_call_failed`。

关于终稿验证：用户仍然只需提交一次新闻材料，不需要逐步调用 Sepia 或验证器。最终稿正文独立保存为 `outputs/final_draft.md`，审计数据保存为 `outputs/final_audit.json`；交付前 Agent 会运行 `node scripts/validate_final_draft.mjs outputs/final_draft.md outputs/final_audit.json`，完整报告写入 `outputs/final_validation.json`；终端默认只返回精简摘要，不回注完整 JSON，需要时显式加 `--full-json`。验证器从文件真实内容重新计算字数、破折号、节目名/期数、占位符、方案六要素正文证据和 11 项评分；评分由每项 10 个 0/1 二元检查点重算，单项分数只能是 0 至 10 的整数，综合平均分可为小数但必须由 11 项实际得分计算。只有验证器返回 `pass=true` 且退出码 0，才会标记为最终稿；验证失败时 Agent 依据 `violations` 自动修改并复检，不要求用户逐项纠错。验证器测试用例见 `tests/validate_final_draft.test.mjs`。

技能会优先检索“电价、能源、输配电、补贴、维护”等直接词和机制词，回读有限的相关原文，再核验当前调价文件。最终会区分节目明确观点、官方账号回应或补充、当前事实和助手推演；若某项资源未实际可读，会如实说明；若检索器正常但话题零命中，会如实记录扫描文件数与零命中事实并继续补充检索。故意零命中和无效目录测试只用于技能、索引或检索器更新后的回归验证，**不是每篇新闻任务的步骤**。完整流程和边界见 [`SKILL.md`](SKILL.md)。

> 更多示例见 `examples/usage-examples.md`

---

## 📂 仓库结构

```
madugong-perspective-skill/
├── README.md                    # 本文件
├── SKILL.md                     # 核心检索与分析规则
├── SOUL.md                      # 兼容摘要
├── LICENSE                      # MIT
├── bedtime-transcript-index.json # 节目文稿的召回索引
├── references/
│   ├── templates/               # 紧凑证据包模板
│   │   └── evidence-pack-template.md
│   └── research/                # 完整调研资料
│       ├── 01-writings.md
│       ├── 02-conversations.md
│       ├── 03-expression-dna.md
│       ├── 04-external-views.md
│       ├── 05-decisions.md
│       ├── 06-timeline.md
│       ├── 07-episodes-001-110.md
│       ├── 08-episodes-101-200.md
│       ├── 09-episodes-201-400.md
│       ├── 10-episodes-401-600.md
│       ├── 12-episodes-601-900.md
│       ├── 13-episodes-901-1100.md
│       ├── 14-zhihu-answers.md
│       ├── 15-transcript-framework.md
│       ├── 16-coverage-matrix.md
│       ├── 17-full-corpus-digest.md
│       └── 18-zhihu-official-corpus.md
├── work/
│   ├── BedtimeNews-Transcripts/ # 节目文稿正文
│   └── ZhihuOfficial-Answers/   # 官方账号回答与原始 HTML
├── examples/
│   └── usage-examples.md        # 使用示例
├── scripts/
│   ├── search_bedtime_transcripts.mjs
│   ├── search_zhihu_official_answers.mjs
│   ├── validate_final_draft.mjs   # 终稿确定性验证器
│   ├── run_compact_preflight.mjs  # 只读紧凑资源预检
│   └── zhihu/                  # 可复跑抓取、转写脚本（不含登录态）
└── tests/
    ├── validate_final_draft.test.mjs  # 验证器硬门用例/夹具
    ├── context_budget_patch.test.mjs  # 超时规则与验证器输出测试
    └── low_context_v1.test.mjs        # 低上下文执行规范测试
```

---

## ⚖️ 免责声明

1. **这不是马督工本人。** 这是基于公开信息提炼的思维框架。
2. **局限性：** 节目观点受当时资料与条件约束，框架推演不等于本人观点。
3. **时效性：** 实际语料覆盖范围以 `bedtime-transcript-index.json` 和 `references/research/17-full-corpus-digest.md` 为准；现实事件仍需实时核验。
4. **开源：** 欢迎 Fork 和贡献，请保留 Nuwa Engine 出处。

---

## 📜 许可与语料权利

MIT License 仅适用于本仓库自行编写的代码与说明文件。`work/BedtimeNews-Transcripts/` 中的节目文稿和 `work/ZhihuOfficial-Answers/` 中的知乎回答，其著作权仍归原权利人；纳入本仓库用于检索、学习、核验与短引，不构成对原文的重新授权。使用、镜像或再发布前应自行确认适用的权利和平台规则。

---

## 🙏 致谢

- [Nuwa Skill Engine](https://github.com/nousresearch/hermes/tree/main/skills/nuwa-skill) — 蒸馏框架
- 《睡前消息》原节目与文字稿整理项目
- 所有在 GitHub 上分享蒸馏人格的先行者们
