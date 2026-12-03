#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const [indexPath, docPath] = process.argv.slice(2);
if (!indexPath || !docPath) {
  console.error("Usage: node generate_zhihu_coverage_section.mjs <index-json> <markdown-file>");
  process.exit(1);
}

const BEGIN = "<!-- ZHIHU-COVERAGE:BEGIN -->";
const END = "<!-- ZHIHU-COVERAGE:END -->";

const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const coverage = index?.coverage;
if (!coverage || typeof coverage.indexedAnswers !== "number") {
  console.error("index 文件缺少 coverage.indexedAnswers，无法生成统计快照。");
  process.exit(1);
}

const earliest = coverage.dateRange?.earliest || "未知";
const latest = coverage.dateRange?.latest || "未知";
const byYear = coverage.byYear || {};
const years = Object.keys(byYear).sort();
const totalByYear = years.reduce((sum, year) => sum + Number(byYear[year] || 0), 0);

const generatedAt = index.generatedAt
  ? new Date(index.generatedAt).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false })
  : "未知";

const yearRows = years.map((year) => `| ${year} | ${byYear[year]} |`);
const yearLine = years.map((year) => `${year} 年 ${byYear[year]} 篇`).join("、");

const lines = [
  BEGIN,
  "<!-- 本区块由 scripts/generate_zhihu_coverage_section.mjs 依据索引文件自动生成，请勿手工修改。 -->",
  "",
  `- 生成时间：${generatedAt}（UTC+8）`,
  `- 已索引回答：${coverage.indexedAnswers} 篇`,
  `- 覆盖范围：${earliest} 至 ${latest}`,
  `- 年分布：${yearLine}`,
  totalByYear === coverage.indexedAnswers
    ? "- 一致性核对：各年篇数合计与已索引总数相等。"
    : `- 一致性核对：各年篇数合计 ${totalByYear} 篇，与已索引总数 ${coverage.indexedAnswers} 篇不一致，需检查索引。`,
  "",
  "| 年份 | 篇数 |",
  "|------|------|",
  ...yearRows,
  "",
  END,
];

const doc = fs.readFileSync(docPath, "utf8");
const beginAt = doc.indexOf(BEGIN);
const endAt = doc.indexOf(END);

if (beginAt === -1 || endAt === -1 || endAt < beginAt) {
  console.error(`文档中缺少统计快照标记 ${BEGIN} / ${END}，未写入。`);
  process.exit(1);
}

const updated = doc.slice(0, beginAt) + lines.join("\n") + doc.slice(endAt + END.length);
fs.writeFileSync(docPath, updated, "utf8");
console.log(`统计快照已写入 ${docPath}：${coverage.indexedAnswers} 篇，最新 ${latest}。`);