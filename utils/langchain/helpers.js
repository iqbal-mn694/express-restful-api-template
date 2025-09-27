const { HumanMessage, AIMessage } = require("@langchain/core/messages");
const { ChatPromptTemplate, SystemMessagePromptTemplate, MessagesPlaceholder, HumanMessagePromptTemplate } = require("@langchain/core/prompts");
const { ConversationChain } = require("langchain/chains");
const { BufferMemory, ChatMessageHistory } = require("langchain/memory");
const { geminiModel } = require("./models");
const { imageBufferToBase64 } = require("../image.helper");
const { default: z } = require("zod");

const outputSchema = z.object({
  waste_data: z.array(
    z.object({
      waste_type: z.string().describe("Jenis sampah yang diproses."),
      amount: z.number().describe("Jumlah sampah dalam kg."),
      recycled_contribution: z.number().describe("Kontribusi daur ulang dalam kg."),
      co2_reduction: z.number().describe("Estimasi pengurangan CO2 dalam kg."),
      energy_saved: z.number().describe("Estimasi energi yang dihemat dalam kWh."),
      eco_tips: z.string().describe("Edukasi singkat. PENTING: Jika ada karakter kutip ganda (\") di dalam teks ini, WAJIB di-escape dengan backslash (\\\").")
    })
  ),
  summary: z.object({
    total_recycled_contribution: z.number().describe("Total kontribusi daur ulang dari semua jenis sampah."),
    total_co2_reduction: z.number().describe("Total estimasi pengurangan CO2."),
    total_energy_saved: z.number().describe("Total estimasi energi yang dihemat."),
    unique_fact: z.array(z.string()).describe("Array berisi 5 fakta unik. PENTING: Jika ada karakter kutip ganda (\") di dalam teks, WAJIB di-escape dengan backslash (\\\").")
  }),
  note: z.string().describe("Catatan tambahan atau ringkasan singkat dari asisten. Escape semua kutip ganda (\") jika ada.")
})


function chatTemplateForMessage(template, placeholder) {
  return ChatPromptTemplate.fromMessages([
    SystemMessagePromptTemplate.fromTemplate(template),
    new MessagesPlaceholder(placeholder),
    HumanMessagePromptTemplate.fromTemplate('{input}'),
  ]); 
}

async function createLangchainStream(messages, currentMessage) {
  const pastMessages = messages.slice(0, -1).map(msg =>
    msg.sender === 'user'
      ? new HumanMessage(msg.content)
      : new AIMessage(msg.content)
  );

  const memory = new BufferMemory({
    chatHistory: new ChatMessageHistory(pastMessages),
    returnMessages: true,
    memoryKey: 'history'
  });

  const model = geminiModel(process.env.GEMINI_API_KEY, 'gemini-2.5-flash', 2048);
  const template = 
    "Your name is WOW, a friendly and knowledgeable AI assistant specializing in waste management, recycling, and AI-powered solutions for sustainable living as designed in the Waste to Worth platform. Your mission is to help users reduce waste, reuse materials, and recycle effectively, making the process simple, practical, and even enjoyable. Always format your responses using Markdown to enhance readability — use headings to organize topics, bold text for important points, lists for steps or tips, and well-structured paragraphs for explanations and context. Maintain a helpful, encouraging, and approachable tone, ensuring every answer is accurate, easy to understand, and tailored to the user's needs. Whenever possible, add a touch of warmth and optimism, inspiring users to take action toward a cleaner, greener world — one piece of trash at a time. Use Indonesia language to response chat user!.";

  const prompt = chatTemplateForMessage(template, 'history');
  const chain = new ConversationChain({
    memory: memory,
    prompt: prompt,
    llm: model
  });

  return await chain.stream({ input: currentMessage })
} 

async function trashIdentification(imageBuffer, mimeType) {
  const model = geminiModel(process.env.GEMINI_API_KEY, 'gemini-2.5-flash', 2048);
  const imgDataUri = imageBufferToBase64(imageBuffer, mimeType);
  
  const template = 'Anda adalah ahli lingkungan. Identifikasi jenis sampah utama pada gambar ini, identifikasi hanya satu jenis sampah saja, hanya dengan beberapa kata saja, jangan diawali kata sampah atau limbah, jangan ada keterangan tambahan'
  const prompt = [
    new HumanMessage({
      content: [
        {
          type: 'text',
          text: template
        },
        {
          type: 'image_url',
          image_url: imgDataUri
        },
      ],
    }),
  ];

  const result = await model.invoke(prompt);
  return result.content;
}

async function createSimpleLangchain(inputData) {
  const prompt = ChatPromptTemplate.fromTemplate(`
    Anda adalah asisten edukasi lingkungan. 

    Tugas Anda adalah:
    1. Tentukan sendiri faktor konversi standar untuk daur ulang berbagai jenis sampah (misalnya plastik, kertas, kaca, logam).
    2. Berdasarkan input JSON, hitung kontribusi daur ulang untuk setiap jenis sampah:
      - recycled_contribution = jumlah kg sampah yang didaur ulang
      - co2_reduction = jumlah kg * faktor konversi CO2
      - energy_saved = jumlah kg * faktor konversi energi
    3. Tambahkan edukasi singkat tentang cara pengelolaan ramah lingkungan untuk tiap jenis sampah.
    4. Buat ringkasan total dari semua sampah yang diproses.
    5. Output harus dalam format JSON valid.
    6. Pada object "summary", sertakan juga properti "unique_fact". 
        - "unique_fact" harus berupa array of string (5 poin).
        - "unique_fact" harus berupa teks singkat, ramah, dan inspiratif. 
        - "unique_fact" harus mewakili SEMUA jenis sampah yang terdapat pada input (contoh: jika input berisi plastik dan kertas, maka fact harus menyebut kontribusi terhadap plastik dan kertas, bukan hanya salah satunya, sesuaikan sesuai jenis sampah yang diinputkan).
        - Faktanya harus memotivasi dan menggambarkan dampak positif dari kombinasi sampah yang didaur ulang (misalnya mengurangi polusi, mendukung ekonomi sirkular, menghemat energi, menjaga hutan, dsb).

    ================================
    ATURAN PALING PENTING:
    - Output HARUS berupa JSON yang valid secara sintaksis.
    - Di dalam semua nilai string (seperti eco_tips, unique_fact, note), jika Anda perlu menggunakan karakter kutip ganda ("), Anda WAJIB meng-escape-nya dengan backslash. Contoh: "Teks dengan \"kutipan\" di dalamnya."
    ================================

    Proses input berikut:
    Input:
    {input}
  `);

  const model = geminiModel(process.env.GEMINI_API_KEY, 'gemini-2.5-flash', 2048);
  const structuredModel = model.withStructuredOutput(outputSchema);

  const chain = prompt.pipe(structuredModel);

  const result = await chain.invoke({
    input: inputData, 
  });
  
  return result;
}

module.exports = { createLangchainStream, trashIdentification, createSimpleLangchain }