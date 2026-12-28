/* Exact screens layer — copied from user's reference image.
   Old graphics layers (advanced.css/spec.css/screens.*) deleted.
   Backend logic in app.js/advanced.js/spec.js untouched. */
function heroFor(){}
const NAV5=[["home","🏠","خانه"],["board","🏆","لیدربورد"],["maps","🎮","کاستوم‌ها"],["friends","👥","دوستان"],["settings","⚙️","تنظیمات"]];
function nav(){const cur={tour:"maps",modes:"maps",challenges:"home",squads:"friends",players:"friends",register:"settings",auth:"settings",profile:"settings",results:"board"}[view]||view;
 const EN={home:"Home",board:"Leaderboard",maps:"Customs",friends:"Friends",settings:"Settings"};
 $("#nav").innerHTML=NAV5.map(([v,i,t])=>{const lbl=langPref()==="en"?EN[v]:t;return `<button type="button" data-view="${v}" aria-label="${lbl}" ${cur===v?'aria-current="page"':""} class="${cur===v?"on":""}" onclick="go('${v}')"><span class="ic">${i}</span>${lbl}</button>`}).join("")}
const _goExact=go;go=function(v){if(v==="settings"&&view!=="settings"&&!me())authMode="login";_goExact(v)};
function head(t){return `<div class="scrHead"><button type="button" class="back" onclick="go('home')" aria-label="بازگشت">←</button><h2>${t}</h2><span class="sp"></span></div>`}
function platToggle(){return `<div class="plat" role="group" aria-label="Console / PC">
 <button type="button" class="${platformFilter==="console"?"on":""}" onclick="platformFilter='console';render()">🎮<span>Console<small>Console / PC</small></span></button>
 <button type="button" class="${platformFilter==="pc"?"on":""}" onclick="platformFilter='pc';render()">🖥️<span>PC<small>Console / PC</small></span></button></div>`}
function cdText(){const c=countdown();if(c.length<4)return"شروع شده";return c.map(x=>String(x[0]).padStart(2,"0")).join(" : ")}
function dailyMapCards(){const p=dailyProg();return todaysChallenges().map((c,i)=>{const m=MAPDATA[i%3],n=Math.min(p[i]||0,c[3]);
 return `<button type="button" class="mapCard ${i===0?"first":""}" onclick="go('challenges')"><img src="${m[1]}" alt="${m[0]}"><b>${m[0]}</b><span class="prog">تکمیل شده ${n}/${c[3]}</span></button>`}).join("")}

function home(){const left=3-dailyDoneCount();return `
 <div class="topRow"><span class="helmet">🪖</span>
  <div class="logo"><b>PUBG</b><small>BATTLEGROUNDS</small></div>
  <button type="button" class="dailyPill" onclick="go('challenges')">📅 چالش‌های روزانه${left?`<span class="n">${left}</span>`:""}</button>
  <button type="button" class="bell" onclick="showNotifs()" aria-label="اعلان‌ها">🔔</button></div>
 ${platToggle()}
 <section class="hero" style="background-image:url(art/hero.jpg)">
  <h1>تورنمنت پابجی<span class="g">کنسول و PC</span></h1>
  <p class="sub">رقابت تیمی در نقشه‌های کلاسیک<br>بدون محدودیت، با جوایز ویژه رتبه‌بندی<br>بدون جایزه — فقط برای تفریح و افتخار</p>
  <div class="heroBot"><div class="cd"><small>⏳ زمان باقی‌مانده</small><b id="cdNum">${cdText()}</b><span>ثانیه&nbsp;&nbsp;دقیقه&nbsp;&nbsp;ساعت&nbsp;&nbsp;روز</span></div>
  <button type="button" class="goldBtn" onclick="go('tour')">مشاهده قوانین و ثبت‌نام</button></div>
 </section>
 <div class="secHead"><h2>🔥 چالش‌های روزانه</h2><button type="button" onclick="go('challenges')">مشاهده همه ‹</button></div>
 <div class="mapCards">${dailyMapCards()}</div>
 <div class="secHead"><h2>🗳️ نظرسنجی: کاستوم بعدی چی باشه؟</h2></div>
 <section class="card">${["Deathmatch","Instate Battle Royale","Battle Royale"].map(o=>{const vals=Object.values(db.votes),n=vals.filter(x=>x===o).length,pc=vals.length?Math.round(n/vals.length*100):0;
  return `<div class="pollOpt"><div class="row between"><button type="button" class="miniBtn ${me()&&db.votes[meId]===o?"gold":""}" onclick="vote('${o}')">${o}${me()&&db.votes[meId]===o?" ✓":""}</button><span class="small muted">${n} رأی · ${pc}%</span></div><div class="pollBar"><div class="pollFill" style="width:${pc}%"></div></div></div>`}).join("")}</section>`}

