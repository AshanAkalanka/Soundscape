const axios = require('axios');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
    this.baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
  }

  async generateContent(prompt) {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}?key=${this.apiKey}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const textResponse = response.data.candidates[0].content.parts[0].text;
      return textResponse;
    } catch (error) {
      console.error('Error with Gemini API:', error.response?.data || error.message);
      throw new Error('Failed to generate content with Gemini API');
    }
  }

  async chat(history, newMessage) {
    // history format expected: [{ role: 'user' | 'model', parts: [{ text: '...' }] }]
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}?key=${this.apiKey}`,
        {
          contents: [...history, { role: 'user', parts: [{ text: newMessage }] }],
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Error with Gemini Chat API:', error.response?.data || error.message);
      throw new Error('Failed to chat with Gemini API');
    }
  }

  async detectMood(text) {
    const prompt = `Analyze the following text and determine the user's mood. Provide a single word mood describing their emotional state. Text: "${text}"`;
    return this.generateContent(prompt);
  }

  async generatePlaylistRecommendations(mood, favoriteGenres) {
    const prompt = `Generate a list of 5 song recommendations (title and artist) for a user who is feeling "${mood}" and likes these genres: ${favoriteGenres.join(', ')}. Format the response as a JSON array of objects with "title" and "artist" keys. Only return the JSON array, no other text.`;
    const response = await this.generateContent(prompt);
    try {
      // Remove any markdown code block formatting
      let jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('Failed to parse Gemini playlist response', e);
      return [];
    }
  }
}

module.exports = new GeminiService();
