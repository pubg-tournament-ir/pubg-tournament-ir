const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Account-security helpers: user-supplied image URLs and strings put
   inside inline handlers must never break out into script (stored XSS
   would steal the remembered session token from localStorage). */
const safeImg=(u,fallback="bg.webp")=>{u=String(u||"").trim();
 return (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=\s]+$/.test(u)
  ||/^https:\/\/[^\s'"<>]+$/.test(u)
  ||/^(art|maps)\/[A-Za-z0-9._-]+$/.test(u)||u==="bg.webp")?esc(u):fallback};
const jsArg=s=>encodeURIComponent(String(s??"")).replace(/'/g,"%27");
const TDM=["Palace","Market","Mountain","Docks","Paradise Resort","Boardwalk","Pillar Compound","Liana","Warehouse","Camp Bravo","Train Station","Arena","Ruins","Boatyard","Shooting Range"];
const MAIN=["Erangel","Miramar","Sanhok","Vikendi","Karakin","Paramo","Taego","Deston","Rondo","Haven"];
const MODES={deathmatch:{name:"Deathmatch",cap:16,desc:"۸ در برابر ۸ — مجموع ۱۶ نفر",maps:TDM},instate:{name:"Instate Battle Royale",cap:32,desc:"۴ در برابر ۴ — مجموع ۳۲ نفر",maps:MAIN},battle:{name:"Battle Royale",cap:32,desc:"۴ در برابر ۴ — ظرفیت ۳۲ یا ۶۴ به انتخاب مدیر",maps:MAIN},sniper:{name:"Sniper · بهترین اسنایپر",cap:16,desc:"مسابقه بهترین اسنایپر — ۸ در برابر ۸، فقط اسنایپر (Kar98k / M24 / AWM)",maps:TDM}};
const MAPDATA=[
["Erangel","maps/erangel.jpg","8×8","جزیره کلاسیک و بزرگ‌ترین میدان نبرد پابجی","Pochinki · School · Military Base"],
["Miramar","maps/miramar.jpg","8×8","بیابان خشک و دره‌های عمیق، مناسب اسنایپرها","Pecado · Hacienda · Prison"],
["Sanhok","maps/sanhok.jpg","4×4","جنگل استوایی فشرده با درگیری‌های سریع و نزدیک","Bootcamp · Paradise Resort · Ruins"],
["Vikendi","maps/vikendi.jpg","6×6","مپ برفی با شهرک‌ها و قلعه تاریخی","Castle · Cosmodrome · Dino Park"],
["Karakin","maps/karakin.jpg","2×2","جزیره کوچک بیابانی با دیوارهای تخریب‌پذیر","Al Habar · Bashara · Cargo Ship"],
["Paramo","maps/paramo.jpg","3×3","ارتفاعات آتشفشانی با رودخانه گدازه","Atahuallpa · Condor · Helipad"],
["Taego","maps/taego.jpg","8×8","مپ کره‌ای با زمین‌های کشاورزی و شهرها","Terminal · Palace · Ho San Prison"],
["Deston","maps/deston.jpg","8×8","شهر مدرن و باتلاق، بلندترین ساختمان‌های پابجی","Lodge · Arena · Assembly"],
["Rondo","maps/rondo.jpg","8×8","مپ آسیایی با رودخانه و شهرهای سنتی و مدرن","Jadena City · Rin Jiang · NEOX Factory"],
["Haven","maps/haven.jpg","1×1","مپ شهری کوچک و فشرده برای درگیری سریع","Coal Yards · Residential · Industrial"],
["Warehouse","maps/warehouse.jpg","TDM","سوله معروف دث‌مچ برای نبرد نزدیک","Warehouse · کانتینرها · راهروها"]];
const MODEIMG={deathmatch:"art/mode-deathmatch.jpg",instate:"art/mode-instate.jpg",battle:"art/mode-battle.jpg",sniper:"art/mode-deathmatch.jpg"};
let db=(()=>{try{return JSON.parse(localStorage.getItem("pubgTournamentDB")||"null")}catch(e){return null}})()
 ||{users:[],regs:[],votes:{},squads:[],friendReqs:[],squadReqs:[],teamFinder:[],scores:[],settings:{start:"",map:"",battleCap:32}};
for(const k of ["users","regs","squads","friendReqs","squadReqs","teamFinder","scores"])if(!Array.isArray(db[k]))db[k]=[];
if(!db.votes||typeof db.votes!=="object")db.votes={};
if(!db.settings||typeof db.settings!=="object")db.settings={start:"",map:"",battleCap:32};
/* Purge legacy local-account secrets/codes from the device cache:
   login usernames + fast SHA password hashes and other squads' join
   codes must never sit in localStorage. */
db.users.forEach(u=>{delete u.username;delete u.passHash});
let meId=localStorage.getItem("pubgMe")||"", view="home", platformFilter="console";
/* Persistent login / remember this device (owner instruction 2026-12-28):
   once a player signs in on a phone or PC, that device stays signed in;
   they do NOT re-enter username/password on every visit. The Supabase
   session (refresh token) lives in this device's localStorage and is
   auto-refreshed; pubgMe/pubgRemember mirror it for instant restore
   (even offline) and for the local fallback account. Only an explicit
   logout (or a real SIGNED_OUT from Supabase) forgets the device.
   The password itself is never stored. */
function deviceKind(){try{return(matchMedia("(pointer:coarse)").matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent))?"phone":"pc"}catch(e){return"pc"}}
function rememberMe(){if(!meId)return;try{localStorage.setItem("pubgMe",meId);
 localStorage.setItem("pubgRemember",JSON.stringify({id:meId,device:deviceKind(),at:Date.now()}))}catch(e){}
 /* Ask the phone browser not to evict this site's storage under
    pressure (that eviction looks exactly like "the site forgot me
    after a few hours"). Best-effort; unsupported browsers ignore it. */
 try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}}
function forgetMe(){meId="";try{localStorage.removeItem("pubgMe");localStorage.removeItem("pubgRemember")}catch(e){}}
/* Welcome bell window (owner 2026-12-28): each player's welcome
   message shows only during the first day after signup. The account
   creation instant comes from Supabase Auth (user.created_at) and/or
   profiles.created_at; remember the Auth one per account so a later
   profile repair can never restart the welcome day. Only a real
   signup may fall back to "now" when Auth omits created_at. */
function rememberAccountCreated(user,fallbackNow=false){
 if(!user?.id)return;
 const at=user.created_at||(fallbackNow?new Date().toISOString():"");
 if(!at||!Number.isFinite(Date.parse(at)))return;
 try{const k="pubgWelcomeSince:"+user.id,old=localStorage.getItem(k);
  if(!old||Date.parse(at)<Date.parse(old))localStorage.setItem(k,at)}catch(e){}}
function rememberedMe(){try{const r=JSON.parse(localStorage.getItem("pubgRemember")||"null");
 return r&&r.id?r.id:(localStorage.getItem("pubgMe")||"")}catch(e){return localStorage.getItem("pubgMe")||""}}
if(!meId)meId=rememberedMe();
db.squads.forEach(s=>{if(!(s.members||[]).includes(meId))delete s.code});
const me=()=>db.users.find(u=>u.id===meId);
const save=()=>{try{const safe=JSON.parse(JSON.stringify(db));
 safe.users.forEach(u=>{delete u.username;delete u.passHash});
 safe.squads.forEach(s=>{if(!(s.members||[]).includes(meId))delete s.code});
 localStorage.setItem("pubgTournamentDB",JSON.stringify(safe))}catch(e){}};
/* Auto-accept rule (owner instruction 2026-12-28): a custom is accepted
   automatically as soon as requests/registrations REACH 6 people,
   separately per mode and Console/PC. No manager approval needed.
   The same reach-6 rule is shown for the next-custom poll. */
const CUSTOM_AUTO_ACCEPT_AT=6;
function customPeople(mode,group=platformFilter){return db.regs.filter(r=>r.mode===mode&&r.platformGroup===group).reduce((a,r)=>a+(Number(r.size)||0),0)}
function customAutoAccepted(mode,group=platformFilter){return customPeople(mode,group)>=CUSTOM_AUTO_ACCEPT_AT}
function customStatusHTML(mode,group=platformFilter){const n=customPeople(mode,group),ok=n>=CUSTOM_AUTO_ACCEPT_AT;
 return `<p class="small" style="font-weight:800;color:${ok?"#15803d":"#c2410c"}">${ok?`✅ این کاستوم خودکار تأیید شد (${n} نفر؛ به ۶ نفر رسید) — نیاز به تأیید مدیر نیست.`:`⏳ تأیید خودکار کاستوم وقتی به ۶ نفر برسد انجام می‌شود؛ الان ${n} نفر، ${CUSTOM_AUTO_ACCEPT_AT-n} نفر دیگر لازم است.`}</p>${customPlanHTML(mode,group)}`}
function pollAutoAccepted(choice){return Object.values(db.votes||{}).filter(x=>x===choice).length>=CUSTOM_AUTO_ACCEPT_AT}
/* Auto schedule (owner instruction 2026-12-28): once a custom reaches
   6 people, Muse accepts it with NO manager permission, sets the date
   to the next day, and chooses map + one of 5 start times by player
   vote; tied top options (or no votes yet) are settled by a stable
   draw, so every phone shows the same map and time. */
const CUSTOM_TIMES=[["15:30","۳:۳۰ بعدازظهر"],["18:00","۶ عصر"],["19:30","۷:۳۰ شب"],["21:00","۹ شب"],["22:30","۱۰:۳۰ شب"]];
const customTimeLabel=t=>(CUSTOM_TIMES.find(x=>x[0]===t)||[])[1]||t;
function customRegIds(mode,group){return new Set(db.regs.filter(r=>r.mode===mode&&r.platformGroup===group).map(r=>r.userId))}
function mapVoteCounts(mode,group){const ids=customRegIds(mode,group),c={};db.users.forEach(u=>{const r=u.mapReq;if(ids.has(u.id)&&r?.mode===mode&&MODES[mode].maps.includes(r.map))c[r.map]=(c[r.map]||0)+1});return c}
/* Time votes are PER CUSTOM (v105 fix, owner 2026-12-29: «باز نمیتونم
   برای ساعت بازی رای بدم»): a player registered in two customs keeps a
   separate time vote in each. profiles.time_req stores the latest vote
   at top level (back-compat) plus votes{"mode|group":{mode,group,time}};
   legacy single-vote rows still count. */
function timeReqEntry(u,mode,group){const r=u?.timeReq;if(!r)return null;
 const v=r.votes?.[mode+"|"+group];if(v?.time)return v;
 return(r.mode===mode&&r.group===group&&r.time)?r:null}
function timeVoteCounts(mode,group){const ids=customRegIds(mode,group),c={};db.users.forEach(u=>{if(!ids.has(u.id))return;const r=timeReqEntry(u,mode,group);if(r&&CUSTOM_TIMES.some(x=>x[0]===r.time))c[r.time]=(c[r.time]||0)+1});return c}
function drawIndex(seed,n){let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)%n}
function topVoted(counts,order,fallback,seed=""){const votes=Math.max(0,...order.map(k=>counts[k]||0)),tied=order.filter(k=>(counts[k]||0)===votes);return{value:tied.length?tied[drawIndex(seed+"|"+tied.join("|"),tied.length)]:fallback,votes,draw:tied.length>1,tied}}
function customThresholdAt(mode,group){const regs=db.regs.filter(r=>r.mode===mode&&r.platformGroup===group).slice().sort((a,b)=>(a.at||0)-(b.at||0));let n=0;for(const r of regs){n+=Number(r.size)||0;if(n>=CUSTOM_AUTO_ACCEPT_AT)return r.at||Date.now()}return 0}
function autoCustomPlan(mode,group=platformFilter){const people=customPeople(mode,group),accepted=people>=CUSTOM_AUTO_ACCEPT_AT;
 const map=topVoted(mapVoteCounts(mode,group),MODES[mode].maps,MODES[mode].maps[0],mode+"|"+group+"|map");
 const time=topVoted(timeVoteCounts(mode,group),CUSTOM_TIMES.map(x=>x[0]),"21:00",mode+"|"+group+"|time");
 let date=null;if(accepted){const base=new Date(customThresholdAt(mode,group)||Date.now());date=new Date(base.getFullYear(),base.getMonth(),base.getDate()+1,...time.value.split(":").map(Number));
  if(date<=new Date()){const t=new Date();date=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1,...time.value.split(":").map(Number))}}
 return{mode,group,people,accepted,map:map.value,mapVotes:map.votes,mapDraw:map.draw,time:time.value,timeVotes:time.votes,timeDraw:time.draw,timeTied:time.tied||[],mapTied:map.tied||[],date}}
function autoPlanDateText(p){return p.date?p.date.toLocaleDateString("fa-IR",{weekday:"long",day:"numeric",month:"long"}):"فردای روزی که به ۶ نفر برسد"}
function customPlanHTML(mode,group=platformFilter){const p=autoCustomPlan(mode,group);
 return p.accepted?`<p class="small" style="font-weight:800;color:#15803d">🗺️ مپ رأی‌گیری/قرعه‌کشی: <b>${esc(p.map)}</b> (${p.mapVotes} رأی${p.mapDraw?" · 🎲 قرعه‌کشی":""}) · 📅 <b>${autoPlanDateText(p)}</b> · 🕘 ساعت <b>${customTimeLabel(p.time)}</b> (${p.timeVotes} رأی${p.timeDraw?" · 🎲 قرعه‌کشی":""}) — خودکار، بدون تأیید مدیر.</p>`
 :`<p class="small muted">🗺️ مپ پیشتاز رأی‌گیری/قرعه‌کشی: <b>${esc(p.map)}</b> (${p.mapVotes} رأی${p.mapDraw?" · 🎲 قرعه‌کشی":""}) · 🕘 ساعت پیشتاز: <b>${customTimeLabel(p.time)}</b> (${p.timeVotes} رأی${p.timeDraw?" · 🎲 قرعه‌کشی":""}) · 📅 تاریخ: فردای روزی که به ۶ نفر برسد؛ میوز مپ و ساعت را با رأی بازیکن‌ها و قرعه‌کشی بین هم‌رأی‌ها خودکار انتخاب می‌کند.</p>`}
/* Same-clan teammates (owner instruction 2026-12-28: «هم کلنی ها رو
   باهم یار کنی توی کاستوم»): in every custom, registered members of
   the same clan/squad are put on the SAME in-game team. Battle
   Royale/Instate teams hold 4; Deathmatch/Sniper sides hold 8. A clan
   bigger than one team fills whole teams first and only the overflow
   starts the next team (still together there); a registration party
   (size 2/4) is never split. Solo/no-clan players fill the free slots
   afterwards, and two half teams are merged whole when they fit, so
   nobody is separated from their clanmates to fill a team. The result
   is deterministic (registration time, then ids), so every phone and
   the manager panel show the identical team list. No SQL needed:
   clan = existing squads/squad_members, custom = registrations. */
const CUSTOM_TEAM_SIZE={deathmatch:8,sniper:8,instate:4,battle:4};
function customTeamSize(mode){return CUSTOM_TEAM_SIZE[mode]||4}
function clanForCustom(userId,regIds){
 const mine=(db.squads||[]).filter(sq=>(sq.members||[]).includes(userId));
 if(!mine.length)return null;
 const mates=sq=>(sq.members||[]).filter(id=>id!==userId&&regIds.has(id)).length;
 return mine.slice().sort((a,b)=>mates(b)-mates(a)
  ||((b.leader===userId)-(a.leader===userId))
  ||String(a.name||"").localeCompare(String(b.name||""))
  ||String(a.id).localeCompare(String(b.id)))[0]}
function customTeams(mode,group=platformFilter){
 const cap=customTeamSize(mode);
 const regs=(db.regs||[]).filter(r=>r.mode===mode&&r.platformGroup===group)
  .slice().sort((a,b)=>((a.at||0)-(b.at||0))
   ||String(a.userId).localeCompare(String(b.userId))
   ||String(a.id||"").localeCompare(String(b.id||"")));
 const regIds=new Set(regs.map(r=>r.userId));
 const entries=regs.map(r=>{
  const clan=clanForCustom(r.userId,regIds);
  return{reg:r,userId:r.userId,
   user:(db.users||[]).find(u=>u.id===r.userId)||null,
   clan,clanId:clan?String(clan.id):"",
   size:Math.max(1,Math.min(cap,Number(r.size)||1)),at:r.at||0}});
 const groups=new Map();
 entries.forEach(e=>{
  const key=e.clanId||("solo:"+e.userId);
  if(!groups.has(key))groups.set(key,{key,clan:e.clan,entries:[],people:0,at:e.at});
  const g=groups.get(key);g.entries.push(e);g.people+=e.size;g.at=Math.min(g.at,e.at)});
 const ordered=[...groups.values()].sort((a,b)=>
  ((b.people>1)-(a.people>1))||b.people-a.people||a.at-b.at
  ||String(a.clan?.name||"").localeCompare(String(b.clan?.name||""))
  ||a.key.localeCompare(b.key));
 const teams=[];
 const newTeam=()=>{const t={entries:[],people:0,capacity:cap,clanIds:new Set()};teams.push(t);return t};
 const put=(t,e)=>{t.entries.push(e);t.people+=e.size;if(e.clanId)t.clanIds.add(e.clanId)};
 ordered.forEach(g=>{
  g.entries.forEach(e=>{
   let t=null;
   if(e.clanId)t=teams.filter(x=>x.clanIds.has(e.clanId)&&x.people+e.size<=cap)
    .sort((a,b)=>b.people-a.people)[0]||null;
   if(!t&&g.people<=1)t=teams.filter(x=>x.people+e.size<=cap)
    .sort((a,b)=>b.people-a.people)[0]||null;
   put(t||newTeam(),e)})});
 /* Merge two partial teams whole when they fit together (clan blocks
    stay intact); repeat until no pair fits. */
 let merged=true;
 while(merged){merged=false;let best=null;
  for(let i=0;i<teams.length;i++)for(let j=i+1;j<teams.length;j++){
   const n=teams[i].people+teams[j].people;
   if(n<=cap&&(!best||n>best.n))best={i,j,n}}
  if(best){const a=teams[best.i],b=teams[best.j];
   b.entries.forEach(e=>put(a,e));teams.splice(best.j,1);merged=true}}
 teams.forEach(t=>{
  t.entries.sort((a,b)=>String(a.clan?.name||"￿").localeCompare(String(b.clan?.name||"￿"))
   ||((b.clan?.leader===b.userId)-(a.clan?.leader===a.userId))
   ||a.at-b.at||String(a.userId).localeCompare(String(b.userId)));
  t.at=Math.min(...t.entries.map(e=>e.at));
  t.clans=[...new Map(t.entries.filter(e=>e.clan)
   .map(e=>[e.clanId,e.clan])).values()]});
 teams.sort((a,b)=>a.at-b.at||b.people-a.people);
 teams.forEach((t,i)=>t.number=i+1);
 return teams}
