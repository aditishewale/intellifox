import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, ChevronRight, ChevronLeft, CheckCircle2, XCircle,
  Award, RotateCcw, Network, Code2, AlertTriangle, Rocket,
  Users, Zap, Play, Pause, Volume2, FileText, MessageCircle,
  ClipboardList, Send, Bot, User, Lightbulb, TriangleAlert,
  ShieldCheck, BookOpen, Brain, Sparkles, Timer, Star,
  ChevronDown, Download, Eye,
} from 'lucide-react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'

// ---- Types ----
type LectureSlide = {
  title: string
  content: string
  visual?: 'diagram' | 'code' | 'stat'
  visualData?: string
  duration: number // seconds per slide
}

type QuizQuestion = {
  question: string
  options: string[]
  correct: number
  explanation: string
  difficulty: 'easy' | 'medium' | 'hard'
}

type ModuleContent = {
  role: string
  lectureSlides: LectureSlide[]
  notes: string
  chatContext: string
  finalTest: QuizQuestion[]
}

// ---- Module Content Database ----
const moduleContent: Record<string, ModuleContent> = {
  m1: {
    role: 'New Hire - Platform Core',
    chatContext: `You are an expert onboarding assistant for Platform Core team at a banking technology company.
The new hire is Alex Rivera (Java/Spring background, joining Platform Core team).
Key facts: 8 repos, core-banking-engine is the hub (Java 17, Spring Boot), 6 teams total.
Core Banking connects to: Mobile Banking, Net Banking, Loan System, Wealth Management, CRM, Auth Service, Notification Service.
Team leads: Sarah Chen (Staff Engineer), James Wu (Principal Architect).
Answer questions in a friendly, mentor-like way. Keep answers concise. Use examples from the banking domain.`,
    lectureSlides: [
      {
        title: 'Welcome to Platform Core',
        content: `You are joining the most critical team in the organization. Platform Core owns the infrastructure that every other team depends on. When our systems are healthy, 8 million customers can access their money. When they are not, everything stops.\n\nThis is not meant to intimidate you. It is meant to give you context for why we operate the way we do.`,
        visual: 'stat',
        visualData: '8M customers depend on code you will own',
        duration: 18,
      },
      {
        title: 'The System Map',
        content: `Think of our architecture like a city. Core Banking is the power grid. Every other system - Mobile Banking, Loans, Wealth Management, Net Banking, CRM - is a building that plugs into that grid.\n\nAuth Service and Notification Service are the city's security and communications infrastructure. They feed into core banking, not the other way around.\n\nYour job in Platform Core is to keep the grid running and evolving safely.`,
        visual: 'diagram',
        visualData: 'core',
        duration: 20,
      },
      {
        title: 'How Services Communicate',
        content: `Services talk to each other in two ways. First, synchronous REST calls - one service asks another a direct question and waits for an answer. Second, asynchronous Kafka events - one service announces that something happened, and others react in their own time.\n\nCore banking uses both. Wealth Management stopped using REST calls for portfolio data in PR #567 and switched to Kafka events. The result? Portfolio page loads dropped from 3.2 seconds to 180 milliseconds.`,
        visual: 'code',
        visualData: `// Synchronous (REST) - Mobile asks Core for balance\nGET /v2/accounts/{id}\n// Response in ~50ms\n\n// Asynchronous (Kafka) - Core tells everyone about a transaction\nAccountBalanceChanged event published\n// Wealth, CRM, Analytics all react independently`,
        duration: 22,
      },
      {
        title: 'Your Team and Who You Will Work With',
        content: `Sarah Chen is your direct lead. She has been on Platform Core for 4 years and knows every corner of the codebase. When you have code questions, unclear requirements, or production concerns, she is your first call.\n\nJames Wu is the Principal Architect. He makes the big decisions about how systems evolve. You will not always work directly with James but his fingerprints are on every major architectural decision. Reading his PR comments is like a masterclass in distributed systems.\n\nWhen you need help from other teams, always check IntelliFox first. Most cross-team questions are already answered in PR history.`,
        visual: 'stat',
        visualData: 'Sarah Chen (lead) + James Wu (architect) = your support system',
        duration: 20,
      },
      {
        title: 'Your First Week Checklist',
        content: `By the end of this week you should have: cloned all 8 repositories locally, run the core-banking-engine tests (they should all pass), read PR #1892 (fraud detection), read PR #891 (the disbursement bug fix), and had a 30-minute intro call with Sarah Chen.\n\nDo not try to understand everything. Focus on depth over breadth. Pick one thing to understand deeply rather than reading 50 files at surface level.`,
        visual: 'stat',
        visualData: 'Depth over breadth - understand one thing completely',
        duration: 18,
      },
    ],
    notes: `# Module 1: Company Architecture Overview
## Your Role: Platform Core Engineer

### The Big Picture
You are joining the team that owns the foundational infrastructure for a banking platform serving 8 million customers. Every other engineering team depends on what you build and maintain.

### System Architecture
**Core Banking Engine** (your primary repo) is the central hub. It handles:
- All financial transactions (debit/credit/transfer)
- Account management and lifecycle
- Double-entry ledger
- Real-time fraud scoring (added March 2024, PR #1892)

**Services that depend on Core Banking:**
| Service | Team | How it connects |
|---------|------|----------------|
| Mobile Banking | Mobile Squad | REST API |
| Net Banking | Digital Channels | REST API |
| Loan System | Lending Team | REST + disbursement API |
| Wealth Management | Wealth Tech | Kafka events |
| CRM / Lead Engine | CRM Squad | Transaction history |

**Services Core Banking depends on:**
| Service | Team | Purpose |
|---------|------|---------|
| Auth Service | Security Platform | Token validation |
| Notification Service | Platform Core (you) | SMS/push/email |

### Your Team
- **Sarah Chen** - Staff Engineer, your direct lead
- **James Wu** - Principal Architect, architectural decisions

### Key PRs to Read This Week
- **PR #1892** - Fraud detection scoring integration
- **PR #567** - Wealth Management Kafka migration (great example of good architecture)
- **PR #891** - Disbursement race condition fix (critical safety pattern)

### Key Principle
> "When you are unsure whether your change affects another team, it probably does. Use IntelliFox to check the dependency map before raising your PR."
`,
    finalTest: [
      {
        question: 'Which service is at the center of the organization\'s architecture that all other teams depend on?',
        options: ['Auth Service', 'Core Banking Engine', 'Mobile Banking App', 'Notification Service'],
        correct: 1,
        explanation: 'Core Banking Engine is the central hub. Every customer-facing service (Mobile, Net Banking, Loans, Wealth) depends on it for account and transaction data.',
        difficulty: 'easy',
      },
      {
        question: 'The Wealth Management team switched from synchronous REST calls to Kafka events. What was the main benefit?',
        options: ['Improved security', 'Reduced server costs', 'Portfolio load time dropped from 3.2s to 180ms', 'Easier to debug'],
        correct: 2,
        explanation: 'PR #567 in wealth-portfolio-service migrated to event-driven architecture using Kafka. The async pattern eliminated blocking calls to core-banking and reduced page load time dramatically.',
        difficulty: 'medium',
      },
      {
        question: 'You need to add a new field to the Transaction API. Before raising your PR, whose approval is most important for the architectural decision?',
        options: ['Your college friend who is a senior developer', 'James Wu (Principal Architect)', 'The Mobile Banking team lead', 'The QA team'],
        correct: 1,
        explanation: 'James Wu is the Principal Architect responsible for architectural decisions across the platform. Schema changes to core APIs require his review because they affect all downstream services.',
        difficulty: 'medium',
      },
      {
        question: 'A new engineer joins the CRM team and asks you how the lead scoring system gets customer transaction data. What do you tell them?',
        options: [
          'CRM calls core-banking REST API directly in real time',
          'CRM reads from a shared database table',
          'CRM subscribes to transaction events via Kafka and builds its own lead scoring model nightly',
          'CRM has no access to transaction data',
        ],
        correct: 2,
        explanation: 'The crm-lead-engine uses customer transaction history from core-banking to run a nightly ML-based lead scoring job (PR #445). It uses async data access via Kafka events rather than direct REST calls.',
        difficulty: 'hard',
      },
      {
        question: 'It is your first week and you are completely lost about how the auth service connects to mobile banking. What is the fastest way to get an accurate answer?',
        options: [
          'Read all the source code in both repositories',
          'Ask James Wu in his next available meeting',
          'Post in the general Slack channel',
          'Ask IntelliFox - it has indexed all PR history and dependency relationships',
        ],
        correct: 3,
        explanation: 'IntelliFox has indexed all 8 repositories and can instantly show you dependency relationships, PR history, and ownership. It is specifically built to answer questions like this without bothering senior engineers or waiting for meetings.',
        difficulty: 'easy',
      },
    ],
  },
  m2: {
    role: 'New Hire - Platform Core',
    chatContext: `You are an expert onboarding assistant for Platform Core team at a banking company.
Focus: Core Banking Engine deep dive - Java 17, Spring Boot, TransactionProcessor, FraudScoringService, distributed locking, double-entry ledger.
Key PRs: #1892 (fraud detection), #891 (race condition fix with Redis lock + SELECT FOR UPDATE SKIP LOCKED).
Answer technical Java/distributed systems questions clearly. Use analogies when needed.`,
    lectureSlides: [
      {
        title: 'The Core Banking Engine - What It Actually Does',
        content: `At its core, this service does one thing: it moves money safely. But "safely" in a banking context means something very specific. It means the same rupee can never be moved twice, the books always balance, and every action is auditable forever.\n\nThe engine is built on three principles: immutability (nothing is ever deleted), atomicity (a transaction either fully happens or it does not happen at all), and auditability (every state change is recorded with a timestamp and actor).`,
        visual: 'stat',
        visualData: 'Immutability + Atomicity + Auditability = Banking Grade Software',
        duration: 20,
      },
      {
        title: 'The Transaction Lifecycle',
        content: `Every transaction goes through five stages. First, validation - is the account active? Does the sender have sufficient funds? Second, fraud scoring - our ML model checks the transaction pattern with a 50ms timeout. Third, lock acquisition - we claim a distributed lock to prevent anyone else processing this account simultaneously. Fourth, ledger write - we create two immutable ledger entries. Fifth, event publication - we tell the rest of the system what happened.`,
        visual: 'code',
        visualData: `Stage 1: Validation\n  - Account active? Balance sufficient?\nStage 2: Fraud Score (50ms max)\n  - FraudScoringService.scoreAsync()\n  - Timeout = proceed anyway\nStage 3: Lock (Redis, 30s expiry)\n  - Prevent parallel processing\nStage 4: Ledger Write (2 entries)\n  - Debit source + Credit destination\nStage 5: Publish AccountBalanceChanged`,
        duration: 25,
      },
      {
        title: 'The Race Condition That Burned Us (PR #891)',
        content: `In early 2024, the loan disbursement system had a critical bug. Under high load, two batch processor threads could both pick up the same loan from the queue and disburse it twice. The customer received double the money. We lost it.\n\nThe root cause was a simple missing database lock. Both threads would check the status field, both would see "pending", both would proceed. By the time the first thread updated the status to "processing", the second was already halfway done.\n\nMarcus Patel fixed this with three layers of protection that we now use across the entire platform.`,
        visual: 'stat',
        visualData: 'One bug. Duplicate disbursements. Fixed with 3 layers of protection.',
        duration: 22,
      },
      {
        title: 'The Three-Layer Concurrent Safety Pattern',
        content: `Layer one: SELECT FOR UPDATE SKIP LOCKED. When a processor queries the disbursement queue, it immediately locks the rows it claims. Other processors skip those rows rather than waiting. This is a database-native solution with zero race condition risk.\n\nLayer two: Redis distributed lock with 30-second expiry. Even if two processes somehow both claim the same loan at the database level, only one can hold the Redis lock. The other fails fast and retries.\n\nLayer three: Idempotency log. Before processing, we check if this loan has already been disbursed. This is the last line of defence against any edge case we have not thought of yet.`,
        visual: 'code',
        visualData: `// Layer 1: Database-level claim\nSELECT * FROM disbursement_queue\nWHERE status = 'pending'\nFOR UPDATE SKIP LOCKED\nLIMIT 10;\n\n// Layer 2: Redis distributed lock\nredis.setnx("lock:loan:{id}", ttl=30s)\n\n// Layer 3: Idempotency check\nSELECT 1 FROM loan_disbursement_log\nWHERE loan_id = ? AND status = 'completed'`,
        duration: 28,
      },
      {
        title: 'Why the 50ms Fraud Timeout Matters',
        content: `Our fraud ML model usually responds in 8 to 15 milliseconds. But occasionally - especially during model retraining or infrastructure issues - it can take 200ms or more. If we waited indefinitely, every transaction would be slow during those periods.\n\nWe made a deliberate architectural decision: customer experience beats fraud scoring latency. If the model is slow, we let the transaction through with a UNKNOWN fraud score and flag it for async review. The 50ms timeout means a worst case of 50ms latency impact, never more.\n\nThis is documented in PR #1892 and is a critical business decision embedded in the code.`,
        visual: 'stat',
        visualData: '50ms timeout = customer experience always wins',
        duration: 20,
      },
    ],
    notes: `# Module 2: Core Banking Engine Deep Dive
## Technical Reference for Platform Core Engineers

### Architecture Principles
1. **Immutability** - Ledger entries are never updated or deleted
2. **Atomicity** - Transactions either fully complete or fully rollback
3. **Auditability** - Every state change has a timestamp, actor, and reason

### Transaction Processing Flow
\`\`\`
Request -> Validation -> Fraud Score -> Acquire Lock -> Write Ledger -> Publish Event
              |               |               |               |
           Fail fast      50ms timeout    30s Redis TTL   Kafka topic
\`\`\`

### Critical Code Patterns

**The 50ms Fraud Timeout (PR #1892)**
\`\`\`java
fraudScoringService.scoreAsync(transaction)
  .orTimeout(50, TimeUnit.MILLISECONDS)
  .exceptionally(e -> FraudScore.UNKNOWN)
\`\`\`
*Why:* Customer experience is never sacrificed for fraud scoring speed.

**Concurrent Safety Pattern (PR #891)**
\`\`\`sql
SELECT * FROM disbursement_queue
WHERE status = 'pending'
FOR UPDATE SKIP LOCKED
LIMIT 10;
\`\`\`
*Why:* Prevents two processors from claiming the same loan simultaneously.

### Key Rules for New Engineers
- Never write directly to the ledger - always use TransactionProcessor
- Never bypass the fraud scoring service - even if you think a transaction is safe
- Every new batch job must implement all 3 concurrent safety layers
- Schema changes require downstream impact assessment (use IntelliFox dependency map)

### Performance Baselines
| Operation | Target | Alert Threshold |
|-----------|--------|----------------|
| Transaction processing | < 100ms | > 500ms |
| Account balance lookup | < 50ms | > 200ms |
| Fraud score | < 15ms | > 40ms (timeout at 50ms) |
`,
    finalTest: [
      {
        question: 'Why does the fraud scoring service have a 50ms timeout rather than waiting for a response?',
        options: [
          'To save money on ML compute costs',
          'Because the fraud model is unreliable',
          'Customer experience is never sacrificed for fraud scoring latency - a slow model should not slow down the customer',
          'The database cannot hold the transaction open for longer than 50ms',
        ],
        correct: 2,
        explanation: 'This was a deliberate architectural decision in PR #1892. If the fraud model is slow (retraining, infra issues), transactions proceed with UNKNOWN score and are flagged for async review. Customer experience always wins.',
        difficulty: 'medium',
      },
      {
        question: 'What is the purpose of SELECT FOR UPDATE SKIP LOCKED in the disbursement batch processor?',
        options: [
          'To speed up the query by skipping locked rows',
          'To ensure each loan is claimed by exactly one processor, with other processors skipping already-claimed rows rather than waiting',
          'To prevent customers from seeing their balance during processing',
          'It is a performance optimization with no safety implications',
        ],
        correct: 1,
        explanation: 'SKIP LOCKED means other processors see locked rows as if they do not exist. This prevents race conditions entirely at the database level. Fixed the duplicate disbursement bug in PR #891.',
        difficulty: 'hard',
      },
      {
        question: 'You are adding a new "transaction_channel" field to the Transaction schema. What must you do BEFORE writing any code?',
        options: [
          'Just add the column and see what breaks in testing',
          'Use IntelliFox to check which downstream services consume Transaction data and assess their impact',
          'Ask your manager for permission',
          'Write the unit tests first',
        ],
        correct: 1,
        explanation: 'Schema changes in core-banking affect all downstream services. Use IntelliFox to get the full dependency list before touching anything. Mobile Banking, Wealth Management (via Kafka), Loan System, and CRM all consume transaction data.',
        difficulty: 'hard',
      },
      {
        question: 'A transaction fails at the "Lock Acquisition" stage because another process holds the Redis lock. What should happen?',
        options: [
          'The transaction should be permanently failed and the customer notified',
          'The transaction should bypass the lock since it is a customer-facing operation',
          'The process should retry with exponential backoff until the lock is released or timeout is reached',
          'The lock should be forcibly released immediately',
        ],
        correct: 2,
        explanation: 'Locks are temporary. The correct pattern is retry with exponential backoff. The 30-second TTL ensures the lock is always eventually released even if the holder crashes. Forcibly breaking locks can cause the data corruption we are trying to prevent.',
        difficulty: 'medium',
      },
      {
        question: 'Which of these is NOT a principle of the Core Banking Engine architecture?',
        options: [
          'Immutability - ledger entries are never deleted',
          'Mutability - records can be updated for corrections',
          'Atomicity - transactions fully succeed or fully fail',
          'Auditability - every change is timestamped and attributed',
        ],
        correct: 1,
        explanation: 'The Core Banking Engine uses immutability - nothing is ever deleted or updated. Corrections are made by creating new compensating entries, not modifying existing ones. This is fundamental to financial audit trails.',
        difficulty: 'easy',
      },
    ],
  },
  m3: {
    role: 'New Hire - Platform Core',
    chatContext: `You are an expert onboarding assistant for Platform Core at a banking company.
Focus: Change and Incident Management. ServiceNow for change requests, PagerDuty for incidents, P1-P4 severity classification.
P1: 15min response, P2: 2h, P3: next biz day. RCA within 48h for P1/P2. Emergency changes: Sarah Chen + James Wu approval.
Be clear and direct. This is safety-critical content.`,
    lectureSlides: [
      {
        title: 'Why Process Matters More in Banking',
        content: `In most software companies, moving fast and breaking things is a valid strategy. In banking, it is not. A bug in a social media app means a bad user experience. A bug in core-banking can mean a customer cannot pay their rent, a loan is disbursed twice, or regulatory penalties that run into millions of dollars.\n\nThis is why our change and incident management process exists. It is not bureaucracy for its own sake. It is the institutional memory of every mistake we have ever made.`,
        visual: 'stat',
        visualData: 'Process = institutional memory of every past mistake',
        duration: 18,
      },
      {
        title: 'Change Management: Before You Touch Production',
        content: `Every production change starts with a change request in ServiceNow. This forces you to think through: what exactly am I changing, what is the impact if it goes wrong, how do I roll it back, who needs to know?\n\nStandard changes take 5 business days because they go through technical review and sometimes a Change Advisory Board review. Emergency changes can be approved in 24 hours but require Sarah Chen and James Wu to personally sign off.\n\nThe change request is not just process. It is your protection. If something goes wrong after an approved change, the process protects you. If something goes wrong after an unapproved change, you own the consequences entirely.`,
        visual: 'stat',
        visualData: 'Change request = your protection when things go wrong',
        duration: 22,
      },
      {
        title: 'Incident Severity: What Level Is This?',
        content: `P1 means the system is down or customer transactions are failing. Every second costs money and customer trust. You must acknowledge within 15 minutes and open a Slack war room immediately. Page Sarah Chen and James Wu.\n\nP2 means a major feature is broken but the core system is up. Customers are affected but can work around it. 2-hour response target.\n\nP3 is a minor issue with a workaround available. Handle it in the next business day.\n\nP4 is a cosmetic issue or low-priority improvement. Goes into the sprint backlog.\n\nWhen in doubt, escalate. It is always better to call something a P1 and downgrade it than to call it P3 and miss a P1.`,
        visual: 'code',
        visualData: `P1 - Transactions failing / System down\n   -> Acknowledge: 15 minutes\n   -> Open Slack war room immediately\n   -> Page: Sarah Chen + James Wu\n\nP2 - Major feature broken, core up\n   -> Response: 2 hours\n   -> Assign incident owner\n\nP3 - Minor, workaround available\n   -> Next business day\n\nP4 - Cosmetic / low priority\n   -> Sprint backlog`,
        duration: 25,
      },
      {
        title: 'The Post-Incident RCA - Why It Matters',
        content: `Within 48 hours of a P1 or P2 resolution, you must write a Root Cause Analysis. This is not a blame document. It is a learning document. The RCA asks: what happened, when did it happen, what was the impact, what was the root cause, and what will we do to prevent it from happening again?\n\nEvery RCA we have ever written is indexed in IntelliFox. When something unusual happens and you are not sure if it has happened before, search the incident history. The answer is usually there.`,
        visual: 'stat',
        visualData: 'RCA = learning document, not blame document',
        duration: 18,
      },
    ],
    notes: `# Module 3: Change and Incident Management
## Required Process for All Platform Core Engineers

### Change Management Process
1. **Create change request** in ServiceNow with full impact assessment
2. **Technical review** by team lead (Sarah Chen)
3. **CAB approval** for high-risk changes (core-banking schema, new endpoints)
4. **Deploy** in approved change window
5. **Post-change verification** and sign-off

**SLAs:**
- Standard change: 5 business days
- Emergency change: 24 hours (requires Sarah Chen + James Wu)

### Incident Severity Levels
| Level | Definition | Response Time | Actions |
|-------|-----------|---------------|---------|
| P1 | System down / transactions failing | **15 minutes** | War room, page leads immediately |
| P2 | Major feature broken | **2 hours** | Assign owner, notify stakeholders |
| P3 | Minor issue, workaround exists | Next business day | Ticket, plan fix |
| P4 | Cosmetic / low priority | Sprint planning | Backlog |

### P1 Response Checklist
- [ ] Acknowledge in PagerDuty within 15 min
- [ ] Open Slack war room #incident-[date]
- [ ] Page Sarah Chen and James Wu
- [ ] Classify severity
- [ ] Identify blast radius (which customers affected?)
- [ ] Communicate status every 15 minutes
- [ ] Document timeline in real time
- [ ] Write RCA within 48 hours of resolution

### Key Rule
> When in doubt about severity, escalate. Downgrading a P1 to P2 after investigation is fine. Missing a P1 because you called it P3 is not.
`,
    finalTest: [
      {
        question: 'You get paged at 11pm. Core banking transactions are failing for customers in the North region. What is your FIRST action?',
        options: [
          'Start debugging the code immediately',
          'Wait until you understand the root cause before alerting anyone',
          'Acknowledge in PagerDuty within 15 minutes, classify as P1, open Slack war room, page Sarah Chen and James Wu',
          'Send an email to the team and go back to sleep',
        ],
        correct: 2,
        explanation: 'Transaction failures = P1. The first action is always to acknowledge, classify, open the war room, and loop in leads. Investigation happens in parallel, not before communication. Every minute of delay costs customer trust.',
        difficulty: 'medium',
      },
      {
        question: 'It is Thursday afternoon. You have a critical bug fix ready. The next change window is Saturday night. What do you do?',
        options: [
          'Deploy it now since it is a bug fix',
          'Raise an emergency change request, get Sarah Chen and James Wu approval, then deploy under the emergency change process',
          'Wait for Saturday\'s scheduled change window',
          'Ask a colleague to deploy it under their name',
        ],
        correct: 1,
        explanation: 'Emergency changes are allowed but always need an emergency change request and dual approval (Sarah Chen + James Wu). This creates the audit trail and ensures senior engineers have reviewed the fix. Never deploy without authorization.',
        difficulty: 'hard',
      },
      {
        question: 'You resolved a P1 incident at 3am. When must the RCA be submitted?',
        options: [
          'Within 1 hour of resolution',
          'Within 48 hours of resolution',
          'By end of the same day',
          'At the next quarterly review',
        ],
        correct: 1,
        explanation: 'RCA must be completed within 48 hours of P1 or P2 resolution. This gives time to do proper root cause analysis while details are still fresh. The RCA becomes part of the organizational knowledge base indexed by IntelliFox.',
        difficulty: 'easy',
      },
    ],
  },
  m4: { role: 'New Hire - Platform Core', chatContext: 'Deployment and release process assistant.', lectureSlides: [{ title: 'Deployment Overview', content: 'All deployments follow a structured CI/CD pipeline with mandatory quality gates and change window approvals.', visual: 'stat', visualData: 'Every deploy needs: tests + SonarQube + change approval', duration: 20 }], notes: '# Deployment Process\nAll production changes go through GitHub Actions CI/CD with mandatory SonarQube quality gates and change window approval.', finalTest: [{ question: 'What must pass before a PR can be merged?', options: ['Unit tests only', 'Unit tests, integration tests, AND SonarQube with zero critical issues', 'Manager approval only', 'No requirements'], correct: 1, explanation: 'All three gates must pass: unit tests, integration tests, and SonarQube quality scan.', difficulty: 'easy' }] },
  m5: { role: 'New Hire - Platform Core', chatContext: 'Coding standards assistant.', lectureSlides: [{ title: 'Coding Standards', content: 'Platform Core requires minimum 2 approvals, 80%+ test coverage, and all public methods must handle failure with circuit breakers.', visual: 'stat', visualData: '2 approvals + 80% coverage + failure handling = production ready', duration: 20 }], notes: '# Coding Standards\n- Minimum 2 PR approvals\n- 80%+ unit test coverage\n- Circuit breakers on all external calls\n- No hardcoded secrets ever', finalTest: [{ question: 'What is the minimum number of approvals required to merge to main?', options: ['1', '2', '3', 'Any senior engineer'], correct: 1, explanation: 'Platform Core requires minimum 2 approvals due to the critical nature of the infrastructure.', difficulty: 'easy' }] },
  m6: { role: 'New Hire - Platform Core', chatContext: 'Team structure and org hierarchy assistant.', lectureSlides: [{ title: 'Team Structure', content: 'Platform Core is led by Sarah Chen (Staff Engineer) with James Wu (Principal Architect) overseeing cross-team architecture. Know your escalation path.', visual: 'stat', visualData: 'Sarah Chen (daily) -> James Wu (architecture) -> ITAO (compliance)', duration: 20 }], notes: '# Team Structure\n- Sarah Chen: daily lead, code questions, PR reviews\n- James Wu: architecture decisions, major changes\n- ITAO: compliance and regulatory queries\n- Each team has PagerDuty on-call rotation', finalTest: [{ question: 'You have a question about whether a new API design is architecturally sound. Who do you ask?', options: ['Post in general Slack', 'James Wu (Principal Architect)', 'Sarah Chen (daily lead)', 'Ask IntelliFox first, then escalate if needed'], correct: 3, explanation: 'IntelliFox should be your first stop for context. If the question needs human judgment on a new architectural decision, James Wu is the right person.', difficulty: 'medium' }] },
}

