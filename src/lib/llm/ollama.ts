import type { LLMProvider, Message } from './types'

interface OllamaChatResponse {
  message: { role: string; content: string }
  done: boolean
}

interface OllamaEmbedResponse {
  embedding: number[]
}

export class OllamaProvider implements LLMProvider {
  private baseUrl: string
  private model: string
  private embeddingModel: string

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
    this.model = process.env.OLLAMA_MODEL ?? 'llama3.2'
    this.embeddingModel = process.env.OLLAMA_EMBEDDING_MODEL ?? 'nomic-embed-text'
  }

  async chat(messages: Message[], systemPrompt?: string): Promise<string> {
    const allMessages: Message[] = []

    if (systemPrompt) {
      allMessages.push({ role: 'system', content: systemPrompt })
    }

    allMessages.push(...messages.filter((m) => m.role !== 'system'))

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        messages: allMessages,
        stream: false,
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama chat error: ${response.status} ${response.statusText}`)
    }

    const data = (await response.json()) as OllamaChatResponse
    return data.message?.content ?? ''
  }

  async embed(text: string): Promise<number[]> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.embeddingModel,
        prompt: text,
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama embed error: ${response.status} ${response.statusText}`)
    }

    const data = (await response.json()) as OllamaEmbedResponse
    return data.embedding
  }
}
