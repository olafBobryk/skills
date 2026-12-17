#!/usr/bin/env python3
"""Derive a person's writing patterns from the registry in their data repo. See SPEC.md.

usage: derive.py [--repo PATH]
The data repo is --repo, else $OWN_VOICE_REPO, else the current folder or a parent holding voice.json.
"""
import argparse, json, os, re, statistics as st, sys
from collections import Counter
from pathlib import Path

EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿⬀-⯿️‍]+")
WORD = re.compile(r"[a-zA-Z0-9%']+")
# Words agents overuse that the person may never write; lint flags them if the person hasn't used them.
WATCH = ["delve", "crucial", "seamless", "elevate", "effortless", "journey", "excited", "thrilled",
         "leverage", "ensure", "showcase", "curated", "elevated", "perfect", "amazing", "dive", "unlock"]
# A channel or sub-channel gets its own patterns from this many messages.
MIN_MESSAGES = 5


def find_repo(explicit=None):
    for given in [explicit, os.environ.get("OWN_VOICE_REPO")]:
        if given:
            p = Path(given).expanduser().resolve()
            if (p / "voice.json").is_file():
                return p
            sys.exit(f"no voice.json in {p}: is this the data repo?")
    here = Path.cwd().resolve()
    for p in [here, *here.parents]:
        if (p / "voice.json").is_file():
            return p
    sys.exit("no data repo found: pass --repo PATH, set OWN_VOICE_REPO, or run setup (see SKILL.md)")


def config(repo):
    c = json.loads((repo / "voice.json").read_text())
    c.setdefault("name", "the writer")
    c.setdefault("pronouns", ["they", "their"])
    c.setdefault("modes", [])
    c.setdefault("channels", [])
    c.setdefault("sub_channels", [])
    return c


def mode_names(c):
    return [m["name"] for m in c["modes"]]


def modes_of(m):
    """A message's modes as a list; a single string reads as a list of one."""
    v = m.get("mode") or []
    return [v] if isinstance(v, str) else list(v)


def learnable(message):
    """Use human-origin evidence only; provenance is declared by the writer."""
    origin = message.get("origin")
    return (isinstance(origin, str) and bool(origin.strip())
            and origin.strip().lower() != "agent-draft-approved"
            and ("draft" not in message or message["draft"] is None
                 or message["draft"].strip() != message["text"].strip()))


def load(repo):
    reg = repo / "registry" / "messages.jsonl"
    rows = [json.loads(l) for l in reg.read_text().splitlines() if l.strip()] if reg.exists() else []
    eligible = [m for m in rows if learnable(m)]
    if len(eligible) != len(rows):
        print(f"warning: excluded {len(rows) - len(eligible)} entries without human-written evidence; review the registry", file=sys.stderr)
    rows = eligible
    rows.sort(key=lambda m: (m.get("date", ""), m.get("time", "")))
    return rows


def emojis(t):
    return [e for e in EMOJI.findall(t) if e.strip("️‍")]


def words(t):
    return [w.lower() for w in WORD.findall(t)]


def pct(xs, p):
    if not xs:
        return 0
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(p * (len(xs) - 1))))]


def share(rows, pred):
    return round(sum(1 for m in rows if pred(m["text"])) / len(rows), 2) if rows else 0


