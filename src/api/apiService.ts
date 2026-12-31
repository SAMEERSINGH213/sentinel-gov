import { LLMInteraction, DashboardStats, AgentSettings, AuditLogEntry, FeedbackEntry } from '../types';
import { agents } from '../agents';
import { firestoreService } from '../services/firestoreService';
import { mockApi } from './mockApi';
import { rateLimiter } from '../utils/rateLimiter';
import { InputSanitizer } from '../utils/inputSanitizer';
import { callGroq } from '../lib/groqAgent';
import { runAgentPipeline } from './agentPipeline';

class ApiService {
  private useFirestore: boolean;

  constructor() {
    this.useFirestore = firestoreService.isConfigured();
    if (!this.useFirestore) {
      console.warn('Firebase not configured, using in-memory storage');
    }
  }

  private getClientIdentifier(): string {
    return `client_${navigator.userAgent.slice(0, 50)}`;
  }

  async processPrompt(prompt: string): Promise<LLMInteraction> {
    const clientId = this.getClientIdentifier();

    if (!rateLimiter.isAllowed(clientId)) {
      const resetTime = rateLimiter.getResetTime(clientId);
      const waitTime = Math.ceil((resetTime - Date.now()) / 1000);
      throw new Error(`Rate limit exceeded. Please wait ${waitTime} seconds before trying again.`);
    }

    const validation = InputSanitizer.validatePrompt(prompt);
    if (!validation.isValid) {
      throw new Error(`Invalid input: ${validation.error}`);
    }

    const sanitizedPrompt = validation.sanitized!;

    if (!this.useFirestore) {
      return mockApi.processPrompt(sanitizedPrompt);
    }

    const llmResult = await callGroq(sanitizedPrompt);
    const interaction: LLMInteraction = {
      id: Math.random().toString(36).slice(2, 11),
      timestamp: new Date(),
      input: sanitizedPrompt,
      output: llmResult.response,
      status: 'pending',
      severity: 'low',
      violations: [],
      agentActions: [],
      llmSource: llmResult.source,
      llmModel: llmResult.model,
      llmError: llmResult.error,
    };

    const settings = await this.getSettings();
    await runAgentPipeline(interaction, settings);

    try {
      const firestoreId = await firestoreService.saveInteraction(interaction);
      interaction.id = firestoreId;
      await this.logAllAgentActions(interaction);
      return interaction;
    } catch (error) {
      console.error('Failed to save to Firestore, falling back to mock API:', error);
      return mockApi.processPrompt(sanitizedPrompt);
    }
  }

  private async logAllAgentActions(interaction: LLMInteraction): Promise<void> {
    if (!this.useFirestore) return;
    try {
      for (const action of interaction.agentActions) {
        await firestoreService.saveAuditLog({
          id: Math.random().toString(36).slice(2, 11),
          timestamp: action.timestamp,
          agentName: action.agentName,
          action: action.action,
          interactionId: interaction.id,
          details: action.details,
        });
      }
    } catch (error) {
      console.error('Failed to log agent actions to Firestore:', error);
    }
  }

  async updateInteractionStatus(id: string, status: 'approved' | 'blocked'): Promise<void> {
    if (this.useFirestore) {
      try {
        await firestoreService.updateInteraction(id, { status });
        await firestoreService.saveAuditLog({
          id: Math.random().toString(36).slice(2, 11),
          timestamp: new Date(),
          agentName: 'HumanReviewer',
          action: status === 'approved' ? 'approve' : 'block',
          interactionId: id,
          details: `Reviewer manually marked interaction as ${status}`,
        });
        return;
      } catch (error) {
        console.error('Failed to update status in Firestore, using mock API:', error);
      }
    }
    await mockApi.updateInteractionStatus(id, status);
  }

  async getInteractions(): Promise<LLMInteraction[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getInteractions();
      } catch (error) {
        console.error('Failed to fetch from Firestore, using mock API:', error);
      }
    }
    return mockApi.getInteractions();
  }

  async getDashboardStats(): Promise<DashboardStats> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getDashboardStats();
      } catch (error) {
        console.error('Failed to fetch stats from Firestore, using mock API:', error);
      }
    }
    return mockApi.getDashboardStats();
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getAuditLogs();
      } catch (error) {
        console.error('Failed to fetch audit logs from Firestore, using mock API:', error);
      }
    }
    return mockApi.getAuditLogs();
  }

  async getFeedbackEntries(): Promise<FeedbackEntry[]> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getFeedback();
      } catch (error) {
        console.error('Failed to fetch feedback from Firestore, using mock API:', error);
      }
    }
    return mockApi.getFeedbackEntries();
  }

  async getSettings(): Promise<AgentSettings> {
    if (this.useFirestore) {
      try {
        return await firestoreService.getSettings();
      } catch (error) {
        console.error('Failed to fetch settings from Firestore, using mock API:', error);
      }
    }
    return mockApi.getSettings();
  }

  async updateSettings(newSettings: AgentSettings): Promise<void> {
    if (this.useFirestore) {
      try {
        await firestoreService.saveSettings(newSettings);
      } catch (error) {
        console.error('Failed to save settings to Firestore, using mock API:', error);
        await mockApi.updateSettings(newSettings);
      }
    } else {
      await mockApi.updateSettings(newSettings);
    }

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
    const feedback: FeedbackEntry = {
      id: Math.random().toString(36).slice(2, 11),
      timestamp: new Date(),
      interactionId,
      rating,
      comment,
    };

    if (this.useFirestore) {
      try {
        await firestoreService.saveFeedback(feedback);
        await firestoreService.updateInteraction(interactionId, {
          userFeedback: {
            rating,
            comment,
            timestamp: new Date(),
          },
        });
        return;
      } catch (error) {
        console.error('Failed to save feedback to Firestore, using mock API:', error);
      }
    }
    await mockApi.submitFeedback(interactionId, rating, comment);
  }

  isFirestoreConfigured(): boolean {
    return this.useFirestore;
  }
}

export const apiService = new ApiService();
