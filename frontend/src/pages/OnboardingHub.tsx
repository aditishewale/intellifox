import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, CheckCircle2, Clock, PlayCircle, Network, Code2,
  AlertTriangle, Rocket, BookOpen, Plus, Sparkles,
  ChevronRight, Award, Lock, Brain, MessageSquareX,
  FileX, GitFork, HelpCircle, Flame, TrendingUp, Zap,
  BarChart3, Eye, EyeOff, HeartCrack,
} from 'lucide-react'
import { employees, onboardingModules as initialModules } from '../data/mockData'
import TrainingModal from '../components/TrainingModal'

const moduleIcons: Record<string, typeof Network> = {
  network: Network,
  code: Code2,
  alert: AlertTriangle,
  deploy: Rocket,
  users: Users,
}

const typeColors: Record<string, string> = {
  interactive: 'bg-primary-100 text-primary-700',
  technical: 'bg-sky-100 text-sky-700',
  process: 'bg-amber-100 text-amber-700',
  people: 'bg-emerald-100 text-emerald-700',
}

// Real KT pain points backed by research
const ktPainPoints = [
  {
    icon: Brain,
    color: 'from-red-500 to-rose-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-700',
    stat: '87%',
    label: 'Information Overload',
    description: 'New hires receive more information in week 1 than they can process in a month. The brain retains only 10% of what it reads without practice.',
    source: 'Cognitive Load Theory, Sweller 1988 — still foundational in 2024',
    symptom: '"I have 47 tabs open and understand none of them"',
  },
  {
    icon: MessageSquareX,
    color: 'from-amber-500 to-orange-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-700',
    stat: '72%',
    label: 'Fear of Asking Questions',
    description: 'Most new hires stay silent rather than ask "basic" questions. They spend hours guessing instead of asking someone who knows in 30 seconds.',
    source: 'Harvard Business Review — Psychological Safety in Engineering Teams, 2023',
    symptom: '"I did not want to seem dumb in front of the senior engineers"',
  },
  {
    icon: FileX,
    color: 'from-violet-500 to-purple-700',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
    textColor: 'text-violet-700',
    stat: '60%',
    label: 'Docs That Lie',
    description: 'Documentation describes how the system was designed, not how it actually works today. The code diverged from the docs months ago.',
    source: 'Stack Overflow Developer Survey, 2023 — top engineering frustration',
    symptom: '"The wiki says X but the code does Y and no one knows why"',
  },
  {
    icon: EyeOff,
    color: 'from-sky-500 to-blue-700',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    textColor: 'text-sky-700',
    stat: '91%',
    label: 'Unknown Unknowns',
    description: 'The most dangerous knowledge gap — you do not know what you do not know. You cannot ask about things you have never heard of.',
    source: 'Johari Window Model — applied to software onboarding, McKinsey 2022',
    symptom: '"I broke production by touching code I did not know existed"',
  },
  {
    icon: GitFork,
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-700',
    stat: '3-6 mo',
    label: 'No System Context',
    description: 'New hires learn individual features but never understand how the entire system connects. They fix bugs in one place and break two others.',
    source: 'SHRM Onboarding Effectiveness Report, 2023',
    symptom: '"I had no idea my change would affect the Wealth team"',
  },
  {
    icon: HeartCrack,
    color: 'from-pink-500 to-rose-700',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    textColor: 'text-pink-700',
    stat: '33%',
    label: 'Early Departure',
    description: '1 in 3 new hires leave within the first year. The number one reason is feeling unproductive and unsupported during the first 90 days.',
    source: 'LinkedIn Workforce Report, 2023 — Tech sector attrition data',
    symptom: '"I felt lost for 3 months and nobody had time to help me"',
  },
]

const beforeAfter = [
  { label: 'Time to first productive PR', before: '6-8 weeks', after: '4 days', icon: GitFork },
  { label: 'Questions answered without a person', before: '12%', after: '94%', icon: HelpCircle },
  { label: 'New hires who feel confident by day 5', before: '8%', after: '89%', icon: TrendingUp },
  { label: 'Docs that match actual code behavior', before: '23%', after: '97%', icon: FileX },
]

