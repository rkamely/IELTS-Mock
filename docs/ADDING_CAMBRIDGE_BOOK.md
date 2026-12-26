# Importing a Cambridge IELTS Academic book

This is the end-to-end workflow for adding books such as Cambridge IELTS 20 Academic, 19 Academic and later editions. A request to add a supplied book and audio includes the entire workflow below. Cambridge 21 Academic is the reference implementation. Read the actual source and current code before making changes because future editions may use different layouts and question types.

## 1. Inventory source material

- Identify the book number, Academic module, edition/year, and exact tests using the supplied PDF. A typical Cambridge book contains four complete tests. Confirm the actual contents from the book.
- Find the Listening audio supplied with that edition, and map each track to its test, part and within-part order. Compare filenames with the recordings and transcripts when ambiguous.
- Locate all question pages, Reading passages, Writing tasks and figures, Speaking prompts and cue cards, Listening scripts, Listening/Reading answer keys, and candidate Writing answers with examiner comments.
- Record the source page ranges during extraction so every test can be checked against the PDF. PDF page indices can differ from printed page numbers.
- If a PDF, recording, answer key or sample is missing or unreadable, ask for that source when necessary. Use the material provided by the user and retain the actual test order. Do not invent missing questions, transcripts, keys, figures, examples or ratings.

## 2. Extract and verify locally

Place the source PDF and audio in the ignored `assets/` directory, or use their supplied local paths. On macOS, the repository already has a PDFKit extraction helper:

```sh
swift scripts/extract.swift assets/<book-folder>/<book-file>.pdf assets/.extracted-pages
```

It creates `data/pages.json` with page text and normalized text coordinates plus JPEG reference pages in the output directory. Review the script before running it: its current rendered page range is based on Cambridge 21. Adapt the range or render the relevant pages separately if the next book has a different layout. Use local OCR for scanned or poorly extracted pages when needed.

Use both the extracted text and rendered pages:

- Read columns, tables, footnotes, graphs and diagrams in the intended order. Correct extraction artifacts such as broken line wrapping, misplaced question numbers, OCR substitutions and split words.
- Compare all questions, option letters/text, blank positions, instructions and word limits against the source pages. Check all 40 Listening and 40 Reading key entries per test against the book's actual answer key.
- Preserve proper names, figures, units, dates, spelling, punctuation and meaningful paragraph breaks. Keep original mistakes in candidate Writing samples when the book presents them as candidate responses.
- Compare the complete Reading passages and Listening scripts with the source. Never infer a missing passage or script from the answer key.
- Rebuild each figure from the actual source geometry or values. Do not reuse a Cambridge 21 figure from another question simply because it has the same category.

The automated validator verifies structure and some consistency properties. It cannot establish that extracted material matches the original book. Complete source-level proofreading as part of the import.

## 3. Add the book's data files

Use one book directory, one registry entry per book and one constants file per actual test:

```text
data/books/
  index.js
  cambridge-20-academic/
    index.js
    tests/
      test-1.constants.js
      test-2.constants.js
      test-3.constants.js
      test-4.constants.js
public/audio/
  cambridge-20-academic/
    <supplied MP3 files>
```

Replace the example number with the supplied book number. Follow the naming and export style in `data/books/cambridge-21-academic/`. Each constants file exports a test object such as `test1` with numeric `id` and the four case-sensitive keys `Listening`, `Reading`, `Writing`, `Speaking`.

Do not duplicate the four skill components per test or book. The existing components render test-specific constants through the shared exam and review system.

### Listening and Reading data

Both skills have an `answers` array of 40 entries in exact question-number order, a `pairs` array, and ordered `sections`.

| Skill | Sections | Required section fields |
| --- | --- | --- |
| Listening | Four parts | `title`, inclusive `range`, `groups`, `transcript` |
| Academic Reading | Three passages | `title`, inclusive `range`, `groups`, `passage` |

Listening also has ordered `tracks`. Each question and inline blank uses the original global number 1–40 inside that skill, including across section boundaries. Every section/group range is inclusive. Use the actual section boundaries in the book.

Store answers as strings, with accepted alternatives separated by `/` as in the existing constants. Preserve all alternatives and translate source optional-word notation into explicit accepted variants where applicable. If a literal slash is required, use the array-of-alternatives support in `lib/exam.js` and adapt the validator and relevant rendering paths to handle it consistently. Do not broaden acceptable answers merely to make validation pass.

For each two-answer multiple-choice group, put the starting number in `pairs`, e.g. `[21, 23]` for groups 21–22 and 23–24. The two correct option values are stored at the corresponding positions in `answers`; the grader accepts either order and counts each distinct correct selection. If a new source has a multi-answer group with a different size, extend the shared grading and validation logic for that format.

### Question groups

