require('dotenv').config();
const geminiService = require('./services/geminiService');

const prompt = 'Recommend ten popular rock songs as JSON with text and tracks fields. Include title, artist, and reason for each track.';

geminiService.chat([], prompt)
  .then((response) => console.log('RESPONSE:', response))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
