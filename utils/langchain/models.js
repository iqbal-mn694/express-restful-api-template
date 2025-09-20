const { ChatOpenAI } = require('@langchain/openai')
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

exports.geminiModel = (apiKey, model, maxOutputTokens) => {
  return new ChatGoogleGenerativeAI({ 
    apiKey, 
    model, 
    maxOutputTokens 
  });
}

exports.openAIModel = (apiKey, model, maxOutputTokens) => {
  return new ChatOpenAI({ 
    apiKey,
    model, 
    maxOutputTokens 
  });
}