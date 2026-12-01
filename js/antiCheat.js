let activeExamType = null;
let lockTimerInterval = null;

function enableExamGuard(examType) {
  activeExamType = examType;
  const banner = document.getElementById("antiCheatBanner");
  const vCount = document.getElementById("violationCount");
  if (banner) banner.classList.remove("d-none");
  if (vCount) vCount.textContent = appState.violations;
}

function disableExamGuard() {
  activeExamType = null;
  const banner = document.getElementById("antiCheatBanner");
  if (banner) banner.classList.add("d-none");
}

function registerViolation() {
  if (!activeExamType) return;

  appState.violations += 1;
  saveState();

  const vCount = document.getElementById("violationCount");
  if (vCount) vCount.textContent = appState.violations;

  if (appState.violations === 1) {
    alert(
      "Warning (Violation 1 of 2):\nLeaving the assessment page or switching browser tabs is prohibited. A second violation will terminate your attempt and lock the test for 1 hour."
    );
  } else if (appState.violations >= 2) {
    appState.examLockedUntil = Date.now() + 60 * 60 * 1000;
    appState.violations = 0;
    saveState();

    disableExamGuard();
    document.getElementById("activeQuizContainer")?.classList.add("d-none");
    document.getElementById("dbIntroCard")?.classList.remove("d-none");
    updateExamLockUI();

    alert("Assessment Terminated due to repeated page switches. You may retry after 1 hour.");
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && activeExamType) registerViolation();
});

window.addEventListener("blur", () => {
  if (activeExamType) registerViolation();
});

function isExamLocked() {
  if (!appState.examLockedUntil) return false;
  if (Date.now() >= appState.examLockedUntil) {
    appState.examLockedUntil = null;
    saveState();
    return false;
  }
  return true;
}

function updateExamLockUI() {
  const alertBox = document.getElementById("examLockAlert");
  const countdownEl = document.getElementById("examLockCountdown");
  if (!alertBox) return;

  if (lockTimerInterval) clearInterval(lockTimerInterval);

  if (!isExamLocked()) {
    alertBox.classList.add("d-none");
    return;
  }

  alertBox.classList.remove("d-none");
  const updateClock = () => {
    const remaining = appState.examLockedUntil - Date.now();
    if (remaining <= 0) {
      appState.examLockedUntil = null;
      saveState();
      alertBox.classList.add("d-none");
      clearInterval(lockTimerInterval);
      return;
    }
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    countdownEl.textContent = `(Time remaining: ${mins}m ${secs}s)`;
  };

  updateClock();
  lockTimerInterval = setInterval(updateClock, 1000);
}

function demoUnlockExam() {
  appState.examLockedUntil = null;
  appState.violations = 0;
  saveState();
  updateExamLockUI();
}
