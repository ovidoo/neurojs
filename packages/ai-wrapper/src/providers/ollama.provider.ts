import { BaseProvider } from './base.provider';
import type { OllamaProviderConfig, LlmMessage, LlmResponse, LlmCallOptions } from '../types';

interface OllamaChatResponse {
  model: string;
  message: { role: string; content: string };
  done: boolean;
}

export class OllamaProvider extends BaseProvider {
  readonly name = 'ollama';
  readonly model: string;
  private readonly baseUrl: string;

  constructor(config: OllamaProviderConfig) {
    super();
    this.model = config.model;
    this.baseUrl = config.baseUrl ?? 'http://localhost:11434';
  }

  async chat(messages: LlmMessage[], options?: LlmCallOptions): Promise<LlmResponse> {
    const body: Record<string, unknown> = {
      model: this.model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      stream: false,
      options: {
        temperature: options?.temperature ?? 0.7,
        num_predict: options?.maxTokens ?? 1024,
      },
    };

    // Ollama supports native JSON format mode
    if (options?.responseSchema) {
      body.format = 'json';
    }

    const res = await this.fetchWithRetry(
      `${this.baseUrl}/api/chat`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: options?.signal,
      }
    );

    const data: OllamaChatResponse = await res.json();
    return {
      content: data.message.content,
      model: data.model,
    };
  }

  async chatStream(
    messages: LlmMessage[],
    onChunk: (chunk: string) => void,
    options?: LlmCallOptions
  ): Promise<void> {
    const body = {
      model: this.model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      stream: true,
      options: {
        temperature: options?.temperature ?? 0.7,
        num_predict: options?.maxTokens ?? 1024,
      },
    };

    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: options?.signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Ollama stream error ${res.status}`);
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
        if (!line.trim()) continue;
        try {
          const parsed: OllamaChatResponse = JSON.parse(line);
          if (parsed.message?.content) onChunk(parsed.message.content);
          if (parsed.done) return;
        } catch {
          // ignore
        }
      }
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(2000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
