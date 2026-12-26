# Bandroom — Cambridge IELTS Academic

Frontend-only Next.js practice app with JSX and Tailwind CSS v4. The runtime uses structured constants and supplied MP3 recordings. Cambridge IELTS 21 Academic is the first registered book.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use the test cards to start a full mock or an individual skill.

## Build and validate

```sh
npm run validate:data
npm run build
```

Deploy the generated `out/` directory to a static host. There is no application server or database dependency.

## Architecture

```text
app/                        Next.js App Router entry points (.jsx)
components/
  ui/                       Reusable Tailwind UI primitives
  branding/                 Logo and skill icons
features/
  library/                  Workspace, book selector, test cards and attempt history
  exam/
    Exam.jsx                Exam session, timing and navigation
    skills/                 Listening, Reading, Writing and Speaking renderers
    components/             Question types, source text and interactive SVG figures
  review/                   Results and source evidence
styles/
  theme.css                 Tailwind v4 design tokens and source configuration
  base.css                  Shared typography and accessible interaction styles
data/
  books/
    index.js                Book registry and lookup functions
    cambridge-21-academic/
      index.js              Book metadata and test registration
      tests/                Separate constants file per test
lib/                        Grading, formatting and backward-compatible local history
public/audio/<book-id>/      Audio files isolated by book
scripts/                    Local PDF extraction and data validation
```

`components/ui` contains consistent `Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Radio`, `Checkbox` and `Modal` components. Build future screens with these primitives and Tailwind utilities. Feature styles use `@apply` only where a shared selector or complex layout is useful, with theme references to the common design tokens. Adjust the main colors, type and radius in `styles/theme.css`.

## Add another Cambridge book

1. Create a book folder in `data/books/`, for example `cambridge-20-academic`, and a `tests/` subfolder. Follow the structure of the existing Cambridge 21 test constants for question groups, answer keys, audio tracks, passage text, transcripts, evidence references, Writing tasks and sample answers, Speaking prompts and chart data.
2. Add the source-derived audio tracks to `public/audio/cambridge-20-academic/`. Each Listening track's `file` is relative to that book's `audioDirectory`.
3. Create the book's `index.js` with an immutable unique `id`, book number, title, short title, module, edition, audio directory and the array of actual tests. Each test has a numeric `id` unique within that book and its four skill objects. Use real extracted test data, not placeholders.
4. Import the book into `data/books/index.js` and add it to the `books` array. The library then exposes the book selector automatically. Exam, Review and history lookup use both `bookId` and `testId`, so identical test numbers in different books do not collide.
5. Run `npm run validate:data`. The validator checks every registered test, question number, answer option, evidence reference, sample and audio file. Only a genuinely new visual format requires adding a new renderer to the existing SVG components.

Completed legacy attempts that predate the book registry are interpreted as Cambridge 21 Academic and remain reviewable.

## Question types and practice

- Inline inputs inside notes, forms, summaries, flowcharts and HTML tables.
- Native single-answer radios, limited-count multiple-answer checkboxes and true/false/not given or yes/no/not given groups.
- Matching with accessible select controls and draggable options. Map questions also allow clicking SVG locations.
- Reading passages are selectable HTML text with highlighting. Writing figures are interactive SVGs based on the source diagrams.
- Review includes question-specific evidence in the passage or transcript. For NOT GIVEN questions, it identifies the related context.

The Listening recording plays automatically when permitted by the browser and advances between parts. Reading and Writing have 60-minute deadlines. Speaking is self-practice with optional local microphone recording and Part 2 preparation. Writing and Speaking are self-assessed. Completed attempts are stored in browser localStorage. Speaking recordings are available for the current review session. A refresh during an active attempt ends that attempt.

## Development-only extraction

The supplied PDF, raw extraction JSON and rendered page references are ignored by Git and can be removed locally without affecting the site. On macOS, regenerate reference data for proofreading or future development with:

```sh
swift scripts/extract.swift assets/Cambridge-IELTS-21-Academic/Cambridge-IELTS-21-Academic.pdf assets/.extracted-pages
```

This produces `data/pages.json` and local JPEG references outside `public/`. The extracted text was structured into the test constants and manually corrected where obvious OCR artifacts were found. Candidate Writing mistakes are intentionally preserved. Further proofreading of the extracted prose against the book is recommended before production use.

The source PDF was included in the repository's original commit. Its removal from the current tracked files does not remove older Git history.
