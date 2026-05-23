import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, User, Bot, RefreshCw, ChevronRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import axios from 'axios'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const suggestedQuestions = [
  'How does the loan disbursement system handle concurrent transactions?',
  'What changed in core-banking in the last quarter?',
  'Which team owns the authentication service and who is the lead?',
  'Summarize the incident with OTP delivery failure and how it was fixed',
  'What are the coding standards for backend services?',
  'How does wealth management connect to core banking?',
  'What is the change management process for production deployments?',
  'List all APIs exposed by the mobile banking service',
]

const mockResponses: Record<string, string> = {
  default: `I have searched the IntelliFox knowledge base across **8 repositories**, **4,857 PRs**, and **23 process documents**. Here is what I found:

Based on the organizational knowledge base, this topic spans multiple systems. The core-banking-engine acts as the central hub, with 5 downstream services depending on it for transaction state.

Key findings:
- The **Platform Core team** (Sarah Chen, lead) owns the core transaction pipeline
- All state-changing operations go through a **distributed lock mechanism** (Redis-based) introduced in Q4 2023
- The **FraudScoringService** (PR #1892) added real-time ML scoring in March 2024

Would you like me to generate a detailed technical document or show the related PRs on the knowledge graph?`,

  loan: `Great question. Based on **PR #891** in \`loan-origination-system\` (merged March 14, 2024), here is how concurrent disbursements are handled:

**Root Cause of Previous Bug (LOAN-2891)**
A race condition existed where two batch processor threads could claim the same loan record simultaneously, resulting in duplicate disbursements under high load.

**Current Solution (3-layer protection)**
1. **Database level** - \`SELECT FOR UPDATE SKIP LOCKED\` on the \`disbursement_queue\` table ensures each loan is claimed by exactly one processor
2. **Distributed lock** - Redis lock with 30-second expiry prevents cross-instance duplication
3. **Idempotency log** - The \`loan_disbursement_log\` table records every disbursement attempt; duplicate attempts are rejected

**Author:** Marcus Patel (Senior Engineer, Lending Team)
**Reviewer:** Sarah Chen, Anna Kowalski

The fix reduced duplicate disbursement incidents from 3-4 per month to zero since merge.`,

  otp: `**OTP Delivery Failure - AUTH-1102**

This was resolved in **PR #432** in \`identity-auth-service\`, merged same-day on March 17, 2024.

**Problem**
International phone numbers (notably +44 UK and +91 India) were silently failing OTP delivery. The normalization function was stripping the leading \`+\` from E.164 formatted numbers before passing them to the SMS provider, resulting in invalid destination numbers with no error returned.

**Fix Applied**
- Phone normalization now preserves the full E.164 format including country code prefix
- Added 15 unit tests covering international number formats
- Added SMS provider response code logging for future observability

**Impact:** Medium - affected all international customers attempting to log in via OTP
**Author:** Anna Kowalski | **Reviewer:** James Wu

Systems affected: mobile-banking-app and net-banking-portal both route through this auth service endpoint.`,

  auth: `**Identity and Auth Service Ownership**

- **Team:** Security Platform
- **Lead / Primary Contact:** James Wu (Principal Architect)
- **Repository:** \`identity-auth-service\` (Go, 94% test coverage)
- **Contributors:** 7 engineers

**Responsibilities**
- OAuth2 token issuance and validation
- Multi-factor authentication (OTP, biometric challenge)
- Session management across all client applications
- Identity federation and SSO

**Services that depend on auth-service:**
- core-banking-engine
- mobile-banking-app
- netbanking-portal

**On-call:** James Wu and the Security Platform team. Escalation path: Team Lead (James Wu) then ITAO contact (listed in ServiceNow CMDB).

**Key process:** All auth-service changes require a security review and minimum 2 approvals before merging to main.`,
}

