# 本地低上下文检索

本项目保留完整文字稿，但默认只把与问题相关的短片段交给 Agent。这样降低的是模型输入量，不是删除或压缩原始证据。

## 低上下文首轮推荐值

**首轮推荐：`limit 3` / `--context-lines 6` / `--max-chars 4000`**（与 `SKILL.md`「低上下文执行规范」一致）。检索器程序自身在未显式传参时的底层默认值仍以脚本帮助信息为准；本文档推荐的是任务首轮显式传入的紧凑预算，不是修改脚本默认值。

睡前消息首轮，在项目根目录执行：

```powershell
node scripts/search_bedtime_transcripts.mjs . "关键词1,关键词2" 3 --context-lines 6 --max-chars 4000 --json
```

知乎补充语料首轮同样使用 `limit 3` 与 `--max-chars 4000`：

```powershell
node scripts/search_zhihu_official_answers.mjs .\work\ZhihuOfficial-Answers "关键词1,关键词2" 3 --max-chars 4000
```

也可以传入 `work\BedtimeNews-Transcripts` 或其 `contents\ShuiQianXiaoXi` 目录。逗号分隔的关键词采用同一文件内同时命中逻辑。

默认会对少量高频概念做保守别名扩展。例如查询“房产税”也会召回“房地产税”，查询“地方债”也会召回“地方政府债务、城投债”等。JSON 结果中的 `matchedVariants` 会显示实际命中的词。冷门专名没有内置别名时仍按原词检索；需要严格字面匹配时加 `--no-expand`。

## 检索顺序

1. 先用事件词和机制词分别检索，例如事件名称、主体、土地财政、地方债、人口流动等。
2. 先阅读结果中的命中片段和行号，再回读最相关的一至数篇原文。知乎补充库的 `scripts/search_zhihu_official_answers.mjs` 同样只返回候选元数据和每个关键词附近的短片段。不要默认批量读取 `answers/` 全文；选定直接回应或最相关补充后，再回读单篇全文并记录路径、回答 ID、日期和短引。
3. 只有首轮片段不足、事实订正重要、来源发生冲突，或需要核对全文结构时，才定点提高 `limit` / `max-chars`，或对已选定的单篇候选使用 `--full`；必须写明证据缺口，不得恢复默认批量读取全文。
4. 进入最终答案的节目观点必须保留相对路径、行号、标题和简短引文。索引或摘要只能定位，不能冒充正文依据。

## 公开赞同过的知乎回答

用 `node scripts/zhihu_liked_answers.mjs search "事件词" 3` 在独立的点赞索引中查找候选。标题和主题标签用于定位，采用前打开回答原文，记录原作者、回答链接和公开赞同时间，归因标记使用「官方账号赞同的第三方回答」。[点赞资料说明](references/research/19-zhihu-liked-answers.md)包含新增记录的导入方式。

## 参数

参数是任务侧显式传入的覆盖值；脚本未显式传参时的底层默认值以脚本帮助信息为准，本节不修改脚本默认值。

- `limit`（位置参数）：候选返回数，低上下文首轮推荐 3。
- `--context-lines N`：命中行前后各取 N 行，低上下文首轮推荐 6。
- `--max-chars N`：所有结果的字符上限，低上下文首轮推荐 4000。
- `--max-chars N`（单篇定点回读）：确有证据缺口时可对已选定单篇提高上限。
- `--max-files N`：候选文件上限。
- `--topic code[,code...]`：知乎语料按内容主题筛选（如 `fiscal,population`），任一主题命中即返回。
- `--question-type code[,code...]`：知乎语料按提问方向筛选（如 `evaluation,explanation`），任一问法命中即返回。
- `--mode viewpoint|quote`：知乎语料按参考模式筛选，`viewpoint` 为观点引用、`quote` 为原话摘抄。
- `--no-expand`：关闭内置别名扩展，严格按输入词匹配。
- `--json`：输出机器可读 JSON，供 Agent 或其他脚本消费。
- `--full`：返回候选文件全文，只应对已经选定的单篇文稿使用。
- `--all-channels`：检索 `contents/` 下全部频道；默认只检索 `ShuiQianXiaoXi`。

示例（前两条为首轮紧凑预算，后两条为证据缺口时定点回读）：

```powershell
node scripts/search_bedtime_transcripts.mjs . "土地财政,房产税" 3 --context-lines 6 --max-chars 4000 --json
node scripts/search_zhihu_official_answers.mjs .\work\ZhihuOfficial-Answers "土地财政,房产税" 3 --max-chars 4000
node scripts/search_bedtime_transcripts.mjs . "地方债,房地产税" 6 --context-lines 8 --max-chars 12000 --json
node scripts/search_bedtime_transcripts.mjs . "地方债" 1 --full --max-chars 60000
```

检索器只限制返回证据的大小，不改变 `work/BedtimeNews-Transcripts/` 中的原文。

## 自动刷新

节目文字稿由 GitHub Actions 每天北京时间 04:43 自动从公开的 `BedtimeNews-Transcripts` 仓库拉取，只更新 `ShuiQianXiaoXi` 频道；检测到文稿有变动时再重建 `bedtime-transcript-index.json` 和 `references/research/17-full-corpus-digest.md`。无变动跳过重建，索引数量异常或同步失败时不会提交。也可以在 GitHub Actions 页面手动运行 `Daily transcript sync`。

知乎回答由 GitHub Actions 每天北京时间 04:17 自动更新：`.github/workflows/daily-zhihu-sync.yml` 运行 `node scripts/zhihu/zhihu_daily_update.mjs`，使用匿名游客 APP 接口扫描 `马前卒official` 的全部回答，与现有语料合并后重建 `work/ZhihuOfficial-Answers/` 下的 Markdown 文稿、索引和覆盖报告，并刷新 `references/research/18-zhihu-official-corpus.md` 的覆盖统计。脚本在同级暂存目录构建并校验数量，失败时不会改动正式语料；无需登录态，可在 GitHub Actions 页面手动运行 `Daily Zhihu corpus sync`。

旧的本地登录版每周任务仍保留，供需要时在 Windows 上手动作业：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\register_weekly_sync.ps1 -ProjectRoot (Get-Location)
schtasks /Run /TN "MyMaqianzu-WeeklyZhihuSync"
```

Cookie、浏览器 profile 和登录状态不会进入 Git。
