# usage: python3 apply_signal.py  -> regenerates signal.css and inlines it into index.html (safe to run again)
import os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(os.path.dirname(D))
subprocess.run([sys.executable, f"{D}/gen_signal.py"], check=True)
css = open(f"{D}/signal.css").read()
p = f"{R}/index.html"
s = open(p).read()
def rep(a, b):
    global s
    if b in s:
        return
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("&family=Inter:wght@400;500;600&display=swap", "&family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap")
rep('s==="unslop"||s==="delve")?s:"paper"', 's==="unslop"||s==="delve"||s==="signal")?s:"paper"')
rep('<button type="button" data-v="delve">Delve</button></div>', '<button type="button" data-v="delve">Delve</button><button type="button" data-v="signal">Signal</button></div>')
rep('["magazine", "minimal", "unslop", "delve"].includes(store.get("nx-style"))', '["magazine", "minimal", "unslop", "delve", "signal"].includes(store.get("nx-style"))')
rep('const o = ["paper", "magazine", "minimal", "unslop", "delve"];', 'const o = ["paper", "magazine", "minimal", "unslop", "delve", "signal"];')
rep('title="Switch design: Paper, Magazine, Minimal, Unslop, Delve"', 'title="Switch design: Paper, Magazine, Minimal, Unslop, Delve, Signal"')
rep('<span class="sec">${esc(st.sec.name)}</span>', '<span class="sec" data-s="${esc(st.sec.id)}">${esc(st.sec.name)}</span>')
block = "/*SIGNAL:START*/\n" + css + "/*SIGNAL:END*/\n"
if "/*SIGNAL:START*/" in s:
    s = re.sub(r"/\*SIGNAL:START\*/.*?/\*SIGNAL:END\*/\n", lambda m: block, s, flags=re.S)
else:
    assert s.count("/*DELVE:END*/\n") == 1
    s = s.replace("/*DELVE:END*/\n", "/*DELVE:END*/\n" + block)

js = "/*SIGNALJS:START*/\n" + open(f"{D}/signal_front.js").read() + "/*SIGNALJS:END*/\n"
if "/*SIGNALJS:START*/" in s:
    s = re.sub(r"/\*SIGNALJS:START\*/.*?/\*SIGNALJS:END\*/\n", lambda m: js, s, flags=re.S)
else:
    assert s.count("function render() {") == 1
    s = s.replace("function render() {", js + "function render() {")
rep('(document.documentElement.dataset.style === "minimal" ? readViewMin(k) : readView(k))', '(document.documentElement.dataset.style === "minimal" ? readViewMin(k) : document.documentElement.dataset.style === "signal" ? readViewSignal(k) : readView(k))')
rep('  if (e.target.closest("#readPrev")) return prev();', '  const sr = e.target.closest("[data-sgr]"); if (sr) { SG.race = +sr.dataset.sgr; return render(); }\n  const sl = e.target.closest("[data-sgl]"); if (sl) { SG.lay = sl.dataset.sgl; return render(); }\n  const sm = e.target.closest("[data-sgm]"); if (sm) { SG.model = sm.dataset.sgm; return render(); }\n  if (e.target.closest("#readPrev")) return prev();')
open(p, "w").write(s)
print("index.html patched")
