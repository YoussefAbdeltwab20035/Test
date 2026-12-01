let currentTestMode = null; // "database" | "placement"
let selectedRoadmapNodeId = null;
let pendingDiagramDataUrl = "";
let pendingDiagramFileName = "";
let toastInstance = null;

document.addEventListener("DOMContentLoaded", () => {
  toastInstance = new bootstrap.Toast(document.getElementById("appToast"), { delay: 3000 });
  updateExamLockUI();
  navigateTo(appState.activeView || "assessment");
});

function showToast(msg) {
  const body = document.getElementById("appToastBody");
  if (!body || !toastInstance) return;
  body.textContent = msg;
  toastInstance.show();
}

// ==========================================
// NAVIGATION & ROLE SWITCHING
// ==========================================
function navigateTo(viewName, e) {
  if (e) e.preventDefault();
  if (activeExamType) {
    registerViolation();
    return;
  }

  appState.activeView = viewName;
  saveState();

  document.querySelectorAll(".app-view").forEach((v) => v.classList.add("d-none"));
  document.getElementById(`view-${viewName}`)?.classList.remove("d-none");

  document.querySelectorAll("#topMainNav .nav-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  syncAllViews();
}

function openLessonById(lessonId) {
  appState.activeLessonId = lessonId;
  saveState();
  navigateTo("lesson");
}

function switchRole(role) {
  appState.role = role;
  saveState();

  const studentBtn = document.getElementById("roleStudentBtn");
  const mentorBtn = document.getElementById("roleMentorBtn");
  const mainNav = document.getElementById("topMainNav");

  if (role === "mentor") {
    mentorBtn.classList.replace("btn-outline-light", "btn-success");
    mentorBtn.classList.add("fw-semibold");
    studentBtn.classList.replace("btn-success", "btn-outline-light");
    mainNav.classList.add("d-none");
    navigateTo("mentor");
  } else {
    studentBtn.classList.replace("btn-outline-light", "btn-success");
    mentorBtn.classList.replace("btn-success", "btn-outline-light");
    mainNav.classList.remove("d-none");
    navigateTo("assessment");
  }
}

function syncAllViews() {
  updateTopBadges();
  renderDatabaseResultCard();
  renderRoadmapGraph();
  renderW3LessonView();
  renderMostaqlPortfolio();
  renderLinkedInSection();
  renderMentorQueue();
}

function updateTopBadges() {
  const completedCount = getCompletedProjectsList().length;
  const levelNum = Math.min(5, 1 + completedCount);

  const navLevel = document.getElementById("navLevelBadge");
  if (navLevel) navLevel.innerHTML = `<i class="bi bi-trophy-fill me-1"></i> Level ${levelNum}`;

  const pendingCount =
    (appState.erdSubmission.status === "pending_review" ? 1 : 0) +
    (appState.finalProject.status === "pending_review" ? 1 : 0);

  const pendingBadge = document.getElementById("mentorPendingBadge");
  if (pendingBadge) {
    pendingBadge.textContent = String(pendingCount);
    pendingBadge.classList.toggle("d-none", pendingCount === 0);
  }
}

// ==========================================
// VIEW 1: 10-QUESTION DB TEST + ERD UPLOAD
// ==========================================
function startDatabaseTest() {
  if (isExamLocked()) {
    updateExamLockUI();
    return;
  }
  currentTestMode = "database";
  pendingDiagramDataUrl = "";
  pendingDiagramFileName = "";
  renderQuizForm(
    "Database Fundamentals Assessment (10 Questions)",
    "Answer the 9 MCQs and upload your ERD Diagram image in Question 10 for Mentor evaluation.",
    APP_DATA.databaseQuestions
  );
  enableExamGuard("database");
}

function skipDatabaseTest() {
  openChatbotAutomatically(
    "Database test skipped. Tell me what you enjoy most so I can guide you to the right career track:"
  );
}

function selectTrackAndPromptPlacement(trackName) {
  appState.selectedTrack = trackName;
  saveState();

  const box = document.getElementById("placementBox");
  const label = document.getElementById("selectedTrackText");
  if (box && label) {
    label.textContent = trackName;
    box.classList.remove("d-none");
  }
}

function startPlacementTest() {
  if (isExamLocked()) {
    updateExamLockUI();
    return;
  }
  currentTestMode = "placement";
  renderQuizForm(
    `Placement Test — ${appState.selectedTrack}`,
    "Determines your starting level (Beginner / Intermediate / Advanced).",
    APP_DATA.placementQuestions
  );
  enableExamGuard("placement");
}

function skipPlacementTest() {
  appState.assignedLevel = "Beginner";
  saveState();
  showToast("Assigned Level: Beginner. Opening your interactive roadmap!");
  navigateTo("roadmap");
}

function renderQuizForm(title, subtitle, questions) {
  document.getElementById("dbIntroCard").classList.add("d-none");
  const container = document.getElementById("activeQuizContainer");
  container.classList.remove("d-none");

  document.getElementById("activeQuizTitle").textContent = title;
  document.getElementById("activeQuizSubtitle").textContent = subtitle;

  document.getElementById("activeQuizQuestions").innerHTML = questions
    .map((q, idx) => {
      if (q.type === "diagram") {
        return `
          <div class="mb-3 p-3 rounded-3 bg-warning-subtle border border-warning">
            <span class="badge bg-dark mb-2">Question ${idx + 1} — Diagram Upload (Mentor Graded)</span>
            <p class="fw-bold mb-2">${idx + 1}. ${q.question}</p>
            <p class="fs-xs text-muted mb-2">${q.rubricHint}</p>
            <input type="file" id="erdFileInput" class="form-control form-control-sm mb-2" accept="image/*"
              onchange="handleErdFileUpload(event)" />
            <div id="erdUploadPreview" class="mt-2"></div>
          </div>
        `;
      }

      return `
        <div class="mb-3 p-3 rounded-3 bg-light border">
          <p class="fw-bold mb-2">${idx + 1}. ${q.question}</p>
          ${q.options
            .map(
              (opt, oIdx) => `
              <div class="form-check mb-1">
                <input class="form-check-input" type="radio" name="q_${q.id}" id="${q.id}_${oIdx}" value="${oIdx}">
                <label class="form-check-label" for="${q.id}_${oIdx}">${opt}</label>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    })
    .join("");
}

function handleErdFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  pendingDiagramFileName = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    pendingDiagramDataUrl = e.target.result;
    const preview = document.getElementById("erdUploadPreview");
    if (preview) {
      preview.innerHTML = `
        <div class="small text-success fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i> Attached: ${file.name}</div>
        <img src="${pendingDiagramDataUrl}" alt="ERD Preview" class="img-thumbnail" style="max-height: 180px;" />
      `;
    }
  };
  reader.readAsDataURL(file);
}

