import { NextRequest, NextResponse } from 'next/server'
import { getEmbedding } from '@/lib/embeddings'
import { searchNotes } from '@/lib/qdrant/notes'
import { listNotes } from '@/lib/notes-store'
import type { SearchResult } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { query?: string; limit?: number }
    const { query = '', limit = 5 } = body

    if (!query.trim()) {
      return NextResponse.json([])
    }

    const vector = await getEmbedding(query)

    if (vector) {
      // Semantic search via Qdrant
      const results = await searchNotes(vector, limit)
      return NextResponse.json(results)
    }

    // Fallback: title-based search when embeddings are unavailable
    const allNotes = await listNotes()
    const q = query.toLowerCase()
    const fallback: SearchResult[] = allNotes
      .filter(
        (n) => n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)
      )
      .slice(0, limit)
      .map((note) => ({ note, score: 1 }))

    return NextResponse.json(fallback)
  } catch (err) {
    console.error('[POST /api/search]', err)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
