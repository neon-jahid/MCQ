# MCQ Test Bank

Static React 19 + Vite site (no backend). MCQ bank for job preparation, organised by category.
The user writes in Bangla / Banglish; reply the same way. UI text is English.

Read this file instead of exploring the whole project. Open only the file you need to change.
Update this file when the structure or data format changes.

## Commands
- `npm run dev` – local server
- `npm run check` – validate question data (run after every data change)
- `npm run add -- <category> <file.json> [--dry]` – add questions: skips repeats, files each under its subject
- `npm run lint`, `npm run build`

## Map
| Path | What it is |
|---|---|
| `src/App.jsx` | hash routing, theme, top nav, category tabs |
| `src/lib.js` | data loading, set helpers, localStorage |
| `src/pages/Home.jsx` | full-width home: hero with warm-up question, exams, subjects, guides (styles in `Home.css`) |
| `src/pages/ModelTest.jsx` | timed exam, negative marking, result |
| `src/pages/Reading.jsx` | set-wise questions with correct answer |
| `src/pages/Search.jsx` | `#/search[/<words>]`: search all questions, filter by subject and exam |
| `src/pages/QuickQuiz.jsx`, `src/pages/Saved.jsx` | `#/quiz` random quiz; `#/saved` bookmarks and wrong answers. Test UI shared in `components/Quiz.jsx` |
| `src/pages/Study.jsx` | topic list; per topic "Read" or "Practice" (used by exams and subjects) |
| `src/pages/Progress.jsx`, `src/tracker.js` | `#/progress` dashboard: warm-up record and test, model test scores. User names in `src/users.js` (no password; every saved key goes through `userKey`) |
| `src/pages/Guide.jsx`, `src/components/Markdown.jsx` | learning guides |
| `src/components/` | `Question.jsx`, `SetPicker.jsx`, `SectionHeading.jsx` |
| `src/mobile.css` | phone layout (max-width 700px), bottom tab bar; loaded after all other styles |
| `src/App.css`, `src/index.css` | styles; colour variables and dark theme in `index.css` |
| `public/data/categories.json` | exam categories: `bank-it`, `bank`, `bcs`, `primary`, `ntrca`, `govt`, `health`, `admission`, `others` |
| `public/data/subjects.json` | shared subjects: `bangla`, `english`, `math`, `iq`, `gk`, `ict` |
| `public/data/guides/` | `index.json` + `<guide>/<lesson>.md` |
| `public/data/<category-id>/<subject>.json` | questions, one file per subject; `model-test.json` for numbered sets; `images/` for figures |
| `scripts/` | `check-data.mjs`, `add-questions.mjs`; shared rules in `data.mjs` and `norm.mjs` (the field list is in `data.mjs`) |
| `mcq-inbox/` | screenshots from the user waiting to be added |
| `legacy/index.html` | old single-file version, not used |

Routes: `#/`, `#/<category>/test`, `#/<category>/reading`, `#/<category>/study[/<subject>/<topic>]`,
`#/subject/<subject>[/<subject>/<topic>]` (all exams together), `#/guide[/<guide>/<lesson>]`, `#/search[/<words>]`, `#/quiz`, `#/saved`.

## Data format
Exam category entry in `categories.json`:
```json
{ "id": "bcs", "name": "BCS", "description": "...", "files": ["gk.json"],
  "test": { "minutes": 120, "negative": 0.5, "note": "" } }
```
`test` is required. `files` lists every JSON file of the folder (`npm run add` maintains it). `sections` (optional) groups subjects into exam paper parts, see `bank-it`; default is one per subject.
`storageKey` is optional; never change an existing one (saved progress is lost).

Question (each file is a JSON array, one object per line):
```json
{"subject":"ict","topic":"Operating systems","q":"...","options":["..","..","..",".."],"answer":2,"explanation":""}
```
- `answer` is the 0-based option index.
- A question without options uses `answerText` (no `options`, `answer` or `set`): study pages only. Never invent options.
- Optional: `source` (exam name), `unverified: true` (answer not confirmed; shown on the card).
- `set` (number) is optional. With `set`: appears in Model test and Reading of that set, and in topic-wise study. Without: topic-wise study only.
- `image` (optional) is a file name in `public/data/<category-id>/images/`.
- A category with no `set` questions shows only Topic-wise study.
- `subject` must be an id from `subjects.json`. A new subject also needs its colour (`--s-<id>`, light and dark) in `src/index.css`.
- Saved answers are stored by position within a set, so do not reorder or insert into existing sets; append new sets.

## Which category
By the exam the question comes from: `bank-it` IT posts in banks; `bank` other bank posts; `bcs`; `primary`; `ntrca` teacher registration;
`govt` ministry, department, Sub-Registrar, grade 11-20; `health` medical officer, nurse; `admission` university, medical, cadet;
`others` current affairs, subject suggestions, mixed practice. New category: add an entry to `categories.json`, then use `npm run add`.

## No duplicates
Never add a question that is already anywhere on the site: same question with the same answer. Do not overwrite the existing one.
`npm run add` and `npm run check` catch exact repeats (ignoring spaces and punctuation); also skip obvious rewordings yourself.

## Adding MCQs from screenshots
1. Read every image in `mcq-inbox/` (not `done/`). A sub-folder name is the category id; otherwise see "Which category", and ask if unclear.
2. Transcribe exactly, in the original language (Bangla stays Bangla). Never invent unreadable text; report it.
3. Answer: use the one marked in the screenshot. If none, solve it and tell the user which answers were yours. If the marked answer looks wrong, keep the user informed.
4. Write the questions to a temporary JSON array and `npm run add -- <category> <file>`. Reuse existing topic names. No `set` unless asked (sets go in `model-test.json` by hand).
5. Put `source` (exam name and date) on every question; it decides the category and helps search.
6. If a question needs a figure, save the image under `<category>/images/` first and set `image`.
7. `npm run check`, then move processed screenshots to `mcq-inbox/done/`.

## Learning guides
Markdown in Bangla. The renderer supports only `##` headings, `-` and `1.` lists, tables, paragraphs, `**bold**`, `*italic*`.
New lesson: add the `.md` file and list it in `guides/index.json`. Keep changing facts (office holders, budgets, rankings) out.

## Already added
Do not add these again. They are spread over the category and subject files (search by `source`).
- `mcq-p1`, and `mcq/p1`, `p2`, `p3`, `p5`, `p6`, `p8`, `p9`, `p12`, `p13`, `p14` (image sets).
- Professor's Current Affairs: January, April, May, June, September, October, November and December 2026 (`mcq/p4`, `p10`, `p11` and earlier folders).
- Not among the images given: Gyanbari sheet pages 11, 12, 15, 18 (possibly), Magic Math page 338, sandhi sheet 7 (nos. 301-353), Sept 2026 pages 29, 66, 78, May 2026 pages 8-41, 52-53, 56-64, 78; April 2026 has only pages 3, 4, 6, 27-34, 36-48 and January 2026 only 2, 6-8.
