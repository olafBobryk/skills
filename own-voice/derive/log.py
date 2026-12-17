#!/usr/bin/env python3
"""Append a message the person confirmed as sent to the registry, then re-derive the patterns.

usage: log.py [--repo PATH] --id acme-YYYY-MM-DD-intro --mode work [--mode friends] \
              --channel email [--sub-channel email/project-group] --role client \
              --project acme --origin own-rewrite --date YYYY-MM-DD [--time 10:25] \
              --text-file sent.txt [--draft-file draft.txt] [--note "..."]
Text must be exactly what was sent, typos included. Only the person's own sent messages go in.
Modes, channels and sub-channels must be listed in voice.json.
"""
import argparse, json, subprocess, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from derive import config, find_repo, learnable, mode_names  # noqa: E402


def main():
    a = argparse.ArgumentParser(description="Log a sent message and re-derive the patterns.")
    a.add_argument("--repo", help="the data repo (default: $OWN_VOICE_REPO, then the current folder or a parent)")
    a.add_argument("--mode", action="append", required=True, help="a mode from voice.json; repeat when the message is in several")
    for k in ["id", "channel", "role", "project", "origin", "date"]:
        a.add_argument(f"--{k}", required=True)
    a.add_argument("--sub-channel", help="a sub-channel from voice.json, written <channel>/<label>")
    a.add_argument("--time")
    a.add_argument("--text-file", required=True)
    a.add_argument("--draft-file")
    a.add_argument("--note")
    o = a.parse_args()
    repo = find_repo(o.repo)
    c = config(repo)

    modes = list(dict.fromkeys(o.mode))
    bad = [m for m in modes if m not in mode_names(c)]
    if bad:
        sys.exit(f"mode {', '.join(bad)} is not in voice.json (modes: {', '.join(mode_names(c))}); add it there first")
    channels = [x["name"] for x in c["channels"]]
    if o.channel not in channels:
        sys.exit(f"channel {o.channel} is not in voice.json (channels: {', '.join(channels) or 'none'}); add it there first")
    if o.sub_channel:
        subs = [x["name"] for x in c["sub_channels"]]
        if o.sub_channel not in subs:
            sys.exit(f"sub-channel {o.sub_channel} is not in voice.json (sub-channels: {', '.join(subs) or 'none'}); add it there first")
        if o.sub_channel.split("/", 1)[0] != o.channel:
            sys.exit(f"sub-channel {o.sub_channel} is not under channel {o.channel}")

    reg = repo / "registry" / "messages.jsonl"
    reg.parent.mkdir(exist_ok=True)
    lines = reg.read_text().splitlines() if reg.exists() else []
    if o.id in {json.loads(l)["id"] for l in lines if l.strip()}:
        sys.exit(f"id {o.id} already in the registry")
    m = {"id": o.id, "date": o.date, "mode": modes[0] if len(modes) == 1 else modes, "channel": o.channel}
    if o.sub_channel:
        m["sub_channel"] = o.sub_channel
    m.update({"recipient_role": o.role, "project": o.project, "kind": "sent", "origin": o.origin,
              "text": Path(o.text_file).read_text().rstrip("\n")})
    if o.time:
        m["time"] = o.time
    if o.draft_file:
        m["draft"] = Path(o.draft_file).read_text().rstrip("\n")
    if o.note:
        m["note"] = o.note
    if not learnable(m):
        sys.exit("not logged: only human-written or human-rewritten messages qualify; unchanged AI drafts do not")
    with reg.open("a") as f:
        f.write(json.dumps(m, ensure_ascii=False) + "\n")
    subprocess.run([sys.executable, "-B", str(Path(__file__).resolve().parent / "derive.py"), "--repo", str(repo)], check=True)


if __name__ == "__main__":
    main()
