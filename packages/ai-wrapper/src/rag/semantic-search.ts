import { embed, cosineSimilarity } from './embedding.service';
import type { IdbService } from './idb.service';
import type { SearchResult } from '../types';

/**
 * Performs an in-process cosine similarity search over all embeddings
 * for a given knowledge base stored in IndexedDB.
 */
export async function semanticSearch(
  query: string,
  kbId: string,
  idb: IdbService,
  limit: number
): Promise<SearchResult[]> {
  const [queryEmbedding, records] = await Promise.all([
    embed(query),
    idb.getEmbeddingsByKb(kbId),
  ]);

  if (records.length === 0) return [];

  const scored = records.map(rec => ({
    id: rec.docId,
    content: rec.content,
    score: cosineSimilarity(queryEmbedding, rec.embedding),
    metadata: rec.metadata,
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
