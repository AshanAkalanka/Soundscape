import io
import json
import unittest
from unittest.mock import patch

from music_agent.agent import AgentError, _gemini, plan, select


class AgentTests(unittest.TestCase):
    def test_answers_music_question_without_search(self):
        def fake_model(_instructions, context, _schema):
            self.assertEqual(context["message"], "What is jazz improvisation?")
            return {"intent": "answer", "response": "Musicians create melodies in the moment.",
                    "search_query": "", "mood": ""}

        result = plan({"message": "What is jazz improvisation?"}, fake_model)
        self.assertEqual(result["intent"], "answer")
        self.assertEqual(result["search_query"], "")

    def test_recommendation_mode_requires_catalog_search(self):
        def fake_model(*_args):
            return {"intent": "answer", "response": "Try these.",
                    "search_query": "sinhala acoustic songs", "mood": "calm"}

        result = plan({"message": "I want calm Sinhala songs", "mode": "recommend"}, fake_model)
        self.assertEqual(result["intent"], "recommend")
        self.assertEqual(result["search_query"], "sinhala acoustic songs")

    def test_selection_rejects_unknown_and_duplicate_ids(self):
        def fake_model(*_args):
            return {"response": "These songs fit your mood.", "selections": [
                {"id": "real-id", "reason": "Calm arrangement"},
                {"id": "made-up", "reason": "Invented"},
                {"id": "real-id", "reason": "Duplicate"},
            ]}

        result = select({"message": "calm music", "candidates": [
            {"id": "real-id", "title": "Quiet Song", "artist": "Artist"}
        ]}, fake_model)
        self.assertEqual(result["selections"], [{"id": "real-id", "reason": "Calm arrangement"}])

    def test_missing_message_is_rejected(self):
        with self.assertRaises(AgentError):
            plan({"message": ""}, lambda *_args: {})

    def test_gemini_request_uses_flash_lite_and_structured_output(self):
        response = {"candidates": [{"content": {"parts": [{"text": '{"intent":"answer"}'}]}}]}
        with patch.dict("os.environ", {"GEMINI_API_KEY": "test-key"}), patch(
            "music_agent.agent.urlopen",
            return_value=io.BytesIO(json.dumps(response).encode("utf-8")),
        ) as mocked:
            result = _gemini("Instructions", {"message": "Hello"}, {"type": "object"})
        self.assertEqual(result["intent"], "answer")
        request = mocked.call_args.args[0]
        self.assertIn("gemini-3.5-flash-lite:generateContent", request.full_url)
        body = json.loads(request.data)
        self.assertEqual(body["generationConfig"]["responseFormat"]["text"]["mimeType"],
                         "APPLICATION_JSON")


if __name__ == "__main__":
    unittest.main()
