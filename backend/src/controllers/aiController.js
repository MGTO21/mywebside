const { generateAIResponse } = require('../services/aiService')

exports.handleChat = async (req, res, next) => {
  try {
    const { messages, mode } = req.body

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: 'يجب تمرير محادثة صالحة.' })
    }

    // يمكن تخصيص النظام بناءً على الوضع المطلوب (مثلاً توليد وصف أو تحسين نص)
    const enhancedMessages = mode
      ? [
          {
            role: 'system',
            content: `الوضع الحالي: ${mode}`
          },
          ...messages
        ]
      : messages

    const response = await generateAIResponse(enhancedMessages)

    res.json(response)
  } catch (error) {
    next(error)
  }
}
