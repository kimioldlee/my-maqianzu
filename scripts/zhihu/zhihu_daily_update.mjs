#!/usr/bin/env node
/**
 * Daily Zhihu corpus refresh using the anonymous APP guest API.
 *
 * Steps:
 *   1. Obtain anonymous guest credentials and scan all answers of 马前卒official.
 *   2. Merge with the existing raw corpus (keep old question excerpts and
 *      old-only records that the API no longer returns).
 *   3. Rebuild Markdown answers, INDEX.md, search index and coverage report in
 *      a staging directory, validate counts, then atomically swap into place.
 *   4. Refresh the ZHIHU-COVERAGE block in the research document.
 *
 * Usage:
 *   node scripts/zhihu/zhihu_daily_update.mjs
 *   node scripts/zhihu/zhihu_daily_update.mjs --data-root work/ZhihuOfficial-Answers
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const guestClient = require("./zhihu_guest_client.cjs");

const __filename = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(__filename), "..", "..");

function argValue(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index !== -1 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

const dataRoot = path.resolve(
  argValue("--data-root", path.join(repoRoot, "work", "ZhihuOfficial-Answers")),
);
const researchDoc = path.resolve(
  argValue(
    "--research-doc",
    path.join(repoRoot, "references", "research", "18-zhihu-official-corpus.md"),
  ),
);
const rawPath = path.join(dataRoot, "zhihu-answers-raw.jsonl");

const PAGE_STEP = Number(process.env.ZHIHU_PAGE_STEP || 20);
const MAX_OFFSET = Number(process.env.ZHIHU_MAX_OFFSET || 6000);
const FETCH_DELAY_MS = Number(process.env.ZHIHU_FETCH_DELAY_MS || 800);
const MAX_ATTEMPTS = Number(process.env.ZHIHU_MAX_ATTEMPTS || 4);
const REQUEST_TIMEOUT_MS = Number(process.env.ZHIHU_REQUEST_TIMEOUT_MS || 60000);
const ANSWER_URL =
  "https://api.zhihu.com/members/shui-qian-xiao-xi/answers" +
  "?include=content&limit=20&offset={offset}&sort_by=created";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(promise, timeoutMs, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label} 超时（${timeoutMs}ms）`)),
      timeoutMs,
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function createRequestClient() {
  const initData = await guestClient.initUdid();
  const guest = await guestClient.getGuestToken(initData.udid);
  const data = { ...initData, guest };
  const zsts = await guestClient.getZst(
    "Bearer " + data.guest.access_token,
    data.udid,
  );
  return new guestClient.ZhihuRequest({
    encryptData: guestClient.encrypt_data,
    loginData: data,
    zsts,
  });
}

function toRecord(item) {
  const question = item.question || {};
  return {
    id: String(item.id),
    question_id: question.id,
    question_title: question.title,
    question_excerpt: (question.excerpt || "").slice(0, 500),
    created_time: item.created_time,
    updated_time: item.updated_time,
    voteup_count: item.voteup_count,
    comment_count: item.comment_count,
    excerpt: item.excerpt,
    content_html: item.content,
    url: `https://www.zhihu.com/question/${question.id}/answer/${item.id}`,
  };
}

function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const records = [];
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      records.push(JSON.parse(line));
    } catch (error) {
      console.warn(`跳过无法解析的 JSONL 行：${error.message}`);
    }
  }
  return records;
}

function mergeRecords(oldRecords, newRecords) {
  const merged = new Map();
  const oldIds = new Set();
  for (const record of oldRecords) {
    const id = String(record.id);
    if (!id || id === "undefined") continue;
    oldIds.add(id);
    merged.set(id, record);
  }

  const newIds = new Set();
  let added = 0;
  let changed = 0;

  for (const record of newRecords) {
    const id = String(record.id);
    if (!id || id === "undefined") continue;
    newIds.add(id);
    const previous = merged.get(id);
    if (!previous) {
      merged.set(id, record);
      added += 1;
      continue;
    }

    const next = { ...previous };
    for (const field of [
      "question_id",
      "question_title",
      "created_time",
      "updated_time",
      "voteup_count",
      "comment_count",
      "excerpt",
      "content_html",
      "url",
    ]) {
      const value = record[field];
      if (value === undefined || value === null || value === "") continue;
      // 匿名接口对部分老回答会返回 0，不能用 0 覆盖已有的正数计数。
      if (
        (field === "voteup_count" || field === "comment_count") &&
        Number(value) === 0 &&
        Number(previous[field]) > 0
      ) {
        continue;
      }
      next[field] = value;
    }
    if (record.question_excerpt) {
      next.question_excerpt = record.question_excerpt;
    } else if (!next.question_excerpt) {
      next.question_excerpt = "";
    }

    if (JSON.stringify(next) !== JSON.stringify(previous)) changed += 1;
    merged.set(id, next);
  }

  const preservedOldOnly = [...oldIds].filter((id) => !newIds.has(id)).length;
  const sorted = [...merged.values()].sort((left, right) => {
    const diff = (left.created_time || 0) - (right.created_time || 0);
    return diff || String(left.id).localeCompare(String(right.id));
  });

  return { records: sorted, added, changed, preservedOldOnly };
}

function formatCstDateTime(date) {
  const shifted = new Date(date.getTime() + 8 * 3600 * 1000);
  return shifted.toISOString().slice(0, 19).replace("T", " ");
}

function yearCst(timestamp) {
  const shifted = new Date((timestamp + 8 * 3600) * 1000);
  return String(shifted.getUTCFullYear());
}

function dateCst(timestamp) {
  const shifted = new Date((timestamp + 8 * 3600) * 1000);
  return shifted.toISOString().slice(0, 10);
}

function writeCoverageReport(filePath, records, total, pages) {
  const years = {};
  let latestRecord = null;
  for (const record of records) {
    const timestamp = record.created_time;
    if (typeof timestamp !== "number") continue;
    const year = yearCst(timestamp);
    years[year] = (years[year] || 0) + 1;
    if (!latestRecord || timestamp > (latestRecord.created_time || 0)) {
      latestRecord = record;
    }
  }

  const lines = [
    "知乎语料覆盖报告",
    `生成时间：${formatCstDateTime(new Date())}`,
    `扫描轮数：${pages}`,
    `落库条数：${records.length}`,
  ];
  if (typeof total === "number") {
    lines.push(`接口总量（created）：${total}`);
    const gap = Math.max(total - records.length, 0);
    lines.push(`缺口：${gap} 条`);
    lines.push(
      "缺口说明：接口 totals 会把问题被删除、回答被折叠、仅自己可见等" +
        "对象计入总数但不返回内容，因此落库数通常小于 totals。",
    );
  }
  if (Object.keys(years).length) {
    lines.push(
      "年分布：" +
        Object.keys(years)
          .sort()
          .map((year) => `${year} 年 ${years[year]} 篇`)
          .join("、"),
    );
  }
  if (latestRecord) {
    lines.push(`最新一条：${dateCst(latestRecord.created_time)}`);
  }
  fs.writeFileSync(filePath, lines.join("\n") + "\n", "utf8");
}

async function fetchAllAnswers() {
  let zhihu = await createRequestClient();
  const records = new Map();
  let total = null;
  let pages = 0;

  for (let offset = 0; offset <= MAX_OFFSET; offset += PAGE_STEP) {
    let response = null;
    let lastError = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS && !response; attempt += 1) {
      try {
        if (attempt > 0) {
          await sleep(3000 * attempt * attempt);
          if (attempt >= 2) {
            try {
              zhihu = await createRequestClient();
            } catch (refreshError) {
              console.warn(`重建游客凭证失败：${refreshError.message}`);
            }
          }
        }
        const url = ANSWER_URL.replace("{offset}", String(offset));
        response = await withTimeout(
          zhihu.get(url),
          REQUEST_TIMEOUT_MS,
          `offset=${offset}`,
        );
      } catch (error) {
        lastError = error;
        console.warn(
          `offset=${offset} 第 ${attempt + 1} 次请求失败：${error.message}`,
        );
      }
    }
    if (!response) {
      throw new Error(
        `offset=${offset} 连续失败：${lastError ? lastError.message : "未知错误"}`,
      );
    }

    const paging = response.paging || {};
    if (total === null && Number.isFinite(paging.totals)) total = paging.totals;
    const items = Array.isArray(response.data) ? response.data : [];
    if (items.length === 0) break;
    for (const item of items) {
      if (item && item.id) records.set(String(item.id), toRecord(item));
    }
    pages += 1;
    console.log(
      `offset=${offset} 返回 ${items.length} 条，累计去重 ${records.size} 条，接口总量 ${total ?? "未知"}`,
    );
    if (paging.is_end) break;
    await sleep(FETCH_DELAY_MS);
  }

  return { records: [...records.values()], total, pages };
}

function verifyStaging(stagingData, expectedCount) {
  const indexPath = path.join(stagingData, "zhihu-official-answer-index.json");
  const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const answersDir = path.join(stagingData, "answers");
  const answerFiles = fs
    .readdirSync(answersDir)
    .filter((name) => name.endsWith(".md"));
  const indexMarkdown = fs.readFileSync(path.join(stagingData, "INDEX.md"), "utf8");
  const indexRows = (indexMarkdown.match(/^\|\s*\d+\s*\|/gm) || []).length;
  const rawLines = fs
    .readFileSync(path.join(stagingData, "zhihu-answers-raw.jsonl"), "utf8")
    .split("\n")
    .filter((line) => line.trim()).length;

  if (answerFiles.length !== expectedCount) {
    throw new Error(
      `Markdown 数量 ${answerFiles.length} 与合并记录数 ${expectedCount} 不一致`,
    );
  }
  if (index.coverage.indexedAnswers !== expectedCount) {
    throw new Error(
      `索引数量 ${index.coverage.indexedAnswers} 与合并记录数 ${expectedCount} 不一致`,
    );
  }
  if (indexRows !== expectedCount) {
    throw new Error(`INDEX.md 条目数 ${indexRows} 与合并记录数 ${expectedCount} 不一致`);
  }
  if (rawLines !== expectedCount) {
    throw new Error(`raw JSONL 行数 ${rawLines} 与合并记录数 ${expectedCount} 不一致`);
  }
  return index;
}

function run(command, args, options = {}) {
  execFileSync(command, args, { stdio: "inherit", ...options });
}

async function main() {
  if (!fs.existsSync(rawPath)) {
    throw new Error(`找不到现有语料：${rawPath}`);
  }
  const oldRecords = readJsonl(rawPath);
  const oldUniqueCount = new Set(oldRecords.map((record) => String(record.id))).size;
  console.log(`现有语料 ${oldUniqueCount} 条，开始扫描知乎账号全部回答。`);

  const { records: freshRecords, total, pages } = await fetchAllAnswers();
  console.log(
    `本次扫描 ${pages} 页，取得 ${freshRecords.length} 条去重记录；接口总量 ${total ?? "未知"}。`,
  );

  const { records: mergedRecords, added, changed, preservedOldOnly } = mergeRecords(
    oldRecords,
    freshRecords,
  );

  const minimumCount = Math.max(
    Math.floor(oldUniqueCount * 0.98),
    Number(process.env.ZHIHU_MIN_RECORDS || 0),
  );
  if (mergedRecords.length < minimumCount) {
    throw new Error(
      `合并后仅 ${mergedRecords.length} 条，低于安全下限 ${minimumCount}，中止写入。`,
    );
  }

  const stagingRoot = fs.mkdtempSync(path.join(path.dirname(dataRoot), ".zhihu-daily-"));
  const stagingData = path.join(stagingRoot, "ZhihuOfficial-Answers");
  let backupPath = null;
  let swapped = false;

  try {
    fs.cpSync(dataRoot, stagingData, { recursive: true });
    const stagingRaw = path.join(stagingData, "zhihu-answers-raw.jsonl");
    const tmpRaw = `${stagingRaw}.tmp`;
    fs.writeFileSync(
      tmpRaw,
      mergedRecords.map((record) => JSON.stringify(record)).join("\n") + "\n",
      "utf8",
    );
    fs.renameSync(tmpRaw, stagingRaw);

    writeCoverageReport(
      path.join(stagingData, "zhihu-coverage-report.txt"),
      mergedRecords,
      total,
      pages,
    );

    const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
    console.log("重建 Markdown 文稿与 INDEX.md...");
    run(python, [path.join(repoRoot, "scripts", "zhihu", "zhihu_to_md.py")], {
      env: { ...process.env, ZHIHU_DATA_ROOT: stagingData },
    });

    console.log("重建检索索引...");
    run(
      process.execPath,
      [
        path.join(repoRoot, "scripts", "index_zhihu_official_answers.mjs"),
        stagingData,
        path.join(stagingData, "zhihu-official-answer-index.json"),
      ],
    );

    verifyStaging(stagingData, mergedRecords.length);

    if (fs.existsSync(dataRoot)) {
      backupPath = `${dataRoot}.bak-${process.pid}`;
      fs.renameSync(dataRoot, backupPath);
    }
    fs.renameSync(stagingData, dataRoot);
    swapped = true;
    if (backupPath) {
      fs.rmSync(backupPath, { recursive: true, force: true });
      backupPath = null;
    }

    console.log("刷新研究文档中的覆盖统计区块...");
    run(
      process.execPath,
      [
        path.join(repoRoot, "scripts", "generate_zhihu_coverage_section.mjs"),
        path.join(dataRoot, "zhihu-official-answer-index.json"),
        researchDoc,
      ],
    );

    const finalIndex = JSON.parse(
      fs.readFileSync(path.join(dataRoot, "zhihu-official-answer-index.json"), "utf8"),
    );
    console.log(
      JSON.stringify(
        {
          ok: true,
          previous: oldUniqueCount,
          fetchedUnique: freshRecords.length,
          added,
          changed,
          preservedOldOnly,
          totalRecords: mergedRecords.length,
          apiTotal: total,
          latest: finalIndex.coverage.dateRange.latest,
          earliest: finalIndex.coverage.dateRange.earliest,
        },
        null,
        2,
      ),
    );
  } catch (error) {
    if (!swapped && backupPath && fs.existsSync(backupPath)) {
      try {
        if (fs.existsSync(dataRoot)) fs.rmSync(dataRoot, { recursive: true, force: true });
        fs.renameSync(backupPath, dataRoot);
      } catch (restoreError) {
        console.error(`恢复原语料失败：${restoreError.message}`);
      }
    }
    throw error;
  } finally {
    fs.rmSync(stagingRoot, { recursive: true, force: true });
    if (backupPath && fs.existsSync(backupPath)) {
      try {
        fs.rmSync(backupPath, { recursive: true, force: true });
      } catch (error) {
        console.warn(`清理备份目录失败：${error.message}`);
      }
    }
  }
}

main().catch((error) => {
  console.error(`知乎语料每日更新失败：${error.message}`);
  process.exit(1);
});
