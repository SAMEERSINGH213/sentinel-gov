import React from 'react';
import { Zap } from 'lucide-react';
import { isGroqConfigured, getGroqModelName } from '../lib/groqAgent';
import IntegrationStatusCard from './IntegrationStatusCard';

interface GroqStatusProps {
  onConfigureClick?: () => void;
}

const GroqStatus: React.FC<GroqStatusProps> = ({ onConfigureClick }) => {
  const isConfigured = isGroqConfigured();
  const model = getGroqModelName();

  return (
    <IntegrationStatusCard
      title={`Groq (${model})`}
      configuredText="Ultra-fast LLM inference enabled"
      unconfiguredText="Running in local fallback mode — add an API key for live LLM responses"
      isConfigured={isConfigured}
      icon={Zap}
      onConfigureClick={onConfigureClick}
      setupGuideTitle="To enable Groq inference:"
      setupSteps={
        <ol className="ml-4 list-decimal space-y-0.5 text-amber-800 dark:text-amber-200/90">
          <li>
            Get an API key from{' '}
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
            >
              Groq Console
            </a>
          </li>
          <li>
            Add <code className="bg-amber-200/70 dark:bg-amber-800/60 px-1 rounded">VITE_GROQ_API_KEY=your_key</code> to your <code className="font-mono">.env</code> file
          </li>
          <li>Restart the dev server</li>
        </ol>
      }
    />
  );
};

export default GroqStatus;
