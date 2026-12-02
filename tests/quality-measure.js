// Runs inside the page: WCAG text contrast, text under 12px, touch targets under 24px, sideways scroll.
// Keys name the element by tag and first two classes, so the old and new sites can be compared.
export function measureQuality() {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const blend = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
  const bgOf = el => { const st = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== "none") return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { st.push(c); if (c.a >= 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (let i = st.length - 1; i >= 0; i--) b = blend(st[i], b); return b; };
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0" && !e.closest("[hidden],[aria-hidden=true]") && (!e.checkVisibility || e.checkVisibility()); };
  const key = e => (e.tagName.toLowerCase() + "." + [...e.classList].slice(0, 2).join(".")).slice(0, 40);
  const lowContrast = new Set(), smallText = new Set(), smallTargets = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !vis(e)) continue;
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
    if (fs < 12) smallText.add(key(e));
    const fg = parse(cs.color), bg = bgOf(e); if (!fg || !bg) continue;
    const f = blend(fg, bg), L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const large = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) lowContrast.add(key(e) + " «" + e.textContent.trim().slice(0, 20) + "»");
  }
  for (const e of document.querySelectorAll("a[href],button,input,summary,select,textarea,[tabindex='0']")) {
    if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width >= 24 && r.height >= 24) continue;
    if (e.tagName === "A" && e.closest("p,li,td,footer")) continue; // inline text links are exempt (WCAG 2.5.8)
    if (e.matches("button.term")) continue; // dashed words inside a sentence, same exception
    smallTargets.add(key(e));
  }
  return { lowContrast: [...lowContrast].sort(), smallText: [...smallText].sort(), smallTargets: [...smallTargets].sort(), overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}
