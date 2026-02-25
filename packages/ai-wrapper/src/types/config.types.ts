import type { ProviderConfig } from './llm.types';
import type { KnowledgeBase } from './rag.types';
import type { DefaultParameter, QueryIntent } from './intent.types';

export interface DefaultsStrategy {
  resolve: (key: string, intent: QueryIntent) => DefaultParameter | null;
}

export interface AiWrapperConfig {
  provider: ProviderConfig;
  knowledgeBases?: KnowledgeBase[];
  /** Override the built-in smart-defaults strategy */
  defaultsStrategy?: DefaultsStrategy;
  /** Appended to the built-in system prompt */
  systemPromptSuffix?: string;
  /** Max results per KB query. Default: 5 */
  ragResultLimit?: number;
  /** Max conversation messages kept in LLM context window. Default: 10 */
  contextWindowMessages?: number;
}
