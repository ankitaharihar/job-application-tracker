"use strict";

/**
 * Job Application Tracker
 * Vanilla JS app with localStorage persistence.
 * Pipeline: Saved -> Applied -> Assessment -> Interview -> Offer / Rejected
 */

const STAGES = ["Saved", "Applied", "Assessment", "Interview", "Offer", "Rejected"];
const STORAGE_KEY = "job-application-tracker:v1";

/** Fictional demo entries so the UI can be explored immediately. */
const DEMO_APPLICATIONS = [
  {
    id: "demo-1",
    company: "Demo Cloud Labs",
    role: "Associate AI Engineer",
    stage: "Interview",
    deadline: null,
    link: "",
    createdAt: "2026-12-10T10:00:00.000Z",
    events: [
      { at: "2026-12-10T10:00:00.000Z", text: "Application added at stage Applied." },
      { at: "2026-12-14T10:00:00.000Z", text: "Stage changed from Applied to Assessment." },
      { at: "2026-12-18T10:00:00.000Z", text: "Stage changed from Assessment to Interview." },
      { at: "2026-12-18T10:05:00.000Z", text: "Note: Prepare RAG pipeline and evaluation examples." },
    ],
  },
  {
    id: "demo-2",
    company: "Example Fintech",
    role: "Frontend Developer (Fresher)",
    stage: "Applied",
    deadline: null,
    link: "",
    createdAt: "2026-12-15T10:00:00.000Z",
    events: [{ at: "2026-12-15T10:00:00.000Z", text: "Application added at stage Applied." }],
  },
  {
    id: "demo-3",
    company: "Sample HealthTech",
    role: "Python Developer Intern",
    stage: "Saved",
    deadline: null,
    link: "",
    createdAt: "2026-12-17T10:00:00.000Z",
    events: [{ at: "2026-12-17T10:00:00.000Z", text: "Application added at stage Saved." }],
  },
];

let applications = loadApplications();
let activeFilter = "All";
let searchTerm = "";
const expandedIds = new Set();

const els = {
  stats: document.getElementById("stats"),
  nextUp: document.getElementById("next-up-list"),
  filters: document.getElementById("stage-filters"),
  search: document.getElementById("search-input"),
  form: document.getElementById("add-form"),
  stageSelect: document.getElementById("stage-select"),
  list: document.getElementById("application-list"),
  empty: document.getElementById("empty-state"),
};

function loadApplications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEMO_APPLICATIONS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(DEMO_APPLICATIONS);
  } catch {
    return structuredClone(DEMO_APPLICATIONS);
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDateTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });
}

function stageCounts() {
  const counts = Object.fromEntries(STAGES.map((stage) => [stage, 0]));
  for (const app of applications) {
    if (app.stage in counts) counts[app.stage] += 1;
  }
  return counts;
}

function renderStats() {
  const counts = stageCounts();
  els.stats.innerHTML = STAGES.map(
    (stage) => `<span class="stat"><strong>${counts[stage]}</strong>${stage}</span>`
  ).join("");
}

function renderNextUp() {
  const now = Date.now();
  const upcoming = applications
    .filter((app) => app.deadline && !["Offer", "Rejected"].includes(app.stage))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  if (upcoming.length === 0) {
    els.nextUp.innerHTML = `<p class="muted">No upcoming deadlines. Add a deadline to an application and it will show up here.</p>`;
    return;
  }

  els.nextUp.innerHTML = upcoming.map((app) => {
    const overdue = new Date(app.deadline).getTime() < now;
    return `
      <div class="next-up-item${overdue ? " overdue" : ""}">
        <span><strong>${escapeHtml(app.company)}</strong> — ${escapeHtml(app.role)} (${escapeHtml(app.stage)})</span>
        <span class="when">${overdue ? "Overdue · " : ""}${formatDateTime(app.deadline)}</span>
      </div>`;
  }).join("");
}

function renderFilters() {
  const filters = ["All", ...STAGES];
  els.filters.innerHTML = filters.map((stage) => `
    <button type="button" class="chip${stage === activeFilter ? " active" : ""}" data-filter="${stage}">
      ${stage}
    </button>`).join("");
}

function visibleApplications() {
  const term = searchTerm.trim().toLowerCase();
  return applications.filter((app) => {
    const matchesStage = activeFilter === "All" || app.stage === activeFilter;
    const matchesSearch = !term
      || app.company.toLowerCase().includes(term)
      || app.role.toLowerCase().includes(term);
    return matchesStage && matchesSearch;
  });
}

