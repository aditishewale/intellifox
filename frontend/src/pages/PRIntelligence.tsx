import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GitPullRequest, ChevronDown, ChevronUp, Filter, Search,
  GitMerge, AlertCircle, GitBranch, Plus, Minus, File,
  ExternalLink, Sparkles, Tag,
} from 'lucide-react'
import { clsx } from 'clsx'
import { pullRequests } from '../data/mockData'

const typeColors: Record<string, string> = {
  feature: 'badge-violet',
  bugfix: 'badge-red',
  refactor: 'badge-sky',
}

const typeLabels: Record<string, string> = {
  feature: 'Feature',
  bugfix: 'Bug Fix',
  refactor: 'Refactor',
}

const impactColors: Record<string, string> = {
  critical: 'bg-red-100 text-red-700',
  high: 'bg-amber-100 text-amber-700',
  medium: 'bg-sky-100 text-sky-700',
  low: 'bg-slate-100 text-slate-600',
}

const statusConfig: Record<string, { label: string; icon: typeof GitMerge; className: string }> = {
  merged: { label: 'Merged', icon: GitMerge, className: 'badge bg-violet-100 text-violet-700' },
  open: { label: 'Open', icon: GitPullRequest, className: 'badge bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', icon: AlertCircle, className: 'badge bg-slate-100 text-slate-600' },
}

export default function PRIntelligence() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>('pr-001')

  const filtered = pullRequests.filter(pr => {
    const matchSearch = pr.title.toLowerCase().includes(search.toLowerCase()) ||
      pr.repo.toLowerCase().includes(search.toLowerCase()) ||
      pr.author.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || pr.type === filterType
    const matchStatus = filterStatus === 'all' || pr.status === filterStatus
    return matchSearch && matchType && matchStatus
  })

  return (
    <div className="p-6 space-y-5">
      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search PRs by title, repo, or author..."
            className="input pl-8"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="input w-auto text-sm py-2 cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="feature">Feature</option>
            <option value="bugfix">Bug Fix</option>
            <option value="refactor">Refactor</option>
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="input w-auto text-sm py-2 cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="merged">Merged</option>
          </select>
        </div>
        <span className="text-xs text-slate-500">{filtered.length} PRs</span>
      </motion.div>

      {/* PR List */}
      <div className="space-y-3">
        {filtered.map((pr, i) => {
          const isExpanded = expandedId === pr.id
          const StatusIcon = statusConfig[pr.status]?.icon ?? GitPullRequest

          return (
            <motion.div
              key={pr.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card card-hover overflow-hidden"
            >
              {/* PR Header */}
              <div
                className="p-4 cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : pr.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={clsx(
                    'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
                    pr.type === 'bugfix' ? 'bg-red-100' : pr.type === 'feature' ? 'bg-primary-100' : 'bg-sky-100'
                  )}>
                    <StatusIcon className={clsx(
                      'w-4 h-4',
                      pr.type === 'bugfix' ? 'text-red-600' : pr.type === 'feature' ? 'text-primary-600' : 'text-sky-600'
                    )} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={statusConfig[pr.status]?.className}>{pr.status}</span>
                      <span className={clsx('badge', typeColors[pr.type])}>{typeLabels[pr.type]}</span>
                      <span className={clsx('badge', impactColors[pr.impact])}>{pr.impact} impact</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 leading-snug">{pr.title}</h3>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <GitBranch className="w-3 h-3" /> {pr.repo}
                      </span>
                      <span className="text-xs text-slate-400">#{pr.number}</span>
                      <span className="text-xs text-slate-400">by {pr.author}</span>
                      {pr.jiraTicket && (
                        <span className="flex items-center gap-1 text-xs text-primary-500">
                          <Tag className="w-3 h-3" /> {pr.jiraTicket}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0 text-xs text-slate-500">
                    <span className="hidden sm:flex items-center gap-1 text-emerald-600">
                      <Plus className="w-3 h-3" /> {pr.linesAdded}
                    </span>
                    <span className="hidden sm:flex items-center gap-1 text-red-500">
                      <Minus className="w-3 h-3" /> {pr.linesRemoved}
                    </span>
                    <span className="hidden sm:flex items-center gap-1">
                      <File className="w-3 h-3" /> {pr.filesChanged}
                    </span>
                    {isExpanded
                      ? <ChevronUp className="w-4 h-4 text-primary-400" />
                      : <ChevronDown className="w-4 h-4 text-slate-300" />
                    }
                  </div>
                </div>
              </div>

              {/* AI Analysis Expanded */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-0 space-y-4 border-t border-primary-50">
                      {/* AI Summary */}
                      <div className="mt-4 bg-gradient-to-r from-primary-50 to-violet-50 border border-primary-100 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-primary-500" />
                          <span className="text-xs font-semibold text-primary-700">AI Analysis</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{pr.aiSummary}</p>
                      </div>

                      {/* Key Changes */}
                      <div>
                        <p className="text-xs font-semibold text-slate-600 mb-2">Key Changes</p>
                        <ul className="space-y-1.5">
                          {pr.keyChanges.map((change, ci) => (
                            <li key={ci} className="flex items-start gap-2 text-sm text-slate-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                              {change}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bug Fixed */}
                      {pr.bugFixed && (
                        <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                          <p className="text-xs font-semibold text-red-700 mb-1">Bug Resolved</p>
                          <p className="text-xs text-red-600">{pr.bugFixed}</p>
                        </div>
                      )}

                      {/* Related Repos */}
                      {pr.relatedRepos.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-2">Cross-Repo Impact</p>
                          <div className="flex gap-2 flex-wrap">
                            {pr.relatedRepos.map(repo => (
                              <span key={repo} className="badge badge-sky flex items-center gap-1">
                                <ExternalLink className="w-2.5 h-2.5" /> {repo}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Reviewers */}
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-1">Reviewers</p>
                          <div className="flex gap-1.5">
                            {pr.reviewers.map(r => (
                              <div key={r} className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center" title={r}>
                                <span className="text-xs font-bold text-primary-600">
                                  {r.split('.').map(n => n[0].toUpperCase()).join('')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-1">Created</p>
                          <p className="text-xs text-slate-500">{pr.createdAt}</p>
                        </div>
                        {pr.mergedAt && (
                          <div>
                            <p className="text-xs font-semibold text-slate-600 mb-1">Merged</p>
                            <p className="text-xs text-slate-500">{pr.mergedAt}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
