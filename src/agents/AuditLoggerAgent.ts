import { LLMInteraction, AgentAction } from '../types';

export class AuditLoggerAgent {
  name = 'AuditLoggerAgent';
  type = 'audit' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    const details =
      interaction.violations.length > 0
        ? `Audit logger recorded interaction with ${interaction.violations.length} violation(s)`
        : 'Audit logger recorded clean interaction with no violations';

    return [
      {
        agentName: this.name,
        action: 'log',
        details,
        timestamp: new Date(),
      },
    ];
  }
}
