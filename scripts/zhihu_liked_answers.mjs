#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyZhihuTopics } from "./zhihu_topics.mjs";

const source = "https://www.zhihu.com/people/shui-qian-xiao-xi";
const answerUrl = /^https:\/\/www\.zhihu\.com\/question\/\d+\/answer\/(\d+)$/u;
const minute = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/u;
const root = fileURLToPath(new URL("../", import.meta.url));
const ledger = path.join(root, "work", "ZhihuLiked-Answers", "records.jsonl");

function validate(record) {
  if (answerUrl.exec(record.url)?.[1] !== record.answerId || !record.answerId ||
      !minute.test(record.likedAt) || !record.author?.trim() || !record.title?.trim() ||
      !Array.isArray(record.tags) || record.tags.some(tag => typeof tag !== "string")) {
    throw new Error(`无效的知乎赞同记录：${record.url ?? "缺少回答链接"}`);
  }
  return record;
}

function readLedger() {
  if (!fs.existsSync(ledger)) return [];
  const records = fs.readFileSync(ledger, "utf8").split("\n").filter(Boolean)
    .map(line => validate(JSON.parse(line)));
  if (new Set(records.map(record => record.answerId)).size !== records.length) {
    throw new Error("知乎赞同索引含重复的回答 ID");
  }
  return records;
}

function importCapture(file) {
  const capture = JSON.parse(fs.readFileSync(file, "utf8"));
  if (capture.source !== source || !Array.isArray(capture.records) || !capture.records.length) {
    throw new Error("请提供马前卒official 公开动态中核对过的赞同记录");
  }
  const incoming = capture.records.map(row => {
    const title = row.title?.trim();
    const tags = row.tags ?? classifyZhihuTopics({ title, body: "" })
      .filter(topic => topic.code !== "other").slice(0, 3).map(topic => topic.label);
    return validate({
      answerId: answerUrl.exec(row.url)?.[1], url: row.url, likedAt: row.likedAt,
      title, author: row.author?.trim(), tags,
    });
  });

  fs.mkdirSync(path.dirname(ledger), { recursive: true });
  const lock = `${ledger}.import-lock`;
  const lockFile = fs.openSync(lock, "wx");
  const temporary = `${ledger}.${process.pid}.tmp`;
  try {
    const previous = readLedger();
    const merged = new Map(previous.map(row => [row.answerId, row]));
    let changed = 0;
    for (const row of incoming) {
      const old = merged.get(row.answerId);
      if (!old || row.likedAt > old.likedAt) {
        merged.set(row.answerId, row);
        changed++;
      }
    }
    if (changed) {
      const records = [...merged.values()].sort((a, b) =>
        b.likedAt.localeCompare(a.likedAt) || b.answerId.localeCompare(a.answerId));
      fs.writeFileSync(temporary, `${records.map(row => JSON.stringify(row)).join("\n")}\n`, { flag: "wx" });
      fs.renameSync(temporary, ledger);
    }
    console.log(JSON.stringify({ scanned: incoming.length, changed, total: merged.size }));
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    fs.closeSync(lockFile);
    fs.unlinkSync(lock);
  }
}

function search(query, limit) {
  const terms = query.toLowerCase().split(/[,，]/u).map(term => term.trim()).filter(Boolean);
  if (!terms.length || !Number.isInteger(limit) || limit < 1 || limit > 20) {
    throw new Error("搜索需要提供关键词，返回条数应为 1 至 20");
  }
  const records = readLedger();
  const matches = records.flatMap(record => {
    const title = record.title.toLowerCase();
    const text = [title, record.author, ...record.tags].join(" ").toLowerCase();
    if (!terms.every(term => text.includes(term))) return [];
    return [{ record, titleHits: terms.filter(term => title.includes(term)).length }];
  }).sort((a, b) => b.titleHits - a.titleHits || b.record.likedAt.localeCompare(a.record.likedAt));
  const results = matches.slice(0, limit).map(({ record }) => record);
  console.log(JSON.stringify({
    status: fs.existsSync(ledger) ? "ok" : "missing", source,
    evidence: "官方账号赞同的第三方回答", query: terms, scanned: records.length,
    total: matches.length, returned: results.length, results,
  }, null, 2));
}

const [action, input, limit = "3"] = process.argv.slice(2);
if ((action !== "import" && action !== "search") || !input) {
  console.error("用法：node scripts/zhihu_liked_answers.mjs import <公开动态记录.json> | search <关键词> [条数]");
  process.exitCode = 1;
} else {
  try {
    if (action === "import") importCapture(input);
    else search(input, Number(limit));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
