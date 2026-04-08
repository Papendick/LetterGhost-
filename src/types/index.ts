export interface Note {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
  tags?: string[]
}

export interface NoteMetadata {
  id: string
  title: string
  excerpt: string
  createdAt: string
  updatedAt: string
  tags?: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface SearchResult {
  note: NoteMetadata
  score: number
}

export interface ChatRequest {
  messages: ChatMessage[]
  noteId?: string
}

export interface ApiError {
  error: string
}
