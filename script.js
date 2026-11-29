const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const KEY = "fe-interview-done";

/* ---------- helpers ---------- */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fmt = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const strip = (s) => s.replace(/`/g, "");
const both = (o) => `<span class="en">${fmt(o.en)}</span><span class="ar">${fmt(o.ar)}</span>`;
const itemsById = new Map();

/* ---------- saved progress ---------- */
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} };

/* ---------- language / theme ---------- */
function curLang(d) {
  return d.classList.contains("l-en") ? "en" : d.classList.contains("l-ar") ? "ar" : root.lang;
}
function syncLink(d) {
  d.querySelector(".yt").href =
    "https://www.youtube.com/results?search_query=" + d.dataset[curLang(d) === "ar" ? "ya" : "ye"];
}
function paintLang() {
  $("#lang-en").setAttribute("aria-pressed", root.lang === "en");
  $("#lang-ar").setAttribute("aria-pressed", root.lang === "ar");
}
function setLang(l) {
  root.lang = l;
  root.dir = l === "ar" ? "rtl" : "ltr";
  try { localStorage.setItem("lang", l); } catch (e) {}
  $$("details").forEach((d) => { d.classList.remove("l-en", "l-ar"); syncLink(d); });
  paintLang();
}
const effectiveTheme = () =>
  root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function paintTheme() {
  const t = effectiveTheme();
  $("#t-light").setAttribute("aria-pressed", t === "light");
  $("#t-dark").setAttribute("aria-pressed", t === "dark");
}
function setTheme(t) {
  root.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch (e) {}
  paintTheme();
}

/* ---------- dates ---------- */
const fmtDate = (iso) => { if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || ""; const [y, m, d] = iso.split("-"); return `${d}-${m}-${y}`; };
function paintStamp(data) {
  let updated = "", reviewed = "";
  for (const s of data.sections) {
    for (const it of s.items) {
      if (it.updated && it.updated > updated) updated = it.updated;
      if (it.reviewed && it.reviewed > reviewed) reviewed = it.reviewed;
    }
  }
  const stamp = $("#stamp");
  if (!updated && !reviewed) { stamp.hidden = true; return; }
  const en = [], ar = [];
  if (updated) { const u = fmtDate(updated); en.push("Last updated: " + u); ar.push("آخر تحديث: " + u); }
  if (reviewed) { const r = fmtDate(reviewed); en.push("Last reviewed: " + r); ar.push("آخر مراجعة: " + r); }
  $("#stamp-en").textContent = en.join(" · ");
  $("#stamp-ar").textContent = ar.join(" · ");
  stamp.hidden = false;
}

/* ---------- copy ---------- */
async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      const ok = await Promise.race([
        navigator.clipboard.writeText(text).then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 1200))
      ]);
      if (ok) return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}
function showCopyResult(btn, ok) {
  const msg = btn.closest(".copy-wrap").querySelector(".copy-msg");
  btn.classList.toggle("copied", ok);
  msg.innerHTML = ok
    ? `<span class="en">Copied</span><span class="ar">تم النسخ</span>`
    : `<span class="en">Copy failed</span><span class="ar">تعذر النسخ</span>`;
  clearTimeout(btn._copyTimer);
  btn._copyTimer = setTimeout(() => {
    btn.classList.remove("copied");
    msg.textContent = "";
  }, 1500);
}
function metaRow(it) {
  const u = fmtDate(it.updated), r = fmtDate(it.reviewed);
  const dates = it.updated && it.reviewed
    ? `<span class="en">Last updated: ${esc(u)} · Last reviewed: ${esc(r)}</span>` +
      `<span class="ar">آخر تحديث: ${esc(u)} · آخر مراجعة: ${esc(r)}</span>`
    : "";
  return `<div class="meta">
    <span class="dates">${dates}</span>
    <span class="copy-wrap">
      <span class="copy-msg" aria-live="polite"></span>
      <button type="button" class="copy" aria-label="Copy question and answer / نسخ السؤال والجواب" title="Copy question and answer / نسخ السؤال والجواب">
        <svg class="ic-copy" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        <svg class="ic-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      </button>
    </span>
  </div>`;
}

/* ---------- progress ---------- */
function refresh() {
  const rows = [...$$(".q")];
  let n = 0;
  rows.forEach((q) => {
    const on = done.has(q.dataset.id);
    q.classList.toggle("done", on);
    q.querySelector(".chk").checked = on;
    if (on) n++;
  });
  $$("section").forEach((s) => {
    const r = s.querySelectorAll(".q");
    s.querySelector(".cnt").textContent = `${s.querySelectorAll(".q.done").length}/${r.length}`;
  });
  const total = rows.length, pct = total ? Math.round((n / total) * 100) : 0;
  $("#p-en").textContent = `${n} of ${total} done (${pct}%)`;
  $("#p-ar").textContent = `تم ${n} من ${total} (${pct}%)`;
  $("#fill").style.width = pct + "%";
  $("#bar").setAttribute("aria-valuenow", pct);
}

/* ---------- render ---------- */
function render(data) {
  itemsById.clear();
  $("#list").innerHTML = data.sections.map((s) => {
    const items = s.items.map((it) => {
      itemsById.set(it.id, { section: s.title.en, item: it });
      const ye = encodeURIComponent(s.title.en + " " + strip(it.q.en));
      const ya = encodeURIComponent("شرح " + strip(it.q.ar) + " " + s.title.ar);
      return `<div class="q" data-id="${it.id}">
        <input type="checkbox" class="chk" aria-label="done">
        <details data-ye="${ye}" data-ya="${ya}">
          <summary><span>${both(it.q)}</span></summary>
          <div class="a">${both(it.a)}
            <div class="tools">
              <button type="button" class="tr"><span class="en">عربي</span><span class="ar">English</span></button>
              <a class="yt" target="_blank" rel="noopener"><span class="en">▶ Watch on YouTube</span><span class="ar">▶ شاهد على يوتيوب</span></a>
            </div>
            ${metaRow(it)}
          </div>
        </details>
      </div>`;
    }).join("");
    return `<section><h2>${both(s.title)}<small class="cnt"></small></h2>${items}</section>`;
  }).join("");
  $$("details").forEach(syncLink);
  paintStamp(data);
  refresh();
}

/* ---------- events ---------- */
$("#list").addEventListener("change", (e) => {
  if (!e.target.matches(".chk")) return;
  const id = e.target.closest(".q").dataset.id;
  e.target.checked ? done.add(id) : done.delete(id);
  save();
  refresh();
});
$("#list").addEventListener("click", (e) => {
  const tr = e.target.closest(".tr");
  if (tr) {
    const d = tr.closest("details");
    const next = curLang(d) === "ar" ? "en" : "ar";
    d.classList.remove("l-en", "l-ar");
    d.classList.add("l-" + next);
    syncLink(d);
    return;
  }
  const copy = e.target.closest(".copy");
  if (!copy) return;
  const q = copy.closest(".q");
  const rec = q && itemsById.get(q.dataset.id);
  if (!rec) return;
  const obj = {
    section: rec.section,
    questionId: rec.item.id,
    question: rec.item.q.en,
    answer: rec.item.a.en
  };
  copyText(JSON.stringify(obj, null, 2)).then((ok) => showCopyResult(copy, ok));
});
$("#lang-en").onclick = () => setLang("en");
$("#lang-ar").onclick = () => setLang("ar");
$("#t-light").onclick = () => setTheme("light");
$("#t-dark").onclick = () => setTheme("dark");
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paintTheme);
$("#reset").onclick = () => {
  const msg = root.lang === "ar" ? "مسح كل التقدم؟" : "Clear all progress?";
  if (!confirm(msg)) return;
  done.clear();
  save();
  refresh();
};
window.addEventListener("storage", (e) => { // keep other open tabs in sync
  if (e.key !== KEY) return;
  try { done = new Set(JSON.parse(e.newValue || "[]")); } catch (err) { done = new Set(); }
  refresh();
});

/* ---------- start ---------- */
try {
  const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t;
  const l = localStorage.getItem("lang"); if (l) { root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr"; }
} catch (e) {}

paintTheme();
paintLang();

fetch("data.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(render)
  .catch(() => {
    $("#list").innerHTML =
      `<p class="err"><span class="en">Couldn’t load data.json. Open the page through a local server (e.g. VS Code Live Server or <code>npx serve</code>), not by double-clicking the file.</span>` +
      `<span class="ar">تعذر تحميل data.json. افتح الصفحة عبر سيرفر محلي (مثل Live Server أو <code>npx serve</code>) وليس بالضغط المزدوج على الملف.</span></p>`;
  });
