import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { perplexityService } from '../services/perplexityService';
import IntegrationStatusCard from './IntegrationStatusCard';

interface PerplexityStatusProps {
  onConfigureClick?: () => void;
}

const PerplexityStatus: React.FC<PerplexityStatusProps> = ({ onConfigureClick }) => {
  const isConfigured = perplexityService.isConfigured();

  return (
    <IntegrationStatusCard
      title="Perplexity API"
      configuredText="Real-time web-grounded fact-checking enabled"
      unconfiguredText="Optional — add an API key to enable live fact verification"
      isConfigured={isConfigured}
      icon={CheckCircle2}
      onConfigureClick={onConfigureClick}
      setupGuideTitle="To enable Perplexity verification:"
      setupSteps={
        <ol className="ml-4 list-decimal space-y-0.5 text-amber-800 dark:text-amber-200/90">
          <li>
            Generate an API key in{' '}
            <a
              href="https://www.perplexity.ai/settings/api"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
            >
              Perplexity Settings
            </a>
          </li>
          <li>
            Add <code className="bg-amber-200/70 dark:bg-amber-800/60 px-1 rounded">VITE_PERPLEXITY_API_KEY=your_key</code> to <code className="font-mono">.env</code>
          </li>
          <li>Restart the dev server</li>
        </ol>
      }
    />
  );
};

export default PerplexityStatus;
