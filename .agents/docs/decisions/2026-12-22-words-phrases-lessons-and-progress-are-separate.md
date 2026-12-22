---
summary: The content is split into words, phrases and lessons, linked by stable ids. The progress stays on the device, outside the content, so one word keeps one progress entry in all its lessons.
tags: [content]
---

# Words, phrases, lessons and progress are separate

A word returns in several lessons with different phrases, but it keeps one progress entry.

✅ Give each word a stable id made from its pinyin and hanzi. Run npm run check after a content change.
⛔ Do not use the position in a list as an id: one inserted word shifts the progress of all the next ones.