function tour(){const s=db.settings||{},d=s.start?new Date(s.start):null;
 const cap=m=>m==="battle"?Number(s.battleCap||32):MODES[m].cap;
 return `${head("جزئیات تورنمنت")}
 <section class="hero" style="background-image:url(art/mode-battle.jpg);min-height:250px">
  <h1>تورنمنت پابجی<span class="g">کنسول و PC</span></h1></section>
 <div class="info3"><div><small>نوع مسابقه</small><b>اسکواد</b></div>
  <div><small>ساعت شروع</small><b>${d?d.toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"}):"—"}</b></div>
  <div><small>تاریخ برگزاری</small><b>${d?d.toLocaleDateString("fa-IR"):"به‌زودی"}</b></div></div>
 <section class="card"><h3 style="color:var(--gold)">🏆 قوانین مسابقه</h3>
  <ul class="rules"><li>استفاده از سرور رسمی</li><li>عدم تقلب و استفاده از باگ</li><li>حداکثر ۴ نفر در هر تیم</li><li>کنسول و PC جدا هستن</li><li>بدون جایزه؛ فقط برای تفریح و رتبه</li></ul>
  <p class="muted small">🗺️ مپ انتخابی مدیر: <b>${esc(s.map||"هنوز انتخاب نشده")}</b></p></section>
 ${platToggle()}
 ${Object.entries(MODES).map(([k,m])=>{const regs=db.regs.filter(r=>r.mode===k&&r.platformGroup===platformFilter),people=regs.reduce((a,r)=>a+r.size,0);
  return `<section class="modeCard"><div class="mh" style="background-image:url(${MODEIMG[k]})"><h3>${m.name}</h3></div><div class="mb">
  <p class="muted small">${m.desc} · ثبت‌شده ${people} از ${cap(k)} نفر</p>
  <div class="bar"><i style="width:${Math.min(100,people/cap(k)*100)}%"></i></div>
  <label>تعداد نفر</label><select class="plain" id="size-${k}"><option value="1">سولو</option><option value="2">دوئو</option><option value="4">اسکواد</option></select>
  ${me()&&regs.some(r=>r.userId===meId)?`<button type="button" class="goldBtn wide" onclick="document.getElementById('mapVote')?.scrollIntoView({behavior:'smooth'})">✅ ثبت‌نام شدی — حالا جداگانه درخواست مپ بده 🗺️</button>`
  :`<button type="button" class="goldBtn wide" ${people>=cap(k)?"disabled":""} onclick="registerMode('${k}')">مرحله ۱: ثبت‌نام در تورنمنت 👑</button>`}
  <p class="muted small" style="margin-top:9px">👥 ${regs.map(r=>esc(db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن")+" ("+r.size+")").join("، ")||"هنوز کسی ثبت‌نام نکرده"}</p>
  </div></section>`}).join("")}
 ${mapVoteSection()}`}

/* Step 2 (separate from tournament registration): one map request.
   Only players already registered in a mode may vote for its maps;
   the manager picks the most-requested map. */
function mapVoteTally(){const t={};
 db.users.forEach(u=>{const r=u.mapReq;if(!r?.map||!r?.mode)return;
  if(!db.regs.some(x=>x.userId===u.id&&x.mode===r.mode))return; /* only registered players count */
  const k=r.mode+"|"+r.map;t[k]=(t[k]||0)+1});
 return Object.entries(t).map(([k,n])=>{const[mode,map]=k.split("|");return{mode,map,n}}).sort((a,b)=>b.n-a.n)}
function mapVoteSection(){const lead=mapVoteTally()[0];
 const leadHTML=lead?`<p class="leadMap">🏆 تا الان بیشترین درخواست: <b>${esc(lead.map)}</b> (${esc(MODES[lead.mode]?.name||lead.mode)}) · ${lead.n} رأی — مدیر همین مپِ پررأی رو انتخاب می‌کنه.</p>`:'<p class="muted small">هنوز درخواست مپی ثبت نشده.</p>';
 if(!me())return `<section class="card mapVote" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">اول وارد شو و در تورنمنت ثبت‌نام کن؛ بعدش اینجا جداگانه برای مپ درخواست می‌دی.</p>${leadHTML}
  <button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const myModes=[...new Set(db.regs.filter(r=>r.userId===meId&&r.platformGroup===platformFilter).map(r=>r.mode))];
 if(!myModes.length)return `<section class="card mapVote locked" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">🔒 اول بالا در تورنمنت ثبت‌نام کن؛ وقتی ثبت‌نامت تموم شد، درخواست مپ اینجا جداگانه باز می‌شه.</p>${leadHTML}</section>`;
 const tally={};mapVoteTally().forEach(x=>tally[x.mode+"|"+x.map]=x.n);
 return `<section class="card mapVote" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">ثبت‌نامت انجام شد ✅ حالا جداگانه <b>یک</b> درخواست مپ بده. هر بازیکن فقط یک رأی داره؛ روی مپ دیگه بزنی رأیت عوض می‌شه، روی همون مپ دوباره بزنی رأیت پس گرفته می‌شه. مدیر مپی که بیشترین درخواست رو داره انتخاب می‌کنه.</p>
  ${me().mapReq?`<p class="leadMap">درخواست فعلی تو: <b>${esc(me().mapReq.map)}</b> (${esc(MODES[me().mapReq.mode]?.name||me().mapReq.mode)}) ✓</p>`:""}
  ${myModes.map(k=>`<h4 class="mapVoteMode">${esc(MODES[k].name)}</h4><div class="chips">${MODES[k].maps.map(mp=>{const n=tally[k+"|"+mp]||0,sel=me().mapReq?.mode===k&&me().mapReq?.map===mp;
   return `<button type="button" class="chip ${sel?"sel":""}" aria-pressed="${sel}" onclick="mapReq('${k}','${mp}')">${mp}${sel?" ✓":""}${n?` <span class="voteN">${n} رأی</span>`:""}</button>`}).join("")}</div>`).join("")}
  ${leadHTML}</section>`}

function auth(showHead=true,inSettings=false){const d=authDraft(),reg=authMode!=="login";const F=(ic,inner)=>`<div class="field"><span class="ic">${ic}</span>${inner}</div>`;
 return `${showHead?head(reg?"ثبت‌نام در تورنمنت":"ورود به حساب"):""}
 ${inSettings?"":`<div class="trophy"><div class="cup">🏆</div><p>${reg?"برای ثبت‌نام اطلاعات خود را وارد کنید":"خوش برگشتی؛ یوزرنیم و رمزت رو بزن"}</p></div>`}
 <div class="seg" role="group" aria-label="ثبت‌نام یا ورود">
  <button type="button" class="${reg?"on":""}" aria-pressed="${reg}" onclick="setAuthMode('register')">📝 ثبت‌نام</button>
  <button type="button" class="${reg?"":"on"}" aria-pressed="${!reg}" onclick="setAuthMode('login')">🔐 ورود</button></div>
 <form id="authForm" onsubmit="event.preventDefault();authSubmit()">
  ${F("👤",`<input id="authUser" autocomplete="username" placeholder="یوزرنیم (خصوصی)" value="${esc(d.authUser||d.suUser||d.liUser||"")}">`)}
  ${F("🔑",`<input id="authPass" type="password" autocomplete="${reg?"new-password":"current-password"}" placeholder="رمز عبور">`)}
  ${reg?`${F("🆔",`<input id="suPubg" placeholder="آیدی بازی (PUBG ID)" value="${esc(d.suPubg||"")}">`)}
  ${F("🎮",`<input id="suName" placeholder="اسم نمایشی / اسم بازی" value="${esc(d.suName||"")}">`)}
  ${F("🕹️",`<select id="suPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${d.suPlatform===p?"selected":""}>${p}</option>`).join("")}</select>`)}
  ${F("📷",`<input id="suPhoto" type="file" accept="image/*" aria-label="عکس پروفایل">`)}`:""}
  <button type="submit" class="goldBtn wide">${reg?"ثبت‌نام ✈️":"ورود 🔐"}</button></form>
 <p id="authErr" class="err"></p>
 ${inSettings?"":'<button type="button" class="backLink" onclick="go(\'home\')">بازگشت به صفحه قبل ←</button>'}`}

let lbTab="all";
function board(){const rows=db.users.filter(u=>lbTab==="all"||groupOf(u)===lbTab).map(u=>({u,st:playerStats(u.id)})).sort((a,b)=>b.st.score-a.st.score);
 return `${head("لیدربورد")}
 <div class="seg">${[["pc","PC"],["console","کنسول"],["all","عمومی"]].map(([k,t])=>`<button type="button" class="${lbTab===k?"on":""}" onclick="lbTab='${k}';render()">${t}</button>`).join("")}</div>
 <div class="lbHead"><span>امتیاز</span><span>نام بازیکن</span><span style="text-align:center">رتبه</span></div>
 ${rows.length?rows.map(({u,st},i)=>`<div class="lbRow"><span class="score">${st.score}</span>
  <span class="person"><img class="avatar" src="${u.photo||"bg.webp"}" alt=""><span><b>${esc(u.displayName)}</b><small>${esc(u.platform)} · ${st.matches} بازی · K/D ${st.kd}</small></span></span>
  <span class="rank">${i===0?"👑":i+1}</span></div>`).join(""):'<p class="muted" style="text-align:center;padding:22px">هنوز امتیازی ثبت نشده.</p>'}
 ${me()?results():""}`}

function results(){const rows=db.scores.filter(x=>x.approved);return `
 ${me()?`<section class="card" style="margin-top:14px"><h3>📊 ثبت نتیجه خودم</h3><p class="muted small">کیل و اسیست رو خودت بنویس؛ عکس نتیجه اختیاریه ولی حتماً بفرست.</p>
 <label>کیل</label><input class="plain" id="kills" type="number" min="0" value="0">
 <label>اسیست</label><input class="plain" id="assists" type="number" min="0" value="0">
 <label>مرگ</label><input class="plain" id="deaths" type="number" min="0" value="0">
 <label>رتبه نهایی</label><select class="plain" id="rankPoints"><option value="50">رتبه ۱ (+۵۰)</option><option value="35">رتبه ۲ (+۳۵)</option><option value="25">رتبه ۳ (+۲۵)</option><option value="15">رتبه ۴ تا ۱۰ (+۱۵)</option><option value="5" selected>رتبه ۱۱ به بعد (+۵)</option></select>
 <label>عکس نتیجه (اختیاری، ولی حتماً بفرستید)</label><input class="plain" id="shot" type="file" accept="image/*">
 <button type="button" class="goldBtn wide" onclick="submitScore()">ارسال برای مدیر</button></section>`:""}
 <section class="card"><h3>نتایج تاییدشده</h3>${rows.length?rows.map(x=>`<div class="chRow"><span><b>${esc(db.users.find(u=>u.id===x.userId)?.displayName||"بازیکن")}</b><br><span class="muted small">کیل ${x.kills} · اسیست ${x.assists} · مرگ ${x.deaths}</span></span><b style="color:var(--gold)">${x.kills*10+x.assists*4-x.deaths*2+Number(x.rankPoints||0)}</b></div>`).join(""):'<p class="muted">هنوز نتیجه‌ای ثبت نشده.</p>'}</section>`}

let friendTab="mine";
function friendsPage(){if(!me())return `${head("دوستان")}<section class="card" style="text-align:center"><p class="muted">برای دوستان اول وارد شو.</p><br><button type="button" class="goldBtn" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending");
 return `${head("دوستان")}
 <div class="seg">${[["online","آنلاین‌ها"],["req","درخواست‌ها"+(inc.length?" ("+inc.length+")":"")],["mine","دوستان من"]].map(([k,t])=>`<button type="button" class="${friendTab===k?"on":""}" onclick="friendTab='${k}';render()">${t}</button>`).join("")}</div>
 <div class="search"><span>🔍</span><input id="fq" placeholder="جستجو در دوستان..." oninput="renderFriendSearch()"></div>
 <div id="flist"></div>
 <button type="button" class="addFriend" onclick="document.getElementById('fq').focus()">افزودن دوست ⊕</button>
 <div class="secHead"><h2>🛡️ اسکوادها</h2><button type="button" onclick="go('squads')">مشاهده ‹</button></div>`}
function renderFriendSearch(){const el=$("#flist");if(!el)return;const q=($("#fq")?.value||"").trim().toLowerCase();
 let list;
 if(friendTab==="req"){el.innerHTML=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending").map(r=>{const u=db.users.find(x=>x.id===r.from);if(!u)return"";
   return `<div class="lbRow" style="grid-template-columns:1fr auto"><span class="person"><img class="avatar" src="${u.photo||"bg.webp"}"><span><b>${esc(u.displayName)}</b><small>درخواست دوستی</small></span></span>
   <span><button type="button" class="miniBtn gold" onclick="friendAnswer('${r.id}',true)">قبول</button> <button type="button" class="miniBtn" onclick="friendAnswer('${r.id}',false)">رد</button></span></div>`}).join("")||'<p class="muted" style="text-align:center;padding:16px">درخواستی نیست.</p>';return}
 list=db.users.filter(u=>u.id!==meId&&u.displayName.toLowerCase().includes(q));
 if(friendTab==="mine"&&!q)list=list.filter(u=>(me().friends||[]).includes(u.id));
 if(friendTab==="online")list=list.filter(u=>isOnline(u));
 el.innerHTML=list.map(u=>{const isF=(me().friends||[]).includes(u.id);
  return `<div class="lbRow" style="grid-template-columns:1fr auto"><span class="person"><img class="avatar" src="${u.photo||"bg.webp"}"><span class="dot ${isOnline(u)?"":"off"}"></span>
  <span onclick="showPlayer('${u.id}')"><b>${esc(u.displayName)}</b><small>${isOnline(u)?"آنلاین":esc(u.platform)}</small></span></span>
  ${isF?`<button type="button" class="chatBtn" onclick="toast('💬 ${esc(u.displayName)}')">💬</button>`:`<button type="button" class="miniBtn gold" onclick="friendReq('${u.id}')">درخواست دوستی</button>`}</div>`}).join("")
  ||'<p class="muted" style="text-align:center;padding:16px">بازیکنی پیدا نشد؛ اسمش رو جستجو کن.</p>'}

