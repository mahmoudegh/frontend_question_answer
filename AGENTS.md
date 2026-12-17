# AGENTS.md

Instructions for any AI agent working on this project. Read this whole file before touching anything.

## 1. What this project is

A static, bilingual (Arabic / English) page of senior frontend interview questions. Each question opens in a collapse with an answer, a per-question language switch, a **Docs** link to the exact section of the official documentation, an automatic YouTube link, a **Try in Code Editor** button that opens `javascript-playground.html` pre-loaded with that question's code snippet, a checkbox, per-item dates and a copy button. Checked questions feed a progress bar saved in the visitor's `localStorage`. The header shows a "last updated / last reviewed" stamp computed from the item dates.

| File | Role | Touch it? |
| --- | --- | --- |
| `data.json` | All sections, questions and answers, plus each item's `doc` link, `codeSnippet` and `updated` / `reviewed` dates. **The only content file you normally edit.** | Yes |
| `script.js` | Fetches `data.json`, renders the page with its Docs and code-editor links, handles checkboxes, progress, language, theme, dates and copy-to-clipboard | Only if the owner asks |
| `style.css` | Styling | Only if the owner asks |
| `index.html` | Markup | Only if the owner asks |
| `javascript-playground.html` | Standalone JavaScript editor, console and browser preview. Opens from a question's **Try in Code Editor** button (`?q=<id>` plus the `localStorage["fe-playground"]` payload) and auto-runs that item's `codeSnippet`. Its preview iframe is built with `srcdoc`: keep the closing tags inside that template escaped (`<\/script>`, `<\/body>`, `<\/html>`) so Live Server or other HTML injectors cannot inject into the page script. | Only if the owner asks |
| `favicon.svg` | Site icon (programming-themed `</>`) | No |

No build step and no dependencies. The main page makes no external requests apart from the existing font link; `javascript-playground.html` additionally loads CodeMirror and Acorn from cdnjs. Keep it that way.

To test locally, serve the folder (`npx serve`). Opening `index.html` directly will not work because the page uses `fetch("data.json")`.

## 2. Your main task

The owner will give you "source docs" containing interview questions. They can be Arabic only, or Arabic and English, in any format (Markdown, Word, PDF, pasted text, images), with or without answers.

**Your job is to filter, not to copy.** Extract only the questions that are **not already covered** in `data.json`, verify them, and add them. For questions that already exist, only improve the stored answer when the source has a clearly better one.

Workflow, in order:

1. **Read `data.json` fully.** Note every section `id`, every item `id`, and every English question. Save the list of all existing item ids; you will check against it at the end.
2. **Extract candidate questions from the doc.** Ignore headings, intros, ads, numbering noise and duplicates inside the doc itself. Split compound questions ("Explain X, Y and Z") into separate questions only if each part is a real interview question on its own.
3. **Compare by meaning, not by wording** (across Arabic and English, synonyms, different phrasing). Classify each candidate:
   - **NEW**: the concept is not covered. Add it.
   - **DUPLICATE**: already covered well. Skip it and note which existing id covers it.
   - **DUPLICATE, BETTER ANSWER**: covered, but the doc's answer is stronger after you verify it (see section 7). Update the answer only.
   - **PARTIAL OVERLAP**: an existing item covers only part of it. Add a new question for the missing part, or improve the existing answer if the missing part is small. Never create two items answering the same thing.
4. **Verify every NEW question and answer for correctness** (sections 5 and 6). Nothing is added unverified.
5. **Pick the section.** Use an existing section when the topic fits. If none fits, create a new section (section 4). OOP questions go in the `oop` section and design pattern questions in the `design-patterns` section. These are separate sections by the owner's decision; do not put them in `javascript`.
6. **Write the entry** in the project style (section 8) with a permanent id (section 3), a verified `doc` link and a runnable `codeSnippet` (section 4), and today's dates (section 4).
7. **Validate** (section 11), then **report** (section 12).

