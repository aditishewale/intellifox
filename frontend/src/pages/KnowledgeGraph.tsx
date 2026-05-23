import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ReactFlow, Node, Edge, Background, Controls, MiniMap,
  NodeProps, Handle, Position, useNodesState, useEdgesState,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { GitBranch, Users, GitPullRequest, AlertCircle, CheckCircle2 } from 'lucide-react'
import { repositories } from '../data/mockData'

const domainColors: Record<string, string> = {
  core: '#7C3AED',
  customer: '#0EA5E9',
  lending: '#F59E0B',
  investment: '#10B981',
  crm: '#EC4899',
  security: '#6366F1',
}

type RepoData = typeof repositories[0]
function RepoNode({ data }: NodeProps & { data: RepoData }) {
  const repo = data as RepoData
  const isCore = repo.id === 'core-banking'
  return (
    <div
      className="bg-white rounded-2xl shadow-card border-2 p-4 min-w-[160px] cursor-pointer hover:shadow-card-hover transition-all"
      style={{ borderColor: repo.color + '66' }}
    >
      <Handle type="target" position={Position.Top} style={{ background: repo.color, border: 'none', width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: repo.color, border: 'none', width: 8, height: 8 }} />

      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: repo.color + '22' }}>
          <GitBranch className="w-3.5 h-3.5" style={{ color: repo.color }} />
        </div>
        {repo.status === 'healthy'
          ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 ml-auto" />
          : <AlertCircle className="w-3.5 h-3.5 text-amber-500 ml-auto" />
        }
      </div>

      <p className="text-xs font-bold text-slate-800 leading-snug mb-0.5"
        style={isCore ? { background: `linear-gradient(135deg, ${repo.color}, #0EA5E9)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {}}>
        {repo.name.replace(/-/g, ' ')}
      </p>
      <p className="text-xs text-slate-400 mb-2">{repo.team}</p>

      <div className="flex gap-2">
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <GitPullRequest className="w-3 h-3" /> {repo.openPRs}
        </span>
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <Users className="w-3 h-3" /> {repo.contributors}
        </span>
      </div>

      <div className="mt-2 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${repo.coverage}%`, background: repo.color }} />
      </div>
      <p className="text-xs text-slate-400 mt-0.5">{repo.coverage}% coverage</p>
    </div>
  )
}

const nodeTypes = { repo: RepoNode }

function buildGraph() {
  const positions: Record<string, { x: number; y: number }> = {
    'core-banking': { x: 380, y: 250 },
    'auth-service': { x: 80, y: 80 },
    'notification-service': { x: 680, y: 80 },
    'mobile-banking': { x: 80, y: 400 },
    'net-banking': { x: 200, y: 550 },
    'loan-system': { x: 560, y: 400 },
    'wealth-management': { x: 680, y: 550 },
    'lead-management': { x: 380, y: 580 },
  }

  const nodes: Node[] = repositories.map((repo) => ({
    id: repo.id,
    type: 'repo',
    position: positions[repo.id] || { x: 300, y: 300 },
    data: repo,
  }))

  const edges: Edge[] = []
  repositories.forEach((repo) => {
    repo.dependencies.forEach((dep) => {
      edges.push({
        id: `${dep}-${repo.id}`,
        source: dep,
        target: repo.id,
        animated: repo.id === 'core-banking' || dep === 'core-banking',
        style: { stroke: domainColors[repo.domain] || '#C4B5FD', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: domainColors[repo.domain] || '#C4B5FD', width: 16, height: 16 },
        label: 'depends on',
        labelStyle: { fontSize: 9, fill: '#94A3B8' },
        labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
        labelBgPadding: [4, 2],
        labelBgBorderRadius: 4,
      })
    })
  })

  return { nodes, edges }
}

const { nodes: initialNodes, edges: initialEdges } = buildGraph()

export default function KnowledgeGraph() {
  const [nodes, , onNodesChange] = useNodesState(initialNodes)
  const [edges, , onEdgesChange] = useEdgesState(initialEdges)
  const [selectedRepo, setSelectedRepo] = useState<typeof repositories[0] | null>(null)

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    const repo = repositories.find(r => r.id === node.id)
    setSelectedRepo(repo ?? null)
  }, [])

  return (
    <div className="flex h-[calc(100vh-73px)] overflow-hidden">
      {/* Graph Area */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.4}
          maxZoom={1.8}
          attributionPosition="bottom-left"
        >
          <Background color="#DDD6FE" gap={28} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              const repo = repositories.find(r => r.id === node.id)
              return repo?.color ?? '#C4B5FD'
            }}
            maskColor="rgba(245,243,255,0.7)"
          />
        </ReactFlow>

        {/* Legend */}
        <div className="absolute top-4 left-4 card p-3 space-y-1.5 text-xs">
          <p className="font-semibold text-slate-700 mb-2">Domain Legend</p>
          {Object.entries(domainColors).map(([domain, color]) => (
            <div key={domain} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: color }} />
              <span className="text-slate-600 capitalize">{domain}</span>
            </div>
          ))}
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 right-4 card p-3 flex gap-6 text-xs"
        >
          <div className="text-center">
            <p className="text-2xl font-bold text-gradient">{repositories.length}</p>
            <p className="text-slate-500">Repos</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gradient">{initialEdges.length}</p>
            <p className="text-slate-500">Dependencies</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gradient">6</p>
            <p className="text-slate-500">Teams</p>
          </div>
        </motion.div>
      </div>

      {/* Side Panel */}
      <motion.div
        animate={{ width: selectedRepo ? 320 : 0, opacity: selectedRepo ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white border-l border-primary-100 overflow-hidden flex-shrink-0"
      >
        {selectedRepo && (
          <div className="p-5 w-80 h-full overflow-y-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: selectedRepo.color + '22' }}>
                <GitBranch className="w-5 h-5" style={{ color: selectedRepo.color }} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">{selectedRepo.name}</h3>
                <p className="text-xs text-slate-400">{selectedRepo.team}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">{selectedRepo.description}</p>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Open PRs', value: selectedRepo.openPRs, color: 'amber' },
                { label: 'Total PRs', value: selectedRepo.prCount, color: 'violet' },
                { label: 'Contributors', value: selectedRepo.contributors, color: 'sky' },
                { label: 'Coverage', value: `${selectedRepo.coverage}%`, color: 'emerald' },
              ].map((stat) => (
                <div key={stat.label} className="bg-primary-50 rounded-xl p-3">
                  <p className="text-lg font-bold text-slate-800">{stat.value}</p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-600 mb-2">Language</p>
              <span className="badge badge-violet">{selectedRepo.language}</span>
            </div>

            {selectedRepo.dependencies.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-600 mb-2">Depends On</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRepo.dependencies.map(dep => (
                    <span key={dep} className="badge badge-sky">{dep}</span>
                  ))}
                </div>
              </div>
            )}

            {selectedRepo.dependents.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-600 mb-2">Used By</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRepo.dependents.map(dep => (
                    <span key={dep} className="badge" style={{ background: selectedRepo.color + '22', color: selectedRepo.color }}>{dep}</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Last Activity</p>
              <p className="text-xs text-slate-500">{selectedRepo.lastActivity}</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
