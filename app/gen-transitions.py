import json, os, sys
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
:root{{--bg:#fff;--ink:#0b0b0c;--mute:#62626b;--line:#e4e4e7;--soft:#e4e4e7;--shine:#ffffff88;--acc:#2F5CFF;--ease:cubic-bezier(.22,1,.36,1);--spring:cubic-bezier(.34,1.56,.64,1)}}
:root[data-theme=dark]{{--bg:#0c0c0d;--ink:#f4f4f5;--mute:#a1a1aa;--line:#2a2a30;--soft:#2a2a30;--shine:#ffffff1a}}
@media (prefers-color-scheme:dark){{:root:not([data-theme]){{--bg:#0c0c0d;--ink:#f4f4f5;--mute:#a1a1aa;--line:#2a2a30;--soft:#2a2a30;--shine:#ffffff1a}}}}
@font-face{{font-family:"Satoshi";src:url("Satoshi-Variable.woff2") format("woff2");font-weight:300 900;font-display:swap}}
*{{box-sizing:border-box}}
html,body{{height:100%;margin:0}}
body{{background:transparent;color:var(--ink);font:16px/1.5 Satoshi,"Instrument Sans",ui-sans-serif,system-ui,sans-serif;display:grid;place-items:center;overflow:hidden}}
button{{font:inherit;color:inherit}}
:focus-visible{{outline:2px solid var(--acc);outline-offset:3px}}
.hint{{position:fixed;bottom:12px;left:0;right:0;text-align:center;font-size:13px;color:var(--mute)}}
.ghost{{border:1px solid var(--line);background:var(--bg);border-radius:99px;padding:8px 14px;min-height:44px;cursor:pointer;font-size:14px}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
{css}
</style>
</head>
<body>
{html}
<script>
/* Follows the UI/UX Library's light/dark toggle when embedded; otherwise uses the system setting. */
try{{const r=parent.document.documentElement;if(r!==document.documentElement){{const s=()=>document.documentElement.dataset.theme=r.classList.contains('dark')?'dark':'light';s();new MutationObserver(s).observe(r,{{attributes:true,attributeFilter:['class']}})}}}}catch(e){{}}
{{
const $=id=>document.getElementById(id);
{js}
}}
</script>
</body>
</html>
"""
T = []
def add(id, title, desc, css, html, js): T.append(dict(id=id, title=title, desc=desc, css=css.strip(), html=html.strip(), js=js.strip()))

add("toggle-squash","Toggle Squash","A switch whose knob stretches as it slides, then lands round. The leading edge moves first and the trailing edge catches up.","""
.tg{width:76px;height:42px;border-radius:99px;border:0;background:var(--soft);position:relative;cursor:pointer;transition:background .3s}
.tg[aria-checked=true]{background:var(--acc)}
.tg i{position:absolute;top:5px;bottom:5px;left:5px;right:39px;border-radius:99px;background:#fff;box-shadow:0 2px 6px #0003}
.tg[aria-checked=true] i{left:39px;right:5px;transition:right .32s var(--ease),left .32s var(--ease) .09s}
.tg[aria-checked=false] i{transition:left .32s var(--ease),right .32s var(--ease) .09s}
""","""<button class="tg" id="tg" role="switch" aria-checked="false" aria-label="Toggle"><i></i></button>""","""
const tg=$('tg');tg.onclick=()=>tg.setAttribute('aria-checked',tg.getAttribute('aria-checked')!=='true');""")

add("hold-to-confirm","Hold to Confirm","A delete button you press and hold to fill. Let go early and it drains back, so deletes are never accidental.","""
.hold{position:relative;overflow:hidden;border:1px solid var(--line);background:var(--bg);border-radius:14px;padding:14px 26px;min-height:48px;min-width:200px;font-weight:600;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}
.hold b{position:absolute;inset:0;background:#e5484d;transform-origin:left;transform:scaleX(0)}
.hold span{position:relative;transition:color .2s}
.hold.full span{color:#fff}
.hold.done{background:#e5484d;color:#fff;border-color:#e5484d}
""","""<button class="hold" id="hold"><b></b><span>Hold to delete</span></button>
<div class="hint">Let go early and it drains back</div>""","""
const hold=$('hold'),fill=hold.querySelector('b'),lbl=hold.querySelector('span');
let p=0,dir=0,last=0,raf=0,locked=false;
const tick=t=>{const dt=(t-last)/1000;last=t;p=Math.min(1,Math.max(0,p+dir*dt/(dir>0?1.2:.45)));fill.style.transform=`scaleX(${p})`;hold.classList.toggle('full',p>.55);
  if(p>=1){locked=true;dir=0;hold.classList.add('done');lbl.textContent='Deleted';setTimeout(()=>{p=0;fill.style.transform='scaleX(0)';hold.classList.remove('done','full');lbl.textContent='Hold to delete';locked=false},1600);return}
  if(p<=0&&dir<0){dir=0;return}raf=requestAnimationFrame(tick)};
const start=d=>{if(locked)return;dir=d;cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(tick)};
hold.addEventListener('pointerdown',e=>{hold.setPointerCapture(e.pointerId);start(1)});
['pointerup','pointercancel'].forEach(ev=>hold.addEventListener(ev,()=>{if(dir>0)start(-1)}));
hold.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();start(1)}});
hold.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')start(-1)});""")

add("magnetic-button","Magnetic Button","A button that leans toward your cursor as it comes near, with the label leaning further, then springs back.","""
#mag{position:fixed;inset:0;display:grid;place-items:center}
.mag{border:0;background:var(--ink);color:var(--bg);border-radius:99px;padding:12px 22px;min-height:44px;font-weight:600;cursor:pointer;transition:transform .5s var(--spring)}
.mag span{display:inline-block;transition:transform .5s var(--spring)}
.mag.live,.mag.live span{transition:transform .12s linear}
""","""<div id="mag"><button class="mag" id="magb"><span>Get started</span></button></div>
<div class="hint">Move your cursor near it</div>""","""
const mz=$('mag'),mb=$('magb'),ms=mb.querySelector('span');
const reset=()=>{mb.classList.remove('live');mb.style.transform='';ms.style.transform=''};
mz.addEventListener('pointermove',e=>{const r=mb.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  if(Math.hypot(dx,dy)>140){reset();return}mb.classList.add('live');mb.style.transform=`translate(${dx*.3}px,${dy*.3}px)`;ms.style.transform=`translate(${dx*.18}px,${dy*.18}px)`});
mz.addEventListener('pointerleave',reset);""")

add("tab-pill-glide","Tab Pill Glide","Tabs with a sliding pill whose front edge moves first while the back edge catches up, so it stretches between tabs.","""
.tabs{position:relative;display:flex;background:var(--bg);border:1px solid var(--line);border-radius:99px;padding:4px}
.tabs button{position:relative;z-index:1;border:0;background:none;padding:10px 16px;min-height:44px;border-radius:99px;cursor:pointer;font-size:15px;font-weight:500;color:var(--mute);transition:color .25s}
.tabs button[aria-selected=true]{color:var(--bg)}
.tabs i{position:absolute;top:4px;bottom:4px;border-radius:99px;background:var(--ink)}
""","""<div class="tabs" id="tabs" role="tablist"><i id="pill"></i><button role="tab" aria-selected="true">Home</button><button role="tab" aria-selected="false">Projects</button><button role="tab" aria-selected="false">Library</button><button role="tab" aria-selected="false">About</button></div>""","""
const tabs=$('tabs'),pill=$('pill'),tb=[...tabs.querySelectorAll('button')];let cur=0;
const place=(i,anim)=>{const b=tb[i],L=b.offsetLeft,R=tabs.clientWidth-(b.offsetLeft+b.offsetWidth);
  if(anim){const d='.32s cubic-bezier(.22,1,.36,1)';pill.style.transition=i>cur?`right ${d},left ${d} .1s`:`left ${d},right ${d} .1s`}else pill.style.transition='none';
  pill.style.left=L+'px';pill.style.right=R+'px';tb.forEach((x,j)=>x.setAttribute('aria-selected',j===i));cur=i};
tb.forEach((b,i)=>b.onclick=()=>place(i,true));
place(0,false);document.fonts.ready.then(()=>place(cur,false));
const ro=new ResizeObserver(()=>place(cur,false));ro.observe(tabs);""")

add("skeleton-handoff","Skeleton Handoff","A loading skeleton whose shimmer sweeps across and reveals the real content as it passes, instead of a hard swap.","""
.sk{position:relative;width:280px;height:120px}
.sk .layer{position:absolute;inset:0;border-radius:14px;background:var(--bg);border:1px solid var(--line);padding:14px;display:flex;gap:12px}
.sk .av{width:44px;height:44px;border-radius:50%;flex:none}
.sk .lines{flex:1;display:flex;flex-direction:column;gap:8px;padding-top:4px;min-width:0}
.sk .bar{height:10px;border-radius:6px;background:var(--soft)}
.sk .skel .av{background:var(--soft)}
.sk .skel::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(100deg,transparent 30%,var(--shine) 50%,transparent 70%);background-size:250% 100%;animation:shim 1.4s linear infinite}
@keyframes shim{from{background-position:120% 0}to{background-position:-120% 0}}
.sk .real .av{background:linear-gradient(135deg,#2F5CFF,#9db2ff)}
.sk .real strong{font-size:15px;line-height:1.2}
.sk .real small{color:var(--mute);font-size:13px;line-height:1.35}
.sk .real{clip-path:inset(0 100% 0 0)}
.sk .edge{position:absolute;top:0;bottom:0;left:0;width:60px;margin-left:-30px;background:linear-gradient(90deg,transparent,var(--shine),transparent);pointer-events:none;opacity:0}
.sk.go .real{animation:rev .9s var(--ease) forwards}
.sk.go .skel{animation:hide .9s var(--ease) forwards}
.sk.go .edge{animation:edge .9s var(--ease) forwards}
@keyframes rev{to{clip-path:inset(0 0 0 0)}}
@keyframes hide{from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 0 0 100%)}}
@keyframes edge{0%{opacity:1;left:0}90%{opacity:1}100%{opacity:0;left:100%}}
.corner{position:fixed;top:12px;right:12px}
""","""<div class="sk" id="sk">
  <div class="layer real"><div class="av"></div><div class="lines"><strong>Library v2 is live</strong><small>Synced from GitHub with new components.</small></div></div>
  <div class="layer skel"><div class="av"></div><div class="lines"><div class="bar" style="width:60%"></div><div class="bar"></div><div class="bar" style="width:80%"></div></div></div>
  <div class="edge"></div>
</div>
<button class="ghost corner" id="skb">Load</button>""","""
const sk=$('sk'),skb=$('skb');
skb.onclick=()=>{const on=sk.classList.toggle('go');skb.textContent=on?'Reset':'Load'};""")

add("button-to-progress","Button to Progress","A button that shrinks into its own progress bar while the task runs, then turns back into a button showing the result.","""
.bp{position:relative;overflow:hidden;border:0;background:var(--ink);color:var(--bg);font-weight:600;cursor:pointer;width:170px;height:48px;border-radius:24px;transition:width .45s var(--ease),height .45s var(--ease),border-radius .45s var(--ease),background .3s}
.bp span{position:relative;transition:opacity .2s}
.bp b{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--acc)}
.bp.bar{width:240px;height:8px;border-radius:4px;background:var(--soft);cursor:default}
.bp.bar span{opacity:0}
.bp.ok{background:#30a46c;color:#fff}
""","""<button class="bp" id="bp"><b></b><span>Upload file</span></button>""","""
const bp=$('bp'),bf=bp.querySelector('b'),bs=bp.querySelector('span');let busy=false;
bp.onclick=()=>{if(busy)return;busy=true;bp.classList.add('bar');bf.style.transition='none';bf.style.width='0';
  setTimeout(()=>{bf.style.transition='width 1.6s cubic-bezier(.65,0,.35,1)';bf.style.width='100%'},450);
  setTimeout(()=>{bf.style.transition='opacity .2s';bf.style.opacity='0';bp.classList.remove('bar');bp.classList.add('ok');bs.textContent='Uploaded'},2150);
  setTimeout(()=>{bp.classList.remove('ok');bs.textContent='Upload file';bf.style.width='0';bf.style.opacity='1';busy=false},3800)};""")

add("origin-aware-menu","Origin-Aware Menu","A dropdown that grows out of the button you clicked, not from nowhere: its transform origin follows the trigger.","""
body{place-items:start center;padding-top:40px}
.om{position:relative;width:340px;display:flex;justify-content:space-between;gap:8px}
.menu{position:absolute;top:56px;width:170px;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 12px 30px #0002;opacity:0;transform:scale(.55);pointer-events:none;transition:opacity .18s,transform .3s var(--spring);z-index:5}
.menu.open{opacity:1;transform:scale(1);pointer-events:auto}
.menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 10px;border-radius:9px;font-size:14px;cursor:pointer;min-height:40px}
.menu button:hover{background:var(--soft)}
""","""<div class="om" id="om">
  <button class="ghost" data-m>Edit</button><button class="ghost" data-m>Share</button><button class="ghost" data-m>More</button>
  <div class="menu" id="menu" role="menu"><button role="menuitem">Rename</button><button role="menuitem">Duplicate</button><button role="menuitem">Move to bucket</button></div>
</div>
<div class="hint">Try each button</div>""","""
const om=$('om'),menu=$('menu');let owner=null;
const close=()=>{menu.classList.remove('open');owner=null};
om.querySelectorAll('[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(owner===b){close();return}
  const w=om.clientWidth,mw=menu.offsetWidth,c=b.offsetLeft+b.offsetWidth/2,x=Math.min(Math.max(c-mw/2,0),w-mw);
  menu.style.transition='none';menu.classList.remove('open');menu.style.left=x+'px';menu.style.transformOrigin=`${c-x}px -12px`;
  void menu.offsetWidth;menu.style.transition='';menu.classList.add('open');owner=b});
document.addEventListener('click',e=>{if(!menu.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
menu.querySelectorAll('button').forEach(b=>b.onclick=close);""")

add("search-expand","Search Expand","A search icon that unrolls into a full field, with the icon turning and sliding aside as the input fades in.","""
.se{position:relative;width:48px;height:48px;border-radius:24px;background:var(--bg);border:1px solid var(--line);transition:width .5s var(--ease);overflow:hidden}
.se.open{width:260px}
.se button{position:absolute;top:0;left:0;width:46px;height:46px;border:0;background:none;display:grid;place-items:center;cursor:pointer;transition:transform .5s var(--ease)}
.se.open button{transform:rotate(-90deg) scale(.85)}
.se input{position:absolute;top:0;bottom:0;left:44px;right:14px;width:auto;border:0;background:none;outline:0;font:inherit;font-size:16px;color:var(--ink);opacity:0;transform:translateX(-12px);transition:opacity .25s,transform .4s var(--ease)}
.se.open input{opacity:1;transform:none;transition-delay:.15s}
""","""<div class="se" id="se"><button id="seb" aria-label="Search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button><input id="sei" placeholder="Search components" tabindex="-1" aria-label="Search components"></div>
<div class="hint">Esc or click away to close</div>""","""
const se=$('se'),seb=$('seb'),sei=$('sei');
const open=()=>{se.classList.add('open');sei.tabIndex=0;setTimeout(()=>sei.focus(),200)};
const shut=()=>{se.classList.remove('open');sei.tabIndex=-1;sei.value=''};
seb.onclick=()=>se.classList.contains('open')?shut():open();
sei.addEventListener('keydown',e=>{if(e.key==='Escape'){shut();seb.focus()}});
document.addEventListener('pointerdown',e=>{if(!se.contains(e.target)&&!sei.value)shut()});""")

man=[]
for t in T:
    doc=HEAD.format(title=t['title'],css=t['css'],html=t['html'],js=t['js'])
    open(f"{out}/{t['id']}.html","w").write(doc)
    man.append(dict(slug=t['id'],title=t['title'],desc=t['desc'],code=doc))
json.dump(man,open(f"{out}/../app/src/transitions.json","w"),indent=1)
print(len(man))
