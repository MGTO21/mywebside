const DEFAULT_MODEL_URL = process.env.AI_API_URL || 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2'
const API_KEY = process.env.AI_API_KEY
const MAX_TOKENS = parseInt(process.env.AI_MAX_TOKENS || '512', 10)

if (!API_KEY) {
  console.warn('[AI] لم يتم العثور على AI_API_KEY، سيتم تعطيل المساعد الذكي.')
}

const SYSTEM_PROMPT =
  'You are an Arabic-speaking helpful AI assistant that helps a professional full-stack developer named Mohammed. Provide concise, helpful answers in Modern Standard Arabic unless the user explicitly asks for another language. Be proactive and suggest improvements when appropriate.'

function buildPrompt(messages = []) {
  const conversation = messages
    .map((msg) => {
      const role = msg.role === 'user' ? 'المستخدم' : msg.role === 'assistant' ? 'المساعد' : 'النظام'
      return `${role}: ${msg.content}`
    })
    .join('\n')

  return `${SYSTEM_PROMPT}\n\n${conversation}\n\nالمساعد:`
}

async function generateAIResponse(messages) {
  if (!API_KEY) {
    return {
      success: false,
      message: 'خدمة الذكاء الاصطناعي غير مفعلة حالياً (مفتاح API مفقود).'
    }
  }

  const prompt = buildPrompt(messages)

  const response = await fetch(DEFAULT_MODEL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: MAX_TOKENS,
        temperature: 0.8,
        top_p: 0.9,
        return_full_text: false
      }
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('[AI] Error response:', errorText)
    return {
      success: false,
      message: 'تعذر الاتصال بخدمة الذكاء الاصطناعي الآن. حاول لاحقاً.'
    }
  }

  const data = await response.json()
  const output = Array.isArray(data) && data[0]?.generated_text ? data[0].generated_text.trim() : null

  if (!output) {
    console.warn('[AI] Unexpected response shape:', data)
    return {
      success: false,
      message: 'لم يتمكن المساعد من توليد استجابة مناسبة حالياً.'
    }
  }

  return {
    success: true,
    data: output
  }
}

module.exports = {
  generateAIResponse
}
