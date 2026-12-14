"""Build part-1..3 (one page per volume) for A Tale of Two Cities.
python3 build_volumes.py <Amenti-Readings root> <Amenti-Studios/a-tale-of-two-cities>"""
import json,sys,html,os
R,S=sys.argv[1],sys.argv[2]
art=json.load(open(f'{R}/a-tale-of-two-cities/art.json')); idx=json.load(open(f'{R}/a-tale-of-two-cities/index.json'))
D='https://amenti-media.ingram-ian.workers.dev/m/a-tale-of-two-cities/site/art/'
V=[('Book the First','Recalled to Life',1,6,'ch06-stars-1.jpg','The coach carries Doctor Manette out of Paris, under the stars'),
   ('Book the Second','The Golden Thread',7,30,'ch12-storm-1.jpg','The storm gathers over London'),
   ('Book the Third','The Track of a Storm',31,45,'ch40-bastille1767-1.jpg','The Bastille in the snow')]
def rom(n):
    s=''
    for v,c in [(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I')]:
        while n>=v: s+=c; n-=v
    return s
e=html.escape
CSS='''
:root{--ink:#07090c;--mist:#9fb3bd;--pale:#dfe8ec;--gold:#e3b55a;--rule:rgba(255,255,255,.08);--mono:ui-monospace,SFMono-Regular,Menlo,monospace;--serif:Georgia,'Times New Roman',serif}
*{box-sizing:border-box}html,body{margin:0;background:var(--ink);color:var(--pale);font-family:var(--mono);-webkit-font-smoothing:antialiased}
.hero{position:relative;height:78vh;min-height:480px;background:#000 center/cover no-repeat;overflow:hidden}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,12,.85),rgba(7,9,12,.35) 55%,rgba(7,9,12,.1)),linear-gradient(0deg,var(--ink),transparent 30%)}
.titles{position:absolute;z-index:1;left:7vw;top:50%;transform:translateY(-50%);max-width:80vw}
.studio{font-size:11px;letter-spacing:.42em;color:var(--gold);text-transform:uppercase}.studio a{color:inherit;text-decoration:none}
.work{font-family:var(--serif);font-size:15px;letter-spacing:.3em;color:#aab;text-transform:uppercase;margin:14px 0 4px}
.vol{font-size:11px;letter-spacing:.4em;color:var(--mist);text-transform:uppercase}
h1{font-family:var(--serif);font-weight:400;font-size:clamp(40px,7vw,86px);line-height:1;margin:10px 0 14px;color:#f3efe8}
.span{font-size:11px;letter-spacing:.3em;color:#8a9aa2;text-transform:uppercase}
.cap{position:absolute;z-index:1;right:24px;bottom:22px;font-family:var(--serif);font-style:italic;font-size:13px;color:#9aa}
.wrap{max-width:1100px;margin:0 auto;padding:10px 22px 60px}
.band{text-align:center;font-size:12px;letter-spacing:.4em;color:var(--gold);text-transform:uppercase;margin:34px 0 18px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.card{cursor:pointer;background:#090c10;border:1px solid var(--rule);text-align:left;padding:0;color:inherit;font:inherit}
.card:hover,.card:focus-visible{border-color:rgba(227,181,90,.5);outline:none}
.card .img{aspect-ratio:16/9;background:#111 center/cover no-repeat}
.card .t{padding:10px 12px 12px}.card .n{font-size:10px;letter-spacing:.3em;color:var(--gold);text-transform:uppercase}
.card .s{font-family:var(--serif);font-size:17px;color:#fff;margin-top:4px}
.nav{display:flex;justify-content:space-between;gap:12px;margin-top:40px;flex-wrap:wrap}
.nav a{color:var(--gold);text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase;border:1px solid rgba(227,181,90,.35);padding:10px 16px}
.nav a:hover{background:rgba(227,181,90,.1)}
.foot{margin-top:38px;text-align:center;font-size:12px;color:#6c7c84;line-height:2}
'''
ENGINE='\n'.join(f'<script src="{u}"></script>' for u in ['https://amenti.live/amenti-core.bundle.js']+[f'https://ianingram.github.io/Amenti-Readings/player/{f}.js' for f in ['reader','casting','playbill','sound','art']])
chs={c['n']:c for c in idx['chapters']}
for k,(bk,nm,a,b,cov,cap) in enumerate(V):
    cards=''
    for n in range(a,b+1):
        ents=sorted(art['episodes'][str(n)],key=lambda x:(x['from'],1 if x.get('at') else 0))
        img=ents[0]['images'][0]; c=chs[n]
        cards+=f'<button class="card" data-ep="{e(c["file"])}"><div class="img" style="background-image:url(\'{D}{img}\')"></div><div class="t"><div class="n">Chapter {rom(n-a+1)}</div><div class="s">{e(c.get("summary",""))}</div></div></button>\n'
    prev=f'<a href="../part-{k}/">&larr; {V[k-1][1]}</a>' if k else '<a href="../">&larr; The whole book</a>'
    nxt=f'<a href="../part-{k+2}/">{V[k+1][1]} &rarr;</a>' if k<2 else '<a href="../">The whole book &rarr;</a>'
    page=f'''<!DOCTYPE html>
<!-- Amenti-Studios/a-tale-of-two-cities/part-{k+1}/ · built by ../tools/build_volumes.py — edit the script, not this file -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(nm)} · A Tale of Two Cities · Amenti Studios</title><style>{CSS}</style></head><body>
<div class="hero" style="background-image:url('{D}{cov}')">
 <div class="titles"><div class="studio"><a href="../../">Amenti Studios</a></div>
  <div class="work"><a href="../" style="color:inherit;text-decoration:none">A Tale of Two Cities</a></div>
  <div class="vol">{e(bk)}</div><h1>{e(nm)}</h1>
  <div class="span">Chapters I&ndash;{rom(b-a+1)} &middot; Charles Dickens &middot; 1859</div></div>
 <div class="cap">{e(cap)}</div></div>
<div class="wrap"><div class="band">The Chapters</div><div class="grid">
{cards}</div>
<div class="nav">{prev}{nxt}</div>
<div class="foot">Amenti Studios &middot; cast from the Amenti Interface Library of Legends</div></div>
<script>
function openEp(ep){{ if (window.Amenti && window.Amenti.playbill) {{ window.Amenti.playbill.open(ep); return; }}
  alert('The speech engine did not load. The console says which part is missing.'); }}
document.querySelectorAll('.card').forEach(function(c){{ c.onclick=function(){{ openEp(c.dataset.ep); }}; }});
</script>
{ENGINE}
</body></html>'''
    os.makedirs(f'{S}/part-{k+1}',exist_ok=True); open(f'{S}/part-{k+1}/index.html','w').write(page)
# the three covers on the main page
books=''.join(f'<a class="vcov" href="part-{k+1}/" style="background-image:url(\'{D}{cov}\')"><span class="vb">{e(bk)}</span><span class="vn">{e(nm)}</span><span class="vc">Chapters I&ndash;{rom(b-a+1)}</span></a>' for k,(bk,nm,a,b,cov,cap) in enumerate(V))
print(books)
