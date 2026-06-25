/* ============================================================
   Resume Builder — app logic (state, binding, export)
   ============================================================ */

const STORAGE_KEY = "resume-builder-v1";

const REPEATABLE_FIELDS = {
  experience: ["role", "org", "date", "details"],
  education: ["role", "org", "date", "details"],
  projects: ["role", "date", "details"],
};

const FIELD_LABELS = {
  experience: { role: "Job title", org: "Company", date: "Dates (e.g. 2023 – Present)", details: "Highlights (one bullet per line)" },
  education: { role: "Degree / Program", org: "Institution", date: "Dates", details: "Notes (optional)" },
  projects: { role: "Project name", date: "Date / Stack", details: "What you built (one bullet per line)" },
};

const defaultState = () => ({
  template: "modern",
  accent: "#2563eb",
  fontScale: 1,
  paper: "a4",
  name: "", title: "", email: "", phone: "", location: "",
  website: "", linkedin: "", github: "",
  summary: "", skills: "", certifications: "", languages: "",
  experience: [],
  education: [],
  projects: [],
});

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return { ...defaultState(), ...saved };
  } catch (e) {}
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  const note = document.getElementById("autosave-note");
  note.textContent = "Saved locally in your browser · " + new Date().toLocaleTimeString();
}

/* ---------- Sample data ---------- */
const SAMPLE = {
  name: "Alex Morgan",
  title: "Senior Product Designer",
  email: "alex.morgan@email.com",
  phone: "+1 (555) 123-4567",
  location: "San Francisco, CA",
  website: "alexmorgan.design",
  linkedin: "linkedin.com/in/alexmorgan",
  github: "github.com/alexm",
  summary:
    "Product designer with 8+ years shaping intuitive, accessible experiences for fintech and SaaS. I pair sharp design systems thinking with hands-on prototyping, and I love turning ambiguous problems into shipped product.",
  skills: "Figma, Design Systems, User Research, Prototyping, Accessibility, Design Tokens, Framer, HTML/CSS",
  certifications: "Nielsen Norman UX Certification — 2024\nGoogle UX Design Professional — 2022",
  languages: "English (Native), Spanish (Fluent)",
  experience: [
    { role: "Senior Product Designer", org: "Northwind Fintech", date: "2021 – Present",
      details: "Led redesign of the core payments dashboard, lifting task completion by 34%\nBuilt and maintained a 200+ component design system used across 6 squads\nMentored 4 designers and ran weekly design critiques" },
    { role: "Product Designer", org: "BrightLabs", date: "2018 – 2021",
      details: "Shipped onboarding flow that cut drop-off by 22%\nPartnered with research to run 40+ usability sessions" },
  ],
  education: [
    { role: "B.A. Interaction Design", org: "California College of the Arts", date: "2014 – 2018", details: "Graduated with honors" },
  ],
  projects: [
    { role: "OpenForms — open-source form builder", date: "React, TypeScript",
      details: "Accessible drag-and-drop form builder with 3k+ GitHub stars\nDesigned and built the component library and docs site" },
  ],
};

/* ============================================================
   Rendering
   ============================================================ */
function render() {
  const root = document.getElementById("resume-root");
  const tpl = TEMPLATE_MAP[state.template] || TEMPLATES[0];
  root.style.setProperty("--r-accent", state.accent);
  root.style.setProperty("--r-scale", state.fontScale);
  root.innerHTML = tpl.render(state);

  const page = document.getElementById("resume-page");
  page.classList.toggle("letter", state.paper === "letter");
}

/* ---------- Template picker ---------- */
function buildTemplatePicker() {
  const grid = document.getElementById("template-grid");
  grid.innerHTML = "";
  TEMPLATES.forEach((t) => {
    const card = document.createElement("div");
    card.className = "tpl-card" + (state.template === t.id ? " active" : "");
    card.dataset.tpl = t.id;
    const thumb = (t.thumb || []).map(([tag, style]) => `<${tag} style="${style}"></${tag}>`).join("");
    const badge = t.ats
      ? `<span class="tpl-badge ats" title="Single-column, parses cleanly in ATS">ATS</span>`
      : `<span class="tpl-badge design" title="Two-column design — riskier for strict ATS parsers">Design</span>`;
    card.innerHTML = `<div class="tpl-thumb">${thumb}</div><div class="tpl-name">${t.name}</div>${badge}`;
    card.addEventListener("click", () => {
      state.template = t.id;
      document.querySelectorAll(".tpl-card").forEach((c) => c.classList.toggle("active", c.dataset.tpl === t.id));
      render(); saveState();
    });
    grid.appendChild(card);
  });
}

/* ---------- Repeatable list items ---------- */
function buildRepeatable(key) {
  const container = document.getElementById("list-" + key);
  container.innerHTML = "";
  state[key].forEach((item, idx) => {
    const fields = REPEATABLE_FIELDS[key];
    const labels = FIELD_LABELS[key];
    const wrap = document.createElement("div");
    wrap.className = "rep-item";
    const fieldHtml = fields.map((f) => {
      const val = esc(item[f] || "");
      const lbl = labels[f];
      if (f === "details") {
        return `<label>${lbl}<textarea rows="3" data-rep="${key}" data-idx="${idx}" data-field="${f}">${val}</textarea></label>`;
      }
      return `<label>${lbl}<input data-rep="${key}" data-idx="${idx}" data-field="${f}" value="${val}" /></label>`;
    }).join("");
    wrap.innerHTML = `
      <div class="rep-head">
        <strong>#${idx + 1}</strong>
        <div class="rep-actions">
          <button class="btn tiny" data-move="${key}" data-idx="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button class="btn tiny" data-move="${key}" data-idx="${idx}" data-dir="1" ${idx === state[key].length - 1 ? "disabled" : ""}>↓</button>
          <button class="btn tiny" data-remove="${key}" data-idx="${idx}">✕</button>
        </div>
      </div>${fieldHtml}`;
    container.appendChild(wrap);
  });
}

