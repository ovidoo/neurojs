import type { KnowledgeBase } from '../types';

export class KnowledgeBaseRegistry {
  private kbs = new Map<string, KnowledgeBase>();

  register(kb: KnowledgeBase): void {
    this.kbs.set(kb.id, kb);
  }

  unregister(id: string): void {
    this.kbs.delete(id);
  }

  get(id: string): KnowledgeBase | undefined {
    return this.kbs.get(id);
  }

  getAll(): KnowledgeBase[] {
    return Array.from(this.kbs.values());
  }
}
