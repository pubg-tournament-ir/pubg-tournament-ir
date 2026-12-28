/* Advanced PUBG Iran community layer */
const NEWS=[["کاستوم بعدی را شما انتخاب می‌کنید","در نظرسنجی بالای سایت رأی بدهید؛ Deathmatch، Instate Battle Royale یا Battle Royale.","art/mode-battle.jpg"],["اسکواد خودتان را بیاورید","هر بازیکن با اسکواد خودش می‌آید؛ اگر تیم ندارید از بخش اسکوادها درخواست تیم‌یابی بدهید.","art/mode-instate.jpg"],["کنسول و PC جدا","ثبت‌نام و لیدربورد کنسول و PC کاملاً جداست تا رقابت عادلانه بماند.","art/mode-deathmatch.jpg"]];
function notifs(){if(!me())return[["به جامعه پابجی ایران خوش آمدی","حساب بساز تا ثبت‌نام و درخواست‌ها را اینجا ببینی."]];
 const n=[];db.friendReqs.filter(r=>r.to===meId&&r.status==="pending").forEach(r=>n.push(["درخواست دوستی",db.users.find(u=>u.id===r.from)?.displayName||"بازیکن"]));
 db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId)).forEach(r=>n.push(["درخواست عضویت اسکواد",db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن"]));
 if(db.settings.map)n.push(["مپ تورنمنت انتخاب شد",db.settings.map]);if(db.settings.start)n.push(["زمان تورنمنت",new Date(db.settings.start).toLocaleString("fa-IR")]);
 return n.length?n:[["اعلان تازه‌ای نیست","همه‌چیز مرتب است."]]}
function toast(t){const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),3500)}
function showPanel(html){closePanel();const p=document.createElement("div");p.className="panel";p.id="advPanel";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.innerHTML=html+'<p><button class="btn2" onclick="closePanel()">بستن</button></p>';document.body.appendChild(p);p.querySelector("button")?.focus()}
function closePanel(){$("#advPanel")?.remove()}
function showNotifs(){showPanel("<h2>🔔 اعلان‌ها</h2>"+notifs().map(([t,d])=>`<div class="match"><b>${esc(t)}</b><p class="muted">${esc(d)}</p></div>`).join(""));localStorage.setItem("pubgNotifSeen",String(notifs().length));syncTop()}
function globalSearch(q){q=q.trim().toLowerCase();if(!q)return closePanel();
 const us=db.users.filter(u=>(u.displayName+" "+u.platform+" "+(u.pubgId||"")).toLowerCase().includes(q));
 const sq=db.squads.filter(s=>s.name.toLowerCase().includes(q));const mp=MAPDATA.filter(m=>m[0].toLowerCase().includes(q));
 showPanel(`<h2>🔎 نتایج جستجو</h2><h3>بازیکنان</h3>${us.map(u=>`<div class="match row"><img class="avatar" src="${u.photo||"bg.webp"}" alt=""><span><b>${esc(u.displayName)}</b><br><span class="muted">${esc(u.platform)} · ${scoreOf(u.id)} ⭐</span></span>${me()&&u.id!==meId?`<button class="btn2" onclick="friendReq('${u.id}')">درخواست دوستی</button>`:""}</div>`).join("")||'<p class="muted">بازیکنی نیست.</p>'}
 <h3>اسکوادها</h3>${sq.map(s=>`<div class="match"><b>${esc(s.name)}</b> · ${s.members.length}/4 عضو</div>`).join("")||'<p class="muted">اسکوادی نیست.</p>'}
 <h3>مپ‌ها</h3>${mp.map(m=>`<div class="match"><b>${m[0]}</b> ${m[2]} — ${m[3]}</div>`).join("")||'<p class="muted">مپی نیست.</p>'}`)}
function newsHTML(){return `<section class="card" aria-label="اخبار و اطلاعیه‌ها"><h2>📰 اخبار و اطلاعیه‌های جامعه پابجی ایران</h2><div class="newsGrid">${NEWS.map(([t,d,img])=>`<article class="newsCard"><img src="${img}" alt="" loading="lazy"><h3>${t}</h3><p class="muted">${d}</p></article>`).join("")}</div></section>`}
function bracketHTML(){const sq=[...db.squads];const pairs=[];for(let i=0;i<sq.length;i+=2)pairs.push([sq[i],sq[i+1]]);
 return `<section class="card" aria-label="براکت تورنمنت"><h2>🏆 براکت تورنمنت <span class="liveDot" aria-label="زنده"></span></h2>${pairs.length?`<div class="bracket">${pairs.map(([a,b],i)=>`<div><h3>مسابقه ${i+1}</h3><div class="match"><b>${esc(a.name)}</b><div class="vs">VS</div><b>${b?esc(b.name):"استراحت / منتظر حریف"}</b></div></div>`).join("")}</div>`:'<p class="muted">هنوز اسکوادی ثبت نشده؛ براکت بعد از ساخت اسکوادها خودکار ساخته می‌شود.</p>'}</section>`}
function liveBoardHTML(){const rows=[...db.users].sort((a,b)=>scoreOf(b.id)-scoreOf(a.id)).slice(0,5);
 return `<section class="card"><h2><span class="liveDot"></span> لیدربورد زنده</h2>${rows.map((u,i)=>`<div class="boardRow"><span>${["🥇","🥈","🥉","🎖️","🎖️"][i]} <b>${esc(u.displayName)}</b> <span class="muted small">${esc(u.platform)}</span></span><b>${scoreOf(u.id)} ⭐</b></div>`).join("")||'<p class="muted">هنوز امتیازی نیست.</p>'}</section>`}
const _home=home;home=function(){return newsHTML()+liveBoardHTML()+bracketHTML()+_home()};
const _tour=tour;tour=function(){return bracketHTML()+_tour()};
const _board=board;board=function(){return liveBoardHTML()+_board()};
function syncTop(){const b=$("#notifBadge");if(!b)return;const n=Math.max(0,notifs().length-Number(localStorage.getItem("pubgNotifSeen")||0));b.textContent=n;b.style.display=n?"flex":"none"}
function syncTabs(){const bar=$("#tabbar");if(!bar)return;const btns=[...document.querySelectorAll("#nav button")];
 bar.innerHTML=btns.map(b=>{const v=b.dataset.view,on=b.classList.contains("on");const label=b.textContent.trim();
  return `<button class="tabBtn${on?" on":""}" data-view="${v}" ${on?'aria-current="page"':""} onclick="go('${v}')"><span class="ic">${b.querySelector(".ic")?.textContent||""}</span>${esc(label.replace(b.querySelector(".ic")?.textContent||"","").trim())}</button>`}).join("");
 bar.querySelector(".tabBtn.on")?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}
const _render=render;render=function(){_render();syncTop();syncTabs()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePanel();if(e.key==="/"&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();$("#globalQ")?.focus()}});
let installEvt;addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;const b=$("#installBtn");if(b)b.style.display=""});
async function installApp(){if(installEvt){installEvt.prompt();await installEvt.userChoice;installEvt=null}else toast("از منوی مرورگر «افزودن به صفحه اصلی» را بزن")}
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
render();
