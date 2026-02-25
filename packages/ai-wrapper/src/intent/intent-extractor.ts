import { buildSystemPrompt } from './system-prompts';
import type { LlmProvider, SearchResult, ConversationMessage, QueryIntent, AiWrapperConfig, LlmMessage, FollowUp } from '../types';

interface RawLlmIntent {
  type: string;
  instrument?: { raw: string; confidence: number } | null;
  metric?: string | null;
  dateRange?: null;
  extraEntities?: Record<string, { raw: string; confidence: number }>;
  rawQuery: string;
  confidence: number;
}

interface LlmIntentResponse {
  intent: RawLlmIntent;
  message: string;
  followUps: Array<{ label: string; query: string }>;
}

const VALID_INTENT_TYPES = new Set([
  'query_metric',
  'compare_instruments',
  'list_instruments',
  'explain_concept',
  'unknown',
]);

export class IntentExtractor {
  constructor(
    private provider: LlmProvider,
    private config: Pick<AiWrapperConfig, 'systemPromptSuffix' | 'contextWindowMessages'>
  ) {}

  async extract(
    userInput: string,
    retrievedContext: SearchResult[],
    conversationHistory: ConversationMessage[]
  ): Promise<{ rawIntent: QueryIntent; message: string; followUps: FollowUp[] }> {
    const ragContext = retrievedContext
      .map((r, i) => `[${i + 1}] ${r.content}`)
      .join('\n');

    const systemPrompt = buildSystemPrompt(ragContext, this.config.systemPromptSuffix);

    const maxHistory = this.config.contextWindowMessages ?? 10;
    const recentHistory = conversationHistory.slice(-maxHistory);
    const historyMessages: LlmMessage[] = recentHistory.map(m => ({
      role: m.role,
      content: m.content,
    }));

    const messages: LlmMessage[] = [
      { role: 'system', content: systemPrompt },
      ...historyMessages,
      { role: 'user', content: userInput },
    ];

    const response = await this.provider.chat(messages, {
      maxTokens: 1024,
      responseSchema: { type: 'object' }, // hint for providers that support it
    });

    return this.parseResponse(response.content, userInput);
  }

  private parseResponse(
    content: string,
    rawQuery: string
  ): { rawIntent: QueryIntent; message: string; followUps: FollowUp[] } {
    // Try to extract JSON from the response
    const cleaned = content.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    let parsed: LlmIntentResponse | null = null;

    try {
      parsed = JSON.parse(cleaned) as LlmIntentResponse;
    } catch {
      const match = cleaned.match(/(\{[\s\S]*\})/);
      if (match) {
        try {
          parsed = JSON.parse(match[1]) as LlmIntentResponse;
        } catch {
          // fall through to default
        }
      }
    }

    if (!parsed) {
      return {
        rawIntent: {
          type: 'unknown',
          rawQuery,
          confidence: 0,
        },
        message: content || 'I could not understand your query. Please try rephrasing.',
        followUps: [],
      };
    }

    const intentType = VALID_INTENT_TYPES.has(parsed.intent?.type)
      ? (parsed.intent.type as QueryIntent['type'])
      : 'unknown';

    const rawIntent: QueryIntent = {
      type: intentType,
      rawQuery: parsed.intent?.rawQuery ?? rawQuery,
      confidence: Number(parsed.intent?.confidence ?? 0),
      metric: parsed.intent?.metric ?? undefined,
      dateRange: null,
    };

    if (parsed.intent?.instrument?.raw) {
      rawIntent.instrument = {
        raw: parsed.intent.instrument.raw,
        confidence: Number(parsed.intent.instrument.confidence ?? 0.5),
      };
    }

    if (parsed.intent?.extraEntities) {
      rawIntent.extraEntities = {};
      for (const [key, val] of Object.entries(parsed.intent.extraEntities)) {
        if (val?.raw) {
          rawIntent.extraEntities[key] = {
            raw: val.raw,
            confidence: Number(val.confidence ?? 0.5),
          };
        }
      }
    }

    const followUps: FollowUp[] = (parsed.followUps ?? [])
      .filter(f => f?.label && f?.query)
      .map(f => ({ label: f.label, query: f.query }));

    return {
      rawIntent,
      message: parsed.message ?? '',
      followUps,
    };
  }
}
