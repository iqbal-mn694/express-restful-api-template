const supabase = require("../supabase/server");
const { encrypt, decrypt } = require("../utils/encryption.helper");

exports.getChatHistory = async (chat_session_id) => {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('sender, content')
    .eq('chat_session_id', chat_session_id)
    .order('created_at', { ascending: true })
  
  if(!data) {
    return []
  }

  if(error) {
    console.error('Error get chat history', error);
    throw new Error('Gagal mengambil chat history');
  }

  return data.map(message => ({
    ...message,
    content: decrypt(message.content)
  }));
}

exports.storeChat = async (chat_session_id, sender, content) => {
  const encryptedContent = encrypt(content);
  const { error } =  await supabase
    .from('chat_messages')
    .insert({
      chat_session_id: chat_session_id,
      sender: sender,
      content: encryptedContent
    });

  if (error) {
    console.error('error store chat', error);
    throw new Error('Gagal menyimpan chat')
  }
}

