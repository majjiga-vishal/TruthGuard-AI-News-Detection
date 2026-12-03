import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException

import app


class TruthGuardTests(unittest.TestCase):
    def test_home_and_health(self):
        self.assertEqual(app.home()["provider"], "Groq + DuckDuckGo")
        health = app.health()
        self.assertIn(health["status"], ("healthy", "degraded"))

    def test_extract_json_handles_markdown_fences(self):
        raw = '```json\n{"prediction": "Real", "reasoning": "Verified.", "confidence": "High"}\n```'
        parsed = app.extract_json(raw)
        self.assertEqual(parsed["prediction"], "Real")
        self.assertEqual(parsed["confidence"], "High")

    def test_predict_rejects_empty_input(self):
        with patch.object(app, "client", object()):
            with self.assertRaises(HTTPException) as ctx:
                app.predict(app.NewsItem(text="   "))
            self.assertEqual(ctx.exception.status_code, 400)

    def test_predict_requires_groq_client(self):
        with patch.object(app, "client", None):
            with self.assertRaises(HTTPException) as ctx:
                app.predict(app.NewsItem(text="Sample news headline"))
            self.assertEqual(ctx.exception.status_code, 503)

    def test_predict_success_with_mocked_services(self):
        fake_completion = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content='{"prediction": "Real", "reasoning": "Corroborated by NASA.", "confidence": "High"}'
                    )
                )
            ]
        )
        fake_client = SimpleNamespace(
            chat=SimpleNamespace(
                completions=SimpleNamespace(create=lambda **_: fake_completion)
            )
        )
        fake_sources = [
            {"title": "NASA JWST", "url": "https://nasa.gov", "snippet": "Launched Dec 25, 2021."}
        ]
        with patch.object(app, "client", fake_client), \
             patch.object(app, "extract_search_query", return_value="NASA JWST"), \
             patch.object(app, "search_web", return_value=fake_sources):
            result = app.predict(app.NewsItem(text="NASA launched the James Webb Space Telescope."))
            self.assertEqual(result["status"], "success")
            self.assertEqual(result["prediction"], "Real")
            self.assertEqual(result["confidence"], "High")
            self.assertEqual(len(result["sources"]), 1)


if __name__ == "__main__":
    unittest.main()
