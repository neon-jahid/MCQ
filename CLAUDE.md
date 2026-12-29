# MCQ Test Bank

Static React 19 + Vite site (no backend). MCQ bank for job preparation, organised by category.
The user writes in Bangla / Banglish; reply the same way. UI text is English.

Read this file instead of exploring the whole project. Open only the file you need to change.
Update this file when the structure or data format changes.

## Commands
- `npm run dev` – local server
- `npm run check` – validate question data (run after every data change)
- `npm run lint`, `npm run build`

## Map
| Path | What it is |
|---|---|
| `src/App.jsx` | hash routing, theme, top nav, category tabs |
| `src/lib.js` | data loading, set helpers, localStorage |
| `src/pages/Home.jsx` | full-width home: hero with warm-up question, exams, subjects, guides (styles in `Home.css`) |
| `src/pages/ModelTest.jsx` | timed exam, negative marking, result |
| `src/pages/Reading.jsx` | set-wise questions with correct answer |
| `src/pages/Study.jsx` | topic list; per topic "Read" or "Practice" (used by exams and subjects) |
| `src/pages/Progress.jsx`, `src/tracker.js` | `#/progress` dashboard: warm-up record and test, model test scores. User names in `src/users.js` (no password; every saved key goes through `userKey`) |
| `src/pages/Guide.jsx`, `src/components/Markdown.jsx` | learning guides |
| `src/components/` | `Question.jsx`, `SetPicker.jsx`, `SectionHeading.jsx` |
| `src/mobile.css` | phone layout (max-width 700px), bottom tab bar; loaded after all other styles |
| `src/App.css`, `src/index.css` | styles; colour variables and dark theme in `index.css` |
| `public/data/categories.json` | exam categories: `bank-it`, `bcs`, `primary`, `others` |
| `public/data/subjects.json` | shared subjects: `bangla`, `english`, `math`, `iq`, `gk`, `ict` |
| `public/data/guides/` | `index.json` + `<guide>/<lesson>.md` |
| `public/data/<category-id>/*.json` | questions; `images/` for figures |
| `mcq-inbox/` | screenshots from the user waiting to be added |
| `legacy/index.html` | old single-file version, not used |

Routes: `#/`, `#/<category>/test`, `#/<category>/reading`, `#/<category>/study[/<subject>/<topic>]`,
`#/subject/<subject>[/<subject>/<topic>]` (all exams together), `#/guide[/<guide>/<lesson>]`.

## Data format
Exam category entry in `categories.json`:
```json
{ "id": "bcs", "name": "BCS", "description": "...", "files": ["from-screenshots.json"],
  "test": { "minutes": 120, "negative": 0.5, "note": "" } }
```
`test` is required. `sections` (optional) groups subjects into exam paper parts, see `bank-it`; default is one per subject.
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

## Adding MCQs from screenshots
1. Read every image in `mcq-inbox/` (not `done/`). A sub-folder name (`bank-it`, `bcs`, `primary`, `others`) is the category id.
2. Category: the sub-folder, or what the user says. If unclear, ask. New category: add it to `categories.json`.
3. Transcribe exactly, in the original language (Bangla stays Bangla). Never invent unreadable text; report it.
4. Answer: use the one marked in the screenshot. If none, solve it and tell the user which answers were yours. If the marked answer looks wrong, keep the user informed.
5. Append to `public/data/<id>/from-screenshots.json` (list it in `files`). Reuse existing topic names. No `set` unless asked.
6. If a question needs a figure, save the image under `images/` and set `image`.
7. `npm run check`, then move processed screenshots to `mcq-inbox/done/`.

## Learning guides
Markdown in Bangla. The renderer supports only `##` headings, `-` and `1.` lists, tables, paragraphs, `**bold**`, `*italic*`.
New lesson: add the `.md` file and list it in `guides/index.json`. Keep changing facts (office holders, budgets, rankings) out.

## Already added
- `mcq-p1` (page scans of Professor's Current Affairs, Dec 2026; the scans live under `mcq/`, git-ignored, and may have been removed): every page given is in.
  Four-option MCQs are in `others`, `bcs`, `primary`; answer-only questions and facts are in `<category>/qa-*.json`;
  articles and notes are guide lessons. Do not add these pages again.
- `mcq/p1/` (30 images: science/health facts, sandhi list, Sub-Registrar 2003 MCQs): all in `others/p1.json`.
- `mcq/p2/` (30 images: Pothik Sir BCS MCQs, samajseba suggestion MCQs, science facts): all in `bcs/p2.json` and `others/p2.json`.
- `mcq/p3/` (20 images: Pothik Sir BCS GK MCQs 16-235): all in `bcs/p3.json`.
- October 2026 issue (`mcq/p4/`, 15 two-page scans): all in `others/oct-2026.json` and `oct-*` guide lessons.
- `mcq/p5/` (30 images: Pothik Sir BCS GK MCQs 236-568): all in `bcs/p5.json`.
- `mcq/p6/` (35 images: science suggestion pages, sandhi lists, Sub-Registrar MCQs): new ones in `others/p6.json`; repeats of existing questions were left out on purpose. Sandhi sheet 7 (nos. 301-353) was not in the images.
- `mcq/p8/` (30 images: BCS Ural sample pages, Magic Math algebra): new ones in `bcs/p8.json`, `others/p8.json` and `p8-*` guide lessons; repeats left out.
- November 2026 issue, 40 page images directly in `mcq/` (`..._NNN.jpg`): all in. Questions are in `<category>/nov-2026.json`,
  the Combined Bank Job model test is `bank-it` set 11, university/medical/cadet material is in `others`.
