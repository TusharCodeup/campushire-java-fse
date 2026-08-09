const storageKey = "campushire-demo-candidates-v2";

const nodeDescriptions = {
    ui: {
        title: "React Dashboard (:5173 / Deployed UI)",
        desc: "Single-page application cockpit built with modern CSS & JavaScript state management. Features search filtering, real-time metrics, CSV candidate export, and instant assessment status triggers."
    },
    candidate: {
        title: "Candidate Service (:8080 / Spring Boot)",
        desc: "Core Spring Boot microservice managing candidate registration REST endpoints (/api/candidates), profile search, status updates, and candidate persistence."
    },
    readiness: {
        title: "Readiness Evaluator (:8081 / Rules Engine)",
        desc: "Decoupled evaluation microservice exposing /api/readiness/evaluate. Runs automated business rules testing Java, SQL, Spring Boot, React, CGPA (>= 6.5), and proctored setup status."
    },
    database: {
        title: "Oracle DB / H2 Database (PL/SQL Analytics)",
        desc: "Database layer with H2 in-memory dev DB and Oracle PL/SQL scripts (001_schema.sql, 002_candidate_metrics_pkg.sql) for batch candidate ranking and placement metrics."
    }
};

const seedCandidates = [
    {
        id: 1,
        name: "Ananya Rao",
        email: "ananya.rao@example.com",
        college: "Starlight Institute of Technology",
        branch: "CSE",
        cgpa: 8.7,
        graduationYear: 2027,
        skills: ["Java", "SQL", "React", "Spring Boot", "Maven"],
        systemReady: true,
        status: "SHORTLISTED"
    },
    {
        id: 2,
        name: "Rahul Mehta",
        email: "rahul.mehta@example.com",
        college: "National Engineering College",
        branch: "IT",
        cgpa: 7.4,
        graduationYear: 2027,
        skills: ["Java", "HTML", "CSS"],
        systemReady: false,
        status: "NEEDS_SETUP"
    },
    {
        id: 3,
        name: "Nisha Iyer",
        email: "nisha.iyer@example.com",
        college: "City College of Engineering",
        branch: "ECE",
        cgpa: 8.1,
        graduationYear: 2027,
        skills: ["Java", "SQL", "JavaScript", "Spring Boot", "Maven"],
        systemReady: true,
        status: "ASSESSMENT_READY"
    },
    {
        id: 4,
        name: "Priya Sharma",
        email: "priya.sharma@example.com",
        college: "State Institute of Technology",
        branch: "CSE",
        cgpa: 9.0,
        graduationYear: 2027,
        skills: ["Java", "SQL", "React", "Spring Boot", "Maven", "Oracle PL/SQL"],
        systemReady: true,
        status: "SHORTLISTED"
    }
];

const statusOptions = [
    ["", "All Applicants"],
    ["ASSESSMENT_READY", "Assessment Ready"],
    ["NEEDS_SETUP", "Needs Setup"],
    ["SHORTLISTED", "Shortlisted"],
    ["REGISTERED", "Registered"],
    ["REJECTED", "Rejected"]
];

const statusLabels = Object.fromEntries(statusOptions.filter(([value]) => value));

let candidates = loadCandidates();
let activeStatus = "";
let searchQuery = "";

const metrics = document.querySelector("#metrics");
const candidateList = document.querySelector("#candidateList");
const statusFilters = document.querySelector("#statusFilters");
const candidateForm = document.querySelector("#candidateForm");
const formMessage = document.querySelector("#formMessage");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const seedButton = document.querySelector("#seedButton");
const exportButton = document.querySelector("#exportButton");
const copyPitchBtn = document.querySelector("#copyPitchBtn");
const copyPitchBtn2 = document.querySelector("#copyPitchBtn2");
const copyToast = document.querySelector("#copyToast");

render();
bindEvents();

function bindEvents() {
    candidateForm.addEventListener("submit", addCandidate);
    
    searchInput.addEventListener("input", (event) => {
        searchQuery = event.target.value.trim().toLowerCase();
        renderCandidates();
    });

    seedButton.addEventListener("click", () => {
        candidates = structuredClone(seedCandidates);
        saveCandidates();
        showMessage("Demo data reset to default candidate pipeline.");
        render();
    });

    exportButton.addEventListener("click", exportCsv);

    if (copyPitchBtn) copyPitchBtn.addEventListener("click", copyPitch);
    if (copyPitchBtn2) copyPitchBtn2.addEventListener("click", copyPitch);

    // Interactive Architecture Nodes
    document.querySelectorAll(".service-node").forEach((node) => {
        node.addEventListener("click", () => {
            document.querySelectorAll(".service-node").forEach((n) => n.classList.remove("active"));
            node.classList.add("active");

            const key = node.dataset.node;
            const info = nodeDescriptions[key];
            if (info) {
                document.querySelector("#nodeInfoTitle").textContent = info.title;
                document.querySelector("#nodeInfoDesc").textContent = info.desc;
            }
        });
    });
}

