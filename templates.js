/* ============================================================
   Resume templates — 2026, recruiter & ATS oriented
   Design principles (from current recruiter/ATS guidance):
     • Single-column, reverse-chronological is the safe default
     • Order: Summary → Core Skills → Experience → Projects → Education → Certs
     • Standard headings, plain-text contact (no emoji/icons that break parsers)
     • Bold titles, right-aligned dates, quantified bullets
   Each template = { id, name, ats, render(data) -> HTML string }
   ============================================================ */

const esc = (s = "") =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// turn newlines / bullet lines into <li> items
const bullets = (text = "") => {
  const lines = String(text).split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  if (!lines.length) return "";
  return `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`;
};

const list = (v = "", sep = ",") => String(v).split(sep).map((s) => s.trim()).filter(Boolean);

// Plain-text contact line — ATS parsers read this cleanly (no icon glyphs).
const contactParts = (d) => {
  const items = [];
  if (d.location) items.push(esc(d.location));
  if (d.phone) items.push(esc(d.phone));
  if (d.email) items.push(esc(d.email));
  if (d.linkedin) items.push(esc(d.linkedin));
  if (d.website) items.push(esc(d.website));
  if (d.github) items.push(esc(d.github));
  return items;
};
const contactLine = (d, sep = "&nbsp;&nbsp;•&nbsp;&nbsp;") =>
  contactParts(d).map((p) => `<span>${p}</span>`).join(sep);

/* ---------- shared section builders (single-column friendly) ---------- */
const summaryBlock = (d, label = "Professional Summary") =>
  !d.summary ? "" : `
  <section class="r-block">
    <h2 class="r-section-title">${label}</h2>
    <p class="r-summary">${esc(d.summary)}</p>
  </section>`;

// Core skills shown high up to match skills-first screening
const skillsBlock = (d, label = "Core Skills") => {
  const sk = list(d.skills);
  return !sk.length ? "" : `
  <section class="r-block">
    <h2 class="r-section-title">${label}</h2>
    <div class="r-skill-tags">${sk.map((s) => `<span class="r-tag">${esc(s)}</span>`).join("")}</div>
  </section>`;
};

// Inline (comma) skill rendering — used by ultra-clean ATS layouts
const skillsInline = (d, label = "Core Competencies") => {
  const sk = list(d.skills);
  return !sk.length ? "" : `
  <section class="r-block">
    <h2 class="r-section-title">${label}</h2>
    <p class="r-skills-inline">${sk.map(esc).join("&nbsp;&nbsp;·&nbsp;&nbsp;")}</p>
  </section>`;
};

const entryBlock = (items, label, withBullets = true) =>
  !items?.length ? "" : `
  <section class="r-block">
    <h2 class="r-section-title">${label}</h2>
    ${items.map((e) => `
      <div class="r-item">
        <div class="r-item-head">
          <div class="r-item-title"><span class="r-role">${esc(e.role || "")}</span>${e.org ? `<span class="r-org">${esc(e.org)}</span>` : ""}</div>
          <span class="r-date">${esc(e.date || "")}</span>
        </div>
        ${withBullets ? bullets(e.details) : (e.details ? `<p class="r-edu-note">${esc(e.details)}</p>` : "")}
      </div>`).join("")}
  </section>`;

const expBlock = (d) => entryBlock(d.experience, "Work Experience", true);
const eduBlock = (d) => entryBlock(d.education, "Education", false);
const projBlock = (d) => entryBlock(d.projects, "Selected Projects", true);

const certBlock = (d) => {
  const certs = list(d.certifications, "\n");
  const langs = list(d.languages);
  let out = "";
  if (certs.length) out += `
    <section class="r-block">
      <h2 class="r-section-title">Certifications</h2>
      <ul class="r-plain-list">${certs.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    </section>`;
  if (langs.length) out += `
    <section class="r-block">
      <h2 class="r-section-title">Languages</h2>
      <p class="r-skills-inline">${langs.map(esc).join("&nbsp;&nbsp;·&nbsp;&nbsp;")}</p>
    </section>`;
  return out;
};

