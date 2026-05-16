const state = {
    candidates: [],
    stats: null,
    activeStatus: "",
    search: ""
};

const statuses = [
    ["", "All"],
    ["ASSESSMENT_READY", "Ready"],
    ["NEEDS_SETUP", "Needs Setup"],
    ["SHORTLISTED", "Shortlisted"],
    ["REGISTERED", "Registered"],
    ["ELIGIBLE", "Eligible"]
];

const metricGrid = document.querySelector("#metricGrid");
const candidateTable = document.querySelector("#candidateTable");
const statusFilters = document.querySelector("#statusFilters");
const searchInput = document.querySelector("#searchInput");
const refreshButton = document.querySelector("#refreshButton");
const candidateForm = document.querySelector("#candidateForm");
const formMessage = document.querySelector("#formMessage");
const emptyState = document.querySelector("#emptyState");

document.addEventListener("DOMContentLoaded", () => {
    renderStatusFilters();
    bindEvents();
    loadData();
});

function bindEvents() {
    refreshButton.addEventListener("click", loadData);
    searchInput.addEventListener("input", (event) => {
        state.search = event.target.value.trim();
        loadCandidates();
    });
    candidateForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        await createCandidate(new FormData(candidateForm));
    });
}

async function loadData() {
    await Promise.all([loadStats(), loadCandidates()]);
}

async function loadStats() {
    const stats = await requestJson("/api/dashboard");
    state.stats = stats;
    renderStats();
}

async function loadCandidates() {
    const params = new URLSearchParams();
    if (state.search) {
        params.set("q", state.search);
    }
    if (state.activeStatus) {
        params.set("status", state.activeStatus);
    }
    const url = params.toString() ? `/api/candidates?${params}` : "/api/candidates";
    state.candidates = await requestJson(url);
    renderCandidates();
}

async function createCandidate(formData) {
    formMessage.textContent = "";
    formMessage.classList.remove("error");

    const payload = {
        name: formData.get("name"),
        email: formData.get("email"),
        college: formData.get("college"),
        branch: formData.get("branch"),
        cgpa: Number(formData.get("cgpa")),
        graduationYear: Number(formData.get("graduationYear")),
        skills: String(formData.get("skills")).split(",").map((skill) => skill.trim()).filter(Boolean),
        systemReady: formData.get("systemReady") === "on"
    };

    try {
        await requestJson("/api/candidates", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        candidateForm.reset();
        candidateForm.elements.cgpa.value = "8.0";
        candidateForm.elements.graduationYear.value = "2027";
        candidateForm.elements.systemReady.checked = true;
        formMessage.textContent = "Candidate added.";
        await loadData();
    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.classList.add("error");
    }
}

function renderStats() {
    const stats = state.stats || {
        totalCandidates: 0,
        javaTrackReady: 0,
        setupPending: 0,
        averageCgpa: 0
    };
    const readyRate = stats.totalCandidates === 0
        ? 0
        : Math.round((stats.javaTrackReady / stats.totalCandidates) * 100);

    const metrics = [
        ["Total candidates", stats.totalCandidates, "Registered in pipeline"],
        ["Java track ready", stats.javaTrackReady, `${readyRate}% readiness rate`],
        ["Setup pending", stats.setupPending, "System checks incomplete"],
        ["Average CGPA", stats.averageCgpa.toFixed(2), "Across active candidates"]
    ];

    metricGrid.innerHTML = metrics.map(([label, value, subtext]) => `
        <article class="metric-card">
            <p class="metric-label">${escapeHtml(label)}</p>
            <p class="metric-value">${escapeHtml(String(value))}</p>
            <p class="metric-subtext">${escapeHtml(subtext)}</p>
        </article>
    `).join("");
}

function renderStatusFilters() {
    statusFilters.innerHTML = statuses.map(([value, label]) => `
        <button class="segment ${state.activeStatus === value ? "active" : ""}" data-status="${value}" type="button">
            ${escapeHtml(label)}
        </button>
    `).join("");

    statusFilters.querySelectorAll(".segment").forEach((button) => {
        button.addEventListener("click", () => {
            state.activeStatus = button.dataset.status;
            renderStatusFilters();
            loadCandidates();
        });
    });
}

function renderCandidates() {
    emptyState.classList.toggle("visible", state.candidates.length === 0);
    candidateTable.innerHTML = state.candidates.map((candidate) => `
        <tr>
            <td>
                <div class="candidate-name">${escapeHtml(candidate.name)}</div>
                <div class="candidate-meta">${escapeHtml(candidate.email)}</div>
                <div class="candidate-meta">${escapeHtml(candidate.college)} · ${escapeHtml(candidate.branch)} · ${candidate.graduationYear}</div>
            </td>
            <td>
                <span class="ready-pill ${candidate.eligibility.javaTrackReady ? "ready" : "pending"}">
                    ${candidate.eligibility.javaTrackReady ? "Ready" : "Pending"}
                </span>
                <div class="readiness-list">${readinessText(candidate)}</div>
            </td>
            <td>${candidate.cgpa.toFixed(1)}</td>
            <td>
                <div class="skill-cloud">
                    ${candidate.skills.map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}
                </div>
            </td>
            <td><span class="status-pill">${escapeHtml(candidate.statusLabel)}</span></td>
            <td>
                <div class="action-cell">
                    <select data-id="${candidate.id}" class="status-select" aria-label="Update status for ${escapeHtml(candidate.name)}">
                        ${statuses.filter(([value]) => value).map(([value, label]) => `
                            <option value="${value}" ${candidate.status === value ? "selected" : ""}>${escapeHtml(label)}</option>
                        `).join("")}
                    </select>
                    <button class="danger-button" data-delete="${candidate.id}" type="button">Remove</button>
                </div>
            </td>
        </tr>
    `).join("");

    candidateTable.querySelectorAll(".status-select").forEach((select) => {
        select.addEventListener("change", () => updateStatus(select.dataset.id, select.value));
    });
    candidateTable.querySelectorAll("[data-delete]").forEach((button) => {
        button.addEventListener("click", () => deleteCandidate(button.dataset.delete));
    });
}

function readinessText(candidate) {
    const blockers = [
        ...candidate.eligibility.missingSkills.map((skill) => `Missing ${skill}`),
        ...candidate.eligibility.blockers
    ];
    return blockers.length ? blockers.map(escapeHtml).join("<br>") : escapeHtml(candidate.eligibility.recommendation);
}

async function updateStatus(id, status) {
    await requestJson(`/api/candidates/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });
    await loadData();
}

async function deleteCandidate(id) {
    await requestJson(`/api/candidates/${id}`, { method: "DELETE" });
    await loadData();
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, options);
    const payload = await response.json();
    if (!response.ok) {
        throw new Error(payload.error || "Request failed");
    }
    return payload;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