function myCustomTeam(mode,group=platformFilter){
 if(!meId)return null;
 return customTeams(mode,group).find(t=>t.entries.some(e=>e.userId===meId))||null}
function nextAutoCustom(group){const plans=Object.keys(MODES).flatMap(mode=>(group?[group]:["console","pc"]).map(g=>autoCustomPlan(mode,g))).filter(p=>p.accepted&&p.date&&p.date>new Date()).sort((a,b)=>a.date-b.date);return plans[0]||null}

async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
$("#backendBadge").textContent=(window.PUBG_CONFIG?.supabaseUrl?"بک‌اند مشترک فعال":"نسخه محلی — بک‌اند مشترک هنوز وصل نشده");
function nav(){const items=[["home","🏠","خانه"],["tour","🏆","تورنمنت"],...(me()?[]:[["register","📝","ثبت‌نام"]]),["board","🥇","لیدربورد"],["players","👥","بازیکنان"],["squads","🛡️","اسکوادها"],["results","📊","نتایج"],[me()?"profile":"auth",me()?"👤":"🔐",me()?"پروفایل":"ورود"]];$("#nav").innerHTML='<span id="navPill"></span>'+items.map(([v,i,t])=>`<button data-view="${v}" class="${view===v||(view==="register"&&v==="register")?"on":""}" onclick="go('${v}')"><span class="ic">${i}</span>${t}</button>`).join("");requestAnimationFrame(moveNavPill);const hs=$("#heroStats");if(hs)hs.innerHTML=[["بازیکن",db.users.length],["اسکواد",db.squads.length],["ثبت‌نام",db.regs.length],["مچ ثبت‌شده",db.scores.length]].map(([t,n])=>`<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("")}
function moveNavPill(){const pill=$("#navPill"),btn=document.querySelector("#nav button.on");if(!pill||!btn)return;pill.style.left=btn.offsetLeft+"px";pill.style.width=btn.offsetWidth+"px"}
addEventListener("resize",moveNavPill);
/* Registration refresh fix: never let a background refresh wipe a form
   being filled, never let a form submit reload the page, and keep a
   non-password draft so even a real reload (e.g. returning from the
   photo picker on Android) restores what was typed. */
const AUTH_DRAFT_IDS=["authUser","suUser","suName","suPlatform","suPubg","suRecoveryEmail","liUser"];
function authDraft(){try{return JSON.parse(sessionStorage.getItem("pubgAuthDraft")||"{}")}catch(e){return{}}}
function clearAuthDraft(){try{sessionStorage.removeItem("pubgAuthDraft")}catch(e){}}
const saveAuthDraft=e=>{if(AUTH_DRAFT_IDS.includes(e.target.id)){const d=authDraft();d[e.target.id]=e.target.value;try{sessionStorage.setItem("pubgAuthDraft",JSON.stringify(d))}catch(err){}}};
document.addEventListener("input",saveAuthDraft);
document.addEventListener("change",saveAuthDraft);
document.addEventListener("submit",e=>e.preventDefault(),true);
function formBusy(){const a=document.activeElement;
 if(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&a.closest&&a.closest("#app"))return true;
 if(["authUser","authPass","authPassConfirm","suUser","suPass","suName","suPubg","suRecoveryEmail","liUser","liPass","forgotUser","pRecoveryEmail","sqName","joinCode"].some(id=>document.getElementById(id)?.value))return true;
 return ["suPhoto","shot","sqLogo","pPhoto"].some(id=>document.getElementById(id)?.files?.length)}
/* One username/password form only: register/login are two modes of the
   SAME form, switched by a toggle. Typed username/password survive the
   toggle (password only in memory, never stored). */
let authMode="register",authConfirmMemory="";
function setAuthMode(m){const u=$("#authUser")?.value,p=$("#authPass")?.value,c=$("#authPassConfirm")?.value;
 if(c!==undefined)authConfirmMemory=c;
 authMode=m==="login"?"login":"register";render();
 if(u!==undefined&&$("#authUser"))$("#authUser").value=u;
 if(p!==undefined&&$("#authPass"))$("#authPass").value=p;
 if(authMode==="register"&&$("#authPassConfirm"))$("#authPassConfirm").value=authConfirmMemory}
function authSubmit(){return authMode==="login"?login():signup()}
function go(v){if(v==="register")authMode="register";if(v==="auth")authMode="login";if(v==="profile")clearAuthDraft();view=v;render();const a=$("#app");a.classList.remove("pageIn");void a.offsetWidth;a.classList.add("pageIn");scrollTo({top:0,behavior:"smooth"})}
/* v98: legacy simple poll removed (owner: keep only the complete poll). The ONE poll is pollPage/pollCardHTML in exact.js. */
function vote(o){if(!me())return go("auth");db.votes[meId]=o;save();render()}
function countdown(){const next=nextAutoCustom();const start=next?next.date:db.settings.start;if(!start)return [["--","روز"],["--","ساعت"],["--","دقیقه"],["--","ثانیه"]];let d=new Date(start)-Date.now();if(d<0)return [["🎮","شروع شده"]];let s=Math.floor(d/1000);return [[Math.floor(s/86400),"روز"],[Math.floor(s%86400/3600),"ساعت"],[Math.floor(s%3600/60),"دقیقه"],[s%60,"ثانیه"]]}
function countdownHTML(){return `<div class="cdGrid">${countdown().map(([n,t])=>`<div class="cdBox"><b>${n}</b><span>${t}</span></div>`).join("")}</div>`}
function home(){return `<section class="card"><h2>کنسول یا PC؟</h2><div class="seg" style="margin:0"><button class="${platformFilter==="console"?"btn":"btn2"}" onclick="platformFilter='console';render()">🎮 کنسول</button><button class="${platformFilter==="pc"?"btn":"btn2"}" onclick="platformFilter='pc';render()">🖥️ PC</button></div><p class="muted small">بخش کنسول و PC کاملاً جدا هستن؛ لیدربورد و ثبت‌نام هر کدوم جدا حساب می‌شه.</p></section>
<section class="card"><h2>شمارش معکوس شروع تورنمنت</h2><div id="cd">${countdownHTML()}</div><p class="muted">🗺️ مپ و ساعت کاستوم را میوز با رأی بازیکن‌ها و قرعه‌کشی بین هم‌رأی‌ها خودکار انتخاب می‌کند؛ تاریخ، فردای روزی است که کاستوم به ۶ نفر برسد.</p><button class="btn" onclick="go('tour')">ثبت‌نام در تورنمنت</button></section>
<section class="card"><h2>مودهای مسابقه</h2><div class="grid">${Object.entries(MODES).map(([k,m])=>`<div class="card modeCard" style="margin:0"><div class="modeHead" style="background-image:linear-gradient(180deg,#0000,#000d),url(${MODEIMG[k]})"><h2>${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"} ${m.name}</h2><span class="cap">${m.desc}</span></div><div class="modeBody"><p class="muted">${m.maps.length} مپ قابل درخواست · سولو، دوئو یا اسکواد</p>${customStatusHTML(k)}<div id="cd-${k}">${countdownHTML()}</div><p style="margin:12px 0 0"><button class="btn" onclick="go('tour')">شرکت در ${m.name}</button></p></div></div>`).join("")}</div></section>
<section class="card"><h2>مپ‌ها</h2><div class="mapGrid">${MAPDATA.map(([n,img,size,desc,famous])=>`<div class="card mapCard"><img src="${img}" alt="${n}" loading="lazy" onclick="showMap('${n}')" style="cursor:zoom-in" title="نمایش بزرگ"><div class="mapBody"><h3>${n} <span class="sizeTag">${size}</span></h3><p class="muted small" style="margin:4px 0">${desc}</p><p class="small" style="margin:4px 0">📍 ${famous}</p><div class="mapBtns"><button class="btn2" onclick="quickReg(1)">سولو</button><button class="btn2" onclick="quickReg(2)">دو نفره</button><button class="btn2" onclick="quickReg(4)">اسکواد</button></div></div></div>`).join("")}</div></section>
<section class="card"><h2>چطور شرکت کنم؟</h2><p class="row"><span class="stepNum">۱</span><b>حساب بساز</b></p>${me()?"":'<button class="btn" onclick="go(\'auth\')">ثبت‌نام / ورود</button>'}
<p class="muted">📸 عکس نتیجه <b>اجباری</b> است: بعد از کاستوم، فقط Amirooo91 و لیدرهای اسکواد عکس نتیجه را بفرستند؛ بقیه بازیکن‌ها عکس را به لیدرشان بدهند تا اسکور اضافه شود. بدون عکس، نتیجه ثبت نمی‌شود.</p></section>
<section class="card"><h2>جدول امتیازدهی</h2><table class="score"><tr><th>عمل</th><th style="text-align:left">امتیاز</th></tr><tr><td>هر کیل</td><td>+۱۰</td></tr><tr><td>هر اسیست</td><td>+۴</td></tr><tr><td>هر مرگ</td><td>‎-۲</td></tr><tr><td>رتبه ۱</td><td>+۵۰</td></tr><tr><td>رتبه ۲</td><td>+۳۵</td></tr><tr><td>رتبه ۳</td><td>+۲۵</td></tr><tr><td>رتبه ۴ تا ۱۰</td><td>+۱۵</td></tr><tr><td>رتبه ۱۱ به بعد</td><td>+۵</td></tr></table></section>
<section class="card"><h2>صدر جدول</h2>${db.users.filter(u=>groupOf(u)===platformFilter).sort((a,b)=>scoreOf(b.id)-scoreOf(a.id)).slice(0,3).map((u,i)=>`<div class="boardRow"><span>${["🥇","🥈","🥉"][i]} <b>${esc(u.displayName)}</b></span><b>${scoreOf(u.id)} ⭐</b></div>`).join("")||'<p class="muted">هنوز امتیازی ثبت نشده.</p>'}<button class="btn2" onclick="go('board')">دیدن لیدربورد کامل</button></section>`}
function quickReg(size){if(!me())return go("auth");go("tour")}
function tour(){const cap=m=>m==="battle"?Number(db.settings.battleCap||32):MODES[m].cap;return `<div class="seg"><button class="${platformFilter==="console"?"btn":"btn2"}" onclick="platformFilter='console';render()">🎮 کنسول</button><button class="${platformFilter==="pc"?"btn":"btn2"}" onclick="platformFilter='pc';render()">🖥️ PC</button></div>
<div class="grid">${Object.entries(MODES).map(([k,m])=>{const regs=db.regs.filter(r=>r.mode===k&&r.platformGroup===platformFilter),people=regs.reduce((a,r)=>a+r.size,0);return `<section class="card modeCard mode-${k}"><div class="modeHead" style="background-image:linear-gradient(180deg,#0000,#000d),url(${MODEIMG[k]})"><h2>${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"} ${m.name}</h2><span class="cap">${m.desc}</span></div><div class="modeBody"><p>ثبت‌شده: <b>${people}</b> از <b>${cap(k)}</b> نفر</p>${customStatusHTML(k)}<div class="capBar"><div class="capFill" style="width:${Math.min(100,cap(k)?people/cap(k)*100:0)}%"></div></div>
<label>تعداد نفر</label><select id="size-${k}"><option value="1">سولو</option><option value="2">دوئو</option><option value="4">اسکواد</option></select>
<details><summary>انتخاب مپ و ثبت درخواست</summary><p class="small muted">هر بازیکن فقط یک درخواست مپ در همه مودها دارد؛ انتخاب دوباره همان مپ یعنی پس گرفتن درخواست.</p><div class="mapChips">${m.maps.map(mp=>`<button class="btn2 mapbtn ${me()?.mapReq?.map===mp&&me()?.mapReq?.mode===k?"sel":""}" onclick="mapReq('${k}','${mp}')">🗺️ ${mp}${me()?.mapReq?.map===mp&&me()?.mapReq?.mode===k?" ✓":""}</button>`).join("")}</div></details>
<p><button class="btn" ${people>=cap(k)?"disabled":""} onclick="registerMode('${k}')">ثبت‌نام در ${m.name}</button></p>
<p class="small muted">👥 ${regs.map(r=>esc(db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن")+" ("+r.size+")").join("، ")||"هنوز کسی ثبت‌نام نکرده"}</p></div></section>`}).join("")}</div>
<section class="card"><h3>اندازه مپ‌های اصلی</h3><p class="muted">Erangel: 8×8 · Miramar: 8×8 · Sanhok: 4×4 · Vikendi: 6×6 · Karakin: 2×2 · Paramo: 3×3 · Taego: 8×8 · Deston: 8×8 · Rondo: 8×8 · Haven: 1×1</p></section>`}
function mapReq(mode,map){if(!me())return go("auth");if(!db.regs.some(r=>r.userId===meId&&r.mode===mode))return alert("اول در تورنمنت ثبت‌نام کن؛ بعدش جداگانه درخواست مپ بده");me().mapReq=(me().mapReq?.mode===mode&&me().mapReq?.map===map)?null:{mode,map};save();render()}
function timeReq(mode,time){if(!me())return go("auth");if(!db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===platformFilter))return alert("اول در تورنمنت ثبت‌نام کن؛ بعدش ساعت شروع را انتخاب کن");me().timeReq=(me().timeReq?.mode===mode&&me().timeReq?.group===platformFilter&&me().timeReq?.time===time)?null:{mode,group:platformFilter,time};save();render()}
function registerMode(mode){if(!me())return go("auth");const size=Number($("#size-"+mode).value);if(groupOf(me())!==platformFilter)return alert("بخش کنسول و PC جداست؛ پلتفرم پروفایلت با این بخش یکی نیست");const capN=mode==="battle"?([32,64].includes(Number(db.settings.battleCap))?Number(db.settings.battleCap):32):MODES[mode].cap,peopleN=db.regs.filter(r=>r.mode===mode&&r.platformGroup===platformFilter).reduce((x,r)=>x+r.size,0);if(peopleN+size>capN)return alert("ظرفیت این مود پر شده");if(db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===platformFilter))return alert("قبلاً در این مود ثبت‌نام کردی");db.regs.push({id:uid(),userId:meId,mode,platformGroup:platformFilter,size,at:Date.now()});save();render()}
function scoreOf(id){return db.scores.filter(s=>s.userId===id&&s.approved).reduce((a,s)=>a+s.kills*10+s.assists*4-s.deaths*2+Number(s.rankPoints||0),0)}
const groupOf=u=>(u?.platform==="PC"?"pc":"console");const platSeg=()=>`<div class="seg"><button class="${platformFilter==="console"?"btn":"btn2"}" onclick="platformFilter='console';render()">🎮 کنسول</button><button class="${platformFilter==="pc"?"btn":"btn2"}" onclick="platformFilter='pc';render()">🖥️ PC</button></div>`;
function showMap(n){const m=MAPDATA.find(x=>x[0]===n);if(!m)return;const d=document.createElement("div");d.className="panel";d.setAttribute("role","dialog");d.innerHTML=`<h2>${m[0]} <span class="sizeTag">${m[2]}</span></h2><img src="${m[1]}" alt="${m[0]}" style="width:100%;border-radius:16px"><p>${m[3]}</p><p>📍 ${m[4]}</p><button class="btn2" onclick="this.parentElement.remove()">بستن</button>`;document.body.appendChild(d)}
function showPlayer(id){const u=db.users.find(x=>x.id===id);if(!u)return;const d=document.createElement("div");d.className="panel";d.innerHTML=`<div class="row"><img class="avatar" src="${safeImg(u.photo)}"><span><h2>${esc(u.displayName)}</h2><p class="muted">${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")} · ${scoreOf(u.id)} ⭐</p></span></div>${me()&&u.id!==meId?`<button class="btn2" onclick="friendReq('${u.id}')">درخواست دوستی</button>`:""} <button class="btn2" onclick="this.parentElement.remove()">بستن</button>`;document.body.appendChild(d)}
function board(){const rows=db.users.filter(u=>groupOf(u)===platformFilter).sort((a,b)=>scoreOf(b.id)-scoreOf(a.id));return `${platSeg()}<section class="card"><h2>لیدربورد ${platformFilter==="pc"?"PC":"کنسول"}</h2>${rows.length?rows.map((u,i)=>`<div class="boardRow ${i===0?"top1":""}"><span class="row"><span class="medal">${["🥇","🥈","🥉"][i]||"🎖️"}</span><img class="avatar" style="width:44px;height:44px" src="${safeImg(u.photo)}"><span><b>${esc(u.displayName)}</b><br><span class="muted small">${esc(u.platform)}</span></span></span><span class="rankNum">${scoreOf(u.id)} ⭐</span></div>`).join(""):'<p class="muted">هنوز امتیازی ثبت نشده.</p>'}</section>
${me()?`<section class="card"><h2>ثبت نتیجه خودم</h2><label>کیل</label><input id="kills" type="number" min="0" value="0"><label>اسیست</label><input id="assists" type="number" min="0" value="0"><label>مرگ</label><input id="deaths" type="number" min="0" value="0"><label>رتبه نهایی</label><select id="rankPoints"><option value="50">رتبه ۱ (+۵۰)</option><option value="35">رتبه ۲ (+۳۵)</option><option value="25">رتبه ۳ (+۲۵)</option><option value="15">رتبه ۴ تا ۱۰ (+۱۵)</option><option value="5" selected>رتبه ۱۱ به بعد (+۵)</option></select><label>📸 عکس نتیجه بازی (اجباری)</label><input id="shot" type="file" accept="image/*" required><button class="btn" onclick="submitScore()">ارسال برای مدیر</button></section>`:""}`}
function submitScore(){if(!canSubmitScorePhoto())return alert(SCORE_PHOTO_DENIED);const f=$("#shot")?.files[0];if(!f)return alert("📸 عکس نتیجه اجباری است؛ فقط Amirooo91 و لیدرهای اسکواد می‌توانند بعد از کاستوم عکس نتیجه را بفرستند تا اسکور اضافه شود.");if(!f.type.startsWith("image/"))return alert("فایل عکس نتیجه باید عکس باشد.");const role="leader",add=photo=>{if(!photo)return alert("عکس نتیجه خوانده نشد؛ یک عکس دیگر انتخاب کن.");db.scores.push({id:uid(),userId:meId,kills:+$("#kills").value||0,assists:+$("#assists").value||0,deaths:+$("#deaths").value||0,rankPoints:+$("#rankPoints").value||0,photo,photoRole:role,approved:false});save();alert("عکس و نتیجه برای مدیر ارسال شد");render()};const r=new FileReader;r.onload=()=>add(r.result);r.onerror=()=>alert("عکس نتیجه خوانده نشد؛ یک عکس دیگر انتخاب کن.");r.readAsDataURL(f)}
function players(){return `<section class="card"><h2>بازیکنان</h2><input id="q" placeholder="جستجوی اسم نمایشی / اسم بازی" oninput="renderPlayers()"><div id="plist"></div></section>`}
function renderPlayers(){const q=($("#q")?.value||"").toLowerCase();$("#plist").innerHTML=db.users.filter(u=>u.displayName.toLowerCase().includes(q)).map(u=>`<div class="row between card"><span class="row"><img class="avatar" src="${safeImg(u.photo)}"><span onclick="showPlayer('${u.id}')" style="cursor:pointer"><b>${esc(u.displayName)}</b><br><span class="muted">${esc(u.platform)} · امتیاز ${scoreOf(u.id)}</span></span></span>${me()&&u.id!==meId?`<button class="btn2" onclick="friendReq('${u.id}')">درخواست دوستی</button>`:""}</div>`).join("")||'<p class="muted">بازیکنی پیدا نشد.</p>'}
function friendReq(to){if(db.friendReqs.some(r=>r.from===meId&&r.to===to&&r.status==="pending"))return alert("درخواست قبلاً ارسال شده");db.friendReqs.push({id:uid(),from:meId,to,status:"pending"});save();alert("درخواست دوستی ارسال شد")}
function squads(){return `<section class="card"><h2>اسکوادها</h2><input id="sqQ" placeholder="جستجوی اسم اسکواد" oninput="filterSquads()">${db.squads.map(s=>`<div class="card sqCard" data-name="${esc(s.name.toLowerCase())}"><div class="row"><img class="avatar" src="${safeImg(s.logo)}"><span><b>${esc(s.name)}</b><br><span class="muted">${s.members.length}/6 عضو ${me()&&s.members.includes(meId)?" · کد گروه: "+esc(s.code):""}</span></span></div><p class="small">${s.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}</p>${me()&&!s.members.includes(meId)?`<button class="btn2" ${s.members.length>=6?"disabled":""} onclick="squadJoinReq('${s.id}')">درخواست عضویت</button>`:""}${me()&&s.leader===meId?` <button class="btn2" style="color:#dc2626;border-color:#dc2626" onclick="deleteSquad('${s.id}')">🗑️ حذف اسکواد</button>`:""}</div>`).join("")||'<p class="muted">هنوز اسکوادی ساخته نشده.</p>'}</section>
${me()?`<section class="card"><h2>ساخت اسکواد خودم</h2><input id="sqName" placeholder="اسم اسکواد"><label>لوگو/عکس اسکواد</label><input id="sqLogo" type="file" accept="image/*"><button class="btn" onclick="createSquad()">ساخت اسکواد</button>
<h3>عضویت با کد گروه</h3><input id="joinCode" placeholder="کد گروه"><button class="btn2" onclick="joinByCode()">عضویت با کد</button>
<h3>اسکواد نداری؟</h3><p class="muted">درخواست بده تا در تیم ناقصِ دارای جای خالی قرار بگیری.</p><button class="btn2" onclick="teamFind()">درخواست پیدا کردن تیم</button><div>${db.teamFinder.filter(t=>t.userId===meId).map(t=>`<p>وضعیت درخواست تیم: ${esc(t.status)} ${t.squadId&&/پیشنهاد|منتظر/.test(t.status)?`<button class="btn2" onclick="teamAnswer('${t.id}',true)">قبول تیم</button> <button class="btn2" onclick="teamAnswer('${t.id}',false)">رد</button>`:""}</p>`).join("")}</div><h3>دعوت دوست به اسکواد من</h3>${db.squads.filter(s=>s.members.includes(meId)).map(s=>`<p><b>${esc(s.name)}</b>: ${(me().friends||[]).filter(id=>!s.members.includes(id)).map(id=>`<button class="btn2" onclick="inviteFriend('${s.id}','${id}')">دعوت ${esc(db.users.find(u=>u.id===id)?.displayName||"دوست")}</button>`).join(" ")||"دوست قابل دعوتی نیست"}</p>`).join("")||"<p class=\"muted\">اول اسکواد بساز یا عضو شو.</p>"}</section>`:'<section class="card">برای ساخت اسکواد وارد شو.</section>'}`}
function createSquad(){const name=$("#sqName").value.trim();if(!name)return alert("اسم اسکواد را بنویس");const f=$("#sqLogo").files[0],add=logo=>{db.squads.push({id:uid(),name,logo:logo||"",leader:meId,members:[meId],code:Math.random().toString(36).slice(2,8).toUpperCase()});save();render()};if(f){const r=new FileReader;r.onload=()=>add(r.result);r.readAsDataURL(f)}else add("")}
function squadJoinReq(id){db.squadReqs.push({id:uid(),squadId:id,userId:meId,status:"pending"});save();alert("درخواست عضویت ارسال شد؛ رهبر/عضو اسکواد باید تأیید کند")}
function joinByCode(){const s=db.squads.find(x=>x.code===$("#joinCode").value.trim().toUpperCase());if(!s)return alert("کد پیدا نشد");if(s.members.length>=6)return alert("اسکواد پر است");if(!s.members.includes(meId))s.members.push(meId);save();render()}
function teamFind(){const s=db.squads.find(x=>x.members.length<6&&!x.members.includes(meId));db.teamFinder.push({id:uid(),userId:meId,status:s?"پیشنهاد تیم: "+s.name+" — منتظر تأیید":"در صف انتظار",squadId:s?.id||""});save();render()}
function auth(){const d=authDraft(),reg=authMode!=="login";return `<section class="card"><h2>${reg?"ثبت‌نام":"ورود"}</h2><p class="muted">ورود فقط با یک یوزرنیم و یک رمز؛ ایمیل بازیابی رمز اختیاریه و فقط برای وقتیه که رمزت یادت رفت. یوزرنیم خصوصی و فقط برای ورود است؛ اسم نمایشی جدا و برای نمایش و جستجوست.</p>
<div class="seg" role="group" aria-label="ثبت‌نام یا ورود"><button type="button" class="${reg?"btn":"btn2"}" onclick="setAuthMode('register')">ثبت‌نام</button><button type="button" class="${reg?"btn2":"btn"}" onclick="setAuthMode('login')">ورود</button></div>
<form id="authForm" onsubmit="event.preventDefault();authSubmit()"><label>یوزرنیم</label><input id="authUser" autocomplete="username" value="${esc(d.authUser||d.suUser||d.liUser||"")}"><label>رمز عبور</label><input id="authPass" type="password" autocomplete="${reg?"new-password":"current-password"}" minlength="8" maxlength="128">${reg?`<label>تأیید رمز عبور</label><input id="authPassConfirm" type="password" autocomplete="new-password" maxlength="128" aria-label="تأیید رمز عبور"><label>اسم نمایشی / اسم بازی</label><input id="suName" value="${esc(d.suName||"")}"><label>پلتفرم</label><select id="suPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${d.suPlatform===p?"selected":""}>${p}</option>`).join("")}</select><label>PUBG ID</label><input id="suPubg" value="${esc(d.suPubg||"")}"><label>📧 ایمیل بازیابی رمز (اختیاری)</label><input id="suRecoveryEmail" type="email" autocomplete="email" dir="ltr" placeholder="you@example.com" value="${esc(d.suRecoveryEmail||"")}"><p class="muted small">اگه یه روز رمزت یادت رفت، پیام بازیابی به همین ایمیل میاد. نذاری هم می‌تونی بعداً از تنظیمات بذاری؛ تا وقتی نذاشتی، سایت بهت اعلان می‌ده.</p><label>عکس پروفایل</label><input id="suPhoto" type="file" accept="image/*">`:""}<button type="submit" class="btn">${reg?"ساخت حساب":"ورود"}</button></form>${reg?"":forgotPasswordHTML()}<p id="authErr" class="err"></p></section>`}
function profile(){const u=me();if(!u)return auth();const incoming=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending"),sqIncoming=db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId));
return `<section class="card"><div class="row"><img class="avatar" src="${safeImg(u.photo)}"><span><h2>${esc(u.displayName)}</h2><p class="muted">${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")} · امتیاز ${scoreOf(u.id)}</p></span></div>
<label>یوزرنیم ورود جدید (اختیاری)</label><input id="pUser" placeholder="فقط اگر می‌خوای عوضش کنی"><label>اسم نمایشی</label><input id="pName" value="${esc(u.displayName)}"><label>پلتفرم</label><select id="pPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${u.platform===p?"selected":""}>${p}</option>`).join("")}</select><label>PUBG ID</label><input id="pPubg" value="${esc(u.pubgId||"")}"><label>عکس جدید</label><input id="pPhoto" type="file" accept="image/*"><button class="btn" onclick="saveProfile()">ذخیره پروفایل</button> <button class="btn2" onclick="logout()">خروج</button></section>
<section class="card"><h2>درخواست‌های دوستی</h2>${incoming.map(r=>`<div class="row between"><span>${esc(db.users.find(x=>x.id===r.from)?.displayName||"")}</span><span><button class="btn2" onclick="friendAnswer('${r.id}',true)">قبول</button> <button class="btn2" onclick="friendAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}<h3>دوستان من</h3><p>${(u.friends||[]).map(id=>esc(db.users.find(x=>x.id===id)?.displayName||"")).join("، ")||"هنوز دوستی نداری"}</p></section>
<section class="card"><h2>دعوت‌های اسکواد من</h2>${db.squadReqs.filter(r=>r.userId===meId&&r.status==="invited").map(r=>`<div class="row between"><span>${esc(db.squads.find(s=>s.id===r.squadId)?.name||"")}</span><span><button class="btn2" onclick="inviteAnswer('${r.id}',true)">قبول</button> <button class="btn2" onclick="inviteAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">دعوتی نیست.</p>'}</section><section class="card"><h2>درخواست‌های عضویت اسکواد</h2>${sqIncoming.map(r=>`<div class="row between"><span>${esc(db.users.find(x=>x.id===r.userId)?.displayName||"")} → ${esc(db.squads.find(s=>s.id===r.squadId)?.name||"")}</span><span><button class="btn2" onclick="squadAnswer('${r.id}',true)">قبول</button> <button class="btn2" onclick="squadAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}</section>`}
function saveProfile(){const u=me(),f=$("#pPhoto").files[0],done=()=>{u.displayName=$("#pName").value.trim()||u.displayName;u.platform=$("#pPlatform").value;u.pubgId=$("#pPubg").value.trim();save();render()};if(f){const r=new FileReader;r.onload=()=>{u.photo=r.result;done()};r.readAsDataURL(f)}else done()}
function logout(){forgetMe();go("home")}
function friendAnswer(id,ok){const r=db.friendReqs.find(x=>x.id===id);r.status=ok?"accepted":"rejected";if(ok){me().friends=[...new Set([...(me().friends||[]),r.from])];const o=db.users.find(u=>u.id===r.from);o.friends=[...new Set([...(o.friends||[]),meId])]}save();render()}
function squadAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r.squadId);r.status=ok?"accepted":"rejected";if(ok&&s.members.length<6&&!s.members.includes(r.userId))s.members.push(r.userId);save();render()}

const HEROES={
 home:{t:"تورنمنت پابجی",s:"کنسول و PC — رقابت تیمی در نقشه‌های کلاسیک، بدون جایزه؛ فقط برای اثبات مهارت و کسب رتبه در لیدربورد.",c:"تورنمنت هفتگی • فصل ۱۲",k:"Pubg console · Console / PC",img:"art/hero.jpg",b2:["دیدن لیدربورد","board"],stats:1},
 tour:{t:"تورنمنت‌ها",s:"مودت رو انتخاب کن، مپ درخواست بده و سولو، دوئو یا اسکواد ثبت‌نام کن.",c:"🏆 Deathmatch · Instate · Battle Royale",k:"TOURNAMENTS",img:"art/mode-battle.jpg",b2:["دیدن نتایج","results"],stats:0},
 register:{t:"ثبت‌نام",s:"فقط یوزرنیم و رمز بساز و وارد شو؛ ایمیل بازیابی رمز رو هم می‌تونی بذاری.",c:"📝 ساخت حساب بازیکن",k:"REGISTER",img:"art/mode-instate.jpg",b2:["ورود به حساب","auth"],stats:0},
 board:{t:"لیدربورد",s:"برترین بازیکن‌های جامعه؛ امتیاز از کیل، اسیست و رتبه میاد.",c:"🥇 جدول برترین‌ها",k:"LEADERBOARD",img:"art/mode-deathmatch.jpg",b2:["بازیکنان","players"],stats:0},
 players:{t:"بازیکنان",s:"بازیکن‌ها رو پیدا کن، درخواست دوستی بفرست و هم‌تیمی بگیر.",c:"👥 پیدا کردن هم‌تیمی",k:"PLAYERS",img:"maps/erangel.jpg",b2:["اسکوادها","squads"],stats:0},
 squads:{t:"اسکوادها",s:"اسکواد خودت رو بساز یا با کد گروه به یه تیم ملحق شو.",c:"🛡️ تیم‌های چهارنفره",k:"SQUADS",img:"maps/miramar.jpg",b2:["بازیکنان","players"],stats:0},
 results:{t:"نتایج",s:"کیل و اسیستت رو ثبت کن؛ عکس نتیجه رو هم بفرست تا امتیازت تایید بشه.",c:"📊 ثبت و تایید نتیجه",k:"RESULTS",img:"maps/sanhok.jpg",b2:["لیدربورد","board"],stats:0},
 auth:{t:"ورود",s:"خوش برگشتی؛ با یوزرنیم و رمزت وارد حساب شو.",c:"🔐 ورود بازیکن",k:"LOGIN",img:"maps/vikendi.jpg",b2:["ساخت حساب","register"],stats:0},
 profile:{t:"پروفایل من",s:"مشخصات، پلتفرم و آیدی پابجیت رو اینجا مدیریت کن.",c:"👤 حساب من",k:"MY PROFILE",img:"maps/taego.jpg",b2:["تورنمنت‌ها","tour"],stats:0}
};
function heroFor(v){const H=HEROES[v]||HEROES.home,hero=$("#hero");if(!hero)return;hero.classList.toggle("sub",v!=="home");hero.style.backgroundImage=`linear-gradient(180deg,#070b1033 20%,#070b10aa 68%,#070b10 100%),url(${H.img})`;const ht=$("#heroTitle");ht.textContent=H.t;ht.dir=/^[A-Za-z]/.test(H.t)?"ltr":"rtl";$("#heroSub").textContent=H.s;$("#heroChip").textContent=H.c;$("#heroKicker").textContent=H.k;const b2=$("#heroBtn2");if(b2){b2.textContent=H.b2[0];b2.onclick=()=>go(H.b2[1])}const hs=$("#heroStats");if(hs)hs.style.display=H.stats?"":"none";document.title=(v==="home"?"تورنمنت پابجی کنسول و PC ایران | Pubg console":H.t+" | Pubg console")}
function render(){nav();heroFor(view==="register"&&me()?"tour":view);const hj=$("#heroJoinBtn");if(hj)hj.style.display=(view==="home"||view==="tour")?"":"none";$("#app").innerHTML=view==="home"?home():view==="tour"?tour():view==="players"?players():view==="squads"?squads():view==="board"?board():view==="profile"?profile():view==="register"?(me()?tour():auth()):view==="results"?results():auth();if(view==="players")renderPlayers()}
render();setInterval(()=>{const e=$("#cd");if(e&&!document.hidden)e.innerHTML=countdownHTML()},1000);

function results(){const rows=db.scores.filter(x=>x.approved);return `${me()?`<section class="card"><h2>ثبت نتیجه</h2><p class="muted">کیل و اسیست رو بنویس؛ عکس نتیجه <b>اجباریه</b> و فقط Amirooo91 و لیدرهای اسکواد می‌تونن بعد از کاستوم بفرستن؛ بقیه بازیکن‌ها عکس رو به لیدرشون بدن تا اسکور اضافه بشه. بدون عکس ارسال نمی‌شه.</p><label>کیل</label><input id="kills" type="number" min="0" value="0"><label>اسیست</label><input id="assists" type="number" min="0" value="0"><label>مرگ</label><input id="deaths" type="number" min="0" value="0"><label>رتبه نهایی</label><select id="rankPoints"><option value="50">رتبه ۱ (+۵۰)</option><option value="35">رتبه ۲ (+۳۵)</option><option value="25">رتبه ۳ (+۲۵)</option><option value="15">رتبه ۴ تا ۱۰ (+۱۵)</option><option value="5" selected>رتبه ۱۱ به بعد (+۵)</option></select><label>📸 عکس نتیجه بازی (اجباری)</label><input id="shot" type="file" accept="image/*" required><button class="btn" onclick="submitScore()">ارسال برای مدیر</button></section>`:''}<section class="card"><h2>نتایج</h2>${rows.length?rows.map(x=>`<div class="boardRow"><span><b>${esc(db.users.find(u=>u.id===x.userId)?.displayName||"بازیکن")}</b><br><span class="muted small">کیل ${x.kills} · اسیست ${x.assists} · مرگ ${x.deaths}</span></span><b>${x.kills*10+x.assists*4-x.deaths*2+Number(x.rankPoints||0)} ⭐</b></div>`).join(""):'<p class="muted">هنوز نتیجه‌ای ثبت نشده.</p>'}</section>`}

function filterSquads(){const q=($("#sqQ")?.value||"").toLowerCase();document.querySelectorAll(".sqCard").forEach(c=>c.style.display=c.dataset.name.includes(q)?"":"none")}
function inviteFriend(squadId,friendId){if(db.squadReqs.some(r=>r.squadId===squadId&&r.userId===friendId&&["pending","invited"].includes(r.status)))return alert("قبلاً دعوت/درخواست هست");db.squadReqs.push({id:uid(),squadId,userId:friendId,status:"invited"});save();alert("دعوت ارسال شد")}
function inviteAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r?.squadId);if(!r)return;r.status=ok?"accepted":"rejected";if(ok&&s){if(s.members.length>=6)return alert("اسکواد پر است");if(!s.members.includes(meId))s.members.push(meId)}save();render()}
function teamAnswer(id,ok){const t=db.teamFinder.find(x=>x.id===id),s=db.squads.find(x=>x.id===t?.squadId);if(!t)return;if(ok&&s){if(s.members.length>=6)return alert("تیم پر شده");if(!s.members.includes(meId))s.members.push(meId);t.status="عضو تیم "+s.name+" شدی"}else t.status="رد شد";save();render()}
/* ===== Supabase shared backend (fallback: localStorage if offline/not set up) ===== */
let sb=null,sbReady=false;
try{if(window.supabase&&window.PUBG_CONFIG?.supabaseUrl){
 /* Keep the session on THIS device (phone or PC): persist + auto-refresh
    the token in localStorage under a stable key, migrating the old
    default Supabase key so already-signed-in players stay signed in. */
 try{const ref=new URL(window.PUBG_CONFIG.supabaseUrl).hostname.split(".")[0],
  oldKey="sb-"+ref+"-auth-token";
  if(!localStorage.getItem("pubg-console-auth")&&localStorage.getItem(oldKey))
   localStorage.setItem("pubg-console-auth",localStorage.getItem(oldKey));
  /* Never leave the stale copy behind: refresh tokens are single-use,
     and any client still reading the old default key would present a
     spent token hours later, which revokes the whole session. */
  localStorage.removeItem(oldKey)}catch(e){}
 sb=window.supabase.createClient(window.PUBG_CONFIG.supabaseUrl,window.PUBG_CONFIG.supabaseAnonKey,
  {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,
         storage:window.localStorage,storageKey:"pubg-console-auth"}})}}catch(e){sb=null}
const emailFor=u=>{u=u.trim().toLowerCase();return(/^[a-z0-9][a-z0-9._-]*$/.test(u)?u:"u"+[...new TextEncoder().encode(u)].map(b=>b.toString(16).padStart(2,"0")).join(""))+"@pubg-tournament-ir.local"};
const badge=ok=>{const b=$("#backendBadge");if(!b)return;if(ok){b.style.display="none"}else{b.style.display="";b.textContent="نسخه محلی — بک‌اند مشترک هنوز وصل نشده"}};
/* Profile/score photo reading (fixed 2026-12-28: kids could not set a
   profile photo). Old code failed SILENTLY (cb("")) for HEIC iPhone
   photos, empty MIME types from Android pickers, huge camera files and
   any decode error, so saving looked like it worked but no photo was
   stored. Now: EXIF orientation respected, profile photos center-
   cropped square, output shrunk until safely under the database
   photo_url limit (1.5M chars), and every failure returns a Persian
   reason the caller must show. cb(dataUrl, errorMessage). */
const PHOTO_MAX_CHARS=900000;
function photoFileError(file){
 const name=String(file?.name||""),type=String(file?.type||"").toLowerCase();
 if(file&&file.size>25*1024*1024)return"حجم عکس خیلی زیاده؛ یک عکس کم‌حجم‌تر انتخاب کن.";
 if(type&&!type.startsWith("image/")&&!/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(name))
  return"فقط فایل عکس انتخاب کن (JPG یا PNG).";
 return""}
async function decodePhoto(file){
 if(typeof createImageBitmap==="function"){
  try{return await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){}
  try{return await createImageBitmap(file)}catch(e){}}
 return new Promise((res,rej)=>{
  const img=new Image(),url=URL.createObjectURL(file);
  const done=(fn,v)=>{URL.revokeObjectURL(url);fn(v)};
  img.onload=()=>done(res,img);img.onerror=()=>done(rej,new Error("decode"));
  setTimeout(()=>done(rej,new Error("decode timeout")),20000);
  img.src=url})}
function drawPhoto(src,opts={}){
 const iw=src.width||src.naturalWidth,ih=src.height||src.naturalHeight;
 if(!iw||!ih)throw new Error("empty image");
 const max=opts.max||512,square=!!opts.square;
 let sx=0,sy=0,sw=iw,sh=ih;
 if(square){const side=Math.min(iw,ih);sx=(iw-side)/2;sy=(ih-side)/2;sw=sh=side}
 let scale=Math.min(1,max/Math.max(sw,sh));
 for(let attempt=0;attempt<6;attempt++){
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(sw*scale));c.height=Math.max(1,Math.round(sh*scale));
  const ctx=c.getContext("2d");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,c.width,c.height);
  ctx.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);
  for(const q of[.85,.75,.65,.55,.45]){
   const out=c.toDataURL("image/jpeg",q);
   if(out.length<=PHOTO_MAX_CHARS)return out}
  scale*=.75}
 throw new Error("photo too large")}