## 3. ID strategy (progress depends on it)

The page stores the ids of checked questions in `localStorage` under the key `fe-interview-done` (a JSON array of item ids). If an id changes or disappears, the visitor's progress for that question is lost silently. So:

- **An id is permanent.** Never rename, regenerate, recompute, or reuse an existing id, even if you edit that question's text or fix a typo in it.
- **Never delete an item** unless the owner explicitly asks. Never merge items by dropping an id.
- **Ids are not index based**, so adding items, or placing them anywhere, is safe. Do not reorder existing items without a reason.
- **New item id** = slug of the **English question** at the moment you create it:

  ```js
  const slug = s => s.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  id = slug(questionEn).slice(0, 60).replace(/-$/, "");
  ```

  Example: `"How does specificity work?"` becomes `how-does-specificity-work`.
- Ids must match `/^[a-z0-9]+(-[a-z0-9]+)*$/` and be **unique across the whole file** (all sections). On a collision, make it more specific with real words from the question, otherwise append `-2`.
- **Section id** = slug of the English section title (`vue-js`, `performance-security`). Also permanent and unique.
- Every id that existed before your edit must still exist after it.
- Never change the `localStorage` keys in `script.js`: `fe-interview-done`, `lang`, `theme`.
- The playground hand-off uses `localStorage["fe-playground"]` (written by `script.js` on click, read by `javascript-playground.html` alongside `?q=<id>`). Keep the key and payload shape in sync between the two files; it is a transient hand-off only, never store progress or other data there.

## 4. Data format

```json
{
 "sections": [
  {
   "id": "javascript",
   "title": { "en": "JavaScript", "ar": "JavaScript" },
   "items": [
    {
     "id": "what-is-a-closure",
     "q": { "en": "What is a closure?", "ar": "ما هو الـ Closure؟" },
     "a": { "en": "…", "ar": "…" },
     "doc": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#closure",
     "codeSnippet": "function createCounter() {\n  let count = 0;\n  return () => ++count;\n}",
     "updated": "2026-11-29",
     "reviewed": "2026-11-29"
    }
   ]
  }
 ]
}
```

- Both `en` and `ar` are **required** for every `title`, `q` and `a`, even when the doc has only Arabic (translate) or only English (translate).
- New section: add it at a logical place (language fundamentals, then frameworks, then general topics). `title.en` is the canonical English name; `title.ar` is the same name if it is a proper noun (`Vue.js`) or a proper Arabic translation (`الأداء والأمان`). Add the section's trusted-sources row (section 6) before adding items to it.
- **YouTube link is automatic.** `script.js` builds a YouTube **search** link from the section title plus the question text (`q.en` for the link passed to the playground). `doc` is the only URL stored in `data.json`; never add other URL fields and never invent video URLs. To keep the search useful, write questions that are **self-contained and keyword-rich** (no "it", "this", "the above"), and keep section titles accurate.
- **`doc` (Docs button).** Optional but expected on every item: one `https://` URL to the official documentation page for the question's topic, with the exact `#anchor` of the matching heading when the page has one (copy the real `id` from the live HTML; omit the fragment only when the page is single-topic with no matching heading). Use the section's trusted source (section 6); if that source does not cover the exact question, use the official documentation of the technology the question is about, or a respected documented reference for language-agnostic concepts, and flag the deviation in the report. No tutorial sites, blogs, forums or invented URLs. Verify the URL and anchor against the live page (section 11) before saving. An item without `doc` simply shows no Docs button.
- **`codeSnippet` (Try in Code Editor button).** Optional but expected on every item: plain JavaScript that demonstrates the question and runs top to bottom in the playground's preview iframe. Use a small DOM/CSS demo when the topic has a visual side, otherwise a `console.log` illustration; for framework or TypeScript questions write runnable plain JavaScript with the real framework code in comments. Classic script only — no `import`/`export`, JSX or type syntax — self-contained (no network, no host-page globals), a few dozen lines at most, and valid JSON (real newlines encoded as `\n`). An item without `codeSnippet` shows no code-editor button.
- **Key order:** `id`, `q`, `a`, `doc`, `codeSnippet`, `updated`, `reviewed` (omit `doc` / `codeSnippet` when absent). `doc` and `codeSnippet` are single language-neutral strings (no `en` / `ar` pairs), and are presentation helpers: adding or editing them alone does **not** change `updated` or `reviewed`.
- **Dates.** Every item has two ISO dates (`YYYY-MM-DD`):
  - `updated` = last time the question or answer text (either language) changed.
  - `reviewed` = last time it was actually checked against its trusted sources, even if nothing changed.
  - They are independent. Invariant: `reviewed >= updated`, and neither is in the future.
  - New item: both = today.
  - Text of `q` or `a` changed (either language): `updated` and `reviewed` = today.
  - Reviewed with no change: only `reviewed` = today.
  - Take today's date from the system (`date +%F`), never invent it.
