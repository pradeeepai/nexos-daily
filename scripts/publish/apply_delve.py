# usage: python3 apply_delve.py  -> regenerates delve.css and inlines it into index.html (safe to run again)
import os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(os.path.dirname(D))
subprocess.run([sys.executable, f"{D}/gen_delve.py"], check=True)
css = open(f"{D}/delve.css").read()
p = f"{R}/index.html"
s = open(p).read()

def rep(a, b):
    global s
    if b in s:
        return
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)

# font: Inter 400/500/600
rep("&family=DM+Mono:wght@400;500&display=swap", "&family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap")
# pre-paint: accept the stored "delve" value
rep('(s==="magazine"||s==="minimal"||s==="unslop")?s:"paper"', '(s==="magazine"||s==="minimal"||s==="unslop"||s==="delve")?s:"paper"')
# settings, startup and the Aa button
rep('<button type="button" data-v="paper">Paper</button></div>', '<button type="button" data-v="paper">Paper</button><button type="button" data-v="delve">Delve</button></div>')
rep('["magazine", "minimal", "unslop"].includes(store.get("nx-style"))', '["magazine", "minimal", "unslop", "delve"].includes(store.get("nx-style"))')
rep('const o = ["paper", "magazine", "minimal", "unslop"];', 'const o = ["paper", "magazine", "minimal", "unslop", "delve"];')
rep('title="Switch design: Magazine, Minimal, Unslop, Paper"', 'title="Switch design: Paper, Magazine, Minimal, Unslop, Delve"')
# css block between markers, after the Paper block
block = "/*DELVE:START*/\n" + css + "/*DELVE:END*/\n"
if "/*DELVE:START*/" in s:
    s = re.sub(r"/\*DELVE:START\*/.*?/\*DELVE:END\*/\n", lambda m: block, s, flags=re.S)
else:
    assert s.count("/*PAPER:END*/\n") == 1
    s = s.replace("/*PAPER:END*/\n", "/*PAPER:END*/\n" + block)
open(p, "w").write(s)
print("index.html patched")
