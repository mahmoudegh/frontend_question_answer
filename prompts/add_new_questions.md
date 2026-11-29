Read AGENTS.md first and follow it strictly (sections 2 to 9, 11 and 12).

Task: process the uploaded file `<FILE_PATH>`, which contains interview questions (with or without answers, in Arabic only or Arabic and English). Add only what is missing to data.json, and verify everything before adding it.

1. Read the file (extract the text first if it is a PDF, Word or image). Read data.json fully and save the list of all existing item ids.
2. Extract the real interview questions. Ignore headings, intros, numbering noise and duplicates inside the file. Split compound questions only if each part stands alone.
3. Compare each question with data.json by meaning, not by wording (Arabic vs English, synonyms, different phrasing), and classify it:
   - NEW: not covered, so add it.
   - DUPLICATE: already covered well, so skip it and note the existing id.
   - DUPLICATE, BETTER ANSWER: covered, but after verification the file's answer is clearly stronger (more accurate, clearer, or up to date). Update `a.en` and `a.ar` together, keep the id and `q.en`, and set `updated` and `reviewed` = today.
   - PARTIAL OVERLAP: add a new question for the missing part, or improve the existing answer if the missing part is small. Never create two items answering the same thing.
4. Verify every NEW question and every answer you plan to write or update, following AGENTS.md sections 5 and 6:
   - Check the question itself (false premise, ambiguous, pure opinion, no interview value). Rewrite or reject it if needed.
   - Fetch the live source listed for the item's section in the section 6 table. For vue-js, nuxt-js, react-js, next-js and typescript, get the current stable version first (`npm view <package> version`). Never rely on memory, and never copy the file's answer: its answers are hints, not truth.
   - If it cannot be verified, do not add it. List it under "needs review" with the reason.
   - If you notice a factual error in an existing answer while checking, fix it (both languages), update the dates, and flag it.
5. Choose the section. Use an existing one when the topic fits (OOP goes in `oop`, patterns in `design-patterns`). If none fits, create a new section: choose and verify its source first using the rule "Choosing the source for a new section" in section 6, add its row to the table, then add the items. If no working source exists, do not create the section.
6. Write each new item in the site's style (sections 4, 8 and 9):
   - `id` = slug of the English question, permanent and unique (section 3).
   - `q.en` and `q.ar`: short, direct, self-contained and keyword-rich (no "it", "this"), because the page builds the YouTube search link automatically from the section title plus the question text. Do NOT add any URL field and never invent video links.
   - `a.en` and `a.ar`: plain text, 1 to 3 sentences, code in backticks, same meaning in both languages, technical terms in English with `الـ` in Arabic. Write them in your own words from the verified source.
   - `updated` and `reviewed` = today (`date +%F`).
   - Place the item at the end of its section, or right after the most related item.
7. Do not touch existing ids, the order of existing items, or any file other than data.json (and the section 6 table in AGENTS.md only if you created a new section). Save data.json after each section so progress is never lost.
8. If you have no web access, stop and say so. Nothing can be verified, so do not add anything.
9. Run the validation from section 11 (ids unique and all old ids still present, both languages complete, dates valid, translation parity). Fix anything that fails.
10. Write the report from section 12 in Arabic: added items (id, section, topic), new sections with the chosen source and reason, updated answers, fixed errors, duplicates skipped (file question to existing id), needs review or rejected (with reasons), the translation check, source URLs and versions used, and the item counts before and after.