import { motion } from 'framer-motion'
import { CheckCircle2, Clock, Plus, RefreshCw, Zap, AlertCircle } from 'lucide-react'

const integrations = [
  {
    id: 'github',
    name: 'GitHub',
    description: 'Sync pull requests, commits, and repository metadata across all connected organizations',
    status: 'connected',
    lastSync: '2 minutes ago',
    repoCount: 8,
    prCount: 4857,
    color: '#1C1917',
    logo: 'GH',
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Link tickets to PRs, import epics and stories, and map SDLC lifecycle to knowledge events',
    status: 'connected',
    lastSync: '15 minutes ago',
    repoCount: null,
    prCount: 2341,
    color: '#0052CC',
    logo: 'JR',
  },
  {
    id: 'confluence',
    name: 'Confluence',
    description: 'Sync process documentation, runbooks, and architecture decision records into the knowledge base',
    status: 'connected',
    lastSync: '1 hour ago',
    repoCount: null,
    prCount: 892,
    color: '#0052CC',
    logo: 'CF',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Receive knowledge base update notifications and ask the AI assistant directly from Slack',
    status: 'pending',
    lastSync: null,
    repoCount: null,
    prCount: null,
    color: '#4A154B',
    logo: 'SL',
  },
  {
    id: 'servicenow',
    name: 'ServiceNow',
    description: 'Import change requests, incidents, and CMDB data to enrich process knowledge',
    status: 'pending',
    lastSync: null,
    repoCount: null,
    prCount: null,
    color: '#62D84E',
    logo: 'SN',
  },
  {
    id: 'sonarqube',
    name: 'SonarQube',
    description: 'Pull code quality metrics and security findings into PR intelligence analysis',
    status: 'coming-soon',
    lastSync: null,
    repoCount: null,
    prCount: null,
    color: '#549DD0',
    logo: 'SQ',
  },
]

const statusConfig: Record<string, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  connected: { label: 'Connected', className: 'badge-green', icon: CheckCircle2 },
  pending: { label: 'Not Connected', className: 'badge-amber', icon: Clock },
  'coming-soon': { label: 'Coming Soon', className: 'badge bg-slate-100 text-slate-500', icon: AlertCircle },
}

export default function Integrations() {
  return (
    <div className="p-6 space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Connected Tools', value: 3, color: 'emerald' },
          { label: 'Total Records Indexed', value: '8,090', color: 'violet' },
          { label: 'Last Full Sync', value: '2 min ago', color: 'sky' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card p-4 text-center"
          >
            <p className={`text-3xl font-bold ${stat.color === 'emerald' ? 'text-emerald-600' : stat.color === 'violet' ? 'text-gradient' : 'text-sky-600'}`}>
              {stat.value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {integrations.map((integration, i) => {
          const conf = statusConfig[integration.status]
          const StatusIcon = conf.icon
          const isConnected = integration.status === 'connected'

          return (
            <motion.div
              key={integration.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card card-hover p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: integration.color }}
                  >
                    {integration.logo}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{integration.name}</h3>
                    <span className={`badge ${conf.className} flex items-center gap-1 mt-0.5`}>
                      <StatusIcon className="w-3 h-3" /> {conf.label}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed mb-4">{integration.description}</p>

              {isConnected && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {integration.repoCount !== null && (
                    <div className="bg-primary-50 rounded-xl p-2.5 text-center">
                      <p className="text-lg font-bold text-primary-700">{integration.repoCount}</p>
                      <p className="text-xs text-slate-500">Repos</p>
                    </div>
                  )}
                  {integration.prCount !== null && (
                    <div className="bg-primary-50 rounded-xl p-2.5 text-center">
                      <p className="text-lg font-bold text-primary-700">{integration.prCount.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">Records</p>
                    </div>
                  )}
                </div>
              )}

              {isConnected ? (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Synced {integration.lastSync}
                  </p>
                  <button className="btn-secondary py-1 px-3 flex items-center gap-1 text-xs">
                    <Zap className="w-3 h-3" /> Sync Now
                  </button>
                </div>
              ) : integration.status === 'pending' ? (
                <button className="btn-primary w-full flex items-center justify-center gap-2 py-2">
                  <Plus className="w-3.5 h-3.5" /> Connect {integration.name}
                </button>
              ) : (
                <button disabled className="w-full text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-xl py-2 cursor-not-allowed">
                  Available in next release
                </button>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Data Flow Diagram */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-6"
      >
        <h3 className="section-title mb-4">Data Flow Architecture</h3>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          {['GitHub', 'Jira', 'Confluence'].map((tool, i) => (
            <div key={tool} className="flex items-center gap-4">
              <div className="bg-primary-50 border border-primary-200 rounded-xl px-4 py-3 text-center">
                <p className="text-xs font-bold text-primary-700">{tool}</p>
                <p className="text-xs text-slate-400">Source</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-0.5 bg-gradient-to-r from-primary-300 to-primary-500" />
                <p className="text-xs text-slate-400">sync</p>
              </div>
              {i === 1 && (
                <div className="bg-gradient-to-br from-primary-600 to-violet-500 rounded-xl px-5 py-4 text-center text-white shadow-glow">
                  <Zap className="w-5 h-5 mx-auto mb-1" />
                  <p className="text-xs font-bold">IntelliFox</p>
                  <p className="text-xs opacity-80">AI Engine</p>
                </div>
              )}
            </div>
          ))}
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-0.5 bg-gradient-to-r from-primary-500 to-sky-400" />
              <p className="text-xs text-slate-400">serve</p>
            </div>
            <div className="space-y-2">
              {['Chat Assistant', 'Doc Generator', 'Onboarding Hub'].map(s => (
                <div key={s} className="bg-sky-50 border border-sky-200 rounded-lg px-3 py-1.5">
                  <p className="text-xs font-medium text-sky-700">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
