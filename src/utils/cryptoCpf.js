// src/utils/cryptoCpf.js
const crypto = require('crypto');
require('dotenv').config();

const ALGO = 'aes-256-cbc';

// Key must be 32 bytes (64 hex chars)
function getKey() {
  const hex = process.env.CPF_CRYPTO_KEY;
  if (!hex) throw new Error('CPF_CRYPTO_KEY not set in .env');
  if (hex.length !== 64) throw new Error('CPF_CRYPTO_KEY must be 64 hex chars (32 bytes)');
  return Buffer.from(hex, 'hex');
}

function encryptCpf(cpf) {
  const key = getKey();
  const iv = crypto.randomBytes(16); // CBC needs 16 bytes IV

  const cipher = crypto.createCipheriv(ALGO, key, iv);
  let encrypted = cipher.update(cpf, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  // return format: iv:ciphertext
  return `${iv.toString('hex')}:${encrypted}`;
}

function decryptCpf(data) {
  if (!data) return null;

  const [ivHex, encrypted] = data.split(':');
  if (!ivHex || !encrypted) throw new Error('Invalid CPF format');

  const key = getKey();
  const iv = Buffer.from(ivHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

module.exports = { encryptCpf, decryptCpf };
