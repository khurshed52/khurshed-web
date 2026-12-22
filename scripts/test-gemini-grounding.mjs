import fs from 'node:fs'
import { GoogleGenAI } from '@google/genai'

const values = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((line) => line && !line.startsWith('#') && line.includes('=')).map((line) => {
  const index = line.indexOf('=')
  return [line.slice(0, index), line.slice(index + 1).replace(/^['"]|['"]$/g, '')]
}))
const apiKey = values.GEMINI_API_KEY
const model = values.GEMINI_SEARCH_MODEL || values.GEMINI_MODEL
if (!apiKey || !model) throw new Error('Gemini key or model is missing')

try {
  const response = await new GoogleGenAI({ apiKey }).models.generateContent({
    model,
    contents: 'Find one currently open senior frontend or full-stack software vacancy in Dubai or Abu Dhabi. Return a concise factual sentence.',
    config: { tools: [{ googleSearch: {} }], temperature: 0, maxOutputTokens: 300 },
  })
  const candidate = response.candidates?.[0]
  const metadata = candidate?.groundingMetadata
  console.log(JSON.stringify({
    ok: true,
    model,
    textLength: response.text?.length ?? 0,
    finishReason: candidate?.finishReason ?? null,
    searchQueries: metadata?.webSearchQueries ?? [],
    citationCount: metadata?.groundingChunks?.length ?? 0,
    supportCount: metadata?.groundingSupports?.length ?? 0,
  }, null, 2))
} catch (error) {
  console.error(JSON.stringify({
    ok: false,
    model,
    name: error instanceof Error ? error.name : 'UnknownError',
    message: error instanceof Error ? error.message : String(error),
  }, null, 2))
  process.exitCode = 1
}