// Standard reverse-chronological, skills-first body shared by ATS templates
const standardBody = (d) =>
  summaryBlock(d) + skillsInline(d) + expBlock(d) + projBlock(d) + eduBlock(d) + certBlock(d);

/* ============================================================ */
const TEMPLATES = [
  {
    id: "executive",
    name: "Executive",
    ats: true,
    thumb: [
      ["i", "top:9px;left:50%;transform:translateX(-50%);width:46px;height:8px"],
      ["i", "top:20px;left:50%;transform:translateX(-50%);width:30px;height:3px"],
      ["i", "top:27px;left:8px;width:64px;height:2px;background:#222"],
      ["i", "top:36px;left:8px;width:20px;height:3px;background:#7c83f0"],
      ["i", "top:43px;left:8px;width:64px;height:2px"], ["i", "top:48px;left:8px;width:60px;height:2px"],
      ["i", "top:57px;left:8px;width:20px;height:3px;background:#7c83f0"], ["i", "top:64px;left:8px;width:64px;height:2px"],
    ],
    render: (d) => `
      <div class="t-executive">
        <header class="r-head">
          <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
          ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
          <div class="r-contact">${contactLine(d)}</div>
        </header>
        ${standardBody(d)}
      </div>`,
  },
  {
    id: "corporate",
    name: "Corporate",
    ats: true,
    thumb: [
      ["i", "top:10px;left:8px;width:48px;height:8px"],
      ["i", "top:21px;left:8px;width:30px;height:3px;background:#7c83f0"],
      ["i", "top:29px;left:8px;width:64px;height:2px"],
      ["i", "top:39px;left:8px;width:22px;height:3px;background:#7c83f0"], ["i", "top:39px;left:8px;width:22px;height:3px"],
      ["i", "top:46px;left:8px;width:64px;height:2px"], ["i", "top:51px;left:8px;width:58px;height:2px"],
      ["i", "top:60px;left:8px;width:22px;height:3px;background:#7c83f0"], ["i", "top:67px;left:8px;width:62px;height:2px"],
    ],
    render: (d) => `
      <div class="t-corporate">
        <header class="r-head">
          <div class="r-head-row">
            <div>
              <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
              ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
            </div>
          </div>
          <div class="r-contact">${contactLine(d, "&nbsp;&nbsp;|&nbsp;&nbsp;")}</div>
        </header>
        ${standardBody(d)}
      </div>`,
  },
  {
    id: "modern",
    name: "Modern",
    ats: true,
    thumb: [
      ["i", "top:9px;left:8px;width:50px;height:8px"],
      ["i", "top:20px;left:8px;width:28px;height:3px;background:#7c83f0"],
      ["i", "top:30px;left:8px;width:18px;height:3px;background:#7c83f0"], ["i", "top:37px;left:8px;width:64px;height:2px"],
      ["i", "top:42px;left:8px;width:60px;height:2px"],
      ["i", "top:52px;left:8px;width:18px;height:3px;background:#7c83f0"],
      ["i", "top:59px;left:8px;width:14px;height:5px;border-radius:3px"], ["i", "top:59px;left:26px;width:14px;height:5px;border-radius:3px"], ["i", "top:59px;left:44px;width:14px;height:5px;border-radius:3px"],
    ],
    render: (d) => `
      <div class="t-modern">
        <header class="r-head">
          <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
          ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
          <div class="r-contact">${contactLine(d)}</div>
        </header>
        ${summaryBlock(d)}
        ${skillsBlock(d)}
        ${expBlock(d)}
        ${projBlock(d)}
        ${eduBlock(d)}
        ${certBlock(d)}
      </div>`,
  },
  {
    id: "classic",
    name: "Classic Serif",
    ats: true,
    thumb: [
      ["i", "top:9px;left:50%;transform:translateX(-50%);width:44px;height:8px"],
      ["i", "top:20px;left:50%;transform:translateX(-50%);width:28px;height:3px"],
      ["i", "top:28px;left:50%;transform:translateX(-50%);width:50px;height:2px"],
      ["i", "top:37px;left:8px;width:24px;height:3px"], ["i", "top:42px;left:8px;width:64px;height:1px;background:#aaa"],
      ["i", "top:47px;left:8px;width:64px;height:2px"], ["i", "top:52px;left:8px;width:58px;height:2px"],
      ["i", "top:61px;left:8px;width:24px;height:3px"], ["i", "top:66px;left:8px;width:64px;height:1px;background:#aaa"],
    ],
    render: (d) => `
      <div class="t-classic">
        <header class="r-head">
          <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
          ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
          <div class="r-contact">${contactLine(d)}</div>
        </header>
        ${summaryBlock(d, "Profile")}
        ${skillsInline(d, "Areas of Expertise")}
        ${expBlock(d)}
        ${eduBlock(d)}
        ${projBlock(d)}
        ${certBlock(d)}
      </div>`,
  },
  {
    id: "tech",
    name: "Tech",
    ats: true,
    thumb: [
      ["i", "top:9px;left:8px;width:48px;height:8px"],
      ["i", "top:20px;left:8px;width:30px;height:3px;background:#7c83f0"],
      ["i", "top:30px;left:8px;width:18px;height:3px;background:#7c83f0"], ["i", "top:37px;left:8px;width:64px;height:2px"],
      ["i", "top:42px;left:8px;width:60px;height:2px"],
      ["i", "top:52px;left:8px;width:18px;height:3px;background:#7c83f0"],
      ["i", "top:59px;left:8px;width:16px;height:5px"], ["i", "top:59px;left:28px;width:16px;height:5px"], ["i", "top:59px;left:48px;width:16px;height:5px"],
    ],
    render: (d) => `
      <div class="t-tech">
        <header class="r-head">
          <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
          ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
          <div class="r-contact">${contactLine(d, "&nbsp;&nbsp;•&nbsp;&nbsp;")}</div>
        </header>
        ${summaryBlock(d, "Summary")}
        ${skillsBlock(d, "Technical Skills")}
        ${expBlock(d)}
        ${projBlock(d)}
        ${eduBlock(d)}
        ${certBlock(d)}
      </div>`,
  },
  {
    id: "sidebar",
    name: "Sidebar",
    ats: false, // two-column — looks sharp but riskier for strict ATS parsers
    thumb: [
      ["i", "top:0;left:0;width:30px;height:100%;background:#7c83f0;border-radius:0"],
      ["i", "top:10px;left:6px;width:20px;height:6px;background:#fff"],
      ["i", "top:28px;left:6px;width:16px;height:3px;background:#dfe2ff"],
      ["i", "top:12px;left:40px;width:38px;height:3px"], ["i", "top:20px;left:40px;width:38px;height:3px"],
      ["i", "top:32px;left:40px;width:32px;height:3px"], ["i", "top:42px;left:40px;width:36px;height:2px"],
    ],
    render: (d) => `
      <div class="t-sidebar">
        <aside class="side">
          <h1 class="r-name">${esc(d.name || "Your Name")}</h1>
          ${d.title ? `<div class="r-title">${esc(d.title)}</div>` : ""}
          <h2 class="r-section-title">Contact</h2>
          <div class="r-contact">${contactParts(d).map((p) => `<span>${p}</span>`).join("")}</div>
          ${skillsBlock(d)}
          ${certBlock(d)}
        </aside>
        <div class="main">
          ${summaryBlock(d, "About")}
          ${expBlock(d)}
          ${projBlock(d)}
          ${eduBlock(d)}
        </div>
      </div>`,
  },
];

const TEMPLATE_MAP = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));
