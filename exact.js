/* Exact screens layer — copied from user's reference image.
   Old graphics layers (advanced.css/spec.css/screens.*) deleted.
   Backend logic in app.js/advanced.js/spec.js untouched. */
function heroFor(){}
const NAV5=[["home","🏠","خانه"],["board","🏆","لیدربورد"],["maps","🎮","کاستوم‌ها"],["friends","👥","دوستان"],["settings","⚙️","تنظیمات"]];
function nav(){const cur={tour:"maps",modes:"maps",challenges:"home",squads:"friends",players:"friends",register:"settings",auth:"settings",profile:"settings",results:"board"}[view]||view;
 $("#nav").innerHTML=NAV5.map(([v,i,t])=>`<button type="button" data-view="${v}" aria-label="${t}" ${cur===v?'aria-current="page"':""} class="${cur===v?"on":""}" onclick="go('${v}')"><span class="ic">${i}</span>${t}</button>`).join("")}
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

function auth(showHead=true){const d=authDraft(),reg=authMode!=="login";const F=(ic,inner)=>`<div class="field"><span class="ic">${ic}</span>${inner}</div>`;
 return `${showHead?head(reg?"ثبت‌نام در تورنمنت":"ورود به حساب"):""}
 <div class="trophy"><div class="cup">🏆</div><p>${reg?"برای ثبت‌نام اطلاعات خود را وارد کنید":"خوش برگشتی؛ یوزرنیم و رمزت رو بزن"}</p></div>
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
 <button type="button" class="backLink" onclick="go('home')">بازگشت به صفحه قبل ←</button>`}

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

function appSettingsCard(){const u=me();
 const set=(ic,t,extra="")=>`<div class="setRow"><span class="l"><span class="ic">${ic}</span>${t}</span>${extra}</div>`;
 const sw=(k,label)=>`<button type="button" class="switch ${localStorage.getItem("pubg-set-"+k)!=="0"?"on":""}" aria-label="${label}" aria-pressed="${localStorage.getItem("pubg-set-"+k)!=="0"}" onclick="this.classList.toggle('on');this.setAttribute('aria-pressed',this.classList.contains('on'));localStorage.setItem('pubg-set-${k}',this.classList.contains('on')?'1':'0')"></button>`;
 return `<section class="card settingsCard"><h3 style="margin-bottom:6px">⚙️ تنظیمات برنامه</h3>
  ${set("👤","حساب کاربری",u?`<span class="muted small">${esc(u.displayName)} · وارد شده‌ای ✓</span>`:'<span class="muted small">وارد نشده‌ای</span>')}
  ${set("🔔","اعلان‌ها",sw("notif","اعلان‌ها"))}
  ${set("🎨","تم برنامه","<span class='themePill'>سفید و نارنجی</span>")}
  ${set("🇮🇷","زبان برنامه","<span class='muted small'>فارسی ‹</span>")}
  ${set("🖼️","کیفیت تصویر","<span class='muted small'>بالا ‹</span>")}
  ${set("🎧","پشتیبانی")}${set("ℹ️","درباره ما")}
  ${u?'<button type="button" class="logout" onclick="logout()">خروج از حساب ⎋</button>':""}</section>`}
function settingsPage(){if(me())return profile(true);
 return `${head("تنظیمات")}
 <section class="card settingsIntro"><h3>🔐 ورود یا ثبت‌نام</h3>
 <p class="muted">اینجا بخش <b>تنظیمات</b> است. برای تنظیمات حساب، پروفایل و شرکت در تورنمنت، اول با یوزرنیم و رمز وارد شو؛ اگر حساب نداری، از گزینه «ثبت‌نام» حساب بساز.</p></section>
 ${auth(false)}
 ${appSettingsCard()}`}
