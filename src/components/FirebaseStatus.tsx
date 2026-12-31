import React from 'react';
import { Database } from 'lucide-react';
import { firestoreService } from '../services/firestoreService';
import IntegrationStatusCard from './IntegrationStatusCard';

interface FirebaseStatusProps {
  onConfigureClick?: () => void;
}

const FirebaseStatus: React.FC<FirebaseStatusProps> = ({ onConfigureClick }) => {
  const isConfigured = firestoreService.isConfigured();

  return (
    <IntegrationStatusCard
      title="Firebase Firestore"
      configuredText="Persistent cloud storage enabled"
      unconfiguredText="Using in-memory storage — interactions reset on page refresh"
      isConfigured={isConfigured}
      icon={Database}
      onConfigureClick={onConfigureClick}
      setupGuideTitle="To enable Firebase Firestore:"
      setupSteps={
        <div className="space-y-1.5 text-amber-800 dark:text-amber-200/90">
          <ol className="ml-4 list-decimal space-y-0.5">
            <li>
              Create a project at{' '}
              <a
                href="https://console.firebase.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium"
              >
                Firebase Console
              </a>{' '}
              and enable Firestore
            </li>
            <li>Add the <code className="font-mono">VITE_FIREBASE_*</code> keys from <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code></li>
          </ol>
        </div>
      }
    />
  );
};

export default FirebaseStatus;
