import { getLLMProvider } from './llm/factory'

/**
 * Generate an embedding vector for the given text.
 * Returns null if embedding fails (e.g., no API key configured),
 * so the caller can gracefully skip vector indexing.
 */
export async function getEmbedding(text: string): Promise<number[] | null> {
  try {
    const provider = getLLMProvider()
    return await provider.embed(text)
  } catch (err) {
    console.warn('[embeddings] Failed to generate embedding:', err)
    return null
  }
}
