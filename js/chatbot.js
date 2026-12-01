const SESSION_GEMINI_KEY = "prototype_gemini_session_key";
let chatHistory = [];

function buildSystemPrompt() {
  const dbStatus = appState.dbTestCompleted
    ? `Completed (${appState.dbMcqScore}/9 MCQs, ERD status: ${appState.erdSubmission.status})`
    : "Not taken yet";

  return `
You are an interactive AI Career & Academic Track Tutor inside the "Academic Track Recommendation System".
- Student Context: Database Fundamentals = ${dbStatus} | Selected Track = ${appState.selectedTrack} | Level = ${appState.assignedLevel}.
- Reply strictly in clear, concise English (3 to 5 lines max) and end with a guiding question.
- Career Discovery Mapping:
  * Visual design, user interfaces, web experiences -> Frontend Development or UI/UX Design.
  * Logic, APIs, servers, system architecture -> Backend Development.
  * Numbers, statistics, data insights, dashboards -> Data Analysis / Data Science.
  * Protection, networking, ethical hacking, security -> Cyber Security.
- Guardrail: Explain concepts and give coding hints, NEVER write full solutions to graded assignments.
`;
}

const SMART_INTENTS = [
  {
    keywords: ["data", "analysis", "science", "statistics", "numbers", "analytics", "excel", "bi"],
    reply:
      "**Data Analysis / Data Science** is an ideal fit for analytical minds! You can strengthen your **SQL & Database** foundation right now and explore the Data Analysis roadmap.",
    suggestions: ["Open Data Analysis Roadmap", "Review Database Lesson"]
  },
  {
    keywords: ["frontend", "ui", "design", "visual", "web", "interface", "html", "css"],
    reply:
      "**Frontend Development** matches your passion for visual design and interactive interfaces! You will master **HTML5, CSS3, JavaScript, and GitHub** with cumulative hands-on tasks.",
    suggestions: ["Open Frontend Roadmap", "Take Placement Test"]
  },
  {
    keywords: ["backend", "logic", "server", "api", "algorithms", "database"],
    reply:
      "**Backend Development** is built for logical thinkers! Your **Database** foundation leads directly into building REST APIs, authentication, and server architecture.",
    suggestions: ["Open Backend Roadmap", "Review Database Lesson"]
  },
  {
    keywords: ["cyber", "security", "network", "hacking", "protection", "penetration"],
    reply:
      "**Cyber Security** suits investigative minds! Understanding web structures (HTML/JS) and SQL databases first will help you spot vulnerabilities like XSS and SQL Injection.",
    suggestions: ["Open Cyber Security Roadmap", "Open Frontend Roadmap"]
  },
  {
    keywords: ["solution", "code", "answer", "write it for me"],
    reply:
      "**Academic Integrity Guardrail:** I can explain concepts and provide step-by-step hints from your course materials, but I cannot provide complete solutions for graded tasks.",
    suggestions: ["Go to Lessons & Tasks"]
  }
];

function formatMessageHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, '<code class="bg-light px-1 rounded text-danger">$1</code>')
    .replace(/\n/g, "<br>");
}

function initChatbot() {
  const container = document.getElementById("chatMessages");
  if (!container || container.children.length > 0) return;

  appendChatMessage(
    "bot",
    "Hello! I am your **AI Track & Course Tutor**.\nTell me what you enjoy most so I can recommend the right track for you:",
    [
      "I enjoy UI design & web interfaces",
      "I enjoy data analysis & numbers",
      "I enjoy backend logic & APIs",
      "I enjoy security & networking"
    ]
  );
}

function openChatbotAutomatically(introText) {
  const win = document.getElementById("chatbotWindow");
  win.classList.remove("d-none");
  const container = document.getElementById("chatMessages");
  container.innerHTML = "";
  appendChatMessage("bot", introText, [
    "I enjoy UI design & web interfaces",
    "I enjoy data analysis & numbers",
    "I enjoy backend logic & APIs",
    "I enjoy security & networking"
  ]);
}

function toggleChatbot() {
  const win = document.getElementById("chatbotWindow");
  win.classList.toggle("d-none");
  initChatbot();
}

function toggleApiKeyBox() {
  document.getElementById("apiKeyBox").classList.toggle("d-none");
}

function saveGeminiKey() {
  const val = document.getElementById("geminiKeyInput").value.trim();
  if (val) {
    sessionStorage.setItem(SESSION_GEMINI_KEY, val);
    chatHistory = [];
    appendChatMessage("bot", "Live AI mode enabled for this session!");
  } else {
    sessionStorage.removeItem(SESSION_GEMINI_KEY);
    appendChatMessage("bot", "Switched back to built-in interactive advisor.");
  }
  document.getElementById("apiKeyBox").classList.add("d-none");
}