function addCandidate(event) {
    event.preventDefault();
    formMessage.classList.remove("error");

    const formData = new FormData(candidateForm);
    const email = String(formData.get("email")).trim().toLowerCase();

    if (candidates.some((c) => c.email.toLowerCase() === email)) {
        showMessage("Candidate email already exists in pipeline.", true);
        return;
    }

    const candidate = {
        id: Date.now(),
        name: String(formData.get("name")).trim(),
        email,
        college: String(formData.get("college")).trim(),
        branch: String(formData.get("branch")).trim(),
        cgpa: Number(formData.get("cgpa")),
        graduationYear: Number(formData.get("graduationYear")),
        skills: String(formData.get("skills"))
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        systemReady: formData.get("systemReady") === "on",
        status: "REGISTERED"
    };

    const report = evaluate(candidate);
    candidate.status = report.ready ? "ASSESSMENT_READY" : "NEEDS_SETUP";

    candidates.unshift(candidate);
    saveCandidates();
    
    candidateForm.reset();
    candidateForm.elements.cgpa.value = "8.2";
    candidateForm.elements.graduationYear.value = "2027";
    candidateForm.elements.systemReady.checked = true;
    candidateForm.elements.skills.value = "Java, SQL, Spring Boot, React, Maven";

    showMessage(`Added ${candidate.name} (${report.ready ? "Assessment Ready" : "Setup Pending"})`);
    render();
}

function render() {
    renderMetrics();
    renderFilters();
    renderCandidates();
}

function renderMetrics() {
    const total = candidates.length;
    const ready = candidates.filter((c) => evaluate(c).ready).length;
    const pending = candidates.filter((c) => !c.systemReady).length;
    const avgCgpa = total === 0 ? 0 : candidates.reduce((sum, c) => sum + c.cgpa, 0) / total;
    const readyRate = total === 0 ? 0 : Math.round((ready / total) * 100);

    const data = [
        ["Total Pipeline", total, "Registered Applicants"],
        ["Java FSE Ready", ready, `${readyRate}% Readiness Rate`],
        ["Setup Blockers", pending, "Requires Environment Setup"],
        ["Average CGPA", avgCgpa.toFixed(2), "Batch Academic Average"]
    ];

    metrics.innerHTML = data.map(([label, value, detail]) => `
        <article class="metric-card">
            <p class="metric-label">${escapeHtml(label)}</p>
            <p class="metric-value">${escapeHtml(value)}</p>
            <p class="metric-detail">${escapeHtml(detail)}</p>
        </article>
    `).join("");
}

function renderFilters() {
    statusFilters.innerHTML = statusOptions.map(([value, label]) => `
        <button class="segment ${activeStatus === value ? "active" : ""}" type="button" data-status="${value}">
            ${escapeHtml(label)}
        </button>
    `).join("");

    statusFilters.querySelectorAll(".segment").forEach((button) => {
        button.addEventListener("click", () => {
            activeStatus = button.dataset.status;
            renderFilters();
            renderCandidates();
        });
    });
}

function renderCandidates() {
    const filtered = candidates.filter((candidate) => {
        const haystack = [
            candidate.name,
            candidate.email,
            candidate.college,
            candidate.branch,
            candidate.status,
            ...candidate.skills
        ].join(" ").toLowerCase();

        const matchesStatus = !activeStatus || candidate.status === activeStatus;
        const matchesSearch = !searchQuery || haystack.includes(searchQuery);
        return matchesStatus && matchesSearch;
    });

    emptyState.classList.toggle("visible", filtered.length === 0);
    candidateList.innerHTML = filtered.map(candidateCard).join("");

    candidateList.querySelectorAll("[data-status-select]").forEach((select) => {
        select.addEventListener("change", () => {
            const candidate = candidates.find((item) => item.id === Number(select.dataset.statusSelect));
            candidate.status = select.value;
            saveCandidates();
            render();
        });
    });

    candidateList.querySelectorAll("[data-delete]").forEach((button) => {
        button.addEventListener("click", () => {
            candidates = candidates.filter((candidate) => candidate.id !== Number(button.dataset.delete));
            saveCandidates();
            render();
        });
    });
}

