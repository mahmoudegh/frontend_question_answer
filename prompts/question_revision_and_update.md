Read AGENTS.md first and follow it strictly (sections 3, 4, 5, 6, 9, 11, 12).

Task: review and update one question in data.json.

The owner copied this object from the page:

```json
<paste the copied object here>
```

Owner's note (optional): <what looks wrong or what should be improved, or leave empty>

1. Find the item by `questionId` in data.json. If it does not exist, stop and tell me. Data.json is the truth; if its current answer differs from the pasted `answer`, mention the difference in the report.
2. Find its section and use that section's source from section 6. If the section is vue-js, nuxt-js, react-js, next-js or typescript, get the current stable version first (`npm view <package> version`).
3. Fetch the source live (never rely on memory), and read the release notes since the item's `reviewed` date.
4. Check the question and the answer, both languages, against the source (and address the owner's note if there is one).
   - Correct as is: set only `reviewed` = today (`date +%F`).
   - Wrong, outdated or unclear: fix `a.en` and `a.ar` together (and `q` only if it is misleading), then set `updated` and `reviewed` = today. Keep the id unchanged.
   - Cannot be verified: leave both dates untouched and say why.
5. Change only this item. Do not touch other items, ids, or any file other than data.json.
6. If you have no web access, stop and say so. Do not change any date.
7. Run the validation from section 11, then write a short report in Arabic: the source and version used, what changed and why (show the old and new answer in both languages), and the dates.