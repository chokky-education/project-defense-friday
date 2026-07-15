(function attachProjectDefenseApp(root) {
  function calculateProgress(completedIds, total) {
    if (!Number.isFinite(total) || total <= 0) return 0;
    const count = Array.isArray(completedIds) ? new Set(completedIds).size : 0;
    return Math.min(100, Math.max(0, Math.round((count / total) * 100)));
  }

  function toUtcDay(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  }

  function formatExamDistance(todayDate, examDate) {
    const difference = Math.round((toUtcDay(examDate) - toUtcDay(todayDate)) / 86400000);
    if (difference > 0) return `เหลือ ${difference} วัน`;
    if (difference === 0) return "วันนี้วันสอบ";
    const elapsed = Math.abs(difference);
    return `ผ่านวันสอบแล้ว ${elapsed} วัน`;
  }

  function selectNextQuestion(questions, currentId, random = Math.random) {
    if (!Array.isArray(questions) || questions.length === 0) return null;
    const alternatives = questions.filter((question) => question.id !== currentId);
    const pool = alternatives.length ? alternatives : questions;
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    return pool[Math.max(0, index)];
  }

  const api = { calculateProgress, formatExamDistance, selectNextQuestion };

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function initializeBrowserApp() {
    const data = root.ProjectDefenseData;
    if (!data) return;

    const storageKey = data.meta.storageKey;
    const defaultState = {
      activeView: "overview",
      completedDemo: [],
      confidence: {},
      currentQuestionId: data.mockQuestions[0]?.id ?? null,
    };

    function loadState() {
      try {
        const saved = JSON.parse(root.localStorage.getItem(storageKey) || "null");
        return {
          ...defaultState,
          ...(saved && typeof saved === "object" ? saved : {}),
          completedDemo: Array.isArray(saved?.completedDemo) ? saved.completedDemo : [],
          confidence: saved?.confidence && typeof saved.confidence === "object" ? saved.confidence : {},
        };
      } catch {
        return { ...defaultState };
      }
    }

    let state = loadState();

    function saveState() {
      try {
        root.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // The study content remains usable when browser storage is unavailable.
      }
    }

    function showToast(message) {
      const toast = document.querySelector("#toast");
      toast.textContent = message;
      toast.hidden = false;
      root.clearTimeout(showToast.timer);
      showToast.timer = root.setTimeout(() => {
        toast.hidden = true;
      }, 1800);
    }

    function getBangkokDate() {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Bangkok",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    }

    function setActiveView(viewName, shouldFocus = false) {
      const available = new Set(["overview", "stack", "defense", "demo", "mock"]);
      const nextView = available.has(viewName) ? viewName : "overview";
      state.activeView = nextView;

      document.querySelectorAll("[data-view-panel]").forEach((panel) => {
        const active = panel.dataset.viewPanel === nextView;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });

      document.querySelectorAll("[data-view-target]").forEach((button) => {
        const active = button.dataset.viewTarget === nextView;
        if (active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      });

      saveState();
      if (shouldFocus) document.querySelector("#main-content")?.focus({ preventScroll: true });
    }

    function renderFlow() {
      document.querySelector("#system-flow").innerHTML = data.flow
        .map(
          (item, index) => `
            <li>
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${escapeHtml(item)}</strong>
            </li>`,
        )
        .join("");
    }

    function renderStack(query = "") {
      const normalized = query.trim().toLocaleLowerCase("th");
      const items = data.stack.filter((item) =>
        [item.name, item.role, item.why, item.alternative]
          .join(" ")
          .toLocaleLowerCase("th")
          .includes(normalized),
      );

      document.querySelector("#stack-list").innerHTML = items.length
        ? items
            .map(
              (item, index) => `
                <details class="study-row">
                  <summary>
                    <span class="row-index">${String(index + 1).padStart(2, "0")}</span>
                    <span class="row-title">
                      <strong>${escapeHtml(item.name)}</strong>
                      <small>${escapeHtml(item.role)}</small>
                    </span>
                    <span class="row-action">เปิดเหตุผล</span>
                  </summary>
                  <div class="reason-grid">
                    <div><span>ทำไมใช้</span><p>${escapeHtml(item.why)}</p></div>
                    <div><span>ถ้าเอาออก</span><p>${escapeHtml(item.remove)}</p></div>
                    <div><span>ทางเลือก</span><p>${escapeHtml(item.alternative)}</p></div>
                    <div><span>ข้อแลกเปลี่ยน</span><p>${escapeHtml(item.tradeoff)}</p></div>
                  </div>
                </details>`,
            )
            .join("")
        : '<p class="empty-state">ไม่พบ Technology ที่ตรงกับคำค้น</p>';
    }

    function renderDefense(layer = "all") {
      const items = data.codeDefense.filter((item) => layer === "all" || item.layer === layer);
      document.querySelector("#defense-list").innerHTML = items
        .map(
          (item, index) => `
            <details class="study-row code-row">
              <summary>
                <span class="row-index">${String(index + 1).padStart(2, "0")}</span>
                <span class="row-title">
                  <strong>${escapeHtml(item.file)}</strong>
                  <small>${escapeHtml(item.layer)} · ${escapeHtml(item.code)}</small>
                </span>
                <span class="row-action">ป้องกันคำตอบ</span>
              </summary>
              <div class="defense-answer">
                <div><span>ทำอะไร</span><p>${escapeHtml(item.purpose)}</p></div>
                <div><span>ทำไมต้องมี</span><p>${escapeHtml(item.why)}</p></div>
                <div class="remove-case"><span>ถ้าเอาออก</span><p>${escapeHtml(item.remove)}</p></div>
              </div>
            </details>`,
        )
        .join("");
    }

    function renderDefenseFilters() {
      const select = document.querySelector("#defense-filter");
      const layers = [...new Set(data.codeDefense.map((item) => item.layer))];
      select.insertAdjacentHTML(
        "beforeend",
        layers.map((layer) => `<option value="${escapeHtml(layer)}">${escapeHtml(layer)}</option>`).join(""),
      );
    }

    function renderDemo() {
      const completed = new Set(state.completedDemo);
      document.querySelector("#demo-list").innerHTML = data.demoSteps
        .map(
          (step, index) => `
            <li class="demo-step ${completed.has(step.id) ? "is-complete" : ""}">
              <label>
                <input type="checkbox" data-demo-id="${escapeHtml(step.id)}" ${
                  completed.has(step.id) ? "checked" : ""
                } />
                <span class="demo-index">${String(index + 1).padStart(2, "0")}</span>
                <span class="demo-content">
                  <strong>${escapeHtml(step.title)}</strong>
                  <span>${escapeHtml(step.action)}</span>
                  <small><b>เหตุผล:</b> ${escapeHtml(step.why)}</small>
                  <small><b>ทางสำรอง:</b> ${escapeHtml(step.fallback)}</small>
                </span>
              </label>
            </li>`,
        )
        .join("");
    }

    function currentQuestion() {
      return (
        data.mockQuestions.find((question) => question.id === state.currentQuestionId) ||
        data.mockQuestions[0]
      );
    }

    function renderQuestion() {
      const question = currentQuestion();
      if (!question) return;
      state.currentQuestionId = question.id;
      document.querySelector("#mock-category").textContent = question.category;
      document.querySelector("#mock-counter").textContent = `${
        data.mockQuestions.findIndex((item) => item.id === question.id) + 1
      } / ${data.mockQuestions.length}`;
      document.querySelector("#mock-question").textContent = question.question;
      document.querySelector("#mock-answer-copy").textContent = question.answer;
      document.querySelector("#mock-answer").hidden = true;
      document.querySelector("#reveal-answer").setAttribute("aria-expanded", "false");

      const confidence = Number(state.confidence[question.id] ?? -1);
      document.querySelectorAll("[data-confidence]").forEach((button) => {
        button.classList.toggle("is-selected", Number(button.dataset.confidence) === confidence);
      });
      saveState();
    }

    function updateReadiness() {
      const readyQuestions = Object.entries(state.confidence)
        .filter(([, confidence]) => Number(confidence) === 2)
        .map(([id]) => id);
      const completed = [...new Set([...state.completedDemo, ...readyQuestions])];
      const total = data.demoSteps.length + data.mockQuestions.length;
      const progress = calculateProgress(completed, total);
      document.querySelector("#readiness-value").textContent = progress;
      const progressElement = document.querySelector("#readiness-progress");
      progressElement.value = progress;
      progressElement.textContent = `${progress}%`;
      document.querySelector("#readiness-copy").textContent =
        progress >= 80
          ? "พร้อมเข้าสู่รอบจำลองสอบเต็มรูปแบบ"
          : progress >= 40
            ? "แกนเริ่มแน่นแล้ว ฝึกตอบออกเสียงต่อ"
            : "เริ่มจากเข้าใจ Flow หลักหนึ่งรอบ";
    }

    document.querySelector("#project-pitch").textContent = data.pitch;
    document.querySelector("#ai-disclosure").textContent = data.aiDisclosure;
    document.querySelector("#exam-distance").textContent = formatExamDistance(
      getBangkokDate(),
      data.meta.examDate,
    );

    renderFlow();
    renderStack();
    renderDefenseFilters();
    renderDefense();
    renderDemo();
    renderQuestion();
    updateReadiness();
    setActiveView(state.activeView);

    document.querySelectorAll("[data-view-target]").forEach((button) => {
      button.addEventListener("click", () => setActiveView(button.dataset.viewTarget, true));
    });

    document.querySelector("#stack-search").addEventListener("input", (event) => {
      renderStack(event.target.value);
    });

    document.querySelector("#defense-filter").addEventListener("change", (event) => {
      renderDefense(event.target.value);
    });

    document.querySelector("#demo-list").addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-demo-id]");
      if (!checkbox) return;
      const completed = new Set(state.completedDemo);
      if (checkbox.checked) completed.add(checkbox.dataset.demoId);
      else completed.delete(checkbox.dataset.demoId);
      state.completedDemo = [...completed];
      checkbox.closest(".demo-step")?.classList.toggle("is-complete", checkbox.checked);
      saveState();
      updateReadiness();
    });

    document.querySelector("#reveal-answer").addEventListener("click", (event) => {
      const answer = document.querySelector("#mock-answer");
      answer.hidden = !answer.hidden;
      event.currentTarget.setAttribute("aria-expanded", String(!answer.hidden));
      if (!answer.hidden) answer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    document.querySelector("#next-question").addEventListener("click", () => {
      const next = selectNextQuestion(data.mockQuestions, state.currentQuestionId);
      if (next) state.currentQuestionId = next.id;
      renderQuestion();
    });

    document.querySelector(".confidence-actions").addEventListener("click", (event) => {
      const button = event.target.closest("[data-confidence]");
      if (!button) return;
      state.confidence[state.currentQuestionId] = Number(button.dataset.confidence);
      saveState();
      renderQuestion();
      document.querySelector("#mock-answer").hidden = false;
      document.querySelector("#reveal-answer").setAttribute("aria-expanded", "true");
      updateReadiness();
      showToast("บันทึกระดับความมั่นใจแล้ว");
    });

    document.querySelectorAll("[data-copy-target]").forEach((button) => {
      button.addEventListener("click", async () => {
        const text = document.querySelector(`#${button.dataset.copyTarget}`)?.textContent || "";
        try {
          await navigator.clipboard.writeText(text);
          showToast("คัดลอกแล้ว");
        } catch {
          showToast("เลือกข้อความแล้วกดคัดลอกด้วยตนเอง");
        }
      });
    });

    document.querySelector("#reset-progress").addEventListener("click", () => {
      if (!root.confirm("ล้าง Checklist และระดับความมั่นใจทั้งหมดหรือไม่?")) return;
      state = { ...defaultState };
      saveState();
      renderDemo();
      renderQuestion();
      updateReadiness();
      showToast("ล้าง Progress แล้ว");
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.ProjectDefenseApp = api;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initializeBrowserApp, { once: true });
    } else {
      initializeBrowserApp();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