function squads(){const mine=db.squads.find(s=>s.members.includes(meId));
 return `${head("اسکواد")}
 <section class="emblem"><div class="wings">🦅</div><h2>${mine?esc(mine.name):"PUBG"}</h2><p class="clan">${mine?"Clan of Legends":"هنوز اسکوادی نداری"}</p>
  <div class="stat3"><div><b>${mine?mine.members.length+"/4":"—"}</b><span>اعضا</span></div>
  <div><b>${db.squads.length}</b><span>کل اسکوادها</span></div>
  <div><b>${mine?"#"+(db.squads.indexOf(mine)+1):"—"}</b><span>رتبه کلن</span></div></div>
  ${mine?`<button type="button" class="goldBtn wide" onclick="toast('${mine.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}')">مشاهده اعضا</button>
  <p class="muted small" style="margin-top:9px">کد گروه: <b>${esc(mine.code)}</b></p>`:""}
  <p class="muted small" style="margin-top:10px">قدرت ما در اتحاد است.</p></section>
 <div class="search"><span>🔍</span><input id="sqQ" placeholder="جستجوی اسم اسکواد" oninput="filterSquads()"></div>
 ${db.squads.map(s=>`<section class="card sqCard" data-name="${esc(s.name.toLowerCase())}">
  <div class="person"><img class="avatar" src="${s.logo||"bg.webp"}"><span><b>${esc(s.name)}</b><small>${s.members.length}/4 عضو · ${s.members.length>=4?"پر":"در حال جذب"}</small></span></div>
  <p class="muted small" style="margin:8px 0">${s.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}</p>
  ${me()&&!s.members.includes(meId)?`<button type="button" class="miniBtn gold" ${s.members.length>=4?"disabled":""} onclick="squadJoinReq('${s.id}')">درخواست عضویت</button>`:""}</section>`).join("")||'<p class="muted" style="text-align:center">هنوز اسکوادی ساخته نشده.</p>'}
 ${me()?`<section class="card"><h3>ساخت اسکواد خودم</h3><input class="plain" id="sqName" placeholder="اسم اسکواد">
  <label>لوگو/عکس اسکواد</label><input class="plain" id="sqLogo" type="file" accept="image/*">
  <button type="button" class="goldBtn wide" onclick="createSquad()">ساخت اسکواد</button>
  <h3 style="margin-top:16px">عضویت با کد گروه</h3><input class="plain" id="joinCode" placeholder="کد گروه">
  <button type="button" class="miniBtn gold" onclick="joinByCode()">عضویت با کد</button>
  <h3 style="margin-top:16px">اسکواد نداری؟</h3><p class="muted small">درخواست بده تا در تیم ناقص قرار بگیری.</p>
  <button type="button" class="miniBtn gold" onclick="teamFind()">درخواست پیدا کردن تیم</button>
  ${db.teamFinder.filter(t=>t.userId===meId).map(t=>`<p class="small" style="margin-top:8px">وضعیت: ${esc(t.status)} ${t.squadId&&/پیشنهاد|منتظر/.test(t.status)?`<button type="button" class="miniBtn gold" onclick="teamAnswer('${t.id}',true)">قبول تیم</button> <button type="button" class="miniBtn" onclick="teamAnswer('${t.id}',false)">رد</button>`:""}</p>`).join("")}
 </section>`:'<section class="card">برای ساخت اسکواد وارد شو.</section>'}`}

