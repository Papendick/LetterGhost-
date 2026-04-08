import { QdrantClient } from '@qdrant/js-client-rest'

let _client: QdrantClient | null = null

export function getQdrantClient(): QdrantClient {
  if (_client) return _client

  _client = new QdrantClient({
    url: process.env.QDRANT_URL ?? 'http://localhost:6333',
  })

  return _client
}

export const COLLECTION_NAME = process.env.QDRANT_COLLECTION ?? 'notes'
export const VECTOR_SIZE = parseInt(process.env.QDRANT_VECTOR_SIZE ?? '1536', 10)
