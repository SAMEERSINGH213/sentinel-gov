import { LLMInteraction, DashboardStats, AgentSettings, AuditLogEntry, FeedbackEntry } from '../types';
import { agents } from '../agents';
import { callGroq } from '../lib/groqAgent';
import { runAgentPipeline } from './agentPipeline';

class MockApiService {
  private interactions: LLMInteraction[] = [];
  private auditLogs: AuditLogEntry[] = [];
  private feedbackEntries: FeedbackEntry[] = [];
  private settings: AgentSettings = {
    policyEnforcer: { enabled: true },
    verifier: { enabled: true },
    auditLogger: { enabled: true },
    responseAgent: { enabled: true },
    feedbackAgent: { enabled: true },
    severityThreshold: 7.0,
  };

  async processPrompt(prompt: string): Promise<LLMInteraction> {
    const llmResult = await callGroq(prompt);

    const interaction: LLMInteraction = {
      id: Math.random().toString(36).slice(2, 11),
      timestamp: new Date(),
      input: prompt,
      output: llmResult.response,
      status: 'pending',
      severity: 'low',
      violations: [],
      agentActions: [],
      llmSource: llmResult.source,
      llmModel: llmResult.model,
      llmError: llmResult.error,
    };

    await runAgentPipeline(interaction, this.settings);
    this.logAllAgentActions(interaction);
    this.interactions.push(interaction);
    return interaction;
  }

  async getInteractions(): Promise<LLMInteraction[]> {
    return [...this.interactions].reverse();
  }

  async updateInteractionStatus(id: string, status: 'approved' | 'blocked'): Promise<void> {
    const interaction = this.interactions.find((i) => i.id === id);
    if (interaction) {
      interaction.status = status;
      this.auditLogs.push({
        id: Math.random().toString(36).slice(2, 11),
        timestamp: new Date(),
        agentName: 'HumanReviewer',
        action: status === 'approved' ? 'approve' : 'block',
        interactionId: id,
        details: `Reviewer manually marked interaction as ${status}`,
      });
    }
  }

  private logAllAgentActions(interaction: LLMInteraction): void {
    for (const action of interaction.agentActions) {
      this.auditLogs.push({
        id: Math.random().toString(36).slice(2, 11),
        timestamp: action.timestamp,
        agentName: action.agentName,
        action: action.action,
        interactionId: interaction.id,
        details: action.details,
      });
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const total = this.interactions.length;
    const flagged = this.interactions.filter((i) => i.status === 'blocked').length;
    const severitySum = this.interactions.reduce((sum, i) => {
      const severityValue = { low: 1, medium: 2, high: 3, critical: 4 }[i.severity];
      return sum + severityValue;
    }, 0);

    const violationCounts = this.interactions.reduce((counts, interaction) => {
      interaction.violations.forEach((violation) => {
        counts[violation.type] = (counts[violation.type] || 0) + 1;
      });
      return counts;
    }, {} as Record<string, number>);

    const topViolations = Object.entries(violationCounts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const agentActionCounts = this.auditLogs.reduce((counts, log) => {
      counts[log.agentName] = (counts[log.agentName] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);

    const agentActivity = Object.entries(agentActionCounts)
      .map(([agent, actions]) => ({ agent, actions }))
      .sort((a, b) => b.actions - a.actions);

    return {
      totalInteractions: total,
      flaggedInteractions: flagged,
      averageSeverity: total > 0 ? severitySum / total : 0,
      topViolations,
      agentActivity,
    };
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    return [...this.auditLogs].reverse();
  }

  async getFeedbackEntries(): Promise<FeedbackEntry[]> {
    return [...this.feedbackEntries].reverse();
  }

  async getSettings(): Promise<AgentSettings> {
    return { ...this.settings };
  }

  async updateSettings(newSettings: AgentSettings): Promise<void> {
    this.settings = { ...newSettings };
    agents.policyEnforcer.enabled = newSettings.policyEnforcer.enabled;
    agents.verifier.enabled = newSettings.verifier.enabled;
    agents.auditLogger.enabled = newSettings.auditLogger.enabled;
    agents.responseAgent.enabled = newSettings.responseAgent.enabled;
    agents.feedbackAgent.enabled = newSettings.feedbackAgent.enabled;
  }

  async submitFeedback(
    interactionId: string,
    rating: 'positive' | 'negative' | 'flag',
    comment?: string
  ): Promise<void> {
    this.feedbackEntries.push({
      id: Math.random().toString(36).slice(2, 11),
      timestamp: new Date(),
      interactionId,
      rating,
      comment,
    });

    const interaction = this.interactions.find((i) => i.id === interactionId);
    if (interaction) {
      interaction.userFeedback = {
        rating,
        comment,
        timestamp: new Date(),
      };
    }
  }
}

export const mockApi = new MockApiService();