function candidateCard(candidate) {
    const report = evaluate(candidate);
    const issues = [...report.missing, ...report.blockers];

    return `
        <article class="candidate-card">
            <div class="candidate-main">
                <div>
                    <h3>${escapeHtml(candidate.name)}</h3>
                    <p>${escapeHtml(candidate.email)} · ${escapeHtml(candidate.college)} (${escapeHtml(candidate.branch)}, Class of ${candidate.graduationYear})</p>
                </div>
                <span class="ready-pill ${report.ready ? "ready" : "pending"}">
                    ${report.ready ? "FSE Eligible" : "Setup Pending"}
                </span>
            </div>

            <div class="candidate-grid">
                <div>
                    <span class="field-label">Readiness Score</span>
                    <div class="score-row">
                        <div class="score-bar"><span style="width: ${report.score}%"></span></div>
                        <strong>${report.score}</strong>
                    </div>
                    <p class="small-copy">${issues.length ? escapeHtml(issues.join(" · ")) : "Fully aligned for Java FSE role."}</p>
                </div>

                <div>
                    <span class="field-label">Skillset</span>
                    <div class="skill-cloud">
                        ${candidate.skills.map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}
                    </div>
                </div>

                <div>
                    <span class="field-label">CGPA</span>
                    <span class="cgpa">${candidate.cgpa.toFixed(1)}</span>
                </div>

                <div class="action-cell">
                    <select data-status-select="${candidate.id}" aria-label="Update status for ${escapeHtml(candidate.name)}">
                        ${statusOptions.filter(([value]) => value).map(([value, label]) => `
                            <option value="${value}" ${candidate.status === value ? "selected" : ""}>${escapeHtml(label)}</option>
                        `).join("")}
                    </select>
                    <button class="danger-button" data-delete="${candidate.id}" type="button">Remove Candidate</button>
                </div>
            </div>
        </article>
    `;
}

function evaluate(candidate) {
    const normalizedSkills = candidate.skills.map((skill) => skill.toLowerCase());
    const missing = [];
    const blockers = [];

    const hasFrontend = normalizedSkills.some((skill) => ["html", "css", "javascript", "typescript", "react", "angular"].includes(skill));
    const requiredSkills = [
        ["java", "Missing Java"],
        ["sql", "Missing SQL"],
        ["spring boot", "Missing Spring Boot"],
        ["maven", "Missing Maven"]
    ];

    requiredSkills.forEach(([skill, message]) => {
        if (!normalizedSkills.includes(skill)) {
            missing.push(message);
        }
    });

    if (!hasFrontend) missing.push("Missing React/JS");
    if (candidate.cgpa < 6.5) blockers.push("CGPA < 6.5");
    if (candidate.graduationYear !== 2027) blockers.push("Grad Year ≠ 2027");
    if (!candidate.systemReady) blockers.push("System Setup Pending");

    const score = Math.max(0, 100 - missing.length * 12 - blockers.length * 14);
    return {
        ready: missing.length === 0 && blockers.length === 0,
        missing,
        blockers,
        score
    };
}

function copyPitch() {
    const pitchText = document.querySelector("#interviewPitchText").textContent.trim();
    navigator.clipboard.writeText(pitchText).then(() => {
        if (copyToast) {
            copyToast.classList.add("show");
            setTimeout(() => copyToast.classList.remove("show"), 2500);
        }
    });
}

function exportCsv() {
    const rows = [
        ["Name", "Email", "College", "Branch", "CGPA", "Graduation Year", "Skills", "System Ready", "Status", "Readiness Score"],
        ...candidates.map((candidate) => [
            candidate.name,
            candidate.email,
            candidate.college,
            candidate.branch,
            candidate.cgpa,
            candidate.graduationYear,
            candidate.skills.join("; "),
            candidate.systemReady ? "Yes" : "No",
            statusLabels[candidate.status] || candidate.status,
            evaluate(candidate).score
        ])
    ];

    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campushire-candidate-pipeline.csv";
    link.click();
    URL.revokeObjectURL(url);
}

function loadCandidates() {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return structuredClone(seedCandidates);
    try {
        return JSON.parse(stored);
    } catch {
        return structuredClone(seedCandidates);
    }
}

function saveCandidates() {
    window.localStorage.setItem(storageKey, JSON.stringify(candidates));
}

function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("error", isError);
}

function csvCell(value) {
    return `"${String(value).replaceAll('"', '""')}"`;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
