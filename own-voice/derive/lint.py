#!/usr/bin/env python3
"""Check a draft against the person's derived patterns. Warns, never blocks. See SPEC.md.

usage: lint.py [--repo PATH] --mode NAME [--mode NAME] [--channel NAME] "draft text"
       lint.py [--repo PATH] --chat CHANNEL/LABEL --file draft.txt
--chat takes the sub-channel's default modes and its channel from voice.json.
"""
import argparse, json, re, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from derive import MIN_MESSAGES, config, emojis, find_repo, mode_names, words  # noqa: E402


def lint(text, d, P, who, label, scope):
    """Flags for text against one block of patterns. label names the block ("work"), scope says where ("work mode")."""
    name, his = who
    flags = []
    if not d.get("count"):
        return [f"no data yet: no {label} messages in the registry, nothing to compare against"]
    if "length" not in d:
        return [f"no data yet: {d['count']} of {MIN_MESSAGES} messages in {scope}, so its messages count toward their modes only"]
    e, l, f = d["emoji"], d["length"], d["form"]
    em = emojis(text)
    for x in em:
        if x not in e["set"]:
            flags.append(f"emoji {x} hasn't been sent by {name} in {scope} ({his} set: {' '.join(e['set']) or 'none'})")
    if len(em) > e["max_per_message"]:
        flags.append(f"{len(em)} emojis; {name}'s max in {scope} is {e['max_per_message']}")
    last = set(d.get("last_message_emojis", P["last_message_emojis"].get(label, [])))
    if last & set(em):
        flags.append(f"same emoji as {name}'s last {label} message ({' '.join(last & set(em))})")
    if em and e["share_of_messages"] < 0.5:
        flags.append(f"{name} uses an emoji in only {e['share_of_messages']:.0%} of {label} messages; is this one needed?")
    n = len(words(text))
    if n > l["words_p90"]:
        flags.append(f"{n} words; {name}'s 90th percentile in {scope} is {l['words_p90']}")
    if "—" in text and f["em_dash"] == 0:
        flags.append(f"em dash: {name} has never sent one")
    if "–" in text and f["en_dash"] == 0:
        flags.append(f"en dash: {name} has never sent one")
    if re.search(r"^\s*[•\-\*]\s", text, re.M) and f["bullets"] == 0:
        flags.append(f"bullet points: {name} hasn't sent any")
    used = P["modes"]["all"].get("top_words", {})
    drafted = set(words(text))
    for w in P["watch_list"]:
        if w in drafted and w not in used:
            flags.append(f"'{w}' is on the watch list and {name} hasn't used it")
    return flags


def main():
    a = argparse.ArgumentParser(description="Lint a draft against the derived patterns.")
    a.add_argument("--repo", help="the data repo (default: $OWN_VOICE_REPO, then the current folder or a parent)")
    a.add_argument("--mode", action="append", default=[], help="a mode from voice.json; repeat for a message in several modes")
    a.add_argument("--chat", help="a sub-channel from voice.json, e.g. whatsapp/family; picks its default modes and channel")
    a.add_argument("--channel", help="also compare against this channel's patterns")
    a.add_argument("--file")
    a.add_argument("text", nargs="?")
    o = a.parse_args()
    repo = find_repo(o.repo)
    c = config(repo)
    modes, channel, sub = list(o.mode), o.channel, None
    if o.chat:
        subs = {s["name"]: s for s in c["sub_channels"]}
        if o.chat not in subs:
            sys.exit(f"sub-channel {o.chat} is not in voice.json (listed: {', '.join(subs) or 'none'})")
        sub = o.chat
        modes = modes or list(subs[sub].get("modes", []))
        channel = channel or sub.split("/", 1)[0]
    unknown = [m for m in modes if m not in mode_names(c)]
    if unknown or not modes:
        sys.exit(f"pick a mode from voice.json with --mode or --chat (modes: {', '.join(mode_names(c)) or 'none'})")
    text = Path(o.file).read_text() if o.file else (o.text or sys.stdin.read())

    pj = repo / "patterns" / "patterns.json"
    if not pj.exists():
        print("no data yet: no patterns derived; log a sent message first")
        return
    P = json.loads(pj.read_text())
    who = (c["name"], c["pronouns"][1])
    blocks = [(f"{m} mode", lint(text, P["modes"].get(m) or {}, P, who, m, f"{m} mode")) for m in modes]
    for kind, key, scope in [("channel", "channels", channel), ("sub-channel", "sub_channels", sub)]:
        if scope:
            d = P.get(key, {}).get(scope) or {"count": 0}
            if d["count"] < MIN_MESSAGES:
                blocks.append((f"{scope} {kind}", [f"no data yet: {d['count']} of {MIN_MESSAGES} messages in this {kind}"]))
            else:
                blocks.append((f"{scope} {kind}", lint(text, d, P, who, scope, f"the {scope} {kind}")))

    if len(blocks) == 1:
        flags = blocks[0][1]
        print("\n".join(f"- {x}" for x in flags) if flags else "no drift flagged")
        return
    for title, flags in blocks:
        print(f"[{title}]")
        print("\n".join(f"- {x}" for x in flags) if flags else "no drift flagged")


if __name__ == "__main__":
    main()
