import { NextRequest, NextResponse } from 'next/server'
import { getLLMProvider } from '@/lib/llm/factory'
import { getEmbedding } from '@/lib/embeddings'
import { searchNotes } from '@/lib/qdrant/notes'
import { getNote } from '@/lib/notes-store'
import type { ChatMessage } from '@/types'
import type { Message } from '@/lib/llm/types'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages: ChatMessage[]
      noteId?: string
    }

    const { messages, noteId } = body

    if (!messages?.length) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 })
    }

    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    if (!lastUserMsg) {
      return NextResponse.json({ error: 'No user message found' }, { status: 400 })
    }

    let contextBlocks: string[] = []

    if (noteId) {
      // Single-note context
      const note = await getNote(noteId)
      if (note) {
        contextBlocks.push(`## Note: ${note.title}\n\n${note.content}`)
      }
    } else {
      // RAG: search across all notes
      const queryVector = await getEmbedding(lastUserMsg.content)
      if (queryVector) {
        const results = await searchNotes(queryVector, 5)
        for (const r of results) {
          const note = await getNote(r.note.id)
          if (note) {
            contextBlocks.push(`## ${note.title}\n\n${note.content.slice(0, 800)}`)
          }
        }
      }
    }

    const systemPrompt =
      contextBlocks.length > 0
        ? `You are LetterGhost, an AI assistant for a personal knowledge base. Answer the user's question based on the notes provided below. Be concise, insightful, and reference specific notes when relevant.

--- NOTES START ---
${contextBlocks.join('\n\n---\n\n')}
--- NOTES END ---

If the answer cannot be found in the notes, say so honestly and offer to help with general knowledge.`
        : `You are LetterGhost, an AI assistant for a personal knowledge base. No notes have been indexed yet. Help the user get started by suggesting what to write about.`

    const llmMessages: Message[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    const provider = getLLMProvider()
    const reply = await provider.chat(llmMessages, systemPrompt)

    return NextResponse.json({ content: reply })
  } catch (err) {
    console.error('[POST /api/chat]', err)
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 })
  }
}
