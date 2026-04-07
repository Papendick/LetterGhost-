import type { LLMProvider, ProviderName } from './types'

let _provider: LLMProvider | null = null

export function createLLMProvider(): LLMProvider {
  if (_provider) return _provider

  const name = (process.env.LLM_PROVIDER ?? 'openai') as ProviderName

  switch (name) {
    case 'openai': {
      const { OpenAIProvider } = require('./openai') as { OpenAIProvider: new () => LLMProvider }
      _provider = new OpenAIProvider()
      break
    }
    case 'gemini': {
      const { GeminiProvider } = require('./gemini') as { GeminiProvider: new () => LLMProvider }
      _provider = new GeminiProvider()
      break
    }
    case 'ollama': {
      const { OllamaProvider } = require('./ollama') as { OllamaProvider: new () => LLMProvider }
      _provider = new OllamaProvider()
      break
    }
    default:
      throw new Error(`Unknown LLM_PROVIDER: "${name}". Must be openai | gemini | ollama`)
  }

  return _provider
}

export function getLLMProvider(): LLMProvider {
  return createLLMProvider()
}
