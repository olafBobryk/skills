# Voice data

The data repo for the own-voice skill: messages the person actually sent, the
patterns derived from them, and the person's own writing rules.

- `voice.json`: modes, channels and sub-channels.
- `constitution.md`: the person's own rules.
- `registry/messages.jsonl`: only the messages the person authored or meaningfully rewrote, exactly as sent. Fully AI-generated messages never enter the registry.
- `patterns/`: generated from the registry. Never edit by hand.
- `derive/SPEC.md`: what the scripts measure.

Private. The registry holds real messages. Keep this repo local, or push it
only to a private remote. Never to a public one.
