import { useLocation } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'

const pageTitles: Record<string, { title: string; sub: string }> = {
  '/': { title: 'Dashboard', sub: 'Organization knowledge at a glance' },
  '/knowledge-graph': { title: 'Knowledge Graph', sub: 'Interactive map of your repositories and their relationships' },
  '/pr-intelligence': { title: 'PR Intelligence', sub: 'AI-analyzed pull requests across all repositories' },
  '/chat': { title: 'AI Assistant', sub: 'Ask anything about your codebase and processes' },
  '/onboarding': { title: 'Onboarding Hub', sub: 'Accelerate new employee productivity with personalized learning journeys' },
  '/doc-generator': { title: 'Doc Generator', sub: 'Auto-generate technical and functional documentation from your repositories' },
  '/integrations': { title: 'Integrations', sub: 'Connect your tools to build a richer knowledge base' },
}

export default function Header() {
  const location = useLocation()
  const page = pageTitles[location.pathname] ?? { title: 'IntelliFox', sub: '' }

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-primary-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-lg font-bold text-slate-800">{page.title}</h1>
        <p className="text-xs text-slate-500">{page.sub}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search knowledge base..."
            className="bg-primary-50 border border-primary-100 rounded-xl pl-8 pr-4 py-2 text-xs text-slate-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-300 w-56"
          />
        </div>

        <button className="relative w-8 h-8 flex items-center justify-center rounded-xl bg-primary-50 border border-primary-100 hover:bg-primary-100 transition-colors">
          <Bell className="w-4 h-4 text-primary-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full border border-white" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-violet-400 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AR</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-700 leading-tight">Alex Rivera</p>
            <p className="text-xs text-slate-400">Platform Core</p>
          </div>
        </div>
      </div>
    </header>
  )
}
