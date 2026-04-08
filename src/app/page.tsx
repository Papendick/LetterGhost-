'use client'

import { useState, useCallback, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import NoteEditor from '@/components/NoteEditor'
import ChatPanel from '@/components/ChatPanel'
import StatusBar from '@/components/StatusBar'
import PixelButton from '@/components/ui/PixelButton'
import type { NoteMetadata } from '@/types'

export default function Home() {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [selectedNote, setSelectedNote] = useState<NoteMetadata | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatNoteId, setChatNoteId] = useState<string | undefined>()
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [creating, setCreating] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const provider = process.env.NEXT_PUBLIC_LLM_PROVIDER ?? 'ai'

  const handleNewNote = useCallback(async () => {
    setCreating(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Note', content: '' }),
      })
      const note = (await res.json()) as { id: string }
      setSelectedNoteId(note.id)
      setRefreshTrigger((t) => t + 1)
    } catch (e) {
      console.error('Failed to create note', e)
    } finally {
      setCreating(false)
    }
  }, [])

  const handleSaved = useCallback(() => {
    setRefreshTrigger((t) => t + 1)
  }, [])

  const handleDelete = useCallback((id: string) => {
    setSelectedNoteId(null)
    setSelectedNote(null)
    setRefreshTrigger((t) => t + 1)
  }, [])

  const handleOpenChat = useCallback((noteId?: string) => {
    setChatNoteId(noteId)
    setChatOpen(true)
  }, [])

  const handleSelectNote = useCallback((id: string) => {
    setSelectedNoteId(id)
    setChatOpen(false)
  }, [])

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        handleNewNote()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        handleOpenChat(selectedNoteId ?? undefined)
      }
      if (e.key === 'Escape' && chatOpen) {
        setChatOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleNewNote, handleOpenChat, selectedNoteId, chatOpen])

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg-primary">
      {/* Top nav bar */}
      <header className="flex items-center gap-3 px-4 py-2 border-b-2 border-pixel-border bg-bg-secondary flex-shrink-0">
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="font-pixel text-[8px] text-text-dim hover:text-text-primary transition-colors px-2 py-1 border border-pixel-border"
          title="Toggle sidebar"
        >
          ☰
        </button>

        <h1 className="font-pixel text-[11px] text-accent-green glow-green tracking-wide">
          👻 LETTERGHOST
        </h1>

        <div className="flex-1" />

        <PixelButton
          variant="ghost"
          size="sm"
          onClick={handleNewNote}
          disabled={creating}
          title="New note (Ctrl+N)"
        >
          {creating ? '...' : '+ NOTE'}
        </PixelButton>

        <PixelButton
          variant="purple"
          size="sm"
          onClick={() => handleOpenChat(selectedNoteId ?? undefined)}
          title="Open AI chat (Ctrl+K)"
        >
          👻 GHOST
        </PixelButton>
      </header>

      {/* Main layout */}
      <main className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <Sidebar
            selectedNoteId={selectedNoteId}
            onSelectNote={handleSelectNote}
            onNewNote={handleNewNote}
            refreshTrigger={refreshTrigger}
          />
        )}

        <NoteEditor
          noteId={selectedNoteId}
          onSaved={handleSaved}
          onDelete={handleDelete}
          onOpenChat={handleOpenChat}
        />

        <ChatPanel
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          noteId={chatNoteId}
        />
      </main>

      {/* Status bar */}
      <StatusBar
        noteTitle={selectedNote?.title}
        provider={provider}
      />
    </div>
  )
}
