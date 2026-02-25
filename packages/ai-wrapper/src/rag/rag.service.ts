import { embed, cosineSimilarity } from './embedding.service';
import { semanticSearch } from './semantic-search';
import { KnowledgeBaseRegistry } from './knowledge-base.registry';
import type { IdbService } from './idb.service';
import type { KnowledgeBase, SearchResult, StaticKnowledgeBase } from '../types';

const KB_RELEVANCE_THRESHOLD = 0.3;

export class RagService {
  private registry: KnowledgeBaseRegistry;

  constructor(
    initialKbs: KnowledgeBase[],
    private idb: IdbService,
    private defaultLimit: number = 5
  ) {
    this.registry = new KnowledgeBaseRegistry();
    for (const kb of initialKbs) {
      this.register(kb);
    }
  }

  register(kb: KnowledgeBase): void {
    this.registry.register(kb);
    // Index static KB documents into IDB
    if (kb.type === 'static') {
      this.indexStaticKb(kb).catch(err =>
        console.warn(`[ai-wrapper] Failed to index KB "${kb.id}":`, err)
      );
    }
  }

  private async indexStaticKb(kb: StaticKnowledgeBase): Promise<void> {
    for (const doc of kb.documents) {
      const existing = await this.idb.getEmbeddingsByKb(kb.id);
      if (existing.some(r => r.docId === doc.id)) continue; // already indexed
      const embedding = await embed(doc.content);
      await this.idb.upsertEmbedding({
        id: `${kb.id}::${doc.id}`,
        kbId: kb.id,
        docId: doc.id,
        content: doc.content,
        embedding,
        metadata: doc.metadata,
        indexedAt: Date.now(),
      });
    }
  }

  async retrieve(
    query: string,
    limit: number = this.defaultLimit,
    kbIdHint?: string
  ): Promise<SearchResult[]> {
    const kbs = kbIdHint
      ? [this.registry.get(kbIdHint)].filter(Boolean) as KnowledgeBase[]
      : this.registry.getAll();

    if (kbs.length === 0) return [];

    // Score KB relevance by description embedding similarity
    const queryEmbedding = await embed(query);
    const kbsWithScore = await Promise.all(
      kbs.map(async kb => {
        const descEmb = await embed(kb.description);
        return { kb, score: cosineSimilarity(queryEmbedding, descEmb) };
      })
    );

    const relevantKbs = kbsWithScore
      .filter(({ score }) => score >= KB_RELEVANCE_THRESHOLD)
      .sort((a, b) => b.score - a.score);

    // If nothing passes threshold, use top-1 anyway
    const toQuery = relevantKbs.length > 0 ? relevantKbs : kbsWithScore.slice(0, 1);

    const allResults = await Promise.all(
      toQuery.map(async ({ kb }) => {
        if (kb.type === 'dynamic') {
          return kb.search(query, limit);
        }
        return semanticSearch(query, kb.id, this.idb, limit);
      })
    );

    // Merge + deduplicate by id, keeping highest score
    const merged = new Map<string, SearchResult>();
    for (const results of allResults) {
      for (const r of results) {
        const existing = merged.get(r.id);
        if (!existing || r.score > existing.score) {
          merged.set(r.id, r);
        }
      }
    }

    return Array.from(merged.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}
