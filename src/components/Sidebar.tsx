'use client'

import { useState, useEffect, useCallback } from 'react'
import clsx from 'clsx'
import type { NoteMetadata, SearchResult } from '@/types'
import PixelButton from './ui/PixelButton'

interface SidebarProps {
  selectedNoteId: string | null
  onSelectNote: (id: string) => void
  onNewNote: () => void
  refreshTrigger: number
}

export default function Sidebar({
  selectedNoteId,
  onSelectNote,
  onNewNote,
  refreshTrigger,
}: SidebarProps) {
  const [notes, setNotes] = useState<NoteMetadata[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notes')
      const data = (await res.json()) as NoteMetadata[]
      setNotes(data)
    } catch (e) {
      console.error('Failed to fetch notes', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes, refreshTrigger])

  const handleSearch = useCallback(async (q: string) => {
    setSearchQuery(q)
    if (!q.trim()) {
      setSearchResults(null)
      return
    }

    setSearching(true)
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, limit: 10 }),
      })
      const data = (await res.json()) as SearchResult[]
      setSearchResults(Array.isArray(data) ? data : null)
    } catch (e) {
      console.error('Search failed', e)
    } finally {
      setSearching(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) handleSearch(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, handleSearch])

  const displayNotes = searchResults
    ? searchResults.map((r) => r.note)
    : notes

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <aside className="w-72 flex-shrink-0 border-r-2 border-pixel-border bg-bg-secondary flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b-2 border-pixel-border">
        <div className="flex items-center justify-between mb-3">
          <span className="font-pixel text-[10px] text-accent-green glow-green tracking-wider">
            NOTES
          </span>
          <PixelButton
            variant="primary"
            size="sm"
            onClick={onNewNote}
            title="New note (Ctrl+N)"
          >
            + NEW
          </PixelButton>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH..."
            className="pixel-input w-full text-xs pr-8"
            style={{ fontSize: '11px' }}
          />
          {searching && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-accent-green animate-blink text-xs">
              ▓
            </span>
          )}
          {searchQuery && !searching && (
            <button
              onClick={() => { setSearchQuery(''); setSearchResults(null) }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-text-dim hover:text-text-primary text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {searchResults && (
          <p className="font-pixel text-[7px] text-text-dim mt-1">
            {searchResults.length} RESULT{searchResults.length !== 1 ? 'S' : ''}
          </p>
        )}
      </div>

      {/* Note List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-32 gap-2">
            <span className="font-pixel text-[8px] text-text-dim animate-blink">LOADING...</span>
          </div>
        ) : displayNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 p-4 text-center">
            <span className="text-3xl">👻</span>
            <p className="font-pixel text-[7px] text-text-dim leading-relaxed">
              {searchQuery ? 'NO RESULTS FOUND' : 'NO NOTES YET.\nCLICK + NEW TO START.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-pixel-border">
            {displayNotes.map((note) => (
              <li key={note.id}>
                <button
                  onClick={() => onSelectNote(note.id)}
                  className={clsx(
                    'w-full text-left px-4 py-3 transition-colors duration-75 hover:bg-bg-tertiary',
                    selectedNoteId === note.id
                      ? 'bg-bg-tertiary border-l-4 border-l-accent-green'
                      : 'border-l-4 border-l-transparent'
                  )}
                >
                  <p
                    className={clsx(
                      'font-pixel text-[9px] truncate mb-1',
                      selectedNoteId === note.id ? 'text-accent-green' : 'text-text-primary'
                    )}
                  >
                    {note.title}
                  </p>
                  <p className="text-[11px] text-text-dim truncate mb-1 font-mono">
                    {note.excerpt}
                  </p>
                  <p className="font-pixel text-[7px] text-text-dim">
                    {formatDate(note.updatedAt)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t-2 border-pixel-border">
        <p className="font-pixel text-[7px] text-text-dim text-center">
          {notes.length} NOTE{notes.length !== 1 ? 'S' : ''} STORED
        </p>
      </div>
    </aside>
  )
}
