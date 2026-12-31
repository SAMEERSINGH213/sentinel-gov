import React from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  BarChart3,
  FileText,
  Settings,
  AlertTriangle,
  Users,
  Activity,
  Sun,
  Moon,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  activeAgentCount?: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  darkMode,
  onToggleDarkMode,
  activeAgentCount = 5,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const menuItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
    { id: 'monitor', icon: Activity, label: 'Live Monitor' },
    { id: 'logs', icon: FileText, label: 'Audit Logs' },
    { id: 'violations', icon: AlertTriangle, label: 'Violations' },
    { id: 'agents', icon: Users, label: 'Agents' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const handleSelect = (id: string) => {
    onTabChange(id);
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-100 border-r border-slate-800/80 flex flex-col shrink-0 transform transition-transform duration-200 md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/20">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">SentinelGov</h1>
              <p className="text-xs text-slate-400">AI Governance Console</p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto" aria-label="Primary Navigation">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.98 }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/35 shadow-sm'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent'
                }`}
              >
                <item.icon className={`h-4 w-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <button
            onClick={onToggleDarkMode}
            aria-label="Toggle color theme"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 transition-colors"
          >
            <span>{darkMode ? 'Dark Workspace' : 'Light Workspace'}</span>
            {darkMode ? (
              <Moon className="h-4 w-4 text-indigo-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <div className="flex items-center space-x-2 mb-1">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-slate-200">System Operational</span>
            </div>
            <p className="text-[11px] text-slate-400">{activeAgentCount} of 5 agents enabled</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
