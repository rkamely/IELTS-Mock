# Bandroom — Cambridge IELTS 21 Academic

Frontend-only Next.js IELTS practice app. The runtime uses structured constants and the supplied MP3 recordings. The source PDF is only a local development input.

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

- `data/tests/test-1.constants.js` through `test-4.constants.js`: each test's passage text, question groups, answer keys, audio order, transcripts, evidence references, Writing tasks and sample answers, Speaking prompts and chart data.
- `data/exams.js`: lookup, grading and estimated band conversion.
- `app/components/Exam.js`: shared exam session, navigation, timing and transitions.
- `app/components/skills/`: the separate Listening, Reading, Writing and Speaking renderers.
- `app/components/ui/`: reusable interactive question controls, tables, matching, source text, highlighting and SVG visuals with the shared UI kit stylesheet.
- `app/components/Review.js`: answer grading, text-based source evidence, transcript replay and Writing samples.
- `public/audio/`: supplied audio files used by the app.

## Question types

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
