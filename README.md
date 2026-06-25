# Resume Builder (2026)

A fully client-side resume builder — pick a template, fill in your info, and export to PDF. No backend, no sign-up. Everything runs in the browser and your data is auto-saved to `localStorage`.

## Features
- **6 recruiter/ATS-oriented templates** — Executive, Corporate, Modern, Classic Serif, Tech (all single-column, ATS-safe), plus Sidebar (two-column *design* option, flagged as riskier for strict ATS parsers)
- Templates follow current 2026 guidance: **single-column, reverse-chronological**, **skills-first order** (Summary → Core Skills → Experience → Education), **standard headings**, **plain-text contact** (no icon glyphs that break parsers), bold titles, and right-aligned dates
- **ATS / Design badge** on each template so you know which parse cleanly
- **Live preview** that updates as you type
- **Customize** accent color, font scale, and paper size (A4 / US Letter)
- **Add / reorder / remove** experience, education, and project entries
- **Two export paths**
  - **Save as PDF (best)** — opens the print dialog; choose *Save as PDF*. Keeps text **selectable** → most ATS-friendly. Recommended.
  - **Quick PDF** — one-click in-browser export (html2pdf.js). Convenient but **image-based** (text not selectable), so prefer the print path for real applications.
- **Auto-save** to your browser; **Load sample** to see a filled example

## Run it
It's static — no build step. Either:

```bash
# option 1: just open the file
open index.html

# option 2: serve it (recommended so fonts/CDN load cleanly)
cd resume-builder
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Files
| File | Purpose |
|------|---------|
| `index.html` | App shell — editor + preview layout |
| `styles.css` | App UI, all template styles, and print CSS |
| `templates.js` | Template definitions and section renderers |
| `app.js` | State, form binding, auto-save, PDF export |

## Notes
- For the **highest-quality PDF**, use **Print → Save as PDF**. It keeps text selectable (good for applicant tracking systems). The Download button rasterizes via html2pdf, which is convenient but image-based.
- The Download button needs internet the first time to load the html2pdf library from a CDN; after that the browser usually caches it.
