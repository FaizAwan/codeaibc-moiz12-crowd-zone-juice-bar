document.querySelectorAll("[data-asset]").forEach(e=>e.src=window.__A[+e.dataset.asset]);

"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const money=n=>Math.round(n).toLocaleString("en-US");

/* ---------------- data ---------------- */
const F=[
 {id:"litchi",no:"01",name:"Litchi Lime",cat:"Cold Beverages",tag:"Zesty. Cool. Irresistible.",word:"LITCHI",price:180,
  bg:"#ab3a50",deep:"#5e1a2b",glow:"#c95a72",accent:"#d7f53d",accentInk:"#23300a",
  desc:"Fresh litchis blended with tangy lime, poured over crushed ice with a kiss of mint. Pakistani summer in a glass.",
  chips:["Fresh litchi","Lime","Mint"]},
 {id:"matcha",no:"02",name:"Matcha Milk Tea",cat:"Boba & Tea",tag:"Earthy. Silky. Calm.",word:"MATCHA",price:300,
  bg:"#426116",deep:"#22360a",glow:"#5d842c",accent:"#d9f28a",accentInk:"#26350c",
  desc:"Stone-ground matcha whisked over fresh milk, with warm brown-sugar pearls settling at the bottom. Your green moment.",
  chips:["Ceremonial matcha","Fresh milk","Boba pearls"]},
 {id:"mango",no:"03",name:"Mango Lassi",cat:"Lassi",tag:"Golden. Creamy. Divine.",word:"MANGO",price:150,
  bg:"#d36f08",deep:"#7c3d02",glow:"#eda12e",accent:"#ffe9a3",accentInk:"#4d2c02",
  desc:"Ripe Pakistani mangoes blended with thick yogurt, crowned with mango cubes and saffron.",
  chips:["Pakistani mango","Thick yogurt","Saffron"]},
 {id:"blueberry",no:"04",name:"Blueberry Smoothie",cat:"Smoothies",tag:"Sip into something dreamy.",word:"BERRY",price:200,
  bg:"#550f4e",deep:"#2c0629",glow:"#7b2a72",accent:"#f3b9dc",accentInk:"#43102f",
  desc:"Wild blueberries blended with banana and fresh milk into a thick, velvet-smooth smoothie.",
  chips:["Wild blueberry","Banana","Fresh milk"]},
 {id:"oreo",no:"05",name:"Oreo Frappe",cat:"Frappes",tag:"Dark. Rich. Unapologetic.",word:"OREO",price:220,
  bg:"#3a2a26",deep:"#1b1210",glow:"#5a453e",accent:"#f3e2ba",accentInk:"#3a2a12",
  desc:"Cookies and cream spun thick with vanilla, buried under whipped cream and a whole Oreo. No apologies.",
  chips:["Oreo crumble","Vanilla","Chocolate drizzle"]},
 {id:"cocoa",no:"06",name:"Dark Hot Chocolate",cat:"Hot Drinks",tag:"Warm. Bold. Comforting.",word:"COCOA",price:250,hot:true,
  bg:"#5d210d",deep:"#2e0f04",glow:"#8a3d1c",accent:"#f6bd82",accentInk:"#471d05",
  desc:"Single-origin cocoa melted into steamed milk, finished with torched cream and cinnamon. The cup that warms you from the inside.",
  chips:["Dark cocoa","Steamed milk","Cinnamon"]}
];
const SIZES=[{k:"S",s:"12 oz",add:0},{k:"M",s:"16 oz",add:50},{k:"L",s:"20 oz",add:90}];
const SWEET=["0%","25%","50%","100%"];
const ICE_COLD=["Light","Regular","Extra"], ICE_HOT=["Warm","Hot","Extra hot"];
const ADDONS=[{k:"Extra pearls",add:20},{k:"Whipped cream",add:15},{k:"Chocolate drizzle",add:10}];
let cur=0, cfg={size:0,sweet:2,ice:1,addons:new Set(),qty:1}, cart=[], lastOrder=null, fulfil="Pickup at counter";
const ASSETS={
  litchi:{drink:window.__A[1],cut:window.__A[2]},
  matcha:{drink:window.__A[3],cut:window.__A[4]},
  mango:{drink:window.__A[5],cut:window.__A[6]},
  blueberry:{drink:window.__A[7],cut:window.__A[8]},
  oreo:{drink:window.__A[9],cut:window.__A[10]},
  cocoa:{drink:window.__A[11],cut:window.__A[12]}
};
const img=f=>ASSETS[f.id].drink, cut=f=>ASSETS[f.id].cut;
const bgCss=f=>`radial-gradient(72% 84% at 50% 46%, ${f.glow} 0%, ${f.bg} 44%, ${f.deep} 108%)`;

/* ---------------- loader ---------------- */
$("#loadWord").innerHTML=[..."CROWDZONE"].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join("");
setTimeout(()=>$("#loader").classList.add("done"), reduced?60:1050);
setTimeout(()=>$("#loader").remove(),2200);

