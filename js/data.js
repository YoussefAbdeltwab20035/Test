const APP_DATA = {
  // 1. Database Fundamentals Assessment: 9 MCQs + Question 10 (ERD Diagram Upload)
  databaseQuestions: [
    {
      id: "db1",
      type: "mcq",
      question: "What is the primary purpose of a Primary Key in a relational database table?",
      options: [
        "To encrypt all column values automatically",
        "To uniquely identify each record and prevent duplicate or NULL values",
        "To connect the table directly to a CSS stylesheet"
      ],
      correct: 1
    },
    {
      id: "db2",
      type: "mcq",
      question: "How is a Many-to-Many (M:N) relationship between Students and Courses modeled in a relational database?",
      options: [
        "By creating an associative/junction table containing Foreign Keys from both tables",
        "By storing comma-separated course IDs inside a single text column",
        "By deleting the primary key from both tables"
      ],
      correct: 0
    },
    {
      id: "db3",
      type: "mcq",
      question: "What is the main goal of Database Normalization (1NF, 2NF, 3NF)?",
      options: [
        "To increase storage consumption",
        "To minimize data redundancy and prevent update, insert, and delete anomalies",
        "To convert relational tables into unstructured logs"
      ],
      correct: 1
    },
    {
      id: "db4",
      type: "mcq",
      question: "Which SQL statement is used to retrieve specific records from a `users` table?",
      options: ["INSERT INTO users", "SELECT * FROM users WHERE ...", "DROP TABLE users"],
      correct: 1
    },
    {
      id: "db5",
      type: "mcq",
      question: "What does a Foreign Key enforce between two tables?",
      options: [
        "Referential integrity ensuring a child record references a valid parent record",
        "Automatic password hashing",
        "Client-side DOM rendering"
      ],
      correct: 0
    },
    {
      id: "db6",
      type: "mcq",
      question: "Which SQL clause filters grouped records after an aggregation function like COUNT() or AVG()?",
      options: ["WHERE", "HAVING", "ORDER BY"],
      correct: 1
    },
    {
      id: "db7",
      type: "mcq",
      question: "What is the difference between INNER JOIN and LEFT JOIN?",
      options: [
        "INNER JOIN returns only matching rows in both tables; LEFT JOIN returns all rows from the left table plus matches",
        "There is no difference",
        "LEFT JOIN deletes unmatched rows"
      ],
      correct: 0
    },
    {
      id: "db8",
      type: "mcq",
      question: "Why do we create an Index on frequently queried columns?",
      options: [
        "To speed up SELECT lookup queries at the cost of slightly slower writes",
        "To compress image files",
        "To bypass authentication"
      ],
      correct: 0
    },
    {
      id: "db9",
      type: "mcq",
      question: "Which ACID property guarantees that a database transaction either completes fully or rolls back completely on failure?",
      options: ["Isolation", "Atomicity", "Durability"],
      correct: 1
    },
    {
      id: "db10",
      type: "diagram",
      question: "Practical ERD Question (Mentor-Reviewed): Draw an Entity-Relationship Diagram (ERD) for a simple University System with `Students`, `Courses`, and `Enrollments` (showing Primary Keys, Foreign Keys, and Cardinality), then upload an image of your diagram.",
      rubricHint: "Evaluated manually by a Mentor out of 100 based on Entities, PK/FK placement, and M:N resolution."
    }
  ],

  // 2. Placement Test (Frontend Track)
  placementQuestions: [
    {
      id: "p1",
      question: "What is the advantage of using semantic `<section>` and `<article>` tags over generic `<div>` tags?",
      options: [
        "No advantage at all",
        "They provide meaningful document structure for SEO and screen readers",
        "They automatically fetch REST APIs"
      ],
      correct: 1
    },
    {
      id: "p2",
      question: "Which CSS Grid rule creates responsive columns without manual media queries?",
      options: [
        "grid-template-columns: repeat(auto-fit, minmax(250px, 1fr))",
        "float: left",
        "display: inline"
      ],
      correct: 0
    },
    {
      id: "p3",
      question: "What does `Array.prototype.filter()` return in JavaScript?",
      options: [
        "Only the first matching element",
        "A new array containing all elements that pass the predicate function",
        "A boolean value"
      ],
      correct: 1
    },
    {
      id: "p4",
      question: "Why do developers create a separate Git branch when implementing a new feature?",
      options: [
        "To isolate changes without breaking the stable `main` branch",
        "To delete commit history",
        "To disable `.gitignore`"
      ],
      correct: 0
    }
  ],

  // 3. Multi-Track Interactive Roadmaps (roadmap.sh style)
  roadmapsByTrack: {
    "Frontend Development": [
      {
        id: "db-intro",
        title: "Database Basics (Prerequisite)",
        branches: ["Tables & Keys", "ERD & Cardinality", "Basic SQL"],
        lessonId: "db-intro"
      },
      {
        id: "html-1",
        title: "HTML5 & Semantic Structure",
        branches: ["Semantic Tags", "Forms & Validation", "SEO & Accessibility"],
        lessonId: "html-1"
      },
      {
        id: "css-1",
        title: "CSS3 & Responsive Design",
        branches: ["Flexbox", "CSS Grid", "Media Queries"],
        lessonId: "css-1"
      },
      {
        id: "js-1",
        title: "JavaScript & DOM",
        branches: ["ES6+ Fundamentals", "DOM Events", "Fetch API & Storage"],
        lessonId: "js-1"
      },
      {
        id: "git-1",
        title: "Version Control (Git & GitHub)",
        branches: ["init / commit / push", "Branches & PRs", "README & .gitignore"],
        lessonId: "git-1"
      }
    ],
    "Backend Development": [
      {
        id: "be-db",
        title: "Relational Databases & SQL",
        branches: ["Normalization", "Joins & Indexes", "Transactions (ACID)"],
        lessonId: "db-intro"
      },
      {
        id: "be-node",
        title: "Node.js & Express.js",
        branches: ["RESTful APIs", "Middleware", "Error Handling"],
        lessonId: "js-1"
      },
      {
        id: "be-auth",
        title: "Authentication & Security",
        branches: ["JWT & Sessions", "Password Hashing", "RBAC Authorization"],
        lessonId: "git-1"
      }
    ],
    "Data Analysis": [
      {
        id: "da-sql",
        title: "SQL for Data Analysis",
        branches: ["Aggregations & GROUP BY", "Window Functions", "Joins"],
        lessonId: "db-intro"
      },
      {
        id: "da-py",
        title: "Python, Pandas & NumPy",
        branches: ["Data Cleaning", "Exploratory Analysis", "Statistical Metrics"],
        lessonId: "js-1"
      },
      {
        id: "da-bi",
        title: "Data Visualization & Dashboards",
        branches: ["Power BI / Tableau", "KPI Storytelling", "Executive Reports"],
        lessonId: "css-1"
      }
    ],
    "Cyber Security": [
      {
        id: "cs-net",
        title: "Computer Networks & Protocols",
        branches: ["TCP/IP & OSI", "HTTP/HTTPS & DNS", "Firewalls & VPNs"],
        lessonId: "db-intro"
      },
      {
        id: "cs-web",
        title: "Web Application Security",
        branches: ["OWASP Top 10", "SQL Injection & XSS", "Secure Auth"],
        lessonId: "html-1"
      },
      {
        id: "cs-ops",
        title: "Linux & Penetration Testing",
        branches: ["Linux CLI", "Reconnaissance", "Vulnerability Assessment"],
        lessonId: "git-1"
      }
    ]
  },

  // 4. Structured Lessons & Cumulative Tasks
  lessons: [
    {
      id: "db-intro",
      category: "Database Tutorial",
      sidebarTitle: "Database Fundamentals",
      title: "Relational Database Design & ERD",
      contentHTML: `
        <p>Relational databases organize data into structured tables connected via <strong>Primary Keys</strong> and <strong>Foreign Keys</strong>.</p>
        <div class="p-3 rounded bg-light border mb-3">
          <h6 class="fw-bold">Example: Resolving Many-to-Many with Enrollments</h6>
          <pre class="bg-dark text-light p-3 rounded small mb-0">CREATE TABLE students (
  student_id INT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL
);

CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id INT REFERENCES courses(course_id),
  PRIMARY KEY (student_id, course_id)
);</pre>
        </div>
      `,
      quiz: [
        {
          q: "How do we resolve a Many-to-Many relationship between Students and Courses?",
          options: ["Create a junction table (Enrollments) with composite/foreign keys", "Delete both tables", "Use CSS Grid"],
          correct: 0
        },
        {
          q: "Can a Primary Key contain duplicate values?",
          options: ["Yes", "No, every value must be unique", "Only on weekends"],
          correct: 1
        }
      ],
      hasPracticalTask: false
    },
    {
      id: "html-1",
      category: "HTML5 Tutorial",
      sidebarTitle: "HTML Semantic Elements",
      title: "HTML5 Semantic Structure & Forms",
      contentHTML: `
        <p>Semantic HTML elements clearly describe their meaning to both the browser and developer.</p>
        <div class="p-3 rounded bg-light border mb-3">
          <h6 class="fw-bold">Example: Clean Semantic Layout</h6>
          <pre class="bg-dark text-light p-3 rounded small mb-0">&lt;header&gt;
  &lt;nav&gt;Navigation Links&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;section id="portfolio"&gt;
    &lt;article&gt;Project Card&lt;/article&gt;
  &lt;/section&gt;
&lt;/main&gt;</pre>
        </div>
      `,
      quiz: [
        {
          q: "Which element represents the dominant main content of a document?",
          options: ["<main>", "<span>", "<aside>"],
          correct: 0
        },
        {
          q: "Which input attribute enforces mandatory user input before form submission?",
          options: ["required", "placeholder", "readonly"],
          correct: 0
        }
      ],
      hasPracticalTask: true,
      badge: "HTML5",
      taskA: {
        title: "Task A: Build a Semantic HTML5 Personal Resume Page",
        requirements: "Create a page using header, nav, main, section, article, and a validated contact form."
      },
      taskB: {
        title: "Task B (Alternative): Build a Semantic Product Landing Structure",
        requirements: "Create a structured product specification page with a comparison table and pre-order form."
      }
    },
    {
      id: "css-1",
      category: "CSS3 Tutorial",
      sidebarTitle: "CSS Flexbox & Grid",
      title: "CSS3 Responsive Layout (Cumulative: HTML + CSS)",
      contentHTML: `
        <p>CSS transforms your semantic HTML structure into a responsive layout across desktop, tablet, and mobile viewports.</p>
        <div class="p-3 rounded bg-light border mb-3">
          <h6 class="fw-bold">Example: Responsive Grid</h6>
          <pre class="bg-dark text-light p-3 rounded small mb-0">.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
}</pre>
        </div>
      `,
      quiz: [
        {
          q: "Which Flexbox property centers items along the main horizontal axis?",
          options: ["justify-content: center", "color: blue", "padding: 10px"],
          correct: 0
        },
        {
          q: "Why are tasks cumulative (HTML + CSS together)?",
          options: [
            "Because CSS styling has no standalone practical value without HTML structure",
            "Because browsers cannot load CSS files",
            "To skip JavaScript"
          ],
          correct: 0
        }
      ],
      hasPracticalTask: true,
      badge: "HTML + CSS",
      taskA: {
        title: "Task A (Cumulative): Style Your HTML Resume into a Responsive Portfolio",
        requirements: "Connect an external CSS file to your previous HTML page using Flexbox for navigation and CSS Grid for cards."
      },
      taskB: {
        title: "Task B (Alternative Cumulative): Responsive Pricing Tier Cards (HTML + CSS)",
        requirements: "Design 3 responsive pricing cards with clean hover states and mobile breakpoints."
      }
    },
    {
      id: "js-1",
      category: "JavaScript Tutorial",
      sidebarTitle: "JS DOM & Events",
      title: "JavaScript Interactivity (Cumulative: HTML + CSS + JS)",
      contentHTML: `
        <p>JavaScript adds dynamic filtering, client-side validation, and state persistence via <code>localStorage</code>.</p>
        <div class="p-3 rounded bg-light border mb-3">
          <h6 class="fw-bold">Example: DOM Event Listener</h6>
          <pre class="bg-dark text-light p-3 rounded small mb-0">document.querySelector("#filterBtn").addEventListener("click", () => {
  console.log("Filtering portfolio projects...");
});</pre>
        </div>
      `,
      quiz: [
        {
          q: "Which method attaches an event handler to a DOM element?",
          options: ["addEventListener()", "JSON.parse()", "Math.random()"],
          correct: 0
        },
        {
          q: "How do you serialize a JavaScript object before saving it to `localStorage`?",
          options: ["JSON.stringify()", "Object.freeze()", "Array.slice()"],
          correct: 0
        }
      ],
      hasPracticalTask: true,
      badge: "HTML + CSS + JS",
      taskA: {
        title: "Task A (Cumulative): Add Dynamic Project Filtering & Form Persistence",
        requirements: "Combine HTML, CSS, and JS to filter portfolio projects by tag and persist form submissions in localStorage."
      },
      taskB: {
        title: "Task B (Alternative Cumulative): Interactive Task Manager Web App",
        requirements: "Build an add/complete/filter task board persisted in localStorage."
      }
    },
    {
      id: "git-1",
      category: "Git & GitHub Tutorial",
      sidebarTitle: "Git & GitHub Workflow",
      title: "Professional Git & GitHub Repository Setup",
      contentHTML: `
        <p>Employers evaluate your Git commit history, <code>README.md</code> documentation, and secret protection via <code>.gitignore</code>.</p>
        <div class="p-3 rounded bg-light border mb-3">
          <h6 class="fw-bold">Example: Standard Git Push Workflow</h6>
          <pre class="bg-dark text-light p-3 rounded small mb-0">git init
git add .
git commit -m "feat: complete frontend portfolio"
git branch -M main
git push -u origin main</pre>
        </div>
      `,
      quiz: [
        {
          q: "What is the purpose of a `.gitignore` file?",
          options: [
            "To prevent sensitive `.env` secrets and `node_modules` from being committed",
            "To compile CSS",
            "To host databases"
          ],
          correct: 0
        },
        {
          q: "Which command records staged changes to the local repository?",
          options: ["git commit -m \"...\"", "git fetch", "git clone"],
          correct: 0
        }
      ],
      hasPracticalTask: true,
      badge: "Git & GitHub",
      taskA: {
        title: "Task A: Publish a Documented GitHub Repository",
        requirements: "Push your cumulative project to GitHub with a clear README.md and .gitignore."
      },
      taskB: {
        title: "Task B (Alternative): Feature Branch & Pull Request Workflow",
        requirements: "Create a feature branch, commit improvements, and merge via Pull Request."
      }
    }
  ]
};
