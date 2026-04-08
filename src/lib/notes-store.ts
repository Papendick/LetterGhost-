import fs from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import type { Note, NoteMetadata } from '@/types'

const DATA_DIR = process.env.NOTES_DATA_DIR ?? path.join(process.cwd(), 'data', 'notes')

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

function notePath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`)
}

function excerpt(content: string, maxLength = 200): string {
  const stripped = content.replace(/[#*`_~\[\]]/g, '').trim()
  return stripped.length > maxLength ? stripped.slice(0, maxLength) + '…' : stripped
}

function toMetadata(note: Note): NoteMetadata {
  return {
    id: note.id,
    title: note.title,
    excerpt: excerpt(note.content),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
    tags: note.tags,
  }
}

export async function listNotes(): Promise<NoteMetadata[]> {
  await ensureDataDir()
  let files: string[]
  try {
    files = await fs.readdir(DATA_DIR)
  } catch {
    return []
  }

  const notes: NoteMetadata[] = []
  for (const file of files.filter((f) => f.endsWith('.json'))) {
    try {
      const raw = await fs.readFile(path.join(DATA_DIR, file), 'utf-8')
      const note = JSON.parse(raw) as Note
      notes.push(toMetadata(note))
    } catch {
      // Skip corrupt files
    }
  }

  return notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getNote(id: string): Promise<Note | null> {
  try {
    const raw = await fs.readFile(notePath(id), 'utf-8')
    return JSON.parse(raw) as Note
  } catch {
    return null
  }
}

export async function createNote(title: string, content: string, tags?: string[]): Promise<Note> {
  await ensureDataDir()
  const now = new Date().toISOString()
  const note: Note = {
    id: uuidv4(),
    title: title.trim() || 'Untitled',
    content,
    createdAt: now,
    updatedAt: now,
    tags,
  }

  await fs.writeFile(notePath(note.id), JSON.stringify(note, null, 2), 'utf-8')
  return note
}

export async function updateNote(
  id: string,
  updates: Partial<Pick<Note, 'title' | 'content' | 'tags'>>
): Promise<Note | null> {
  const note = await getNote(id)
  if (!note) return null

  const updated: Note = {
    ...note,
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  await fs.writeFile(notePath(id), JSON.stringify(updated, null, 2), 'utf-8')
  return updated
}

export async function deleteNote(id: string): Promise<boolean> {
  try {
    await fs.unlink(notePath(id))
    return true
  } catch {
    return false
  }
}

export { toMetadata, excerpt }