def measure(rows):
    if not rows:
        return {"count": 0}
    lens_w = [len(words(m["text"])) for m in rows]
    lens_c = [len(m["text"]) for m in rows]
    sents = [max(1, len(re.findall(r"[.!?]+(\s|$)", m["text"]))) for m in rows]
    wps = [lw / s for lw, s in zip(lens_w, sents)]
    em = Counter()
    for m in rows:
        for e in emojis(m["text"]):
            em[e] += 1
    repeats = sum(1 for a, b in zip(rows, rows[1:])
                  if set(emojis(a["text"])) & set(emojis(b["text"])))
    wf = Counter()
    for m in rows:
        for w in words(m["text"]):
            wf[w] += 1
    openers = Counter(" ".join(words(m["text"])[:2]) for m in rows)
    closers = Counter(" ".join(words(m["text"])[-3:]) for m in rows)
    end_emoji = sum(1 for m in rows if emojis(m["text"]) and EMOJI.search(m["text"].rstrip()[-2:]))
    return {
        "count": len(rows),
        "weighted_count": len(rows),
        "length": {
            "words_median": st.median(lens_w), "words_p90": pct(lens_w, .9), "words_max": max(lens_w),
            "chars_median": st.median(lens_c), "chars_p90": pct(lens_c, .9),
            "sentences_median": st.median(sents), "words_per_sentence_median": round(st.median(wps), 1),
        },
        "emoji": {
            "set": {k: v for k, v in em.most_common()},
            "share_of_messages": share(rows, lambda t: bool(emojis(t))),
            "max_per_message": max(len(emojis(m["text"])) for m in rows),
            "at_end_of_message": end_emoji,
            "back_to_back_repeats": repeats,
        },
        "openers": dict(openers.most_common(10)),
        "closers": dict(closers.most_common(10)),
        "top_words": dict(wf.most_common(40)),
        "watch_words_used": {w: wf[w] for w in WATCH if wf[w]},
        "form": {
            "exclamation": share(rows, lambda t: "!" in t),
            "question": share(rows, lambda t: "?" in t),
            "ellipsis": share(rows, lambda t: "…" in t or "..." in t),
            "em_dash": share(rows, lambda t: "—" in t),
            "en_dash": share(rows, lambda t: "–" in t),
            "parentheses": share(rows, lambda t: "(" in t),
            "bullets": share(rows, lambda t: bool(re.search(r"^\s*[•\-\*]\s", t, re.M))),
            "line_breaks": share(rows, lambda t: "\n" in t),
            "starts_capital": share(rows, lambda t: t[:1].isupper()),
            "lowercase_i": share(rows, lambda t: bool(re.search(r"(^|\s)i(\s|'m|$)", t))),
        },
    }


def measure_scope(rows):
    """A channel or sub-channel: full patterns from MIN_MESSAGES, otherwise only its count."""
    if len(rows) < MIN_MESSAGES:
        return {"count": len(rows)}
    d = measure(rows)
    d["last_message_emojis"] = emojis(rows[-1]["text"])
    return d


def rewrites(rows):
    pairs = [m for m in rows if m.get("draft")]
    out = {"pairs": len(pairs), "emoji_removed": Counter(), "emoji_added": Counter(),
           "words_removed": Counter(), "words_added": Counter(), "length_change_words": []}
    for m in pairs:
        d, s = m["draft"], m["text"]
        de, se = Counter(emojis(d)), Counter(emojis(s))
        out["emoji_removed"].update(de - se)
        out["emoji_added"].update(se - de)
        dw, sw = Counter(words(d)), Counter(words(s))
        out["words_removed"].update(dw - sw)
        out["words_added"].update(sw - dw)
        out["length_change_words"].append(len(words(s)) - len(words(d)))
    for k in ["emoji_removed", "emoji_added"]:
        out[k] = dict(out[k].most_common())
    for k in ["words_removed", "words_added"]:
        out[k] = dict(out[k].most_common(25))
    return out


def quoted(counts):
    return ", ".join('"%s" ×%s' % (k, v) for k, v in counts.items())


