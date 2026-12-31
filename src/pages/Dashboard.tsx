import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Shield,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Clock,
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import ViolationChart from '../components/ViolationChart';
import PerplexityStatus from '../components/PerplexityStatus';
import FirebaseStatus from '../components/FirebaseStatus';
import EmptyState from '../components/EmptyState';
import { apiService } from '../api/apiService';
import { AgentSettings, DashboardStats, LLMInteraction } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalInteractions: 0,
    flaggedInteractions: 0,
    averageSeverity: 0,
    topViolations: [],
    agentActivity: [],
  });
  const [recentInteractions, setRecentInteractions] = useState<LLMInteraction[]>([]);
  const [settings, setSettings] = useState<AgentSettings | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [dashboardStats, interactions, agentSettings] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getInteractions(),
        apiService.getSettings(),
      ]);
      setStats(dashboardStats);
      setRecentInteractions(interactions.slice(0, 5));
      setSettings(agentSettings);
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const flaggedPercentage =
    stats.totalInteractions > 0
      ? ((stats.flaggedInteractions / stats.totalInteractions) * 100).toFixed(1)
      : '0';

  const approvedPercentage =
    stats.totalInteractions > 0
      ? (((stats.totalInteractions - stats.flaggedInteractions) / stats.totalInteractions) * 100).toFixed(1)
      : '0';

  const agentRows = [
    { label: 'Policy Enforcer', enabled: settings?.policyEnforcer.enabled ?? true },
    { label: 'Verifier Agent', enabled: settings?.verifier.enabled ?? true },
    { label: 'Audit Logger', enabled: settings?.auditLogger.enabled ?? true },
    { label: 'Response Agent', enabled: settings?.responseAgent.enabled ?? true },
    { label: 'Feedback Agent', enabled: settings?.feedbackAgent.enabled ?? true },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Governance Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time AI safety metrics, regulatory coverage &amp; agent telemetry
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            System Online
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Interactions"
          value={stats.totalInteractions}
          icon={Activity}
          color="blue"
        />
        <StatsCard
          title="Blocked Prompts"
          value={stats.flaggedInteractions}
          change={`${flaggedPercentage}% of total`}
          icon={AlertTriangle}
          color="red"
        />
        <StatsCard
          title="Approved Prompts"
          value={stats.totalInteractions - stats.flaggedInteractions}
          change={`${approvedPercentage}% of total`}
          icon={CheckCircle}
          color="green"
        />
        <StatsCard
          title="Avg Risk Index"
          value={stats.averageSeverity.toFixed(1)}
          change="Scale 1.0 – 4.0"
          icon={TrendingUp}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PerplexityStatus />
        <FirebaseStatus />
      </div>

      {stats.topViolations.length > 0 ? (
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
            Violation Analytics
          </h2>
          <ViolationChart violations={stats.topViolations} />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800">
          <EmptyState
            icon={BarChart3}
            title="No violation telemetry yet"
            description="Submit prompts in Live Monitor to populate real-time compliance charts and risk analytics."
            action={
              onNavigate
                ? {
                    label: 'Open Live Monitor',
                    onClick: () => onNavigate('monitor'),
                  }
                : undefined
            }
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Active Governance Agents
            </h3>
            {onNavigate && (
              <button
                onClick={() => onNavigate('agents')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage Agents
              </button>
            )}
          </div>
          <div className="space-y-2.5">
            {agentRows.map((agent) => (
              <div
                key={agent.label}
                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/50 dark:border-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {agent.label}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      agent.enabled ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {agent.enabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Interactions
            </h3>
            {onNavigate && recentInteractions.length > 0 && (
              <button
                onClick={() => onNavigate('logs')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View Audit Logs
              </button>
            )}
          </div>
          {recentInteractions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Clock className="h-8 w-8 text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No recent activity recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentInteractions.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/50 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.input}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })} •{' '}
                      {item.violations.length} violation(s)
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                      item.status === 'blocked'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : item.status === 'pending'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {item.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
