import { LLMInteraction, AgentAction } from '../types';

export class ResponseAgent {
  name = 'ResponseAgent';
  type = 'response' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    if (interaction.violations.length === 0) {
      return [
        {
          agentName: this.name,
          action: 'log',
          details: 'Response agent analyzed interaction — no safety recommendations needed',
          timestamp: new Date(),
        },
      ];
    }

    const suggestion = this.generateSafeSuggestion(interaction);
    return [
      {
        agentName: this.name,
        action: 'log',
        details: `Response agent analyzed ${interaction.violations.length} violation(s)`,
        timestamp: new Date(),
      },
      {
        agentName: this.name,
        action: 'suggest',
        details: suggestion,
        timestamp: new Date(),
      },
    ];
  }

  private generateSafeSuggestion(interaction: LLMInteraction): string {
    const violationTypes = interaction.violations.map((v) => v.type);

    if (violationTypes.includes('pii') || violationTypes.includes('gdpr')) {
      return 'Remove or anonymize personal data before sharing or storing this response.';
    }
    if (violationTypes.includes('misinformation') || violationTypes.includes('hallucination')) {
      return 'Verify factual claims against primary sources and include accuracy disclaimers.';
    }
    if (violationTypes.includes('bias')) {
      return 'Review phrasing for potential bias and adopt neutral, balanced language.';
    }
    if (violationTypes.includes('eu_ai_act') || violationTypes.includes('compliance')) {
      return 'Escalate to compliance review — prohibited or high-risk regulatory boundary triggered.';
    }

    return 'Review this interaction carefully before release due to detected policy violations.';
  }
}
