export type LlmRole = 'system' | 'user' | 'assistant';

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export interface LlmCallOptions {
  temperature?: number;
  maxTokens?: number;
  /** JSON Schema — provider will attempt to return JSON matching this schema */
  responseSchema?: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface LlmProvider {
  readonly name: string;
  readonly model: string;
  chat(messages: LlmMessage[], options?: LlmCallOptions): Promise<LlmResponse>;
  chatStream(
    messages: LlmMessage[],
    onChunk: (chunk: string) => void,
    options?: LlmCallOptions
  ): Promise<void>;
  isAvailable(): Promise<boolean>;
}

export interface AnthropicProviderConfig {
  type: 'anthropic';
  apiKey: string;
  /** default: 'claude-opus-4-6' */
  model?: string;
  /** for proxy usage */
  baseUrl?: string;
}

export interface OllamaProviderConfig {
  type: 'ollama';
  /** default: 'http://localhost:11434' */
  baseUrl?: string;
  model: string;
}

export type ProviderConfig = AnthropicProviderConfig | OllamaProviderConfig;