// ---- Helper Components ----
const DiagramVisual = () => (
  <div className="relative bg-gradient-to-br from-primary-50 to-violet-50 rounded-xl p-4 flex flex-wrap gap-2 justify-center items-center min-h-32">
    {[
      { label: 'Core Banking', color: '#7C3AED', size: 'big' },
      { label: 'Mobile', color: '#0EA5E9', size: 'small' },
      { label: 'Loans', color: '#F59E0B', size: 'small' },
      { label: 'Wealth', color: '#10B981', size: 'small' },
      { label: 'Auth', color: '#6366F1', size: 'small' },
      { label: 'CRM', color: '#EC4899', size: 'small' },
    ].map((node, i) => (
      <motion.div
        key={node.label}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: i * 0.12 }}
        className={`rounded-xl flex items-center justify-center text-white font-bold text-xs ${node.size === 'big' ? 'w-24 h-16' : 'w-16 h-12'}`}
        style={{ background: node.color }}
      >
        {node.label}
      </motion.div>
    ))}
  </div>
)

// ---- Main Component ----
type Props = { moduleId: string; moduleTitle: string; onClose: () => void; onComplete: (moduleId: string) => void }

export default function TrainingModal({ moduleId, moduleTitle, onClose, onComplete }: Props) {
  const content = moduleContent[moduleId]
  const [activeTab, setActiveTab] = useState<'lecture' | 'notes' | 'chat' | 'test'>('lecture')
  const [slideIndex, setSlideIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [slideProgress, setSlideProgress] = useState(0)
  const [textRevealed, setTextRevealed] = useState(0)
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: `Hi Alex! I am your AI tutor for "${moduleTitle}". I have full context on your role, your team, and this module. Ask me anything - no question is too basic.` }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [testAnswers, setTestAnswers] = useState<Record<number, number>>({})
  const [testSubmitted, setTestSubmitted] = useState(false)
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>({})
  const [completed, setCompleted] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const slides = content?.lectureSlides ?? []
  const currentSlide = slides[slideIndex]
  const questions = content?.finalTest ?? []

  // Auto-advance slide progress
  useEffect(() => {
    if (!isPlaying || !currentSlide) return
    setSlideProgress(0)
    setTextRevealed(0)
    const totalDuration = currentSlide.duration * 1000
    const tick = 100
    let elapsed = 0
    intervalRef.current = setInterval(() => {
      elapsed += tick
      const pct = Math.min((elapsed / totalDuration) * 100, 100)
      setSlideProgress(pct)
      setTextRevealed(Math.floor((elapsed / totalDuration) * currentSlide.content.length))
      if (elapsed >= totalDuration) {
        clearInterval(intervalRef.current!)
        if (slideIndex < slides.length - 1) {
          setTimeout(() => { setSlideIndex(i => i + 1) }, 600)
        } else {
          setIsPlaying(false)
        }
      }
    }, tick)
    return () => clearInterval(intervalRef.current!)
  }, [slideIndex, isPlaying])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatMessages])

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return
    const userText = chatInput
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', text: userText }])
    setChatLoading(true)
    try {
      const res = await axios.post('/api/chat', {
        message: userText,
        history: chatMessages.slice(-4).map(m => ({ role: m.role, content: m.text })),
      }, { timeout: 12000 })
      setChatMessages(prev => [...prev, { role: 'assistant', text: res.data.response }])
    } catch {
      // Intelligent fallback responses
      await new Promise(r => setTimeout(r, 900))
      const fallbacks: Record<string, string> = {
        'fraud': 'The fraud scoring service uses an async ML call with a strict 50ms timeout. If the model is slow, we let the transaction through with UNKNOWN score. Customer experience always wins over fraud scoring latency. See PR #1892 for full implementation.',
        'lock': 'The distributed lock uses Redis with a 30-second TTL. Combined with SELECT FOR UPDATE SKIP LOCKED at the database level, this gives three layers of concurrent safety. See PR #891 - the disbursement race condition fix.',
        'team': 'Platform Core is led by Sarah Chen (Staff Engineer, your daily lead) with James Wu (Principal Architect) for architectural decisions. For cross-team questions, check IntelliFox first - most answers are in PR history.',
        'deploy': 'All deployments require: GitHub Actions CI passing (tests + SonarQube), a ServiceNow change request, and deployment in an approved change window. Emergency changes need Sarah Chen and James Wu approval.',
        'incident': 'P1 (transactions down): acknowledge in 15 min, open Slack war room, page Sarah Chen and James Wu. P2: 2-hour response. Always write an RCA within 48 hours of P1/P2 resolution.',
      }
      const key = Object.keys(fallbacks).find(k => userText.toLowerCase().includes(k))
      const response = key ? fallbacks[key] : `Great question. Based on this module's content: ${currentSlide?.content?.slice(0, 200) ?? 'please review the lecture slides for context on this topic.'} Would you like me to explain any specific part in more detail?`
      setChatMessages(prev => [...prev, { role: 'assistant', text: response }])
    }
    setChatLoading(false)
  }

  const submitTest = () => {
    if (Object.keys(testAnswers).length < questions.length) return
    setTestSubmitted(true)
  }

  const score = questions.filter((q, i) => testAnswers[i] === q.correct).length
  const scorePct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0
  const passed = scorePct >= 70

  const handleComplete = () => {
    setCompleted(true)
    setTimeout(() => { onComplete(moduleId); onClose() }, 1800)
  }

  if (!content) return null

  const tabs = [
    { id: 'lecture', label: 'Video Lecture', icon: Play },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'chat', label: 'AI Tutor', icon: MessageCircle },
    { id: 'test', label: 'Final Test', icon: ClipboardList },
  ] as const

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-primary-100 bg-gradient-to-r from-slate-800 to-primary-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white text-xs text-primary-200">{content.role}</p>
              <p className="text-white font-bold text-sm">{moduleTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {testSubmitted && passed && (
              <div className="flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                <Award className="w-3.5 h-3.5" /> {scorePct}% - Passed
              </div>
            )}
            <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Tab Nav */}
        <div className="flex border-b border-primary-100 bg-white">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-700 bg-primary-50'
                    : 'border-transparent text-slate-500 hover:text-primary-600 hover:bg-primary-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {tab.id === 'chat' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">

            {/* LECTURE TAB */}
            {activeTab === 'lecture' && (
              <motion.div key="lecture" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                {/* Slide area */}
                <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-900 to-primary-950 p-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slideIndex}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      className="max-w-2xl mx-auto"
                    >
                      {/* Slide number */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-primary-400 text-xs font-medium">
                          Slide {slideIndex + 1} of {slides.length}
                        </span>
                        <span className="text-slate-500 text-xs flex items-center gap-1">
                          <Timer className="w-3 h-3" /> {currentSlide?.duration}s
                        </span>
                      </div>

                      {/* Title */}
                      <h2 className="text-2xl font-bold text-white mb-4">{currentSlide?.title}</h2>

                      {/* Visual block */}
                      {currentSlide?.visual === 'stat' && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-4 bg-gradient-to-r from-primary-600 to-violet-600 rounded-xl p-4 text-center"
                        >
                          <p className="text-white font-bold text-base italic">"{currentSlide.visualData}"</p>
                        </motion.div>
                      )}
                      {currentSlide?.visual === 'diagram' && <div className="mb-4"><DiagramVisual /></div>}
                      {currentSlide?.visual === 'code' && (
                        <div className="mb-4 bg-slate-800 rounded-xl p-4 border border-slate-700">
                          <p className="text-slate-400 text-xs mb-2 font-mono">Code Reference</p>
                          <pre className="text-emerald-400 text-xs font-mono leading-relaxed whitespace-pre-wrap">{currentSlide.visualData}</pre>
                        </div>
                      )}

                      {/* Content text with typewriter effect */}
                      <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                        {isPlaying
                          ? currentSlide?.content.slice(0, textRevealed) + (textRevealed < (currentSlide?.content.length ?? 0) ? '|' : '')
                          : currentSlide?.content
                        }
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Playback controls */}
                <div className="bg-slate-800 px-5 py-3">
                  {/* Progress bar */}
                  <div className="w-full h-1 bg-slate-700 rounded-full mb-3 overflow-hidden">
                    <motion.div
                      className="h-full bg-primary-400 rounded-full"
                      style={{ width: `${slideProgress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => { setSlideIndex(i => Math.max(0, i - 1)); setSlideProgress(0) }}
                        disabled={slideIndex === 0}
                        className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-white hover:bg-slate-600 disabled:opacity-30 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setIsPlaying(p => !p)}
                        className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white hover:bg-primary-500 shadow-glow transition-colors"
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => { setSlideIndex(i => Math.min(slides.length - 1, i + 1)); setSlideProgress(0) }}
                        disabled={slideIndex === slides.length - 1}
                        className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-white hover:bg-slate-600 disabled:opacity-30 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <Volume2 className="w-4 h-4 text-slate-500" />
                    </div>

                    <div className="flex gap-1.5">
                      {slides.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => { setSlideIndex(i); setSlideProgress(0) }}
                          className={`h-1.5 rounded-full transition-all ${i === slideIndex ? 'w-6 bg-primary-400' : i < slideIndex ? 'w-1.5 bg-primary-700' : 'w-1.5 bg-slate-600'}`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => setActiveTab('notes')}
                      className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 font-medium transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Notes
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* NOTES TAB */}
            {activeTab === 'notes' && (
              <motion.div key="notes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                <div className="flex items-center justify-between px-5 py-3 border-b border-primary-100 bg-primary-50">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary-500" />
                    <span className="text-xs font-semibold text-primary-700">AI-Generated Study Notes for {content.role}</span>
                  </div>
                  <button className="flex items-center gap-1.5 text-xs text-primary-600 font-medium bg-white border border-primary-200 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors">
                    <Download className="w-3 h-3" /> Download PDF
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="max-w-2xl mx-auto prose prose-sm prose-slate prose-headings:text-slate-800 prose-headings:font-bold prose-a:text-primary-600 prose-code:text-primary-700 prose-code:bg-primary-50 prose-code:px-1 prose-code:rounded prose-strong:text-slate-800 prose-table:text-xs">
                    <ReactMarkdown>{content.notes}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            )}

            {/* CHAT TAB */}
            {activeTab === 'chat' && (
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-primary-100 bg-primary-50">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-semibold text-primary-700">AI Tutor - Ask anything about this module</span>
                  <span className="text-xs text-slate-400 ml-auto">No question is too basic</span>
                </div>

                {/* Suggested questions */}
                <div className="px-4 py-2 border-b border-primary-50 flex gap-2 overflow-x-auto">
                  {[
                    'Why does the 50ms timeout exist?',
                    'Who do I escalate a P1 to?',
                    'What is SELECT FOR UPDATE SKIP LOCKED?',
                    'How does Kafka work here?',
                  ].map(q => (
                    <button
                      key={q}
                      onClick={() => { setChatInput(q); }}
                      className="text-xs bg-white border border-primary-200 text-primary-600 px-2.5 py-1.5 rounded-full hover:bg-primary-50 whitespace-nowrap transition-colors flex-shrink-0"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-primary-600 to-violet-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Bot className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                      <div className={`max-w-sm rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary-600 text-white rounded-tr-sm'
                          : 'bg-white border border-primary-100 shadow-sm text-slate-700 rounded-tl-sm'
                      }`}>
                        {msg.role === 'assistant'
                          ? <div className="prose prose-sm max-w-none prose-p:my-0.5 prose-code:text-primary-700 prose-code:bg-primary-50 prose-code:px-1 prose-code:rounded"><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                          : msg.text
                        }
                      </div>
                      {msg.role === 'user' && (
                        <div className="w-7 h-7 rounded-xl bg-slate-200 flex items-center justify-center flex-shrink-0">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                  {chatLoading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-primary-600 to-violet-400 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div className="bg-white border border-primary-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                        {[0, 1, 2].map(i => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary-400 typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-3 border-t border-primary-100 bg-white flex gap-2">
                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendChat()}
                    placeholder="Ask your AI tutor anything about this module..."
                    className="input flex-1 py-2 text-sm"
                  />
                  <button
                    onClick={sendChat}
                    disabled={!chatInput.trim() || chatLoading}
                    className="w-10 h-10 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 disabled:opacity-40 transition-colors flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* TEST TAB */}
            {activeTab === 'test' && (
              <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                {!testSubmitted ? (
                  <>
                    <div className="flex items-center justify-between px-5 py-3 border-b border-primary-100 bg-amber-50">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-semibold text-amber-700">Final Knowledge Test - {questions.length} Questions</span>
                      </div>
                      <span className="text-xs text-slate-500">{Object.keys(testAnswers).length}/{questions.length} answered</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-5 space-y-6">
                      {questions.map((q, qi) => (
                        <motion.div
                          key={qi}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: qi * 0.05 }}
                          className="card p-4"
                        >
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-7 h-7 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {qi + 1}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`badge text-xs ${q.difficulty === 'hard' ? 'bg-red-100 text-red-700' : q.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                  {q.difficulty}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-slate-800 leading-snug">{q.question}</p>
                            </div>
                          </div>
                          <div className="space-y-2 pl-10">
                            {q.options.map((opt, oi) => (
                              <button
                                key={oi}
                                onClick={() => setTestAnswers(prev => ({ ...prev, [qi]: oi }))}
                                className={`w-full flex items-start gap-2.5 p-3 rounded-xl border-2 text-left text-sm transition-all ${
                                  testAnswers[qi] === oi
                                    ? 'border-primary-400 bg-primary-50 text-primary-800'
                                    : 'border-slate-200 hover:border-primary-300 hover:bg-primary-50 text-slate-700'
                                }`}
                              >
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold ${
                                  testAnswers[qi] === oi ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 text-slate-400'
                                }`}>
                                  {String.fromCharCode(65 + oi)}
                                </div>
                                {opt}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <div className="px-5 py-3 border-t border-primary-100 bg-white flex items-center justify-between">
                      <p className="text-xs text-slate-500">Answer all questions to submit. Passing score: 70%</p>
                      <button
                        onClick={submitTest}
                        disabled={Object.keys(testAnswers).length < questions.length}
                        className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ClipboardList className="w-4 h-4" /> Submit Test
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 overflow-y-auto p-5">
                    {/* Score Header */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`rounded-2xl p-6 text-center mb-6 ${passed ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'}`}
                    >
                      <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                        {passed ? <Award className="w-8 h-8 text-white" /> : <RotateCcw className="w-8 h-8 text-white" />}
                      </div>
                      <p className="text-white text-4xl font-black mb-1">{scorePct}%</p>
                      <p className="text-white/90 font-bold text-lg">{passed ? 'Module Passed!' : 'Keep Learning'}</p>
                      <p className="text-white/70 text-sm mt-1">{score} out of {questions.length} correct</p>
                      {!passed && (
                        <button
                          onClick={() => { setTestAnswers({}); setTestSubmitted(false); setShowExplanation({}) }}
                          className="mt-3 bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors inline-flex items-center gap-2"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Retry Test
                        </button>
                      )}
                    </motion.div>

                    {/* Answer Review */}
                    <div className="space-y-4">
                      <h3 className="font-bold text-slate-800 text-sm">Answer Review</h3>
                      {questions.map((q, qi) => {
                        const userAnswer = testAnswers[qi]
                        const isCorrect = userAnswer === q.correct
                        return (
                          <motion.div
                            key={qi}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: qi * 0.07 }}
                            className={`card p-4 border-2 ${isCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}
                          >
                            <div className="flex items-start gap-2 mb-2">
                              {isCorrect
                                ? <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                                : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                              }
                              <p className="text-sm font-medium text-slate-800">{q.question}</p>
                            </div>
                            <div className="pl-6 space-y-1 mb-2">
                              <p className="text-xs text-emerald-700"><span className="font-bold">Correct:</span> {q.options[q.correct]}</p>
                              {!isCorrect && <p className="text-xs text-red-600"><span className="font-bold">Your answer:</span> {q.options[userAnswer]}</p>}
                            </div>
                            <button
                              onClick={() => setShowExplanation(prev => ({ ...prev, [qi]: !prev[qi] }))}
                              className="flex items-center gap-1.5 text-xs text-primary-600 font-medium pl-6"
                            >
                              <Lightbulb className="w-3 h-3" />
                              {showExplanation[qi] ? 'Hide' : 'Show'} explanation
                              <ChevronDown className={`w-3 h-3 transition-transform ${showExplanation[qi] ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                              {showExplanation[qi] && (
                                <motion.p
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="text-xs text-slate-600 pl-6 mt-2 leading-relaxed overflow-hidden"
                                >
                                  {q.explanation}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )
                      })}
                    </div>

                    {passed && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-6 text-center">
                        <button
                          onClick={handleComplete}
                          disabled={completed}
                          className="btn-primary px-8 py-3 text-base flex items-center gap-2 mx-auto"
                        >
                          {completed ? <><CheckCircle2 className="w-4 h-4" /> Completed!</> : <><Star className="w-4 h-4" /> Complete Module and Continue</>}
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
