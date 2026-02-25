import { BaseProvider } from './base.provider';
import type { AnthropicProviderConfig, LlmMessage, LlmResponse, LlmCallOptions } from '../types';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AnthropicResponse {
  content: Array<{ type: string; text: string }>;
  model: string;
  usage?: { input_tokens: number; output_tokens: number };
}

export class AnthropicProvider extends BaseProvider {
  readonly name = 'anthropic';
  readonly model: string;
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(private config: AnthropicProviderConfig) {
    super();
    this.model = config.model ?? 'claude-opus-4-6';
    this.baseUrl = config.baseUrl ?? 'https://api.anthropic.com';
    this.apiKey = config.apiKey;
  }

  private get headers(): Record<string, string> {
    return {
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    };
  }

  private toAnthropicMessages(messages: LlmMessage[]): {
    system?: string;
    messages: AnthropicMessage[];
  } {
    const systemMsgs = messages.filter(m => m.role === 'system');
    const conversationMsgs = messages.filter(m => m.role !== 'system');
    return {
      system: systemMsgs.map(m => m.content).join('\n\n') || undefined,
      messages: conversationMsgs.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    };
  }

  async chat(messages: LlmMessage[], options?: LlmCallOptions): Promise<LlmResponse> {
    const { system, messages: anthropicMsgs } = this.toAnthropicMessages(messages);
    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: options?.maxTokens ?? 1024,
      messages: anthropicMsgs,
    };
    if (system) body.system = system;

    const res = await this.fetchWithRetry(
      `${this.baseUrl}/v1/messages`,
      {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(body),
        signal: options?.signal,
      }
    );

    const data: AnthropicResponse = await res.json();
    const content = data.content.find(c => c.type === 'text')?.text ?? '';
    return {
      content,
      model: data.model,
      usage: data.usage
        ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
          }
        : undefined,
    };
  }

  async chatStream(
    messages: LlmMessage[],
    onChunk: (chunk: string) => void,
    options?: LlmCallOptions
  ): Promise<void> {
    const { system, messages: anthropicMsgs } = this.toAnthropicMessages(messages);
    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: options?.maxTokens ?? 1024,
      messages: anthropicMsgs,
      stream: true,
    };
    if (system) body.system = system;

    const res = await fetch(`${this.baseUrl}/v1/messages`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
      signal: options?.signal,
    });

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Anthropic stream error ${res.status}: ${errText}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          const text = parsed?.delta?.text ?? '';
          if (text) onChunk(text);
        } catch {
          // ignore malformed SSE lines
        }
      }
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/v1/models`, {
        headers: this.headers,
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
