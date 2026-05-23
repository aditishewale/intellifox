import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, GitPullRequest, Network, MessageSquare,
  Users, FileText, Plug, ChevronLeft, ChevronRight, Zap,
} from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/knowledge-graph', label: 'Knowledge Graph', icon: Network },
  { path: '/pr-intelligence', label: 'PR Intelligence', icon: GitPullRequest },
  { path: '/chat', label: 'AI Assistant', icon: MessageSquare },
  { path: '/onboarding', label: 'Onboarding Hub', icon: Users },
  { path: '/doc-generator', label: 'Doc Generator', icon: FileText },
  { path: '/integrations', label: 'Integrations', icon: Plug },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen bg-white border-r border-primary-100 shadow-card flex-shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-primary-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-violet-400 flex items-center justify-center flex-shrink-0 shadow-glow">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
          >
            <p className="font-bold text-slate-800 text-sm leading-tight">IntelliFox</p>
            <p className="text-xs text-primary-500 font-medium">Knowledge AI Platform</p>
          </motion.div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-600 text-white shadow-glow'
                  : 'text-slate-600 hover:bg-primary-50 hover:text-primary-700'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15, delay: 0.05 }}
                  className="truncate"
                >
                  {item.label}
                </motion.span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom section */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 m-3 rounded-xl bg-gradient-to-br from-primary-50 to-violet-50 border border-primary-100"
        >
          <p className="text-xs font-semibold text-primary-700">Connected to</p>
          <div className="flex gap-1.5 mt-1.5 flex-wrap">
            {['GitHub', 'Jira', 'Confluence'].map((tool) => (
              <span key={tool} className="text-xs bg-white border border-primary-200 text-primary-600 px-1.5 py-0.5 rounded-md font-medium">
                {tool}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[72px] w-6 h-6 bg-white border border-primary-200 rounded-full flex items-center justify-center shadow-sm hover:border-primary-400 transition-colors z-10"
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3 text-primary-600" />
          : <ChevronLeft className="w-3 h-3 text-primary-600" />
        }
      </button>
    </motion.aside>
  )
}