function readPhoto(file,cb,opts){
 if(!file)return cb("");
 const bad=photoFileError(file);if(bad)return cb("",bad);
 decodePhoto(file).then(src=>{
  try{const out=drawPhoto(src,opts);if(src.close)src.close();cb(out)}
  catch(e){cb("","عکس آماده نشد؛ یک عکس JPG یا PNG دیگه انتخاب کن.")}}
 ).catch(()=>{
  const name=String(file.name||""),type=String(file.type||"").toLowerCase();
  cb("",(/heic|heif/.test(type)||/\.(heic|heif)$/i.test(name))
   ?"این عکس HEIC آیفونه و مرورگر بازش نمی‌کنه؛ از عکس اسکرین‌شات بگیر یا JPG بفرست."
   :"عکس خوانده نشد؛ یک عکس JPG یا PNG دیگه انتخاب کن.")})}
function previewPhoto(input,imgId,statusId){
 const file=input?.files?.[0],img=document.getElementById(imgId),
  st=statusId?document.getElementById(statusId):null;
 if(!file)return;
 if(st)st.textContent="⏳ در حال آماده کردن عکس…";
 readPhoto(file,(photo,err)=>{
  if(err){if(st)st.textContent="⚠️ "+err;return}
  if(img&&photo)img.src=photo;
  if(st)st.textContent="✅ عکس انتخاب شد؛ با ثبت‌نام ذخیره می‌شه."},{square:true,max:512})}
