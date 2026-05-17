import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

const statuses = [
  ["", "All"],
  ["ASSESSMENT_READY", "Ready"],
  ["NEEDS_SETUP", "Needs Setup"],
  ["SHORTLISTED", "Shortlisted"],
  ["REGISTERED", "Registered"],
  ["REJECTED", "Rejected"]
];

const emptyForm = {
  name: "",
  email: "",
  college: "",
  branch: "CSE",
  cgpa: "8.0",
  graduationYear: "2027",
  skills: "Java, SQL, React, Spring Boot",
  systemReady: true
};

export default function App() {
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [activeStatus, setActiveStatus] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const readyRate = useMemo(() => {
    if (!stats?.totalCandidates) {
      return 0;
    }
    return Math.round((stats.javaTrackReady / stats.totalCandidates) * 100);
  }, [stats]);

  useEffect(() => {
    loadData();
  }, [activeStatus, search]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) {
        params.set("q", search.trim());
      }
      if (activeStatus) {
        params.set("status", activeStatus);
      }

      const [dashboard, candidateList] = await Promise.all([
        requestJson("/dashboard"),
        requestJson(`/candidates${params.toString() ? `?${params}` : ""}`)
      ]);
      setStats(dashboard);
      setCandidates(candidateList);
    } catch (exception) {
      setError(exception.message);
    } finally {
      setLoading(false);
    }
  }

  async function createCandidate(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const payload = {
      ...form,
      cgpa: Number(form.cgpa),
      graduationYear: Number(form.graduationYear),
      skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    };

    try {
      await requestJson("/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      setForm(emptyForm);
      setMessage("Candidate added to the Java FSE pipeline.");
      await loadData();
    } catch (exception) {
      setError(exception.message);
    }
  }

  async function updateStatus(candidateId, status) {
    await requestJson(`/candidates/${candidateId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    await loadData();
  }

  async function deleteCandidate(candidateId) {
    await requestJson(`/candidates/${candidateId}`, { method: "DELETE" });
    await loadData();
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">CH</div>
          <div>
            <p className="eyebrow">Java FSE microservices dashboard</p>
            <h1>CampusHire</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="service-pill">Spring Boot API</span>
          <button className="secondary-button" type="button" onClick={loadData}>Refresh</button>
        </div>
      </header>

      <main className="page-shell">
        <section className="metric-grid" aria-label="Dashboard metrics">
          <MetricCard label="Total candidates" value={stats?.totalCandidates ?? 0} detail="Registered profiles" />
          <MetricCard label="Java track ready" value={stats?.javaTrackReady ?? 0} detail={`${readyRate}% readiness rate`} />
          <MetricCard label="Setup pending" value={stats?.setupPending ?? 0} detail="Assessment system blockers" />
          <MetricCard label="Average CGPA" value={(stats?.averageCgpa ?? 0).toFixed(2)} detail="Across the pipeline" />
        </section>

        <section className="workspace-grid">
          <form className="panel register-panel" onSubmit={createCandidate}>
            <PanelTitle kicker="Registration" title="Candidate profile" />

            <label>
              Name
              <input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Priya Sharma" required />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="priya@example.com" required />
            </label>
            <label>
              College
              <input value={form.college} onChange={(event) => updateForm("college", event.target.value)} placeholder="City Engineering College" required />
            </label>

            <div className="form-row">
              <label>
                Branch
                <select value={form.branch} onChange={(event) => updateForm("branch", event.target.value)}>
                  <option>CSE</option>
                  <option>IT</option>
                  <option>ECE</option>
                  <option>EEE</option>
                  <option>Mechanical</option>
                </select>
              </label>
              <label>
                CGPA
                <input type="number" min="0" max="10" step="0.1" value={form.cgpa} onChange={(event) => updateForm("cgpa", event.target.value)} required />
              </label>
            </div>

            <div className="form-row">
              <label>
                Graduation
                <input type="number" min="2020" max="2035" value={form.graduationYear} onChange={(event) => updateForm("graduationYear", event.target.value)} required />
              </label>
              <label className="toggle-row">
                <input type="checkbox" checked={form.systemReady} onChange={(event) => updateForm("systemReady", event.target.checked)} />
                <span>System ready</span>
              </label>
            </div>

            <label>
              Skills
              <input value={form.skills} onChange={(event) => updateForm("skills", event.target.value)} placeholder="Java, SQL, React, Spring Boot" required />
            </label>

            <p className={`form-message ${error ? "error" : ""}`} role="status">{error || message}</p>
            <button className="primary-button" type="submit">Add Candidate</button>
          </form>

          <section className="panel candidate-panel">
            <div className="candidate-toolbar">
              <PanelTitle kicker="Pipeline" title="Java FSE candidates" />
              <div className="search-box">
                <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search name, college, skill" />
              </div>
            </div>

            <div className="segmented-control" aria-label="Filter by status">
              {statuses.map(([value, label]) => (
                <button
                  className={`segment ${activeStatus === value ? "active" : ""}`}
                  key={value || "all"}
                  type="button"
                  onClick={() => setActiveStatus(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            {loading && <p className="inline-state">Loading pipeline...</p>}
            {!loading && candidates.length === 0 && <p className="inline-state">No candidates match the current view.</p>}

            <div className="candidate-list">
              {candidates.map((candidate) => (
                <CandidateCard
                  candidate={candidate}
                  key={candidate.id}
                  onStatusChange={updateStatus}
                  onDelete={deleteCandidate}
                />
              ))}
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

function MetricCard({ label, value, detail }) {
  return (
    <article className="metric-card">
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}</p>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}

function PanelTitle({ kicker, title }) {
  return (
    <div className="panel-title">
      <p className="section-kicker">{kicker}</p>
      <h2>{title}</h2>
    </div>
  );
}

function CandidateCard({ candidate, onStatusChange, onDelete }) {
  const readinessItems = [
    ...candidate.eligibility.missingSkills.map((skill) => `Missing ${skill}`),
    ...candidate.eligibility.blockers
  ];

  return (
    <article className="candidate-card">
      <div className="candidate-main">
        <div>
          <h3>{candidate.name}</h3>
          <p>{candidate.email}</p>
          <p>{candidate.college} · {candidate.branch} · {candidate.graduationYear}</p>
        </div>
        <span className={`ready-pill ${candidate.eligibility.javaTrackReady ? "ready" : "pending"}`}>
          {candidate.eligibility.javaTrackReady ? "Ready" : "Pending"}
        </span>
      </div>

      <div className="candidate-grid">
        <div>
          <span className="field-label">Readiness score</span>
          <div className="score-bar" aria-label={`Readiness score ${candidate.eligibility.readinessScore}`}>
            <span style={{ width: `${candidate.eligibility.readinessScore}%` }} />
          </div>
          <p className="small-copy">
            {readinessItems.length ? readinessItems.join(" · ") : candidate.eligibility.recommendation}
          </p>
        </div>

        <div>
          <span className="field-label">Skills</span>
          <div className="skill-cloud">
            {candidate.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}
          </div>
        </div>

        <div>
          <span className="field-label">CGPA</span>
          <strong className="cgpa">{candidate.cgpa.toFixed(1)}</strong>
        </div>

        <div className="action-cell">
          <span className="status-pill">{candidate.statusLabel}</span>
          <select value={candidate.status} onChange={(event) => onStatusChange(candidate.id, event.target.value)}>
            {statuses.filter(([value]) => value).map(([value, label]) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
          <button className="danger-button" type="button" onClick={() => onDelete(candidate.id)}>Remove</button>
        </div>
      </div>
    </article>
  );
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }
  return payload;
}