function challengesPage(){const p=dailyProg(),done=dailyDoneCount();
 return `${head("چالش‌های روزانه")}
 <section class="card"><div class="calCard"><span class="cal">📅</span><div>
  <h3>چالش امروز</h3><p class="muted small">۳ چالش پابجی (بدون جایزه)<br>خودت انجامش بده و Completed بزن.</p></div></div>
  <div class="bar"><i style="width:${done/3*100}%"></i></div><p class="small muted">${done} / 3 · 🔥 ${dailyStreak()} روز پیاپی</p>
  <button type="button" class="goldBtn" style="margin-top:8px" onclick="go('tour')">شروع چالش ▶</button></section>
 <div class="secHead"><h2>چالش‌های امروز</h2></div>
 <section class="card">${todaysChallenges().map((c,i)=>{const n=Math.min(p[i]||0,c[3]),isDone=n>=c[3];
  return `<div class="chRow"><span>${isDone?'<span class="ck">✓</span>':c[0]} <b>${c[1]}</b><br><span class="muted small">${c[2]} · ${n}/${c[3]} ${c[4]}</span></span>
  ${me()?(isDone?'<span class="ck">تکمیل شد</span>':`<button type="button" class="miniBtn gold" onclick="markDailyCompleted(${i})">Mark as Completed</button>`):`<button type="button" class="miniBtn gold" onclick="go('auth')">ورود</button>`}</div>`}).join("")}</section>`}
