const CryptoJS = require('crypto-js');

// ==== Chatbot encryption ==== //
const secretKey = process.env.ENCRYPTION_KEY;

if (!secretKey) {
  throw new Error('Secret key tidak ditemukan');
}

exports.encrypt = (text) => {
  if (!text) {
    return null;
  }

  return CryptoJS.AES.encrypt(text, secretKey).toString();
}

exports.decrypt = (ciphertext) => {
  if (!ciphertext) {
    return null;
  }

  const bytes =  CryptoJS.AES.decrypt(ciphertext, secretKey);
  return bytes.toString(CryptoJS.enc.Utf8)
}

