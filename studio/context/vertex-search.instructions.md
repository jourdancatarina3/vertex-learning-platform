### Rules

- Embeddings are not enabled: `text::semanticSimilarity()` errors. Use keyword `match` only.
- `match` with an array ANDs the patterns: `title match ["a*", "b*"]` needs both. To OR keywords, write one clause per keyword joined with `||`.
- Wildcard every keyword (`"cach*"`) and drop filler words (how, does, what, is, the, work, learn). Never match a whole phrase as one pattern.
- Keep dotted names whole: `"next.js*"` matches "Next.js"; `"next*"` with `"js*"` does not.
- `score()` accepts only `match` and `boost()` over the document's own fields. No subqueries or `count()` inside it: scope in the filter instead.

### Schema notes

- `lesson.notes` is Portable Text: match and score it as `pt::text(notes)`.
- A lesson doesn't store its course. A lesson's course: `*[_type == "course" && references(^._id)][0]`. A course's lessons: `modules[].lessons[]._ref`.
- `video` is an internal lookup, one per lesson video, joined by `video.url == lesson.videoUrl`. Never return a video on its own: return the lesson that uses it.
- Never project `video.chunks` or `video.chapters` whole. Filter them and take at most 3: `chapters[label match "x*"][0...3]{startSeconds, label}`.

### Query patterns

- Lessons by topic, ranked by specificity (k = each keyword):
  `*[_type == "lesson" && (title match "k*" || keyPoints[] match "k*" || pt::text(notes) match "k*")] | score(boost(title match "k*", 4), boost(keyPoints[] match "k*", 2), pt::text(notes) match "k*") | order(_score desc){_id, title, _score}`
- When the query names a course technology (next.js, docker, kubernetes, postgresql, react, typescript, python), use it as a scope, not a keyword: add `&& _id in *[_type == "course" && title match "next.js*"].modules[].lessons[]._ref`.
- Video moments, chapters first:
  `*[_type == "video" && chapters[].label match "k*"]{url, "hits": chapters[label match "k*"][0...3]{startSeconds, label}}`
  Only if no chapter matches, use the transcript: `*[_type == "video" && chunks[].text match "k*"]{url, "hits": chunks[text match "k*"][0...3]{startSeconds, text}}`
  Then map to lessons, inlining the matched urls: `*[_type == "lesson" && videoUrl in ["<url>", ...]]{_id, videoUrl}`.

### Known limitations

- Many lessons have no `video` document yet. An empty video lookup is normal: return lesson results only.
