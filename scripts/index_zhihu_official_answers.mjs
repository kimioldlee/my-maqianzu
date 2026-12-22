#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import {
  classifyQuestionType,
  classifyZhihuTopics,
  extractOpening,
  extractQuoteCandidates,
  inferReferenceModes,
  scoreZhihuTopics,
  stripMarkdownMetadata,
  taxonomySummary,
} from "./zhihu_topics.mjs";

const [answerRoot, outputPath] = process.argv.slice(2);

if (!answerRoot || !outputPath) {
  console.error("Usage: node index_zhihu_official_answers.mjs <answer-root> <output-json>");
  process.exit(1);
}

const answersRoot = path.join(answerRoot, "answers");

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function frontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return {};
  return Object.fromEntries(
    match[1]
      .split(/\r?\n/)
      .map((line) => line.match(/^([^:]+):\s*(.*)$/))
      .filter(Boolean)
      .map(([, key, value]) => [key.trim(), value.trim()]),
  );
}

const answers = walk(answersRoot)
  .filter((filePath) => path.extname(filePath) === ".md")
  .map((filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");
    const meta = frontMatter(raw);
    const title = meta.title ?? raw.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? "";
    const bodyText = stripMarkdownMetadata(raw);
    const questionType = classifyQuestionType(title);
    const quoteCandidates = extractQuoteCandidates(bodyText);
    const topics = classifyZhihuTopics({ title, body: bodyText });
    return {
      answerId: meta.answer_id ?? "",
      questionId: meta.question_id ?? "",
      date: (meta.created ?? "").slice(0, 10),
      created: meta.created ?? "",
      updated: meta.updated ?? "",
      title,
      author: meta.author ?? "马前卒official（睡前消息节目组账号）",
      url: meta.url ?? "",
      comments: meta.comments ?? "",
      voteup: meta.voteup ?? "",
      path: path.relative(answerRoot, filePath).replaceAll(path.sep, "/"),
      opening: extractOpening(bodyText),
      bodyChars: bodyText.replace(/\s+/g, "").length,
      topics: topics.map((topic) => topic.code),
      topicLabels: topics.map((topic) => topic.label),
      topicScores: scoreZhihuTopics({ title, body: bodyText }, { limit: 5 }),
      questionType: questionType.code,
      questionTypeLabel: questionType.label,
      referenceModes: inferReferenceModes({
        body: bodyText,
        questionType: questionType.code,
        quoteCandidates,
      }),
      quoteCandidates,
    };
  })
  .sort((left, right) => left.created.localeCompare(right.created) || left.answerId.localeCompare(right.answerId));

const coverageByYear = answers.reduce((counts, answer) => {
  const year = answer.date.slice(0, 4);
  counts[year] = (counts[year] ?? 0) + 1;
  return counts;
}, {});
const index = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString(),
  source: {
    account: "马前卒official",
    accountUrl: "https://www.zhihu.com/people/shui-qian-xiao-xi",
    attribution: "睡前消息节目组账号；除非另有个人署名证据，不将其自动归为任冲昊个人原话。",
  },
  taxonomy: taxonomySummary(),
  coverage: {
    indexedAnswers: answers.length,
    dateRange: {
      earliest: answers.at(0)?.date ?? "",
      latest: answers.at(-1)?.date ?? "",
    },
    byYear: coverageByYear,
  },
  answers,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(index)}\n`, "utf8");
console.log(`Indexed ${answers.length} Zhihu official answers.`);