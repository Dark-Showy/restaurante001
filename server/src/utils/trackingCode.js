const { customAlphabet } = require('nanoid');

// Alfanumérico en mayúsculas, sin caracteres ambiguos (0/O, 1/I) para que
// el código sea fácil de leer/dictar por teléfono.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const nanoid = customAlphabet(ALPHABET, 8);

function generateTrackingCode() {
  return nanoid();
}

module.exports = generateTrackingCode;
