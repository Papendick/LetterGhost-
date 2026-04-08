import { NextRequest, NextResponse } from 'next/server'
import { getNote, updateNote, deleteNote, excerpt } from '@/lib/notes-store'
import { getEmbedding } from '@/lib/embeddings'
import { upsertNoteVector, deleteNoteVector } from '@/lib/qdrant/notes'

interface Params {
  params: { id: string }
}

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const note = await getNote(params.id)
    if (!note) return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    return NextResponse.json(note)
  } catch (err) {
    console.error('[GET /api/notes/:id]', err)
    return NextResponse.json({ error: 'Failed to get note' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const body = (await req.json()) as { title?: string; content?: string; tags?: string[] }
    const updated = await updateNote(params.id, body)
    if (!updated) return NextResponse.json({ error: 'Note not found' }, { status: 404 })

    // Re-index updated note
    const textToEmbed = `${updated.title}\n\n${updated.content}`
    getEmbedding(textToEmbed)
      .then((vector) => {
        if (vector) {
          return upsertNoteVector(updated.id, vector, {
            title: updated.title,
            excerpt: excerpt(updated.content),
            createdAt: updated.createdAt,
            updatedAt: updated.updatedAt,
          })
        }
      })
      .catch((e) => console.warn('[PUT /api/notes/:id] vector upsert failed:', e))

    return NextResponse.json(updated)
  } catch (err) {
    console.error('[PUT /api/notes/:id]', err)
    return NextResponse.json({ error: 'Failed to update note' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const deleted = await deleteNote(params.id)
    if (!deleted) return NextResponse.json({ error: 'Note not found' }, { status: 404 })

    deleteNoteVector(params.id).catch((e) =>
      console.warn('[DELETE /api/notes/:id] vector delete failed:', e)
    )

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/notes/:id]', err)
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 })
  }
}
