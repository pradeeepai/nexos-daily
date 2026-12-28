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
open(p, "w").write(s)
print("index.html patched")
