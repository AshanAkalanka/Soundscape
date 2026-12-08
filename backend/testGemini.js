const dotenv = require('dotenv');
dotenv.config();
const geminiService = require('./services/geminiService');

async function run() {
  const prompt = `You are a music AI assistant. The user says: "give me some rock music". 
Respond with a JSON object containing two keys:
1. "text": Your conversational response to the user.
2. "tracks": An array of exactly 10 famous/popular track recommendations (each with "title", "artist", and "reason" keys) relevant to the prompt.
If the user isn't asking for music, just provide the text and an empty array for tracks.
Only return raw JSON without any markdown formatting like \`\`\`json.`;

  try {
    const rawResponse = await geminiService.chat([], prompt);
    console.log('RAW RESPONSE:');
    console.log(rawResponse);
    
    let cleanStr = rawResponse;
    const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanStr = jsonMatch[0];
    }
    const parsed = JSON.parse(cleanStr);
    console.log('PARSED TRACKS LENGTH:', parsed.tracks?.length);
  } catch (e) {
    console.error(e);
  }
}

run();
