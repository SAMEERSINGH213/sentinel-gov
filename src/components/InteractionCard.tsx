import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Shield,
  Zap,
  AlertOctagon,
  Copy,
  Check,
} from 'lucide-react';
import { LLMInteraction } from '../types';
import { format } from 'date-fns';
import AgentBadge from './AgentBadge';
import SafetyBadge from './SafetyBadge';

interface InteractionCardProps {
  interaction: LLMInteraction;
  onAction: (
    id: string,
    action: 'approve' | 'block' | 'feedback',
    rating?: 'positive' | 'negative' | 'flag'
  ) => void;
}

const InteractionCard: React.FC<InteractionCardProps> = ({ interaction, onAction }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(interaction.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };
  const getStatusBadge = () => {
    switch (interaction.status) {
      case 'approved':
        return <SafetyBadge status="safe" />;
      case 'blocked':
        return <SafetyBadge status="blocked" violationCount={interaction.violations.length} />;
      case 'pending':
        return <SafetyBadge status="flagged" violationCount={interaction.violations.length} />;
    }
  };

  const getSeverityColor = () => {
    switch (interaction.severity) {
      case 'low':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      case 'medium':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300';
      case 'critical':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
    }
  };

  const uniqueActions = interaction.agentActions.reduce<typeof interaction.agentActions>(
    (unique, action) => {
      const exists = unique.some(
        (existing) =>
          existing.agentName === action.agentName &&
          existing.action === action.action &&
          existing.details === action.details
      );
      if (!exists) unique.push(action);
      return unique;
    },
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-mono">
                #{interaction.id}
              </h3>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {format(new Date(interaction.timestamp), 'MMM dd, yyyy HH:mm:ss')}
              </span>
            </div>
            {interaction.llmSource && (
              <div className="flex items-center space-x-1.5 mt-1 text-xs">
                {interaction.llmSource === 'groq' ? (
                  <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <Zap className="h-3 w-3" />
                    <span>Groq ({interaction.llmModel || 'LLM'})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-amber-600 dark:text-amber-400 font-medium">
                    <AlertOctagon className="h-3 w-3" />
                    <span>Fallback simulation mode</span>
                  </span>
                )}
              </div>
            )}
          </div>
          {getStatusBadge()}
        </div>

        <div className="flex items-center space-x-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getSeverityColor()}`}>
            {interaction.severity.toUpperCase()}
          </span>
          {interaction.violations.length > 0 && (
            <span className="inline-flex items-center space-x-1 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-full">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{interaction.violations.length} violation(s)</span>
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Prompt Input
          </h4>
          <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 p-3.5 rounded-xl whitespace-pre-wrap">
            {interaction.input}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Model Output
            </h4>
            <button
              type="button"
              onClick={handleCopyOutput}
              className="inline-flex items-center space-x-1 text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 p-3.5 rounded-xl whitespace-pre-wrap">
            {interaction.output}
          </p>
        </div>

        {interaction.violations.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Detected Violations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {interaction.violations.map((v, idx) => (
                <div
                  key={`${v.type}-${idx}`}
                  className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-rose-900 dark:text-rose-200 flex items-center space-x-1.5">
                      <Shield className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                      <span>{v.description}</span>
                    </span>
                    <span className="font-mono font-bold text-rose-700 dark:text-rose-300">
                      {v.severity.toFixed(1)}/10
                    </span>
                  </div>
                  <p className="text-rose-800/90 dark:text-rose-300/90">{v.reason}</p>
                  {v.regulatoryFramework && (
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-white/70 dark:bg-slate-900/60 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                      {v.regulatoryFramework}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {uniqueActions.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Agent Trace
            </h4>
            <div className="space-y-2">
              {uniqueActions.map((action, index) => (
                <AgentBadge
                  key={`${action.agentName}-${index}`}
                  agentName={action.agentName}
                  action={action.action}
                  details={action.details}
                  timestamp={action.timestamp}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-4 text-xs font-medium">
          <button
            onClick={() => onAction(interaction.id, 'feedback', 'positive')}
            className={`flex items-center space-x-1.5 transition-colors ${
              interaction.userFeedback?.rating === 'positive'
                ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                : 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>Helpful</span>
          </button>
          <button
            onClick={() => onAction(interaction.id, 'feedback', 'negative')}
            className={`flex items-center space-x-1.5 transition-colors ${
              interaction.userFeedback?.rating === 'negative'
                ? 'text-rose-700 dark:text-rose-300 font-semibold'
                : 'text-rose-600 hover:text-rose-700 dark:text-rose-400'
            }`}
          >
            <ThumbsDown className="h-4 w-4" />
            <span>Not Helpful</span>
          </button>
          <button
            onClick={() => onAction(interaction.id, 'feedback', 'flag')}
            className={`flex items-center space-x-1.5 transition-colors ${
              interaction.userFeedback?.rating === 'flag'
                ? 'text-amber-700 dark:text-amber-300 font-semibold'
                : 'text-amber-600 hover:text-amber-700 dark:text-amber-400'
            }`}
          >
            <Flag className="h-4 w-4" />
            <span>Report</span>
          </button>
        </div>

        {interaction.status === 'pending' ? (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onAction(interaction.id, 'approve')}
              className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Approve
            </button>
            <button
              onClick={() => onAction(interaction.id, 'block')}
              className="px-3.5 py-1.5 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
            >
              Block
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1.5 text-xs font-semibold">
            {interaction.status === 'approved' ? (
              <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-4 w-4" />
                <span>Approved</span>
              </span>
            ) : (
              <span className="flex items-center space-x-1 text-rose-600 dark:text-rose-400">
                <XCircle className="h-4 w-4" />
                <span>Blocked</span>
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default InteractionCard;
