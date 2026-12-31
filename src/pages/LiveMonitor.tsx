import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Search } from 'lucide-react';
import InteractionCard from '../components/InteractionCard';
import PromptTester from '../components/PromptTester';
import EmptyState from '../components/EmptyState';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { apiService } from '../api/apiService';
import { LLMInteraction } from '../types';

const LiveMonitor: React.FC = () => {
  const [interactions, setInteractions] = useState<LLMInteraction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'blocked'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useToast();

  useEffect(() => {
    const fetchInteractions = async () => {
      const data = await apiService.getInteractions();
      setInteractions(data);
    };

    fetchInteractions();
    const interval = setInterval(fetchInteractions, 3000);
    return () => clearInterval(interval);
  }, []);

  const handlePromptSubmit = async (prompt: string) => {
    setIsLoading(true);
    try {
      const interaction = await apiService.processPrompt(prompt);
      setInteractions((prev) => [interaction, ...prev]);

      if (interaction.status === 'blocked') {
        toast.error('Prompt Blocked', `${interaction.violations.length} violation(s) detected`);
      } else if (interaction.status === 'pending') {
        toast.warning('Prompt Flagged', 'Content requires reviewer approval');
      } else {
        toast.success('Prompt Approved', 'No policy violations detected');
      }
    } catch (error) {
      toast.error('Processing Failed', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleInteractionAction = async (
    id: string,
    action: 'approve' | 'block' | 'feedback',
    rating?: 'positive' | 'negative' | 'flag'
  ) => {
    if (action === 'feedback' && rating) {
      try {
        await apiService.submitFeedback(id, rating);
        toast.success('Feedback Recorded', 'Reviewer feedback saved');
        setInteractions((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, userFeedback: { rating, timestamp: new Date() } }
              : item
          )
        );
      } catch {
        toast.error('Feedback Failed', 'Unable to submit feedback');
      }
      return;
    }

    if (action === 'approve' || action === 'block') {
      const newStatus = action === 'approve' ? ('approved' as const) : ('blocked' as const);
      try {
        await apiService.updateInteractionStatus(id, newStatus);
        setInteractions((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
        );
        if (action === 'approve') {
          toast.success('Interaction Approved', 'Content approved for release');
        } else {
          toast.error('Interaction Blocked', 'Content blocked due to policy violations');
        }
      } catch {
        toast.error('Update Failed', 'Unable to update interaction status');
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Live Monitor
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Test prompts and inspect multi-agent governance decisions in real time
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
            Real-time stream
          </span>
        </div>
      </div>

      <PromptTester onSubmit={handlePromptSubmit} isLoading={isLoading} />

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Interactions ({interactions.length})
          </h2>

          {interactions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter prompts..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex bg-slate-200/70 dark:bg-slate-800 rounded-xl p-0.5 text-xs">
                {(['all', 'approved', 'pending', 'blocked'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-colors ${
                      statusFilter === status
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {interactions.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800">
            <EmptyState
              icon={Activity}
              title="No interactions yet"
              description="Submit a prompt above to test how SentinelGov's multi-agent pipeline analyzes and governs LLM outputs."
              action={{
                label: 'Focus Prompt Input',
                onClick: () => document.querySelector('textarea')?.focus(),
              }}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {interactions
              .filter((item) => {
                const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
                const q = searchTerm.trim().toLowerCase();
                const matchesQuery =
                  !q ||
                  item.input.toLowerCase().includes(q) ||
                  item.output.toLowerCase().includes(q) ||
                  item.id.toLowerCase().includes(q);
                return matchesStatus && matchesQuery;
              })
              .map((interaction) => (
                <InteractionCard
                  key={interaction.id}
                  interaction={interaction}
                  onAction={handleInteractionAction}
                />
              ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default LiveMonitor;