function cancelActiveTest() {
  disableExamGuard();
  currentTestMode = null;
  document.getElementById("activeQuizContainer").classList.add("d-none");
  document.getElementById("dbIntroCard").classList.remove("d-none");
}

function submitActiveTest() {
  const questions =
    currentTestMode === "database"
      ? APP_DATA.databaseQuestions
      : APP_DATA.placementQuestions;

  let correctCount = 0;
  for (const q of questions) {
    if (q.type === "diagram") continue;
    const sel = document.querySelector(`input[name="q_${q.id}"]:checked`);
    if (!sel) {
      showToast("Please answer all multiple-choice questions before submitting.");
      return;
    }
    if (Number(sel.value) === q.correct) correctCount++;
  }

  if (currentTestMode === "database" && !pendingDiagramDataUrl) {
    showToast("Please upload an image for Question 10 (ERD Diagram) before submitting.");
    return;
  }

  disableExamGuard();
  document.getElementById("activeQuizContainer").classList.add("d-none");
  document.getElementById("dbIntroCard").classList.remove("d-none");

  if (currentTestMode === "database") {
    appState.dbTestCompleted = true;
    appState.dbMcqScore = correctCount;
    appState.erdSubmission = {
      status: "pending_review",
      imageDataUrl: pendingDiagramDataUrl,
      fileName: pendingDiagramFileName || "erd_diagram.png",
      score: null,
      feedback: ""
    };
    if (correctCount >= 6) {
      appState.nodeStatuses["db-intro"] = "done";
    }
    saveState();
    syncAllViews();

    openChatbotAutomatically(
      `You scored **${correctCount}/9** on the Database MCQs, and your **Question 10 ERD Diagram** was sent to the **Mentor Dashboard** for manual review!\n\nNow tell me: what area do you enjoy most so I can recommend your best track?`
    );
  } else {
    const ratio = correctCount / questions.length;
    if (ratio >= 0.85) appState.assignedLevel = "Advanced";
    else if (ratio >= 0.5) appState.assignedLevel = "Intermediate";
    else appState.assignedLevel = "Beginner";
    saveState();
    showToast(`Placement Level Assigned: ${appState.assignedLevel}`);
    navigateTo("roadmap");
  }
}