/* Immediate profile-photo upload: picking a photo in Settings saves it
   right away (no separate Save press to forget), verifies the database
   row really changed, and says plainly if the login session is gone. */
let uploadingProfilePhoto=false;
async function uploadProfilePhoto(input){
 const file=input?.files?.[0],st=document.getElementById("pPhotoStatus"),
  prev=document.getElementById("pPhotoPrev");
 const say=t=>{if(st)st.textContent=t};
 if(!file||uploadingProfilePhoto)return;
 if(!me()){say("⚠️ اول وارد حسابت شو، بعد عکس بذار.");return}
 uploadingProfilePhoto=true;say("⏳ در حال آماده کردن و ذخیره عکس…");
 const photo=await new Promise(r=>readPhoto(file,(p,err)=>r(err?{err}:{p}),{square:true,max:512}));
 if(photo.err){uploadingProfilePhoto=false;say("⚠️ "+photo.err);
  if(typeof toast==="function")toast("⚠️ "+photo.err);return}
 if(prev)prev.src=photo.p;
 try{
  if(!sb){const u=me();u.photo=photo.p;save();
   say("✅ عکس روی همین گوشی ذخیره شد؛ بک‌اند وصل نیست.");return}
  await refreshSessionIfNeeded();
  const{data:sess}=await sb.auth.getSession();
  if(!sess?.session?.user||sess.session.user.id!==meId){
   say("⚠️ ورودت روی این دستگاه کامل نیست؛ یک بار خارج شو و دوباره وارد شو، بعد عکس رو بذار.");
   if(typeof toast==="function")toast("⚠️ اول دوباره وارد حسابت شو");return}
  const{data,error}=await sb.from("profiles")
   .update({photo_url:photo.p}).eq("id",meId).select("id,photo_url");
  if(error)throw error;
  if(!data?.length)throw new Error("profile row not updated");
  const u=me();if(u)u.photo=photo.p;save();
  say("✅ عکس پروفایلت ذخیره شد؛ همه جا همین عکس رو می‌بینن.");
  if(typeof toast==="function")toast("📷 عکس پروفایل ذخیره شد ✅");
  if(input)input.value="";
  await pull();
 }catch(e){console.warn("uploadProfilePhoto",e);
  const m=String(e?.message||e||"");
  say(/fetch|network/i.test(m)
   ?"⚠️ اتصال قطع شد؛ عکس ذخیره نشد، اینترنت رو چک کن و دوباره انتخابش کن."
   :"⚠️ عکس ذخیره نشد؛ دوباره انتخابش کن. ("+m+")");
  if(typeof toast==="function")toast("⚠️ عکس پروفایل ذخیره نشد");
 }finally{uploadingProfilePhoto=false}}
async function removeProfilePhoto(){
 if(!me()||!me().photo)return;
 if(!confirm("عکس پروفایلت حذف بشه؟"))return;
 const st=document.getElementById("pPhotoStatus");
 try{
  if(sb){await refreshSessionIfNeeded();
   const{data,error}=await sb.from("profiles")
    .update({photo_url:""}).eq("id",meId).select("id");
   if(error)throw error;
   if(!data?.length)throw new Error("profile row not updated")}
  me().photo="";save();render();
  if(typeof toast==="function")toast("🗑️ عکس پروفایل حذف شد");
 }catch(e){if(st)st.textContent="⚠️ عکس حذف نشد؛ دوباره تلاش کن."}}
/* Visitor log (owner instruction 2026-12-28): opening the site is
   logged even with NO login/registration, so the manager can see who
   came in. One row per browser session (refresh/tab switches inside
   the same session do not spam the log; closing and reopening does
   log again). Guests are logged as guests; a signed-in player is
   logged with their account id only (the manager panel resolves the
   display name). The device name/model is collected too (owner
   instruction 2026-12-28: write their device name in the log) --
   from User-Agent Client Hints when the browser offers the model,
   otherwise parsed from the user agent (Android model, iPhone/iPad,
   Windows PC, Mac...). Apple hides the exact iPhone model and PCs
   have no model name, so those stay generic. No password, no IP
   address and no exact location are collected. Rows queue on the device if offline or if the SQL
   has not been run yet, and flush on the next open / back online.
   Reading the log is manager-only (see supabase-visitor-log.sql). */
function newUuid(){try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}
 return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}
function visitorId(){try{let id=localStorage.getItem("pubgVisitorId");
 if(!id){id=newUuid();localStorage.setItem("pubgVisitorId",id)}return id}catch(e){return"guest"}}
function deviceNameFromUA(ua){ua=String(ua||"");
 const clean=m=>String(m||"").replace(/\s+/g," ").trim().slice(0,80);
 const android=ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|\))/i);
 if(android){let m=clean(android[1]);
  if(m&&!/^(wv|mobile)$/i.test(m))return /^SM-|^GT-|^SCH-|^SGH-/i.test(m)?"Samsung "+m:m}
 if(/iPhone/i.test(ua))return"iPhone";
 if(/iPad/i.test(ua))return"iPad";
 if(/iPod/i.test(ua))return"iPod";
 if(/Xbox/i.test(ua))return"Xbox";
 if(/PlayStation/i.test(ua))return"PlayStation";
 if(/CrOS/i.test(ua))return"Chromebook";
 if(/Windows/i.test(ua))return"Windows PC";
 if(/Macintosh|Mac OS/i.test(ua))return"Mac";
 if(/Linux/i.test(ua))return"Linux PC";
 return deviceKind()==="pc"?"PC":"گوشی"}
async function deviceName(){
 /* Client Hints give the real model on Android Chrome (e.g.
    "SM-A155F"); desktop/Apple return an empty model, so fall back
    to the user-agent name. Never block opening the site on it. */
 try{const uad=navigator.userAgentData;
  if(uad&&uad.getHighEntropyValues){
   const h=await Promise.race([uad.getHighEntropyValues(["model","platform"]),
    new Promise(r=>setTimeout(()=>r(null),800))]);
   const model=String(h?.model||"").trim();
   if(model)return(/^SM-|^GT-|^SCH-|^SGH-/i.test(model)?"Samsung "+model:model).slice(0,80);
   if(h?.platform&&deviceKind()==="pc")return(h.platform==="Windows"?"Windows PC":h.platform).slice(0,80)}}catch(e){}
 return deviceNameFromUA(navigator.userAgent)}
function visitQueue(){try{const q=JSON.parse(localStorage.getItem("pubgVisitQueue")||"[]");return Array.isArray(q)?q:[]}catch(e){return[]}}
function saveVisitQueue(q){try{localStorage.setItem("pubgVisitQueue",JSON.stringify(q.slice(-20)))}catch(e){}}
let flushingVisits=false;
async function flushVisits(){if(!sb||flushingVisits)return;flushingVisits=true;
 try{let currentId=null;
  try{const{data}=await sb.auth.getSession();currentId=data?.session?.user?.id||null}catch(e){}
  const fresh=visitQueue().filter(r=>Date.now()-Date.parse(r.visited_at||0)<7*24*3600*1000),keep=[];
  for(const row of fresh){
   /* A queued row may only carry an account id while that same
      account is still signed in (RLS); otherwise log it as guest. */
   const send=row.user_id&&row.user_id!==currentId?{...row,user_id:null}:row;
   try{let{error}=await sb.from("visitor_logs").insert(send);
    /* If the device_name column is not added yet (SQL not re-run),
       log the visit without it instead of losing/queueing it. */
    if(error&&send.device_name&&(error.code==="PGRST204"||error.code==="42703"||/device_name/i.test(error.message||""))){
     const{device_name,...rest}=send;
     ({error}=await sb.from("visitor_logs").insert(rest))}
    if(error&&error.code!=="23505")keep.push(row)}catch(e){keep.push(row)}}
  saveVisitQueue(keep)}finally{flushingVisits=false}}