function badgeClass(stage) {
  if (stage === "Rejected") return "badge rejected";
  if (stage === "Offer") return "badge offer";
  return "badge";
}

function renderList() {
  const visible = visibleApplications();
  els.empty.hidden = visible.length > 0;

  els.list.innerHTML = visible.map((app) => {
    const expanded = expandedIds.has(app.id);
    const stageOptions = STAGES.map(
      (stage) => `<option value="${stage}"${stage === app.stage ? " selected" : ""}>${stage}</option>`
    ).join("");
    const timeline = expanded ? `
      <div class="timeline">
        <h4>Timeline</h4>
        <ul>
          ${[...app.events].reverse().map((event) => `
            <li>${escapeHtml(event.text)}<time>${formatDateTime(event.at)}</time></li>`).join("")}
        </ul>
        <form class="note-form" data-note-form="${app.id}">
          <input name="note" placeholder="Add a note…" aria-label="Add a note" required />
          <button type="submit">Add</button>
        </form>
      </div>` : "";

    return `
      <article class="card" data-id="${app.id}">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(app.company)}</h3>
            <p class="role">${escapeHtml(app.role)}</p>
          </div>
          <span class="${badgeClass(app.stage)}">${escapeHtml(app.stage)}</span>
        </div>
        <p class="meta">
          <span>Added ${formatDateTime(app.createdAt)}</span>
          ${app.deadline ? `<span>Deadline ${formatDateTime(app.deadline)}</span>` : ""}
          ${app.link ? `<a href="${escapeHtml(app.link)}" target="_blank" rel="noopener noreferrer">Job link</a>` : ""}
        </p>
        <div class="card-actions">
          <label class="sr-only" for="stage-${app.id}">Change stage</label>
          <select id="stage-${app.id}" data-stage-select="${app.id}">${stageOptions}</select>
          <button type="button" class="ghost" data-toggle="${app.id}">${expanded ? "Hide timeline" : "Timeline & notes"}</button>
          <button type="button" class="ghost danger" data-delete="${app.id}">Delete</button>
        </div>
        ${timeline}
      </article>`;
  }).join("");
}

function render() {
  renderStats();
  renderNextUp();
  renderFilters();
  renderList();
}

function addEvent(app, text) {
  app.events.push({ at: new Date().toISOString(), text });
}

els.stageSelect.innerHTML = STAGES.map((stage) => `<option value="${stage}">${stage}</option>`).join("");
els.stageSelect.value = "Applied";

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(els.form);
  const stage = String(data.get("stage") || "Applied");
  const deadlineValue = String(data.get("deadline") || "");
  const app = {
    id: crypto.randomUUID ? crypto.randomUUID() : `app-${Date.now()}`,
    company: String(data.get("company") || "").trim(),
    role: String(data.get("role") || "").trim(),
    stage,
    deadline: deadlineValue ? new Date(deadlineValue).toISOString() : null,
    link: String(data.get("link") || "").trim(),
    createdAt: new Date().toISOString(),
    events: [],
  };
  if (!app.company || !app.role) return;
  addEvent(app, `Application added at stage ${stage}.`);
  applications.unshift(app);
  saveApplications();
  els.form.reset();
  els.stageSelect.value = "Applied";
  render();
});

els.search.addEventListener("input", () => {
  searchTerm = els.search.value;
  renderList();
});

els.filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  renderFilters();
  renderList();
});

els.list.addEventListener("change", (event) => {
  const select = event.target.closest("[data-stage-select]");
  if (!select) return;
  const app = applications.find((item) => item.id === select.dataset.stageSelect);
  if (!app || app.stage === select.value) return;
  addEvent(app, `Stage changed from ${app.stage} to ${select.value}.`);
  app.stage = select.value;
  saveApplications();
  render();
});

els.list.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    const id = toggle.dataset.toggle;
    if (expandedIds.has(id)) expandedIds.delete(id);
    else expandedIds.add(id);
    renderList();
    return;
  }

  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) {
    const app = applications.find((item) => item.id === deleteButton.dataset.delete);
    if (app && window.confirm(`Delete the ${app.company} application?`)) {
      applications = applications.filter((item) => item.id !== app.id);
      expandedIds.delete(app.id);
      saveApplications();
      render();
    }
  }
});

els.list.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-note-form]");
  if (!form) return;
  event.preventDefault();
  const app = applications.find((item) => item.id === form.dataset.noteForm);
  const note = String(new FormData(form).get("note") || "").trim();
  if (!app || !note) return;
  addEvent(app, `Note: ${note}`);
  saveApplications();
  renderList();
});

render();
