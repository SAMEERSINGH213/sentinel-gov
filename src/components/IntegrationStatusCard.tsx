import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Settings, type LucideIcon } from 'lucide-react';

interface IntegrationStatusCardProps {
  title: string;
  configuredText: string;
  unconfiguredText: string;
  isConfigured: boolean;
  icon: LucideIcon;
  onConfigureClick?: () => void;
  setupGuideTitle: string;
  setupSteps: React.ReactNode;
}

const IntegrationStatusCard: React.FC<IntegrationStatusCardProps> = ({
  title,
  configuredText,
  unconfiguredText,
  isConfigured,
  icon: ServiceIcon,
  onConfigureClick,
  setupGuideTitle,
  setupSteps,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-4 rounded-xl border ${
        isConfigured
          ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/60'
          : 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/25 dark:border-amber-800/60'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          {isConfigured ? (
            <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <div>
            <h3
              className={`text-sm font-semibold ${
                isConfigured
                  ? 'text-emerald-900 dark:text-emerald-200'
                  : 'text-amber-900 dark:text-amber-200'
              }`}
            >
              {title} {isConfigured ? 'Connected' : 'Not Configured'}
            </h3>
            <p
              className={`text-xs ${
                isConfigured
                  ? 'text-emerald-700 dark:text-emerald-300/80'
                  : 'text-amber-700 dark:text-amber-300/80'
              }`}
            >
              {isConfigured ? configuredText : unconfiguredText}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <ServiceIcon
            className={`h-5 w-5 ${
              isConfigured
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          />
          {!isConfigured && onConfigureClick && (
            <button
              onClick={onConfigureClick}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Configure</span>
            </button>
          )}
        </div>
      </div>

      {!isConfigured && (
        <div className="mt-3 p-3 bg-amber-100/80 dark:bg-amber-900/30 rounded-lg text-xs text-amber-900 dark:text-amber-200">
          <p className="font-semibold mb-1">{setupGuideTitle}</p>
          {setupSteps}
        </div>
      )}
    </motion.div>
  );
};

export default IntegrationStatusCard;
