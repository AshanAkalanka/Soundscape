# SoundScape music agent

The backend runs this Python module for `/api/ai/chat`, `/api/ai/recommend`,
`/api/ai/mood`, and `/api/ai/generate-playlist`. The Flutter and web apps keep
using the existing Node API. No Python packages or separate server are needed.

## Setup

1. Install Python 3.10 or newer and make `python` available on `PATH`.
2. Set `GEMINI_API_KEY` in `backend/.env`. Keep the key on the server.
3. Start the Node backend as before: `cd backend && npm start`.

The default model is `gemini-3.5-flash-lite`. `MUSIC_AGENT_MODEL` overrides it.
Set `MUSIC_AGENT_PYTHON` in `backend/.env` if the backend should launch a
specific Python executable.

## How it works

1. The agent reads the message, recent chat, favorite genres, and artists. It
   answers music questions or plans one catalog search for a recommendation.
2. Node searches YouTube and adds the user's favorites as candidates.
3. The agent chooses only IDs in that candidate list and writes short reasons.
   Node returns playable tracks to the app. The app can play one pick or all picks.

The agent receives JSON on stdin and responds with JSON on stdout. It calls
Gemini from Python using the REST API and `GEMINI_API_KEY` in the environment.
The key is never sent to Flutter or the web frontend.

Run offline unit tests with `python -m unittest discover music_agent/tests` from
the project root. They use a fake model response and do not spend API quota.