function showDaily(){go("challenges")}

let mapTab="maps";
function mapsPage(){return `${head("کاستوم‌ها")}
 <div class="seg">${[["modes","کاستوم‌ها"],["maps","مپ‌ها"]].map(([k,t])=>`<button type="button" class="${mapTab===k?"on":""}" onclick="mapTab='${k}';render()">${t}</button>`).join("")}</div>
 ${mapTab==="maps"?`<div class="grid6">${MAPDATA.slice(0,9).map((m,i)=>`<button type="button" class="mapCard ${i===0?"first":""}" onclick="showMap('${m[0]}')"><img src="${m[1]}" alt="${m[0]}" loading="lazy"><b>${m[0]}</b><span class="prog">${m[2]}</span></button>`).join("")}</div>
 <div class="secHead"><h2>کاستوم‌های ویژه</h2></div>
 <div class="modeNeon"><button type="button" class="c1" onclick="go('tour')"><span class="ic">🪖</span>Classic</button>
 <button type="button" class="c2" onclick="go('tour')"><span class="ic">🎯</span>Arcade</button>
 <button type="button" class="c3" onclick="go('tour')"><span class="ic">🏆</span>Arena</button></div>`
 :modesPage()}`}
function modesPage(){const pref=me()?localStorage.getItem("pubgModePref:"+meId)||"":"";
 return `<div class="modeNeon" style="margin-bottom:13px">${[["solo","👤","Solo"],["duo","👥","Duo"],["squad","🛡️","Squad"]].map(([k,i,t],j)=>`<button type="button" class="c${j+1}" onclick="pickModePref('${k}')"><span class="ic">${i}</span>${t}${pref===k?" ✓":""}</button>`).join("")}</div>
 <div class="chips">${["tpp","fpp","ranked","casual"].map(k=>`<button type="button" class="chip ${pref===k?"sel":""}" onclick="pickModePref('${k}')">${k.toUpperCase()}${pref===k?" ✓":""}</button>`).join("")}</div>
 ${Object.entries(MODES).map(([k,m])=>`<section class="modeCard"><div class="mh" style="background-image:url(${MODEIMG[k]})"><h3>${m.name}</h3></div>
 <div class="mb"><p class="muted small">${m.desc} · ${m.maps.length} مپ</p>
 <button type="button" class="goldBtn wide" style="margin-top:10px" onclick="go('tour')">شرکت در ${m.name}</button></div></section>`).join("")}`}

