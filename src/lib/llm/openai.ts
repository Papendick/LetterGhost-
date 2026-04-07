import OpenAI from 'openai'
import type { LLMProvider, Message } from './types'

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI
  private model: string
  private embeddingModel: string

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) throw new Error('OPENAI_API_KEY is not set')

    this.client = new OpenAI({ apiKey })
    this.model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini'
    this.embeddingModel = process.env.OPENAI_EMBEDDING_MODEL ?? 'text-embedding-3-small'
  }

  async chat(messages: Message[], systemPrompt?: string): Promise<string> {
    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = []

    if (systemPrompt) {
      openaiMessages.push({ role: 'system', content: systemPrompt })
    }

    for (const msg of messages) {
      if (msg.role === 'system') continue
      openaiMessages.push({ role: msg.role, content: msg.content })
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: openaiMessages,
    })

    return response.choices[0]?.message?.content ?? ''
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: text,
    })
    return response.data[0].embedding
  }
}
