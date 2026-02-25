// Framework-agnostic service
export { AiWrapperService } from './core/ai-wrapper.service';

// Types
export type {
  AiWrapperConfig,
  AiResponse,
  ConversationMessage,
  FollowUp,
  QueryIntent,
  DefaultParameter,
  DateRange,
  Entity,
  KnowledgeBase,
  DynamicKnowledgeBase,
  StaticKnowledgeBase,
  StaticDocument,
  SearchResult,
  EmbeddingRecord,
  LlmProvider,
  LlmMessage,
  LlmResponse,
  LlmCallOptions,
  ProviderConfig,
  AnthropicProviderConfig,
  OllamaProviderConfig,
  DefaultsStrategy,
} from './types';

// MobX stores
export { AiWrapperStore } from './stores/ai-wrapper.store';
export { ConversationStore } from './stores/conversation.store';
export { IntentStore } from './stores/intent.store';
export { ProviderStore } from './stores/provider.store';
export type { ProviderStatus } from './stores/provider.store';

// React context + hooks
export { AiWrapperProvider, AiWrapperContext } from './components/AiWrapperProvider';
export { useAiWrapper } from './hooks/use-ai-wrapper';
export { useConversation } from './hooks/use-conversation';
export { useIntent } from './hooks/use-intent';

// React components
export { ChatWidget } from './components/ChatWidget/ChatWidget';
export { MessageList } from './components/ChatWidget/MessageList';
export { MessageBubble } from './components/ChatWidget/MessageBubble';
export { ChatInput } from './components/ChatWidget/ChatInput';
export { IntentDisplay } from './components/IntentDisplay/IntentDisplay';
export { EntityTag } from './components/IntentDisplay/EntityTag';
export { ParameterChips } from './components/ParameterChips/ParameterChips';
export { ParameterChip } from './components/ParameterChips/ParameterChip';