function appendChatMessage(sender, text, suggestions = []) {
  const container = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = `chat-bubble ${sender}`;
  div.innerHTML = sender === "bot" ? formatMessageHTML(text) : text.replace(/\n/g, "<br>");
  container.appendChild(div);

  if (sender === "bot" && suggestions.length > 0) {
    const chipsRow = document.createElement("div");
    chipsRow.className = "d-flex flex-wrap gap-1 mt-1";
    suggestions.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-sm btn-outline-success rounded-pill py-0 px-2 fs-xs";
      btn.textContent = label;
      btn.onclick = () => sendQuickQuery(label);
      chipsRow.appendChild(btn);
    });
    container.appendChild(chipsRow);
  }

  container.scrollTop = container.scrollHeight;
}

function sendQuickQuery(text) {
  if (text === "Open Frontend Roadmap") {
    switchRoadmapTrack("Frontend Development");
    navigateTo("roadmap");
    return;
  }
  if (text === "Open Backend Roadmap") {
    switchRoadmapTrack("Backend Development");
    navigateTo("roadmap");
    return;
  }
  if (text === "Open Data Analysis Roadmap") {
    switchRoadmapTrack("Data Analysis");
    navigateTo("roadmap");
    return;
  }
  if (text === "Open Cyber Security Roadmap") {
    switchRoadmapTrack("Cyber Security");
    navigateTo("roadmap");
    return;
  }
  if (text === "Take Placement Test") {
    selectTrackAndPromptPlacement("Frontend Development");
    startPlacementTest();
    return;
  }
  if (text === "Review Database Lesson") {
    openLessonById("db-intro");
    return;
  }
  if (text === "Go to Lessons & Tasks") {
    navigateTo("lesson");
    return;
  }

  const input = document.getElementById("chatInput");
  input.value = text;
  handleChatSubmit(new Event("submit"));
}

async function discoverAvailableGeminiModels(cleanKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => m.name.replace("models/", ""))
      .filter((name) => name.includes("flash"));
  } catch {
    return [];
  }
}

async function callAIProvider(apiKey, userMessage) {
  const cleanKey = apiKey.trim();
  chatHistory.push({ role: "user", parts: [{ text: userMessage }] });
  const recentHistory = chatHistory.slice(-8);

  if (cleanKey.startsWith("gsk_")) {
    const messages = [
      { role: "system", content: buildSystemPrompt() },
      ...recentHistory.map((m) => ({
        role: m.role === "model" ? "assistant" : "user",
        content: m.parts[0].text
      }))
    ];

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cleanKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages,
        temperature: 0.6,
        max_tokens: 400
      })
    });

    const data = await res.json();
    if (res.ok && data?.choices?.[0]?.message?.content) {
      const reply = data.choices[0].message.content;
      chatHistory.push({ role: "model", parts: [{ text: reply }] });
      return reply;
    }
    chatHistory.pop();
    throw new Error(data?.error?.message || `HTTP ${res.status}`);
  }

  const discovered = await discoverAvailableGeminiModels(cleanKey);
  const geminiModels = Array.from(
    new Set(["gemini-3.5-flash-lite", "gemini-3.8-flash", ...discovered])
  );

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
    contents: recentHistory
  });

  let lastError = "Connection failed";
  for (const model of geminiModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload
        }
      );
      const data = await res.json();
      if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const reply = data.candidates[0].content.parts[0].text;
        chatHistory.push({ role: "model", parts: [{ text: reply }] });
        return reply;
      }
      lastError = data?.error?.message || `HTTP ${res.status}`;
    } catch (err) {
      lastError = err.message;
    }
  }

  chatHistory.pop();
  throw new Error(lastError);
}

async function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const query = input.value.trim();
  if (!query) return;

  appendChatMessage("user", query);
  input.value = "";

  const apiKey = sessionStorage.getItem(SESSION_GEMINI_KEY);
  if (apiKey) {
    const container = document.getElementById("chatMessages");
    const typingEl = document.createElement("div");
    typingEl.className = "chat-bubble bot text-muted fst-italic";
    typingEl.textContent = "Thinking...";
    container.appendChild(typingEl);
    container.scrollTop = container.scrollHeight;

    try {
      const reply = await callAIProvider(apiKey, query);
      typingEl.remove();
      appendChatMessage("bot", reply);
      return;
    } catch {
      typingEl.remove();
    }
  }

  const lower = query.toLowerCase();
  const matched = SMART_INTENTS.find((item) => item.keywords.some((kw) => lower.includes(kw)));

  if (matched) {
    setTimeout(() => appendChatMessage("bot", matched.reply, matched.suggestions), 200);
  } else {
    setTimeout(() => {
      appendChatMessage(
        "bot",
        "Tell me more: do you prefer **UI & Web Design**, **Data Analysis**, **Backend Logic**, or **Cyber Security**?",
        [
          "I enjoy UI design & web interfaces",
          "I enjoy data analysis & numbers",
          "I enjoy backend logic & APIs",
          "I enjoy security & networking"
        ]
      );
    }, 200);
  }
}
