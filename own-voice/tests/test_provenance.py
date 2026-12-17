"""Provenance regression tests, entirely synthetic data."""
import json
from datetime import date
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1] / "derive"


class ProvenanceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.data = Path(self.temp.name)
        (self.data / "registry").mkdir()
        (self.data / "voice.json").write_text(json.dumps({
            "name": "the writer", "modes": [{"name": "work"}],
            "channels": [{"name": "email"}],
            "sub_channels": [{"name": "email/team", "modes": ["work"]}]
        }))
        self.registry = self.data / "registry" / "messages.jsonl"
        self.registry.write_text("")
        self.sent = self.data / "sent.txt"
        self.draft = self.data / "draft.txt"

    def run_tool(self, name, *args):
        return subprocess.run(
            [sys.executable, "-B", str(TOOLS / name), "--repo", str(self.data), *args],
            text=True, capture_output=True
        )

    def log(self, identifier, origin, text, draft=None):
        self.sent.write_text(text)
        args = ["--id", identifier, "--mode", "work", "--channel", "email",
                "--sub-channel", "email/team", "--role", "team",
                "--project", "test", "--origin", origin, "--date", date.today().isoformat(),
                "--text-file", str(self.sent)]
        if draft is not None:
            self.draft.write_text(draft)
            args += ["--draft-file", str(self.draft)]
        return self.run_tool("log.py", *args)

    def test_log_rejects_unchanged_ai_and_accepts_rewrites(self):
        before = self.registry.read_text()
        for origin, draft in [("agent-draft-approved", None), ("own-rewrite", "same text")]:
            result = self.log("blocked", origin, "same text", draft)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("not logged", result.stderr)
            self.assertEqual(self.registry.read_text(), before)
        result = self.log("written", "own", "done")
        self.assertEqual(result.returncode, 0, result.stderr)
        result = self.log("revised", "own-rewrite", "check this", "Please review this.")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(len(self.registry.read_text().splitlines()), 2)

    def test_legacy_rows_are_excluded_from_all_derived_scopes(self):
        def row(identifier, origin, text, draft=None):
            m = {"id": identifier, "date": date.today().isoformat(), "mode": "work",
                 "channel": "email", "sub_channel": "email/team",
                 "origin": origin, "text": text}
            if draft is not None:
                m["draft"] = draft
            return m
        entries = [row(f"human-{i}", "own", "done") for i in range(5)]
        entries.extend([
            row("legacy", "agent-draft-approved", "unusual — wording"),
            row("same", "own-rewrite", "unchanged", "unchanged"),
            row("missing", "", "unknown"),
            row("custom", "writer-rewrite", "check this", "Please review this.")
        ])
        original = "".join(json.dumps(r) + "\n" for r in entries)
        self.registry.write_text(original)
        result = self.run_tool("derive.py")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("excluded 3", result.stderr)
        self.assertEqual(self.registry.read_text(), original)
        patterns = json.loads((self.data / "patterns" / "patterns.json").read_text())
        for scope in [patterns["modes"]["all"], patterns["modes"]["work"],
                      patterns["channels"]["email"], patterns["sub_channels"]["email/team"]]:
            self.assertEqual(scope["count"], 6)
            self.assertEqual(scope["weighted_count"], 6)
            self.assertEqual(scope["form"]["em_dash"], 0)
            self.assertNotIn("unusual", scope["top_words"])
        self.assertEqual(patterns["rewrites"]["pairs"], 1)
        lint = self.run_tool("lint.py", "--mode", "work", "done — check")
        self.assertEqual(lint.returncode, 0, lint.stderr)
        self.assertIn("em dash", lint.stdout)


if __name__ == "__main__":
    unittest.main()
