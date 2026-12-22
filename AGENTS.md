# HSK Wall

A web app to learn conversational Mandarin (Taiwan usage) from zero, in short daily lessons.

## Learning comes first

Judge every idea as a language teacher does, the ideas of the user included.

- Before a change to a lesson, say what it helps the learner to do: understand, remember or speak.
- When a suggestion looks nice but weakens the learning, say so, give the reason, and propose
  a better option. Do not agree just to please.
- A near beginner needs the meaning before the exercise. Ask them to guess or recall only what
  the lesson already taught.
- Sound first, then the text. Do not show two texts to read while the voice speaks.
- Help disappears step by step. The end of a lesson has less help than its start.

## Interface

- The current look is a wireframe. The user redesigns it after the MVP, so spend no time on visual
  polish. Clarity, readable text and tap size still count.
- Mobile first. Each screen fits without a scroll in 390 x 664 and 375 x 553, which are phone
  screens with the browser bars visible.
- When a screen is too tall, remove what the learner does not need now before you shrink the text.

## Content

- `taiwan-editor` (`.claude/agents/`) approves each lesson before its audio is made.
- After a content change: `npm run check`, then `npm run fonts` and `npm run strokes` when there
  are new characters. `course.json` holds the order of the lessons.
- Keep a dialogue as short as the one in `bubble-tea.json`: 6 lines maximum, one short sentence
  or question per line. The learner follows only a few words at this length.
- `pocket.json` lists the survival phrases of the phrasebook. The other phrases come from the lessons.
