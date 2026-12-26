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
npm run validate:logic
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

Follow [the book import guide](docs/ADDING_CAMBRIDGE_BOOK.md) for the complete workflow from a supplied PDF and audio to verified interactive tests. Repository-level [agent instructions](AGENTS.md) direct coding agents to use this guide automatically when you ask to add a new book.

Completed legacy attempts that predate the book registry are interpreted as Cambridge 21 Academic and remain reviewable.

## Question types and practice

- Inline inputs inside notes, forms, summaries, flowcharts and HTML tables.
- Native single-answer radios, limited-count multiple-answer checkboxes and true/false/not given or yes/no/not given groups.
- Matching with accessible select controls and draggable options. Map questions also allow clicking SVG locations.
- Reading passages are selectable HTML text with highlighting. Writing figures are interactive SVGs based on the source diagrams.
- Review includes question-specific evidence in the passage or transcript. For NOT GIVEN questions, it identifies the related context.

Exam conditions are the default. Listening recordings play once and advance automatically, followed by two minutes to check answers. The last track can define an examEnd timestamp to exclude its paper-test closing sequence. Reading and Writing each have a 60-minute deadline and submit automatically. A full mock proceeds through the skills without a break. Flexible practice allows early submission. Speaking is a 14-minute guided simulation with a one-minute Part 2 preparation period, up to two minutes for the long turn, and optional microphone recording. Writing and Speaking use manual criteria-based estimated bands. Writing Task 2 receives double weight. Overall band is calculated when all four estimated scores are available. Listening and Reading conversions are approximate and can be overridden with per-test bandThresholds. Completed attempts are stored in browser localStorage. Speaking recordings are available for the current review session. A refresh during an active attempt ends that attempt.

## Development-only extraction

The source assets directory is ignored by Git. Keep any source PDF locally for proofreading. Raw extraction JSON and rendered page references are temporary and can be removed without affecting the site. Runtime MP3 files are stored once under public/audio. On macOS, regenerate reference data for proofreading or future development with:

```sh
swift scripts/extract.swift assets/Cambridge-IELTS-21-Academic/Cambridge-IELTS-21-Academic.pdf assets/.extracted-pages
```

This produces `data/pages.json` and local JPEG references outside `public/`. The extracted text was structured into the test constants and manually corrected where obvious OCR artifacts were found. Candidate Writing mistakes are intentionally preserved. Further proofreading of the extracted prose against the book is recommended before production use.

The source PDF was included in the repository's original commit. Its removal from the current tracked files does not remove older Git history.