function refreshAllRepeatables() {
  Object.keys(REPEATABLE_FIELDS).forEach(buildRepeatable);
}

/* ============================================================
   Event wiring
   ============================================================ */
function syncSimpleInputs() {
  document.querySelectorAll("[data-bind]").forEach((el) => {
    el.value = state[el.dataset.bind] ?? "";
  });
}

function wireEvents() {
  // simple text bindings (event delegation on editor)
  const editor = document.getElementById("editor");

  editor.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.bind) {
      state[el.dataset.bind] = el.value;
      render(); saveState();
    } else if (el.dataset.rep) {
      const { rep, idx, field } = el.dataset;
      state[rep][+idx][field] = el.value;
      render(); saveState();
    }
  });

  editor.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    if (el.dataset.add) {
      const key = el.dataset.add;
      const blank = Object.fromEntries(REPEATABLE_FIELDS[key].map((f) => [f, ""]));
      state[key].push(blank);
      buildRepeatable(key); render(); saveState();
    } else if (el.dataset.remove) {
      const { remove, idx } = el.dataset;
      state[remove].splice(+idx, 1);
      buildRepeatable(remove); render(); saveState();
    } else if (el.dataset.move) {
      const { move, idx, dir } = el.dataset;
      const i = +idx, j = i + +dir;
      const arr = state[move];
      if (j >= 0 && j < arr.length) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        buildRepeatable(move); render(); saveState();
      }
    }
  });

  // controls
  const accent = document.getElementById("accent-color");
  accent.value = state.accent;
  accent.addEventListener("input", () => { state.accent = accent.value; render(); saveState(); });

  const scale = document.getElementById("font-scale");
  scale.value = state.fontScale;
  scale.addEventListener("input", () => { state.fontScale = +scale.value; render(); saveState(); });

  const paper = document.getElementById("paper-size");
  paper.value = state.paper;
  paper.addEventListener("change", () => { state.paper = paper.value; render(); saveState(); });

  // top bar
  document.getElementById("btn-sample").addEventListener("click", () => {
    state = { ...state, ...SAMPLE };
    syncSimpleInputs(); refreshAllRepeatables(); render(); saveState();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Clear all fields and start over?")) return;
    state = defaultState();
    buildTemplatePicker(); syncSimpleInputs(); refreshAllRepeatables();
    document.getElementById("accent-color").value = state.accent;
    document.getElementById("font-scale").value = state.fontScale;
    document.getElementById("paper-size").value = state.paper;
    render(); saveState();
  });

  document.getElementById("btn-print").addEventListener("click", () => window.print());
  document.getElementById("btn-download").addEventListener("click", downloadPDF);

  // zoom
  let zoom = null; // null = fit
  const applyZoom = () => {
    const page = document.getElementById("resume-page");
    const scroll = document.getElementById("preview-scroll") || document.querySelector(".preview-scroll");
    if (zoom === null) {
      const avail = scroll.clientWidth - 60;
      const pageW = page.offsetWidth;
      const f = Math.min(1, avail / pageW);
      page.style.transform = `scale(${f})`;
      document.getElementById("zoom-label").textContent = "Fit";
    } else {
      page.style.transform = `scale(${zoom})`;
      document.getElementById("zoom-label").textContent = Math.round(zoom * 100) + "%";
    }
  };
  document.getElementById("zoom-in").addEventListener("click", () => { zoom = (zoom ?? 0.7) + 0.1; applyZoom(); });
  document.getElementById("zoom-out").addEventListener("click", () => { zoom = Math.max(0.3, (zoom ?? 0.7) - 0.1); applyZoom(); });
  window.addEventListener("resize", () => { if (zoom === null) applyZoom(); });
  // expose for post-render fit
  window.__applyZoom = applyZoom;
}

/* ============================================================
   PDF export
   ============================================================ */
function downloadPDF() {
  const page = document.getElementById("resume-page");
  const btn = document.getElementById("btn-download");
  const prevTransform = page.style.transform;
  page.style.transform = "none"; // render at full size for capture

  const filename = (state.name ? state.name.replace(/\s+/g, "_") : "resume") + "_Resume.pdf";
  btn.textContent = "Generating…";
  btn.disabled = true;

  const opt = {
    margin: 0,
    filename,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
    jsPDF: { unit: "mm", format: state.paper === "letter" ? "letter" : "a4", orientation: "portrait" },
    pagebreak: { mode: ["css", "legacy"] },
  };

  html2pdf().set(opt).from(page).save()
    .then(() => { restore(); })
    .catch((err) => {
      console.error(err);
      alert("PDF export hit a snag. Use the Print button and choose 'Save as PDF' as a reliable fallback.");
      restore();
    });

  function restore() {
    page.style.transform = prevTransform;
    btn.textContent = "↓ Quick PDF";
    btn.disabled = false;
  }
}

/* ============================================================
   Init
   ============================================================ */
function init() {
  buildTemplatePicker();
  syncSimpleInputs();
  refreshAllRepeatables();
  wireEvents();
  render();
  // fit zoom after layout settles
  requestAnimationFrame(() => window.__applyZoom && window.__applyZoom());
}

document.addEventListener("DOMContentLoaded", init);
