# Bandroom — Cambridge IELTS 21 Academic

A frontend-only Next.js practice application using the Cambridge 21 Academic PDF and audio supplied in `assets/`.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use the test cards to start a full mock or an individual skill. The interface is English to support exam practice.

## Static production build

```sh
npm run build
```

Deploy the generated `out/` directory to a static host. There is no database or application server dependency.

## Practice behavior

- Listening plays the supplied MP3 sequence once, advances between parts, and starts a two-minute answer check after playback. Browser autoplay restrictions may require one Play click.
- Reading and Writing have 60-minute deadlines. Writing includes separate word counts for both tasks.
- Speaking is self-practice with the original prompts, the Part 2 preparation and speaking timer, and optional microphone recording. An examiner is required for an official Speaking score. Writing is reviewed using the supplied candidate samples and examiner comments.
- Reading and Listening are marked using the book answer keys, with estimated bands. Review also displays the original passage or transcript and highlights the relevant source area. The locations for NOT GIVEN questions refer to the related context.
- Completed attempts are stored in browser localStorage. Speaking audio stays in memory during the current review session. A refresh during an active attempt ends that attempt.

## Data layout

- `data/exams.js`: test sections, question types and keys.
- `data/evidence.js`: curated PDF locations for review.
- `data/audio.json`: original audio track order and file durations.
- `data/speaking.json`: prompts extracted from the supplied PDF.
- `public/exams/`: page images preserving the original questions, figures, scripts and samples.
- `public/audio/`: copies of the supplied recordings.

On macOS, regenerate the PDF page images and extracted metadata with:

```sh
swift scripts/extract.swift assets/Cambridge-IELTS-21-Academic/Cambridge-IELTS-21-Academic.pdf public/exams
```

For additional Cambridge books, add their assets and question metadata using the same structure.
