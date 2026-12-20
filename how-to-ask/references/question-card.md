# Using a question card

- **It stands alone.** The card can cover the chat, so say what the question is about and what each option means for the user on the card itself.
- **Tool:** Claude Code has `AskUserQuestion`. Codex has `request_user_input_async`; use `request_user_input` only when its mode allows it.
- **At most four questions,** none of which depends on another one still open.
- **Your pick goes first,** marked "(Recommended)", when the evidence supports one. Don't turn a missing fact into an option.
- **Text they have to judge** goes in an option's preview, or behind a link.
- **Closed, or answered with a message:** go by the message. Don't send the same card again. If they chose "change something" without saying what, ask just that in plain text.
- **No answer yet:** carry on with work that doesn't depend on it. A timeout or a preselected option is not an answer.
