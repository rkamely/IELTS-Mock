# Bandroom agent instructions

## Adding Cambridge IELTS books

When the user supplies a Cambridge IELTS Academic book (PDF) and its Listening audio and asks to add the book, treat it as a complete book import. Follow [docs/ADDING_CAMBRIDGE_BOOK.md](docs/ADDING_CAMBRIDGE_BOOK.md) from source inventory through verification. The existing Cambridge 21 integration is the working example. The user does not need to repeat the workflow or choose routine implementation details.

- Add every test in the supplied Academic edition, with all four skills, answer keys, passages, transcripts, question-level evidence, Writing sample answers and the supplied Listening recordings. Confirm missing or unreadable source material with the user when it blocks faithful completion.
- Store each test in its own constants file, register the book in the shared catalog, and keep book-specific data separate from reusable exam logic.
- Render questions and full Reading text as interactive HTML using the existing JSX/Tailwind UI kit. Rebuild supplied exam diagrams and maps as data-driven SVG or HTML. Use the existing question controls and extend shared renderers for genuinely new formats.
- Preserve the supplied source wording, numbering, acceptable answer alternatives, word limits and visual information. Verify extraction against the PDF. Never invent missing content or present guesses as verified source data.
- Keep source PDFs and extraction artifacts in ignored development paths. Store runtime audio once under `public/audio/<book-id>/`. Use the audio supplied by the user.
- Preserve the common IELTS exam conditions, scoring, review, flexible practice and browser history for all existing and new books. The current Speaking workflow is a guided simulation, with manual Writing and Speaking assessments.
- Complete data and logic validation, production build and browser checks described in the import guide. Report any remaining source ambiguities or unsupported formats explicitly.

## Project conventions

- Next.js App Router, JavaScript/JSX and Tailwind CSS v4. The project is frontend-only and statically exported.
- Reuse `components/ui/`, the four skill components under `features/exam/skills/`, shared question and visual renderers, and `lib/exam-rules.js` / `lib/exam.js`.
- Use the catalog in `data/books/index.js` and stable `bookId` + `testId` identities throughout exam sessions, reviews, audio paths and saved attempts. Keep legacy history compatible.
- Keep the existing blue theme and use `styles/theme.css` for design tokens.
- Run `npm run validate:data`, `npm run validate:logic` and `npm run build` before reporting a book import complete.
