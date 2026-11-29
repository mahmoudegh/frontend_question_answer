Read AGENTS.md first and follow it strictly (sections 3, 4, 5, 6, 9, 11, 12).

Task: full review and update of every question in data.json.

1. Run the URL check from section 6. If a source URL is broken, find the current official URL, fix the table, and note it for the report.
2. Go through the sections in table order. For each section:
   - For vue-js, nuxt-js, react-js, next-js and typescript, get the current stable version first (`npm view <package> version`) and record it.
   - Fetch the section's source live (never rely on memory), and read the project's release notes since the oldest `reviewed` date in that section.
   - Review every item, oldest `reviewed` first. Check the question and the answer, both languages, against the source.
     - Correct as is: set only `reviewed` = today (use `date +%F`).
     - Wrong, outdated or clearly unclear: fix `a.en` and `a.ar` together (and `q` only if it is misleading), then set `updated` and `reviewed` = today.
     - Cannot be verified (source unreachable, or outside the source's coverage): leave both dates untouched and list it as "not reviewed" with the reason.
   - Do not reword answers that are already correct. Save data.json after each section so progress is never lost.
3. Check translation parity for every changed item (AGENTS.md section 9).
4. Do not add new questions, and do not touch ids, existing item order, or any file other than data.json.
5. If you have no web access, stop immediately and say so. Do not change any date.
6. Run the validation from section 11, then write the report from section 12 in Arabic. Include a per-section summary (reviewed, updated, not reviewed), the versions used, and the URLs you changed.