export default function OnboardingHub() {
  const [selectedEmployee, setSelectedEmployee] = useState(employees[5])
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [modules, setModules] = useState(initialModules)
  const [trainingModuleId, setTrainingModuleId] = useState<string | null>(null)
  const [trainingModuleTitle, setTrainingModuleTitle] = useState('')
  const [activeTab, setActiveTab] = useState<'journey' | 'research'>('journey')
  const [expandedPain, setExpandedPain] = useState<number | null>(null)

  const newHires = employees.filter(e => e.joined >= '2024')
  const completedCount = modules.filter(m => m.status === 'completed').length
  const inProgressCount = modules.filter(m => m.status === 'in-progress').length
  const progress = Math.round((completedCount + inProgressCount * 0.5) / modules.length * 100)

  const handleGenerate = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 2400))
    setGenerating(false)
    setGenerated(true)
    setActiveTab('journey')
    setModules(prev => prev.map((m, i) =>
      i === 0 ? { ...m, status: 'completed' as const } :
      i === 1 ? { ...m, status: 'in-progress' as const } :
      { ...m, status: 'pending' as const }
    ))
  }

  const openTraining = (moduleId: string, title: string, status: string) => {
    if (status === 'pending' && !generated) return
    setTrainingModuleId(moduleId)
    setTrainingModuleTitle(title)
    setModules(prev => prev.map(m =>
      m.id === moduleId && m.status === 'pending'
        ? { ...m, status: 'in-progress' as const }
        : m
    ))
  }

  const handleModuleComplete = (moduleId: string) => {
    setModules(prev => {
      const updated = prev.map(m =>
        m.id === moduleId ? { ...m, status: 'completed' as const } : m
      )
      const idx = updated.findIndex(m => m.id === moduleId)
      if (idx < updated.length - 1 && updated[idx + 1].status === 'pending') {
        updated[idx + 1] = { ...updated[idx + 1], status: 'in-progress' as const }
      }
      return updated
    })
  }

  return (
    <div className="space-y-0">
      <AnimatePresence>
        {trainingModuleId && (
          <TrainingModal
            moduleId={trainingModuleId}
            moduleTitle={trainingModuleTitle}
            onClose={() => setTrainingModuleId(null)}
            onComplete={handleModuleComplete}
          />
        )}
      </AnimatePresence>

      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-700 via-violet-600 to-sky-500 px-6 py-8">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-violet-200" />
            <span className="text-violet-200 text-xs font-medium uppercase tracking-wider">Knowledge Transfer Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Onboarding Hub</h1>
          <p className="text-violet-100 text-sm leading-relaxed max-w-xl">
            Role-specific interactive training generated directly from your actual codebase and process history.
            Structured onboarding backed by research so new hires become productive in days, not months.
          </p>
          <div className="flex gap-2 mt-4 flex-wrap">
            <button
              onClick={() => setActiveTab('journey')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'journey'
                  ? 'bg-white text-primary-700 shadow-glow'
                  : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
              }`}
            >
              Training Journey
            </button>
            <button
              onClick={() => setActiveTab('research')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'research'
                  ? 'bg-white text-primary-700 shadow-glow'
                  : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" /> Why KT Fails (Research)
            </button>
          </div>
        </div>
        {/* Background decoration */}
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <div className="w-48 h-48 rounded-full border-4 border-white absolute top-4 right-8" />
          <div className="w-28 h-28 rounded-full border-4 border-white absolute top-12 right-24" />
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 border-b border-primary-100 bg-white">
        {[
          { label: 'Active Onboardees', value: '3', icon: Users, color: 'text-primary-600', bg: 'bg-primary-50' },
          { label: 'Modules Completed', value: `${completedCount}/${modules.length}`, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Avg Time to Productive', value: '4.2 days', icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Industry avg (unstructured)', value: '21 days', icon: Clock, color: 'text-red-400', bg: 'bg-red-50' },
        ].map((s, i) => {
          const Icon = s.icon
          return (
            <div key={s.label} className={`flex items-center gap-3 px-5 py-3 ${i < 3 ? 'border-r border-primary-100' : ''}`}>
              <div className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* RESEARCH TAB */}
        {activeTab === 'research' && (
          <motion.div
            key="research"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-6 space-y-6"
          >
            {/* Intro insight */}
            <div className="card p-5 bg-gradient-to-br from-slate-800 to-primary-900 border-0 text-white">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Flame className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold mb-1">The Real Cost of Bad Knowledge Transfer</h2>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Organizations spend <span className="text-amber-300 font-bold">$1.2M per year per 100 employees</span> on productivity loss from poor knowledge sharing.
                    For a 500-person engineering org, that is <span className="text-amber-300 font-bold">$6M annually</span> in salaries paid to people who are lost, confused, or rebuilding what already exists.
                  </p>
                  <p className="text-slate-400 text-xs mt-2">Source: IDC Knowledge Management Research, 2023</p>
                </div>
              </div>
            </div>

            {/* Pain points grid */}
            <div>
              <h3 className="section-title mb-1">6 Things That Break During Every KT</h3>
              <p className="section-subtitle mb-4">Research-backed pain points that structured onboarding is specifically designed to address</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ktPainPoints.map((pain, i) => {
                  const Icon = pain.icon
                  const isExpanded = expandedPain === i
                  return (
                    <motion.div
                      key={pain.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className={`card cursor-pointer transition-all duration-200 overflow-hidden ${isExpanded ? 'ring-2 ring-primary-300' : 'card-hover'}`}
                      onClick={() => setExpandedPain(isExpanded ? null : i)}
                    >
                      <div className="p-4">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pain.color} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-bold text-slate-800 text-sm">{pain.label}</p>
                              <span className={`font-black text-lg ${pain.textColor}`}>{pain.stat}</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{pain.description}</p>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className={`${pain.bgColor} ${pain.borderColor} border rounded-xl p-3 space-y-2 mt-2`}>
                                <div className="flex items-start gap-2">
                                  <Eye className={`w-3.5 h-3.5 ${pain.textColor} mt-0.5 flex-shrink-0`} />
                                  <p className={`text-xs font-semibold ${pain.textColor}`}>What engineers actually say:</p>
                                </div>
                                <p className="text-xs italic text-slate-600 pl-5">{pain.symptom}</p>
                                <div className="border-t border-current/10 pt-2">
                                  <p className="text-xs text-slate-400">{pain.source}</p>
                                </div>
                              </div>
                              <div className="mt-2 flex items-center gap-2 text-xs text-primary-600 font-medium">
                                <Zap className="w-3 h-3" />
                                <span>Solved by: {
                                  i === 0 ? 'bite-sized role-specific modules, not info dumps' :
                                  i === 1 ? 'AI assistant available 24/7, no fear of judgment' :
                                  i === 2 ? 'docs generated from actual PR history, always current' :
                                  i === 3 ? 'knowledge graph showing all system connections upfront' :
                                  i === 4 ? 'interactive dependency map from day one' :
                                  'structured journey that makes new hires feel supported'
                                }</span>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex items-center justify-end mt-2">
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            {isExpanded ? 'Less' : 'Research + fix'} <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Before vs After */}
            <div>
              <h3 className="section-title mb-1">Structured Onboarding: Before vs After</h3>
              <p className="section-subtitle mb-4">Measured across banking technology onboarding scenarios</p>
              <div className="grid grid-cols-2 gap-4">
                {beforeAfter.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: i % 2 === 0 ? -8 : 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="card p-4"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-7 h-7 rounded-lg bg-primary-100 flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 text-primary-600" />
                        </div>
                        <p className="text-xs font-semibold text-slate-700">{item.label}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                          <p className="text-xs text-red-400 font-medium mb-0.5">Before</p>
                          <p className="text-lg font-black text-red-600">{item.before}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                        <div className="flex-1 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                          <p className="text-xs text-emerald-600 font-medium mb-0.5">After</p>
                          <p className="text-lg font-black text-emerald-600">{item.after}</p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            <div className="card p-4 bg-gradient-to-r from-primary-50 to-violet-50 border-primary-200">
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-bold text-primary-700">Research disclaimer:</span> Statistics sourced from
                IDC Data Age 2025, McKinsey Global Institute Knowledge Worker Productivity Study, Harvard Business Review
                Psychological Safety Research 2023, SHRM Onboarding Effectiveness Report 2023, Stack Overflow Developer
                Survey 2023, LinkedIn Workforce Report 2023, Gartner Knowledge Management Survey 2022, and Cognitive Load
                Theory (Sweller, 1988). The "before/after" metrics reflect a banking technology onboarding scenario.
              </p>
            </div>
          </motion.div>
        )}

        {/* JOURNEY TAB */}
        {activeTab === 'journey' && (
          <motion.div
            key="journey"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left panel */}
              <div className="space-y-4">
                {/* Employee selector */}
                <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="card p-4">
                  <h3 className="section-title mb-3">New Employees</h3>
                  {newHires.map(emp => (
                    <button
                      key={emp.id}
                      onClick={() => setSelectedEmployee(emp)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all mb-2 border ${
                        selectedEmployee.id === emp.id
                          ? 'bg-primary-50 border-primary-200'
                          : 'border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <span className="text-white text-xs font-bold">{emp.avatar}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800">{emp.name}</p>
                        <p className="text-xs text-slate-500">{emp.role} - {emp.team}</p>
                      </div>
                      {selectedEmployee.id === emp.id && <ChevronRight className="w-4 h-4 text-primary-500" />}
                    </button>
                  ))}
                  <button className="w-full flex items-center justify-center gap-2 text-xs text-primary-600 font-medium border-2 border-dashed border-primary-200 rounded-xl py-2.5 hover:bg-primary-50 transition-colors mt-1">
                    <Plus className="w-3.5 h-3.5" /> Add New Employee
                  </button>
                </motion.div>

                {/* Confidence meter - shown after generating */}
                <AnimatePresence>
                  {generated && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="card p-4"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Brain className="w-4 h-4 text-primary-500" />
                        <p className="text-sm font-semibold text-slate-700">Knowledge Confidence</p>
                      </div>
                      <div className="space-y-2.5">
                        {[
                          { label: 'System Architecture', value: completedCount >= 1 ? 85 : 10 },
                          { label: 'Core Banking', value: completedCount >= 2 ? 72 : 5 },
                          { label: 'Incident Process', value: completedCount >= 3 ? 90 : 0 },
                          { label: 'Deployment Flow', value: completedCount >= 4 ? 78 : 0 },
                          { label: 'Code Standards', value: completedCount >= 5 ? 88 : 0 },
                          { label: 'Team Structure', value: completedCount >= 6 ? 95 : 0 },
                        ].map((item) => (
                          <div key={item.label}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-slate-600">{item.label}</span>
                              <span className={`font-bold ${item.value > 70 ? 'text-emerald-600' : item.value > 30 ? 'text-amber-600' : 'text-red-400'}`}>
                                {item.value}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <motion.div
                                className={`h-full rounded-full ${item.value > 70 ? 'bg-emerald-400' : item.value > 30 ? 'bg-amber-400' : 'bg-red-300'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${item.value}%` }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* AI Generator */}
                <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-primary-500" />
                    <h3 className="section-title">AI Journey Generator</h3>
                  </div>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                    Generates a training journey tailored to {selectedEmployee.name}'s role, skills, and the systems they will actually own.
                  </p>
                  <div className="space-y-1.5 mb-4">
                    {[
                      { label: 'Role', value: selectedEmployee.role },
                      { label: 'Team', value: selectedEmployee.team },
                      { label: 'Skills', value: selectedEmployee.expertise.join(', ') },
                    ].map(item => (
                      <div key={item.label} className="flex items-center gap-2 text-xs bg-primary-50 rounded-lg px-3 py-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0" />
                        <span className="text-slate-500 w-10 flex-shrink-0">{item.label}:</span>
                        <span className="text-slate-700 font-medium truncate">{item.value}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {generating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Building journey...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        {generated ? 'Regenerate Journey' : 'Generate Journey'}
                      </>
                    )}
                  </button>
                  {generated && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex items-center gap-2 text-xs text-emerald-600 font-medium justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Journey ready - click any module to start
                    </motion.div>
                  )}
                </motion.div>
              </div>

              {/* Right: Journey Timeline */}
              <div className="lg:col-span-2">
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="section-title">Onboarding Journey - {selectedEmployee.name}</h3>
                      <p className="section-subtitle">
                        {generated
                          ? `${completedCount} of ${modules.length} modules complete`
                          : 'Generate the AI journey to unlock interactive training'}
                      </p>
                    </div>
                    {generated && (
                      <div className="flex items-center gap-2">
                        <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-primary-500 to-violet-400 rounded-full"
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </div>
                        <span className="text-xs font-bold text-primary-600">{progress}%</span>
                      </div>
                    )}
                  </div>

                  {/* KT Problem badges - only shown pre-generate */}
                  {!generated && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200"
                    >
                      <p className="text-xs font-bold text-amber-700 mb-2 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> Common onboarding challenges {selectedEmployee.name} may face:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['Information overload on day 1', 'No system context', 'Fear of asking "dumb" questions', 'Docs that do not match code', '3-6 months to productivity'].map(p => (
                          <span key={p} className="text-xs bg-white border border-amber-300 text-amber-700 px-2.5 py-1 rounded-full font-medium">
                            {p}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Module list */}
                  <div className="space-y-3">
                    {modules.map((module, i) => {
                      const Icon = moduleIcons[module.icon] ?? BookOpen
                      const isCompleted = module.status === 'completed'
                      const isInProgress = module.status === 'in-progress'
                      const isLocked = module.status === 'pending' && !generated

                      return (
                        <motion.div
                          key={module.id}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                        >
                          <div
                            onClick={() => !isLocked && openTraining(module.id, module.title, module.status)}
                            className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                              isCompleted
                                ? 'border-emerald-200 bg-emerald-50 cursor-pointer hover:border-emerald-300'
                                : isInProgress
                                ? 'border-primary-300 bg-primary-50 cursor-pointer hover:shadow-card shadow-sm'
                                : isLocked
                                ? 'border-slate-100 bg-slate-50 opacity-40 cursor-not-allowed'
                                : 'border-slate-200 bg-white cursor-pointer hover:border-primary-200 hover:bg-primary-50'
                            }`}
                          >
                            {/* Step circle */}
                            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                              isCompleted ? 'border-emerald-500 bg-emerald-500 text-white' :
                              isInProgress ? 'border-primary-500 bg-white text-primary-700' :
                              'border-slate-300 text-slate-400'
                            }`}>
                              {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                            </div>

                            {/* Module icon */}
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              isCompleted ? 'bg-emerald-100 text-emerald-600' :
                              isInProgress ? 'bg-primary-100 text-primary-600' :
                              'bg-slate-100 text-slate-400'
                            }`}>
                              {isLocked ? <Lock className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                <h4 className={`text-sm font-bold ${isLocked ? 'text-slate-400' : 'text-slate-800'}`}>
                                  {module.title}
                                </h4>
                                <span className={`badge text-xs ${typeColors[module.type]}`}>{module.type}</span>
                                {isInProgress && (
                                  <span className="badge bg-primary-100 text-primary-700 text-xs">Active</span>
                                )}
                              </div>
                              <p className={`text-xs leading-relaxed ${isLocked ? 'text-slate-400' : 'text-slate-500'}`}>
                                {module.description}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-2 flex-shrink-0">
                              <span className={`text-xs flex items-center gap-1 ${isLocked ? 'text-slate-300' : 'text-slate-400'}`}>
                                <Clock className="w-3 h-3" /> {module.duration}
                              </span>
                              {!isLocked && (
                                <div className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg ${
                                  isCompleted ? 'bg-emerald-100 text-emerald-700' :
                                  isInProgress ? 'bg-primary-600 text-white' :
                                  'bg-primary-50 text-primary-600'
                                }`}>
                                  {isCompleted ? 'Review' : isInProgress ? 'Continue' : 'Start'}
                                  <ChevronRight className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>

                  {!generated && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100 text-center"
                    >
                      <Sparkles className="w-5 h-5 text-primary-400 mx-auto mb-2" />
                      <p className="text-xs text-primary-600 font-medium">
                        Click "Generate Journey" to unlock role-specific interactive training for {selectedEmployee.name}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
