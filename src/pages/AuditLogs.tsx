import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, Filter, Activity, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { apiService } from '../api/apiService';
import { LLMInteraction, AuditLogEntry } from '../types';
import EmptyState from '../components/EmptyState';
import { downloadCsv, downloadJson } from '../utils/exportUtils';

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<LLMInteraction[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'interactions' | 'agent-logs'>('interactions');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    const fetchLogs = async () => {
      const [interactions, agentLogs] = await Promise.all([
        apiService.getInteractions(),
        apiService.getAuditLogs(),
      ]);
      setLogs(interactions);
      setAuditLogs(agentLogs);
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredInteractions = logs.filter((log) => {
    const matchesSearch =
      !searchTerm ||
      log.input.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.output.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || log.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const filteredAgentLogs = auditLogs.filter((log) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      log.agentName.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.interactionId.toLowerCase().includes(q)
    );
  });

  const handleExport = (kind: 'csv' | 'json') => {
    const stamp = format(new Date(), 'yyyy-MM-dd-HHmm');
    if (activeTab === 'interactions') {
      if (kind === 'json') {
        downloadJson(filteredInteractions, `govguard-interactions-${stamp}.json`);
      } else {
        downloadCsv(
          filteredInteractions.map((i) => ({
            id: i.id,
            timestamp: i.timestamp,
            status: i.status,
            severity: i.severity,
            violationCount: i.violations.length,
            input: i.input,
            output: i.output,
          })),
          `govguard-interactions-${stamp}.csv`
        );
      }
    } else if (kind === 'json') {
      downloadJson(filteredAgentLogs, `govguard-agent-logs-${stamp}.json`);
    } else {
      downloadCsv(
        filteredAgentLogs.map((a) => ({
          id: a.id,
          timestamp: a.timestamp,
          agentName: a.agentName,
          action: a.action,
          interactionId: a.interactionId,
          details: a.details,
        })),
        `govguard-agent-logs-${stamp}.csv`
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      case 'blocked':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
      case 'pending':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      case 'medium':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300';
      case 'critical':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const hasData =
    activeTab === 'interactions' ? filteredInteractions.length > 0 : filteredAgentLogs.length > 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Audit Logs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Forensic trace of all LLM interactions and agent governance actions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-200/70 dark:bg-slate-800 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('interactions')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'interactions'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Interactions ({filteredInteractions.length})
            </button>
            <button
              onClick={() => setActiveTab('agent-logs')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'agent-logs'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Agent Logs ({filteredAgentLogs.length})
            </button>
          </div>

          <button
            onClick={() => handleExport('csv')}
            disabled={!hasData}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => handleExport('json')}
            disabled={!hasData}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={
                activeTab === 'interactions'
                  ? 'Search prompts, outputs, or IDs...'
                  : 'Search agent names, actions, or details...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {activeTab === 'interactions' && (
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="blocked">Blocked</option>
                <option value="pending">Pending</option>
              </select>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Severity</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          )}
        </div>

        {activeTab === 'interactions' ? (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 rounded-l-lg">ID</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Violations</th>
                  <th className="px-4 py-3 rounded-r-lg">Input Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredInteractions.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {log.id}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                      {format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${getStatusColor(log.status)}`}>
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${getSeverityColor(log.severity)}`}>
                        {log.severity.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {log.violations.length}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300 max-w-xs truncate">
                      {log.input}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 rounded-l-lg">Timestamp</th>
                  <th className="px-4 py-3">Agent</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Interaction ID</th>
                  <th className="px-4 py-3 rounded-r-lg">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAgentLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                      {format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <Activity className="h-3.5 w-3.5 text-indigo-500" />
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {log.agentName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          log.action === 'flag' || log.action === 'block'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : log.action === 'approve'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : log.action === 'verify'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {log.action.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-mono text-slate-700 dark:text-slate-300">
                      {log.interactionId}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300 max-w-sm truncate">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!hasData && (
          <EmptyState
            icon={FileText}
            title={activeTab === 'interactions' ? 'No interactions found' : 'No agent logs found'}
            description={
              activeTab === 'interactions'
                ? 'Adjust your filters or test prompts in Live Monitor to generate audit entries.'
                : 'Agent activity logs will appear here as prompts are processed.'
            }
          />
        )}
      </div>
    </motion.div>
  );
};

export default AuditLogs;
