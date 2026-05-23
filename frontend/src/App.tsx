import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Layout/Sidebar'
import Header from './components/Layout/Header'
import Dashboard from './pages/Dashboard'
import KnowledgeGraph from './pages/KnowledgeGraph'
import PRIntelligence from './pages/PRIntelligence'
import ChatAssistant from './pages/ChatAssistant'
import OnboardingHub from './pages/OnboardingHub'
import DocGenerator from './pages/DocGenerator'
import Integrations from './pages/Integrations'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-gradient-hero">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/knowledge-graph" element={<KnowledgeGraph />} />
              <Route path="/pr-intelligence" element={<PRIntelligence />} />
              <Route path="/chat" element={<ChatAssistant />} />
              <Route path="/onboarding" element={<OnboardingHub />} />
              <Route path="/doc-generator" element={<DocGenerator />} />
              <Route path="/integrations" element={<Integrations />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}
