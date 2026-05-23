"""
IntelliFox Backend - Agentic AI Knowledge Platform
3-Agent Architecture: Knowledge Agent, PR Agent, Process Agent
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import anthropic

load_dotenv()

app = FastAPI(title="IntelliFox API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# ---- Knowledge Base Context (injected into agents) ----

KNOWLEDGE_BASE_CONTEXT = """
You are the IntelliFox AI Assistant with access to the following organizational knowledge base:

REPOSITORIES (8 total):
1. core-banking-engine (Java, Platform Core team, 1,247 PRs) - Central transaction processing, account management, ledger
2. mobile-banking-app (TypeScript, Mobile Squad, 893 PRs) - iOS/Android mobile banking API layer
3. loan-origination-system (Python, Lending Team, 674 PRs) - Loan origination, underwriting, disbursement
4. wealth-portfolio-service (Python, Wealth Tech, 445 PRs) - Investment portfolio and advisory
5. crm-lead-engine (TypeScript, CRM Squad, 321 PRs) - Customer relationship management and lead scoring
6. netbanking-portal (React/Node, Digital Channels, 567 PRs) - Web banking portal
7. identity-auth-service (Go, Security Platform, 432 PRs) - OAuth2, MFA, identity management
8. omni-notification-service (Go, Platform Core, 278 PRs) - Push, SMS, email notifications

KEY PRs AND INCIDENTS:
- PR #1892 (core-banking): Added real-time fraud detection scoring with 50ms timeout, ML-based FraudScoringService, Redis cache
- PR #891 (loan-system): Fixed race condition in concurrent disbursement - added SELECT FOR UPDATE SKIP LOCKED, Redis distributed lock, idempotency log
- PR #1124 (mobile-banking): Adding biometric auth (Face ID/fingerprint) using device secure enclave, new /auth/biometric-challenge endpoint
- PR #567 (wealth): Migrated portfolio calc from sync REST to event-driven Kafka, reduced load time from 3.2s to 180ms
- PR #432 (auth-service): Fixed OTP delivery failure for international numbers - E.164 format normalization bug, affected +44 and +91 numbers
- PR #445 (crm): AI lead scoring using customer transaction behavior, nightly ML job with RandomForest model

TEAM OWNERSHIP:
- Platform Core: Sarah Chen (Staff Engineer, lead), James Wu (Principal Architect)
- Mobile Squad: Lisa Nguyen (Mobile Lead)
- Lending Team: Marcus Patel (Senior Engineer)
- Wealth Tech: Raj Krishna
- CRM Squad: Priya Sharma
- Security Platform: James Wu (also Principal Architect)

PROCESSES:
- Change Management: ServiceNow based, CAB approval for high-risk, 5 business days standard
- Incident Management: PagerDuty, P1=30min response, P2=2h, RCA within 48h
- Code Review: Minimum 2 approvals, GitHub Actions CI, SonarQube quality gate
- Deployment: Approved change windows, Jenkins CI/CD, rollback procedures documented

ARCHITECTURE:
- core-banking is the central hub; all other services depend on it
- auth-service is shared by mobile-banking, net-banking, and core-banking
- notification-service is used by core-banking and loan-system
- wealth-management uses Kafka events from core-banking (AccountBalanceChanged)
- lead-management connects to both core-banking and loan-system
"""

# ---- Request / Response Models ----

class ChatRequest(BaseModel):
    message: str
    history: list[dict] = []

class ChatResponse(BaseModel):
    response: str
    agent_used: str

class PRAnalysisRequest(BaseModel):
    pr_title: str
    pr_description: str
    files_changed: list[str] = []

class DocGenerationRequest(BaseModel):
    repo_name: str
    doc_type: str  # technical, functional, api

# ---- Agent 1: Knowledge Agent ----

def knowledge_agent(query: str, history: list[dict]) -> str:
    """Answers questions about the organizational knowledge base."""
    system_prompt = f"""You are the IntelliFox Knowledge Agent - an expert AI assistant that answers questions about software repositories, team processes, incidents, and organizational knowledge.

{KNOWLEDGE_BASE_CONTEXT}