- **Header stamp is computed, not stored.** `script.js` takes the newest `updated` and the newest `reviewed` among all items and renders "Last updated … · Last reviewed …" in the header. Never edit it by hand; change the item dates instead.
- **Copy button is computed, not stored.** It copies `{ section, questionId, question, answer }` from `q.en` / `a.en` (raw text, backticks kept, no HTML), always in English, whatever the page language is.
- File format: UTF-8, real Arabic characters (no `\u` escapes), 1-space indent (`JSON.stringify(data, null, 1)`), no comments, no trailing commas.

## 5. Accuracy rules (the most important part)

**Scientific and technical accuracy beats everything else, including speed and completeness.** Docs from the owner can be wrong, outdated, badly translated, or full of interview myths. Do not just transcribe and translate.

For every question you plan to add:

1. **Check the question itself.** Reject or rewrite it if it has a false premise, is ambiguous, is pure opinion with no defensible answer, or is trivia with no interview value. A rewritten question must still match what the doc meant to test.
2. **Check the answer against the source listed for its section in section 6**, not a blog or the same doc. Fetch the live page; prefer the current stable version.
3. **Version-sensitive claims** (Nuxt 2 vs 3/4, Vue 2 vs 3, React 18 vs 19, Next Pages vs App Router, caching defaults) must be checked against current docs. Write for the current stable version. If a doc is about a legacy version, either convert it to current behavior or state the version in the question (for example "(Nuxt 2)"), and only if it is still worth asking.
4. **If you cannot verify something, do not add it.** Put it in the "needs review" list of your report with the reason. Never guess.
5. **Answers must be correct and complete enough for an interview**: the core definition, the key difference or trade-off, and when to use what. Avoid absolutes ("always", "never") unless truly absolute.
6. **Never copy source text.** Rewrite in your own words. If the doc gives an answer, treat it as a hint, not as truth.
7. **Check translation, not just wording.** The Arabic and English versions must say exactly the same thing (section 9). Keep technical terms in English.
8. **If you notice a factual error in an existing answer, fix it** (both languages), update the dates, and flag it in the report, even if the doc did not mention it.

Common traps to avoid (non-exhaustive):

- `let` and `const` **are hoisted** but sit in the temporal dead zone. "Only `var` is hoisted" is wrong.
- JavaScript is not "just interpreted": engines use JIT compilation.
- `async`/`defer` differences, microtasks running before the next macrotask, `==` coercion rules: state them precisely.
- Vue 3 reactivity uses `Proxy` (Vue 2 used `Object.defineProperty`). Pinia is the officially recommended store; Vuex is in maintenance mode.
- Nuxt 3/4 uses `useFetch` / `useAsyncData` / `$fetch` and Nitro. `asyncData`, `fetch()` hook and `nuxtServerInit` are Nuxt 2.
- React: "the Virtual DOM is faster than the real DOM" is misleading. `useMemo`/`useCallback` are optimizations, not semantic guarantees.
- Next.js: Server Components are the default in the App Router. Caching defaults changed between major versions, so verify them before writing.
- Do not mix up SSR, SSG, ISR and hydration, or XSS and CSRF.

