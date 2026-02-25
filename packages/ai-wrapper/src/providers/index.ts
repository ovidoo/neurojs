import { AnthropicProvider } from './anthropic.provider';
import { OllamaProvider } from './ollama.provider';
import type { ProviderConfig, LlmProvider } from '../types';

export { AnthropicProvider } from './anthropic.provider';
export { OllamaProvider } from './ollama.provider';

export function createProvider(config: ProviderConfig): LlmProvider {
  switch (config.type) {
    case 'anthropic':
      return new AnthropicProvider(config);
    case 'ollama':
      return new OllamaProvider(config);
    default: {
      const _exhaustive: never = config;
      throw new Error(`Unknown provider type: ${(_exhaustive as ProviderConfig).type}`);
    }
  }
}
