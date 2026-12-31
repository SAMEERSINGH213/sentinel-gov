import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, Shield } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  showAgentStatus?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  text = 'Processing...',
  showAgentStatus = false,
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  const agents = ['Policy Enforcer', 'Verifier Agent', 'Audit Logger', 'Response Agent'];

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <Loader2 className={`${sizeClasses[size]} text-indigo-600 dark:text-indigo-400`} />
      </motion.div>

      <div className="text-center">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{text}</p>

        {showAgentStatus && (
          <motion.div
            className="mt-3 grid grid-cols-2 gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {agents.map((agent, index) => (
              <motion.div
                key={agent}
                className="flex items-center space-x-2 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-indigo-100 dark:border-indigo-900/50 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
              >
                <Shield className="h-3.5 w-3.5 text-indigo-500" />
                <span>{agent}</span>
                <motion.span
                  className="w-1.5 h-1.5 bg-emerald-400 rounded-full ml-auto"
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;
