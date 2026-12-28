/* ---------- Signal front page (data-style="signal") ---------- */
const SG = { race: null, lay: "month", model: null };
const SGC = { "tech-news": "#5b73ff", chips: "#ff8a3d", ecosystem: "#8f6bff", "x-desk": "#8a93a3", gadgets: "#9aa1ad", "tech-pulse": "#f0508f", producthunt: "#22b8a8", "aws-news": "#e0a020", security: "#d6336c", layoffs: "#e5484d" };
const SGLAB = [["Anthropic", /anthropic|claude|opus|sonnet|haiku/i, "#d97757"], ["OpenAI", /openai|\bgpt|\bo\d\b|sora|codex/i, "#8a93a3"], ["Google", /google|gemini|gemma|deepmind|veo|imagen|lyria|nano banana/i, "#2a78d6"],
  ["Meta", /\bmeta\b|llama|muse/i, "#5b73ff"], ["Mistral", /mistral|magistral|devstral|codestral/i, "#ff8a3d"], ["NVIDIA", /nvidia|nemotron|alpamayo/i, "#4caf50"],
  ["China labs", /deepseek|qwen|alibaba|kimi|moonshot|glm|zhipu|minimax|tencent|\bhy\d|hunyuan|baidu|ernie|bytedance|seed/i, "#e5397a"]];