async function logVisit(){
 try{if(sessionStorage.getItem("pubgVisitLogged"))return flushVisits();
  sessionStorage.setItem("pubgVisitLogged","1")}catch(e){}
 let userId=null;
 try{if(sb){const{data}=await sb.auth.getSession();userId=data?.session?.user?.id||null}}catch(e){}
 let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 const row={id:newUuid(),visitor_id:visitorId(),user_id:userId,
  device:deviceKind(),device_name:await deviceName(),standalone:!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches),
  language:(navigator.language||"").slice(0,20),timezone:tz.slice(0,60),
  referrer:(document.referrer||"").slice(0,300),page:(location.pathname||"/").slice(0,200),
  screen:((screen.width||0)+"x"+(screen.height||0)).slice(0,20),
  user_agent:(navigator.userAgent||"").slice(0,300),
  visited_at:new Date().toISOString()};
 const q=visitQueue();q.push(row);saveVisitQueue(q);return flushVisits()}
/* ---- Online presence (fix 2026-12-28: «دوستان آنلاین درست کار نمیکنه») ----
   Root cause: last_seen was written ONLY inside login(). With persistent
   login nobody logs in again, so 5 minutes after that one login every
   friend showed offline forever, even while using the site. Now a
   heartbeat refreshes last_seen every 60s while signed in (isOnline
   window is 5 min), on session restore, on returning to the tab and on
   reconnecting. Server time via touch_presence() RPC (see
   supabase-presence.sql) so a phone with a wrong clock cannot look
   offline/online forever; direct update is the pre-SQL fallback. */
let presenceBusy=false,presenceAt=0;
async function touchPresence(force){
 if(!sb||!meId||presenceBusy)return false;
 if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(meId))return false;
 if(typeof navigator!=="undefined"&&navigator.onLine===false)return false;
 const now=Date.now();
 if(!force&&now-presenceAt<45000)return false;
 presenceBusy=true;
 try{
  /* Only a real session may write presence (RLS: own row only). */
  const{data:sess}=await sb.auth.getSession();
  if(!sess?.session||sess.session.user?.id!==meId)return false;
  let stamp=null;
  const{data,error}=await sb.rpc("touch_presence",{p_online:true});
  if(!error&&data)stamp=typeof data==="string"?data:(data.last_seen||data.now||null);
  else{const at=new Date().toISOString();
   const{error:e2}=await sb.from("profiles").update({last_seen:at}).eq("id",meId);
   if(e2)return false;stamp=at}
  presenceAt=Date.now();
  const u=db.users.find(x=>x.id===meId);if(u&&stamp)u.lastSeen=stamp;
  return true;
 }catch(e){return false}finally{presenceBusy=false}}
async function goOffline(){
 if(!sb||!meId)return;
 try{const{error}=await sb.rpc("touch_presence",{p_online:false});
  if(error)await sb.from("profiles")
   .update({last_seen:new Date(Date.now()-10*60*1000).toISOString()})
   .eq("id",meId)}catch(e){}
 presenceAt=0}
async function pull(){if(!sb)return false;
 try{const q=async(t,c="*")=>{const{data,error}=await sb.from(t).select(c);if(error)throw error;return data};
 /* friend/squad requests are private (authenticated-only grants):
    querying them as a guest only earns "permission denied", so a
    signed-out pull skips them instead of touching the tables. */
 let signedIn=false;
 try{const{data:sess}=await sb.auth.getSession();signedIn=!!sess?.session}catch(e){}
 const empty=Promise.resolve([]);
 const settled=await Promise.allSettled([
  q("profiles","id,display_name,platform,pubg_id,photo_url,map_req"),q("registrations"),q("votes"),q("squads","id,name,logo_url,leader,created_at"),q("squad_members"),
  signedIn?q("friend_requests","id,from_user,to_user,status"):empty,
  signedIn?q("squad_requests","id,squad_id,user_id,status"):empty,
  signedIn?q("team_finder"):empty,q("scores"),q("settings")]);
 if(settled[0].status!=="fulfilled")throw settled[0].reason;
 settled.forEach((r,i)=>{if(r.status==="rejected")console.warn("Supabase table unavailable",i,r.reason?.message||r.reason)});
 const[profiles,regs,votes,squads,members,freqs,sreqs,tf,scores,settings]=settled.map(r=>r.status==="fulfilled"?r.value:[]);
 let timeReqs={},bios={},lastSeens={},myCodes={},createdAts={};
 (db.users||[]).forEach(u=>{if(u.createdAt)createdAts[u.id]=u.createdAt});
 /* profiles.created_at is the signup instant for the welcome bell.
    Query only my own row, only until known (it never changes), in its
    own try so a missing column/grant can never break the whole pull. */
 if(meId&&!createdAts[meId]){try{const{data,error}=await sb.from("profiles")
   .select("id,created_at").eq("id",meId).maybeSingle();
  if(!error&&data?.created_at)createdAts[meId]=data.created_at}catch(e){}}
 try{const{data,error}=await sb.from("profiles").select("id,time_req,bio,last_seen");
  if(!error)(data||[]).forEach(p=>{timeReqs[p.id]=p.time_req||null;bios[p.id]=p.bio||"";lastSeens[p.id]=p.last_seen||null})}catch(e){}
 /* Nicknames (لقب) in their own try: until supabase-player-title.sql
    runs, this fails quietly and titles just come from local copies. */
 let titles={};
 try{const{data,error}=await sb.from("profiles").select("id,title");
  if(!error)(data||[]).forEach(p=>{titles[p.id]=p.title||""})}catch(e){}
 /* Join codes are private: only my own squads' codes come back. */
 try{const{data}=await sb.auth.getSession();
  if(data?.session){const{data:codes,error}=await sb.rpc("my_squad_codes");
   if(!error)(codes||[]).forEach(c=>myCodes[c.squad_id]=c.code)}}catch(e){}
 const friends={};freqs.filter(r=>r.status==="accepted").forEach(r=>{(friends[r.from_user]??=[]).push(r.to_user);(friends[r.to_user]??=[]).push(r.from_user)});
 db={users:profiles.map(p=>({id:p.id,displayName:p.display_name,platform:p.platform,pubgId:p.pubg_id||"",photo:p.photo_url||"",bio:bios[p.id]||"",title:titles[p.id]||"",lastSeen:lastSeens[p.id]||null,createdAt:createdAts[p.id]||p.created_at||null,friends:friends[p.id]||[],mapReq:p.map_req||null,timeReq:(p.id in timeReqs?timeReqs[p.id]:(db.users.find(u=>u.id===p.id)?.timeReq||null))})),
 regs:regs.map(r=>({id:r.id,userId:r.user_id,mode:r.mode,platformGroup:r.platform_group,size:r.size,at:r.created_at?Date.parse(r.created_at):0})),
 votes:Object.fromEntries(votes.map(v=>[v.user_id,v.choice])),
 squads:squads.map(s=>({id:s.id,name:s.name,logo:s.logo_url||"",leader:s.leader,code:myCodes[s.id]||"",members:members.filter(m=>m.squad_id===s.id).map(m=>m.user_id)})),
 friendReqs:freqs.map(r=>({id:r.id,from:r.from_user,to:r.to_user,status:r.status})),
 squadReqs:sreqs.map(r=>({id:r.id,squadId:r.squad_id,userId:r.user_id,status:r.status})),
 teamFinder:tf.map(t=>({id:t.id,userId:t.user_id,status:t.status,squadId:t.squad_id||""})),
 scores:scores.map(s=>({id:s.id,userId:s.user_id,kills:s.kills,assists:s.assists,deaths:s.deaths,rankPoints:s.rank_points,photo:s.photo_url||"",photoRole:s.submitted_by_role||"",approved:s.approved,at:s.created_at?Date.parse(s.created_at):0})),
 settings:settings[0]?{start:settings[0].start_at?settings[0].start_at.slice(0,16):"",map:settings[0].map||"",battleCap:settings[0].battle_cap}:{start:"",map:"",battleCap:32}};
 sbReady=true;badge(true);save();if(!formBusy())render();loadRecoveryEmail();return true}catch(e){sbReady=false;badge(false);return false}}
/* Session restore (fixed 2026-12-29, owner: «بعد از چند ساعت منو
   یادش رفت»): the access token lives ~1 hour, so a player returning
   after a few hours depends on ONE clean refresh-token exchange.
   The old code broke that three ways: (a) it fired its own
   refreshSession() on top of supabase-js auto-refresh/getSession
   refresh, and concurrent use of a single-use refresh token can get
   the whole session revoked; (b) a single transient network failure
   (weak Iranian mobile data) made it forget the device at once;
   (c) touchPresence() called getSession() synchronously inside
   onAuthStateChange, which supabase-js warns can deadlock/loop the
   auth lock. Now: restore is single-flight, getSession() performs
   the expired-token refresh itself, transient failures retry while
   the stored session still exists, and the device is forgotten only
   when the stored session is really gone or the player logs out. */
let sessionRestorePromise=null,explicitLogout=false;
function storedAuthSession(){try{return localStorage.getItem("pubg-console-auth")}catch(e){return null}}
function refreshSessionIfNeeded(){
 if(!sb)return Promise.resolve(null);
 if(sessionRestorePromise)return sessionRestorePromise;
 sessionRestorePromise=(async()=>{
  for(let attempt=0;attempt<3;attempt++){
   try{const{data,error}=await sb.auth.getSession();let sess=data?.session||null;
    /* Only if getSession handed back an already-expired session
       (internal refresh did not run) do we refresh manually, and
       still inside this single-flight so nothing races it. */
    if(sess?.expires_at&&sess.expires_at*1000<=Date.now()){
     const{data:r,error:rErr}=await sb.auth.refreshSession();
     if(r?.session)sess=r.session;else if(rErr&&attempt<2&&storedAuthSession()){
      await new Promise(res=>setTimeout(res,900*(attempt+1)));continue}}
    if(sess?.user?.id){meId=sess.user.id;rememberMe();
     rememberAccountCreated(sess.user);return sess}
    if(error&&attempt<2&&storedAuthSession()){
     await new Promise(res=>setTimeout(res,900*(attempt+1)));continue}
    break
   }catch(e){/* offline/transient: keep remembered device, retry */
    if(attempt<2&&storedAuthSession())
     await new Promise(res=>setTimeout(res,900*(attempt+1)))}
  }
  /* Forget only a truly-gone session (stored token removed/revoked),
     never a merely unreachable one. Local fallback accounts (non-uuid
     ids) and offline visits keep their remembered login. */
  if(navigator.onLine&&!storedAuthSession()
     &&/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(meId||""))forgetMe();
  return null
 })().finally(()=>{sessionRestorePromise=null});
 return sessionRestorePromise}
async function sbInit(){if(!sb){badge(false);logVisit();return}
 try{sb.auth.onAuthStateChange((event,session)=>{
   if(session?.user?.id&&(event==="INITIAL_SESSION"||event==="SIGNED_IN"||event==="TOKEN_REFRESHED"||event==="USER_UPDATED")){
    rememberAccountCreated(session.user);
    const changed=meId!==session.user.id;meId=session.user.id;rememberMe();
    /* Defer: calling auth-backed helpers synchronously inside this
       callback can deadlock supabase-js' auth lock / loop refreshes. */
    setTimeout(()=>{if(changed&&!formBusy())render();
     touchPresence(event!=="TOKEN_REFRESHED")},0)}
   else if(event==="SIGNED_OUT"&&meId){
    if(explicitLogout||!storedAuthSession()){
     forgetMe();setTimeout(()=>{if(!formBusy())render()},0)}
    else setTimeout(()=>refreshSessionIfNeeded(),0)}})}catch(e){}
 await refreshSessionIfNeeded();
 logVisit();addEventListener("online",()=>{flushVisits();
  refreshSessionIfNeeded().then(()=>{touchPresence(true);if(!document.hidden)pull()})});
 await pull();touchPresence(true);
 setInterval(()=>{if(!document.hidden)pull()},20000);
 /* Heartbeat even in a background tab (timers are suspended when the
    phone locks, so last_seen then ages out and friends see offline). */
 setInterval(()=>touchPresence(false),60000);
 document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)refreshSessionIfNeeded()
   .then(()=>{touchPresence(true);pull()})});
 /* Same device, another tab: signing in/out there applies here too. */
 addEventListener("storage",e=>{if(e.key==="pubgMe"||e.key==="pubg-console-auth"){
   const id=rememberedMe();if(id!==meId){meId=id;if(!formBusy())render()}}})}
/* Score-photo sending is restricted (owner order 2026-12-28): only
   Amirooo91 and squad leaders may submit a result photo; other
   players hand their photo to their leader. Server RLS enforces
   the same rule (admin account = Amirooo91, or squads.leader). */
function canSubmitScorePhoto(){const u=me();if(!u)return false;
 return String(u.displayName||"").trim().toLowerCase()==="amirooo91"
  ||db.squads.some(x=>x.leader===meId)}
const SCORE_PHOTO_DENIED="🔒 ارسال عکس اسکور فقط برای Amirooo91 و لیدرهای اسکواد باز است؛ بقیه بازیکن‌ها عکس نتیجه را به لیدر اسکوادشان بدهند.";
const needAuth=()=>{if(!me()){go("auth");return true}return false};
async function vote(o){if(needAuth())return;if(sbReady){const{error}=await sb.from("votes").upsert({user_id:meId,choice:o});if(!error)return pull()}db.votes[meId]=o;save();render()}
async function mapReq(mode,map){if(needAuth())return;if(!db.regs.some(r=>r.userId===meId&&r.mode===mode))return alert("اول در تورنمنت ثبت‌نام کن؛ بعدش جداگانه درخواست مپ بده");const v=(me().mapReq?.mode===mode&&me().mapReq?.map===map)?null:{mode,map};
 if(sbReady){const{error}=await sb.from("profiles").update({map_req:v}).eq("id",meId);if(!error)return pull()}me().mapReq=v;save();render()}
/* v105 time-vote fix: (1) one vote PER custom, so voting for the
   accepted Instate no longer wipes a Deathmatch vote (and vice versa);
   (2) tapping the already-chosen time keeps it instead of silently
   withdrawing the vote; (3) the write is VERIFIED with .select() —
   before, an expired session made RLS update zero rows with no error,
   then pull() erased the tap, so voting looked impossible;
   (4) instant optimistic paint + toast, honest alert if it truly fails. */
async function timeReq(mode,time,group){
 if(needAuth())return;
 group=group||platformFilter;
 /* Registered in this mode on the other platform section? Vote there. */
 if(!db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===group)){
  const alt=db.regs.find(r=>r.userId===meId&&r.mode===mode);
  if(alt)group=alt.platformGroup;
  else return alert("اول در همین کاستوم ثبت‌نام کن؛ بعدش هر ساعتی رو می‌تونی انتخاب کنی 🕘")}
 const cur=timeReqEntry(me(),mode,group);
 if(cur?.time===time){if(typeof toast==="function")toast("🕘 رأی ساعتت همینه و ثبت شده: "+customTimeLabel(time));return}
 const votes={...(me().timeReq?.votes||{})};
 if(me().timeReq?.mode&&me().timeReq?.time&&!votes[me().timeReq.mode+"|"+me().timeReq.group])
  votes[me().timeReq.mode+"|"+me().timeReq.group]={mode:me().timeReq.mode,group:me().timeReq.group,time:me().timeReq.time};
 votes[mode+"|"+group]={mode,group,time};
 const v={mode,group,time,votes,updatedAt:Date.now()};
 const prev=me().timeReq||null;
 me().timeReq=v;save();render();
 if(typeof toast==="function")toast("🕘 رأی ساعتت ثبت شد: "+customTimeLabel(time));
 if(!sb)return;
 try{
  let sess=null;try{const{data}=await sb.auth.getSession();sess=data?.session||null}catch(e){}
  if(!sess?.user?.id||sess.user.id!==meId)sess=await refreshSessionIfNeeded();
  if(!sess?.user?.id||sess.user.id!==meId){
   alert("نشست ورودت تموم شده؛ یه بار دوباره وارد شو و بعد ساعت رو بزن تا رأیت روی سایت ثبت بشه 🔐");return go("auth")}
  const{data,error}=await sb.from("profiles").update({time_req:v}).eq("id",meId).select("id,time_req");
  const saved=data?.[0]?.time_req;
  if(error||!saved||timeReqEntry({timeReq:saved},mode,group)?.time!==time)
   throw new Error(error?.message||"رأی روی سرور ثبت نشد");
  pull();
 }catch(e){console.warn("time vote failed",e?.message||e);
  me().timeReq=prev;save();render();
  alert("رأی ساعت ثبت نشد؛ اینترنتت رو چک کن و دوباره روی ساعت بزن 🕘")}}
