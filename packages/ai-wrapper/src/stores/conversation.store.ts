import { makeObservable, observable, action, computed } from 'mobx';
import type { ConversationMessage, AiResponse, FollowUp } from '../types';

export class ConversationStore {
  messages: ConversationMessage[] = [];
  isStreaming = false;
  streamingContent = '';

  constructor() {
    makeObservable(this, {
      messages: observable,
      isStreaming: observable,
      streamingContent: observable,
      addMessage: action,
      setStreaming: action,
      appendStreamChunk: action,
      finalizeStream: action,
      clearHistory: action,
      lastResponse: computed,
      lastFollowUps: computed,
    });
  }

  addMessage(msg: ConversationMessage): void {
    this.messages.push(msg);
  }

  setStreaming(value: boolean): void {
    this.isStreaming = value;
    if (!value) this.streamingContent = '';
  }

  appendStreamChunk(chunk: string): void {
    this.streamingContent += chunk;
  }

  finalizeStream(assistantMessage: ConversationMessage): void {
    this.isStreaming = false;
    this.streamingContent = '';
    this.messages.push(assistantMessage);
  }

  clearHistory(): void {
    this.messages = [];
    this.isStreaming = false;
    this.streamingContent = '';
  }

  get lastResponse(): AiResponse | undefined {
    for (let i = this.messages.length - 1; i >= 0; i--) {
      if (this.messages[i].role === 'assistant') {
        return this.messages[i].response;
      }
    }
    return undefined;
  }

  get lastFollowUps(): FollowUp[] {
    return this.lastResponse?.followUps ?? [];
  }
}
