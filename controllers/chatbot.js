const { createLangchainStream, trashIdentification, createSimpleLangchain } = require("../utils/langchain/helpers");
const { storeChat, getChatHistory } = require("../services/chatbot.service");
const { ChatBodySchema } = require("../schemas/chatbot.schema");

exports.chatbot =  async(req, res) => {
  try {
    const validation = ChatBodySchema.safeParse(req.body);

    if(!validation.success) {
      console.error(validation.error)
      return res.status(400).json({ error: 'Messages dan chat_session_id wajib diisi' });
    } 

    const { messages, chat_session_id } = validation.data;
    const currentMessage = messages[messages.length - 1].content;

    await storeChat(chat_session_id, 'user', currentMessage);

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    const chatHistory = await getChatHistory(chat_session_id);
    const streamIterator = await createLangchainStream(chatHistory, currentMessage);

    let fullResponse = '';
    for await (const chunk of streamIterator) {
      const textChunk = chunk?.response ?? '';
      fullResponse += textChunk;
      res.write(textChunk);
    }

    await storeChat(chat_session_id, 'ai', fullResponse);

    res.end();
  } catch (error) {
    console.error('Chatbot Error: ',error);
    res.status(500).json({ error: 'Maaf terjadi kesalahan' })
  }
}

exports.visualSearch = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Mohon unggah foto sampah' });
    }

    const imageBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    const identificationResult = await trashIdentification(imageBuffer, mimeType);

    res.status(200).json({ waste_type: identificationResult})

  } catch (error) {
    console.error('Error to identify trash: ', error);
    res.status(500).json({ error: 'Maaf terjadi kesalahan' });
  }
}

exports.ecoTraceker = async (req, res) => {
  try {
    const wasteData = req.body;
    const result = await createSimpleLangchain(wasteData);

    res.status(200).json(result)
  } catch(error) {
    console.error('langchain Error: ',error);
    res.status(500).json({ error: 'Maaf terjadi kesalahan' })
  }
}