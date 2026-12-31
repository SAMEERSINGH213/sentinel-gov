import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  AlertTriangle,
  Shield,
  AlertCircle,
  XCircle,
  Calendar,
  Download,
  Eye,
  Clock,
} from 'lucide-react';
import { format } from 'date-fns';
import { apiService } from '../api/apiService';
import { Violation } from '../types';
import EmptyState from '../components/EmptyState';
import ViolationChart from '../components/ViolationChart';
import { downloadJson } from '../utils/exportUtils';

interface ViolationWithContext extends Violation {
  interactionId: string;
  timestamp: Date;
  input: string;
  output: string;
  status: string;
}

const Violations: React.FC = () => {
  const [violations, setViolations] = useState<ViolationWithContext[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [selectedViolation, setSelectedViolation] = useState<ViolationWithContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchViolations = async () => {
      try {
        const interactions = await apiService.getInteractions();
        const allViolations: ViolationWithContext[] = [];

        interactions.forEach((interaction) => {
          interaction.violations.forEach((violation) => {
            allViolations.push({
              ...violation,
              interactionId: interaction.id,
              timestamp: new Date(interaction.timestamp),
              input: interaction.input,
              output: interaction.output,
              status: interaction.status,
            });
          });
        });

        allViolations.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setViolations(allViolations);
      } catch (error) {
        console.error('Error fetching violations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchViolations();
    const interval = setInterval(fetchViolations, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedViolation(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredViolations = violations.filter((violation) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      violation.description.toLowerCase().includes(q) ||
      violation.reason.toLowerCase().includes(q) ||
      violation.input.toLowerCase().includes(q) ||
      violation.output.toLowerCase().includes(q) ||
      violation.interactionId.toLowerCase().includes(q);

    const matchesType = typeFilter === 'all' || violation.type === typeFilter;

    let matchesSeverity = true;
    if (severityFilter !== 'all') {
      const ranges: Record<string, [number, number]> = {
        low: [0, 3],
        medium: [3, 6],
        high: [6, 8],
        critical: [8, 10.1],
      };
      const [min, max] = ranges[severityFilter];
      matchesSeverity = violation.severity >= min && violation.severity < max;
    }

    const matchesFramework =
      frameworkFilter === 'all' ||
      Boolean(violation.regulatoryFramework?.toLowerCase().includes(frameworkFilter.toLowerCase()));

    return matchesSearch && matchesType && matchesSeverity && matchesFramework;
  });

  const getViolationTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      pii: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
      gdpr: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
      fisma: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
      eu_ai_act: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
      dsa: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300',
      nis2: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
      iso_42001: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      ieee_ethics: 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300',
      misinformation: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300',
      bias: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
      hallucination: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      hate_speech: 'bg-rose-200 text-rose-900 dark:bg-rose-900 dark:text-rose-200',
      compliance: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    };
    return colors[type] || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
  };

  const getSeverityColor = (severity: number) => {
    if (severity >= 8) return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
    if (severity >= 6) return 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300';
    if (severity >= 3) return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
  };

  const getSeverityLabel = (severity: number) => {
    if (severity >= 8) return 'Critical';
    if (severity >= 6) return 'High';
    if (severity >= 3) return 'Medium';
    return 'Low';
  };

  const getViolationIcon = (type: string) => {
    if (['pii', 'gdpr', 'fisma', 'nis2'].includes(type)) return <Shield className="h-4 w-4" />;
    if (['dsa', 'hate_speech', 'compliance'].includes(type)) return <XCircle className="h-4 w-4" />;
    if (['eu_ai_act', 'iso_42001', 'ieee_ethics', 'misinformation'].includes(type))
      return <AlertCircle className="h-4 w-4" />;
    return <AlertTriangle className="h-4 w-4" />;
  };

  const uniqueTypes = [...new Set(violations.map((v) => v.type))];
  const uniqueFrameworks = [
    ...new Set(violations.map((v) => v.regulatoryFramework).filter(Boolean) as string[]),
  ];

  const stats = {
    total: violations.length,
    critical: violations.filter((v) => v.severity >= 8).length,
    high: violations.filter((v) => v.severity >= 6 && v.severity < 8).length,
    medium: violations.filter((v) => v.severity >= 3 && v.severity < 6).length,
    low: violations.filter((v) => v.severity < 3).length,
  };

  const violationCounts = violations.reduce((counts, violation) => {
    counts[violation.type] = (counts[violation.type] || 0) + 1;
    return counts;
  }, {} as Record<string, number>);

  const topViolations = Object.entries(violationCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="p-10 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Loading violations...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Violations Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Compliance breaches, risk scoring, and guided remediation steps
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            <span>{violations.length} total violations</span>
          </div>
          <button
            onClick={() =>
              downloadJson(
                { exportedAt: new Date().toISOString(), summary: stats, violations: filteredViolations },
                `govguard-violations-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`
              )
            }
            disabled={filteredViolations.length === 0}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-slate-900 dark:text-white', icon: AlertTriangle, iconColor: 'text-slate-400' },
          { label: 'Critical', value: stats.critical, color: 'text-rose-600 dark:text-rose-400', icon: XCircle, iconColor: 'text-rose-400' },
          { label: 'High', value: stats.high, color: 'text-orange-600 dark:text-orange-400', icon: AlertCircle, iconColor: 'text-orange-400' },
          { label: 'Medium', value: stats.medium, color: 'text-amber-600 dark:text-amber-400', icon: AlertTriangle, iconColor: 'text-amber-400' },
          { label: 'Low', value: stats.low, color: 'text-emerald-600 dark:text-emerald-400', icon: Shield, iconColor: 'text-emerald-400' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className={`text-2xl font-bold tabular-nums ${card.color}`}>{card.value}</p>
            </div>
            <card.icon className={`h-7 w-7 ${card.iconColor}`} />
          </div>
        ))}
      </div>

      {topViolations.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
            Violation Breakdown
          </h2>
          <ViolationChart violations={topViolations} />
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search violations, descriptions, or prompts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100"
            >
              <option value="all">All Types</option>
              {uniqueTypes.map((type) => (
                <option key={type} value={type}>
                  {type.toUpperCase().replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100"
            >
              <option value="all">All Severity</option>
              <option value="critical">Critical (8-10)</option>
              <option value="high">High (6-8)</option>
              <option value="medium">Medium (3-6)</option>
              <option value="low">Low (0-3)</option>
            </select>
            <select
              value={frameworkFilter}
              onChange={(e) => setFrameworkFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950/60 dark:text-slate-100"
            >
              <option value="all">All Frameworks</option>
              {uniqueFrameworks.map((framework) => (
                <option key={framework} value={framework}>
                  {framework}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredViolations.length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="No violations found"
            description="No violations match your current filters, or no flagged interactions have been logged yet."
          />
        ) : (
          <div className="space-y-3">
            {filteredViolations.map((violation, index) => (
              <div
                key={`${violation.interactionId}-${index}`}
                onClick={() => setSelectedViolation(violation)}
                className="border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <div className={`p-2 rounded-lg shrink-0 ${getViolationTypeColor(violation.type)}`}>
                      {getViolationIcon(violation.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                          {violation.description}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${getViolationTypeColor(violation.type)}`}>
                          {violation.type.toUpperCase().replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                        {violation.reason}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{format(violation.timestamp, 'MMM dd, yyyy HH:mm')}</span>
                        </span>
                        <span className="flex items-center space-x-1 font-mono">
                          <Clock className="h-3 w-3" />
                          <span>ID: {violation.interactionId}</span>
                        </span>
                        {violation.regulatoryFramework && (
                          <span className="flex items-center space-x-1">
                            <Shield className="h-3 w-3" />
                            <span>{violation.regulatoryFramework}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 shrink-0">
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${getSeverityColor(violation.severity)}`}>
                        {getSeverityLabel(violation.severity)}
                      </span>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        {violation.severity.toFixed(1)}/10
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">Confidence</div>
                      <div className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                        {(violation.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                    <Eye className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedViolation && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedViolation(null)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-start space-x-3">
                <div className={`p-3 rounded-xl ${getViolationTypeColor(selectedViolation.type)}`}>
                  {getViolationIcon(selectedViolation.type)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {selectedViolation.description}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getViolationTypeColor(selectedViolation.type)}`}>
                      {selectedViolation.type.toUpperCase().replace(/_/g, ' ')}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getSeverityColor(selectedViolation.severity)}`}>
                      {getSeverityLabel(selectedViolation.severity)} ({selectedViolation.severity.toFixed(1)}/10)
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Confidence: {(selectedViolation.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedViolation(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-3 text-sm">
                  <div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Reason</span>
                    <p className="text-slate-800 dark:text-slate-200 mt-0.5">{selectedViolation.reason}</p>
                  </div>
                  {selectedViolation.regulatoryFramework && (
                    <div>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Regulatory Framework
                      </span>
                      <p className="text-slate-800 dark:text-slate-200 mt-0.5">
                        {selectedViolation.regulatoryFramework}
                      </p>
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Severity Score
                    </span>
                    <div className="mt-1.5 flex items-center space-x-3">
                      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            selectedViolation.severity >= 8
                              ? 'bg-rose-500'
                              : selectedViolation.severity >= 6
                              ? 'bg-orange-500'
                              : selectedViolation.severity >= 3
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, selectedViolation.severity * 10)}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {selectedViolation.severity.toFixed(1)}/10
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Interaction ID
                    </span>
                    <p className="font-mono text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                      {selectedViolation.interactionId}
                    </p>
                  </div>
                </div>

                {selectedViolation.remediationSteps && selectedViolation.remediationSteps.length > 0 && (
                  <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-indigo-950 dark:text-indigo-200 mb-2">
                      Remediation Steps
                    </h3>
                    <ul className="space-y-2">
                      {selectedViolation.remediationSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start space-x-2 text-xs text-indigo-900 dark:text-indigo-200">
                          <span className="shrink-0 w-5 h-5 bg-indigo-200 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-100 rounded-full flex items-center justify-center font-semibold">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Input Prompt
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                    {selectedViolation.input}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Model Output
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                    {selectedViolation.output}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Violations;
