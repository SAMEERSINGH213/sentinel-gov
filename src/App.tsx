import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const [darkMode, setDarkMode] = useState(false);
  const [activeAgentCount, setActiveAgentCount] = useState(5);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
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
        return <Dashboard />;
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
        return <Dashboard />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Disclaimer />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          activeAgentCount={activeAgentCount}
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
