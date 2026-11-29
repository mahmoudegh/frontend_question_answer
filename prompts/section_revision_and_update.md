Read AGENTS.md first and follow it strictly (sections 3, 4, 5, 6, 9, 11, 12).

Task: review and update the section `<SECTION_ID>` in data.json.
(Valid ids: html, css, javascript, oop, design-patterns, typescript, vue-js, nuxt-js, react-js, next-js, performance-security.)

1. Confirm the section id exists in data.json and in the section 6 table. If not, stop and tell me.
2. Run the URL check from section 6 for this section's URLs only. If a URL is broken, find the current official one and fix the table.
3. If the section is vue-js, nuxt-js, react-js, next-js or typescript, get the current stable version first (`npm view <package> version`) and record it.
4. Fetch the section's source live (never rely on memory) and read the project's release notes since the oldest `reviewed` date in this section.
5. Review every item in this section, oldest `reviewed` first. Check the question and the answer, both languages, against the source.
   - Correct as is: set only `reviewed` = today (`date +%F`).
   - Wrong, outdated or clearly unclear: fix `a.en` and `a.ar` together (and `q` only if it is misleading), then set `updated` and `reviewed` = today.
   - Cannot be verified: leave both dates untouched and list it as "not reviewed" with the reason.
6. Do not reword answers that are already correct. Do not add or remove items, and do not touch other sections, ids, or any file other than data.json. If you spot a missing important topic, mention it in the report instead of adding it.
7. If you have no web access, stop and say so. Do not change any date.
8. Run the validation from section 11, then write the report from section 12 in Arabic (version used, source URLs, what changed and why, what was not reviewed).