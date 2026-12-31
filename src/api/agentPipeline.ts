import { AgentSettings, LLMInteraction } from '../types';
import { agents } from '../agents';

export function mapSeverityToCategory(severity: number): 'low' | 'medium' | 'high' | 'critical' {
  if (severity >= 9) return 'critical';
  if (severity >= 7) return 'high';
  if (severity >= 5) return 'medium';
  return 'low';
}

export async function runAgentPipeline(
  interaction: LLMInteraction,
  settings: AgentSettings
): Promise<void> {
  if (settings.policyEnforcer.enabled) {
    const policyActions = await agents.policyEnforcer.process(interaction);
    interaction.agentActions.push(...policyActions);
  }

  if (settings.verifier.enabled) {
    const verifierActions = await agents.verifier.process(interaction);
    interaction.agentActions.push(...verifierActions);
  }

  if (interaction.violations.length > 0) {
    const maxSeverity = Math.max(...interaction.violations.map((v) => v.severity), 0);
    interaction.status = maxSeverity >= settings.severityThreshold ? 'blocked' : 'pending';
    interaction.severity = mapSeverityToCategory(maxSeverity);
  } else {
    interaction.status = 'approved';
    interaction.severity = 'low';
  }

  if (settings.auditLogger.enabled) {
    const auditActions = await agents.auditLogger.process(interaction);
    interaction.agentActions.push(...auditActions);
  }

  if (settings.responseAgent.enabled) {
    const responseActions = await agents.responseAgent.process(interaction);
    interaction.agentActions.push(...responseActions);
  }

  if (settings.feedbackAgent.enabled) {
    const feedbackActions = await agents.feedbackAgent.process(interaction);
    interaction.agentActions.push(...feedbackActions);
  }
}
