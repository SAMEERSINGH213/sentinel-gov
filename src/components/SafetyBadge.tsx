import React from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface SafetyBadgeProps {
  status: 'safe' | 'flagged' | 'blocked';
  violationCount?: number;
  animated?: boolean;
}

const SafetyBadge: React.FC<SafetyBadgeProps> = ({
  status,
  violationCount = 0,
  animated = true,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'safe':
        return {
          icon: CheckCircle,
          color:
            'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          label: 'SAFE',
        };
      case 'flagged':
        return {
          icon: AlertTriangle,
          color:
            'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
          iconColor: 'text-amber-600 dark:text-amber-400',
          label: 'FLAGGED',
        };
      case 'blocked':
        return {
          icon: XCircle,
          color:
            'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
          iconColor: 'text-rose-600 dark:text-rose-400',
          label: 'BLOCKED',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <motion.div
      initial={animated ? { opacity: 0, scale: 0.9 } : false}
      animate={animated ? { opacity: 1, scale: 1 } : false}
      className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border ${config.color} font-semibold text-xs shadow-sm`}
    >
      <Shield className={`h-3.5 w-3.5 ${config.iconColor}`} />
      <Icon className={`h-3.5 w-3.5 ${config.iconColor}`} />
      <span>{config.label}</span>
      {violationCount > 0 && (
        <span className="bg-white/70 dark:bg-slate-900/60 px-1.5 py-0.5 rounded-full text-[11px] font-bold">
          {violationCount}
        </span>
      )}
    </motion.div>
  );
};

export default SafetyBadge;
