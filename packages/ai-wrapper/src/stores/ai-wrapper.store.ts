import { runInAction } from 'mobx';
import { v4 as uuid } from 'uuid';
import { ConversationStore } from './conversation.store';
import { IntentStore } from './intent.store';
import { ProviderStore } from './provider.store';
import type { AiWrapperService } from '../core/ai-wrapper.service';

export class AiWrapperStore {
  readonly conversation: ConversationStore;
  readonly intent: IntentStore;
  readonly provider: ProviderStore;

  constructor(private service: AiWrapperService) {
    this.conversation = new ConversationStore();
    this.intent = new IntentStore();
    this.provider = new ProviderStore();

    // Reflect provider name
    this.provider.activeProviderName = service.getProvider().name;
  }

  async query(input: string): Promise<void> {
    runInAction(() => {
      this.provider.setStatus('loading');
      this.conversation.addMessage({
        id: uuid(),
        role: 'user',
        content: input,
        timestamp: Date.now(),
      });
    });

    try {
      const response = await this.service.query(input, chunk => {
        runInAction(() => {
          this.provider.setStatus('streaming');
          this.conversation.appendStreamChunk(chunk);
        });
      });

      runInAction(() => {
        this.intent.setIntent(response.intent, response.defaults);
        this.conversation.finalizeStream({
          id: uuid(),
          role: 'assistant',
          content: response.message,
          timestamp: Date.now(),
          response,
        });
        this.provider.setStatus('idle');
      });
    } catch (err) {
      runInAction(() => {
        this.provider.setError(err instanceof Error ? err.message : String(err));
      });
    }
  }

  async loadHistory(): Promise<void> {
    const msgs = await this.service.loadHistory();
    runInAction(() => {
      this.conversation.clearHistory();
      for (const msg of msgs) {
        this.conversation.addMessage(msg);
      }
      if (msgs.length > 0) {
        const lastAssistant = msgs.findLast(m => m.role === 'assistant');
        if (lastAssistant?.response) {
          this.intent.setIntent(
            lastAssistant.response.intent,
            lastAssistant.response.defaults
          );
        }
      }
    });
  }

  clearHistory(): void {
    this.service.clearHistory();
    runInAction(() => {
      this.conversation.clearHistory();
      this.intent.clearIntent();
    });
  }
}
