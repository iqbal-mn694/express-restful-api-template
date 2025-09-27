const { z, coerce } = require('zod');

const MessageSchema = z.object({
  sender: z.enum(['user', 'ai']),
  content: z.string()
});

const ChatBodySchema = z.object({
  messages: z.array(MessageSchema).nonempty({
    message: 'Array messages tidak boleh kosong'
  }),
  chat_session_id: z.coerce.number().positive({
    error: 'chat_session_id harus positif'
  }),
});

module.exports = { ChatBodySchema }