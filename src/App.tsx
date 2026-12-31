import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Shield } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import LiveMonitor from './pages/LiveMonitor';
import AuditLogs from './pages/AuditLogs';
import Violations from './pages/Violations';
import Agents from './pages/Agents';
import Settings from './pages/Settings';
import Disclaimer from './components/Disclaimer';
import { apiService } from './api/apiService';
import { AgentSettings } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('sentinelgov-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAgentCount, setActiveAgentCount] = useState(5);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('sentinelgov-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    apiService.getSettings().then(syncAgentCount);
  }, []);

  const syncAgentCount = (settings: AgentSettings) => {
    const count = Object.entries(settings).filter(
      ([key, value]) => key !== 'severityThreshold' && (value as { enabled: boolean }).enabled
    ).length;
    setActiveAgentCount(count);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveTab} />;
      case 'monitor':
        return <LiveMonitor />;
      case 'logs':
        return <AuditLogs />;
      case 'violations':
        return <Violations />;
      case 'agents':
        return <Agents onSettingsChanged={syncAgentCount} />;
      case 'settings':
        return <Settings onSettingsChanged={syncAgentCount} />;
      default:
        return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Disclaimer />

      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-950 text-white border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <Shield className="h-5 w-5 text-indigo-400" />
          <span className="text-sm font-bold tracking-tight">SentinelGov</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          activeAgentCount={activeAgentCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
