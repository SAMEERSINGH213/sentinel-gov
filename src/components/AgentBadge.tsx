import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Shield,
  Eye,
  FileText,
  MessageSquare,
  Activity,
} from 'lucide-react';
import { AgentActionType } from '../types';

interface AgentBadgeProps {
  agentName: string;
  action: AgentActionType;
  details: string;
  timestamp: Date;
  animated?: boolean;
}

const AgentBadge: React.FC<AgentBadgeProps> = ({
  agentName,
  action,
  details,
  timestamp,
  animated = true,
}) => {
  const getAgentIcon = (name: string) => {
    switch (name) {
      case 'PolicyEnforcerAgent':
        return Shield;
      case 'VerifierAgent':
        return Eye;
      case 'AuditLoggerAgent':
        return FileText;
      case 'ResponseAgent':
        return MessageSquare;
      case 'FeedbackAgent':
        return Activity;
      default:
        return Shield;
    }
  };

  const getActionConfig = (actionType: AgentActionType) => {
    switch (actionType) {
      case 'flag':
      case 'block':
        return {
          icon: XCircle,
          color:
            'bg-rose-50/90 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-100 dark:border-rose-800/70',
          iconColor: 'text-rose-600 dark:text-rose-400',
          tag: actionType.toUpperCase(),
        };
      case 'approve':
        return {
          icon: CheckCircle,
          color:
            'bg-emerald-50/90 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-100 dark:border-emerald-800/70',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          tag: 'APPROVE',
        };
      case 'verify':
        return {
          icon: CheckCircle,
          color:
            'bg-indigo-50/90 text-indigo-900 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-100 dark:border-indigo-800/70',
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          tag: 'VERIFY',
        };
      case 'suggest':
        return {
          icon: AlertTriangle,
          color:
            'bg-amber-50/90 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:border-amber-800/70',
          iconColor: 'text-amber-600 dark:text-amber-400',
          tag: 'SUGGEST',
        };
      case 'log':
      default:
        return {
          icon: Clock,
          color:
            'bg-slate-50 text-slate-800 border-slate-200 dark:bg-slate-800/60 dark:text-slate-200 dark:border-slate-700',
          iconColor: 'text-slate-600 dark:text-slate-400',
          tag: 'LOG',
        };
    }
  };

  const AgentIcon = getAgentIcon(agentName);
  const actionConfig = getActionConfig(action);
  const ActionIcon = actionConfig.icon;

  const formatAgentName = (name: string) =>
    name.replace('Agent', '').replace(/([A-Z])/g, ' $1').trim();

  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  return (
    <motion.div
      initial={animated ? { opacity: 0, y: 10 } : false}
      animate={animated ? { opacity: 1, y: 0 } : false}
      className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${actionConfig.color} transition-shadow hover:shadow-sm`}
    >
      <div className="flex items-center space-x-3 min-w-0">
        <div className="flex items-center space-x-1.5 bg-white/70 dark:bg-slate-900/60 rounded-lg p-2 shrink-0">
          <AgentIcon className={`h-4 w-4 ${actionConfig.iconColor}`} />
          <ActionIcon className={`h-3.5 w-3.5 ${actionConfig.iconColor}`} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-xs sm:text-sm">{formatAgentName(agentName)}</span>
            <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/60 dark:bg-slate-900/60">
              {actionConfig.tag}
            </span>
          </div>
          <p className="text-xs opacity-90 mt-1 leading-relaxed">{details}</p>
        </div>
      </div>

      <span className="text-[11px] opacity-75 font-mono shrink-0 bg-white/50 dark:bg-slate-900/50 rounded-md px-2 py-1">
        {formatTime(timestamp)}
      </span>
    </motion.div>
  );
};

export default AgentBadge;
