'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Note } from '@/types'
import PixelButton from './ui/PixelButton'

interface NoteEditorProps {
  noteId: string | null
  onSaved: () => void
  onDelete: (id: string) => void
  onOpenChat: (noteId?: string) => void
}

type ViewMode = 'edit' | 'preview' | 'split'

export default function NoteEditor({ noteId, onSaved, onDelete, onOpenChat }: NoteEditorProps) {
  const [note, setNote] = useState<Note | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('edit')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchNote = useCallback(async (id: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/notes/${id}`)
      if (!res.ok) throw new Error('Not found')
      const data = (await res.json()) as Note
      setNote(data)
      setTitle(data.title)
      setContent(data.content)
      setDirty(false)
    } catch (e) {
      console.error('Failed to fetch note', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (noteId) {
      fetchNote(noteId)
    } else {
      setNote(null)
      setTitle('')
      setContent('')
      setDirty(false)
    }
  }, [noteId, fetchNote])

  const save = useCallback(async () => {
    setSaving(true)
    try {
      if (noteId && note) {
        await fetch(`/api/notes/${noteId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content }),
        })
      }
      setDirty(false)
      onSaved()
    } catch (e) {
      console.error('Failed to save', e)
    } finally {
      setSaving(false)
    }
  }, [noteId, note, title, content, onSaved])

  // Auto-save after 1.5s of inactivity
  useEffect(() => {
    if (!dirty || !noteId) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(save, 1500)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [dirty, noteId, save])

  const handleTitleChange = (v: string) => {
    setTitle(v)
    setDirty(true)
  }

  const handleContentChange = (v: string) => {
    setContent(v)
    setDirty(true)
  }

  const handleDelete = async () => {
    if (!noteId || !confirm('Delete this note? This cannot be undone.')) return
    await fetch(`/api/notes/${noteId}`, { method: 'DELETE' })
    onDelete(noteId)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      save()
    }
  }

  if (!noteId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 bg-bg-primary p-8">
        <div className="text-center">
          <p className="text-6xl mb-6">👻</p>
          <h2 className="font-pixel text-lg text-accent-green glow-green mb-4">LETTERGHOST</h2>
          <p className="font-mono text-sm text-text-dim mb-2">
            Your AI-powered second brain.
          </p>
          <p className="font-pixel text-[8px] text-text-dim">
            SELECT A NOTE OR CREATE A NEW ONE
          </p>
        </div>
        <div className="pixel-card p-4 max-w-sm w-full">
          <p className="font-pixel text-[8px] text-text-dim mb-3">SHORTCUTS</p>
          <div className="space-y-2 font-mono text-xs text-text-dim">
            <div className="flex justify-between">
              <span>Ctrl+S</span><span className="text-text-primary">Save note</span>
            </div>
            <div className="flex justify-between">
              <span>Ctrl+N</span><span className="text-text-primary">New note</span>
            </div>
            <div className="flex justify-between">
              <span>Ctrl+K</span><span className="text-text-primary">Open chat</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-bg-primary">
        <span className="font-pixel text-[10px] text-accent-green animate-blink">
          LOADING NOTE...
        </span>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-bg-primary" onKeyDown={handleKeyDown}>
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-3 border-b-2 border-pixel-border bg-bg-secondary flex-shrink-0">
        {/* View mode toggles */}
        <div className="flex border-2 border-pixel-border">
          {(['edit', 'split', 'preview'] as ViewMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className={`font-pixel text-[7px] px-3 py-1 transition-colors ${
                viewMode === m
                  ? 'bg-accent-green text-bg-primary'
                  : 'text-text-dim hover:text-text-primary'
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Status */}
        {saving && (
          <span className="font-pixel text-[7px] text-accent-orange animate-blink">SAVING...</span>
        )}
        {dirty && !saving && (
          <span className="font-pixel text-[7px] text-text-dim">UNSAVED</span>
        )}
        {!dirty && !saving && note && (
          <span className="font-pixel text-[7px] text-text-dim">SAVED</span>
        )}

        <PixelButton variant="purple" size="sm" onClick={() => onOpenChat(noteId)}>
          AI CHAT
        </PixelButton>

        <PixelButton variant="secondary" size="sm" onClick={save} disabled={!dirty}>
          SAVE
        </PixelButton>

        <PixelButton variant="danger" size="sm" onClick={handleDelete}>
          DEL
        </PixelButton>
      </div>

      {/* Title */}
      <div className="px-6 pt-5 pb-3 border-b border-pixel-border flex-shrink-0">
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="NOTE TITLE..."
          className="w-full bg-transparent font-pixel text-sm text-text-primary outline-none placeholder:text-text-dim"
          style={{ fontSize: '13px' }}
        />
      </div>

      {/* Editor / Preview */}
      <div className="flex-1 overflow-hidden flex">
        {(viewMode === 'edit' || viewMode === 'split') && (
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Start writing in Markdown..."
            className={`flex-1 bg-transparent font-mono text-sm text-text-primary outline-none resize-none p-6 leading-relaxed placeholder:text-text-dim
              ${viewMode === 'split' ? 'border-r-2 border-pixel-border' : ''}`}
          />
        )}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="flex-1 overflow-y-auto p-6 prose-pixel">
            <ReactMarkdown>{content || '*Nothing to preview yet.*'}</ReactMarkdown>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-2 border-t-2 border-pixel-border bg-bg-secondary flex items-center gap-4 flex-shrink-0">
        <span className="font-pixel text-[7px] text-text-dim">
          {content.length} CHARS
        </span>
        <span className="font-pixel text-[7px] text-text-dim">
          {content.split(/\s+/).filter(Boolean).length} WORDS
        </span>
        {note && (
          <span className="font-pixel text-[7px] text-text-dim ml-auto">
            UPDATED {new Date(note.updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  )
}