const SGS = { chips: "Chips", ecosystem: "Ecosystem", "x-desk": "X", "aws-news": "Cloud", "tech-news": "AI", "tech-pulse": "Pulse", security: "Security" };
const sgName = s => SGS[s.id] || s.name;
const sgDays = (k, n) => editionDates().filter(d => d <= k).slice(-n);
const sgAge = (st, k) => { if (!st.date) return null; return Math.max(0, Math.round((keyDate(k) - keyDate(st.date)) / 864e5)); };
const sgAgeTxt = a => a == null ? "" : a === 0 ? "today" : a === 1 ? "1 day" : a + " days";
const sgEng = st => { const m = String(st.source || "").match(/([\d,]+)\s*(points|upvotes|likes)/i); return m ? +m[1].replace(/,/g, "") : 0; };
function sgSpark(vals, color, wash) {
  const w = 280, h = 44, max = Math.max(1, ...vals), n = Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => `${(i / n * w).toFixed(1)},${(h - 2 - v / max * (h - 6)).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="sg-spark" aria-hidden="true"><polygon points="0,${h} ${pts} ${w},${h}" fill="${wash}"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
function readViewSignal(k) {
  const ed = editionFor(k), all = storiesOf(ed);
  if (!all.length) return readView(k);
  needStars();
  if (!XV.lay) once("lay", async () => { XV.lay = (await getJSON("layoffs/tracker.json")) || { entries: [] }; });
  const secs = SECTIONS.filter(s => all.some(x => x.sec.id === s.id));
  const list = all.filter(s => (ST.tab === "all" || s.sec.id === ST.tab) && (!ST.topic || s.topics.includes(ST.topic)));
  const lead = list[0] || all[0], wire = list.filter(s => s !== lead && (ST.tab !== "all" || s.sec.id !== "security"));
  const brief = ST.briefs[k], playing = AUD.on && AUD.k === k && AUD.playing;
  const mix = `<div class="sg-mix" role="img" aria-label="Today's mix: ${esc(secs.map(s => s.name + " " + all.filter(x => x.sec.id === s.id).length).join(", "))}">${secs.map(s => `<i style="flex:${all.filter(x => x.sec.id === s.id).length};background:${SGC[s.id] || "#8a93a3"}"></i>`).join("")}</div>`;
  const engMax = Math.max(1, ...wire.map(sgEng));
  const rows = wire.map(st => { const e = sgEng(st), a = sgAge(st, k), heat = e ? Math.max(6, Math.round(e / engMax * 100)) : a == null ? 30 : Math.max(10, 100 - a * 15);
    const meta = e ? "▲ " + e.toLocaleString("en-IN") : (srcMeta(st) || "").split(" · ")[0];
    return `<a class="sg-row" href="${esc(safeUrl(st.url) || "#")}" target="_blank" rel="noopener noreferrer"><span class="sec" data-s="${esc(st.sec.id)}">${esc(sgName(st.sec))}</span>
      <span class="sg-t"><b>${esc(st.title)}${a === 0 ? ' <em class="sg-new">NEW</em>' : ""}</b><small>${esc(srcName(st))}${a != null ? " · " + sgAgeTxt(a) : ""}</small></span>
      <span class="sg-m"><small>${esc(meta)}</small><i><i style="width:${heat}%;background:${SGC[st.sec.id] || "#8a93a3"}"></i></i></span></a>`; }).join("");
  const chips = [["all", "All", all.filter(x => x !== lead && x.sec.id !== "security").length]].concat(secs.map(s => [s.id, s.name, all.filter(x => x.sec.id === s.id).length])).map(([id, n, c]) => (n = SGS[id] || n, 0) ||
    `<button type="button" class="sg-chip" data-tab="${id}" aria-pressed="${ST.tab === id}"><i style="background:${SGC[id] || "currentColor"}"></i>${esc(n)} <b>${c}</b></button>`).join("");

  const wk = sgDays(k, 7), wkN = wk.map(d => storiesOf(editionFor(d)).length), wkMax = Math.max(1, ...wkN);
  const week = `<section class="sg-box"><div class="sg-h"><h2>Stories this week</h2><small>${wkN.reduce((a, b) => a + b, 0)} total</small></div>
    <div class="sg-bars" role="img" aria-label="${esc(wk.map((d, i) => sdate(d) + ": " + wkN[i]).join(", "))}">${wk.map((d, i) => `<i style="height:${Math.round(wkN[i] / wkMax * 100)}%" class="${d === k ? "on" : ""}"></i>`).join("")}</div>
    <div class="sg-lbls">${wk.map(d => `<span class="${d === k ? "on" : ""}">${esc(fmt(d, { weekday: "short" }).slice(0, 2))}</span>`).join("")}</div></section>`;

  let race = `<section class="sg-box"><div class="sg-h"><h2>Repo race</h2><small>loading</small></div></section>`;
  if (XV.hist) {
    const reps = Object.keys(XV.hist).map(r => ({ r, s: seriesOf(r).filter(x => x[0] <= k) })).filter(o => o.s.length > 7);
    const end = reps.reduce((m, o) => o.s[o.s.length - 1][0] > m ? o.s[o.s.length - 1][0] : m, "");
    const days = [...Array(7)].map((_, i) => new Date(keyDate(end) - (6 - i) * 864e5).toLocaleDateString("en-CA", { timeZone: TZ }));
    const base = new Date(keyDate(days[0]) - 864e5).toLocaleDateString("en-CA", { timeZone: TZ });
    const val = (s, d) => { const x = s.filter(p => p[0] <= d).pop(); return x ? x[1] : null; };
    const top = reps.map(o => { const b = val(o.s, base); return { r: o.r, g: days.map(d => b == null || val(o.s, d) == null ? 0 : val(o.s, d) - b) }; }).sort((a, b) => b.g[6] - a.g[6]).slice(0, 4);
    if (SG.race == null || SG.race > 6) SG.race = 6;
    const di = SG.race, max = Math.max(1, ...top.map(t => t.g[6])), order = top.map((t, i) => i).sort((a, b) => top[b].g[di] - top[a].g[di]);
    const col = ["#7c4dff", "#e5397a", "#0fa3a3", "#ff8a3d"];
    race = top.length ? `<section class="sg-box"><div class="sg-h"><h2>Repo race</h2><small>stars gained since ${esc(sdate(base))}</small></div>
      <div class="sg-race" style="height:${top.length * 34}px">${top.map((t, i) => `<div style="transform:translateY(${order.indexOf(i) * 34}px)"><p><span>${esc(t.r)}</span><b>+${t.g[di].toLocaleString("en-IN")}</b></p><i><i style="width:${(t.g[di] / max * 100).toFixed(1)}%;background:${col[i]}"></i></i></div>`).join("")}</div>
      <div class="sg-daybtns" role="group" aria-label="Pick a day">${days.map((d, i) => `<button type="button" data-sgr="${i}" aria-pressed="${i === di}">${esc(d.slice(8).replace(/^0/, ""))}</button>`).join("")}</div></section>` : "";
  }

  let lay = "";
  if (XV.lay) {
    const es = (XV.lay.entries || []).filter(e => e && e.date && e.kind !== "buyout" && e.confirmed !== false && typeof e.count === "number" && e.date <= k);
    const ym = k.slice(0, 7), months = [...Array(6)].map((_, i) => { const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1 - (5 - i), 15); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
    const byM = months.map(m => es.filter(e => e.date.startsWith(m)).reduce((t, e) => t + e.count, 0)), mMax = Math.max(1, ...byM), peak = byM.indexOf(Math.max(...byM));
    const ind = {}; es.filter(e => e.date >= months[0]).forEach(e => ind[e.industry || "Other tech"] = (ind[e.industry || "Other tech"] || 0) + e.count);
    const inds = Object.entries(ind).sort((a, b) => b[1] - a[1]).slice(0, 6), iMax = Math.max(1, ...inds.map(x => x[1]));
    const isM = SG.lay === "month";
    lay = `<section class="sg-box"><div class="sg-h"><h2>Tech layoffs</h2><div class="sg-seg" role="group" aria-label="Layoffs view"><button type="button" data-sgl="month" aria-pressed="${isM}">By month</button><button type="button" data-sgl="ind" aria-pressed="${!isM}">By industry</button></div></div>
      ${isM ? `<div class="sg-bars sg-red" role="img" aria-label="${esc(months.map((m, i) => MONTHS[+m.slice(5) - 1] + ": " + byM[i]).join(", "))}">${byM.map((v, i) => `<i style="height:${Math.max(3, Math.round(v / mMax * 100))}%" class="${i === peak ? "on" : ""}"></i>`).join("")}</div>
      <div class="sg-lbls">${months.map((m, i) => `<span class="${i === peak ? "on" : ""}">${MONTHS[+m.slice(5) - 1]}</span>`).join("")}</div>
      <p class="sg-note">${esc(MONTHS[+months[peak].slice(5) - 1])} peak: ${byM[peak].toLocaleString("en-IN")} jobs. ${months[5] === ym ? "This month so far" : MONTHS[+months[5].slice(5) - 1]}: ${byM[5].toLocaleString("en-IN")}.</p>`
      : `<div class="sg-hb">${inds.map(([n, v]) => `<span>${esc(n)}</span><i><i style="width:${(v / iMax * 100).toFixed(1)}%"></i></i><b>${v.toLocaleString("en-IN")}</b>`).join("")}</div><p class="sg-note">Jobs cut in the last 6 months, by industry.</p>`}</section>`;
  }

  const sd = ed.security, sc = sd && sd.counts, sit = items(sd).slice(0, 4);
  const sevC = { critical: "#ff4d4f", high: "#ff9f1c", medium: "#3a4150" };
  const secw = sd && sit.length ? `<section class="sg-sec"><div class="sg-h"><h2>Security watch</h2>${sc && sc.total ? `<small>${sc.total} new CVEs${sc.feed ? " · " + esc(sdate(sc.feed)) : ""}</small>` : ""}</div>
    ${sc && sc.total ? `<div class="sg-sbar" role="img" aria-label="${esc(`Severity: ${sc.critical || 0} critical, ${sc.high || 0} high, ${sc.medium || 0} medium`)}">${["critical", "high", "medium"].map(x => `<i style="flex:${+sc[x] || 0};background:${sevC[x]}"></i>`).join("")}</div>
    <p class="sg-slg"><span><b style="color:#ff7a7c">${+sc.critical || 0}</b> critical</span><span><b style="color:#ffb45c">${+sc.high || 0}</b> high</span><span><b>${+sc.medium || 0}</b> medium</span></p>` : ""}
    ${sit.map(it => { const v = String(it.sev || "high").toLowerCase(), u = safeUrl(it.url); return `<${u ? `a href="${esc(u)}" target="_blank" rel="noopener noreferrer"` : "div"} class="sg-cve"><span class="sg-sv sv-${esc(v)}">${esc(v.toUpperCase())}</span><span>${esc(it.title)}</span></${u ? "a" : "div"}>`; }).join("")}
    <p class="sg-note">General CVE news from public feeds. Check your own versions before you act.</p></section>` : "";
  const days14 = sgDays(k, 14), hRows = SECTIONS.map(s => ({ s, v: days14.map(d => items(editionFor(d)[s.id]).length) })).filter(r => r.v.some(Boolean));
  const shade = n => n === 0 ? "0" : n <= 2 ? "1" : n <= 4 ? "2" : n <= 6 ? "3" : "4";
  const heat = `<section class="sg-box"><div class="sg-h"><h2>Section heatmap</h2><small>stories a day, ${esc(sdate(days14[0]))} to ${esc(sdate(k))}</small></div>
    <div class="sg-heat"><div style="min-width:420px">${hRows.map(r => `<div class="sg-hr" style="grid-template-columns:104px repeat(${days14.length},minmax(16px,1fr))"><span>${esc(r.s.name)}</span>${r.v.map((n, i) => `<i class="sgq${shade(n)}" title="${esc(r.s.name + ", " + sdate(days14[i]) + ": " + n)}">${n || ""}</i>`).join("")}</div>`).join("")}</div></div></section>`;

  const days28 = sgDays(k, 28), tc = {}, perDay = days28.map(d => { const c = {}; storiesOf(editionFor(d)).forEach(s => s.topics.forEach(t => { c[t] = (c[t] || 0) + 1; tc[t] = (tc[t] || 0) + 1; })); return c; });
  const tt = Object.entries(tc).sort((a, b) => b[1] - a[1]).slice(0, 4), tcol = [["#c0262d", "rgba(192,38,45,.12)"], ["#2339c9", "rgba(35,57,201,.12)"], ["#0a6e66", "rgba(10,110,102,.12)"], ["#a84300", "rgba(168,67,0,.12)"]];
  const trends = `<section class="sg-box"><div class="sg-h"><h2>Topic trends</h2><small>stories a day, last ${days28.length} editions</small></div><div class="sg-tr">${tt.map(([t, n], i) => { const v = perDay.map(c => c[t] || 0), pk = v.indexOf(Math.max(...v));
    return `<div><p><b>${esc(t)}</b><small>${n} · peak ${esc(sdate(days28[pk]))}</small></p>${sgSpark(v, tcol[i][0], tcol[i][1])}</div>`; }).join("")}</div></section>`;

  const m0 = new Date(keyDate(k) - 27 * 864e5).toLocaleDateString("en-CA", { timeZone: TZ }), seen = new Set();
  const launches = days28.flatMap(d => storiesOf(editionFor(d))).filter(s => s.topics.includes("New models") && (s.date || "") >= m0 && !seen.has(s.title) && seen.add(s.title));
  const lanes = SGLAB.map(l => ({ n: l[0], c: l[2], d: [] })).concat([{ n: "Others", c: "#8a93a3", d: [] }]);
  launches.forEach(s => { const i = SGLAB.findIndex(l => l[1].test(s.title + " " + (s.source || ""))); lanes[i < 0 ? lanes.length - 1 : i].d.push(s); });
  const span = Math.max(1, (keyDate(k) - keyDate(m0)) / 864e5), rel = s => /releas|launch|open[- ]weight|model|weights|\bGA\b/i.test(s.title) ? 0 : 1;
  lanes.forEach(l => { const g = {}; l.d.forEach(s => (g[s.date] = g[s.date] || []).push(s)); l.g = Object.keys(g).sort().map(d => ({ key: l.n + "|" + d, d, lab: l.n, list: g[d].sort((a, b) => rel(a) - rel(b)) })); });
  const groups = lanes.flatMap(l => l.g), pick = groups.find(g => g.key === SG.model) || groups.slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).pop();
  const models = launches.length ? `<section class="sg-box"><div class="sg-h"><h2>Model launches</h2><small>last 4 weeks · ${launches.length} launches · select a dot</small></div>
    ${lanes.filter(l => l.g.length).map(l => `<div class="sg-lane"><span>${esc(l.n)} <b>${l.d.length}</b></span><div>${l.g.map(g => `<button type="button" data-sgm="${esc(g.key)}" aria-pressed="${g === pick}" aria-label="${esc(l.n + ", " + sdate(g.d) + ": " + g.list.map(s => s.title).join("; "))}" style="left:${((keyDate(g.d) - keyDate(m0)) / 864e5 / span * 100).toFixed(1)}%"><i style="background:${l.c}">${g.list.length > 1 ? g.list.length : ""}</i></button>`).join("")}</div></div>`).join("")}
    <div class="sg-lane sg-axis"><span></span><p><small>${esc(sdate(m0))}</small><small>${esc(sdate(k))}</small></p></div>
    ${pick ? `<div class="sg-pick"><b>${esc(pick.lab)} · ${esc(sdate(pick.d))}</b>${pick.list.map(s => `<span>${link(s)}</span>`).join("")}</div>` : ""}</section>` : "";

  return mix + `<div class="sg-grid"><div class="sg-main">
    <article class="sg-lead"><p class="kick"><span class="sec sg-leadsec">LEAD · ${esc(sgName(lead.sec))}</span><span class="src">${esc(srcName(lead))}${sgAge(lead, k) != null ? " · " + sgAgeTxt(sgAge(lead, k)) + (sgAge(lead, k) ? " old" : "") : ""}${lead.also && lead.also.length ? " · also in " + esc(lead.also.map(a => String(a.section || a.source || "").split("·")[0].trim()).filter(Boolean).slice(0, 2).join(", ")) : ""}</span></p>
      <h1>${link(lead)}</h1>${lead.body || lead.why ? `<p class="dek">${esc(lead.body || lead.why)}</p>` : ""}
      <div class="sg-tags">${lead.topics.map(t => `<button type="button" data-topic="${esc(t)}">${esc(t)}</button>`).join("")}${safeUrl(lead.url) ? `<a href="${esc(safeUrl(lead.url))}" target="_blank" rel="noopener noreferrer">Read the story →</a>` : ""}</div>
      ${brief ? `<div class="sg-player"><button type="button" id="listenBtn" aria-label="${playing ? "Pause the briefing" : "Play the briefing"}">${playing ? "❚❚" : "▶"}</button><div><p><b>Briefing${AUD.on && AUD.k === k ? " · playing" : ""}</b><small>about ${Math.max(1, Math.round(words(brief) / 150))} min</small></p><i class="sg-prog"><i style="width:${AUD.on && AUD.k === k && AUD.el && AUD.el.duration ? (AUD.el.currentTime / AUD.el.duration * 100).toFixed(1) : 0}%"></i></i></div></div>` : ""}</article>
    <section class="sg-wire"><div class="sg-h"><h2>The wire</h2><div class="sg-chips" role="group" aria-label="Filter by section">${chips}</div></div>${rows || `<p class="sg-note" style="padding:16px">No more stories in this section today.</p>`}
      <p class="sg-note" style="padding:10px 18px">Bar: points or upvotes for community stories, freshness for the rest. NEW: filed today.</p></section>
  </div><aside class="sg-side sg-l">${week}${race}
    <section class="sg-box"><div class="sg-h"><h2>Back issues</h2></div><div class="sg-days">${editionDates().slice().reverse().slice(0, 9).map(d => `<button type="button" data-d="${d}" aria-current="${d === k}">${esc(sdate(d))}</button>`).join("")}</div></section></aside>
  <aside class="sg-side sg-r">${secw}${lay}</aside></div>
  <section class="sg-ins" aria-label="Insights"><h2 class="sg-ih">Insights</h2><div class="sg-igrid">${heat}${trends}${models}</div></section>`;
}
