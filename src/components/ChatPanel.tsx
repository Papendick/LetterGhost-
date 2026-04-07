'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import type { ChatMessage } from '@/types'
import PixelButton from './ui/PixelButton'

interface ChatPanelProps {
  isOpen: boolean
  onClose: () => void
  noteId?: string
}

export default function ChatPanel({ isOpen, onClose, noteId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          noteId,
        }),
      })

      if (!res.ok) throw new Error('Chat request failed')

      const data = (await res.json()) as { content: string }
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch (e) {
      console.error('Chat error:', e)
      const errMsg: ChatMessage = {
        role: 'assistant',
        content: '**Error:** Could not connect to AI. Check your LLM provider configuration in `.env`.',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errMsg])
    } finally {
      setLoading(false)
    }
  }, [input, loading, messages, noteId])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
    if (e.key === 'Escape') onClose()
  }

  const clearChat = () => setMessages([])

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] z-50 flex flex-col bg-bg-secondary border-l-2 border-pixel-border animate-slide-in shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b-2 border-pixel-border flex-shrink-0 bg-bg-tertiary">
        <span className="text-xl">👻</span>
        <div className="flex-1">
          <h2 className="font-pixel text-[10px] text-accent-purple glow-purple">AI GHOST</h2>
          <p className="font-mono text-[10px] text-text-dim">
            {noteId ? 'CHATTING WITH THIS NOTE' : 'SEARCHING ALL NOTES (RAG)'}
          </p>
        </div>
        <PixelButton variant="ghost" size="sm" onClick={clearChat} title="Clear chat">
          CLR
        </PixelButton>
        <PixelButton variant="ghost" size="sm" onClick={onClose} title="Close (Esc)">
          ✕
        </PixelButton>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">👻</p>
            <p className="font-pixel text-[8px] text-text-dim mb-2">
              GHOST IS READY
            </p>
            <p className="font-mono text-xs text-text-dim">
              {noteId
                ? 'Ask me anything about this note.'
                : 'Ask me anything. I\'ll search your notes to answer.'}
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <span className="font-pixel text-[7px] text-text-dim">
              {msg.role === 'user' ? 'YOU' : 'GHOST'}
            </span>
            <div
              className={`max-w-[85%] px-3 py-2 border-2 text-sm font-mono leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-bg-primary border-accent-green text-text-primary'
                  : 'bg-bg-primary border-accent-purple text-text-primary'
              }`}
            >
              {msg.role === 'assistant' ? (
                <div className="prose-pixel text-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2">
            <div className="px-3 py-2 border-2 border-accent-purple bg-bg-primary">
              <span className="font-pixel text-[8px] text-accent-purple animate-blink">
                GHOST IS THINKING...
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t-2 border-pixel-border flex-shrink-0 bg-bg-tertiary">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Ghost... (Enter to send, Shift+Enter for newline)"
            disabled={loading}
            rows={2}
            className="flex-1 pixel-input resize-none text-xs leading-relaxed"
          />
          <PixelButton
            variant="purple"
            size="md"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="self-end"
          >
            SEND
          </PixelButton>
        </div>
        <p className="font-pixel text-[7px] text-text-dim mt-2">
          POWERED BY {(process.env.NEXT_PUBLIC_LLM_PROVIDER ?? 'AI').toUpperCase()}
        </p>
      </div>
    </div>
  )
}