Use the existing schema in `features/exam/components/Questions.jsx`. Every group has `type`, `range`, `instructions` and optional `title` / `limit` (the original word-limit text). All options are objects `{ value, text }`.

| Type | Additional fields | Interactive control |
| --- | --- | --- |
| `gap` | `body`: string array, `layout` | Inline text input |
| `table` | `headers`, `rows` | HTML table with inline fields |
| `gap-match` | `body`, `layout`, `options` | Select or drag option into the blank |
| `radio` | `questions`: `{ number, text, options }` | Single-answer radio, including TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN |
| `multi` | `prompt`, `options` | Restricted-count checkboxes |
| `match` | `questions`: `{ number, text }`, `options` | Accessible selects and draggable options |
| `map` | Same as matching plus `visual` | Clickable SVG location plus select |

Use `{12}` syntax for the numbered blank in a body line or table cell. The renderer recognizes `# ` for a heading, `• ` for a bullet and `layout: "flow"` for a flow chart. Preserve the source's layout and distinguish text-entry completion from selecting words/letters in a list. A new question type needs an explicit reusable renderer, grading support when applicable and validation.

### Reading passages, Listening scripts and answer evidence

A passage or transcript is an ordered array of text blocks using the following structure (synthetic example):

```js
{
  text: "The meeting begins at nine.",
  questions: [12],
  evidence: { 12: [22, 26] }
}
```

`questions` contains the global question numbers to which the block relates. `evidence` maps each relevant question number to a JavaScript string offset pair `[start, end]` with an exclusive end. The example highlights `nine`. Blocks without evidence can use `questions: []`. Compute offsets after all text normalization, using the final stored string, and check `text.slice(start, end)` visually. Keep every paragraph and speaker turn, including those without direct answers.

- Every objective question must have genuine evidence in its own section. Map the exact supporting or contradicting phrase and retain surrounding context. Some answers depend on multiple blocks.
- For paraphrases, matching, or headings identify the source statement/paragraph that justifies the answer. For FALSE/NO show the contradictory information. For NOT GIVEN identify related context without claiming the absent information is present.
- The complete script or passage is available in Review, with question-specific highlighting via `SourceText.jsx`. The Listening transcript and answer key must stay hidden during the active exam.

### Writing

Provide both tasks in `Writing.sections`. Each task uses `title`, `minimum`, `minutes`, `prompt`, `instructions`, optional `visual`, and `sample`.

- Task 1 has a 150-word target, about 20 minutes suggested and the actual supplied Academic figure(s).
- Task 2 has a 250-word target and about 40 minutes suggested. Both tasks share the 60-minute Writing timer.
- `sample` contains `band`, `answer` (array of paragraphs), `examiner` (array of comments), and `overview` (array, empty when absent) from the end of the source book. Match each sample to its correct test and task. Preserve the rating and candidate wording. If a book provides a different sample structure or multiple samples, extend the shared review/data validation to represent them faithfully.
- Review must show the user's actual response, word count, original prompt, relevant samples and manual assessment criteria. A candidate sample's band belongs to that sample.

### Speaking

Store all three source parts as ordered `{ title, prompt }` sections. Preserve interview questions, cue card instructions/bullets and discussion question topics. Check how `Speaking.jsx` parses the supplied prompt format; the current guided view recognizes the Cambridge 21 bullet and example-question formatting. If the new edition differs, improve the shared parser or use structured question arrays and retain compatibility with existing prompts.

The guided simulation uses the common Speaking phases and optional mic recording. Reveal prompts at the appropriate stage. Review provides the complete prompt and recorded response when available. Manual assessment uses the four Speaking criteria.

## 4. Rebuild figures and question controls

Use JSX and the existing Tailwind CSS v4 UI kit in `components/ui/`. Render full Reading content as selectable HTML. Use semantic native inputs, labels, accessible keyboard interactions and the shared question navigation/flag mechanisms. Show answers in their question context, rather than a separate generic answer sheet.

`features/exam/components/Visual.jsx` supports map, line-chart, floor-plans, rain-shadow and pie-table figures from Cambridge 21. Some renderers have source-specific labels, legends or fixed geometry (particularly the existing coal-mine map). Inspect them before reusing a visual type with new data. Generalize the renderer or add a new reusable variant if necessary. Keep figure data in the test constants.

Rebuild source maps, plans, charts, diagrams, tables and processes in SVG or semantic HTML. Ensure labels, numbers, units, axes, proportions, directions, legends, options and relative locations are faithful to the source. Map locations should be selectable by mouse and keyboard and update the same answer state as the question's select control. Make diagrams legible when expanded and on smaller screens. The PDF or cropped page images must not be required during the exam or review.

## 5. Integrate supplied Listening audio

Copy only the supplied runtime MP3 files into `public/audio/<book-id>/`. The originals can remain in ignored source storage for development. Do not commit another copy in `assets/`.