/* ---------------- bubble cursor trail ---------------- */
(()=>{ if(reduced||matchMedia("(pointer:coarse)").matches) return;
  const cv=$("#bubbles"),ctx=cv.getContext("2d");let W,H,bs=[],last=0;
  const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};size();addEventListener("resize",size);
  addEventListener("pointermove",e=>{const t=performance.now();if(t-last<26)return;last=t;
    bs.push({x:e.clientX+(Math.random()*16-8),y:e.clientY+(Math.random()*10-5),r:2+Math.random()*6,v:.5+Math.random()*.9,w:Math.random()*6.28,a:.85});
    if(bs.length>90)bs.splice(0,bs.length-90);});
  (function loop(){ctx.clearRect(0,0,W,H);
    bs=bs.filter(b=>b.a>0.02);
    for(const b of bs){b.y-=b.v;b.w+=.06;b.x+=Math.sin(b.w)*.6;b.a*=.965;
      ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.29);
      ctx.strokeStyle=`rgba(255,255,255,${b.a*.85})`;ctx.lineWidth=1.2;ctx.stroke();
      ctx.beginPath();ctx.arc(b.x-b.r*.35,b.y-b.r*.35,Math.max(1,b.r*.24),0,6.29);
      ctx.fillStyle=`rgba(255,255,255,${b.a})`;ctx.fill();}
    requestAnimationFrame(loop);})();
})();

/* hero rising bubbles + ice cubes */
(()=>{const h=$("#heroBubbles");
  for(let i=0;i<16;i++){const b=document.createElement("span");b.className="rise-b";
    const s=6+Math.random()*20;b.style.cssText=`left:${3+Math.random()*94}%;bottom:-4%;width:${s}px;height:${s}px;animation-duration:${7+Math.random()*8}s;animation-delay:-${Math.random()*10}s`;
    h.appendChild(b);}
  const ice=$("#iceLayer"),spots=[[2,14,58,-12,26],[86,22,44,14,34],[8,72,38,20,18],[90,68,64,-18,28],[-4,44,30,8,40],[96,46,30,-24,22]];
  spots.forEach(([x,y,s,r,d],i)=>{const e=document.createElement("div");e.className="ice";e.dataset.depth=d;
    e.style.cssText=`left:${x}%;top:${y}%`;
    e.innerHTML=`<i style="width:${s}px;height:${s}px;--r:${r}deg;animation-duration:${4+i*.7}s;animation-delay:-${i*1.3}s"></i>`;
    ice.appendChild(e);});
})();

/* ---------------- panel controls ---------------- */
function seg(el,items,get,set,render){
  el.innerHTML=items.map((it,i)=>`<button type="button" data-i="${i}">${render(it)}</button>`).join("");
  const sync=()=>[...el.children].forEach((b,i)=>b.classList.toggle("on",i===get()));
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;set(+b.dataset.i);sync();holdAuto();price(true);
    b.animate([{transform:"scale(.9)"},{transform:"scale(1)"}],{duration:380,easing:"cubic-bezier(.34,1.56,.64,1)"});};
  sync();return sync;
}
const syncSize=seg($("#segSize"),SIZES,()=>cfg.size,i=>{cfg.size=i;drinkScale();},s=>`${s.k}<small>${s.s}</small>`);
const syncSweet=seg($("#segSweet"),SWEET,()=>cfg.sweet,i=>cfg.sweet=i,s=>s);
let syncIce;
function buildIce(){const items=F[cur].hot?ICE_HOT:ICE_COLD;
  $("#iceLab").textContent=F[cur].hot?"Serve it":"Ice";
  syncIce=seg($("#segIce"),items,()=>cfg.ice,i=>{cfg.ice=i;iceShow();},s=>s);}
function buildAddons(){
  $("#addons").innerHTML=ADDONS.map((a,i)=>`
    <button type="button" class="addon ${cfg.addons.has(i)?"on":""}" data-i="${i}" aria-pressed="${cfg.addons.has(i)}">
      <span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4"><path d="M4.5 12.5l5 5L19.5 7"/></svg></span>
      ${a.k}<span class="pr">+Rs ${money(a.add)}</span></button>`).join("");
  $("#addons").onclick=e=>{const b=e.target.closest(".addon");if(!b)return;const i=+b.dataset.i;
    cfg.addons.has(i)?cfg.addons.delete(i):cfg.addons.add(i);buildAddons();holdAuto();price(true);
    if(cfg.addons.has(i))burst(10);};
}
$("#qPlus").onclick=()=>{cfg.qty=Math.min(12,cfg.qty+1);$("#qN").textContent=cfg.qty;holdAuto();price(true);};
$("#qMinus").onclick=()=>{cfg.qty=Math.max(1,cfg.qty-1);$("#qN").textContent=cfg.qty;holdAuto();price(true);};
const unit=()=>F[cur].price+SIZES[cfg.size].add+[...cfg.addons].reduce((s,i)=>s+ADDONS[i].add,0);
let shownPrice=0,priceRaf;
function price(anim){
  const t=unit()*cfg.qty;
  $("#mMeta").textContent=`${SIZES[cfg.size].k} · ${SWEET[cfg.sweet]} sweet · Rs ${money(t)}`;
  cancelAnimationFrame(priceRaf);
  if(!anim||reduced){shownPrice=t;$("#addPrice").textContent=money(t);return;}
  const from=shownPrice,t0=performance.now();
  (function step(n){const p=Math.min(1,(n-t0)/480),e=1-Math.pow(1-p,3);
    shownPrice=from+(t-from)*e;$("#addPrice").textContent=money(shownPrice);
    if(p<1)priceRaf=requestAnimationFrame(step);})(t0);
}
function drinkScale(){
  const s=[.93,1,1.07][cfg.size];
  $("#drinkWrap").animate([{transform:`scale(${s*.94})`},{transform:`scale(${s*1.02})`,offset:.6},{transform:`scale(${s})`}],
    {duration:640,easing:"cubic-bezier(.22,1,.36,1)",fill:"forwards"});
  burst(8);
}
function iceShow(){ /* ice cubes around the cup answer the ice setting */
  const n=F[cur].hot?0:[2,4,6][cfg.ice];
  $$("#iceLayer .ice").forEach((e,i)=>{
    e.style.transition="opacity .5s, scale .6s cubic-bezier(.34,1.56,.64,1)";
    e.style.opacity=i<n?1:0; e.style.scale=i<n?1:.3;});
}

