import { NextRequest, NextResponse } from 'next/server'
import { listNotes, createNote, excerpt } from '@/lib/notes-store'
import { getEmbedding } from '@/lib/embeddings'
import { upsertNoteVector } from '@/lib/qdrant/notes'

export async function GET() {
  try {
    const notes = await listNotes()
    return NextResponse.json(notes)
  } catch (err) {
    console.error('[GET /api/notes]', err)
    return NextResponse.json({ error: 'Failed to list notes' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { title?: string; content?: string; tags?: string[] }
    const { title = 'Untitled', content = '', tags } = body

    const note = await createNote(title, content, tags)

    // Attempt vector indexing (non-blocking — failure doesn't break note creation)
    const textToEmbed = `${note.title}\n\n${note.content}`
    getEmbedding(textToEmbed)
      .then((vector) => {
        if (vector) {
          return upsertNoteVector(note.id, vector, {
            title: note.title,
            excerpt: excerpt(note.content),
            createdAt: note.createdAt,
            updatedAt: note.updatedAt,
          })
        }
      })
      .catch((e) => console.warn('[POST /api/notes] vector upsert failed:', e))

    return NextResponse.json(note, { status: 201 })
  } catch (err) {
    console.error('[POST /api/notes]', err)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}
