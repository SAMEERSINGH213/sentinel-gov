import { LLMInteraction, AgentAction } from '../types';

export class FeedbackAgent {
  name = 'FeedbackAgent';
  type = 'feedback' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    const details = interaction.userFeedback
      ? `User feedback collected: ${interaction.userFeedback.rating}${interaction.userFeedback.comment ? ' with comment' : ''}`
      : 'Feedback agent ready to collect reviewer input';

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
