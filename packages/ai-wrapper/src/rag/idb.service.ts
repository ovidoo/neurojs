import { openDB, type IDBPDatabase } from 'idb';
import type { EmbeddingRecord, ConversationMessage } from '../types';

const DB_NAME = 'ai-wrapper-v1';
const DB_VERSION = 1;

export class IdbService {
  private db: IDBPDatabase | null = null;

  async open(): Promise<IDBPDatabase> {
    if (this.db) return this.db;
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('embeddings')) {
          const store = db.createObjectStore('embeddings', { keyPath: 'id' });
          store.createIndex('by_kb', 'kbId');
        }
        if (!db.objectStoreNames.contains('conversations')) {
          db.createObjectStore('conversations', { keyPath: 'id' });
        }
      },
    });
    return this.db;
  }

  async upsertEmbedding(record: EmbeddingRecord): Promise<void> {
    const db = await this.open();
    await db.put('embeddings', record);
  }

  async getEmbeddingsByKb(kbId: string): Promise<EmbeddingRecord[]> {
    const db = await this.open();
    return db.getAllFromIndex('embeddings', 'by_kb', kbId);
  }

  async deleteEmbeddingsByKb(kbId: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction('embeddings', 'readwrite');
    const index = tx.store.index('by_kb');
    let cursor = await index.openCursor(kbId);
    while (cursor) {
      await cursor.delete();
      cursor = await cursor.continue();
    }
    await tx.done;
  }

  async saveMessages(msgs: ConversationMessage[]): Promise<void> {
    const db = await this.open();
    const tx = db.transaction('conversations', 'readwrite');
    for (const msg of msgs) {
      await tx.store.put(msg);
    }
    await tx.done;
  }

  async loadMessages(limit?: number): Promise<ConversationMessage[]> {
    const db = await this.open();
    const all = await db.getAll('conversations');
    // Sort by timestamp ascending
    all.sort((a, b) => (a as ConversationMessage).timestamp - (b as ConversationMessage).timestamp);
    const msgs = all as ConversationMessage[];
    return limit ? msgs.slice(-limit) : msgs;
  }

  async clearMessages(): Promise<void> {
    const db = await this.open();
    await db.clear('conversations');
  }
}
