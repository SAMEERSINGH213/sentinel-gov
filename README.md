# SentinelGov — AI Governance & Safety Platform

[![GitHub](https://img.shields.io/badge/GitHub-SAMEERSINGH213%2Fsentinel--gov-indigo)](https://github.com/SAMEERSINGH213/sentinel-gov)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

**Enterprise-grade AI safety, regulatory compliance, and multi-agent LLM governance platform.**

---

## Overview

SentinelGov monitors, analyzes, and governs LLM prompts and responses in real time using a coordinated multi-agent pipeline. It evaluates interactions against major global AI and data-protection frameworks, verifies factual claims, maintains complete audit trails, and gives reviewers actionable remediation guidance.

### Multi-Agent Architecture

- **Policy Enforcer Agent** — Scans inputs and outputs across 7 regulatory frameworks (**GDPR**, **FISMA**, **EU AI Act**, **DSA**, **NIS2**, **ISO/IEC 42001**, **IEEE Ethics**) plus PII, bias, hate speech, misinformation, hallucination, and safety checks with `0–10` severity scoring.
- **Verifier Agent** — Integrates with **Perplexity AI** for real-time fact-checking of high-risk or factual-claim outputs.
- **Audit Logger Agent** — Generates structured audit entries for every agent decision and interaction.
- **Response Agent** — Produces contextual safety recommendations and remediation guidance for flagged interactions.
- **Feedback Agent** — Captures reviewer ratings (`Helpful`, `Not Helpful`, `Report`) and comments.

---

## Features

- **Dashboard**: Real-time KPI cards, violation distribution charts (Bar & Doughnut), integration health checks, live active agent status, recent activity feed, and quick-navigation shortcuts.
- **Live Monitor**: Interactive prompt tester with `Ctrl+Enter` submission, input sanitization, client rate-limiting (`10 req/min`), quick test prompts, live search/status filtering, copy-to-clipboard output, feedback controls, and persistent Approve / Block actions.
- **Audit Logs**: Searchable, filterable interaction and agent-action tables with click-to-inspect interaction modal and one-click JSON/CSV export.
- **Violations Center**: Severity breakdown cards, framework/type/severity filtering, detailed inspection modal with visual severity meter (`Esc` to close), remediation steps, and exportable compliance reports.
- **Agents Hub**: Live overview of all five governance agents, logged action totals, regulatory scope, individual toggles, and bulk Enable/Pause controls.
- **Settings & Theme**: Per-agent toggles, configurable severity block threshold (`0.0–10.0`), service connection guides (Groq, Perplexity, Firebase), responsive mobile navigation drawer, and persisted Light/Dark mode support.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion, Chart.js (`react-chartjs-2`), Lucide React, `date-fns`
- **LLM Inference**: Groq Chat Completions API (configurable via `VITE_GROQ_MODEL`, with automatic fallback mode when no key is set)
- **Fact Verification**: Perplexity API (`sonar`)
- **Storage**: Firebase Firestore (with automatic in-memory fallback when unconfigured)

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
git clone https://github.com/SAMEERSINGH213/sentinel-gov.git
cd sentinel-gov
npm install
cp .env.example .env
```

### Environment Variables (`.env`)

All external integrations are optional—SentinelGov runs out of the box in fallback/in-memory mode and upgrades seamlessly as keys are added:

```env
# Groq API (recommended for live LLM responses)
VITE_GROQ_API_KEY=your_groq_api_key
VITE_GROQ_MODEL=llama-3.3-70b-versatile

# Perplexity API (optional, for real-time fact-checking)
VITE_PERPLEXITY_API_KEY=your_perplexity_api_key
VITE_PERPLEXITY_MODEL=sonar

# Firebase Firestore (optional, for persistent cloud storage)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:5173`.

---

## Author

**Sameer Singh**
- GitHub: [@SAMEERSINGH213](https://github.com/SAMEERSINGH213)