async function registerMode(mode){if(typeof primeCustomEntrySound==="function")primeCustomEntrySound();if(needAuth())return;const size=Number($("#size-"+mode).value);
 if(groupOf(me())!==platformFilter)return alert("بخش کنسول و PC جداست؛ پلتفرم پروفایلت با این بخش یکی نیست");const capN=mode==="battle"?([32,64].includes(Number(db.settings.battleCap))?Number(db.settings.battleCap):32):MODES[mode].cap,peopleN=db.regs.filter(r=>r.mode===mode&&r.platformGroup===platformFilter).reduce((x,r)=>x+r.size,0);if(peopleN+size>capN)return alert("ظرفیت این مود پر شده");if(db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===platformFilter))return alert("قبلاً در این مود ثبت‌نام کردی");
 if(sbReady){const{error}=await sb.from("registrations").insert({user_id:meId,mode,platform_group:platformFilter,size});if(error)return alert("ثبت‌نام نشد: "+error.message);await pull()}
 else{db.regs.push({id:uid(),userId:meId,mode,platformGroup:platformFilter,size});save();render()}
 const plan=autoCustomPlan(mode),accepted=customAutoAccepted(mode);
 const msg=accepted?`✅ ثبت‌نام انجام شد و این کاستوم با ${customPeople(mode)} نفر خودکار تأیید شد؛ نیاز به تأیید مدیر نیست. مپ رأی‌گیری/قرعه‌کشی ${plan.map}، تاریخ ${autoPlanDateText(plan)}، ساعت رأی‌گیری/قرعه‌کشی ${customTimeLabel(plan.time)}. هم‌کلنی‌هات هم‌تیمی‌ت می‌شن؛ تیم‌بندی اول برای Amirooo91 فرستاده می‌شه و بعد از تأیید اون روی سایت میاد. حالا جداگانه درخواست مپ و ساعت بده.`:`✅ ثبت‌نام تورنمنت انجام شد؛ هم‌کلنی‌هات هم‌تیمی‌ت می‌شن (تیم‌بندی اول برای Amirooo91 فرستاده می‌شه)؛ ${CUSTOM_AUTO_ACCEPT_AT-customPeople(mode)} نفر دیگر تا تأیید خودکار کاستوم لازم است. حالا جداگانه درخواست مپ و ساعت بده؛ میوز مپ و ساعت را با رأی‌گیری و قرعه‌کشی بین هم‌رأی‌ها انتخاب می‌کند و تاریخ فردای رسیدن به ۶ نفر است.`;
 /* Entry sound first (fanfare if this registration reached 6);
    the alert waits a moment so it does not cut the sound off. */
 const played=typeof playCustomEntrySound==="function"&&playCustomEntrySound(accepted);
 if(played&&typeof toast==="function")toast(accepted?"🏆 وارد کاستوم شدی و کاستوم خودکار تأیید شد!":"🔊 وارد کاستوم شدی!");
 setTimeout(()=>alert(msg),played?(accepted?1050:750):0);
 setTimeout(()=>document.getElementById("mapVote")?.scrollIntoView({behavior:"smooth"}),played?1200:80)}
function submitScore(){if(!canSubmitScorePhoto())return alert(SCORE_PHOTO_DENIED);const file=$("#shot")?.files[0];
 if(!file)return alert("📸 عکس نتیجه اجباری است؛ فقط Amirooo91 و لیدرهای اسکواد می‌توانند بعد از کاستوم عکس نتیجه را بفرستند تا اسکور اضافه شود.");
 if(!file.type.startsWith("image/"))return alert("فایل عکس نتیجه باید عکس باشد.");
 if(file.size>15*1024*1024)return alert("حجم عکس نتیجه خیلی زیاد است؛ یک عکس کم‌حجم‌تر انتخاب کن.");
 const row={kills:+$("#kills").value||0,assists:+$("#assists").value||0,deaths:+$("#deaths").value||0,rankPoints:+$("#rankPoints").value||0},role="leader";
 readPhoto(file,async(photo,photoErr)=>{if(!photo)return alert(photoErr||"عکس نتیجه خوانده نشد؛ یک عکس دیگر انتخاب کن.");
  if(sbReady){const payload={user_id:meId,kills:row.kills,assists:row.assists,deaths:row.deaths,rank_points:row.rankPoints,photo_url:photo,submitted_by_role:role,approved:false};
   let{error}=await sb.from("scores").insert(payload);
   if(error&&/submitted_by_role|column|schema cache/i.test(error.message||"")){delete payload.submitted_by_role;({error}=await sb.from("scores").insert(payload))}
   if(error)return alert(/row-level security|policy/i.test(error.message||"")?SCORE_PHOTO_DENIED:"ارسال نشد: "+error.message);alert("📸 عکس و نتیجه برای مدیر ارسال شد");return pull()}
  db.scores.push({id:uid(),userId:meId,...row,photo,photoRole:role,approved:false,at:Date.now()});save();alert("📸 عکس و نتیجه برای مدیر ارسال شد");render()})}
/* Friend requests (fixed 2026-12-28): state-aware buttons and a
   server-checked send_friend_request RPC. The old upsert needed an
   UPDATE privilege players deliberately do not have, so re-sending
   after a rejection (or any duplicate) failed with a raw English
   error; reverse pending requests could also pile up. */
function friendPairRows(id){return db.friendReqs.filter(r=>
 (r.from===meId&&r.to===id)||(r.from===id&&r.to===meId))}
function friendState(id){
 if(!meId||id===meId)return"self";
 const rows=friendPairRows(id);
 if(rows.some(r=>r.status==="accepted")||(me()?.friends||[]).includes(id))return"friend";
 if(rows.some(r=>r.from===id&&r.status==="pending"))return"incoming";
 if(rows.some(r=>r.from===meId&&r.status==="pending"))return"outgoing";
 return"none"}
const friendSay=t=>{if(typeof toast==="function")toast(t);else alert(t)};
let friendBusy=false;
async function friendReq(to){
 if(!me())return go("auth");
 if(friendBusy)return;
 const state=friendState(to);
 if(state==="friend")return friendSay("✅ این بازیکن از قبل دوستته");
 if(state==="outgoing")return friendSay("⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه");
 if(state==="incoming"){
  if(typeof friendTab!=="undefined"){friendTab="req";friendTabTouched=true}
  go("friends");return friendSay("📩 این بازیکن بهت درخواست داده؛ همینجا قبولش کن")}
 friendBusy=true;
 try{
  if(sb){
   let{data,error}=await sb.rpc("send_friend_request",{p_to:to});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
    /* RPC SQL not run yet: plain insert (never upsert). Clear an old
       rejected row first so sending again after a rejection works. */
    const old=friendPairRows(to).filter(r=>r.status==="rejected");
    for(const r of old)await sb.from("friend_requests").delete().eq("id",r.id);
    ({error}=await sb.from("friend_requests")
     .insert({from_user:meId,to_user:to,status:"pending"}));
    data="sent"}
   if(error)throw error;
   friendSay(data==="accepted"?"✅ دوست شدین! 🎉"
    :data==="friend"?"✅ این بازیکن از قبل دوستته"
    :data==="pending"?"⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه"
    :"📩 درخواست دوستی ارسال شد");
   await pull();return}
  db.friendReqs=db.friendReqs.filter(r=>!(r.status==="rejected"&&
   ((r.from===meId&&r.to===to)||(r.from===to&&r.to===meId))));
  db.friendReqs.push({id:uid(),from:meId,to,status:"pending"});
  save();render();friendSay("📩 درخواست دوستی ارسال شد");
 }catch(e){console.warn("friendReq",e);
  const m=String(e?.message||e||"");
  friendSay(/duplicate|unique/i.test(m)?"⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه"
   :/fetch|network/i.test(m)?"⚠️ اتصال قطع شد؛ درخواست ارسال نشد."
   :"⚠️ درخواست دوستی ارسال نشد؛ دوباره تلاش کن.");
  await pull();
 }finally{friendBusy=false}}
async function friendAnswer(id,ok){
 if(friendBusy)return;friendBusy=true;
 try{
  if(sb){
   let{error}=await sb.rpc("answer_friend_request",{p_id:id,p_accept:ok});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||""))
    return friendSay("⚠️ پاسخ درخواست هنوز در دیتابیس فعال نشده؛ به مدیر بگو.");
   if(error)throw error;
   friendSay(ok?"✅ دوست شدین! 🎉":"درخواست رد شد");
   await pull();return}
  const r=db.friendReqs.find(x=>x.id===id);
  if(r){r.status=ok?"accepted":"rejected";
   if(ok){const u=me();if(u)u.friends=[...new Set([...(u.friends||[]),r.from])]}
   save();render();friendSay(ok?"✅ دوست شدین! 🎉":"درخواست رد شد")}
 }catch(e){console.warn("friendAnswer",e);
  friendSay("⚠️ پاسخ درخواست ثبت نشد؛ دوباره تلاش کن.");await pull();
 }finally{friendBusy=false}}
async function cancelFriendReq(id){
 if(friendBusy)return;friendBusy=true;
 try{
  if(sb){
   let{error}=await sb.rpc("cancel_friend_request",{p_id:id});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||""))
    ({error}=await sb.from("friend_requests").delete()
     .eq("id",id).eq("from_user",meId).eq("status","pending"));
   if(error)throw error;
   friendSay("درخواست دوستی لغو شد");await pull();return}
  db.friendReqs=db.friendReqs.filter(r=>r.id!==id);save();render();
  friendSay("درخواست دوستی لغو شد");
 }catch(e){friendSay("⚠️ درخواست لغو نشد؛ دوباره تلاش کن.");await pull();
 }finally{friendBusy=false}}
let creatingSquad=false;
async function createSquad(){if(creatingSquad)return;
 const name=($("#sqName")?.value||"").trim(),btn=$("#sqCreateBtn"),msg=$("#sqCreateMsg");
 const say=t=>{if(msg)msg.textContent=t};
 if(!me()){alert("اول وارد حسابت شو؛ بعد اسکواد بساز.");return go("settings")}
 if(!name){say("اسم اسکواد را بنویس.");return alert("اسم اسکواد را بنویس")}
 if(name.length>40){say("اسم اسکواد خیلی طولانیه؛ کوتاه‌ترش کن.");return alert("اسم اسکواد خیلی طولانیه")}
 if(db.squads.some(x=>x.leader===meId&&x.name.trim().toLowerCase()===name.toLowerCase())){
  say("این اسکواد قبلاً ساخته شده و توی لیست هست.");alert("این اسکواد قبلاً ساخته شده ✅");return render()}
 creatingSquad=true;if(btn){btn.disabled=true;btn.textContent="در حال ساخت اسکواد…"}say("در حال ساخت اسکواد…");
 const finish=()=>{creatingSquad=false;if(btn){btn.disabled=false;btn.textContent="ساخت اسکواد"}};
 const fail=t=>{finish();say(t);alert(t)};
 try{
  const logo=await new Promise(r=>readPhoto($("#sqLogo")?.files?.[0],(p,err)=>{if(err)alert("لوگوی اسکواد خوانده نشد: "+err);r(p)},{square:true,max:512}));
  const code=()=>Math.random().toString(36).slice(2,8).toUpperCase();
  if(!sb){const c=code();db.squads.push({id:uid(),name,logo,leader:meId,members:[meId],code:c});
   save();finish();render();alert("اسکواد ساخته شد ✅ کد گروه: "+c);return}
  /* A local-fallback / expired session used to create the squad only on
     this phone, then the next pull() overwrote it and it "vanished".
     Require the real shared session so the group is created for real. */
  await refreshSessionIfNeeded();
  const{data:sessData}=await sb.auth.getSession(),session=sessData?.session;
  if(!session?.user){return fail("ورودت روی این دستگاه کامل نیست یا منقضی شده؛ یک بار از تنظیمات وارد شو، بعد اسکواد بساز.")}
  if(session.user.id!==meId){meId=session.user.id;rememberMe()}
  if(!sbReady)await pull();
  /* squads.leader references profiles(id): repair a missing profile row
     (partial signup) instead of failing with a foreign-key error. */
  const{data:prof,error:profErr}=await sb.from("profiles").select("id").eq("id",meId).maybeSingle();
  if(profErr)throw profErr;
  if(!prof){const u=me(),emailName=(session.user.email||"").split("@")[0]||meId;
   const pe=await saveOwnProfile({id:meId,username:emailName.toLowerCase(),
    display_name:u?.displayName||emailName,platform:u?.platform||"Xbox",
    pubg_id:u?.pubgId||"",photo_url:u?.photo||""});
   if(pe)throw pe}
  let data=null,memErr=null;
  const rpc=await sb.rpc("create_squad",{p_name:name,p_logo:logo||""});
  if(!rpc.error&&rpc.data)data={id:rpc.data.id,name:rpc.data.name,code:rpc.data.code,logo_url:logo};
  else if(/function|schema cache|PGRST202/i.test(rpc.error?.message||"")){
   /* Account-security SQL not run yet: legacy direct insert. */
   let lastErr=null;
   for(let i=0;i<5&&!data;i++){
    const r=await sb.from("squads").insert({name,logo_url:logo,leader:meId,code:code()}).select("id,name,logo_url,leader,code").single();
    if(!r.error)data=r.data;
    else{lastErr=r.error;if(!/code|duplicate|unique/i.test(r.error.message||""))break}}
   if(!data)throw lastErr||new Error("squad insert failed");
   ({error:memErr}=await sb.from("squad_members")
    .upsert({squad_id:data.id,user_id:meId},{onConflict:"squad_id,user_id"}));
  }else throw rpc.error||new Error("squad insert failed");
  /* Show it immediately even if the following pull() is slow/fails. */
  if(!db.squads.some(x=>x.id===data.id))
   db.squads.push({id:data.id,name:data.name,logo:data.logo_url||logo,leader:meId,members:[meId],code:data.code});
  save();finish();render();
  alert(memErr?"اسکواد ساخته شد ✅ ولی عضویتت ثبت نشد؛ یک بار صفحه را تازه کن.":"اسکواد ساخته شد ✅ کد گروه: "+data.code);
  await pull();
 }catch(e){console.warn("createSquad",e);
  const m=String(e?.message||e||"");
  fail(/row-level security|permission|42501/i.test(m)
   ?"ساخت اسکواد اجازه نگرفت؛ یک بار از حساب خارج شو و دوباره وارد شو، بعد بساز."
   :/foreign key|profiles/i.test(m)
   ?"پروفایل حسابت کامل نیست؛ یک بار وارد حسابت شو و پروفایل را ذخیره کن، بعد اسکواد بساز."
   :/fetch|network|failed to fetch/i.test(m)
   ?"اتصال به سرور قطع شد؛ اینترنت را چک کن و دوباره بزن."
   :"اسکواد ساخته نشد؛ دوباره تلاش کن. ("+m+")")}}

/* Delete squad/clan (owner instruction 2026-12-28): button beside each
   squad, only its leader can delete it. Shared delete is enforced again
   in Supabase RLS (supabase-delete-squad.sql); members/requests/chat/draw
   cascade, team-finder rows are set null by that SQL. */
let deletingSquad=false;
async function deleteSquad(id){
 if(deletingSquad)return;
 const s=db.squads.find(x=>x.id===id);if(!s)return;
 if(!me()||s.leader!==meId)return alert("فقط لیدر این اسکواد می‌تواند آن را حذف کند.");
 if(!confirm("اسکواد «"+s.name+"» حذف شود؟ اعضا و چت اسکواد هم پاک می‌شوند و برگشتی ندارد."))return;
 const removeLocal=()=>{db.squads=db.squads.filter(x=>x.id!==id);
  db.squadReqs=(db.squadReqs||[]).filter(r=>r.squadId!==id);
  (db.teamFinder||[]).forEach(t=>{if(t.squadId===id){t.squadId="";t.status="در صف انتظار"}});
  save();render()};
 deletingSquad=true;
 try{
  if(!sb){removeLocal();alert("اسکواد حذف شد 🗑️");return}
  await refreshSessionIfNeeded();
  const{data:sessData}=await sb.auth.getSession(),session=sessData?.session;
  if(!session?.user||session.user.id!==meId)
   return alert("برای حذف اسکواد، یک بار از تنظیمات با حساب لیدر وارد شو، بعد حذف کن.");
  const{data,error}=await sb.from("squads").delete()
   .eq("id",id).eq("leader",meId).select("id");
  if(error)throw error;
  if(!data?.length)
   return alert("اسکواد حذف نشد؛ اجازه حذف هنوز در دیتابیس فعال نشده یا لیدر این اسکواد نیستی.");
  removeLocal();alert("اسکواد حذف شد 🗑️");await pull();
 }catch(e){console.warn("deleteSquad",e);
  const m=String(e?.message||e||"");
  alert(/foreign key|team_finder/i.test(m)
   ?"اسکواد حذف نشد؛ یک درخواست تیم به آن وصل است. فعال‌سازی حذف در دیتابیس لازم است."
   :/row-level security|permission|42501/i.test(m)
   ?"اسکواد حذف نشد؛ اجازه حذف در دیتابیس فعال نشده است."
   :/fetch|network|failed to fetch/i.test(m)
   ?"اتصال به سرور قطع شد؛ اینترنت را چک کن و دوباره بزن."
   :"اسکواد حذف نشد؛ دوباره تلاش کن. ("+m+")");
 }finally{deletingSquad=false}}

/* Squad join requests (owner screenshot 2026-12-28: raw English
   "permission denied for table squad_requests"). Root cause: the
   client used upsert(), and PostgREST upsert needs UPDATE privilege
   on conflict — players deliberately have only select/insert/delete
   on squad_requests (answers go through checked RPCs), so EVERY
   join request failed. Fix: send_squad_join_request() RPC first;
   before that SQL runs, a plain select/delete/insert fallback that
   only uses the privileges players actually have. Never upsert,
   never show a raw English database error. */
function squadRequestFor(squadId,userId=meId){
 return (db.squadReqs||[]).find(r=>r.squadId===squadId&&r.userId===userId)||null}
function squadRequestState(s){
 if(!s)return"none";
 if(meId&&(s.members||[]).includes(meId))return"member";
 const r=squadRequestFor(s.id);
 if(r&&r.status==="pending")return"pending";
 if(r&&r.status==="invited")return"invited";
 if((s.members||[]).length>=6)return"full";
 return"none"}