## 6. Trusted sources and review procedure

Each section has **one main source, two at most**. Prefer official, documented sources. Only where no official source exists (design patterns, general OOP concepts) a well-known, widely respected site is acceptable, and the table marks it as such.

**Do not review content as part of a setup task; only when the owner asks for a review or adds content.**

| Section id | Source(s) | Type |
| --- | --- | --- |
| `html` | [MDN HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) | Documented reference |
| `css` | [MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) | Documented reference |
| `javascript` | [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | Documented reference |
| `oop` | MDN [Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) and [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) for OOP in JavaScript. For language-agnostic concepts (SOLID, composition vs inheritance) use [refactoring.guru](https://refactoring.guru) | Documented, plus well-known for general concepts |
| `design-patterns` | [refactoring.guru design patterns](https://refactoring.guru/design-patterns). [Redux docs](https://redux.js.org) only for the Flux/Redux architecture question | Well-known (no official source exists) |
| `typescript` | [TypeScript docs](https://www.typescriptlang.org/docs/) | Official |
| `vue-js` | [Vue docs](https://vuejs.org/guide/) (guide and API) and [Pinia docs](https://pinia.vuejs.org) | Official |
| `nuxt-js` | [Nuxt docs](https://nuxt.com/docs) | Official |
| `react-js` | [React docs](https://react.dev) | Official |
| `next-js` | [Next.js docs](https://nextjs.org/docs) | Official |
| `performance-security` | [web.dev](https://web.dev) for Core Web Vitals and performance. [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org) for XSS, CSRF and other security topics | Documented |

Rules:

- **Fetch the live pages every time** you review (web fetch/search). Never rely on memory for framework or version-sensitive claims. Use the latest stable docs and note the doc version in your report.
- **Release notes count as part of the official source.** For "what changed" and for versions, use the project's own release notes or changelog (GitHub Releases or its official blog). If they disagree with a docs page, the newer release notes win; mention the conflict in the report.
- **Not sources:** W3Schools and other tutorial sites, blogs, forums, videos, AI-generated text, and the owner's source docs. Never use them to confirm a claim.
- **Outside the source's coverage:** if the listed source does not cover a claim, do not fill the gap from other sites. Report the item as "not reviewed (outside source coverage)".
- **If the source cannot be fetched**, report the affected items as "not reviewed". Never replace it with a non-listed site.
- **If you have no web access, do not touch `reviewed`.** Dates must reflect real checks.
- **Find the current version first.** Before reviewing `vue-js`, `nuxt-js`, `react-js`, `next-js` or `typescript`, get the current stable version (`npm view <package> version` for `vue`, `nuxt`, `react`, `next`, `typescript`, `pinia`, or the latest GitHub release) and record the version and the date in the report.
- **If a version changed behavior**, name the version in the answer (for example "since Next.js 15").
- **Browser-support claims** (`html`, `css`, `javascript`): use the MDN compatibility tables, and write "supported in all major browsers" only if they confirm it.
- **If a URL moved or died**, find the current official one and fix the table.
- **Choosing a `doc` link** (a link for the item, not a review source): prefer the section's trusted source from the table. If it does not cover the exact question, use the official documentation of the technology the question is about, or a respected documented reference for language-agnostic concepts (for example Microsoft Learn for SOLID, Angular docs for dependency injection, the framework's own SSR or routing guide). Tutorial sites, blogs, forums and videos are never allowed. Report every `doc` that leaves its section's table source, with the URL and the reason.
- **Choosing the source for a new section** (do this before adding any item):
  1. Use the official documentation of the technology (its own site) if one exists.
  2. Otherwise use a documented reference, for example MDN for web platform topics.
  3. Only if neither exists, use a well-known, widely respected site, and mark it "Well-known (no official source exists)" in the table.
  4. Never choose tutorial sites (W3Schools and similar), blogs, forums or videos.
  5. Verify it: the URL opens (run the URL check), it really covers the topic, and it is maintained (recently updated, shows the current version).
  6. Add the row to the table (one main source, two at most), then tell the owner in the report: "New section X: source Y, reason", so the owner can object.
  7. If no working source can be found, do not create the section. List the questions under "needs review" instead.

URL check (run it at the start of every full or section review, and after any change to the table). From the project folder:

```bash
sed -n '/^## 6\./,/^## 7\./p' AGENTS.md | grep -oE 'https?://[^) >"]+' | sort -u | while read -r u; do
  out=$(curl -s -o /dev/null -L -m 20 -A 'Mozilla/5.0' -w '%{http_code} %{url_effective}' "$u")
  echo "$out  <-  $u"
done
```

Read the result like this: `200` is fine. A `3xx` that ends on the right page is fine, but update the table to the final URL. `403` or `429` may be bot protection, so open the page with web fetch before judging. `404`, `5xx`, a timeout, or a redirect to a home page means the source is broken: find the current official URL and fix the table. Report every URL you changed or could not verify.

Refresh procedures (the owner triggers them in plain words):

- **Full review:** run the URL check first, then go through every section in table order, fetch its source, check every question and answer for accuracy (including the translation), fix what is wrong or outdated, set the dates per section 4, then report.
- **Section review** (for example "review nuxt-js"): the same, for that section only.
- **Question review:** the owner may paste the object copied from the page's copy button. Locate the item by `questionId`, treat the pasted `answer` as what the owner saw, check it against the section's source, then fix and update dates.
- **Latest-changes check** ("update to the latest"): read the release notes since the item's `reviewed` date, and update only what changed.
- When several items qualify, start with the oldest `reviewed` dates.
- The report lists, per item: reviewed with no change, updated (why), not reviewed (why), and the source URL and version used.

## 7. Updating an existing answer

Update only when the new answer is **better**, meaning it:

- corrects an error, or
- adds an important missing point (a key trade-off, a common pitfall), or
- fixes outdated information, or
- is clearly easier to understand.

It is **not** better just because it is longer or worded differently. Rules:

- Change only `a.en` and `a.ar`, **together**. Keep `id` and `q.en` unchanged. If the question text itself is misleading or wrong, you may fix `q`, but the id stays the same.
- Stay within the length style below. Do not turn a short answer into an essay.
- Whenever any `q` or `a` text changes, set `updated` and `reviewed` to today (section 4).
- If the new answer makes the item's `codeSnippet` misleading or incomplete, update the snippet in the same change; check that its `doc` link still matches the revised topic. A snippet or link edit on its own does not change `updated` / `reviewed`.
- Record each update in the report with a one-line reason.

## 8. Content style (keep it identical to the existing items)

- **Questions**: short and direct, same patterns as existing ones: `X vs Y?`, `What is X?`, `How do you …?`, `Explain X.` Arabic version uses `؟` and keeps English technical terms with `الـ` (for example `ما هو الـ Closure؟`).
- **Answers**: plain text, 1 to 3 sentences (about 25 to 50 English words). Wrap code, APIs and keywords in backticks, for example `` `useEffect` ``. No Markdown lists, bold, headings, newlines or HTML (HTML is escaped on purpose; `<T>` shows as text).
- **`codeSnippet`**: plain JavaScript, 5–30 lines, runnable top to bottom and independent of the page. Give it visual output (`document.body.innerHTML = …` or DOM APIs) when the topic has a DOM/CSS side; otherwise log meaningful results with `console.log`. Keep the same API names as the answer, and put framework-only or TypeScript code in comments next to a runnable plain-JS equivalent.
- **Arabic**: Modern Standard Arabic, clear and simple, no slang. Keep technical terms in English (`Hydration`, `Composable`, `Server Actions`), use `،` and `؟`. Translate the meaning, not word by word.
- **Punctuation**: typographic apostrophes and quotes (’ “ ”) in prose. Straight quotes only inside backticks (for example `` `"use client"` ``); remember JSON escaping.
- No emojis, no first person, no marketing tone.
- Placement: new items go at the end of the matching section, or right after the most related item.

## 9. Translation

This is a hard rule, not a suggestion:

- Every `title`, `q` and `a` needs both `en` and `ar`. Never leave one empty, never write "TODO", never paste one language into the other. `title.ar` may equal `title.en` only for proper nouns such as "HTML", "CSS", "Vue.js".
- `doc` and `codeSnippet` are not translated: each is one language-neutral string.
- Whenever one language of a question or answer changes, update the other in the same change, and set the dates (section 4). Forgetting the other language is a failure.
- A translation must have exactly the same meaning: same claims, caveats, numbers and versions, nothing added or dropped. Translate the final verified text, never the source doc's text.
- Code spans, API names and identifiers are identical in both languages. Technical terms stay in English with `الـ`. Modern Standard Arabic, no slang.
- After writing, re-read each changed pair side by side (do a mental back-translation) and fix any drift.
- The validation in section 11 checks that `ar` contains Arabic letters, `en` contains Latin letters, and the backtick code spans in `en` and `ar` are the same multiset.
- The report includes a "translation check" line: items checked, items fixed.

## 10. Do not

- Do not edit `index.html`, `style.css`, `script.js` or `javascript-playground.html` unless the owner asks.
- Do not change, remove or regenerate any existing id, or the `localStorage` keys.
- Do not delete questions, or add tracking, dependencies or build tooling.
- Do not add any URL field other than `doc`, do not invent `doc` URLs or anchors, and never invent video URLs (the YouTube link is computed).
- Do not remove, rename or strip `doc` or `codeSnippet` from existing items while editing something else; keep them accurate when you do edit the item.
- Do not add questions you could not verify.
- Do not add personal data of the owner or anyone else.
- Do not hand-edit the header "last updated / last reviewed" stamp; it is computed from item dates.
- Do not change one language without the other, and do not let `reviewed` go backwards.

## 11. Validate before you finish

Run these checks (adapt paths) and fix anything that fails:

```bash
node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync("data.json", "utf8"));
const ids = d.sections.flatMap(s => s.items.map(i => i.id));
const ok = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const iso = /^\d{4}-\d{2}-\d{2}$/;
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const spans = s => (s.match(/`([^`]+)`/g) || []).map(x => x.slice(1, -1)).sort();
const miss = [], dates = [], trans = [], badIds = [], docs = [], snippets = [], fields = [];
const order = ["id", "q", "a", "doc", "codeSnippet", "updated", "reviewed"];
for (const s of d.sections) {
  for (const k of ["en", "ar"]) if (!s.title?.[k]?.trim()) miss.push(s.id + ".title." + k);
  for (const i of s.items) {
    if (!ok.test(i.id)) badIds.push(i.id);
    const keys = Object.keys(i);
    for (const k of keys) if (!order.includes(k)) fields.push(i.id + "." + k);
    for (let n = 1; n < keys.length; n++) if (order.indexOf(keys[n]) < order.indexOf(keys[n - 1])) fields.push(i.id + " key order");
    if (i.doc !== undefined && !/^https:\/\/[^\s#]+(#[A-Za-z0-9_.!~*()%+-]+)?$/.test(i.doc || "")) docs.push(i.id + ".doc=" + i.doc);
    if (i.codeSnippet !== undefined) {
      if (typeof i.codeSnippet !== "string" || !i.codeSnippet.trim()) snippets.push(i.id + ".codeSnippet empty");
      else { try { new Function(i.codeSnippet); } catch (e) { snippets.push(i.id + ".codeSnippet syntax: " + e.message); } }
    }
    for (const f of ["q", "a"]) for (const k of ["en", "ar"])
      if (!i[f]?.[k]?.trim()) miss.push(i.id + "." + f + "." + k);
    for (const k of ["updated", "reviewed"]) {
      if (!iso.test(i[k] || "")) dates.push(i.id + "." + k + "=" + i[k]);
      else if (i[k] > today) dates.push(i.id + "." + k + " future");
    }
    if (i.updated && i.reviewed && i.reviewed < i.updated) dates.push(i.id + " reviewed<updated");
    const ar = [i.q?.ar, i.a?.ar].join(" ");
    const en = [i.q?.en, i.a?.en].join(" ");
    if (!/[\u0600-\u06FF]/.test(ar)) trans.push(i.id + " ar has no Arabic");
    if (!/[A-Za-z]/.test(en)) trans.push(i.id + " en has no Latin");
    if (/\bTODO\b/i.test(ar + " " + en)) trans.push(i.id + " contains TODO");
    const qe = JSON.stringify(spans(i.q?.en || "")), qa = JSON.stringify(spans(i.q?.ar || ""));
    const ae = JSON.stringify(spans(i.a?.en || "")), aa = JSON.stringify(spans(i.a?.ar || ""));
    if (qe !== qa) trans.push(i.id + " q backticks differ");
    if (ae !== aa) trans.push(i.id + " a backticks differ");
  }
}
console.log("items:", ids.length, "unique:", new Set(ids).size);
console.log("bad ids:", badIds);
console.log("unknown fields / key order:", fields);
console.log("bad doc links:", docs);
console.log("bad code snippets:", snippets);
console.log("missing fields:", miss);
console.log("bad dates:", dates);
console.log("translation issues:", trans);
'
```

Also:

- Run `node --check script.js`.
- Confirm that **every id from step 1 of your workflow still exists** (compare against a saved copy, or `git diff data.json` and check that no `"id"` line was removed or changed).
- **Doc-link check:** for each new or changed `doc`, fetch the URL (following redirects) and confirm it returns HTTP 200 and that the `#anchor` matches an `id` in the served HTML (for example `id="closure"`). Anchors are case-sensitive and fragments are not sent to the server. If a page moves or an anchor disappears, replace the URL with the current official one; a link-only fix does not change `updated` / `reviewed`.
- **Playground check:** open the page from an item with a DOM `codeSnippet` and from one with a console-only snippet. The new tab must open pre-filled with that question's snippet and auto-run: DOM snippets draw in the Browser preview; console-only snippets show the "No visual output" card with Documentation and Watch on YouTube buttons. Both panels should be open at 50/50, the page must not show any script text as body text, and clicking the button must not toggle the question.
- Serve the folder and check that the page loads, the new items show in both languages, code like `<T>` renders as text, the progress total matches the item count, the Docs links point at the expected page and anchor, the copy button copies the English object in both languages, and the dates appear per item and in the header.

## 12. Report to the owner

Write the report in Arabic (technical terms in English), short and scannable:

- **Added**: id, section, one-line topic, the `doc` URL and what the `codeSnippet` demonstrates. Mention any **new sections** with the chosen source and the reason.
- **Docs links outside the table**: any `doc` that does not use its section's trusted source, with the URL and why (official docs of the technology, documented reference, etc.).
- **Updated answers**: id and why the new answer is better.
- **Fixed errors** found in existing answers.
- **Skipped as duplicates**: doc question → existing id.
- **Needs review / rejected**: question and the reason (unverified, ambiguous, outdated, wrong premise).
- **Translation check**: items checked and items fixed.
- **Date changes**: which items got new `updated` / `reviewed` dates and why.
- **Sources**: per item, the URL and version used; mention any source conflict.
- Final counts: total items before and after.