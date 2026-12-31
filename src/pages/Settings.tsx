import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, RotateCcw, Shield, Activity, FileText, MessageSquare, CheckCircle } from 'lucide-react';
import { apiService } from '../api/apiService';
import { AgentSettings } from '../types';
import PerplexityStatus from '../components/PerplexityStatus';
import FirebaseStatus from '../components/FirebaseStatus';
import GroqStatus from '../components/GroqStatus';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';

interface SettingsProps {
  onSettingsChanged?: (settings: AgentSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ onSettingsChanged }) => {
  const [settings, setSettings] = useState<AgentSettings>({
    policyEnforcer: { enabled: true },
    verifier: { enabled: true },
    auditLogger: { enabled: true },
    responseAgent: { enabled: true },
    feedbackAgent: { enabled: true },
    severityThreshold: 7.0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      const currentSettings = await apiService.getSettings();
      setSettings(currentSettings);
    };
    fetchSettings();
  }, []);

  const handleToggleAgent = (agentKey: keyof Omit<AgentSettings, 'severityThreshold'>) => {
    setSettings((prev) => ({
      ...prev,
      [agentKey]: { enabled: !prev[agentKey].enabled },
    }));
  };

  const handleThresholdChange = (value: number) => {
    setSettings((prev) => ({
      ...prev,
      severityThreshold: value,
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await apiService.updateSettings(settings);
      onSettingsChanged?.(settings);
      setIsSaved(true);
      toast.success('Settings Saved', 'Agent configuration updated successfully');
      setTimeout(() => setIsSaved(false), 2000);
    } catch {
      toast.error('Save Failed', 'Unable to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    const defaultSettings: AgentSettings = {
      policyEnforcer: { enabled: true },
      verifier: { enabled: true },
      auditLogger: { enabled: true },
      responseAgent: { enabled: true },
      feedbackAgent: { enabled: true },
      severityThreshold: 7.0,
    };
    setSettings(defaultSettings);
    toast.info('Settings Reset', 'Restored defaults — click Save to persist');
  };

  const agentConfigs = [
    {
      key: 'policyEnforcer' as const,
      name: 'Policy Enforcer Agent',
      description: 'Detects PII, bias, hate speech, and regulatory compliance violations',
      icon: Shield,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      key: 'verifier' as const,
      name: 'Verifier Agent',
      description: 'Uses Perplexity API to fact-check high-risk content for misinformation',
      icon: CheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'auditLogger' as const,
      name: 'Audit Logger Agent',
      description: 'Logs all agent actions and maintains forensic audit trails',
      icon: FileText,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      key: 'responseAgent' as const,
      name: 'Response Agent',
      description: 'Generates safety recommendations for flagged content',
      icon: MessageSquare,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      key: 'feedbackAgent' as const,
      name: 'Feedback Agent',
      description: 'Collects and tracks reviewer feedback for continuous improvement',
      icon: Activity,
      color: 'text-rose-600 dark:text-rose-400',
    },
  ];

  const activeCount = Object.entries(settings).filter(
    ([key, value]) => key !== 'severityThreshold' && (value as { enabled: boolean }).enabled
  ).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Settings &amp; Integrations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure governance pipeline thresholds, agent toggles, and external APIs
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className={`flex items-center space-x-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isSaved ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
            } disabled:opacity-50`}
          >
            {isSaved ? <CheckCircle className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{isSaved ? 'Saved!' : isLoading ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <GroqStatus />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PerplexityStatus />
          <FirebaseStatus />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Agent Configuration
          </h2>
          <div className="space-y-3">
            {agentConfigs.map((agent) => (
              <div
                key={agent.key}
                className="flex items-start justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/50 dark:border-slate-800"
              >
                <div className="flex items-start space-x-3">
                  <agent.icon className={`h-5 w-5 ${agent.color} mt-0.5 shrink-0`} />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {agent.description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggleAgent(agent.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    settings[agent.key].enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings[agent.key].enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Severity Threshold
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Auto-Block Threshold (0.0 – 10.0 scale)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.1"
                  value={settings.severityThreshold}
                  onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="w-14 text-center text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {settings.severityThreshold.toFixed(1)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Interactions scoring at or above this threshold are automatically blocked; lower-scoring violations remain pending human review.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2">
              {[
                { range: '0–2.5', label: 'Low', bar: 'bg-emerald-400', text: 'text-emerald-600 dark:text-emerald-400' },
                { range: '2.5–5', label: 'Medium', bar: 'bg-amber-400', text: 'text-amber-600 dark:text-amber-400' },
                { range: '5–7.5', label: 'High', bar: 'bg-orange-400', text: 'text-orange-600 dark:text-orange-400' },
                { range: '7.5–10', label: 'Critical', bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
              ].map((tier) => (
                <div key={tier.label} className="text-center">
                  <div className={`w-full h-1.5 ${tier.bar} rounded-full mb-1`} />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{tier.range}</span>
                  <p className={`text-xs font-semibold ${tier.text}`}>{tier.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 p-4 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-900 rounded-xl">
            <h3 className="text-sm font-semibold text-indigo-950 dark:text-indigo-200 mb-2">
              Current Configuration
            </h3>
            <div className="space-y-1 text-xs text-indigo-900 dark:text-indigo-200/90">
              <p>
                <strong>Active Agents:</strong> {activeCount} of 5
              </p>
              <p>
                <strong>Block Threshold:</strong> {settings.severityThreshold.toFixed(1)}/10
              </p>
              <p>
                <strong>Protection Mode:</strong>{' '}
                {activeCount === 5 ? 'Full Protection' : 'Partial Protection'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