function renderDatabaseResultCard() {
  const card = document.getElementById("dbResultCard");
  if (!card) return;
  if (!appState.dbTestCompleted) {
    card.classList.add("d-none");
    return;
  }

  card.classList.remove("d-none");
  document.getElementById("dbScoreBadge").textContent = `${appState.dbMcqScore} / 9 MCQs`;
  document.getElementById("dbResultMessage").textContent =
    appState.dbMcqScore >= 6
      ? "Strong Database foundation! Proceed to choose your track or chat with the AI Advisor."
      : "Consider reviewing the Database Fundamentals lesson to strengthen your core concepts.";

  const erd = appState.erdSubmission;
  const erdLine = document.getElementById("dbDiagramStatusLine");
  if (erd.status === "pending_review") {
    erdLine.innerHTML = `<span class="badge bg-warning text-dark">Q10 ERD Diagram: Pending Mentor Review</span> <span class="text-muted">(Switch to Mentor role in the top bar to grade it)</span>`;
  } else if (erd.status === "approved") {
    erdLine.innerHTML = `<span class="badge bg-success">Q10 ERD Diagram Graded: ${erd.score}/100</span> — <strong>${erd.feedback}</strong>`;
  }
}

function openChatbotForDiscovery() {
  openChatbotAutomatically("Tell me what you enjoy most (UI Design, Data Analysis, Backend Logic, or Cyber Security) so I can guide you:");
}

// ==========================================
// VIEW 2: INTERACTIVE MIND-MAP ROADMAPS
// ==========================================
function switchRoadmapTrack(trackName) {
  appState.selectedTrack = trackName;
  selectedRoadmapNodeId = null;
  saveState();
  renderRoadmapGraph();
}

