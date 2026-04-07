import { GoogleGenerativeAI } from '@google/generative-ai'
import type { LLMProvider, Message } from './types'

export class GeminiProvider implements LLMProvider {
  private genAI: GoogleGenerativeAI
  private model: string
  private embeddingModel: string

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set')

    this.genAI = new GoogleGenerativeAI(apiKey)
    this.model = process.env.GEMINI_MODEL ?? 'gemini-1.5-flash'
    this.embeddingModel = process.env.GEMINI_EMBEDDING_MODEL ?? 'embedding-001'
  }

  async chat(messages: Message[], systemPrompt?: string): Promise<string> {
    const chatModel = this.genAI.getGenerativeModel({
      model: this.model,
      systemInstruction: systemPrompt,
    })

    // Gemini requires alternating user/model turns, starting with user
    const history: { role: string; parts: { text: string }[] }[] = []
    const allMessages = messages.filter((m) => m.role !== 'system')

    for (let i = 0; i < allMessages.length - 1; i++) {
      const msg = allMessages[i]
      history.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })
    }

    const lastMsg = allMessages[allMessages.length - 1]
    if (!lastMsg) return ''

    const chat = chatModel.startChat({ history })
    const result = await chat.sendMessage(lastMsg.content)
    return result.response.text()
  }

  async embed(text: string): Promise<number[]> {
    const embModel = this.genAI.getGenerativeModel({ model: this.embeddingModel })
    const result = await embModel.embedContent(text)
    return result.embedding.values
  }
}