function squadRequestCounts(){
 const inc=(db.squadReqs||[]).filter(r=>r.status==="pending"
  &&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId));
 const inv=(db.squadReqs||[]).filter(r=>r.userId===meId&&r.status==="invited");
 const out=(db.squadReqs||[]).filter(r=>r.userId===meId&&r.status==="pending");
 return{inc,inv,out}}
const squadSay=t=>{if(typeof toast==="function")toast(t);else alert(t)};
let squadReqBusy=false;
async function squadSessionOK(){
 if(!sb)return false;
 try{await refreshSessionIfNeeded();
  const{data}=await sb.auth.getSession();
  return !!data?.session?.user&&data.session.user.id===meId}catch(e){return false}}
async function squadJoinReq(id){
 const s=db.squads.find(x=>x.id===id);
 if(!me())return go("auth");
 if(!s)return squadSay("🛡️ این اسکواد پیدا نشد");
 const state=squadRequestState(s);
 if(state==="member")return squadSay("✅ از قبل عضو این اسکوادی");
 if(state==="pending")return squadSay("⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه");
 if(state==="invited"){
  if(typeof friendTab!=="undefined"){friendTab="req";friendTabTouched=true}
  go("friends");return squadSay("📩 این اسکواد بهت دعوت داده؛ همینجا قبولش کن")}
 if(state==="full")return squadSay("🛡️ این اسکواد پره (۶/۶)");
 if(squadReqBusy)return;squadReqBusy=true;
 try{
  if(sb){
   if(!await squadSessionOK())
    return squadSay("⚠️ ورودت روی این دستگاه کامل نیست؛ یک بار خارج شو و دوباره وارد شو، بعد درخواست بده.");
   let{data,error}=await sb.rpc("send_squad_join_request",{p_squad:id});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
    /* RPC SQL not run yet: select/delete/insert only (the exact
       privileges players have). An old rejected/accepted row is
       deleted first so asking again works; no upsert anywhere. */
    const{data:rows,error:se}=await sb.from("squad_requests")
     .select("id,status").eq("squad_id",id).eq("user_id",meId);
    if(se)throw se;
    const row=(rows||[])[0];
    if(row?.status==="pending")data="pending";
    else if(row?.status==="invited")data="invited";
    else{
     if(row){const{error:de}=await sb.from("squad_requests")
       .delete().eq("id",row.id).eq("user_id",meId);
      if(de)throw de}
     ({error}=await sb.from("squad_requests")
      .insert({squad_id:id,user_id:meId,status:"pending"}));
     data="sent"}}
   if(error)throw error;
   squadSay(data==="pending"?"⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه"
    :data==="invited"?"📩 این اسکواد بهت دعوت داده؛ از درخواست‌ها قبولش کن"
    :data==="member"?"✅ از قبل عضو این اسکوادی"
    :"📩 درخواست عضویت ارسال شد؛ لیدر/اعضای اسکواد باید قبول کنن");
   await pull();return}
  db.squadReqs=(db.squadReqs||[]).filter(r=>!(r.squadId===id&&r.userId===meId));
  db.squadReqs.push({id:uid(),squadId:id,userId:meId,status:"pending"});
  save();render();squadSay("📩 درخواست عضویت ارسال شد");
 }catch(e){console.warn("squadJoinReq",e);
  const m=String(e?.message||e||"");
  squadSay(/squad full/i.test(m)?"🛡️ این اسکواد پره (۶/۶)"
   :/already member/i.test(m)?"✅ از قبل عضو این اسکوادی"
   :/duplicate|unique/i.test(m)?"⏳ درخواستت قبلاً ارسال شده و منتظر پاسخه"
   :/permission|row-level security|42501/i.test(m)
     ?"⚠️ درخواست عضویت هنوز در دیتابیس فعال نشده؛ به مدیر بگو."
   :/fetch|network/i.test(m)?"⚠️ اتصال قطع شد؛ درخواست ارسال نشد."
   :"⚠️ درخواست عضویت ارسال نشد؛ دوباره تلاش کن.");
  await pull();
 }finally{squadReqBusy=false}}
async function cancelSquadReq(id){
 if(squadReqBusy)return;squadReqBusy=true;
 try{
  if(sb){
   let{error}=await sb.rpc("cancel_squad_request",{p_id:id});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||""))
    ({error}=await sb.from("squad_requests").delete()
     .eq("id",id).eq("user_id",meId).eq("status","pending"));
   if(error)throw error;
   squadSay("درخواست عضویت لغو شد");await pull();return}
  db.squadReqs=(db.squadReqs||[]).filter(r=>r.id!==id);
  save();render();squadSay("درخواست عضویت لغو شد");
 }catch(e){console.warn("cancelSquadReq",e);
  squadSay("⚠️ درخواست لغو نشد؛ دوباره تلاش کن.");await pull();
 }finally{squadReqBusy=false}}
async function joinByCode(){const codeIn=($("#joinCode")?.value||"").trim().toUpperCase();
 if(!codeIn)return alert("کد گروه را بنویس");
 if(sbReady){let{data,error}=await sb.rpc("join_squad_by_code",{p_code:codeIn});
  if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
   const s=db.squads.find(x=>x.code===codeIn);if(!s)return alert("کد پیدا نشد");
   if(s.members.length>=6)return alert("اسکواد پر است");
   ({error}=await sb.from("squad_members").insert({squad_id:s.id,user_id:meId}))}
  if(error)return alert(/full/i.test(error.message||"")?"اسکواد پر است":"کد پیدا نشد یا عضویت ممکن نشد؛ کد را چک کن.");
  alert("عضو اسکواد شدی ✅");return pull()}
 const s=db.squads.find(x=>x.code===codeIn);if(!s)return alert("کد پیدا نشد");
 if(s.members.length>=6)return alert("اسکواد پر است");
 if(!s.members.includes(meId))s.members.push(meId);save();render()}
async function teamFind(){
 if(sbReady){let{error}=await sb.rpc("request_team_finder");
  if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
   const s=db.squads.find(x=>x.members.length<6&&!x.members.includes(meId)),status=s?"پیشنهاد تیم: "+s.name+" — منتظر تأیید":"در صف انتظار";
   ({error}=await sb.from("team_finder").insert({user_id:meId,status,squad_id:s?.id||null}))}
  if(error)return alert("درخواست تیم ثبت نشد؛ دوباره تلاش کن.");return pull()}
 const s=db.squads.find(x=>x.members.length<6&&!x.members.includes(meId)),status=s?"پیشنهاد تیم: "+s.name+" — منتظر تأیید":"در صف انتظار";
 db.teamFinder.push({id:uid(),userId:meId,status,squadId:s?.id||""});save();render()}
async function squadAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r?.squadId);
 if(sb){let{error}=await sb.rpc("answer_squad_request",{p_id:id,p_accept:ok});
  /* No direct-update fallback: players have no UPDATE on
     squad_requests/squad_members by design, so pretending would
     only fake success. The checked RPC is the one real path. */
  if(error&&/function|schema cache|PGRST202/i.test(error.message||""))
   return squadSay("⚠️ پاسخ درخواست اسکواد هنوز در دیتابیس فعال نشده؛ به مدیر بگو.");
  if(error)return squadSay(/full/i.test(error.message||"")?"🛡️ اسکواد پره (۶/۶)":"⚠️ پاسخ درخواست ثبت نشد؛ دوباره تلاش کن.");
  squadSay(ok?"✅ عضو اسکواد شد":"درخواست رد شد");return pull()}
 if(r){r.status=ok?"accepted":"rejected";if(ok&&s&&s.members.length<6&&!s.members.includes(r.userId))s.members.push(r.userId);save();render()}}
async function saveOwnProfile(row){let{error}=await sb.from("profiles").insert(row);
 if(error&&(error.code==="23505"||/duplicate|unique/i.test(error.message||""))){const{id,username,...rest}=row;({error}=await sb.from("profiles").update(rest).eq("id",id))}
 return error}
/* ---- Account security (2026-12-28) ----
   Real accounts live in Supabase Auth (password hashed server-side).
   The client sends sha256(username:password) as the Auth password so
   the raw password never leaves the device in readable form; that
   hash is still a credential and is never stored. There is NO local
   fallback account any more: if the shared backend cannot be reached,
   signup/login stop with an honest message instead of silently
   creating an insecure on-device account with a fast unsalted hash. */
const normUser=u=>String(u||"").trim().toLowerCase();
function validUsername(u){return u.length>=2&&u.length<=64&&!/\s/.test(u)}
function validNewPassword(pw){return pw.length>=8&&pw.length<=128}
function authError(t){const e=$("#authErr");if(e)e.textContent=t;else alert(t)}
function lockState(username){try{return JSON.parse(localStorage.getItem("pubgLock:"+username)||"{}")}catch(e){return{}}}
function lockFail(username){const lock=lockState(username),n=(lock.n||0)+1;
 try{localStorage.setItem("pubgLock:"+username,JSON.stringify({n,until:n>=5?Date.now()+300000:0}))}catch(e){}
 return n}
function lockClear(username){try{localStorage.removeItem("pubgLock:"+username)}catch(e){}}
async function signup(){const username=normUser(($("#authUser")||$("#suUser"))?.value),
 displayName=($("#suName")?.value||"").trim().slice(0,60),
 pass=($("#authPass")||$("#suPass"))?.value||"",
 passConfirm=$("#authPassConfirm")?.value||"",
 platform=$("#suPlatform")?.value||"Xbox",pubgId=($("#suPubg")?.value||"").trim().slice(0,80),
 recoveryEmail=($("#suRecoveryEmail")?.value||"").trim().toLowerCase();
 if(!username||!displayName||!pass)return authError("همه فیلدهای اصلی را کامل کن");
 if(!validUsername(username))return authError("یوزرنیم باید ۲ تا ۶۴ حرف و بدون فاصله باشد");
 if(!validNewPassword(pass))return authError("رمز عبور باید حداقل ۸ حرف باشد؛ یک رمز قوی‌تر بزن");
 if(!passConfirm){$("#authPassConfirm")?.focus();return authError("تأیید رمز عبور را هم بزن؛ رمزت رو دوباره وارد کن")}
 if(pass!==passConfirm){const c=$("#authPassConfirm");c?.focus();c?.select();return authError("رمز عبور و تأییدش یکی نیستن؛ دوباره چک کن")}
 if(recoveryEmail&&!validRecoveryEmail(recoveryEmail)){$("#suRecoveryEmail")?.focus();return authError("ایمیل بازیابی درست نیست؛ یا درستش کن یا خالی بذارش و بعداً از تنظیمات ثبتش کن")}
 if(!sb)return authError("اتصال به سرور حساب‌ها برقرار نیست؛ اینترنت را چک کن و دوباره تلاش کن. حساب محلی ساخته نمی‌شود.");
 readPhoto($("#suPhoto")?.files[0],async(photo,photoErr)=>{
  try{const pw=await sha(username+":"+pass);
   let{data,error}=await sb.auth.signUp({email:emailFor(username),password:pw});
   if(error&&/registered|exists/i.test(error.message))return authError("این یوزرنیم قبلاً گرفته شده؛ اگر حسابت است از بخش ورود وارد شو");
   if(error)throw error;
   if(!data.session){const r=await sb.auth.signInWithPassword({email:emailFor(username),password:pw});data=r.data;if(r.error)throw r.error}
   const user=data.user||data.session?.user;if(!user)throw new Error("no user");
   let pe=await saveOwnProfile({id:user.id,username,display_name:displayName,platform,pubg_id:pubgId,photo_url:photo});
   if(pe&&photo){/* never lose the whole account over the photo */
    pe=await saveOwnProfile({id:user.id,username,display_name:displayName,platform,pubg_id:pubgId,photo_url:""});
    if(!pe)photoErr="عکس پروفایل ذخیره نشد؛ از تنظیمات دوباره بذارش."}
   if(pe)throw pe;
   meId=user.id;rememberMe();rememberAccountCreated(user,true);lockClear(username);clearAuthDraft();authConfirmMemory="";
   if(recoveryEmail){const re=await saveRecoveryEmail(recoveryEmail);if(re)photoErr=(photoErr?photoErr+" ":"")+re}
   await pull();await touchPresence(true);go("profile");
   if(photoErr)setTimeout(()=>alert("حسابت ساخته شد ✅ ولی "+photoErr),300);
  }catch(e){console.warn("signup",e);
   authError(/fetch|network/i.test(e?.message||"")
    ?"اتصال به سرور قطع شد؛ اینترنت را چک کن و دوباره تلاش کن."
    :"ساخت حساب انجام نشد؛ یوزرنیم و رمز را چک کن و دوباره تلاش کن.")}},{square:true,max:512})}
async function login(){const username=normUser(($("#authUser")||$("#liUser"))?.value),
 pass=($("#authPass")||$("#liPass"))?.value||"";
 if(!username||!pass)return authError("یوزرنیم و رمز را کامل کن");
 const lock=lockState(username);
 if(lock.until>Date.now())return authError("به خاطر تلاش‌های اشتباه، ورود موقتاً قفل است؛ چند دقیقه بعد دوباره تلاش کن");
 if(!sb)return authError("اتصال به سرور حساب‌ها برقرار نیست؛ اینترنت را چک کن و دوباره تلاش کن.");
 try{const pw=await sha(username+":"+pass);
  const{data,error}=await sb.auth.signInWithPassword({email:emailFor(username),password:pw});
  if(error||!data.user){const n=lockFail(username);
   return authError(n>=5?"۵ تلاش اشتباه؛ ورود ۵ دقیقه قفل شد":"یوزرنیم یا رمز اشتباه است")}
  lockClear(username);meId=data.user.id;rememberMe();rememberAccountCreated(data.user);clearAuthDraft();
  if(await pull()){
   if(!me()){await saveOwnProfile({id:meId,username,display_name:username.slice(0,60),platform:"Xbox"});await pull()}
   await touchPresence(true);
   go("profile");return}
  authError("وارد شدی ولی اطلاعات سایت لود نشد؛ صفحه را تازه کن.");
 }catch(e){console.warn("login",e);
  authError("اتصال به سرور قطع شد؛ اینترنت را چک کن و دوباره تلاش کن.")}}
/* Changing the login username or password requires the current
   password again, so a borrowed/unlocked phone cannot quietly take
   over the account. Fields live in Settings > Account (exact.js). */
async function reauth(username,pass){
 const pw=await sha(username+":"+pass);
 const{data,error}=await sb.auth.signInWithPassword({email:emailFor(username),password:pw});
 return !error&&data.user&&data.user.id===meId}
async function changePassword(){if(!sb||!me())return alert("اول وارد حسابت شو");
 const username=normUser($("#pCurUser")?.value),cur=$("#pCurPass")?.value||"",
  next=$("#pNewPass")?.value||"";
 if(!username||!cur||!next)return alert("یوزرنیم، رمز فعلی و رمز جدید را کامل کن");
 if(!validNewPassword(next))return alert("رمز جدید باید حداقل ۸ حرف باشد");
 if(next===cur)return alert("رمز جدید با رمز فعلی یکی است؛ یک رمز تازه بزن");
 try{if(!await reauth(username,cur))return alert("یوزرنیم یا رمز فعلی اشتباه است؛ رمز عوض نشد");
  const{error}=await sb.auth.updateUser({password:await sha(username+":"+next)});
  if(error)return alert("رمز عوض نشد؛ دوباره تلاش کن.");
  if($("#pCurPass"))$("#pCurPass").value="";if($("#pNewPass"))$("#pNewPass").value="";
  alert("رمز عبور عوض شد ✅ دفعه بعد با رمز جدید وارد شو");
 }catch(e){alert("اتصال به سرور قطع شد؛ رمز عوض نشد.")}}
