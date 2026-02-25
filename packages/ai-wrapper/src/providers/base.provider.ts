import type { LlmProvider, LlmMessage, LlmResponse, LlmCallOptions } from '../types';

export abstract class BaseProvider implements LlmProvider {
  abstract readonly name: string;
  abstract readonly model: string;

  abstract chat(messages: LlmMessage[], options?: LlmCallOptions): Promise<LlmResponse>;
  abstract chatStream(
    messages: LlmMessage[],
    onChunk: (chunk: string) => void,
    options?: LlmCallOptions
  ): Promise<void>;
  abstract isAvailable(): Promise<boolean>;

  protected async fetchWithRetry(
    url: string,
    init: RequestInit,
    retries = 2
  ): Promise<Response> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(url, init);
        if (!res.ok) {
          const body = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status}: ${body}`);
        }
        return res;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, 300 * Math.pow(2, attempt)));
        }
      }
    }
    throw lastError;
  }

  protected safeJsonParse<T>(text: string): T | null {
    // Strip markdown code fences if present
    const cleaned = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      // Try to extract first JSON object/array
      const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (match) {
        try {
          return JSON.parse(match[1]) as T;
        } catch {
          return null;
        }
      }
      return null;
    }
  }
}