function renderRoadmapGraph() {
  const container = document.getElementById("roadmapGraphContainer");
  if (!container) return;

  const track = appState.selectedTrack || "Frontend Development";
  document.getElementById("roadmapHeaderTitle").textContent = `${track} Roadmap`;
  document.getElementById("roadmapLevelPill").textContent = `${appState.assignedLevel} Level`;

  document.querySelectorAll("#roadmapTrackTabs button").forEach((btn) => {
    const active = btn.dataset.track === track;
    btn.classList.toggle("btn-dark", active);
    btn.classList.toggle("fw-semibold", active);
    btn.classList.toggle("btn-light", !active);
  });

  const nodes = APP_DATA.roadmapsByTrack[track] || APP_DATA.roadmapsByTrack["Frontend Development"];
  let doneCount = 0;

  const rowsHTML = nodes
    .map((node, idx) => {
      const lProg = getLessonProgress(node.lessonId);
      let status = appState.nodeStatuses[node.id] || "none";
      if (lProg.taskStatus === "passed" || (node.id === "db-intro" && lProg.quizPassed)) {
        status = "done";
      }
      if (status === "done" || status === "skip") doneCount++;

      const isSelected = selectedRoadmapNodeId === node.id;
      const branchesHTML = node.branches
        .map(
          (b) => `
          <div class="rm-branch-item" onclick="openLessonById('${node.lessonId}')">
            <span><i class="bi bi-play-fill text-dark me-1"></i>${b}</span>
            <i class="bi bi-check-circle-fill ${status === "done" ? "text-success" : "text-secondary opacity-50"}"></i>
          </div>
        `
        )
        .join("");

      return `
        ${idx > 0 ? '<div class="rm-spine"></div>' : ""}
        <div class="rm-row">
          <div class="text-end d-none d-md-block">
            ${
              idx === 1
                ? `<div class="p-2 px-3 rounded bg-light border small text-muted d-inline-block">
                    Click any yellow box to update progress or open its hands-on lesson.
                   </div>`
                : ""
            }
          </div>

          <div class="text-center">
            <div class="rm-node-main ${status}" onclick="toggleRoadmapNodeToolbar('${node.id}')">
              ${node.title}
            </div>
            ${
              isSelected
                ? `
                  <div class="rm-status-toolbar">
                    <button type="button" onclick="setRoadmapNodeStatus('${node.id}', 'learning')">📖 Learning</button>
                    <button type="button" onclick="setRoadmapNodeStatus('${node.id}', 'done')">✓ Done</button>
                    <button type="button" onclick="setRoadmapNodeStatus('${node.id}', 'skip')">✕ Skip</button>
                    <button type="button" class="text-primary" onclick="openLessonById('${node.lessonId}')">Open Lesson ↗</button>
                  </div>
                `
                : ""
            }
          </div>

          <div class="d-flex align-items-center gap-2">
            <span class="rm-connector-line d-none d-md-inline-block"></span>
            <div class="rm-branch-list flex-fill">${branchesHTML}</div>
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = rowsHTML;

  const pct = Math.round((doneCount / nodes.length) * 100);
  document.getElementById("roadmapPercentText").textContent = `${pct}%`;
  document.getElementById("roadmapProgressBar").style.width = `${pct}%`;

  const fpStatus = document.getElementById("finalProjectMiniStatus");
  if (fpStatus) {
    const fp = appState.finalProject;
    fpStatus.textContent =
      fp.status === "approved"
        ? `Approved (${fp.score}/100 ★${fp.stars})`
        : fp.status === "pending_review"
        ? "Pending Mentor Review"
        : "Not submitted";
  }
}

function toggleRoadmapNodeToolbar(nodeId) {
  selectedRoadmapNodeId = selectedRoadmapNodeId === nodeId ? null : nodeId;
  renderRoadmapGraph();
}

function setRoadmapNodeStatus(nodeId, status) {
  appState.nodeStatuses[nodeId] = status;
  saveState();
  renderRoadmapGraph();
  showToast(`Node status updated to: ${status.toUpperCase()}`);
}

// ==========================================
// VIEW 3: LESSONS & CUMULATIVE TASKS
// ==========================================
function getLessonProgress(lessonId) {
  if (!appState.lessonProgress[lessonId]) {
    appState.lessonProgress[lessonId] = {
      approved: false,
      quizPassed: false,
      taskStatus: "none",
      taskScore: 0,
      activeVariant: "A",
      unlockAt: null,
      stars: 0
    };
  }
  return appState.lessonProgress[lessonId];
}

function renderW3LessonView() {
  const sidebar = document.getElementById("w3SidebarList");
  if (!sidebar) return;

  const currentIdx = Math.max(
    0,
    APP_DATA.lessons.findIndex((l) => l.id === appState.activeLessonId)
  );
  const lesson = APP_DATA.lessons[currentIdx];
  const prog = getLessonProgress(lesson.id);

  sidebar.innerHTML =
    `<div class="w3-sidebar-heading">Course Curriculum</div>` +
    APP_DATA.lessons
      .map((item) => {
        const p = getLessonProgress(item.id);
        const isDone = item.hasPracticalTask ? p.taskStatus === "passed" : p.quizPassed;
        return `
          <button class="w3-sidebar-item ${item.id === lesson.id ? "active" : ""}"
            onclick="openLessonById('${item.id}')">
            <span>${item.sidebarTitle}</span>
            ${isDone ? '<i class="bi bi-check-circle-fill"></i>' : ""}
          </button>
        `;
      })
      .join("");

  document.getElementById("lessonCategoryBadge").textContent = lesson.category;
  document.getElementById("lessonMainTitle").textContent = lesson.title;
  document.getElementById("lessonStepCounter").textContent = `Lesson ${currentIdx + 1} of ${APP_DATA.lessons.length}`;
  document.getElementById("lessonTopProgress").style.width = `${Math.round(
    ((currentIdx + 1) / APP_DATA.lessons.length) * 100
  )}%`;

  document.getElementById("lessonBodyContent").innerHTML = lesson.contentHTML;
  document.getElementById("lessonApproveCheckbox").checked = prog.approved;

  const quizBadge = document.getElementById("lessonQuizBadge");
  quizBadge.textContent = prog.quizPassed ? "Passed ✓ (80%+)" : "Pass Score: 80%";
  quizBadge.className = `badge ${prog.quizPassed ? "bg-success" : "bg-secondary"}`;

  document.getElementById("lessonQuizContainer").innerHTML = lesson.quiz
    .map(
      (q, qIdx) => `
      <div class="mb-3">
        <p class="small fw-bold mb-1">${qIdx + 1}. ${q.q}</p>
        ${q.options
          .map(
            (opt, oIdx) => `
            <div class="form-check">
              <input class="form-check-input" type="radio" name="lq_${qIdx}" id="lq_${qIdx}_${oIdx}" value="${oIdx}">
              <label class="form-check-label small" for="lq_${qIdx}_${oIdx}">${opt}</label>
            </div>
          `
          )
          .join("")}
      </div>
    `
    )
    .join("");

  const taskCard = document.getElementById("lessonTaskCard");
  if (!lesson.hasPracticalTask) {
    taskCard.classList.add("d-none");
    return;
  }

  taskCard.classList.remove("d-none");
  if (prog.taskStatus === "failed_wait" && prog.unlockAt && Date.now() >= prog.unlockAt) {
    prog.activeVariant = "B";
    prog.taskStatus = "none";
    prog.unlockAt = null;
    saveState();
  }

  const activeTask = prog.activeVariant === "B" ? lesson.taskB : lesson.taskA;

  taskCard.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h5 class="fw-bold mb-0"><i class="bi bi-code-square text-primary me-1"></i> Cumulative Practical Task (Pass: 70/100)</h5>
      <span class="badge ${prog.activeVariant === "B" ? "bg-warning text-dark" : "bg-dark"}">
        Active Variant: Task ${prog.activeVariant}
      </span>
    </div>
    <p class="fw-bold small mb-1">${activeTask.title}</p>
    <p class="text-muted small mb-3">${activeTask.requirements}</p>

    ${
      prog.taskStatus === "passed"
        ? `<div class="alert alert-success mb-0 small fw-bold">
            ✓ Task Approved with ${prog.taskScore}/100 (${"★".repeat(prog.stars)}) and auto-published to your Portfolio!
           </div>`
        : prog.taskStatus === "failed_wait"
        ? `<div class="alert alert-warning small mb-0">
            <strong>Score (${prog.taskScore}/100) is below 70.</strong> Retakes are locked for <strong>48 hours</strong> for academic integrity, after which <strong>Task B</strong> unlocks.
            <div class="mt-2">
              <button class="btn btn-sm btn-dark" onclick="demoUnlockTaskB('${lesson.id}')">
                Demo: Fast-Forward 48h & Unlock Task B
              </button>
            </div>
           </div>`
        : `<div class="d-flex gap-2 flex-wrap">
            <button class="btn btn-success btn-sm px-3 fw-bold" onclick="evaluateLessonTask('${lesson.id}', true)">
              Submit Task (Simulate Pass 92/100)
            </button>
            <button class="btn btn-outline-danger btn-sm px-3" onclick="evaluateLessonTask('${lesson.id}', false)">
              Simulate Fail (55/100 -> 48h Lock)
            </button>
           </div>`
    }
  `;
}

function navigateLesson(delta) {
  const idx = APP_DATA.lessons.findIndex((l) => l.id === appState.activeLessonId);
  const nextIdx = Math.min(APP_DATA.lessons.length - 1, Math.max(0, idx + delta));
  openLessonById(APP_DATA.lessons[nextIdx].id);
}

function toggleCurrentLessonApprove(checked) {
  const prog = getLessonProgress(appState.activeLessonId);
  prog.approved = checked;
  saveState();
}

function submitCurrentLessonQuiz() {
  const lesson = APP_DATA.lessons.find((l) => l.id === appState.activeLessonId);
  const prog = getLessonProgress(lesson.id);

  if (!prog.approved) {
    showToast("Please check the lesson approval box first.");
    return;
  }

  let correct = 0;
  for (let i = 0; i < lesson.quiz.length; i++) {
    const sel = document.querySelector(`input[name="lq_${i}"]:checked`);
    if (!sel) {
      showToast("Please answer all Quick Quiz questions.");
      return;
    }
    if (Number(sel.value) === lesson.quiz[i].correct) correct++;
  }

  const pct = (correct / lesson.quiz.length) * 100;
  if (pct >= 80) {
    prog.quizPassed = true;
    saveState();
    syncAllViews();
    showToast(`Passed with ${pct}%! Practical task unlocked.`);
  } else {
    showToast(`Scored ${pct}% (80% required). Please retry.`);
  }
}

function evaluateLessonTask(lessonId, pass) {
  const prog = getLessonProgress(lessonId);
  if (!prog.approved || !prog.quizPassed) {
    showToast("Complete the lesson approval and 80% Quick Quiz first.");
    return;
  }

  if (pass) {
    prog.taskStatus = "passed";
    prog.taskScore = 92;
    prog.stars = 5;
    appState.nodeStatuses[lessonId] = "done";
    saveState();
    syncAllViews();
    showToast("Task approved (92/100) and added to your Portfolio!");
  } else {
    prog.taskStatus = "failed_wait";
    prog.taskScore = 55;
    prog.unlockAt = Date.now() + 48 * 60 * 60 * 1000;
    saveState();
    renderW3LessonView();
    showToast("Score below 70 — 48-hour cooldown activated.");
  }
}

function demoUnlockTaskB(lessonId) {
  const prog = getLessonProgress(lessonId);
  prog.activeVariant = "B";
  prog.taskStatus = "none";
  prog.unlockAt = null;
  saveState();
  renderW3LessonView();
  showToast("Alternative Task B unlocked!");
}

// ==========================================
// MENTOR DASHBOARD (ERD DIAGRAM + CAPSTONE)
// ==========================================
function submitFinalProject() {
  const url = document.getElementById("githubRepoInput").value.trim();
  if (!url || !url.startsWith("http")) {
    showToast("Please enter a valid GitHub repository URL.");
    return;
  }

  appState.finalProject = {
    status: "pending_review",
    repoUrl: url,
    score: null,
    feedback: "",
    stars: 0
  };
  saveState();
  syncAllViews();
  showToast("Capstone submitted! Switch to Mentor role in the top bar to evaluate it.");
}

function renderMentorQueue() {
  const container = document.getElementById("mentorQueueList");
  if (!container) return;

  const erd = appState.erdSubmission;
  const fp = appState.finalProject;

  if (erd.status === "not_submitted" && fp.status === "not_submitted") {
    container.innerHTML = `
      <div class="alert alert-light border rounded-4 p-4">
        No student submissions in the review queue yet. Switch to <strong>Student</strong> mode to upload an ERD diagram in the Database Assessment or submit a Capstone GitHub link.
      </div>
    `;
    return;
  }

  let html = "";

  // 1. Question 10 ERD Diagram Review Card
  if (erd.status !== "not_submitted") {
    html += `
      <div class="card border-0 shadow-sm rounded-4 p-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <span class="badge bg-warning text-dark mb-1">Database Assessment — Question 10 (ERD Diagram)</span>
            <h5 class="fw-bold mb-0">Student: Youssef Abdel-Tawab</h5>
            <small class="text-muted">Uploaded File: ${erd.fileName}</small>
          </div>
          <span class="badge ${erd.status === "approved" ? "bg-success" : "bg-warning text-dark"}">
            ${erd.status.toUpperCase()}
          </span>
        </div>

        <div class="mb-3 p-3 bg-light rounded border text-center">
          <img src="${erd.imageDataUrl}" alt="Student ERD Submission" class="img-fluid rounded shadow-sm" style="max-height: 320px;" />
        </div>

        <div class="row g-3 bg-light p-3 rounded border">
          <div class="col-md-4">
            <label class="form-label small fw-bold">Diagram Score (out of 100):</label>
            <input type="number" id="mentorErdScoreInput" class="form-control" min="0" max="100" value="${erd.score || 90}" />
          </div>
          <div class="col-md-8">
            <label class="form-label small fw-bold">Mentor Feedback:</label>
            <input type="text" id="mentorErdFeedbackInput" class="form-control"
              value="${erd.feedback || "Accurate entities, PK/FK constraints, and M:N Enrollments junction table."}" />
          </div>
          <div class="col-12">
            <button class="btn btn-success fw-bold" onclick="mentorGradeErd()">
              <i class="bi bi-check2-circle me-1"></i> Approve & Publish Diagram Grade
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 2. Capstone Final Project Review Card
  if (fp.status !== "not_submitted") {
    html += `
      <div class="card border-0 shadow-sm rounded-4 p-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <span class="badge bg-primary mb-1">Frontend Track — Capstone Final Project</span>
            <h5 class="fw-bold mb-1">Student: Youssef Abdel-Tawab</h5>
            <a href="${fp.repoUrl}" target="_blank" class="small fw-bold"><i class="bi bi-github me-1"></i>${fp.repoUrl}</a>
          </div>
          <span class="badge ${fp.status === "approved" ? "bg-success" : "bg-warning text-dark"}">
            ${fp.status.toUpperCase()}
          </span>
        </div>
        <div class="row g-3 bg-light p-3 rounded border">
          <div class="col-md-4">
            <label class="form-label small fw-bold">Capstone Score (out of 100):</label>
            <input type="number" id="mentorScoreInput" class="form-control" min="0" max="100" value="${fp.score || 95}" />
          </div>
          <div class="col-md-8">
            <label class="form-label small fw-bold">Mentor Rubric Feedback:</label>
            <input type="text" id="mentorFeedbackInput" class="form-control"
              value="${fp.feedback || "Clean semantic HTML, responsive CSS Grid layout, and well-documented GitHub repo."}" />
          </div>
          <div class="col-12 d-flex gap-2">
            <button class="btn btn-success fw-bold" onclick="mentorEvaluateProject(true)">Approve & Publish to Portfolio</button>
            <button class="btn btn-outline-danger" onclick="mentorEvaluateProject(false)">Request Revision</button>
          </div>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

function mentorGradeErd() {
  const score = Number(document.getElementById("mentorErdScoreInput").value);
  const feedback = document.getElementById("mentorErdFeedbackInput").value.trim();

  appState.erdSubmission.status = "approved";
  appState.erdSubmission.score = score;
  appState.erdSubmission.feedback = feedback;
  if (score >= 70) {
    appState.nodeStatuses["db-intro"] = "done";
  }
  saveState();
  syncAllViews();
  showToast("ERD Diagram graded! Switch back to Student role to view your updated result.");
}

function mentorEvaluateProject(approved) {
  const score = Number(document.getElementById("mentorScoreInput").value);
  const feedback = document.getElementById("mentorFeedbackInput").value.trim();

  if (approved) {
    appState.finalProject.status = "approved";
    appState.finalProject.score = score;
    appState.finalProject.feedback = feedback;
    appState.finalProject.stars = score >= 90 ? 5 : 4;
    saveState();
    syncAllViews();
    showToast("Capstone approved and auto-published to Student Portfolio!");
  } else {
    appState.finalProject.status = "revision_requested";
    appState.finalProject.score = score;
    appState.finalProject.feedback = feedback;
    saveState();
    syncAllViews();
    showToast("Revision request sent to student.");
  }
}

// ==========================================
// VIEW 4: PORTFOLIO & RADAR CHART
// ==========================================
function getCompletedProjectsList() {
  const list = [];

  if (appState.erdSubmission.status === "approved") {
    list.push({
      id: "db-erd",
      title: "Database ERD Architecture Diagram",
      category: "Database Design",
      score: `${appState.erdSubmission.score}/100`,
      stars: appState.erdSubmission.score >= 85 ? 5 : 4,
      notes: appState.erdSubmission.feedback
    });
  }

  APP_DATA.lessons.forEach((l) => {
    if (!l.hasPracticalTask) return;
    const p = getLessonProgress(l.id);
    if (p.taskStatus === "passed") {
      list.push({
        id: l.id,
        title: p.activeVariant === "B" ? l.taskB.title : l.taskA.title,
        category: l.badge,
        score: `${p.taskScore}/100`,
        stars: p.stars,
        notes: l.title
      });
    }
  });

  if (appState.finalProject.status === "approved") {
    list.push({
      id: "final-project",
      title: "Capstone Project: Integrated Personal Web Portfolio",
      category: "Frontend + GitHub",
      score: `${appState.finalProject.score}/100`,
      stars: appState.finalProject.stars,
      notes: appState.finalProject.feedback,
      repoUrl: appState.finalProject.repoUrl
    });
  }
  return list;
}

function renderMostaqlPortfolio() {
  const grid = document.getElementById("portfolioProjectsGrid");
  if (!grid) return;

  const projects = getCompletedProjectsList();
  const levelNum = Math.min(5, 1 + projects.length);

  document.getElementById("portfolioLevelBadge").textContent = `Level ${levelNum}`;
  document.getElementById("portfolioRoleTitle").textContent = appState.selectedTrack || "Frontend Developer";
  document.getElementById("statProjectsCount").textContent = `${projects.length} Projects`;
  document.getElementById("statStars").textContent = projects.length > 0 ? "★★★★★" : "☆☆☆☆☆";

  document.getElementById("portfolioPublicToggle").checked = appState.portfolioPublic;
  const visBadge = document.getElementById("portfolioVisibilityBadge");
  visBadge.textContent = appState.portfolioPublic ? "Public" : "Private";
  visBadge.className = appState.portfolioPublic
    ? "badge bg-success-subtle text-success"
    : "badge bg-secondary-subtle text-secondary";

  renderHexRadarChart(projects.length);

  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="alert alert-light border text-center py-4 mb-0 small text-muted">
          No verified work yet. Complete a practical task in <strong>Lessons & Tasks</strong> or get your ERD diagram approved to populate your portfolio.
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = projects
    .map((item) => {
      const visible = appState.itemVisibility[item.id] !== false;
      return `
        <div class="col-md-6 ${!visible ? "private-project-card opacity-50" : ""}">
          <div class="card h-100 border rounded-3 overflow-hidden">
            <div class="project-thumb-banner">
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-warning text-dark">${item.category}</span>
                <span class="star-rating">${"★".repeat(item.stars)}</span>
              </div>
              <div class="fw-bold small">${item.title}</div>
            </div>
            <div class="p-3 d-flex flex-column flex-fill">
              <p class="fs-xs text-muted mb-2">${item.notes}</p>
              ${
                item.repoUrl
                  ? `<a href="${item.repoUrl}" target="_blank" class="fs-xs mb-2"><i class="bi bi-github me-1"></i>GitHub Repository</a>`
                  : ""
              }
              <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center no-print">
                <span class="fs-xs fw-bold text-success">Score: ${item.score}</span>
                <button class="btn btn-sm btn-outline-secondary py-0 fs-xs" onclick="toggleItemVisibility('${item.id}')">
                  <i class="bi ${visible ? "bi-eye-fill" : "bi-eye-slash-fill"} me-1"></i>
                  ${visible ? "Public" : "Private"}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderHexRadarChart(completedCount) {
  const svg = document.getElementById("skillsRadarSvg");
  if (!svg) return;

  const cx = 120;
  const cy = 95;
  const maxR = 60;
  const labels = ["Verified", "Projects", "Profile", "Quality", "Consistency", "Skills"];
  const values = [
    0.85,
    Math.min(1, 0.3 + completedCount * 0.16),
    0.9,
    Math.min(1, 0.4 + completedCount * 0.15),
    Math.min(1, 0.35 + completedCount * 0.16),
    Math.min(1, 0.45 + completedCount * 0.14)
  ];

  const pointAt = (i, r) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  let gridPolygons = "";
  [1, 0.66, 0.33].forEach((scale) => {
    const pts = labels.map((_, i) => pointAt(i, maxR * scale).join(",")).join(" ");
    gridPolygons += `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
  });

  const dataPts = values.map((v, i) => pointAt(i, maxR * v).join(",")).join(" ");
  const textEls = labels
    .map((lbl, i) => {
      const [lx, ly] = pointAt(i, maxR + 20);
      return `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="10" fill="#475569">${lbl}</text>`;
    })
    .join("");

  svg.innerHTML = `
    ${gridPolygons}
    <polygon points="${dataPts}" fill="rgba(37, 99, 235, 0.72)" stroke="#1d4ed8" stroke-width="2"/>
    ${textEls}
  `;
}

function togglePortfolioPublic() {
  appState.portfolioPublic = document.getElementById("portfolioPublicToggle").checked;
  saveState();
  renderMostaqlPortfolio();
}

function toggleItemVisibility(id) {
  const current = appState.itemVisibility[id] !== false;
  appState.itemVisibility[id] = !current;
  saveState();
  renderMostaqlPortfolio();
}

function exportCV() {
  window.print();
}

// ==========================================
// VIEW 5: REAL LINKEDIN BRIDGE & EXCEL
// ==========================================
function renderLinkedInSection() {
  const track = encodeURIComponent(appState.selectedTrack || "Frontend Developer");
  const jobsLink = document.getElementById("liveLinkedInJobsLink");
  const peopleLink = document.getElementById("liveLinkedInPeopleLink");

  if (jobsLink) {
    jobsLink.href = `https://www.linkedin.com/jobs/search/?keywords=${track}&location=Egypt`;
  }
  if (peopleLink) {
    peopleLink.href = `https://www.linkedin.com/search/results/people/?keywords=${track}%20Egypt`;
  }

  const container = document.getElementById("linkedInTableContainer");
  if (!container || appState.linkedInRows.length === 0) return;

  const headers = Object.keys(appState.linkedInRows[0]);
  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${appState.linkedInRows
            .map(
              (row) =>
                `<tr>${headers
                  .map((h) => {
                    const val = String(row[h] ?? "");
                    return val.startsWith("http")
                      ? `<td><a href="${val}" target="_blank" class="btn btn-sm btn-outline-primary">Open Link</a></td>`
                      : `<td>${val}</td>`;
                  })
                  .join("")}</tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function importLinkedInExcel(event) {
  const file = event.target.files?.[0];
  if (!file || typeof XLSX === "undefined") return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const workbook = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet);
    if (rows.length > 0) {
      appState.linkedInRows = rows;
      saveState();
      renderLinkedInSection();
      showToast(`Imported ${rows.length} rows from LinkedIn sheet!`);
    }
  };
  reader.readAsArrayBuffer(file);
}

function exportJobsToExcel() {
  if (typeof XLSX === "undefined") return;

  const rows =
    appState.linkedInRows.length > 0
      ? appState.linkedInRows
      : [
          {
            Track: appState.selectedTrack || "Frontend Development",
            Live_LinkedIn_Jobs_URL: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
              appState.selectedTrack || "Frontend Developer"
            )}&location=Egypt`,
            Live_LinkedIn_People_URL: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
              appState.selectedTrack || "Frontend Developer"
            )}%20Egypt`,
            Required_Skills: "HTML5, CSS3, JavaScript, Git, GitHub"
          }
        ];

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "LinkedIn_Data");
  XLSX.writeFile(wb, "LinkedIn_Track_Opportunities.xlsx");
  showToast("Excel sheet exported!");
}
