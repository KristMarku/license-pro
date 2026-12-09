# Imazheri Quiz

Albanian quiz app based on mami-quiz, preserving the quiz engine and styling.

## Development

Run npm install, then npm run dev. Use npm run build for production and npm run lint for code checks.

## Questions

The Mami question banks in src/questions/mami/ are temporary copied content. Replace them with imaging questions and update src/data/structure.json to match the new files and topics.

Questions use { id, question, answers, correct, explanation }, optionally image and imageAlt. IDs should be unique and correct is a zero-based answer index. Lessons use all questions in order or shuffled; Provimi selects up to 50 random questions.

No Git repository or hosting connection was copied. Netlify static build settings are included.
