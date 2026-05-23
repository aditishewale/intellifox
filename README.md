# IntelliFox - Organizational Knowledge AI Platform

**Problem (2 lines):**
When employees leave, critical knowledge leaves with them, buried in undocumented PRs, tribal wisdom, and institutional memory no system captures.
IntelliFox uses agentic AI to mine GitHub, Jira, and Confluence, turning every PR and process into a living, queryable knowledge base that makes any new hire productive in days, not months.

**Market Size:** $8.4B knowledge management software market (2024), growing at 18% CAGR. The onboarding and employee productivity segment alone is a $3.2B opportunity.

**Industry:** Enterprise Software - Workplace Intelligence Platform

---

## Setup Instructions (Step by Step)

### What you need installed first
- Node.js version 18 or higher (check by running `node --version` in terminal)
- Python 3.10 or higher (check by running `python --version`)
- An Anthropic API key (get one at console.anthropic.com)

---

### Step 1 - Open Two Terminals

You need two terminal windows open at the same time. One for the backend, one for the frontend.

---

### Step 2 - Set up the Backend

In your **first terminal**, run these commands one by one:

```bash
# Go into the backend folder
cd "C:/Users/alish/Downloads/cl intellifox/backend"

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment (Windows)
venv\Scripts\activate

# Install all Python packages
pip install -r requirements.txt

# Copy the environment file and add your API key
copy .env.example .env
```

Now open the `.env` file and replace `your_anthropic_api_key_here` with your real Anthropic API key.

Then start the backend server:

```bash
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

The backend is running. Keep this terminal open.

---

### Step 3 - Set up the Frontend

In your **second terminal**, run these commands one by one:

```bash
# Go into the frontend folder
cd "C:/Users/alish/Downloads/cl intellifox/frontend"

# Install all JavaScript packages (this takes about 1-2 minutes)
npm install

# Start the development server
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
Local:   http://localhost:3000/
```

---

### Step 4 - Open the App

Open your browser and go to:
```
http://localhost:3000
```

That is it. IntelliFox is running.

---

## App Features - Demo Guide

### Dashboard (/)
- Shows key metrics: total PRs analyzed, knowledge articles, repos connected, avg onboarding time
- Activity feed showing recent knowledge base updates
- Repo health overview for all 8 repositories
- Interactive chart showing PR and documentation trend

### Knowledge Graph (/knowledge-graph)
- Interactive node graph of all 8 repositories and their dependencies
- Click any repository node to see details in the side panel
- Shows team ownership, open PRs, contributors, and code coverage
- Drag nodes to rearrange, zoom in and out

### PR Intelligence (/pr-intelligence)
- AI-analyzed pull requests across all repositories
- Filter by type (feature, bug fix, refactor) and status
- Click any PR to expand the full AI analysis including key changes, bug resolution, and cross-repo impact

### AI Assistant (/chat)
- Live chat powered by Claude AI (requires API key) or intelligent mock responses
- Pre-loaded suggested questions to demonstrate capabilities
- Try asking:
  - "How does the loan disbursement system handle concurrent transactions?"
  - "What changed in core-banking in the last quarter?"
  - "Which team owns the authentication service?"
  - "Summarize the OTP incident and how it was fixed"

### Onboarding Hub (/onboarding)
- Select a new employee (Alex Rivera is the demo new hire)
- Click "Generate Journey" to create an AI-powered personalized onboarding plan
- Interactive module timeline showing progress
- Click any module to expand details

### Doc Generator (/doc-generator)
- Select any repository
- Choose documentation type: Technical Specification, Functional Documentation, or API Reference
- Click Generate to see AI-created documentation pulled from PR history

### Integrations (/integrations)
- Shows connected tools: GitHub, Jira, Confluence
- Data flow architecture diagram

---

## Architecture

```
Frontend (React + Vite + Tailwind)     Backend (FastAPI + Claude)
           |                                       |
           |---- /api/chat ----------------------->|
           |                                       |--- Knowledge Agent (Claude)
           |---- /api/analyze-pr --------------->  |--- PR Analysis Agent (Claude)
           |---- /api/generate-onboarding ------>  |--- Onboarding Agent (Claude)
```

### 3 AI Agents

1. **Knowledge Agent** - Answers questions about the knowledge base, repositories, processes, and team ownership
2. **PR Analysis Agent** - Analyzes pull requests and extracts structured insights for the knowledge base
3. **Onboarding Agent** - Generates personalized day-by-day onboarding journeys based on employee role and team

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Knowledge Graph | React Flow |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | FastAPI (Python) |
| AI | Anthropic Claude claude-opus-4-6 |
| Routing | React Router v6 |

---

## Common Issues

**npm install fails:** Make sure you are in the `frontend` folder and have Node.js 18+

**Python packages fail to install:** Make sure your virtual environment is activated (you should see `(venv)` in the terminal)

**Chat shows mock responses instead of real AI:** This means the backend is not running or the API key is missing. The app still works fully with mock responses for the demo.

**Port 3000 already in use:** Change the port in `frontend/vite.config.ts` from 3000 to 3001

---

*Built for hackathon demo. IntelliFox uses agentic AI to solve the $8.4B organizational knowledge management problem.*
