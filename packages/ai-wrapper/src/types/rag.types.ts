export interface SearchResult {
  id: string;
  content: string;
  /** relevance 0-1 */
  score: number;
  metadata?: Record<string, unknown>;
}

/** Consumer-provided dynamic knowledge base (large datasets, live search) */
export interface DynamicKnowledgeBase {
  id: string;
  name: string;
  /** LLM uses this to decide whether to query this KB */
  description: string;
  type: 'dynamic';
  search: (query: string, limit: number) => Promise<SearchResult[]>;
}

export interface StaticDocument {
  id: string;
  content: string;
  metadata?: Record<string, unknown>;
}

/** Static content — embedded into IndexedDB on first use */
export interface StaticKnowledgeBase {
  id: string;
  name: string;
  description: string;
  type: 'static';
  documents: StaticDocument[];
}

export type KnowledgeBase = DynamicKnowledgeBase | StaticKnowledgeBase;

/** Stored in IndexedDB `embeddings` object store */
export interface EmbeddingRecord {
  /** Composite key: `${kbId}::${docId}` */
  id: string;
  kbId: string;
  docId: string;
  content: string;
  embedding: number[];
  metadata?: Record<string, unknown>;
  indexedAt: number; // unix ms
}