/* droplet burst at the cup base */
function burst(n=24){
  if(reduced)return;const host=$("#burst"),f=F[cur];
  for(let i=0;i<n;i++){const d=document.createElement("span");d.className="drop";
    const s=5+Math.random()*13, a=Math.random()*Math.PI, dist=90+Math.random()*240;
    d.style.cssText=`left:50%;top:78%;width:${s}px;height:${s*1.15}px;background:${i%3?"#ffffff":f.accent};opacity:.95;box-shadow:0 4px 12px #0003`;
    host.appendChild(d);
    const x=Math.cos(a)*dist*(Math.random()<.5?-1:1), y=-(60+Math.random()*300);
    d.animate([
      {transform:"translate(-50%,-50%) scale(.3)",opacity:1},
      {transform:`translate(calc(-50% + ${x*.7}px),calc(-50% + ${y}px)) scale(1)`,opacity:1,offset:.55},
      {transform:`translate(calc(-50% + ${x}px),calc(-50% + ${y+190}px)) scale(.5)`,opacity:0}],
      {duration:780+Math.random()*500,easing:"cubic-bezier(.22,1,.36,1)"}).onfinish=()=>d.remove();
  }
}

/* ---------------- flavour change (the video move) ---------------- */
let live=$("#drinkA"),idle=$("#drinkB"),token=0,fromShown=F[0].price;
function setWord(f,animate=true){
  const g=$("#giant");g.innerHTML=[...f.word].map(c=>`<span>${c}</span>`).join("");
  g.style.fontSize=`min(${118/f.word.length}vw, ${f.word.length<=4?380:320}px)`;
  if(animate&&!reduced)[...g.children].forEach((s,i)=>s.animate([
    {transform:"translateY(58%) rotateX(72deg)",opacity:0},
    {transform:"translateY(-4%) rotateX(0)",opacity:1,offset:.72},
    {transform:"none",opacity:1}],
    {duration:880,delay:i*62,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"}));
}
function swapCopy(f,animate=true){
  $("#cNo").textContent=f.no;$("#cCat").textContent=f.cat.toUpperCase();
  $("#cName").textContent=f.name;$("#cTag").textContent=f.tag;$("#cDesc").textContent=f.desc;
  $("#cChips").innerHTML=f.chips.map(c=>`<span>${c}</span>`).join("");
  $("#mName").textContent=f.name;$("#railIdx").textContent=`${f.no} / 06`;
  /* from-price counts like the video */
  const from=fromShown,t0=performance.now();
  (function step(n){const p=animate&&!reduced?Math.min(1,(n-t0)/750):1,e=1-Math.pow(1-p,3);
    fromShown=from+(f.price-from)*e;$("#cPrice").textContent=money(fromShown);
    if(p<1)requestAnimationFrame(step);})(t0);
  if(animate&&!reduced)$$("#copy .swap").forEach((el,i)=>el.animate([
    {transform:"translateY(34px)",opacity:0,filter:"blur(6px)"},
    {transform:"none",opacity:1,filter:"blur(0)"}],
    {duration:760,delay:60+i*75,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"}));
}
function go(i,opts={}){
  i=(i+F.length)%F.length; if(i===cur&&!opts.force)return;
  const f=F[i],my=++token; cur=i; cfg.qty=1;$("#qN").textContent=1;
  document.documentElement.style.setProperty("--accent",f.accent);
  document.documentElement.style.setProperty("--accent-ink",f.accentInk);
  /* whole-page colour: circular reveal out of the cup */
  const nx=$("#bgNext");nx.style.background=bgCss(f);
  const st=$("#stage").getBoundingClientRect(),hr=$(".hero").getBoundingClientRect();
  const cx=((st.left+st.width/2-hr.left)/hr.width*100).toFixed(1), cy=((st.top+st.height*.55-hr.top)/hr.height*100).toFixed(1);
  if(reduced||opts.instant){$("#bgBase").style.background=bgCss(f);nx.style.clipPath="circle(0% at 50% 56%)";}
  else nx.animate([{clipPath:`circle(0% at ${cx}% ${cy}%)`},{clipPath:`circle(145% at ${cx}% ${cy}%)`}],
      {duration:980,easing:"cubic-bezier(.65,0,.25,1)",fill:"forwards"})
    .onfinish=()=>{if(my!==token)return;$("#bgBase").style.background=bgCss(f);
      nx.getAnimations().forEach(a=>a.cancel());nx.style.clipPath="circle(0% at 50% 56%)";};
  /* drink: old one dives away, new one drops in with a squash */
  const dir=opts.dir||1, old=live, nw=idle;
  nw.src=cut(f);nw.alt=`${f.name} — ${f.tag}`;nw.classList.add("live");nw.style.zIndex=3;old.style.zIndex=2;
  if(reduced||opts.instant){old.classList.remove("live");}
  else{
    old.animate([{transform:"none",opacity:1,filter:"blur(0)"},
      {transform:`translate(${dir*-150}px,90px) rotate(${dir*-13}deg) scale(.9)`,opacity:0,filter:"blur(7px)"}],
      {duration:560,easing:"cubic-bezier(.55,0,.85,.4)",fill:"forwards"})
      .onfinish=()=>{old.classList.remove("live");old.getAnimations().forEach(a=>a.cancel());};
    nw.animate([
      {transform:`translate(${dir*170}px,-150px) rotate(${dir*12}deg) scale(.92)`,opacity:0},
      {transform:"translate(0,16px) rotate(-2deg) scale(1.03,.96)",opacity:1,offset:.58},
      {transform:"translate(0,-10px) rotate(1.2deg) scale(.99,1.015)",offset:.78},
      {transform:"none",opacity:1}],
      {duration:1020,delay:90,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
    setTimeout(()=>{if(my===token)burst(28)},520);
  }
  live=nw;idle=old;
  setWord(f,!opts.instant); swapCopy(f,!opts.instant);
  buildIce(); iceShow(); buildAddons(); price(!opts.instant);
  $$("#thumbs .thumb").forEach((t,j)=>t.classList.toggle("on",j===cur));
  autoT0=performance.now();
}
/* rail */
$("#thumbs").innerHTML=F.map((f,i)=>`<button class="thumb ${i===0?"on":""}" data-i="${i}" data-name="${f.name}" aria-label="${f.name}"><img src="${img(f)}" alt=""></button>`).join("");
$("#thumbs").onclick=e=>{const b=e.target.closest(".thumb");if(!b)return;const i=+b.dataset.i;go(i,{dir:i>cur?1:-1});holdAuto();};
$("#nextF").onclick=()=>{go(cur+1,{dir:1});holdAuto();};
$("#prevF").onclick=()=>{go(cur-1,{dir:-1});holdAuto();};
addEventListener("keydown",e=>{if(scrollY>innerHeight*.6)return;
  if(e.key==="ArrowRight"){go(cur+1,{dir:1});holdAuto();}
  if(e.key==="ArrowLeft"){go(cur-1,{dir:-1});holdAuto();}});
/* swipe the cup on phones */
(()=>{let x0=null;const s=$("#stage");
  s.addEventListener("touchstart",e=>x0=e.touches[0].clientX,{passive:true});
  s.addEventListener("touchend",e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;
    if(Math.abs(d)>46){go(cur+(d<0?1:-1),{dir:d<0?1:-1});holdAuto();}x0=null;},{passive:true});
})();

/* autoplay, like the video playing itself */
let autoT0=performance.now(),holdUntil=0;const AUTO=6200;
function holdAuto(){holdUntil=performance.now()+16000;autoT0=performance.now();}
(function autoLoop(n){
  const heroVisible=scrollY<innerHeight*.55, busy=$("#drawer").classList.contains("on")||$("#modal").classList.contains("on");
  if(reduced||!heroVisible||busy||document.hidden){autoT0=n;$("#railBar").style.width="0%";}
  else if(n<holdUntil){autoT0=n;$("#railBar").style.width="0%";}
  else if(n-autoT0>AUTO+1600){autoT0=n;} /* tab was away: do not lurch */
  else{const p=(n-autoT0)/AUTO;$("#railBar").style.width=Math.min(100,p*100)+"%";
    if(p>=1)go(cur+1,{dir:1});}
  requestAnimationFrame(autoLoop);
})(performance.now());

/* idle bob + mouse parallax + 3D tilt */
(()=>{if(reduced)return;let mx=0,my=0,tx=0,ty=0;
  $(".hero").addEventListener("pointermove",e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;});
  const t0=performance.now();
  (function loop(n){mx+=(tx-mx)*.055;my+=(ty-my)*.055;
    const t=(n-t0)/1000,bobY=Math.sin(t*1.5)*9,sway=Math.sin(t*.9)*1.4;
    $("#stage").style.transform=`translate(${mx*22}px,${bobY+my*12}px) rotate(${sway+mx*3}deg)`;
    $("#giant").style.translate=`${mx*-34}px ${my*-16}px`;
    $$("#iceLayer .ice").forEach(e=>{const d=+e.dataset.depth;e.style.translate=`${mx*d*1.6}px ${my*d}px`;});
    $("#panel").style.translate=`${mx*-8}px ${my*-6}px`;
    $("#copy").style.translate=`${mx*10}px ${my*6}px`;
    requestAnimationFrame(loop);})(t0);
})();

/* ---------------- cart ---------------- */
let toastT;
function toast(msg){$("#toastTxt").textContent=msg;$("#toast").classList.add("on");
  clearTimeout(toastT);toastT=setTimeout(()=>$("#toast").classList.remove("on"),2600);}
function flyBubbles(fromEl){
  if(reduced)return;const a=fromEl.getBoundingClientRect(),b=$("#cartBtn").getBoundingClientRect();
  for(let i=0;i<14;i++){const d=document.createElement("span");const s=5+Math.random()*11;
    d.style.cssText=`position:fixed;z-index:320;pointer-events:none;border:1.5px solid #ffffffcc;border-radius:50%;
      background:radial-gradient(circle at 32% 30%,#fff,${F[cur].accent}55 60%);width:${s}px;height:${s}px;
      left:${a.left+a.width/2}px;top:${a.top+a.height/2}px`;
    document.body.appendChild(d);
    const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
    d.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},
      {transform:`translate(calc(-50% + ${dx*.45+(Math.random()*90-45)}px),calc(-50% + ${dy*.35-110}px)) scale(1)`,opacity:1,offset:.5},
      {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.35)`,opacity:.9}],
      {duration:850,delay:i*36,easing:"cubic-bezier(.5,0,.2,1)",fill:"both"}).onfinish=()=>d.remove();}
  setTimeout(()=>{const n=$("#cartN");n.classList.remove("pop");void n.offsetWidth;n.classList.add("pop");},820);
}
function cfgText(f,c){return `${SIZES[c.size].k} ${SIZES[c.size].s} · ${SWEET[c.sweet]} sweet · ${(f.hot?ICE_HOT:ICE_COLD)[c.ice]}${c.addons.length?" · "+c.addons.map(i=>ADDONS[i].k).join(", "):""}`;}
function addToCart(fi,c,fromEl,openAfter){
  const f=F[fi],u=f.price+SIZES[c.size].add+c.addons.reduce((s,i)=>s+ADDONS[i].add,0);
  const key=[fi,c.size,c.sweet,c.ice,c.addons.join("-")].join("|");
  const ex=cart.find(x=>x.key===key);
  if(ex)ex.qty+=c.qty; else cart.push({key,fi,c:{...c,addons:[...c.addons]},qty:c.qty,unit:u});
  renderCart(); flyBubbles(fromEl); toast(`${f.name} added to your order`);
  if(openAfter)setTimeout(openDrawer,760);
}
function renderCart(){
  const n=cart.reduce((s,x)=>s+x.qty,0),t=cart.reduce((s,x)=>s+x.qty*x.unit,0);
  $("#cartN").textContent=n;
  $("#drawerTitle").textContent=n?`The tray · ${n} cup${n>1?"s":""}`:"The tray";
  $("#subT").textContent="Rs "+money(t);
  $("#grandT").innerHTML=`<span class="rs">Rs</span>${money(t)}`;
  $("#checkoutBtn").disabled=!n;
  $("#cartItems").innerHTML=n?cart.map((x,i)=>{const f=F[x.fi];return `
    <div class="item">
      <img src="${img(f)}" alt="${f.name}">
      <div><h4>${f.name}</h4><p>${cfgText(f,x.c)}</p>
        <p style="margin-top:6px"><button data-rm="${i}" style="color:#b3562e;font-weight:800;font-size:12px;padding:4px 0">Remove</button></p></div>
      <div class="r"><b><span class="rs">Rs</span>${money(x.unit*x.qty)}</b>
        <div class="mini-q"><button data-dec="${i}" aria-label="Fewer">−</button><b>${x.qty}</b><button data-inc="${i}" aria-label="More">+</button></div></div>
    </div>`;}).join("")
   :`<div class="empty"><span class="serif">Nothing cold yet.</span>Pick a flavour up top, make it yours,<br>and it will land right here.</div>`;
}
$("#cartItems").onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.inc!==undefined)cart[+b.dataset.inc].qty=Math.min(20,cart[+b.dataset.inc].qty+1);
  if(b.dataset.dec!==undefined){const i=+b.dataset.dec;cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1);}
  if(b.dataset.rm!==undefined)cart.splice(+b.dataset.rm,1);
  renderCart();};
$("#fulfil").onclick=e=>{const b=e.target.closest("button");if(!b)return;fulfil=b.dataset.v;
  $$("#fulfil button").forEach(x=>x.classList.toggle("on",x===b));};
function currentCfg(){return {size:cfg.size,sweet:cfg.sweet,ice:cfg.ice,addons:[...cfg.addons],qty:cfg.qty};}
$("#addBtn").onclick=e=>addToCart(cur,currentCfg(),e.currentTarget,true);
$("#mAdd").onclick=e=>addToCart(cur,currentCfg(),e.currentTarget,true);

/* drawer + modal plumbing */
const scrim=$("#scrim");
function openDrawer(){$("#drawer").classList.add("on");scrim.classList.add("on");}
function closeAll(){$("#drawer").classList.remove("on");$("#modal").classList.remove("on");$("#lightbox").classList.remove("on");scrim.classList.remove("on");}
$("#cartBtn").onclick=openDrawer; $("#drawerX").onclick=closeAll; scrim.onclick=closeAll;
addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();});
function showModal(html){$("#modalBox").innerHTML=html;$("#modal").classList.add("on");scrim.classList.add("on");
  $("#drawer").classList.remove("on");
  const x=$("#modalBox .x");if(x)x.onclick=closeAll;}

$("#checkoutBtn").onclick=()=>{
  if(!cart.length)return;
  const t=cart.reduce((s,x)=>s+x.qty*x.unit,0),no="CZ-"+(1000+Math.floor(Math.random()*9000));
  lastOrder={no,items:JSON.parse(JSON.stringify(cart)),total:t,fulfil,at:Date.now()};
  const lines=cart.map(x=>`<div class="l"><span>${x.qty} × ${F[x.fi].name}<br><small style="color:#a07a5c">${cfgText(F[x.fi],x.c)}</small></span><b>Rs ${money(x.qty*x.unit)}</b></div>`).join("");
  cart=[];renderCart();
  showModal(`
    <button class="x" style="float:right" aria-label="Close">✕</button>
    <div style="text-align:center"><div class="tick" style="width:70px;height:70px;border-radius:50%;background:#d7f53d;color:#23300a;display:grid;place-items:center;margin:0 auto;animation:pop .7s var(--spring)">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M4.5 12.5l5 5L19.5 7"/></svg></div></div>
    <h3>ORDER IN!</h3><p class="sub">Order ${no} · ${fulfil} · ready in about 5 minutes.<br>Show this slip at the counter.</p>
    <div class="slip">${lines}<hr>
      <div class="l"><span>Counter service</span><b style="color:#4c7a1e">FREE</b></div>
      <div class="l" style="font-size:17px"><span>Total</span><b class="cond" style="font-size:24px"><span class="rs">Rs</span>${money(t)}</b></div></div>
    <button class="btn-check" id="copySlip">Copy the slip</button>
    <button class="btn-check" id="trackNow" style="background:#f0e4d2;color:#241611">Track this order</button>`);
  $("#copySlip").onclick=async e=>{
    const txt=`CrowdZone order ${no}\n`+lastOrder.items.map(x=>`${x.qty} x ${F[x.fi].name} (${cfgText(F[x.fi],x.c)}) — Rs ${money(x.qty*x.unit)}`).join("\n")+`\nTotal Rs ${money(t)} · ${fulfil}`;
    try{await navigator.clipboard.writeText(txt);e.target.textContent="Copied ✓";}
    catch{const ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();e.target.textContent="Copied ✓";}};
  $("#trackNow").onclick=()=>track();
};
function track(){
  if(!lastOrder){toast("No order yet — pick a flavour first");return;}
  const mins=(Date.now()-lastOrder.at)/60000, stage=mins<.4?0:mins<3?1:2;
  const steps=[["✓","ORDER IN"],["◐","BLENDING"],["★","READY"]];
  showModal(`
    <button class="x" style="float:right" aria-label="Close">✕</button>
    <h3 style="margin-top:6px">${lastOrder.no}</h3>
    <p class="sub">${lastOrder.fulfil} · ${lastOrder.items.reduce((s,x)=>s+x.qty,0)} cup(s) · Rs ${money(lastOrder.total)}</p>
    <div class="track-steps">${steps.map(([i,l],j)=>`<div class="ts ${j<=stage?"done":""}"><i>${i}</i>${l}</div>`).join("")}</div>
    <p class="sub" style="margin-top:20px">${stage===2?"Your cups are on the counter. Come and get them cold.":stage===1?"The blenders are loud and your cups are nearly there.":"We have your order. The counter is on it."}</p>
    <div class="slip">${lastOrder.items.map(x=>`<div class="l"><span>${x.qty} × ${F[x.fi].name}</span><b>Rs ${money(x.qty*x.unit)}</b></div>`).join("")}</div>
    <button class="btn-check" onclick="document.querySelector('#scrim').click()">Back to the menu</button>`);
}
$("#trackBtn").onclick=track;

/* ---------------- menu cards ---------------- */
$("#cards").innerHTML=F.map((f,i)=>`
  <article class="card" data-i="${i}" style="background:radial-gradient(80% 70% at 50% 30%, ${f.glow}, ${f.bg} 52%, ${f.deep} 115%);--d:${(i%3)*.13}s;--tilt:${[-1.4,1,-.8][i%3]}deg" tabindex="0" role="button" aria-label="Open ${f.name}">
    <div class="word">${f.word}</div><span class="view">MAKE IT YOURS ↑</span>
    <div class="imgbox"><div class="plx" data-plx="0.055"><img src="${cut(f)}" alt="${f.name}" loading="lazy"></div></div>
    <div class="meta">
      <div class="cat">${f.no} · ${f.cat}</div><h3>${f.name}</h3>
      <div class="tg" style="color:${f.accent}">${f.tag}</div>
      <div class="foot">
        <div class="pr"><small>FROM</small><b><span class="rs">Rs</span>${money(f.price)}</b></div>
        <button class="plus" data-plus="${i}" style="background:${f.accent};color:${f.accentInk}" aria-label="Add ${f.name} to order">+</button>
      </div>
    </div>
  </article>`).join("");
$("#cards").addEventListener("click",e=>{
  const plus=e.target.closest("[data-plus]");
  if(plus){e.stopPropagation();const i=+plus.dataset.plus;
    addToCart(i,{size:0,sweet:2,ice:1,addons:[],qty:1},plus,false);
    plus.animate([{transform:"scale(1.35) rotate(90deg)"},{transform:"none"}],{duration:500,easing:"cubic-bezier(.34,1.56,.64,1)"});
    return;}
  const card=e.target.closest(".card");if(!card)return;
  const i=+card.dataset.i; go(i,{dir:i>cur?1:-1}); holdAuto();
  scrollTo({top:0,behavior:reduced?"auto":"smooth"});
  setTimeout(()=>toast(`${F[i].name} — now make it yours`),650);
});
$("#cards").addEventListener("keydown",e=>{if(e.key==="Enter")e.target.closest(".card")?.click();});
$("#footDrinks").innerHTML=F.map(f=>`<span>${f.name}</span>`).join("");

/* ---------------- marquee + gallery ---------------- */
(()=>{const seq=`<div class="seq">${["ICE COLD","MADE IN PAKISTAN","BOBA · LASSI · FRAPPE","BLENDED TO ORDER","OPEN 12 – 12","SIX SIPS, ZERO REGRETS"].map(t=>`<b>${t}</b><span class="dot">✦</span>`).join("")}</div>`;
  $("#marqueeTrack").innerHTML=seq.repeat(4);
  let x=0,vel=0,lastY=scrollY;
  (function loop(){const dy=scrollY-lastY;lastY=scrollY;vel+=(Math.min(14,Math.abs(dy))*.35-vel)*.06;
    x-=reduced?0:(1.1+vel);const w=$("#marqueeTrack").scrollWidth/4;
    if(w&&-x>=w)x+=w; $("#marqueeTrack").style.transform=`translateX(${x}px)`;
    requestAnimationFrame(loop);})();
})();
const GAL=[...F.map(f=>[img(f),f.name]),[window.__A[13],"Fruit, flying"],[window.__A[0],"The room"]];
$("#galTrack").innerHTML=GAL.concat(GAL).map(([s,t])=>`<figure data-src="${s}" data-t="${t}"><img src="${s}" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join("");
let galX=0,galTarget=0,galAuto=!reduced;
$("#gal").addEventListener("pointerenter",()=>galAuto=false);
$("#gal").addEventListener("pointerleave",()=>galAuto=!reduced);
function galStep(d){galTarget-=d*318;galAuto=false;setTimeout(()=>galAuto=!reduced,4000);}
$("#galNext").onclick=()=>galStep(1); $("#galPrev").onclick=()=>galStep(-1);
(function galLoop(){
  const track=$("#galTrack"),half=track.scrollWidth/2;
  if(galAuto)galTarget-=.55;
  galX+=(galTarget-galX)*.07;
  if(half){while(galX<=-half){galX+=half;galTarget+=half;}while(galX>0){galX-=half;galTarget-=half;}}
  track.style.transform=`translateX(${galX}px)`;
  $("#galIdx").textContent=String((Math.floor(-galX/318)%8+8)%8+1).padStart(2,"0");
  requestAnimationFrame(galLoop);
})();
$("#galTrack").onclick=e=>{const fg=e.target.closest("figure");if(!fg)return;
  $("#lbImg").src=fg.dataset.src;$("#lbImg").alt=fg.dataset.t;
  $("#lightbox").classList.add("on");scrim.classList.add("on");};
$("#lightbox").onclick=closeAll;

/* ---------------- scroll: reveals, parallax, counters, nav ---------------- */
/* position-checked reveals: they cannot stay hidden if an observer misses */
let pending=$$(".reveal,.card,#storyPhoto,.h-big,.h-serif");
function revealCheck(){
  pending=pending.filter(e=>{
    const r=e.getBoundingClientRect();
    if(r.top<innerHeight*.94&&r.bottom>-40){
      e.classList.add("in");
      e.querySelectorAll?.(".line-mask").forEach(m=>m.classList.add("in"));
      return false;}
    return true;});
}
addEventListener("scroll",revealCheck,{passive:true});
addEventListener("resize",revealCheck);
setInterval(revealCheck,280); revealCheck();
let statsDone=false;
setInterval(()=>{if(statsDone)return;const r=$("#stats").getBoundingClientRect();
  if(!(r.top<innerHeight*.94&&r.bottom>0))return;statsDone=true;
  $$("#stats b[data-count]").forEach(b=>{const t=+b.dataset.count,dec=+(b.dataset.dec||0),t0=performance.now();
    (function s(n){const p=reduced?1:Math.min(1,(n-t0)/1500),v=t*(1-Math.pow(1-p,3));
      b.textContent=v.toFixed(dec)+b.dataset.suffix; if(p<1)requestAnimationFrame(s);})(t0);});
},300);
(function plx(){
  if(!reduced)$$("[data-plx]").forEach(e=>{const r=e.parentElement.getBoundingClientRect();
    if(r.bottom<-80||r.top>innerHeight+80)return;
    e.style.translate=`0 ${((r.top+r.height/2-innerHeight/2)* -(+e.dataset.plx)).toFixed(1)}px`;});
  requestAnimationFrame(plx);
})();
addEventListener("scroll",()=>{
  $("#nav").classList.toggle("scrolled",scrollY>60);
  const book=$("#reserve").getBoundingClientRect();
  $("#mbar").classList.toggle("hide",book.top<innerHeight*.7&&book.bottom>120);
  const secs=[["#top",0],["#menu",1],["#story",2],["#reserve",3]];
  let on=0;secs.forEach(([s,i])=>{if($(s).getBoundingClientRect().top<innerHeight*.45)on=i;});
  $$(".nav-links a").forEach((a,i)=>a.classList.toggle("on",i===on));
},{passive:true});

/* ---------------- booking ---------------- */
(()=>{const t=$("#bTime"),opts=[];
  for(let h=12;h<=23;h++){const hr=h>12?h-12:h;opts.push(`${hr}:00 PM`,`${hr}:30 PM`);}
  t.innerHTML=opts.map(o=>`<option ${o==="7:00 PM"?"selected":""}>${o}</option>`).join("");
  const d=$("#bDate"),today=new Date();const iso=x=>x.toISOString().slice(0,10);
  d.min=iso(today); d.value=iso(new Date(Date.now()+864e5*2));
  let g=2;const setG=v=>{g=Math.max(1,Math.min(20,v));$("#gN").textContent=g;};
  $("#gPlus").onclick=()=>setG(g+1);$("#gMinus").onclick=()=>setG(g-1);
  $("#bookForm").onsubmit=e=>{e.preventDefault();
    const name=$("#bName").value.trim();
    if(!name){$("#bName").focus();$("#bName").animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:320,iterations:2});
      toast("Tell us whose table it is");return;}
    const phone=$("#bPhone").value.trim();
    if(phone.replace(/\D/g,"").length<10){$("#bPhone").focus();$("#bPhone").animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:320,iterations:2});
      toast("Add your phone number so we can confirm");return;}
    if(!d.value){d.focus();toast("Pick a date and we will keep the table");return;}
    const dt=new Date(d.value+"T12:00:00");
    $("#sDate").textContent=dt.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}).toUpperCase();
    $("#sTime").textContent=t.value; $("#sGuests").textContent=g;
    $("#bookedSub").textContent=`${name.split(" ")[0]}, we will call you to confirm.`;
    const form=$("#bookForm"),done=$("#booked");
    form.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-18px) scale(.98)"}],{duration:380,easing:"ease-in",fill:"forwards"})
      .onfinish=()=>{form.style.display="none";form.getAnimations().forEach(a=>a.cancel());done.style.display="block";
        done.animate([{opacity:0,transform:"translateY(30px) scale(.96)"},{opacity:1,transform:"none"}],{duration:650,easing:"cubic-bezier(.34,1.4,.64,1)"});
        toast("Table requested — see you soon");};
  };
  $("#bookAgain").onclick=()=>{$("#booked").style.display="none";const f=$("#bookForm");f.style.display="block";
    f.animate([{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}],{duration:500,easing:"cubic-bezier(.22,1,.36,1)"});};
})();

