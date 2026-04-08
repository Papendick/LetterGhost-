export interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface LLMProvider {
  /**
   * Send a chat completion request and return the full response text.
   */
  chat(messages: Message[], systemPrompt?: string): Promise<string>

  /**
   * Generate an embedding vector for the given text.
   */
  embed(text: string): Promise<number[]>
}

export type ProviderName = 'openai' | 'gemini' | 'ollama'