INSTRUCTIONS:
- Answer questions clearly and precisely using the knowledge base above
- Use markdown formatting for structured responses (headers, bullets, code blocks)
- When referencing a PR, include the PR number and repo name
- When referencing a person, include their role and team
- If the answer spans multiple systems, explain the cross-system relationships
- Be concise but thorough - aim for 150-300 words per response
- Never use em dashes. Use colons, semicolons, or regular dashes instead
- Sound professional and knowledgeable, like a senior engineer who has worked here for years
"""
    messages = [{"role": m["role"], "content": m["content"]} for m in history[-6:]]
    messages.append({"role": "user", "content": query})

    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=1024,
        system=system_prompt,
        messages=messages,
    )
    return response.content[0].text

# ---- Agent 2: PR Analysis Agent ----

def pr_analysis_agent(pr_title: str, pr_description: str, files_changed: list[str]) -> str:
    """Analyzes a PR and generates structured insights."""
    system_prompt = f"""You are the IntelliFox PR Analysis Agent. You analyze pull requests and generate structured, insightful summaries for the knowledge base.

{KNOWLEDGE_BASE_CONTEXT}

For each PR, generate:
1. A concise plain-English summary (2-3 sentences) of what changed and why
2. Key technical changes (3-5 bullet points)
3. Cross-repository impact assessment
4. Whether this is a bug fix, feature, or refactor
5. Recommended knowledge base tags

Format as clean markdown. Never use em dashes.
"""
    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=800,
        system=system_prompt,
        messages=[{
            "role": "user",
            "content": f"Analyze this PR:\n\nTitle: {pr_title}\n\nDescription: {pr_description}\n\nFiles changed: {', '.join(files_changed)}"
        }],
    )
    return response.content[0].text

# ---- Agent 3: Onboarding Agent ----

def onboarding_agent(employee_name: str, role: str, team: str, skills: list[str]) -> str:
    """Generates a personalized onboarding plan for a new employee."""
    system_prompt = f"""You are the IntelliFox Onboarding Agent. You create personalized, structured onboarding journeys for new employees joining the organization.

{KNOWLEDGE_BASE_CONTEXT}

Generate a personalized 5-day onboarding plan that:
- Matches the employee's role and team to the right repositories and processes
- Starts with architecture overview, then goes deeper into their specific team's systems
- Includes specific PRs and documentation to read
- Lists key people to meet on each day
- Covers relevant processes (change management, incident management, code review)
- Ends with a first contribution task appropriate for their level

Format as structured markdown with day-by-day breakdown. Be specific and practical. Never use em dashes.
"""
    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=1200,
        system=system_prompt,
        messages=[{
            "role": "user",
            "content": f"Create an onboarding plan for:\nName: {employee_name}\nRole: {role}\nTeam: {team}\nExisting skills: {', '.join(skills)}"
        }],
    )
    return response.content[0].text

# ---- API Routes ----

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "IntelliFox API", "agents": ["knowledge", "pr_analysis", "onboarding"]}

@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Main chat endpoint - routes to Knowledge Agent."""
    try:
        response = knowledge_agent(req.message, req.history)
        return ChatResponse(response=response, agent_used="knowledge_agent")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-pr")
async def analyze_pr(req: PRAnalysisRequest):
    """Analyze a PR using the PR Analysis Agent."""
    try:
        analysis = pr_analysis_agent(req.pr_title, req.pr_description, req.files_changed)
        return {"analysis": analysis, "agent_used": "pr_analysis_agent"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-onboarding")
async def generate_onboarding(employee_name: str, role: str, team: str, skills: str = ""):
    """Generate a personalized onboarding plan using the Onboarding Agent."""
    try:
        skills_list = [s.strip() for s in skills.split(",") if s.strip()]
        plan = onboarding_agent(employee_name, role, team, skills_list)
        return {"plan": plan, "agent_used": "onboarding_agent"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/repositories")
def get_repositories():
    """Return repository metadata."""
    return {
        "repositories": [
            {"id": "core-banking", "name": "core-banking-engine", "team": "Platform Core", "prs": 1247, "status": "healthy"},
            {"id": "mobile-banking", "name": "mobile-banking-app", "team": "Mobile Squad", "prs": 893, "status": "healthy"},
            {"id": "loan-system", "name": "loan-origination-system", "team": "Lending Team", "prs": 674, "status": "warning"},
            {"id": "wealth", "name": "wealth-portfolio-service", "team": "Wealth Tech", "prs": 445, "status": "healthy"},
            {"id": "crm", "name": "crm-lead-engine", "team": "CRM Squad", "prs": 321, "status": "warning"},
            {"id": "net-banking", "name": "netbanking-portal", "team": "Digital Channels", "prs": 567, "status": "healthy"},
            {"id": "auth", "name": "identity-auth-service", "team": "Security Platform", "prs": 432, "status": "healthy"},
            {"id": "notifications", "name": "omni-notification-service", "team": "Platform Core", "prs": 278, "status": "healthy"},
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
