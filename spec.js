/* ===== PUBG CONSOLE / PC COMMUNITY — full spec layer =====
   English primary UI + Persian subtitles. Keeps existing Supabase backend,
   tournament modes/maps/poll/squads/friends and the same address.
   No prizes, no coins, no payments anywhere. */
const SPEC_NAV=[["home","🏠","Home","خانه"],["maps","🗺️","Maps","نقشه‌ها"],["modes","🎮","Modes","حالت‌ها"],["challenges","🎯","Challenges","چالش‌ها"],["board","🏆","Leaderboard","لیدربورد"],["squads","🛡️","Squads","اسکوادها"],["friends","👥","Friends","دوستان"],["profile","👤","Profile","پروفایل"]];
const SPEC_MAPS=["Erangel","Miramar","Sanhok","Vikendi","Taego","Deston","Rondo","Karakin","Paramo"];
const MAP_ENV={Erangel:"Temperate island · forests, fields, military base",Miramar:"Arid desert · canyons, long sightlines for snipers",Sanhok:"Tropical jungle · fast, close-quarters fights",Vikendi:"Snow map · towns, castle, cosmodrome",Taego:"Korean countryside · farms, cities, prison",Deston:"Modern city & swamp · tallest buildings in PUBG",Rondo:"Asian map · rivers, old & new cities",Karakin:"Small desert island · destructible walls",Paramo:"Volcanic highlands · lava river"};
const SPEC_MODES=[["👤","Solo","One player, every decision is yours.",1],["👥","Duo","Two players — cover, revive, communicate.",2],["🛡️","Squad","Four players — the full team experience.",4],["🎥","TPP","Third-person camera, wider awareness.","tpp"],["👁️","FPP","First-person camera, pure aim and positioning.","fpp"],["🏅","Ranked","Serious matches that feed the leaderboard.","ranked"],["🌴","Casual","Relaxed games with friends, no pressure.","casual"]];
let boardFilter="all";
/* --- sticky RGB menu (top) + bottom dock, exact spec sections --- */
function nav(){const items=SPEC_NAV.map(([v,i,en,fa])=>`<button data-view="${v}" class="${view===v||(v==="profile"&&view==="auth")?"on":""}" onclick="go('${v==="profile"&&!me()?"auth":v}')" aria-label="${en}"><span class="ic">${i}</span>${en}<small>${fa}</small></button>`).join("");
 $("#nav").innerHTML='<span id="navPill"></span>'+items;requestAnimationFrame(moveNavPill);
 const hs=$("#heroStats");if(hs)hs.innerHTML=[["Players · بازیکن",db.users.length],["Squads · اسکواد",db.squads.length],["Registrations · ثبت‌نام",db.regs.length],["Matches · مچ",db.scores.filter(s=>s.approved).length]].map(([t,n])=>`<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("")}
function syncTabs(){const bar=$("#tabbar");if(!bar)return;
 bar.innerHTML=SPEC_NAV.map(([v,i,en,fa])=>`<button class="tabBtn${view===v||(v==="profile"&&view==="auth")?" on":""}" data-view="${v}" ${view===v?'aria-current="page"':""} onclick="go('${v==="profile"&&!me()?"auth":v}')"><span class="ic">${i}</span><span>${en}<small>${fa}</small></span></button>`).join("");
 bar.querySelector(".tabBtn.on")?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}
Object.assign(HEROES,{
 home:{t:"PUBG CONSOLE / PC",s:"جامعه بازیکنان کنسول و PC — تورنمنت، چالش روزانه، اسکواد و لیدربورد. بدون جایزه.",c:"🎮 CONSOLE · PC COMMUNITY",k:"PUBG CONSOLE / PC COMMUNITY",img:"art/hero.jpg",b2:["Leaderboard","board"],stats:1},
 maps:{t:"Maps",s:"نقشه‌های اصلی پابجی؛ روی هر نقشه بزن تا جزئیاتش رو ببینی.",c:"🗺️ BATTLEGROUNDS",k:"MAPS · نقشه‌ها",img:"maps/erangel.jpg",b2:["Modes","modes"],stats:0},
 modes:{t:"Game Modes",s:"Solo, Duo, Squad, TPP, FPP, Ranked, Casual + تورنمنت‌های Deathmatch و Battle Royale.",c:"🎮 GAME MODES",k:"MODES · حالت‌ها",img:"art/mode-battle.jpg",b2:["Challenges","challenges"],stats:0},
 challenges:{t:"Daily Challenges",s:"چالش امروز رو انجام بده و خودت Completed علامت بزن. بدون جایزه.",c:"🎯 DAILY CHALLENGE",k:"CHALLENGES · چالش‌ها",img:"maps/sanhok.jpg",b2:["Profile","profile"],stats:0},
 board:{t:"Leaderboard",s:"رتبه‌بندی واقعی از نتایج تاییدشده؛ Console، PC یا همه بازیکن‌ها.",c:"🏆 LEADERBOARD",k:"LEADERBOARD · لیدربورد",img:"art/mode-deathmatch.jpg",b2:["Friends","friends"],stats:0},
 friends:{t:"Friends",s:"دوست پیدا کن، درخواست بفرست، قبول یا رد کن.",c:"👥 FRIENDS",k:"FRIENDS · دوستان",img:"maps/vikendi.jpg",b2:["Squads","squads"],stats:0},
 squads:{t:"Squads",s:"اسکواد بساز، دوست دعوت کن، با کد گروه عضو شو.",c:"🛡️ SQUADS",k:"SQUADS · اسکوادها",img:"maps/miramar.jpg",b2:["Friends","friends"],stats:0},
 profile:{t:"Player Profile",s:"پروفایل، آمار، چالش‌ها، اسکواد و دوستانت.",c:"👤 MY PROFILE",k:"PROFILE · پروفایل",img:"maps/taego.jpg",b2:["Modes","modes"],stats:0},
 auth:{t:"Login / Register",s:"فقط یوزرنیم و رمز؛ ایمیل بازیابی اختیاری.",c:"🔐 ACCOUNT",k:"LOGIN · ورود",img:"maps/karakin.jpg",b2:["Home","home"],stats:0}});
/* --- Maps --- */
function mapsPage(){return `<section class="card"><h2 class="en">🗺️ Maps <span class="muted small">· نقشه‌ها</span></h2>
 <div class="mapGrid">${SPEC_MAPS.map(n=>{const m=MAPDATA.find(x=>x[0]===n);return m?`<article class="card mapCard"><img src="${m[1]}" alt="${n}" loading="lazy" onclick="showMapDetail('${n}')" style="cursor:pointer"><div class="mapBody"><h3 class="en">${n} <span class="sizeTag">${m[2]}</span></h3><p class="muted small en">${MAP_ENV[n]||""}</p><p class="small">${m[3]}</p><p class="small muted">📍 ${m[4]}</p><div class="mapBtns"><button class="btn2" onclick="showMapDetail('${n}')">Details · جزئیات</button><button class="btn2" onclick="go('modes')">Play · بازی</button></div></div></article>`:""}).join("")}</div>
 <p class="muted small">Also in tournaments: Haven (1×1) and Warehouse (TDM). · در تورنمنت‌ها Haven و Warehouse هم هست.</p></section>`}
function showMapDetail(n){const m=MAPDATA.find(x=>x[0]===n);if(!m)return;
 showPanel(`<div class="mapDetail"><h2 class="en">${n} <span class="sizeTag">${m[2]}</span></h2><img src="${m[1]}" alt="${n}">
 <p class="en">${MAP_ENV[n]||""}</p><p>${m[3]}</p><p>📍 Famous places · مکان‌های معروف: ${m[4]}</p>
 <p><button class="btn" onclick="closePanel();go('modes')">Play this map · بازی در این مپ</button></p></div>`)}
/* --- Modes --- */
function pickModePref(k){if(!me())return go("auth");localStorage.setItem("pubgModePref:"+meId,k);toast("✅ Mode saved: "+k.toUpperCase()+" · حالت ذخیره شد");render()}
function modesPage(){const pref=me()?localStorage.getItem("pubgModePref:"+meId)||"":"";
 return `<section class="card"><h2 class="en">🎮 Game Modes <span class="muted small">· حالت‌های بازی</span></h2>
 <div class="specGrid">${SPEC_MODES.map(([ic,n,d,k])=>`<article class="specCard"><div class="specIcon">${ic}</div><h3 class="en">${n}</h3><p class="muted en">${d}</p>
 ${typeof k==="number"?`<button class="btn" onclick="quickReg(${k})">Register · ثبت‌نام ${n}</button>`:`<button class="${pref===k?"btn":"btn2"}" onclick="pickModePref('${k}')">${pref===k?"✓ Selected · انتخاب شده":"Select · انتخاب"}</button>`}</article>`).join("")}</div></section>
 <section class="card"><h2 class="en">🏆 Tournament Modes <span class="muted small">· مودهای تورنمنت</span></h2><p class="muted">Deathmatch 8v8 · Instate Battle Royale 4v4 · Battle Royale 4v4 — ثبت‌نام، درخواست مپ و نظرسنجی اینجاست.</p></section>${tour()}`}
/* --- Daily Challenge: Mark as Completed, per player, with date --- */
const dailyMetaKey=()=> "pubgDailyDone:"+(meId||"guest")+":"+dailyDate();
function dailyMeta(){try{return JSON.parse(localStorage.getItem(dailyMetaKey())||"{}")}catch(e){return{}}}
async function markDailyCompleted(i){if(!me())return go("auth");const c=todaysChallenges()[i],p=dailyProg();p[i]=c[3];
 localStorage.setItem(dailyStoreKey(),JSON.stringify(p));
 const meta=dailyMeta();meta[i]={completedAt:new Date().toISOString(),title:c[1]};localStorage.setItem(dailyMetaKey(),JSON.stringify(meta));
 if(sbReady&&sb){try{await sb.from("challenge_completions").upsert({user_id:meId,challenge_date:dailyDate(),challenge_index:i,title:c[1]},{onConflict:"user_id,challenge_date,challenge_index"})}catch(e){console.warn("challenge_completions table not ready yet",e)}}
 bumpDaily(i,0);toast("✅ Completed · تکمیل شد");render()}
function dailyRows(){const p=dailyProg(),meta=dailyMeta();return todaysChallenges().map((c,i)=>{const n=Math.min(p[i]||0,c[3]),done=n>=c[3];
 return `<div class="match dailyRow${done?" done":""}"><div class="row between"><b>${c[0]} ${c[1]}</b><span class="statusPill ${done?"done":"pending"}">${done?"Completed · تکمیل شد":"Pending · در انتظار"}</span></div>
 <p class="muted small">${c[2]}</p><div class="pollBar"><div class="pollFill" style="width:${Math.round(n/c[3]*100)}%"></div></div>
 <p class="small muted">${n} / ${c[3]} ${c[4]}${done&&meta[i]?" · 📅 "+new Date(meta[i].completedAt).toLocaleString("fa-IR"):""}</p>
 <div class="row"><button class="btn en" onclick="markDailyCompleted(${i})" ${done?"disabled":""}>✓ Mark as Completed</button>
 ${!done?`<button class="btn2" onclick="bumpDaily(${i},1)">+1 انجام شد</button>`:""}${n&&!done?`<button class="btn2" onclick="bumpDaily(${i},-1)">−1</button>`:""}</div></div>`}).join("")}
function showDaily(){showPanel(`<h2 class="en">🎯 Daily Challenge <span class="muted small">· چالش روزانه</span></h2>
 <p class="muted">سه چالش تازه هر روز؛ بعد از انجام واقعی، خودت <b>Mark as Completed</b> بزن. وضعیت هر بازیکن جداست. بدون جایزه و سکه. 🔥 ${dailyStreak()} روز پیاپی</p>${dailyRows()}
 <p class="muted small">New challenges at midnight · چالش‌های فردا نیمه‌شب عوض می‌شوند.</p>`)}
function challengesPage(){return `<section class="card"><h2 class="en">🎯 Daily Challenges <span class="muted small">· چالش‌های روزانه</span></h2>
 <p class="muted">${me()?"وضعیت اختصاصی تو؛ انجامش بده و Completed بزن.":"برای ثبت چالش اول وارد شو."} بدون جایزه، سکه یا پرداخت. 🔥 ${dailyStreak()} روز پیاپی · ${dailyDoneCount()}/3 کامل</p>
 ${me()?dailyRows():`<button class="btn" onclick="go('auth')">Login / Register · ورود / ثبت‌نام</button>`}</section>`}
/* --- Leaderboard: real approved stats, Console/PC/All --- */
function playerStats(id){const s=db.scores.filter(x=>x.userId===id&&x.approved);
 const kills=s.reduce((a,x)=>a+ +x.kills,0),assists=s.reduce((a,x)=>a+ +x.assists,0),deaths=s.reduce((a,x)=>a+ +x.deaths,0),wins=s.filter(x=>+x.rankPoints>=50).length;
 return{matches:s.length,wins,kills,assists,deaths,kd:deaths?(kills/deaths).toFixed(2):String(kills),wr:s.length?Math.round(wins/s.length*100)+"%":"—",score:scoreOf(id)}}
function board(){const rows=db.users.filter(u=>boardFilter==="all"||groupOf(u)===boardFilter)
 .map(u=>({u,st:playerStats(u.id)})).sort((a,b)=>b.st.score-a.st.score||b.st.wins-a.st.wins);
 return `<section class="card"><h2 class="en">🏆 Leaderboard <span class="muted small">· لیدربورد</span></h2>
 <div class="seg" role="group" aria-label="Leaderboard filter">${[["console","🎮 Console"],["pc","🖥️ PC"],["all","🌍 All Players"]].map(([k,t])=>`<button class="${boardFilter===k?"btn":"btn2"} en" onclick="boardFilter='${k}';render()">${t}</button>`).join("")}</div>
 ${rows.length?`<div class="lbWrap"><table class="lb en"><thead><tr><th>Rank</th><th>Username</th><th>Platform</th><th>Matches</th><th>Kills</th><th>Assists</th><th>Wins</th><th>K/D</th><th>Win Rate</th><th>Score</th></tr></thead>
 <tbody>${rows.map(({u,st},i)=>`<tr><td>${["🥇","🥈","🥉"][i]||i+1}</td><td><b>${esc(u.displayName)}</b></td><td>${esc(u.platform)}</td><td>${st.matches}</td><td>${st.kills}</td><td>${st.assists}</td><td>${st.wins}</td><td>${st.kd}</td><td>${st.wr}</td><td><b>${st.score} ⭐</b></td></tr>`).join("")}</tbody></table></div>`
 :'<p class="muted">No real results yet — آمار واقعی هنوز ثبت نشده؛ بعد از تایید نتایج مدیر اینجا می‌آید.</p>'}
 <p class="muted small">Real approved results only · فقط نتایج واقعی تاییدشده، بدون آمار آزمایشی.</p></section>
 ${me()?results():""}`}
/* --- Friends --- */
/* Online = heartbeat (every 60s, app.js touchPresence) seen within
   5 min. Future stamps (viewer clock behind server) count only up to
   5 min ahead, so a wrong clock cannot pin someone online forever. */
const isOnline=u=>{if(u.id===meId)return true;
 const t=u.lastSeen?Date.parse(u.lastSeen):NaN;if(!isFinite(t))return false;
 const age=Date.now()-t;return age<5*60*1000&&age>-5*60*1000};
async function removeFriend(id){if(sbReady&&sb){const r=db.friendReqs.find(x=>x.status==="accepted"&&((x.from===meId&&x.to===id)||(x.from===id&&x.to===meId)));
  if(r){const{error}=await sb.from("friend_requests").delete().eq("id",r.id);
   if(!error)return pull();alert("حذف دوست انجام نشد؛ دوباره تلاش کن.");return}}
 db.friendReqs=db.friendReqs.filter(x=>!((x.from===meId&&x.to===id)||(x.from===id&&x.to===meId)));
 const u=me();if(u)u.friends=(u.friends||[]).filter(x=>x!==id);save();render()}
function friendsPage(){if(!me())return `<section class="card"><h2 class="en">👥 Friends</h2><p class="muted">برای دوستان اول وارد شو.</p><button class="btn" onclick="go('auth')">Login / Register</button></section>`;
 const u=me(),incoming=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending"),outgoing=db.friendReqs.filter(r=>r.from===meId&&r.status==="pending");
 const friendIds=[...new Set([...(u.friends||[]),...db.friendReqs.filter(r=>r.status==="accepted"&&(r.from===meId||r.to===meId)).map(r=>r.from===meId?r.to:r.from)])];
 const row=(x,actions)=>`<div class="friendRow"><span class="row"><img class="avatar" style="width:46px;height:46px" src="${safeImg(x.photo)}" alt=""><span><b>${esc(x.displayName)}</b><br><span class="muted small">${esc(x.platform)} · ${scoreOf(x.id)} ⭐</span> <span class="statusPill ${isOnline(x)?"online":"offline"}">${isOnline(x)?"🟢 Online":"⚪ Offline"}</span></span></span><span class="row">${actions}</span></div>`;
 return `<section class="card"><h2 class="en">👥 Friends <span class="muted small">· دوستان</span></h2>
 <label>Search username / display name · جستجوی بازیکن</label><input id="fq" placeholder="🔎 Username…" oninput="renderFriendSearch()"><div id="flist"></div></section>
 <section class="card"><h2 class="en">📩 Requests · درخواست‌ها</h2>
 ${incoming.map(r=>{const x=db.users.find(y=>y.id===r.from);return x?row(x,`<button class="btn2" onclick="friendAnswer('${r.id}',true)">Accept · قبول</button><button class="btn2" onclick="friendAnswer('${r.id}',false)">Reject · رد</button>`):""}).join("")||'<p class="muted">درخواست تازه‌ای نیست.</p>'}
 ${outgoing.map(r=>{const x=db.users.find(y=>y.id===r.to);return x?row(x,'<span class="statusPill pending">Pending · منتظر پاسخ</span>'):""}).join("")}</section>
 <section class="card"><h2 class="en">⭐ My Friends · دوستان من (${friendIds.length})</h2>
 ${friendIds.map(id=>{const x=db.users.find(y=>y.id===id);return x?row(x,`<button class="btn2" onclick="showPlayer('${x.id}')">Profile</button><button class="btn2" onclick="removeFriend('${x.id}')">Remove · حذف</button>`):""}).join("")||'<p class="muted">هنوز دوستی نداری؛ از بالا جستجو کن.</p>'}</section>`}
function renderFriendSearch(){const q=($("#fq")?.value||"").trim().toLowerCase(),el=$("#flist");if(!el)return;
 const list=db.users.filter(x=>x.id!==meId&&(!q||(x.displayName+" "+x.platform+" "+(x.pubgId||"")).toLowerCase().includes(q))).slice(0,20);
 el.innerHTML=list.map(x=>{const pending=db.friendReqs.some(r=>r.from===meId&&r.to===x.id&&r.status==="pending");
  const isF=(me().friends||[]).includes(x.id);
  return `<div class="friendRow"><span class="row"><img class="avatar" style="width:46px;height:46px" src="${safeImg(x.photo)}" alt=""><span><b>${esc(x.displayName)}</b><br><span class="muted small">${esc(x.platform)} · ${scoreOf(x.id)} ⭐</span></span></span>
  ${isF?'<span class="statusPill done">Friend · دوست</span>':pending?'<span class="statusPill pending">Pending</span>':`<button class="btn2" onclick="friendReq('${x.id}')">Add Friend · درخواست دوستی</button>`}</div>`}).join("")||'<p class="muted">بازیکنی پیدا نشد.</p>'}
/* --- Squads: leader can remove members, status + member platforms --- */
async function removeSquadMember(squadId,userId){if(sbReady&&sb){const{error}=await sb.from("squad_members").delete().eq("squad_id",squadId).eq("user_id",userId);
  if(!error)return pull();alert("حذف عضو انجام نشد؛ فقط لیدر اسکواد می‌تواند عضو حذف کند.");return}
 const s=db.squads.find(x=>x.id===squadId);if(s)s.members=s.members.filter(id=>id!==userId);save();render()}
const _squadsSpec=squads;squads=function(){const mine=db.squads.filter(s=>me()&&s.members.includes(meId));
 const extra=mine.length?`<section class="card"><h2 class="en">🛡️ My Squad Status · وضعیت اسکواد من</h2>${mine.map(s=>`<h3>${esc(s.name)} <span class="pill">${s.members.length}/6 · ${s.members.length>=6?"Full · پر":"Recruiting · عضو می‌گیرد"}</span></h3>
 ${s.members.map(id=>{const x=db.users.find(y=>y.id===id);return x?`<div class="friendRow"><span><b>${esc(x.displayName)}</b> <span class="muted small">${esc(x.platform)}${s.leader===id?" · 👑 Leader":""}</span></span>${s.leader===meId&&id!==meId?`<button class="btn2" onclick="removeSquadMember('${s.id}','${id}')">Remove · حذف عضو</button>`:""}</div>`:""}).join("")}`).join("")}</section>`:"";
 return extra+_squadsSpec()};
/* --- Profile: bio, stats, challenges, squad, friends --- */
const _profileSpec=profile;profile=function(){const u=me();if(!u)return auth();const st=playerStats(u.id);
 const bio=localStorage.getItem("pubgBio:"+meId)||u.bio||"";
 const mySquads=db.squads.filter(s=>s.members.includes(meId));
 return _profileSpec()+`<section class="card"><h2 class="en">👤 Player Profile · پروفایل بازیکن</h2>
 <p><b>${esc(u.displayName)}</b> · ${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")} <span class="statusPill online">🟢 Online</span></p>
 <label>Bio · درباره من</label><textarea id="pBio" rows="2" placeholder="Bio…">${esc(bio)}</textarea>
 <button class="btn2" onclick="saveBio()">Save Bio · ذخیره</button>
 <div class="lobbyGrid"><div class="lobbyStat"><b>${st.matches}</b><span>Matches</span></div><div class="lobbyStat"><b>${st.wins}</b><span>Wins</span></div>
 <div class="lobbyStat"><b>${st.kd}</b><span>K/D</span></div><div class="lobbyStat"><b>${st.wr}</b><span>Win Rate</span></div>
 <div class="lobbyStat"><b>${dailyDoneCount()}/3</b><span>Daily Challenges</span></div><div class="lobbyStat"><b>${(u.friends||[]).length}</b><span>Friends</span></div></div>
 <p class="muted">Squad: <b>${mySquads.map(s=>esc(s.name)).join("، ")||"—"}</b></p>
 <div class="row"><button class="btn" onclick="go('challenges')">🎯 Daily Challenges</button><button class="btn2" onclick="go('friends')">👥 Friends</button><button class="btn2" onclick="go('squads')">🛡️ Squads</button></div></section>`};
async function saveBio(){const v=($("#pBio")?.value||"").trim().slice(0,300);
 localStorage.setItem("pubgBio:"+meId,v);
 if(sbReady&&sb){const{error}=await sb.from("profiles").update({bio:v}).eq("id",meId);
  if(error){toast("Bio روی همین گوشی ذخیره شد؛ اشتراکش بعد از فعال‌سازی دیتابیس انجام می‌شود");return}
  const u=me();if(u)u.bio=v}
 toast("✅ Bio saved · ذخیره شد")}
/* --- Auth: English UI, same IDs/backend (username+password, hashed by Supabase Auth) --- */
function auth(){const d=typeof authDraft==="function"?authDraft():{},reg=authMode!=="login";
 return `<section class="card"><h2 class="en">${reg?"📝 Register":"🔐 Login"} <span class="muted small">· ${reg?"ثبت‌نام":"ورود"}</span></h2>
 <p class="muted">Login is one username + one password; recovery email is optional, only for a forgotten password. ورود فقط یک یوزرنیم و یک رمز؛ با تاگل بین ثبت‌نام و ورود جابه‌جا شو.</p>
 <div class="seg" role="group" aria-label="Register or Login"><button type="button" class="${reg?"btn":"btn2"}" onclick="setAuthMode('register')">Register · ثبت‌نام</button><button type="button" class="${reg?"btn2":"btn"}" onclick="setAuthMode('login')">Login · ورود</button></div>
 <form id="authForm" onsubmit="event.preventDefault();authSubmit()">
 <label>Username · یوزرنیم</label><input id="authUser" autocomplete="username" value="${esc(d.authUser||d.suUser||d.liUser||"")}"><label>Password · رمز عبور</label><input id="authPass" type="password" autocomplete="${reg?"new-password":"current-password"}" minlength="8" maxlength="128">
 ${reg?`<label>Confirm password · تأیید رمز عبور</label><input id="authPassConfirm" type="password" autocomplete="new-password" maxlength="128" aria-label="Confirm password · تأیید رمز عبور"><label>Display name · اسم نمایشی / اسم بازی</label><input id="suName" value="${esc(d.suName||"")}"><label>Platform · پلتفرم</label><select id="suPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${d.suPlatform===p?"selected":""}>${p}</option>`).join("")}</select>
 <label>PUBG ID</label><input id="suPubg" value="${esc(d.suPubg||"")}"><label>Avatar · عکس پروفایل</label><input id="suPhoto" type="file" accept="image/*">`:""}
 <button type="submit" class="btn en">${reg?"Create Account · ساخت حساب":"Login · ورود"}</button></form><p id="authErr" class="err"></p></section>`}
/* --- render router for spec views --- */
function render(){nav();const v=view==="register"&&me()?"modes":view;heroFor(v);
 const hj=$("#heroJoinBtn");if(hj){hj.style.display=(view==="home"||view==="modes"||view==="tour")?"":"none";hj.textContent=me()?"Join Tournament · شرکت در تورنمنت":"Register · ثبت‌نام"}
 const app=$("#app");
 app.innerHTML=view==="home"?home():view==="maps"?mapsPage():view==="modes"||view==="tour"?modesPage():
  view==="challenges"?challengesPage():view==="board"?board():view==="squads"?squads():
  view==="friends"||view==="players"?friendsPage():view==="profile"?profile():
  view==="register"?(me()?modesPage():auth()):view==="results"?results():auth();
 if(view==="friends"||view==="players")renderFriendSearch();
 syncTop();syncTabs();syncDaily();syncMock();
 const dbtn=$("#dailyBtn span");if(dbtn)dbtn.textContent="Daily Challenge"}
render();
