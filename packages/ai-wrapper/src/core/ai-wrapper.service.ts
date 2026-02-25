import { v4 as uuid } from 'uuid';
import { createProvider } from '../providers';
import { IdbService } from '../rag/idb.service';
import { RagService } from '../rag/rag.service';
import { IntentExtractor } from '../intent/intent-extractor';
import { EntityResolver } from '../intent/entity-resolver';
import { DefaultsEngine } from '../intent/defaults.engine';
import type {
  AiWrapperConfig,
  AiResponse,
  ConversationMessage,
  KnowledgeBase,
  LlmProvider,
} from '../types';

/**
 * Framework-agnostic orchestrator. No React or MobX imports.
 * Can be used in plain TypeScript, Node scripts, or as the engine behind
 * the React hooks / MobX stores.
 */
export class AiWrapperService {
  private provider: LlmProvider;
  private idb: IdbService;
  private ragService: RagService;
  private intentExtractor: IntentExtractor;
  private entityResolver: EntityResolver;
  private defaultsEngine: DefaultsEngine;
  private conversationHistory: ConversationMessage[] = [];
  private historyLoaded = false;
  private config: AiWrapperConfig;

  constructor(config: AiWrapperConfig) {
    this.config = config;
    this.provider = createProvider(config.provider);
    this.idb = new IdbService();
    this.ragService = new RagService(
      config.knowledgeBases ?? [],
      this.idb,
      config.ragResultLimit ?? 5
    );
    this.intentExtractor = new IntentExtractor(this.provider, {
      systemPromptSuffix: config.systemPromptSuffix,
      contextWindowMessages: config.contextWindowMessages,
    });
    this.entityResolver = new EntityResolver(this.ragService);
    this.defaultsEngine = new DefaultsEngine(config.defaultsStrategy);
  }

  registerKnowledgeBase(kb: KnowledgeBase): void {
    this.ragService.register(kb);
  }

  async query(
    userInput: string,
    onChunk?: (chunk: string) => void
  ): Promise<AiResponse> {
    // Lazy-load conversation history from IDB on first call
    if (!this.historyLoaded) {
      await this.loadHistory();
    }

    const start = Date.now();

    // Step 1: Retrieve relevant context from knowledge bases
    const retrievedContext = await this.ragService.retrieve(
      userInput,
      this.config.ragResultLimit ?? 5
    );

    // Step 2: Extract intent via LLM
    const { rawIntent, message, followUps } = await this.intentExtractor.extract(
      userInput,
      retrievedContext,
      this.conversationHistory
    );

    // Step 3: Resolve entities via RAG
    const intent = await this.entityResolver.resolve(rawIntent);

    // Step 4: Generate smart defaults for missing parameters
    const defaults = this.defaultsEngine.generate(intent);

    const response: AiResponse = {
      intent,
      defaults,
      followUps,
      message,
      retrievedContext,
      modelUsed: this.provider.model,
      durationMs: Date.now() - start,
    };

    // Step 5: Persist to in-memory + IDB history
    const userMsg: ConversationMessage = {
      id: uuid(),
      role: 'user',
      content: userInput,
      timestamp: Date.now(),
    };
    const assistantMsg: ConversationMessage = {
      id: uuid(),
      role: 'assistant',
      content: message,
      timestamp: Date.now(),
      response,
    };
    this.conversationHistory.push(userMsg, assistantMsg);
    await this.idb.saveMessages([userMsg, assistantMsg]);

    return response;
  }

  async updateDefault(key: string, value: unknown): Promise<void> {
    const last = this.conversationHistory.findLast(m => m.role === 'assistant');
    if (last?.response?.defaults) {
      const idx = last.response.defaults.findIndex(d => d.key === key);
      if (idx >= 0) {
        last.response.defaults[idx] = {
          ...last.response.defaults[idx],
          value,
          isUserModified: true,
        };
      }
    }
  }

  async loadHistory(): Promise<ConversationMessage[]> {
    const limit = (this.config.contextWindowMessages ?? 10) * 2;
    this.conversationHistory = await this.idb.loadMessages(limit);
    this.historyLoaded = true;
    return this.conversationHistory;
  }

  clearHistory(): void {
    this.conversationHistory = [];
    this.idb.clearMessages().catch(() => {});
  }

  getProvider(): LlmProvider {
    return this.provider;
  }
}