function profile(asSettings=false){const u=me();if(!u)return settingsPage();const st=playerStats(u.id);
 const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending");
 const sqInc=db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId));
 return `${head(asSettings?"تنظیمات":"پروفایل")}
 ${asSettings?appSettingsCard():""}
 <section class="emblem"><img class="avatar" style="width:96px;height:96px" src="${u.photo||"bg.webp"}">
  <h2>${esc(u.displayName)}</h2><p class="clan">${rankOf(st.score)[1]} ⭐ · ${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")}</p>
  <div class="stat3"><div><b>${st.matches}</b><span>بازی</span></div><div><b>${st.wins}</b><span>برد</span></div><div><b>${st.kd}</b><span>KD</span></div></div>
  <h3>آمار کلی</h3><div class="rings">
   <div><div class="ring" style="--p:${st.matches?Math.round(st.wins/st.matches*100):0};--c:#00e5ff"><span>${st.wr}</span></div><div class="ringLbl">برد</div></div>
   <div><div class="ring" style="--p:${Math.min(100,st.score/5)};--c:#d500f9"><span>${st.score}</span></div><div class="ringLbl">امتیاز</div></div>
   <div><div class="ring" style="--p:${dailyDoneCount()/3*100};--c:#ff9100"><span>${dailyDoneCount()}/3</span></div><div class="ringLbl">چالش امروز</div></div>
  </div></section>
 ${asSettings?"":appSettingsCard()}
 <section class="card"><h3>ویرایش پروفایل</h3>
  <label>اسم نمایشی</label><input class="plain" id="pName" value="${esc(u.displayName)}">
  <label>یوزرنیم ورود جدید (اختیاری)</label><input class="plain" id="pUser" placeholder="فقط اگر می‌خوای عوضش کنی">
  <label>پلتفرم</label><select class="plain" id="pPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${u.platform===p?"selected":""}>${p}</option>`).join("")}</select>
  <label>PUBG ID</label><input class="plain" id="pPubg" value="${esc(u.pubgId||"")}">
  <label>Bio</label><input class="plain" id="pBio" value="${esc(localStorage.getItem("pubgBio:"+meId)||"")}">
  <label>عکس جدید</label><input class="plain" id="pPhoto" type="file" accept="image/*">
  <button type="button" class="goldBtn wide" onclick="saveProfile();saveBio()">ذخیره پروفایل</button></section>
 <section class="card"><h3>درخواست‌های دوستی</h3>${inc.map(r=>`<div class="chRow"><span>${esc(db.users.find(x=>x.id===r.from)?.displayName||"")}</span><span><button type="button" class="miniBtn gold" onclick="friendAnswer('${r.id}',true)">قبول</button> <button type="button" class="miniBtn" onclick="friendAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}
 <h3 style="margin-top:12px">دعوت‌های اسکواد</h3>${db.squadReqs.filter(r=>r.userId===meId&&r.status==="invited").map(r=>`<div class="chRow"><span>${esc(db.squads.find(s=>s.id===r.squadId)?.name||"")}</span><span><button type="button" class="miniBtn gold" onclick="inviteAnswer('${r.id}',true)">قبول</button> <button type="button" class="miniBtn" onclick="inviteAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">دعوتی نیست.</p>'}
 <h3 style="margin-top:12px">درخواست‌های عضویت اسکواد</h3>${sqInc.map(r=>`<div class="chRow"><span>${esc(db.users.find(x=>x.id===r.userId)?.displayName||"")}</span><span><button type="button" class="miniBtn gold" onclick="squadAnswer('${r.id}',true)">قبول</button> <button type="button" class="miniBtn" onclick="squadAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}</section>`}

function render(){nav();document.title="Pubg console | تورنمنت پابجی کنسول و PC";
 $("#app").innerHTML=view==="home"?home():view==="tour"?tour():view==="maps"?mapsPage():view==="modes"?mapsPage():
  view==="challenges"?challengesPage():view==="board"?board():view==="squads"?squads():
  view==="friends"||view==="players"?friendsPage():view==="settings"?settingsPage():view==="profile"?profile():
  view==="register"?(me()?tour():auth()):view==="results"?head("نتایج")+results():auth();
 if(view==="friends"||view==="players")renderFriendSearch()}
render();
setInterval(()=>{const e=$("#cdNum");if(e&&!document.hidden)e.textContent=cdText()},1000);