/* ---------------- first paint ---------------- */
buildIce();buildAddons();renderCart();
$("#bgBase").style.background=bgCss(F[0]);
live.src=cut(F[0]);live.alt=`${F[0].name} — ${F[0].tag}`;live.classList.add("live");
F.slice(1).forEach(f=>{const i=new Image();i.src=cut(f);});
setWord(F[0],false);swapCopy(F[0],false);price(false);iceShow();
/* entrance, timed to the loader lifting */
if(!reduced)setTimeout(()=>{
  setWord(F[0],true);swapCopy(F[0],true);burst(30);
  live.animate([{transform:"translateY(-170px) rotate(9deg) scale(.92)",opacity:0},
    {transform:"translateY(18px) rotate(-2deg) scale(1.03,.96)",opacity:1,offset:.6},
    {transform:"translateY(-10px) rotate(1deg)",offset:.8},{transform:"none",opacity:1}],
    {duration:1150,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
  $("#panel").animate([{transform:"translateX(70px)",opacity:0},{transform:"none",opacity:1}],{duration:900,delay:260,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
  {const c=innerWidth>980?"translate(-50%,":"translate(0,";
   $("#rail").animate([{transform:c+"40px)",opacity:0},{transform:c+"0)",opacity:1}],{duration:850,delay:420,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});}
  $$("#iceLayer .ice").forEach((e,i)=>e.animate([{opacity:0,scale:0},{opacity:1,scale:1}],{duration:700,delay:500+i*90,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"both"}));
},980);