/* ===== Settings: ONE page. Every row is a button that opens its panel
   right under itself on this same page — no duplicate cards, no dead rows.
   Profile and settings are the same single page. ===== */
const SET_T={fa:{settings:"تنظیمات",account:"حساب کاربری",requests:"درخواست‌ها",notif:"اعلان‌ها",theme:"تم برنامه",lang:"زبان برنامه",quality:"کیفیت تصویر",install:"نصب برنامه",support:"پشتیبانی",about:"درباره ما",on:"روشن",off:"خاموش",loggedOut:"وارد نشده‌ای",signedIn:"وارد شده‌ای ✓",themeName:"سفید و نارنجی",high:"بالا",medium:"متوسط",low:"کم",logout:"خروج از حساب"},
en:{settings:"Settings",account:"Account",requests:"Requests",notif:"Notifications",theme:"Theme",lang:"Language",quality:"Image quality",install:"Install app",support:"Support",about:"About",on:"On",off:"Off",loggedOut:"Not signed in",signedIn:"Signed in ✓",themeName:"White & orange",high:"High",medium:"Medium",low:"Low",logout:"Log out"}};
function langPref(){try{return localStorage.getItem("pubg-set-lang")==="en"?"en":"fa"}catch(e){return"fa"}}
function T(){return SET_T[langPref()]}
function qualityPref(){try{return["high","medium","low"].includes(localStorage.getItem("pubg-set-quality"))?localStorage.getItem("pubg-set-quality"):"high"}catch(e){return"high"}}
function applyQuality(){const q=qualityPref();document.body.dataset.quality=q;document.body.classList.remove("q-high","q-medium","q-low");document.body.classList.add("q-"+q)}
let setOpen="account";
function toggleSet(k){setOpen=setOpen===k?"":k;
 document.querySelectorAll(".setItem").forEach(el=>{const open=el.dataset.set===setOpen;
  el.classList.toggle("open",open);
  el.querySelector(".setRow")?.setAttribute("aria-expanded",String(open));
  const panel=el.querySelector(".setPanel");if(panel)panel.hidden=!open});
 if(setOpen==="notif"){try{localStorage.setItem("pubgNotifSeen",String(notifs().length))}catch(e){} if(typeof syncTop==="function")syncTop()}
 if(setOpen)document.getElementById("set-"+setOpen)?.scrollIntoView({block:"nearest",behavior:"smooth"})}
function setNotif(btn){const on=!btn.classList.contains("on");btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));
 localStorage.setItem("pubg-set-notif",on?"1":"0");const v=document.getElementById("setVal-notif");if(v)v.textContent=on?T().on:T().off;
 toast(on?"🔔 "+T().notif+": "+T().on:"🔕 "+T().notif+": "+T().off)}
