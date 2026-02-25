/** Generates text embeddings using window.ai (Chrome 127+) or a lazy-loaded ONNX fallback. */

type EmbeddingPipeline = {
  (texts: string[], options: { pooling: string; normalize: boolean }): Promise<{ data: Float32Array }>;
};

let pipeline: EmbeddingPipeline | null = null;
let pipelineLoading: Promise<EmbeddingPipeline> | null = null;

async function loadPipeline(): Promise<EmbeddingPipeline> {
  if (pipeline) return pipeline;
  if (pipelineLoading) return pipelineLoading;

  pipelineLoading = (async () => {
    // Dynamic import — only bundled if this code path is actually reached
    const { pipeline: createPipeline } = await import('@xenova/transformers');
    const p = await createPipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    pipeline = p as unknown as EmbeddingPipeline;
    return pipeline;
  })();

  return pipelineLoading;
}

export async function embed(text: string): Promise<number[]> {
  // Prefer browser's built-in AI if available (Chrome 127+ with Origin Trial)
  if (typeof window !== 'undefined' && 'ai' in window) {
    try {
      const ai = (window as unknown as { ai: { canCreateTextSession?: () => Promise<string> } }).ai;
      if (typeof ai.canCreateTextSession === 'function') {
        // window.ai does not expose embeddings API widely yet; fall through
      }
    } catch {
      // fall through to ONNX
    }
  }

  const embed = await loadPipeline();
  const output = await embed([text], { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
