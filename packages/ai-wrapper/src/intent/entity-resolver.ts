import type { RagService } from '../rag/rag.service';
import type { QueryIntent } from '../types';

export class EntityResolver {
  constructor(private ragService: RagService) {}

  async resolve(rawIntent: QueryIntent): Promise<QueryIntent> {
    const intent: QueryIntent = { ...rawIntent };

    if (intent.instrument?.raw) {
      const results = await this.ragService.retrieve(intent.instrument.raw, 3);
      if (results.length > 0) {
        intent.instrument = {
          ...intent.instrument,
          resolved: results[0].metadata ?? results[0].content,
          resolvedVia: 'rag',
          confidence: Math.max(intent.instrument.confidence, results[0].score),
        };
      }
    }

    if (intent.extraEntities) {
      const resolved: QueryIntent['extraEntities'] = {};
      for (const [key, entity] of Object.entries(intent.extraEntities)) {
        const results = await this.ragService.retrieve(entity.raw, 3);
        if (results.length > 0) {
          resolved[key] = {
            ...entity,
            resolved: results[0].metadata ?? results[0].content,
            resolvedVia: 'rag',
            confidence: Math.max(entity.confidence, results[0].score),
          };
        } else {
          resolved[key] = entity;
        }
      }
      intent.extraEntities = resolved;
    }

    return intent;
  }
}