function setLang(l){localStorage.setItem("pubg-set-lang",l);render();toast(l==="en"?"🌐 Language: English":"🌐 زبان: فارسی")}
function setQuality(q){localStorage.setItem("pubg-set-quality",q);applyQuality();
 document.querySelectorAll("[data-quality]").forEach(b=>{b.classList.toggle("sel",b.dataset.quality===q);b.setAttribute("aria-pressed",String(b.dataset.quality===q))});
 const v=document.getElementById("setVal-quality");if(v)v.textContent=T()[q];
 toast("🖼️ "+T().quality+": "+T()[q])}
function copySiteLink(){const url="https://pubg-tournament-ir.github.io/pubg-tournament-ir/";
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>toast("🔗 لینک سایت کپی شد")).catch(()=>toast(url));else toast(url)}
function setItem(k,ic,title,value,panel){const open=setOpen===k;
 return `<div class="setItem ${open?"open":""}" data-set="${k}" id="set-${k}">
 <button type="button" class="setRow" aria-expanded="${open}" aria-controls="setPanel-${k}" onclick="toggleSet('${k}')">
  <span class="l"><span class="ic">${ic}</span>${title}</span>
  <span class="setVal" id="setVal-${k}">${value}</span><span class="chev" aria-hidden="true">‹</span></button>
 <div class="setPanel" id="setPanel-${k}" ${open?"":"hidden"}>${panel}</div></div>`}
