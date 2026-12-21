# Abroad Ease — Grounded Hybrid-RAG Counseling & Escrow Mentorship Platform

Built with **React 19 + Vite + Tailwind CSS v4 + FontAwesome** (frontend) and **Node.js + Express** (backend API + JSON persistence).

## Quick Start

```powershell
cd C:\Users\HAMTECH07\Desktop\abroad-ease
npm.cmd run dev
```

- **Frontend (React + Vite):** `http://localhost:5173`
- **Backend (Node.js + Express API):** `http://localhost:5000/api`

## Folder Structure

- `server/` — Node.js Express REST API, Hybrid-RAG + Roman Urdu normalizer + numeric guard (`services/aiService.js`), MCDM Safe/Target/Reach recommender (`services/recommender.js`), Escrow FSM & double-entry ledger (`services/escrowService.js`), persistent JSON store (`data/db.json`).
- `client/public/images/` — Curated platform photography & theme reference.
- `client/src/pages/` — Organized by UI/UX module:
  - `01-sign-up-onboarding/` (`Landing.jsx`, `AuthPages.jsx`)
  - `02-find-book/` (`MarketplacePages.jsx`)
  - `03-bookings-messages/` (`BookingsAndMessages.jsx`)
  - `04-live-session/` (`LiveSession.jsx`)
  - `05-ai-agents/` (`Assistant.jsx`, `Recommender.jsx`, `Checklist.jsx`, `ToolsPages.jsx`)
  - `06-community/` (`CommunityPages.jsx`)
  - `07-account/` (`AccountPages.jsx`)
  - `08-mentor-admin/` (`MentorAndAdminPages.jsx`)
