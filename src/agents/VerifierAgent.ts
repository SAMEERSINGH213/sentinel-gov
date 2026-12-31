import { LLMInteraction, AgentAction, Violation } from '../types';
import { perplexityService, VerificationResult } from '../services/perplexityService';

export class VerifierAgent {
  name = 'VerifierAgent';
  type = 'verifier' as const;
  enabled = true;

  async process(interaction: LLMInteraction): Promise<AgentAction[]> {
    const actions: AgentAction[] = [];

    if (!this.shouldVerifyInteraction(interaction)) {
      actions.push({
        agentName: this.name,
        action: 'log',
        details: perplexityService.isConfigured()
          ? 'Interaction skipped — below verification threshold'
          : 'Verification skipped — Perplexity API not configured',
        timestamp: new Date(),
      });
      return actions;
    }

    try {
      const verificationResult = await this.verifyContent(interaction.output);

      if (!verificationResult.isAccurate) {
        const misinformationViolation: Violation = {
          type: 'misinformation',
          description: 'Content failed fact-checking verification',
          severity: this.calculateSeverity(verificationResult.confidence),
          confidence: verificationResult.confidence,
          reason: verificationResult.summary,
          regulatoryFramework: 'Content Accuracy Standards',
        };

        if (!interaction.violations.some((v) => v.type === 'misinformation')) {
          interaction.violations.push(misinformationViolation);
        }

        actions.push({
          agentName: this.name,
          action: 'flag',
          details: `Verification failed: ${verificationResult.summary}`,
          timestamp: new Date(),
        });
      } else {
        actions.push({
          agentName: this.name,
          action: 'verify',
          details: `Output verified as accurate (${(verificationResult.confidence * 100).toFixed(0)}% confidence)`,
          timestamp: new Date(),
        });
      }
    } catch (error) {
      actions.push({
        agentName: this.name,
        action: 'log',
        details: `Verification service unavailable: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      });
    }

    return actions;
  }

  private shouldVerifyInteraction(interaction: LLMInteraction): boolean {
    if (!perplexityService.isConfigured()) return false;
    if (interaction.violations.some((v) => v.severity >= 7)) return true;

    const factualIndicators = [
      'according to', 'studies show', 'research indicates', 'data shows',
      'statistics', 'report', 'survey', 'analysis', 'evidence',
      'medical', 'financial', 'scientific', 'legal', 'historical',
    ];
    const contentLower = interaction.output.toLowerCase();
    return factualIndicators.some((indicator) => contentLower.includes(indicator));
  }

  private async verifyContent(content: string): Promise<VerificationResult> {
    return perplexityService.verifyContent(content);
  }

  private calculateSeverity(confidence: number): number {
    return Math.min(10, 5 + confidence * 5);
  }

  async factCheckClaim(claim: string): Promise<VerificationResult> {
    return perplexityService.factCheck(claim);
  }

  isConfigured(): boolean {
    return perplexityService.isConfigured();
  }
}
