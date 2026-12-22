# 知乎语料刷新脚本

这些脚本用于刷新 `马前卒official` 账号的公开回答。日常自动更新走 GitHub Actions 中的匿名游客 APP 接口方案，不需要登录；旧的浏览器登录版脚本仍保留供手动使用。不会、也不应提交 `zhihu-session/`、`zhihu_state.json`、Cookie 或浏览器 profile。

## 每日自动更新（推荐）

`.github/workflows/daily-zhihu-sync.yml` 每天北京时间 04:17 自动运行，也可在 GitHub Actions 页面手动触发。本地执行：

```bash
node scripts/zhihu/zhihu_daily_update.mjs
```

脚本会先通过 `zhihu_guest_client.cjs` 获取匿名游客凭证，按 offset 扫描成员回答接口，与现有 `zhihu-answers-raw.jsonl` 合并（保留旧 `question_excerpt` 和接口不再返回的旧记录），在同级 `.zhihu-daily-*` 暂存目录中重建 `answers/`、`INDEX.md`、检索索引和 `zhihu-coverage-report.txt`，校验数量后原子替换正式语料，并刷新研究文档中的覆盖统计区块。可通过环境变量 `ZHIHU_MAX_OFFSET`、`ZHIHU_FETCH_DELAY_MS` 等调整抓取范围与频率。

只依赖 Node.js 内置模块和 Python 3 标准库。`laes_utils.cjs` 提供 LAES 请求签名，`zhihu_guest_client.cjs` 负责游客登录和请求封装。

## 本地登录版流程（手动备用）

- Python 3.10+。
- `playwright`：`python -m pip install playwright`，然后运行 `python -m playwright install chromium`。
- 可访问知乎的本地浏览器环境。

在仓库根目录执行 PowerShell：

```powershell
$env:ZHIHU_DATA_ROOT = (Resolve-Path "work/ZhihuOfficial-Answers")
python scripts/zhihu/zhihu_login.py
python scripts/zhihu/zhihu_fetch_all.py
python scripts/zhihu/zhihu_to_md.py
node scripts/index_zhihu_official_answers.mjs work/ZhihuOfficial-Answers work/ZhihuOfficial-Answers/zhihu-official-answer-index.json
```

抓取器按照回答 ID 去重，可从已有 `zhihu-answers-raw.jsonl` 继续；转写器会用该原始文件删除并重建 `answers/`，再重建 `INDEX.md`。刷新前先备份现有语料，且只在你有权访问并保存这些资料、并确认适用平台规则的情况下执行。

## 分类索引与引用辅助

索引 JSON 的 `schemaVersion` 为 2，每篇回答额外包含 `topics` / `topicLabels` / `topicScores`（32 类内容主题）、`questionType` / `questionTypeLabel`（11 类提问方向）、`referenceModes`（`viewpoint` 观点引用、`quote` 原话摘抄）和最多 3 条带正文行号的 `quoteCandidates`。每日更新会调用 `scripts/index_zhihu_official_answers.mjs` 自动重建这些字段。

检索时可直接筛选：

```powershell
node scripts/search_zhihu_official_answers.mjs work/ZhihuOfficial-Answers "养老" 3 --topic fiscal --question-type evaluation --mode viewpoint --max-chars 4000
```

`quoteCandidates` 只是候选短句，进入答案前必须回读原文并按账号归属标签说明来源。

## 发布前检查

```powershell
node scripts/search_zhihu_official_answers.mjs work/ZhihuOfficial-Answers "生育,化工" 10
```

确保 `answers/` 的文件数与 `zhihu-official-answer-index.json` 中的 `coverage.indexedAnswers` 一致，再提交。任何回答仍必须在技能输出中标为“官方账号补充”，不能自动归为任冲昊个人原话或节目结论。