function accountPanel(){const u=me(),en=langPref()==="en";
 if(!u)return `<p class="muted small">${en?"Sign in with one username and one password, or create an account. No Gmail, no phone number.":"با یک یوزرنیم و یک رمز وارد شو، یا حساب بساز. بدون جیمیل و شماره."}</p>${auth(false,true)}`;
 const st=playerStats(u.id);
 return `<div class="accHead"><img class="avatar" style="width:72px;height:72px" src="${u.photo||"bg.webp"}" alt="">
  <span><b>${esc(u.displayName)}</b><small>${rankOf(st.score)[1]} ⭐ · ${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")}</small>
  <small>${en?"Matches":"بازی"} ${st.matches} · ${en?"Wins":"برد"} ${st.wins} · KD ${st.kd} · ${en?"Score":"امتیاز"} ${st.score} · ${en?"Today":"چالش امروز"} ${dailyDoneCount()}/3</small></span></div>
  <label>${en?"Display name":"اسم نمایشی"}</label><input class="plain" id="pName" value="${esc(u.displayName)}">
  <label>${en?"New login username (optional)":"یوزرنیم ورود جدید (اختیاری)"}</label><input class="plain" id="pUser" placeholder="${en?"Only if you want to change it":"فقط اگر می‌خوای عوضش کنی"}">
  <label>${en?"Platform":"پلتفرم"}</label><select class="plain" id="pPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${u.platform===p?"selected":""}>${p}</option>`).join("")}</select>
  <label>PUBG ID</label><input class="plain" id="pPubg" value="${esc(u.pubgId||"")}">
  <label>Bio</label><input class="plain" id="pBio" value="${esc(localStorage.getItem("pubgBio:"+meId)||"")}">
  <label>${en?"New photo":"عکس جدید"}</label><input class="plain" id="pPhoto" type="file" accept="image/*">
  <button type="button" class="goldBtn wide" onclick="saveProfile();saveBio()">${en?"Save":"ذخیره"}</button>`}
function requestsPanel(){const en=langPref()==="en";
 const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending");
 const inv=db.squadReqs.filter(r=>r.userId===meId&&r.status==="invited");
 const sqInc=db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId));
 const row=(name,fn,id)=>`<div class="chRow"><span>${esc(name)}</span><span><button type="button" class="miniBtn gold" onclick="${fn}('${id}',true)">${en?"Accept":"قبول"}</button> <button type="button" class="miniBtn" onclick="${fn}('${id}',false)">${en?"Reject":"رد"}</button></span></div>`;
 const parts=[];
 if(inc.length)parts.push(`<h4>${en?"Friend requests":"درخواست‌های دوستی"}</h4>`+inc.map(r=>row(db.users.find(x=>x.id===r.from)?.displayName||"", "friendAnswer",r.id)).join(""));
 if(inv.length)parts.push(`<h4>${en?"Squad invites":"دعوت‌های اسکواد"}</h4>`+inv.map(r=>row(db.squads.find(s=>s.id===r.squadId)?.name||"","inviteAnswer",r.id)).join(""));
 if(sqInc.length)parts.push(`<h4>${en?"Squad join requests":"درخواست‌های عضویت اسکواد"}</h4>`+sqInc.map(r=>row(db.users.find(x=>x.id===r.userId)?.displayName||"","squadAnswer",r.id)).join(""));
 return parts.join("")||`<p class="muted small">${en?"No requests right now.":"الان درخواستی نیست."}</p>`}
function settingsPage(){const u=me(),t=T(),en=langPref()==="en",q=qualityPref();
 const notifOn=localStorage.getItem("pubg-set-notif")!=="0";
 const reqCount=u?db.friendReqs.filter(r=>r.to===meId&&r.status==="pending").length
   +db.squadReqs.filter(r=>r.userId===meId&&r.status==="invited").length
   +db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId)).length:0;
 const opt=(attrs,label,sel)=>`<button type="button" class="optBtn ${sel?"sel":""}" aria-pressed="${sel}" ${attrs}>${label}${sel?" ✓":""}</button>`;
 return `${head(t.settings)}
 <section class="card settingsCard">
 ${setItem("account","👤",t.account,u?`${esc(u.displayName)} · ${t.signedIn}`:t.loggedOut,accountPanel())}
 ${u?setItem("requests","📩",t.requests,reqCount?String(reqCount):"—",requestsPanel()):""}
 ${setItem("notif","🔔",t.notif,notifOn?t.on:t.off,
   `<div class="row between"><span>${t.notif}</span><button type="button" class="switch ${notifOn?"on":""}" aria-label="${t.notif}" aria-pressed="${notifOn}" onclick="setNotif(this)"></button></div>
    ${notifs().map(([a,b])=>`<div class="chRow"><span><b>${esc(a)}</b><br><span class="muted small">${esc(b)}</span></span></div>`).join("")}`)}
 ${setItem("theme","🎨",t.theme,`<span class="themePill">${t.themeName}</span>`,
   `<div class="chips">${opt(`onclick="localStorage.setItem('pubg-set-theme','white-orange');toast('🎨 ${t.themeName} ✓')"`,`🤍🧡 ${t.themeName}`,true)}</div>
    <p class="muted small">${en?"The site theme stays white and orange.":"تم سایت سفید و نارنجی می‌مونه."}</p>`)}
 ${setItem("lang","🌐",t.lang,en?"English":"فارسی",
   `<div class="chips">${opt(`onclick="setLang('fa')"`,`🇮🇷 فارسی`,!en)}${opt(`onclick="setLang('en')"`,`🇬🇧 English`,en)}</div>
    <p class="muted small">${en?"Menu and settings language changes right away.":"زبان منو و تنظیمات همون لحظه عوض می‌شه."}</p>`)}
 ${setItem("quality","🖼️",t.quality,t[q],
   `<div class="chips">${["high","medium","low"].map(k=>opt(`data-quality="${k}" onclick="setQuality('${k}')"`,t[k],q===k)).join("")}</div>
    <p class="muted small">${en?"Low turns big background photos off for weak internet.":"«کم» عکس‌های بزرگ پس‌زمینه رو خاموش می‌کنه تا با اینترنت ضعیف هم سریع باز بشه."}</p>`)}
 ${setItem("install","📱",t.install,"",
   `<p class="muted small">${en?"Install Pubg console on your phone home screen.":"Pubg console رو روی صفحه اصلی گوشی نصب کن."}</p>
    <button type="button" class="goldBtn wide" onclick="installApp()">${t.install} 📱</button>`)}
 ${setItem("support","🎧",t.support,"",
   `<p class="muted small">${en?"Forgot your password or have a problem? Tell the tournament manager. First check the tournament rules:":"رمزت رو یادت رفته یا مشکلی داری؟ به مدیر تورنمنت بگو. اول قوانین رو ببین:"}</p>
    <div class="chips"><button type="button" class="optBtn" onclick="go('tour')">${en?"Tournament rules":"قوانین تورنمنت"}</button>
    <button type="button" class="optBtn" onclick="copySiteLink()">${en?"Copy site link":"کپی لینک سایت"}</button></div>`)}
 ${setItem("about","ℹ️",t.about,"",
   `<p class="muted small"><b>Pubg console</b> · Console / PC<br>${en?"Friendly PUBG tournaments for Iran's console and PC community. No prizes — just for fun and ranking.":"تورنمنت دوستانه پابجی برای جامعه کنسول و PC ایران. بدون جایزه — فقط برای تفریح و رتبه."}</p>`)}
 ${u?`<button type="button" class="logout" onclick="logout()">${t.logout} ⎋</button>`:""}
 </section>`}
function profile(){return settingsPage()}

function render(){applyQuality();nav();document.title="Pubg console | تورنمنت پابجی کنسول و PC";
 $("#app").innerHTML=view==="home"?home():view==="tour"?tour():view==="maps"?mapsPage():view==="modes"?mapsPage():
  view==="challenges"?challengesPage():view==="board"?board():view==="squads"?squads():
  view==="friends"||view==="players"?friendsPage():view==="settings"?settingsPage():view==="profile"?profile():
  view==="register"?(me()?tour():auth()):view==="results"?head("نتایج")+results():auth();
 if(view==="friends"||view==="players")renderFriendSearch()}
render();
setInterval(()=>{const e=$("#cdNum");if(e&&!document.hidden)e.textContent=cdText()},1000);