function getResponse(query: string): string {
  const q = query.toLowerCase()
  if (q.includes('loan') || q.includes('disburs') || q.includes('concurrent')) return mockResponses.loan
  if (q.includes('otp') || q.includes('international') || q.includes('sms') || q.includes('incident')) return mockResponses.otp
  if (q.includes('auth') || q.includes('team') || q.includes('own') || q.includes('who')) return mockResponses.auth
  return mockResponses.default
}

export default function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: `Hello! I am the IntelliFox AI Assistant. I have indexed **8 repositories**, **4,857 pull requests**, **23 process documents**, and the full organizational hierarchy.

Ask me anything about your codebase, team processes, system architecture, past incidents, or technical decisions. I will find answers across the entire knowledge base.`,
      timestamp: new Date(),
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      // Try real backend first, fall back to mock
      const res = await axios.post('/api/chat', { message: text }, { timeout: 10000 })
      const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: res.data.response, timestamp: new Date() }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      // Use intelligent mock response
      await new Promise(r => setTimeout(r, 1200 + Math.random() * 800))
      const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: getResponse(text), timestamp: new Date() }
      setMessages(prev => [...prev, assistantMsg])
    }
    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) }
  }

  const reset = () => {
    setMessages([{
      id: '0', role: 'assistant', timestamp: new Date(),
      content: `Knowledge base reset. I am ready to answer questions about your repositories, processes, and organizational knowledge.`,
    }])
  }

  return (
    <div className="flex flex-col h-[calc(100vh-73px)]">
      {/* Suggested Questions - shown only when few messages */}
      <AnimatePresence>
        {messages.length <= 1 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 border-b border-primary-100 bg-gradient-to-r from-primary-50 to-violet-50"
          >
            <p className="text-xs font-semibold text-primary-700 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Suggested questions
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.slice(0, 4).map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="flex items-center gap-1.5 text-xs bg-white border border-primary-200 text-primary-700 px-3 py-1.5 rounded-xl hover:bg-primary-100 transition-colors font-medium"
                >
                  <ChevronRight className="w-3 h-3 text-primary-400" />
                  {q.length > 52 ? q.slice(0, 52) + '...' : q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 chat-bubble ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-violet-400 flex items-center justify-center flex-shrink-0 shadow-glow">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}

            <div className={`max-w-2xl ${msg.role === 'user' ? 'order-first' : ''}`}>
              <div className={
                msg.role === 'user'
                  ? 'bg-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-3'
                  : 'bg-white border border-primary-100 shadow-card rounded-2xl rounded-tl-sm px-4 py-3'
              }>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none text-slate-700 prose-headings:text-slate-800 prose-strong:text-slate-800 prose-code:text-primary-700 prose-code:bg-primary-50 prose-code:px-1 prose-code:rounded">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-slate-200 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-slate-500" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Typing Indicator */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-violet-400 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-primary-100 shadow-card rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400 typing-dot" />
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400 typing-dot" />
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400 typing-dot" />
                  <span className="text-xs text-slate-400 ml-1">Searching knowledge base...</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-primary-100 bg-white/80 backdrop-blur-sm">
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <button onClick={reset} className="w-9 h-9 flex items-center justify-center rounded-xl bg-primary-50 border border-primary-100 hover:bg-primary-100 transition-colors flex-shrink-0" title="Clear chat">
            <RefreshCw className="w-4 h-4 text-primary-500" />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about any repository, process, incident, or team..."
              rows={1}
              className="input resize-none pr-12 py-3 leading-relaxed"
              style={{ minHeight: 46, maxHeight: 120 }}
            />
          </div>
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            className="w-11 h-11 flex items-center justify-center rounded-xl bg-primary-600 text-white shadow-glow hover:bg-primary-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-center text-xs text-slate-400 mt-2">
          Powered by 3 IntelliFox AI agents - Knowledge Agent, PR Agent, Process Agent
        </p>
      </div>
    </div>
  )
}
