# Job Application Tracker

![Job Application Tracker preview](assets/banner.png)

A clean, teal-themed web app to track job applications from **Saved** to **Offer** — built for early-career job seekers who apply to many roles and do not want assessments or interviews to slip through the cracks.

![Status](https://img.shields.io/badge/status-active-teal)

**Live demo:** https://jobapplitracker.netlify.app/

## Features

- **Pipeline stages** — Saved, Applied, Assessment, Interview, Offer, and Rejected, with live counts for each stage
- **Next up strip** — upcoming assessment and interview deadlines, soonest first, with overdue items flagged
- **Search and filter** — find applications by company or role, and filter by stage
- **Timeline and notes** — every application keeps a history of stage changes and your own notes
- **Add, edit, and delete** — full manual control over every application
- **Local persistence** — data is saved in your browser with `localStorage`, so it survives reloads
- **Demo data** — three clearly fictional sample applications so you can explore the UI immediately; delete them whenever you like
- **Responsive design** — works on desktop and mobile, with a teal colour theme

## Tech stack

- HTML5
- CSS3 (custom properties, responsive layout)
- Vanilla JavaScript (no build step, no dependencies)

## Run locally

No installation needed. Either open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Project structure

```text
job-application-tracker/
├── index.html   # Page structure
├── styles.css   # Teal theme and responsive layout
├── app.js       # State, rendering, search/filter, timeline, notes
└── README.md
```

## How it works

1. Add an application with the company, role, stage, and an optional deadline.
2. Move it through the pipeline as you hear back — each stage change is recorded on its timeline.
3. Add notes after assessments or interviews so you remember what happened.
4. Watch the **Next up** strip for the closest deadlines.

All data stays in your own browser. Nothing is sent to a server.

## Roadmap

- [ ] Import application updates from email
- [ ] Export applications to CSV
- [ ] Dark mode toggle
- [ ] Deadline reminders

## Author

Built by [Ankita Harihar](https://github.com/ankitaharihar) — AI Engineer & Backend Developer.