For each test, populate the ordered `Listening.tracks` array:

```js
{ file: "example-track.mp3", part: 1, duration: 123.45 }
```

- `file` is relative to that book's `audioDirectory`. Preserve the exact case of filenames and map every recording to the right part.
- `duration` is the actual full media duration in seconds, measured with a local media inspector, e.g. `ffprobe` if installed, or browser audio metadata. Do not use the duration of a similarly named file.
- A paper-test recording may have a closing announcement and an answer-transfer pause. Inspect the final recording against the transcript and its closing timeline. If needed, add `examEnd` in seconds to the final track only, after the last answer-bearing speech and before the paper-test closing sequence. Confirm the boundary by listening where possible; waveform inspection can identify candidate boundaries but cannot verify spoken content by itself. Report any uncertain boundary. Preserve the full original audio for review.
- Verify that recordings play automatically when browser autoplay is permitted, play sequentially once, handle blocked playback with the existing resume action, advance through all four parts, and enter the shared two-minute answer-check period once at the end. Use the existing audio hook in `features/exam/hooks/useListeningPlayback.js`; do not introduce a separate timer for the new book.
- In Review, each Listening part must replay the relevant original tracks.

## 6. Register and integrate

Create the book's `index.js` with a unique, stable ID like `cambridge-20-academic`, actual `number`, `title`, `shortTitle`, `module: "Academic"`, `edition`, `audioDirectory: "/audio/cambridge-20-academic"`, and all test objects in `tests`. Follow Cambridge 21's exported catalog object shape.

Import the new book into `data/books/index.js` and add it to `books`. Existing library, book selector, exam, review and history should use these registry entries automatically. Do not change the legacy book ID or existing book/test identities. Preserve existing books and the user's previous attempts. The library must show the real test count and support a full mock or any individual skill for the new book.

Keep the common exam rules in `lib/exam-rules.js`, grading in `lib/exam.js`, orchestration in `features/exam/Exam.jsx` and review in `features/review/`:

- Default Exam conditions: automatic timed submission and full-mock skill progression Listening → Reading → Writing → guided Speaking. Flexible practice allows early submission.
- Listening follows recording duration plus 120 seconds to check answers. Reading and Writing each have 60 minutes. The guided Speaking simulation follows the shared 14-minute schedule including one minute of preparation for Part 2.
- Listening and Reading each score 40 objective questions with estimated band conversions. Use per-test `bandThresholds` only if reliable source-specific thresholds are available. Writing Task 2 counts twice toward the manual estimated Writing band. Speaking has a manual estimate. Overall band requires four skill scores.
- Keep the existing blue theme, frontend-only static export, reusable UI kit and book-aware local history.

## 7. Validate and verify

Run all three commands from the repository root:

```sh
npm run validate:data
npm run validate:logic
npm run build
```

For four newly added tests, the total objective question count should increase by 320. The validator covers registry lookup, section and question ranges, keys, option references, evidence coverage/offset bounds, samples, audio paths and legacy history. Extend the validator if a new genuine format requires it; keep checks for existing books.

Complete a source comparison of all imported questions, answer keys, passages/scripts, writing sample answers, diagrams and audio assignments. Automated validation cannot replace this step.

Use the running app or static export in a browser to verify the new book:

- Select it in the library and open every test in the correct edition. Verify all four skill entry points and the full mock option.
- Exercise every distinct question-group type present, including typing, radio buttons, limited checkboxes, matching, inline blanks, SVG maps, keyboard access, flags and section navigation. Check passages and figures against the source.
- Test audio playback for every test, including correct track order, autoplay fallback, final track cutoff if present, two-minute check and review replay.
- Test automatic timing transitions through a full mock with simulated elapsed time in browser tests if available. Verify the default exam conditions and flexible practice.
- Verify correct, incorrect and unanswered answers, accepted alternatives and paired answers. Confirm answer evidence, full passages/scripts, correct Writing samples, Speaking prompts and manual score calculations appear in Review. Ensure new attempts reopen using the correct book and test IDs, including when another book has the same test number.
- Verify the newly registered book and Cambridge 21 still work and the production export contains the expected audio paths.

Document the actual verification performed and disclose any source ambiguity, unverified content or renderer limitation. Resolve recoverable issues before reporting completion.

## 8. Clean up and report

Remove temporary extraction JSON, rendered page caches and browser-test artifacts generated during this import when no longer needed. Keep user-supplied source PDFs in ignored local paths for proofreading. Keep the final authored constants, reusable components and runtime audio only in the intended tracked paths. Check the Git diff for accidental source PDF, page image or duplicate MP3 additions.

Report in the user's preferred language the actual book/edition, test count, skills integrated, source-verification coverage, audio/figure work, and validation/build results. Mention unresolved issues honestly. Follow the user's instructions regarding commit/push.
