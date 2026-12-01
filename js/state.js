const STORAGE_KEY = "academic_track_v4_en";

const DEFAULT_STATE = {
  role: "student", // "student" | "mentor"
  activeView: "assessment",
  activeLessonId: "db-intro",

  // Step 1: 10-Question Database Assessment + Question 10 ERD Image Submission
  dbTestCompleted: false,
  dbMcqScore: 0, // out of 9
  erdSubmission: {
    status: "not_submitted", // "not_submitted" | "pending_review" | "approved" | "revision_requested"
    imageDataUrl: "",
    fileName: "",
    score: null,
    feedback: ""
  },

  // Step 2: Track & Placement
  selectedTrack: "Frontend Development",
  assignedLevel: "Beginner",

  // Anti-cheat
  violations: 0,
  examLockedUntil: null,

  // roadmap.sh node states: { [nodeId]: 'none' | 'learning' | 'done' | 'skip' }
  nodeStatuses: {},

  // Lesson & Task progress
  lessonProgress: {},

  // Capstone Final Project
  finalProject: {
    status: "not_submitted", // "not_submitted" | "pending_review" | "revision_requested" | "approved"
    repoUrl: "",
    score: null,
    feedback: "",
    stars: 0
  },

  portfolioPublic: true,
  itemVisibility: {},
  linkedInRows: []
};

let appState = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    // Handle storage quota if image is very large
  }
}

function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  appState = structuredClone(DEFAULT_STATE);
  location.reload();
}