def section(title, d):
    L = [f"## {title} ({d['count']} messages)", ""]
    if not d["count"]:
        return L + ["No messages yet.", ""]
    if "length" not in d:
        return L + [f"No data yet: patterns start at {MIN_MESSAGES} messages. Until then these count toward their modes only.", ""]
    l, e, f = d["length"], d["emoji"], d["form"]
    return L + [
        f"- **Length:** median {l['words_median']} words (90th percentile {l['words_p90']}, max {l['words_max']}); "
        f"{l['sentences_median']} sentences; about {l['words_per_sentence_median']} words per sentence.",
        f"- **Emoji:** in {int(e['share_of_messages']*100)}% of messages, max {e['max_per_message']} per message, "
        f"set {' '.join(f'{k}×{v:g}' for k, v in e['set'].items()) or 'none'}; back-to-back repeats {e['back_to_back_repeats']}.",
        f"- **Form:** `!` {f['exclamation']:.0%}, `?` {f['question']:.0%}, parentheses {f['parentheses']:.0%}, "
        f"line breaks {f['line_breaks']:.0%}, bullets {f['bullets']:.0%}, em dash {f['em_dash']:.0%}, starts with a capital {f['starts_capital']:.0%}.",
        f"- **Openers:** {quoted(d['openers'])}",
        f"- **Closers:** {quoted(d['closers'])}",
        f"- **Top words:** {', '.join(f'{k} {v:g}' for k, v in list(d['top_words'].items())[:25])}", ""]


def md(p, name, pronouns):
    he = pronouns[0]
    L = ["# Derived patterns", "", "Generated by `derive/derive.py` from the registry. Never edit by hand; see [SPEC](../derive/SPEC.md).", ""]
    for mode, d in p["modes"].items():
        L += section(mode, d)
    r = p["rewrites"]
    L += [f"## What {name} changes in drafts", "", f"From {r['pairs']} draft → sent pairs.", "",
          f"- **Emojis {he} removed:** {' '.join(f'{k}×{v}' for k, v in r['emoji_removed'].items()) or 'none'}; **added:** {' '.join(f'{k}×{v}' for k, v in r['emoji_added'].items()) or 'none'}",
          f"- **Words {he} removed:** {', '.join(f'{k} {v}' for k, v in r['words_removed'].items())}",
          f"- **Words {he} added:** {', '.join(f'{k} {v}' for k, v in r['words_added'].items())}",
          f"- **Length change per message (words):** {r['length_change_words']}", ""]
    for kind, key in [("channel", "channels"), ("sub-channel", "sub_channels")]:
        for scope, d in p[key].items():
            L += section(f"{kind} {scope}", d)
    return "\n".join(L)


def scopes(configured, rows, field):
    """Configured names first, then any others the registry uses, each with its rows."""
    names = list(configured) + sorted({m[field] for m in rows if m.get(field)} - set(configured))
    return {n: measure_scope([m for m in rows if m.get(field) == n]) for n in names}


def derive(repo):
    c = config(repo)
    modes = mode_names(c)
    rows = load(repo)
    unknown = sorted({x for m in rows for x in modes_of(m)} - set(modes))
    if unknown:
        print(f"warning: modes not in voice.json, counted in all only: {', '.join(unknown)}", file=sys.stderr)
    p = {"modes": {"all": measure(rows)}, "rewrites": rewrites(rows)}
    for mode in modes:
        p["modes"][mode] = measure([m for m in rows if mode in modes_of(m)])
    p["last_emojis"] = {mode: next((emojis(m["text"]) for m in reversed(rows) if mode in modes_of(m) and emojis(m["text"])), [])
                        for mode in modes}
    p["last_message_emojis"] = {mode: next((emojis(m["text"]) for m in reversed(rows) if mode in modes_of(m)), [])
                                for mode in modes}
    p["channels"] = scopes([x["name"] for x in c["channels"]], rows, "channel")
    p["sub_channels"] = scopes([x["name"] for x in c["sub_channels"]], rows, "sub_channel")
    p["watch_list"] = WATCH
    out = repo / "patterns"
    out.mkdir(exist_ok=True)
    (out / "patterns.json").write_text(json.dumps(p, ensure_ascii=False, indent=2))
    (out / "patterns.md").write_text(md(p, c["name"], c["pronouns"]))
    print(f"derived from {len(rows)} messages -> patterns/patterns.json, patterns/patterns.md")


def main():
    a = argparse.ArgumentParser(description="Derive patterns from the registry in a data repo.")
    a.add_argument("--repo", help="the data repo (default: $OWN_VOICE_REPO, then the current folder or a parent)")
    derive(find_repo(a.parse_args().repo))


if __name__ == "__main__":
    main()
