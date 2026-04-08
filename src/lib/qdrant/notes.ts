import type { SearchResult } from '@/types'
import { getQdrantClient, COLLECTION_NAME, VECTOR_SIZE } from './client'

async function ensureCollection(): Promise<void> {
  const client = getQdrantClient()
  try {
    await client.getCollection(COLLECTION_NAME)
  } catch {
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        size: VECTOR_SIZE,
        distance: 'Cosine',
      },
    })
  }
}

export async function upsertNoteVector(
  id: string,
  vector: number[],
  payload: { title: string; excerpt: string; createdAt: string; updatedAt: string }
): Promise<void> {
  await ensureCollection()
  const client = getQdrantClient()

  await client.upsert(COLLECTION_NAME, {
    wait: true,
    points: [
      {
        id,
        vector,
        payload,
      },
    ],
  })
}

export async function deleteNoteVector(id: string): Promise<void> {
  const client = getQdrantClient()
  try {
    await client.delete(COLLECTION_NAME, {
      wait: true,
      points: [id],
    })
  } catch {
    // Collection may not exist yet — that's fine
  }
}

export async function searchNotes(queryVector: number[], limit = 5): Promise<SearchResult[]> {
  await ensureCollection()
  const client = getQdrantClient()

  const results = await client.search(COLLECTION_NAME, {
    vector: queryVector,
    limit,
    with_payload: true,
  })

  return results.map((r) => ({
    note: {
      id: String(r.id),
      title: (r.payload?.title as string) ?? '',
      excerpt: (r.payload?.excerpt as string) ?? '',
      createdAt: (r.payload?.createdAt as string) ?? '',
      updatedAt: (r.payload?.updatedAt as string) ?? '',
    },
    score: r.score,
  }))
}
