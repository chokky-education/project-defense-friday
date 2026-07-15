const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const data = require("../content.js");
const {
  calculateProgress,
  formatExamDistance,
  selectNextQuestion,
} = require("../app.js");

test("study content covers the core defense surfaces", () => {
  assert.ok(data.stack.length >= 10);
  assert.ok(data.codeDefense.length >= 8);
  assert.ok(data.demoSteps.length >= 6);
  assert.ok(data.mockQuestions.length >= 20);
});

test("every study item has a unique stable id", () => {
  const allItems = [
    ...data.stack,
    ...data.codeDefense,
    ...data.demoSteps,
    ...data.mockQuestions,
  ];
  const ids = allItems.map((item) => item.id);

  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => /^[a-z0-9-]+$/.test(id)));
});

test("calculateProgress returns a bounded percentage", () => {
  assert.equal(calculateProgress([], 10), 0);
  assert.equal(calculateProgress(["a", "b"], 4), 50);
  assert.equal(calculateProgress(["a", "b", "c"], 2), 100);
  assert.equal(calculateProgress(["a"], 0), 0);
});

test("formatExamDistance describes days before, on, and after the exam", () => {
  assert.equal(formatExamDistance("2026-07-15", "2026-07-17"), "เหลือ 2 วัน");
  assert.equal(formatExamDistance("2026-07-17", "2026-07-17"), "วันนี้วันสอบ");
  assert.equal(formatExamDistance("2026-07-18", "2026-07-17"), "ผ่านวันสอบแล้ว 1 วัน");
});

test("selectNextQuestion avoids the current question when alternatives exist", () => {
  const questions = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(selectNextQuestion(questions, "b", () => 0).id, "a");
  assert.equal(selectNextQuestion([{ id: "only" }], "only", () => 0).id, "only");
});

test("index provides five accessible study workspaces", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

  for (const view of ["overview", "stack", "defense", "demo", "mock"]) {
    assert.match(html, new RegExp(`data-view-panel=["']${view}["']`));
    assert.match(html, new RegExp(`data-view-target=["']${view}["']`));
  }

  assert.match(html, /aria-label=["']ส่วนการเรียน["']/);
  assert.match(html, /<progress[^>]+id=["']readiness-progress["']/);
  assert.match(html, /id=["']reveal-answer["']/);
  assert.match(html, /id=["']mock-answer["'][^>]+hidden/);
  assert.match(html, /rel=["']icon["'][^>]+href=["']data:,["']/);
});

test("styles include the responsive and accessibility contracts", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");

  assert.match(css, /--accent:\s*#f2a93b/i);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*720px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.workspace\s*\{[^}]*min-width:\s*0/s);
  assert.match(css, /\.flow-rail\s*\{[^}]*max-width:\s*100%/s);
  assert.match(css, /body\s*\{[^}]*min-width:\s*320px/s);
  assert.doesNotMatch(css, /body\s*\{[^}]*min-width:\s*20rem/s);
  assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?\.brand-name\s*\{[^}]*display:\s*none/);
});
