import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  GitPullRequest, BookOpen, Database, Clock, TrendingDown,
  ArrowRight, Activity, CheckCircle2, AlertCircle, Circle,
  Sparkles, Users, FileCode2,
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { stats, activityFeed, repositories } from '../data/mockData'

const prTrendData = [
  { week: 'W1', prs: 38, docs: 12 },
  { week: 'W2', prs: 52, docs: 18 },
  { week: 'W3', prs: 41, docs: 22 },
  { week: 'W4', prs: 67, docs: 31 },
  { week: 'W5', prs: 49, docs: 27 },
  { week: 'W6', prs: 74, docs: 41 },
  { week: 'W7', prs: 58, docs: 38 },
  { week: 'W8', prs: 83, docs: 52 },
]

const metricCards = [
  {
    label: 'Total PRs Analyzed',
    value: stats.totalPRs.toLocaleString(),
    icon: GitPullRequest,
    sub: `+${stats.prsThisMonth} this month`,
    color: 'violet',
  },
  {
    label: 'Knowledge Articles',
    value: stats.knowledgeArticles.toLocaleString(),
    icon: BookOpen,
    sub: `${stats.docsGenerated} auto-generated`,
    color: 'sky',
  },
  {
    label: 'Repos Connected',
    value: stats.reposConnected,
    icon: Database,
    sub: 'Across 6 teams',
    color: 'emerald',
  },
  {
    label: 'Avg Onboarding Time',
    value: `${stats.avgOnboardingDays} days`,
    icon: Clock,
    sub: `Down from ${stats.previousAvgOnboarding} days`,
    color: 'amber',
    highlight: true,
  },
]

const colorMap: Record<string, string> = {
  violet: 'bg-primary-100 text-primary-600',
  sky: 'bg-sky-100 text-sky-600',
  emerald: 'bg-emerald-100 text-emerald-600',
  amber: 'bg-amber-100 text-amber-600',
}

const activityColorMap: Record<string, string> = {
  emerald: 'bg-emerald-100 text-emerald-600',
  violet: 'bg-primary-100 text-primary-600',
  sky: 'bg-sky-100 text-sky-600',
  amber: 'bg-amber-100 text-amber-600',
}

const activityIconMap: Record<string, typeof CheckCircle2> = {
  pr_merged: CheckCircle2,
  doc_generated: FileCode2,
  onboarding: Users,
  pr_opened: GitPullRequest,
  knowledge_update: Sparkles,
}

export default function Dashboard() {
  const navigate = useNavigate()
  const healthyRepos = repositories.filter(r => r.status === 'healthy').length
  const warningRepos = repositories.filter(r => r.status === 'warning').length

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-violet-600 to-sky-500 p-6 text-white"
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-violet-200" />
            <span className="text-violet-200 text-xs font-medium">Good morning, Alex</span>
          </div>
          <h2 className="text-2xl font-bold">Welcome to IntelliFox</h2>
          <p className="text-violet-100 text-sm mt-1 max-w-lg">
            Your organization's knowledge base has grown by 187 PRs and 31 new docs this month. 3 new employees are actively onboarding.
          </p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => navigate('/chat')}
              className="flex items-center gap-2 bg-white text-primary-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-violet-50 transition-colors"
            >
              <MessageIcon className="w-4 h-4" /> Ask AI Assistant
            </button>
            <button
              onClick={() => navigate('/onboarding')}
              className="flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white border border-white/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/30 transition-colors"
            >
              <Users className="w-4 h-4" /> View Onboarding
            </button>
          </div>
        </div>
        <div className="absolute right-6 top-4 opacity-10">
          <div className="w-40 h-40 rounded-full border-4 border-white" />
          <div className="w-24 h-24 rounded-full border-4 border-white absolute top-8 left-8" />
        </div>
      </motion.div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {metricCards.map((card, i) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card card-hover p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[card.color]}`}>
                  <Icon className="w-4 h-4" />
                </div>
                {card.highlight && (
                  <span className="badge bg-emerald-100 text-emerald-700 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> 80%
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{card.label}</p>
              <p className="text-xs text-primary-500 mt-1 font-medium">{card.sub}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PR Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">PR and Documentation Trend</h3>
              <p className="section-subtitle">Weekly PRs analyzed vs. docs generated</p>
            </div>
            <span className="badge badge-violet">Last 8 weeks</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={prTrendData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="prGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="docGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #DDD6FE', fontSize: 12, boxShadow: '0 4px 12px rgba(124,58,237,0.1)' }}
              />
              <Area type="monotone" dataKey="prs" stroke="#7C3AED" strokeWidth={2} fill="url(#prGrad)" name="PRs Analyzed" />
              <Area type="monotone" dataKey="docs" stroke="#0EA5E9" strokeWidth={2} fill="url(#docGrad)" name="Docs Generated" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Recent Activity</h3>
            <Activity className="w-4 h-4 text-primary-400" />
          </div>
          <div className="space-y-3">
            {activityFeed.map((item) => {
              const Icon = activityIconMap[item.type] ?? Circle
              return (
                <div key={item.id} className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${activityColorMap[item.color]}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 leading-snug">{item.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                  </div>
                  <span className="text-xs text-slate-400 flex-shrink-0">{item.time}</span>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Repo Health Summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="section-title">Repository Health</h3>
            <p className="section-subtitle">{healthyRepos} healthy, {warningRepos} need attention</p>
          </div>
          <button
            onClick={() => navigate('/knowledge-graph')}
            className="flex items-center gap-1 text-xs text-primary-600 font-medium hover:text-primary-800 transition-colors"
          >
            View Graph <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
          {repositories.map((repo) => (
            <div
              key={repo.id}
              className="card-hover p-3 rounded-xl border cursor-pointer"
              style={{ borderColor: repo.color + '33', background: repo.color + '08' }}
              onClick={() => navigate('/knowledge-graph')}
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: repo.color }} />
                {repo.status === 'healthy'
                  ? <CheckCircle2 className="w-3 h-3 text-emerald-500 ml-auto" />
                  : <AlertCircle className="w-3 h-3 text-amber-500 ml-auto" />
                }
              </div>
              <p className="text-xs font-semibold text-slate-700 leading-tight truncate">{repo.name.replace(/-/g, ' ')}</p>
              <p className="text-xs text-slate-400 mt-0.5">{repo.openPRs} open PRs</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

function MessageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}
