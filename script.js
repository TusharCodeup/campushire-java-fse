const storageKey = "campushire-demo-candidates";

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
        status: "ASSESSMENT_READY"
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
        skills: ["Java", "SQL", "JavaScript", "Hibernate", "Microservices"],
        systemReady: true,
        status: "SHORTLISTED"
    }
];

const statusOptions = [
    ["", "All"],
    ["ASSESSMENT_READY", "Ready"],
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
        showMessage("Demo data reset.");
        render();
    });
    exportButton.addEventListener("click", exportCsv);
}

function addCandidate(event) {
    event.preventDefault();
    formMessage.classList.remove("error");

    const formData = new FormData(candidateForm);
    const email = String(formData.get("email")).trim().toLowerCase();

    if (candidates.some((candidate) => candidate.email.toLowerCase() === email)) {
        showMessage("A candidate with this email already exists.", true);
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
            .map((skill) => skill.trim())
            .filter(Boolean),
        systemReady: formData.get("systemReady") === "on",
        status: "REGISTERED"
    };

    const report = evaluate(candidate);
    candidate.status = report.ready ? "ASSESSMENT_READY" : "NEEDS_SETUP";

    candidates.unshift(candidate);
    saveCandidates();
    candidateForm.reset();
    candidateForm.elements.cgpa.value = "8.0";
    candidateForm.elements.graduationYear.value = "2027";
    candidateForm.elements.systemReady.checked = true;
    showMessage("Candidate added to pipeline.");
    render();
}

function render() {
    renderMetrics();
    renderFilters();
    renderCandidates();
}

function renderMetrics() {
    const total = candidates.length;
    const ready = candidates.filter((candidate) => evaluate(candidate).ready).length;
    const pending = candidates.filter((candidate) => !candidate.systemReady).length;
    const averageCgpa = total === 0
        ? 0
        : candidates.reduce((sum, candidate) => sum + candidate.cgpa, 0) / total;
    const readyRate = total === 0 ? 0 : Math.round((ready / total) * 100);

    const data = [
        ["Total Candidates", total, "Registered in demo"],
        ["Java FSE Ready", ready, `${readyRate}% readiness rate`],
        ["Setup Pending", pending, "Assessment blockers"],
        ["Average CGPA", averageCgpa.toFixed(2), "Across pipeline"]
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
        return (!activeStatus || candidate.status === activeStatus) && (!searchQuery || haystack.includes(searchQuery));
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
    const readinessItems = [...report.missing, ...report.blockers];

    return `
        <article class="candidate-card">
            <div class="candidate-main">
                <div>
                    <h3>${escapeHtml(candidate.name)}</h3>
                    <p>${escapeHtml(candidate.email)}</p>
                    <p>${escapeHtml(candidate.college)} · ${escapeHtml(candidate.branch)} · ${candidate.graduationYear}</p>
                </div>
                <span class="ready-pill ${report.ready ? "ready" : "pending"}">
                    ${report.ready ? "Ready" : "Pending"}
                </span>
            </div>

            <div class="candidate-grid">
                <div>
                    <span class="field-label">Readiness score</span>
                    <div class="score-row">
                        <div class="score-bar"><span style="width: ${report.score}%"></span></div>
                        <strong>${report.score}</strong>
                    </div>
                    <p class="small-copy">${readinessItems.length ? escapeHtml(readinessItems.join(" · ")) : "Ready for Java FSE assessment."}</p>
                </div>

                <div>
                    <span class="field-label">Skills</span>
                    <div class="skill-cloud">
                        ${candidate.skills.map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}
                    </div>
                </div>

                <div>
                    <span class="field-label">CGPA</span>
                    <strong class="cgpa">${candidate.cgpa.toFixed(1)}</strong>
                </div>

                <div class="action-cell">
                    <span class="status-pill">${escapeHtml(statusLabels[candidate.status] || candidate.status)}</span>
                    <select data-status-select="${candidate.id}" aria-label="Update status for ${escapeHtml(candidate.name)}">
                        ${statusOptions.filter(([value]) => value).map(([value, label]) => `
                            <option value="${value}" ${candidate.status === value ? "selected" : ""}>${escapeHtml(label)}</option>
                        `).join("")}
                    </select>
                    <button class="danger-button" data-delete="${candidate.id}" type="button">Remove</button>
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

    if (!hasFrontend) {
        missing.push("Missing React or JavaScript frontend");
    }
    if (candidate.cgpa < 6.5) {
        blockers.push("CGPA below 6.5");
    }
    if (candidate.graduationYear !== 2027) {
        blockers.push("Graduation year must be 2027");
    }
    if (!candidate.systemReady) {
        blockers.push("Assessment setup pending");
    }

    const score = Math.max(0, 100 - missing.length * 12 - blockers.length * 14);
    return {
        ready: missing.length === 0 && blockers.length === 0,
        missing,
        blockers,
        score
    };
}

function exportCsv() {
    const rows = [
        ["Name", "Email", "College", "Branch", "CGPA", "Graduation Year", "Skills", "System Ready", "Status", "Score"],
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
    link.download = "campushire-candidates.csv";
    link.click();
    URL.revokeObjectURL(url);
}

function loadCandidates() {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
        return structuredClone(seedCandidates);
    }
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
    return `"${String(value).replaceAll("\"", "\"\"")}"`;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