function saveProfile(){const u=me();if(!u)return;
 const file=$("#pPhoto")?.files[0];
 readPhoto(file,async(photo,photoErr)=>{
  if(file&&photoErr)return alert("⚠️ "+photoErr+" مشخصات ذخیره نشد؛ عکس رو عوض کن یا حذفش کن.");
  const newUser=normUser($("#pUser")?.value);
  if(newUser&&sb){
   if(!validUsername(newUser))return alert("یوزرنیم جدید باید ۲ تا ۶۴ حرف و بدون فاصله باشد");
   const curUser=normUser($("#pCurUser")?.value),curPass=$("#pCurPass")?.value||"";
   if(!curUser||!curPass)return alert("برای عوض کردن یوزرنیم، اول یوزرنیم و رمز فعلی را در بخش امنیت حساب بنویس");
   try{if(!await reauth(curUser,curPass))return alert("یوزرنیم یا رمز فعلی اشتباه است؛ یوزرنیم عوض نشد");
    /* Auth email first, then profile row; roll the email back if the
       profile update fails (e.g. username taken) so they never split. */
    const{data:au,error:ae}=await sb.auth.updateUser({email:emailFor(newUser),
     password:await sha(newUser+":"+curPass)});
    if(ae||au?.user?.email!==emailFor(newUser))
     return alert("یوزرنیم عوض نشد؛ شاید قبلاً گرفته شده باشد.");
    const{error:ue}=await sb.from("profiles").update({username:newUser}).eq("id",meId);
    if(ue){await sb.auth.updateUser({email:emailFor(curUser),
      password:await sha(curUser+":"+curPass)});
     return alert("یوزرنیم عوض نشد؛ شاید قبلاً گرفته شده باشد.")}
    alert("یوزرنیم عوض شد ✅ دفعه بعد با یوزرنیم جدید و همان رمز وارد شو");
   }catch(e){return alert("اتصال به سرور قطع شد؛ یوزرنیم عوض نشد.")}}
  const vals={display_name:($("#pName")?.value||"").trim().slice(0,60)||u.displayName,
   platform:$("#pPlatform")?.value||u.platform,
   pubg_id:($("#pPubg")?.value||"").trim().slice(0,80),
   ...(photo?{photo_url:photo}:{})};
  const bioEl=$("#pBio"),bio=bioEl?bioEl.value.trim().slice(0,300):null;
  const titleEl=$("#pTitle"),title=titleEl?titleEl.value.trim().slice(0,24):null;
  if(title&&typeof chatHasProfanity==="function"&&chatHasProfanity(title))
   return alert("🚫 لقبت کلمه نامناسب داره؛ یه لقب دیگه انتخاب کن.");
  if(sb){
   await refreshSessionIfNeeded();
   const{data:sess}=await sb.auth.getSession();
   if(!sess?.session?.user||sess.session.user.id!==meId)
    return alert("ورودت روی این دستگاه کامل نیست؛ یک بار خارج شو و دوباره وارد شو، بعد ذخیره کن.");
   const{data,error}=await sb.from("profiles").update(vals).eq("id",meId).select("id");
   if(error||!data?.length)
    return alert("پروفایل ذخیره نشد؛ اتصال را چک کن و دوباره تلاش کن."+(error?" ("+error.message+")":""));
   if(bio!==null){try{localStorage.setItem("pubgBio:"+meId,bio)}catch(e){}
    const{error:be}=await sb.from("profiles").update({bio}).eq("id",meId);
    if(be)console.warn("bio save",be.message)}
   if(title!==null){try{localStorage.setItem("pubgTitle:"+meId,title)}catch(e){}
    u.title=title;
    const{error:te}=await sb.from("profiles").update({title}).eq("id",meId);
    if(te)console.warn("title save (run supabase-player-title.sql)",te.message)}
   if(typeof toast==="function")toast(photo?"✅ مشخصات و عکس پروفایل ذخیره شد":"✅ مشخصات ذخیره شد");
   return pull()}
  u.displayName=vals.display_name;u.platform=vals.platform;u.pubgId=vals.pubg_id;
  if(photo)u.photo=photo;if(bio!==null)u.bio=bio;
  if(title!==null){u.title=title;try{localStorage.setItem("pubgTitle:"+meId,title)}catch(e){}}
  save();render();
  if(typeof toast==="function")toast("✅ روی همین گوشی ذخیره شد")},{square:true,max:512})}

/* ---- Forgot password + recovery email (v86, owner 2026-12-29) ----
   Login stays username+password (synthetic Auth email behind the
   scenes). The recovery email is private: stored server-side in its
   own table (supabase-password-recovery.sql), never in the public
   profile, never shown to other players. Until a player registers
   one, the bell + a home card + Settings keep reminding them, because
   without it a forgotten password cannot be recovered by email.
   Sending the actual email is the password-reset Edge Function
   (supabase/functions/password-reset) with a free Resend key kept as
   a Supabase secret; until that is deployed, requests are queued in
   the database for the manager and the UI says so honestly. */
let myRecoveryEmail=null,myRecoveryVerified=false,recoveryKnown=false,recoveryFor=null,recoveryLoading=false;
let forgotOpen=false;
const validRecoveryEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;
function recoveryMissing(){return !!(me()&&recoveryKnown&&!myRecoveryEmail)}
async function loadRecoveryEmail(force){
 if(!sb||!meId||recoveryLoading)return;
 if(!force&&recoveryKnown&&recoveryFor===meId)return;
 recoveryLoading=true;const forId=meId;
 try{const{data,error}=await sb.rpc("my_recovery_email");
  if(forId!==meId)return;
  if(error)throw error;
  const row=Array.isArray(data)?data[0]:data;
  myRecoveryEmail=row?.email||null;myRecoveryVerified=!!row?.verified_at;
  recoveryKnown=true;recoveryFor=forId;
  if(!formBusy())render();else if(typeof syncTop==="function")syncTop();
 }catch(e){/* SQL not run yet: stay unknown, do not nag with a broken prompt */
  console.warn("recovery email load",e?.message||e)}
 finally{recoveryLoading=false}}
async function invokePasswordReset(body){
 if(!sb)return{error:new Error("offline")};
 try{return await sb.functions.invoke("password-reset",{body})}
 catch(e){return{error:e}}}
/* Save (own account) + ask the Edge Function to mail a confirmation
   link. Returns "" on success or a Persian warning string. */
async function saveRecoveryEmail(email){
 try{const{error}=await sb.rpc("set_recovery_email",{p_email:email});
  if(error)throw error;
  myRecoveryEmail=email;myRecoveryVerified=false;recoveryKnown=true;recoveryFor=meId;
  const{data,error:fe}=await invokePasswordReset({action:"send-verify"});
  if(fe||!data?.ok)
   return "ایمیل بازیابی ذخیره شد 📧 ولی ایمیل تأیید هنوز فرستاده نشد؛ ارسال ایمیل سایت باید توسط مدیر فعال بشه.";
  return "";
 }catch(e){console.warn("set recovery email",e);
  return "ایمیل بازیابی ذخیره نشد؛ از تنظیمات ← حساب کاربری دوباره ثبتش کن."}}
/* Settings button: changing the recovery email needs the current
   username+password again (same fields as username/password change),
   so a borrowed unlocked phone cannot redirect account recovery. */
async function setRecoveryEmail(){
 if(!sb||!me())return alert("اول وارد حسابت شو");
 const email=($("#pRecoveryEmail")?.value||"").trim().toLowerCase();
 if(!validRecoveryEmail(email)){$("#pRecoveryEmail")?.focus();
  return alert("یه ایمیل درست بنویس؛ مثلاً you@example.com 📧")}
 const username=normUser($("#pCurUser")?.value),cur=$("#pCurPass")?.value||"";
 if(!username||!cur)return alert("برای ثبت ایمیل بازیابی، اول یوزرنیم و رمز فعلی رو در بخش امنیت حساب (همین صفحه) بنویس");
 try{if(!await reauth(username,cur))return alert("یوزرنیم یا رمز فعلی اشتباه است؛ ایمیل ثبت نشد");
  const warn=await saveRecoveryEmail(email);
  render();
  alert(warn||"ایمیل بازیابی ثبت شد ✅ یه ایمیل تأیید به همون آدرس فرستادیم؛ روش بزن تا فعال بشه. از این به بعد اگه رمزت یادت رفت، پیام بازیابی به همین ایمیل میاد 📧");
 }catch(e){alert("اتصال به سرور قطع شد؛ ایمیل ثبت نشد.")}}
async function removeRecoveryEmail(){
 if(!sb||!me())return alert("اول وارد حسابت شو");
 if(!confirm("ایمیل بازیابی حذف بشه؟ اگه رمزت یادت بره دیگه پیام بازیابی به ایمیلت نمیاد."))return;
 const username=normUser($("#pCurUser")?.value),cur=$("#pCurPass")?.value||"";
 if(!username||!cur)return alert("برای حذف ایمیل بازیابی، اول یوزرنیم و رمز فعلی رو در بخش امنیت حساب بنویس");
 try{if(!await reauth(username,cur))return alert("یوزرنیم یا رمز فعلی اشتباه است؛ ایمیل حذف نشد");
  const{error}=await sb.rpc("delete_recovery_email");if(error)throw error;
  myRecoveryEmail=null;myRecoveryVerified=false;recoveryKnown=true;recoveryFor=meId;
  render();alert("ایمیل بازیابی حذف شد. تا وقتی دوباره ایمیل نذاری، سایت بهت اعلان می‌ده 🔔");
 }catch(e){alert("ایمیل بازیابی حذف نشد؛ دوباره تلاش کن.")}}
function toggleForgot(){forgotOpen=!forgotOpen;render();
 if(forgotOpen)setTimeout(()=>$("#forgotUser")?.focus(),60)}
function forgotPasswordHTML(){
 if(!forgotOpen)return `<button type="button" class="backLink" onclick="toggleForgot()">🔐 رمز رو فراموش کردم</button>`;
 return `<div class="forgotBox">
  <h4 style="margin:6px 0">🔐 بازیابی رمز عبور</h4>
  <p class="muted small">یوزرنیمت رو بنویس؛ اگه برای حسابت ایمیل بازیابی ثبت کرده باشی، یه پیام با لینک انتخاب رمز جدید به همون ایمیل میاد 📧 لینک ۳۰ دقیقه اعتبار داره. ایمیل نیومد؟ پوشه اسپم رو هم چک کن.</p>
  <label>یوزرنیم</label><input id="forgotUser" class="plain" autocomplete="username" placeholder="یوزرنیم خصوصی حسابت" value="${esc($("#authUser")?.value||authDraft().authUser||"")}">
  <button type="button" class="goldBtn wide" onclick="forgotPassword()">فرستادن پیام بازیابی به ایمیلم 📧</button>
  <p class="muted small" id="forgotOut" role="status"></p>
  <button type="button" class="backLink" onclick="toggleForgot()">بستن</button></div>`}
async function forgotPassword(){
 const username=normUser($("#forgotUser")?.value||$("#authUser")?.value);
 const out=$("#forgotOut");
 if(!username){$("#forgotUser")?.focus();if(out)out.textContent="اول یوزرنیمت رو بنویس.";return}
 if(!sb){if(out)out.textContent="اتصال به سرور برقرار نیست؛ اینترنت رو چک کن و دوباره تلاش کن.";return}
 if(out)out.textContent="در حال فرستادن پیام بازیابی… 📧";
 const{data,error}=await invokePasswordReset({action:"request",username});
 if(!error&&data?.ok){
  if(out)out.textContent="✅ اگه برای این یوزرنیم ایمیل بازیابی ثبت شده باشه، پیام بازیابی به همون ایمیل فرستاده شد. ایمیلت رو چک کن (اسپم رو هم ببین) و روی لینک بزن تا رمز جدید انتخاب کنی.";
  return}
 /* Edge Function / email sender not deployed yet: queue the request
    in the database for the manager instead of pretending it was sent. */
 try{await sb.rpc("request_password_reset",{p_username:username})}catch(e){}
 if(out)out.textContent="درخواست بازیابی رمزت ثبت شد ✅ ارسال خودکار ایمیل هنوز فعال نشده؛ مدیر درخواستت رو می‌بینه و پیگیری می‌کنه. اگه عجله داری، از بخش پشتیبانی هم پیام بده."}
/* Emailed links land back here: ?reset_token=… / ?verify_email_token=… */
function cleanRecoveryUrl(){try{history.replaceState(null,"",location.pathname)}catch(e){}}
async function submitResetPassword(token){
 const next=$("#resetNewPass")?.value||"",confirm=$("#resetNewPassConfirm")?.value||"";
 const out=$("#resetOut");
 if(!validNewPassword(next)){if(out)out.textContent="رمز جدید باید حداقل ۸ حرف باشد.";return}
 if(next!==confirm){if(out)out.textContent="رمز جدید و تأییدش یکی نیستن؛ دوباره چک کن.";return}
 if(out)out.textContent="در حال عوض کردن رمز…";
 const{data,error}=await invokePasswordReset({action:"reset",token,newPassword:next});
 if(!error&&data?.ok){cleanRecoveryUrl();closePanel();
  authMode="login";forgotOpen=false;go("auth");
  setTimeout(()=>alert("رمزت عوض شد ✅ حالا با یوزرنیم و رمز جدید وارد شو 🔐"),250);return}
 if(out)out.textContent="لینک بازیابی معتبر نیست یا منقضی شده؛ از بخش «رمز رو فراموش کردم» یه پیام تازه بگیر."}
function handleRecoveryLink(){
 let q;try{q=new URLSearchParams(location.search)}catch(e){return}
 const reset=q.get("reset_token"),verify=q.get("verify_email_token");
 if(!reset&&!verify)return;
 setTimeout(async()=>{
  if(verify){const{data,error}=await invokePasswordReset({action:"confirm-verify",token:verify});
   cleanRecoveryUrl();
   if(!error&&data?.ok){myRecoveryVerified=true;recoveryKnown=true;
    alert("ایمیل بازیابی تأیید شد ✅ از این به بعد اگه رمزت یادت رفت، پیام بازیابی به همین ایمیل میاد 📧");render()}
   else alert("لینک تأیید ایمیل معتبر نیست یا منقضی شده؛ از تنظیمات ← حساب کاربری دوباره ایمیلت رو ثبت کن تا لینک تازه بیاد.");
   return}
  if(typeof showPanel==="function")showPanel(`<h2>🔐 انتخاب رمز جدید</h2>
   <p class="muted">رمز جدید حسابت رو انتخاب کن؛ بعدش با همون یوزرنیم قبلی و این رمز وارد شو.</p>
   <label>رمز جدید (حداقل ۸ حرف)</label><input id="resetNewPass" class="plain" type="password" autocomplete="new-password" minlength="8" maxlength="128">
   <label>تأیید رمز جدید</label><input id="resetNewPassConfirm" class="plain" type="password" autocomplete="new-password" maxlength="128">
   <p class="muted small" id="resetOut" role="status"></p>
   <button type="button" class="goldBtn wide" onclick="submitResetPassword(decodeURIComponent('${encodeURIComponent(reset)}'))">عوض کردن رمز ✅</button>`);
 },700)}
setTimeout(handleRecoveryLink,1200);

async function inviteFriend(squadId,friendId){if(sb){let{error}=await sb.rpc("invite_to_squad",{p_squad:squadId,p_friend:friendId});
 if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
  /* No upsert (needs UPDATE players don't have): insert only when
     there is no live row; an old answered row can be cleared by
     the squad leader under the delete policy. */
  const{data:rows}=await sb.from("squad_requests").select("id,status")
   .eq("squad_id",squadId).eq("user_id",friendId);
  const row=(rows||[])[0];
  if(row&&["pending","invited"].includes(row.status))
   return squadSay(row.status==="invited"?"⏳ قبلاً بهش دعوت دادی":"📩 خودش درخواست عضویت داده؛ از درخواست‌ها قبولش کن");
  if(row)await sb.from("squad_requests").delete().eq("id",row.id);
  ({error}=await sb.from("squad_requests")
   .insert({squad_id:squadId,user_id:friendId,status:"invited"}))}
 if(error)return squadSay(/permission|row-level security|42501/i.test(error.message||"")?"⚠️ دعوت اسکواد هنوز در دیتابیس فعال نشده؛ به مدیر بگو.":"⚠️ دعوت ارسال نشد؛ فقط دوست‌های قبول‌شده را می‌شود دعوت کرد.");
 squadSay("📩 دعوت ارسال شد");return pull()}if(db.squadReqs.some(r=>r.squadId===squadId&&r.userId===friendId&&["pending","invited"].includes(r.status)))return alert("قبلاً دعوت/درخواست هست");db.squadReqs.push({id:uid(),squadId,userId:friendId,status:"invited"});save();alert("دعوت ارسال شد")}
async function inviteAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r?.squadId);if(ok&&s&&s.members.length>=6)return squadSay("🛡️ اسکواد پره (۶/۶)");
 if(sb){let{error}=await sb.rpc("answer_squad_request",{p_id:id,p_accept:ok});
  if(error&&/function|schema cache|PGRST202/i.test(error.message||""))
   return squadSay("⚠️ پاسخ دعوت اسکواد هنوز در دیتابیس فعال نشده؛ به مدیر بگو.");
  if(error)return squadSay(/full/i.test(error.message||"")?"🛡️ اسکواد پره (۶/۶)":"⚠️ پاسخ دعوت ثبت نشد؛ دوباره تلاش کن.");
  squadSay(ok?"✅ عضو اسکواد شدی 🎉":"دعوت رد شد");return pull()}if(r){r.status=ok?"accepted":"rejected";if(ok&&s&&!s.members.includes(meId))s.members.push(meId);save();render()}}
async function teamAnswer(id,ok){const t=db.teamFinder.find(x=>x.id===id),s=db.squads.find(x=>x.id===t?.squadId);if(ok&&s&&s.members.length>=6)return alert("تیم پر شده");
 if(sbReady){let{error}=await sb.rpc("answer_team_finder",{p_id:id,p_accept:ok});
  if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
   await sb.from("team_finder").update({status:ok&&s?"عضو تیم "+s.name+" شدی":"رد شد"}).eq("id",id);
   if(ok&&s)await sb.from("squad_members").insert({squad_id:s.id,user_id:meId});error=null}
  if(error)return alert("پاسخ تیم ثبت نشد؛ دوباره تلاش کن.");return pull()}if(t){if(ok&&s){if(!s.members.includes(meId))s.members.push(meId);t.status="عضو تیم "+s.name+" شدی"}else t.status="رد شد";save();render()}}
async function logout(){await goOffline();explicitLogout=true;
 /* scope:"local": logging out on this phone/PC must not revoke the
    remembered login on the player's other devices (the supabase-js
    default "global" does exactly that, hours later at refresh). */
 try{await sb?.auth.signOut({scope:"local"})}catch(e){}
 forgetMe();clearAuthDraft();explicitLogout=false;go("home")}
sbInit();
