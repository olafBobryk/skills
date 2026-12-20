#!/usr/bin/env python3
"""List questions in Claude Code's saved sessions that were closed or answered with a message instead.

Usage: python3 misses.py [--days 30] [--dir ~/.claude/projects]
Reads local files only and prints to the terminal. Codex does not store answers beside its questions.
"""
import argparse
import glob
import json
import os
import re
import time
from multiprocessing import Pool

CLOSED = ("doesn't want to proceed", "Denied by user", "did not answer the questions")
INSTEAD = "did not answer this question"
KINDS = {"closed": "Question card closed", "message": "Message instead of an answer", "drawing": "Drawing, and what came next"}


def flat(s, n):
    return re.sub(r"\s+", " ", s or "").strip()[:n]


def scan(path):
    found, pending, waiting = {}, {}, []
    with open(path, errors="ignore") as f:
        for line in f:
            if '"type":"user"' not in line and '"type":"assistant"' not in line:
                continue
            try:
                d = json.loads(line)
            except ValueError:
                continue
            if d.get("isSidechain") or d.get("isMeta"):
                continue
            msg = d.get("message") or {}
            content = msg.get("content")
            for b in [{"type": "text", "text": content}] if isinstance(content, str) else content or []:
                kind = b.get("type")
                if kind == "tool_use":
                    q = b.get("input") or {}
                    if b["name"] == "AskUserQuestion" and isinstance(q.get("questions"), list):
                        text = " / ".join(x.get("question", "") for x in q["questions"] if isinstance(x, dict))
                        pending[b["id"]] = {"day": d.get("timestamp", "")[:10], "asked": text, "next": ""}
                    elif b["name"].endswith("show_widget") and "sendPrompt" in q.get("widget_code", ""):
                        r = {"kind": "drawing", "day": d.get("timestamp", "")[:10], "asked": q.get("title", ""), "next": ""}
                        found[b["id"]] = r
                        waiting.append(r)
                elif kind == "tool_result" and b.get("tool_use_id") in pending:
                    r = pending.pop(b["tool_use_id"])
                    c = b.get("content")
                    text = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c or [])
                    r["kind"] = "closed" if any(x in text for x in CLOSED) else "message" if INSTEAD in text else None
                    if r["kind"]:
                        found[b["tool_use_id"]] = r
                        waiting.append(r)
                elif kind == "text" and msg.get("role") == "user":
                    text = re.sub(r"<(system-reminder|task-notification)[^>]*>.*?</\1>", "", b.get("text", ""), flags=re.S).strip()
                    if text and not text.startswith(("<", "[Request interrupted")):
                        for r in waiting:
                            r["next"] = text
                        waiting = []
    return found


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--days", type=int, default=30)
    ap.add_argument("--dir", default="~/.claude/projects")
    a = ap.parse_args()
    since = time.time() - a.days * 86400
    day = time.strftime("%Y-%m-%d", time.gmtime(since))
    files = [f for f in glob.glob(os.path.join(os.path.expanduser(a.dir), "*", "*.jsonl")) if os.path.getmtime(f) >= since]
    rows = {}
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for found in pool.imap_unordered(scan, files, chunksize=4):
            rows.update(found)  # forked sessions repeat a call; its id is the same
    for kind, title in KINDS.items():
        part = sorted((r for r in rows.values() if r["kind"] == kind and r["day"] >= day), key=lambda r: r["day"])
        print(f"\n## {title} ({len(part)})\n")
        for r in part:
            print(f"- {r['day']} | {flat(r['asked'], 160)}\n  next: {flat(r['next'], 240) or '(nothing)'}")


if __name__ == "__main__":
    main()
