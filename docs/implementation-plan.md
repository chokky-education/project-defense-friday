# Project Defense Friday Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** สร้าง Static HTML Study App แยกจาก Production สำหรับเรียน Tech Stack, Code Defense, Demo และซ้อมตอบสอบ

**Architecture:** `index.html` เป็น Semantic shell, `content.js` เป็นแหล่งข้อมูลบทเรียน, `app.js` เป็น UI state และ interaction, `styles.css` เป็น responsive visual system และ `tests/site.test.js` ตรวจ contract สำคัญด้วย Node built-in test runner

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Node.js built-in test runner

## Global Constraints

- แก้ไฟล์เฉพาะภายใน `project-defense-friday/`
- ไม่มี dependency ภายนอกและไม่มี network request
- ห้ามอ่านหรือเขียน Production data
- Progress ใช้ `localStorage` key `project-defense-friday:v1`
- รองรับ Keyboard, 320px viewport และ reduced motion

---

### Task 1: Content and utility contracts

**Files:**
- Create: `tests/site.test.js`
- Create: `content.js`
- Create: `app.js`

**Interfaces:**
- `content.js` produces `ProjectDefenseData` with `stack`, `codeDefense`, `demoSteps`, and `mockQuestions`
- `app.js` produces `calculateProgress`, `formatExamDistance`, and `selectNextQuestion`

- [x] **Step 1: Write failing tests** for dataset completeness, unique ids, deterministic progress, exam-date formatting, and non-repeating question selection.
- [x] **Step 2: Run `node --test tests/site.test.js`** and confirm failure because `content.js` and `app.js` do not exist.
- [x] **Step 3: Implement the minimal exported data and pure functions.**
- [x] **Step 4: Run the test again** and expect all tests to pass.

### Task 2: Semantic learning workspace

**Files:**
- Create: `index.html`
- Modify: `content.js`
- Modify: `app.js`

**Interfaces:**
- Consumes the global content contract from Task 1
- Produces five navigable views and local progress persistence

- [x] **Step 1: Add a failing structural test** requiring five workspace panels, accessible navigation, a progress element, and a mock-exam reveal control.
- [x] **Step 2: Run the test** and confirm missing `index.html` failure.
- [x] **Step 3: Add semantic HTML and DOM rendering** for overview, stack, code defense, demo, and mock exam.
- [x] **Step 4: Run tests** and expect structural and utility tests to pass.

### Task 3: Visual system and responsive behavior

**Files:**
- Create: `styles.css`
- Modify: `index.html`

**Interfaces:**
- Produces responsive layout, visible focus states, 44px controls, restrained motion, and reduced-motion fallback

- [x] **Step 1: Add a failing style-contract test** for the accent token, mobile breakpoint, focus-visible, reduced motion, and minimum control height.
- [x] **Step 2: Run the test** and confirm missing `styles.css` failure.
- [x] **Step 3: Implement the visual system** using CSS variables, typography, dividers, workspace grids, and purposeful transitions.
- [x] **Step 4: Run all automated checks** and expect all tests to pass.

### Task 4: Browser verification and isolation proof

**Files:**
- Create: `server.mjs`
- Create: `README.md`

**Interfaces:**
- `server.mjs` serves only files inside the Side Project on `127.0.0.1`
- `README.md` documents local start and project isolation

- [x] **Step 1: Start `node server.mjs`** and verify HTTP 200 for `/`.
- [x] **Step 2: Inspect desktop and mobile views** and exercise navigation, reveal, confidence, and checklist flows.
- [x] **Step 3: Compare Production-scoped Git status** with the captured baseline; unrelated concurrent thesis-output changes were observed, while this task's writes remained scoped to `project-defense-friday/`.
- [x] **Step 4: Run `node --test tests/site.test.js`** as the final gate.
