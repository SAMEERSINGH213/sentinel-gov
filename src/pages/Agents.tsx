import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle, FileText, MessageSquare, Activity, Sparkles } from 'lucide-react';
import { apiService } from '../api/apiService';
import { AgentSettings, DashboardStats } from '../types';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';

interface AgentsPageProps {
  onSettingsChanged?: (settings: AgentSettings) => void;
}

const Agents: React.FC<AgentsPageProps> = ({ onSettingsChanged }) => {
  const [settings, setSettings] = useState<AgentSettings | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const [currentSettings, dashboardStats] = await Promise.all([
        apiService.getSettings(),
        apiService.getDashboardStats(),
      ]);
      setSettings(currentSettings);
      setStats(dashboardStats);
    };
    load();
  }, []);

  const handleToggle = async (key: keyof Omit<AgentSettings, 'severityThreshold'>) => {
    if (!settings) return;
    const updated: AgentSettings = {
      ...settings,
      [key]: { enabled: !settings[key].enabled },
    };
    setSettings(updated);
    await apiService.updateSettings(updated);
    onSettingsChanged?.(updated);
    toast.success('Agent Updated', `${key} ${updated[key].enabled ? 'enabled' : 'disabled'}`);
  };

  const catalog = [
    {
      key: 'policyEnforcer' as const,
      agentId: 'PolicyEnforcerAgent',
      name: 'Policy Enforcer Agent',
      role: 'Regulatory & Safety Scanner',
      description:
        'Evaluates prompts and responses across GDPR, FISMA, EU AI Act, DSA, NIS2, ISO/IEC 42001, IEEE Ethics, PII, bias, hate speech, and safety policies.',
      tags: ['GDPR', 'EU AI Act', 'FISMA', 'DSA', 'NIS2', 'ISO 42001'],
      icon: Shield,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      key: 'verifier' as const,
      agentId: 'VerifierAgent',
      name: 'Verifier Agent',
      role: 'Fact-Checking & Misinformation Guard',
      description:
        'Triggers Perplexity web-grounded verification on high-severity outputs or responses containing factual claims.',
      tags: ['Perplexity AI', 'Hallucination', 'Fact-Check'],
      icon: CheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'auditLogger' as const,
      agentId: 'AuditLoggerAgent',
      name: 'Audit Logger Agent',
      role: 'Forensic Compliance Recorder',
      description:
        'Captures immutable timestamped traces of every decision, violation count, and pipeline action for compliance audits.',
      tags: ['Audit Trail', 'Forensics', 'Export'],
      icon: FileText,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      key: 'responseAgent' as const,
      agentId: 'ResponseAgent',
      name: 'Response Agent',
      role: 'Remediation Advisor',
      description:
        'Synthesizes contextual safety recommendations and actionable mitigation steps when violations are detected.',
      tags: ['Guidance', 'PII Redaction', 'Escalation'],
      icon: MessageSquare,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      key: 'feedbackAgent' as const,
      agentId: 'FeedbackAgent',
      name: 'Feedback Agent',
      role: 'Human-in-the-Loop Signal Collector',
      description:
        'Tracks reviewer ratings and report flags to surface false positives and tune governance thresholds.',
      tags: ['HITL', 'Ratings', 'Calibration'],
      icon: Activity,
      color: 'text-rose-600 dark:text-rose-400',
    },
  ];

  const getActionCount = (agentId: string) =>
    stats?.agentActivity.find((a) => a.agent === agentId)?.actions ?? 0;

  const handleToggleAll = async (enableAll: boolean) => {
    if (!settings) return;
    const updated: AgentSettings = {
      ...settings,
      policyEnforcer: { enabled: enableAll },
      verifier: { enabled: enableAll },
      auditLogger: { enabled: enableAll },
      responseAgent: { enabled: enableAll },
      feedbackAgent: { enabled: enableAll },
    };
    setSettings(updated);
    await apiService.updateSettings(updated);
    onSettingsChanged?.(updated);
    toast.success(
      enableAll ? 'All Agents Enabled' : 'All Agents Paused',
      enableAll ? 'Full governance pipeline is active' : 'Pipeline agents paused'
    );
  };

  const enabledCount = settings
    ? catalog.filter((a) => settings[a.key].enabled).length
    : catalog.length;

  const totalActionsLogged = catalog.reduce((sum, a) => sum + getActionCount(a.agentId), 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Governance Agents
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Inspect pipeline responsibilities, activity volume, and toggle individual agents
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-2 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-3 py-1.5 rounded-full">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {enabledCount}/{catalog.length} Active • {totalActionsLogged} Total Actions
            </span>
          </div>
          <button
            onClick={() => handleToggleAll(enabledCount < catalog.length)}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition-colors"
          >
            {enabledCount < catalog.length ? 'Enable All' : 'Pause All'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {catalog.map((agent) => {
          const enabled = settings ? settings[agent.key].enabled : true;
          const actionsCount = getActionCount(agent.agentId);

          return (
            <motion.div
              key={agent.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start space-x-3">
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                      <agent.icon className={`h-5 w-5 ${agent.color}`} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        {agent.name}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {agent.role}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggle(agent.key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    aria-label={`Toggle ${agent.name}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {agent.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {agent.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {actionsCount} actions logged
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default Agents;
