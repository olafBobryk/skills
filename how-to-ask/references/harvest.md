# Harvest: learn from wrong picks

Run this when the user asks to improve how they are asked things. The aim is better picks with the same amount of text.

1. **Collect.** `python3 scripts/misses.py --days 30` lists the questions in Claude Code's saved sessions that were closed or answered with a message instead, and what the user said next. Add what they complained about directly. The list is private: it never goes into this skill or a public repository.
2. **Read each one** and say what went wrong: it shouldn't have been asked, it came the wrong way, or the way was used badly. A message instead is often just a new thought, not a miss.
3. **Keep what repeats,** or what the user calls out. A one-off is not a rule.
4. **Change the file that owns it:**
   - whether to ask, or which way: `SKILL.md`
   - how a card or drawing is used: its reference file
   - how a board is made: that board's skill
5. **Sharpen, replace or delete a line before adding one.** `SKILL.md` doesn't grow: a new line there takes the place of another. If a line caused the wrong pick, remove it.
6. **Show the user** each change with the misses behind it and the words added and removed. Change nothing without their yes.
