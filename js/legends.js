// Reads the legends from the files legendes/<id>.md and cuts them into book pages.
//
// Format of a legend file (see LISEZMOI.md, section "Écrire une légende"):
//   # Name shown on the page        (optional: replaces the soul's name)
//   > The line under the name       (optional)
//   A blank line separates two paragraphs.
//   _A line between underscores_    is shown as a dialogue / memory (italic, gold bar)
//   <!-- a comment -->              is ignored (notes for yourself)
//   ---                             forces a new page
//   image: assets/illustrations/x.jpg   (optional, on its own line) shows the medallion with this illustration
//   credit: Illustration by …            (optional, on its own line) small credit at the bottom of the last page
//   bookmark: lys                        (optional, on its own line) the legend remembers your page (on = no drawing yet)
//   medal: odile                         (optional, on its own line) which medallion (decorations + pendant); none = the Moon's

// How much text fits on a page (in characters). Page 1 has the title, so it holds less.
export const FIRST_PAGE = 1000;
export const OTHER_PAGES = 1200;
// About how many characters fit on one line of a page: the last line of a paragraph is counted as a full line
// (otherwise many short paragraphs, like « Death. », make a page taller than its count and the text runs under the ‹ › buttons).
export const LINE = 64;

export function parseLegend(md) {
  const out = { name: '', line: '', image: '', credit: '', bookmark: '', medal: '', paras: [] };
  md = md.replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '');
  // the lines "image: …", "credit: …", "bookmark: …" and "medal: …" are settings, not legend text
  md = md.replace(/^[ \t]*(image|credit|bookmark|medal)[ \t]*:[ \t]*(.*)$/gim, (m, key, val) => { if (!out[key.toLowerCase()]) out[key.toLowerCase()] = val.trim(); return ''; });
  for (const block of md.split(/\n\s*\n/)) {
    const t = block.trim();
    if (!t) continue;
    if (/^#\s/.test(t) && !out.name) { const [head, ...rest] = t.split('\n'); out.name = head.replace(/^#\s+/, '').trim(); if (rest.length) pushText(out, rest.join('\n')); continue; }
    pushText(out, t);
  }
  return out;
}
function pushText(out, t) {
  const lines = t.split('\n');
  const quote = lines.filter((l) => l.startsWith('>'));
  if (quote.length === lines.length) { if (!out.line) { out.line = quote.map((l) => l.replace(/^>\s?/, '')).join(' ').trim(); return; } }
  if (/^-{3,}$/.test(t)) { out.paras.push({ br: true }); return; }
  const text = lines.join(' ').replace(/\s+/g, ' ').trim();
  const dlg = /^_(.*)_$/.exec(text);
  out.paras.push(dlg ? { text: dlg[1], dlg: true } : { text });
}

const sentences = (t) => t.match(/[^.!?…]+[.!?…]+["»”')]*\s*|.+$/g) || [t];

// Fill the pages sentence by sentence, so a long paragraph flows onto the next page.
export function paginate(legend) {
  const pages = [[]]; let used = 0;
  const cap = () => (pages.length === 1 ? FIRST_PAGE : OTHER_PAGES);
  const newPage = () => { pages.push([]); used = 0; };
  for (const p of legend.paras) {
    if (p.br) { if (pages[pages.length - 1].length) newPage(); continue; }
    if (used && used + 60 + Math.min(p.text.length, 120) > cap()) newPage();
    let cur = ''; used += 60; // the space between paragraphs
    for (const s of sentences(p.text)) {
      if (cur && used + s.length > cap()) { pages[pages.length - 1].push({ ...p, text: cur.trim() }); newPage(); cur = ''; }
      cur += s; used += s.length;
    }
    if (cur.trim()) { pages[pages.length - 1].push({ ...p, text: cur.trim() }); used += (LINE - (cur.length % LINE)) % LINE; }
  }
  if (!pages[pages.length - 1].length && pages.length > 1) pages.pop();
  if (!pages[0].length) pages[0].push({ text: '[This legend is still waiting for its words.]' });
  return pages;
}

export function placeholderLegend() {
  return { name: '', line: '', paras: [
    { text: '[In the first lines, the soul begins to confide in the Moon. Your words go here.]' },
    { br: true },
    { text: '[Your legend continues here. Write it in legendes/<name>.md: the pages are made for you.]' },
    { text: '[A line of dialogue, or a memory the Moon kept.]', dlg: true },
    { br: true },
    { text: '[The ending, sad, bittersweet or happy. And how the soul became a star.]' },
  ] };
}

export async function loadLegends(ids) {
  const res = {};
  await Promise.all(ids.map(async (id) => {
    try {
      const r = await fetch(`legendes/${id}.md`, { cache: 'no-cache' });
      if (r.ok) res[id] = parseLegend(await r.text());
    } catch (e) { /* opened without a server: placeholders are used */ }
  }));
  return res;
}
