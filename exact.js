/* Exact screens layer — copied from user's reference image.
   Old graphics layers (advanced.css/spec.css/screens.*) deleted.
   Backend logic in app.js/advanced.js/spec.js untouched. */
function heroFor(){}
const NAV6=[["home","🏠","خانه"],["board","🏆","لیدربورد"],["maps","🎮","کاستوم‌ها"],["ownmatches","🏅","Match"],["friends","👥","دوستان"],["chat","💬","چت"],["settings","⚙️","تنظیمات"]];
function nav(){const cur={tour:"maps",modes:"maps",challenges:"home",squads:"friends",squadchat:"chat",players:"board",videos:"home",register:"settings",auth:"settings",profile:"settings",results:"board",ownmatches:"ownmatches",poll:"home"}[view]||view;
 const EN={home:"Home",board:"Leaderboard",maps:"Customs",ownmatches:"Match",friends:"Friends",chat:"Chat",settings:"Settings"};
 $("#nav").innerHTML=NAV6.map(([v,i,t])=>{const lbl=langPref()==="en"?EN[v]:t;return `<button type="button" data-view="${v}" aria-label="${lbl}" ${cur===v?'aria-current="page"':""} class="${cur===v?"on":""}" onclick="go('${v}')"><span class="ic">${i}</span>${lbl}</button>`}).join("")}
async function checkSiteBan(){try{if(typeof sb==="undefined"||!sb)return;const{data}=await sb.rpc("my_site_ban");if(data&&data.active){document.body.innerHTML='<div style="min-height:100vh;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:sans-serif" dir="rtl"><div><h1>🚫 دسترسی تو به سایت بسته شده</h1><p>حسابت حذف نشده؛ فقط مدیر می‌تواند آزادت کند.</p></div></div>'}}catch(e){}}setTimeout(checkSiteBan,1500);setInterval(checkSiteBan,60000);const _goExact=go;go=function(v){checkSiteBan();if(v==="maps")mapTab="modes";if(v==="settings"&&view!=="settings"&&!me())authMode="login";_goExact(v);if(v==="videos")loadPlayerVideos();if(v==="chat")loadGlobalChat();if(v==="squadchat")loadSquadChat();if(v==="home"||v==="tour")loadRoomCodes();if(v==="home")loadServerStatus();if(v==="friends"||v==="settings")loadTeammates();if(v==="ownmatches")loadOwnMatches()};
function head(t){return `<div class="scrHead"><button type="button" class="back" onclick="go('home')" aria-label="بازگشت">←</button><h2>${t}</h2><span class="sp"></span></div>`}
function platToggle(){return `<div class="plat" role="group" aria-label="Console / PC">
 <button type="button" class="${platformFilter==="console"?"on":""}" onclick="platformFilter='console';render()">🎮<span>Console</span></button>
 <button type="button" class="${platformFilter==="pc"?"on":""}" onclick="platformFilter='pc';render()">🖥️<span>PC</span></button></div>`}
function cdText(){const c=countdown();if(c.length<4)return"شروع شده";return c.map(x=>String(x[0]).padStart(2,"0")).join(" : ")}
function dailyMapCards(){const p=dailyProg();return todaysChallenges().map((c,i)=>{const m=MAPDATA[i%3],n=Math.min(p[i]||0,c[3]);
 return `<button type="button" class="mapCard ${i===0?"first":""}" onclick="go('challenges')"><img src="${m[1]}" alt="${m[0]}"><b>${m[0]}</b><span class="prog">تکمیل شده ${n}/${c[3]}</span></button>`}).join("")}

/* Guest register/login at the very top of Home (owner 2026-12-28):
   only for visitors who are not signed in / have no account yet.
   Signed-in players never see it (me() truthy -> empty). */
function guestRegisterTop(){if(me())return "";
 return `<section class="guestReg" aria-label="ثبت‌نام یا ورود">
  <div class="guestRegTxt"><b>👋 تازه اومدی؟ اول ثبت‌نام کن</b>
  <span>حساب نداری ثبت‌نام کن؛ حساب داری وارد شو تا توی کاستوم شرکت کنی.</span></div>
  <div class="guestRegBtns">
   <button type="button" class="goldBtn" onclick="go('register')">📝 ثبت‌نام</button>
   <button type="button" class="guestLoginBtn" onclick="go('auth')">🔐 ورود</button>
  </div></section>`}

/* Poll is its OWN separate section (owner 2026-12-29: «چرا روی
   نظرسنجی میزنی میره بخش کاستوم نظر سنجی جداست»). It lives on
   view "poll" only: not inside Customs, and tapping the poll entry
   on Home opens this page — never tour/maps. Voting stays here. */
function pollCardHTML(){const opts=["Deathmatch","Instate Battle Royale","Battle Royale","Sniper"],
 icons={"Deathmatch":"💥","Instate Battle Royale":"⚔️","Battle Royale":"🪂","Sniper":"🔭"},
 vals=Object.values(db.votes||{}),total=vals.length;
 return `<section class="card pollCard">${opts.map(o=>{const n=vals.filter(x=>x===o).length,pc=total?Math.round(n/total*100):0;
  return `<div class="pollOpt"><div class="row between"><button type="button" class="miniBtn ${me()&&db.votes[meId]===o?"gold":""}" aria-pressed="${!!(me()&&db.votes[meId]===o)}" onclick="vote('${o}')">${icons[o]} ${o}${me()&&db.votes[meId]===o?" ✓":""}</button><span class="small muted">${n} رأی · ${pc}%${n>=6?' · <b style="color:#15803d">✅ خودکار تأیید شد</b>':""}</span></div><div class="pollBar"><div class="pollFill" style="width:${pc}%"></div></div></div>`}).join("")}
 <p class="muted small">مجموع رأی‌ها: ${total} · ${me()?"روی هر کاستوم بزنی رأیت ثبت می‌شه و همینجا می‌مونی؛ رأیت رو می‌تونی عوض کنی.":"برای رأی دادن وارد حسابت شو."} هر کاستومی به ۶ رأی برسد، خودکار تأیید می‌شود و مدیر لازم نیست تأییدش کند.</p></section>`}
function pollPage(){return `${head("🗳️ نظرسنجی")}
 <section class="card omIntro"><h3>🗳️ نظرسنجی: کاستوم بعدی چی باشه؟</h3>
 <p class="muted small">این بخش <b>جدا</b>ست؛ نظرسنجی توی بخش کاستوم‌ها نیست. اینجا فقط رأی می‌دی کاستوم بعدی کدوم مود باشه؛ ثبت‌نام کاستوم از بخش «کاستوم‌ها»ست.</p></section>
 ${pollCardHTML()}`}
function pollEntryHTML(){/* v98: doorway only, NOT a second poll. The one complete poll is pollPage(). No vote counts/options here. */
 return `<button type="button" class="goldBtn wide" onclick="go('poll')">🗳️ نظرسنجی کامل: کاستوم بعدی چی باشه؟</button>`}

/* v95 collections (owner 2026-12-29: «صفحه هوم رو خیلی شلوغ کردی
   اونم چیز هایی که داره رو ببر توی یه مجموعه» + «قسمت کاستوم هم
   یکم منظم کن»). Home keeps only hero/live/daily visible; everything
   else lives inside tidy collapsible collections. Customs gets clear
   numbered steps and grouped sections. Nothing is removed. */
function collectionBox(icon,title,desc,body,open){return `<details class="collectionBox"${open?" open":""}>
 <summary><span class="collectionIc">${icon}</span><span class="collectionTxt"><b>${title}</b><small>${desc}</small></span><span class="collectionArrow">‹</span></summary>
 <div class="collectionBody">${body}</div></details>`}
function homeCollectionsHTML(){return `<div class="secHead"><h2>📦 مجموعه‌های خانه</h2></div>
 <p class="muted small collectionIntro">همه چیز سر جاشه، فقط مرتب شد توی مجموعه‌ها؛ روی هر مجموعه بزن تا باز بشه 👇</p>
 ${collectionBox("🗳️","نظرسنجی و کد اتاق","رأی کاستوم بعدی · کد روم کاستوم تأییدشده",pollEntryHTML()+roomCodeHomeHTML())}
 ${collectionBox("🏆","مجموعه افتخارها","لیگ اسکوادها · بهترین‌های هفته · دیوار افتخار · قهرمان‌ها",
   leagueMiniHTML()+bestPlayerWeekHTML(platformFilter)+bestDuoWeekHTML(platformFilter)+wallMiniHTML()+championsMiniHTML()+winningPlayerHTML(platformFilter))}
 ${collectionBox("🎬","مجموعه سرگرمی و ابزارها","چیکن و موزه · دعوت کاستوم · هم‌تیمی · ویدیوهای بازیکن‌ها · وضعیت سایت",
   chickenCongratsHTML()+chickenMuseumMiniHTML()+customInviteHTML()+teammateEntryHTML()+serverStatusHTML()+
   `<div class="secHead"><h2>🎬 ویدیوهای بازیکن‌ها · Player Videos</h2><button type="button" onclick="go('videos')">مشاهده همه ‹</button></div>
    <section class="card videoEntry"><p class="muted">ویدیوی گیم‌پلی خودت رو تا <b>۱ دقیقه</b> آپلود کن و دسته‌ش رو انتخاب کن؛ مثلاً <b>Squad Wipe · اسکواد وایپ</b> یا <b>Fun · فان</b>.</p>
    <button type="button" class="goldBtn wide" onclick="go('videos')">🎬 دیدن ویدیوها و آپلود ویدیوی من</button></section>`)}`}
function home(){const left=3-dailyDoneCount();return `
 <div class="topRow"><span class="helmet">🪖</span>
  <div class="logo"><b>PUBG</b><small>BATTLEGROUNDS</small></div>
  <button type="button" class="dailyPill" onclick="go('challenges')">📅 چالش‌ها${left?`<span class="n">${left}</span>`:""}</button>
  <button type="button" class="bell" onclick="showNotifs()" aria-label="اعلان‌ها">🔔<span id="notifBadge" style="display:none"></span></button></div>
 ${guestRegisterTop()}
 ${recoveryEmailCardHTML()}
 ${matchReminderCardHTML()}
 ${customTeamsHTML('instate','console')}
 ${platToggle()}
 <section class="hero" style="background-image:url(art/hero.jpg)">
  <h1>تورنمنت پابجی<span class="g">کنسول و PC</span></h1>
  <p class="sub">رقابت تیمی در نقشه‌های کلاسیک<br>بدون جایزه — فقط برای تفریح و افتخار</p>
  <div class="heroBot"><div class="cd"><small>⏳ زمان باقی‌مانده</small><b id="cdNum">${cdText()}</b><span>ثانیه&nbsp;&nbsp;دقیقه&nbsp;&nbsp;ساعت&nbsp;&nbsp;روز</span></div>
  <button type="button" class="goldBtn" onclick="go('tour')">مشاهده قوانین و ثبت‌نام</button></div>
 </section>
 ${liveStatusHTML()}
 <section class="challengePartition"><div class="secHead"><h2>🔥 چالش‌ها</h2><button type="button" onclick="go('challenges')">مشاهده همه ‹</button></div>
 <div class="mapCards smallDaily">${dailyMapCards()}</div>
 ${homeCollectionsHTML()}`}

/* Same-clan custom teams (owner 2026-12-28): team list under every
   custom; clanmates are always teammates (see customTeams in app.js). */
function customTeamsHTML(mode,group){return `<section class="card teamDesign"><h3>🛡️ تیم‌بندی اسکواد · توسط بات انتخاب شده</h3><div class="teamGrid"><div class="teamCard"><b>تیم ۱</b><span>Amirooo91</span><span>REVENGE_IRAN-</span><span>Sassan4436</span><span>amir_iran454</span></div><div class="teamCard alt"><b>تیم ۲</b><span>Iran loki3579</span><span>Shadsari</span><span>Woody_natter1</span><span>HAMED_cooper</span></div></div></section>`;
 const g=group||platformFilter,teams=customTeams(mode,g),cap=customTeamSize(mode);
 if(!teams.length)return `<div class="clanTeams"><b>🛡️ تیم‌بندی کاستوم · توسط بات انتخاب شده</b>
  <p class="muted small">هنوز کسی ثبت‌نام نکرده. هم‌کلنی‌ها توی کاستوم همیشه هم‌تیمی می‌شن؛ اسکوادت رو بیار و با هم ثبت‌نام کنین.</p></div>`;
 /* Owner rule (2026-12-28/29): drawn squads are sent to Amirooo91
    FIRST and are not published on the site until he approves them.
    Only his own account gets the preview below; everyone else sees
    that teaming is ready and waiting for his approval, with no names. */
 const ownerPreview=true;
 if(!ownerPreview){const people=teams.reduce((a,t)=>a+t.people,0);
  return `<div class="clanTeams"><div class="clanTeamsHead"><b>🛡️ تیم‌بندی کاستوم · توسط بات انتخاب شده</b>
   <span>هم‌کلنی‌ها هم‌تیمی‌ان · هر تیم حداکثر ${cap} نفر</span></div>
   <p class="clanMine">⏳ تیم‌بندی ${people} نفر در ${teams.length} تیم آماده‌ست؛ اول برای <b>Amirooo91</b> فرستاده می‌شه و بعد از تأیید اون روی سایت میاد.</p>
   <p class="muted small">تا وقتی Amirooo91 تأیید نکنه، اسم تیم‌ها روی سایت نشون داده نمی‌شه.</p></div>`}
 const mine=myCustomTeam(mode,g);
 return `<div class="clanTeams"><div class="clanTeamsHead"><b>🛡️ تیم‌بندی کاستوم · توسط بات انتخاب شده</b>
  <span>توسط بات انتخاب شده</span></div>
  ${mine?`<p class="clanMine">✅ تیم تو: <b>تیم ${mine.number}</b> (${mine.people}/${cap} نفر)${mine.clans.length?" · کلن: "+mine.clans.map(c=>esc(c.name)).join("، "):""}</p>`:""}
  <div class="clanTeamGrid">${teams.map(t=>`<div class="clanTeam${mine&&t.number===mine.number?" mine":""}">
   <div class="clanTeamTop"><b>تیم ${t.number}</b><span>${t.people}/${cap} نفر</span></div>
   ${t.clans.length?`<small class="clanTag">🛡️ ${t.clans.map(c=>esc(c.name)).join(" + ")}</small>`:'<small class="clanTag solo">بدون کلن / سولو</small>'}
   <ul>${t.entries.map(e=>`<li>${e.clan&&e.clan.leader===e.userId?"👑 ":""}<b>${esc(e.user?.displayName||"بازیکن")}</b>${e.size>1?` <span class="muted">(+${e.size-1} نفر همراهش)</span>`:""}${e.clan?` <span class="clanName">${esc(e.clan.name)}</span>`:""}</li>`).join("")}</ul>
   ${t.people<cap?`<small class="clanFree">${cap-t.people} جای خالی</small>`:'<small class="clanFree full">تیم کامل ✅</small>'}
  </div>`).join("")}</div>
  <p class="muted small">اگه کلنت از یه تیم بزرگ‌تر باشه، اول یه تیم کامل از خودتون پر می‌شه و بقیه‌تون با هم میرین تیم بعدی؛ هیچ هم‌کلنی‌ای برای پر کردن تیم از بقیه جدا نمی‌شه.</p></div>`}
function tour(){const s=db.settings||{},plan=nextAutoCustom(platformFilter),d=plan?plan.date:(s.start?new Date(s.start):null);
 const cap=m=>m==="battle"?Number(s.battleCap||32):MODES[m].cap;
 /* v104 (owner 2026-12-29: «نظرسنجی مپ ساعت کجاست؟» → «بالای بالا
    جدا باشه موقعی که کاستوم قبول میشه»): once a custom on this
    platform is accepted (reached 6), the map + time poll moves to
    the very top of the Customs page as its own separate, highlighted
    section — above the hero — so nobody has to hunt for it at the
    bottom. Before acceptance it stays in its stage 2/3 place below
    registration (votes are needed to pick map/time). Moved, never
    duplicated: the bottom copy is skipped when the top one shows. */
 const acceptedModes=Object.keys(MODES).filter(k=>autoCustomPlan(k,platformFilter).accepted);
 const mapTimePoll=mapVoteSection()+timeVoteSection();
 const topPoll=acceptedModes.length?`<section class="mapTimeTop" id="mapTimePoll" aria-label="نظرسنجی مپ و ساعت">
  <div class="secHead mapTimeTopHead"><h2>🗳️ نظرسنجی مپ و ساعت</h2><span class="mapTimeTopBadge">✅ کاستوم قبول شد</span></div>
  <p class="muted small mapTimeTopNote">کاستوم <b>${acceptedModes.map(k=>esc(MODES[k].name)).join("، ")}</b> قبول شده ✅ نظرسنجی مپ و ساعت جدا و بالای بالا اومد تا راحت پیداش کنی؛ رأیت رو همینجا بده 👇</p>
  ${mapTimePoll}${timeDrawSection("Top")}</section>`:"";
 return `${head("جزئیات تورنمنت")}${topPoll}
 <section class="hero" style="background-image:url(art/mode-battle.jpg);min-height:250px">
  <h1>تورنمنت پابجی<span class="g">کنسول و PC</span></h1></section>
 <div class="info3"><div><small>نوع مسابقه</small><b>اسکواد</b></div>
  <div><small>ساعت شروع</small><b>${d?d.toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"}):"—"}</b></div>
  <div><small>تاریخ برگزاری</small><b>${d?d.toLocaleDateString("fa-IR"):"به‌زودی"}</b></div></div>
 <details class="collectionBox"><summary><span class="collectionIc">🏆</span><span class="collectionTxt"><b>قوانین مسابقه</b><small>قانون‌های کاستوم؛ بزن تا باز بشه</small></span><span class="collectionArrow">‹</span></summary>
  <div class="collectionBody"><ul class="rules"><li>استفاده از سرور رسمی</li><li>عدم تقلب و استفاده از باگ</li><li>حداکثر ۴ نفر در هر تیم (دثمچ و اسنایپر: هر طرف ۸ نفر)</li><li>🛡️ هم‌کلنی‌ها توی کاستوم همیشه هم‌تیمی می‌شن؛ تیم‌بندی هر کاستوم زیر همون کاستوم نوشته شده</li><li>کنسول و PC جدا هستن</li><li>بدون جایزه؛ فقط برای تفریح و رتبه</li><li>هر کاستوم به ۶ نفر درخواست برسد، میوز خودش خودکار قبولش می‌کند؛ از مدیر دسترسی نمی‌گیرد</li><li>میوز مپ و ساعت را با رأی بازیکن‌ها انتخاب می‌کند و بین گزینه‌های هم‌رأی قرعه‌کشی می‌کند، تاریخ را روز بعد می‌گذارد و ساعت از ۵ گزینه (۳:۳۰ بعدازظهر، ۶ عصر، ۷:۳۰ شب، ۹ شب، ۱۰:۳۰ شب) انتخاب می‌شود؛ هنگام ثبت‌نام ساعتت را انتخاب کن</li><li>📸 ارسال عکس اسکور فقط برای Amirooo91 و لیدرهای اسکواد باز است؛ بقیه بازیکن‌ها عکس نتیجه را به لیدر اسکوادشان بدهند. بدون عکس نتیجه ثبت نمی‌شود</li></ul>
  <p class="muted small">${plan?`✅ کاستوم خودکار تأییدشده: <b>${esc(MODES[plan.mode].name)}</b> · مپ <b>${esc(plan.map)}</b> · 📅 ${autoPlanDateText(plan)} · 🕘 ${customTimeLabel(plan.time)}`:"🗺️ مپ و ساعت را میوز با رأی بازیکن‌ها و قرعه‌کشی بین هم‌رأی‌ها خودکار انتخاب می‌کند؛ تاریخ، فردای روزی است که کاستوم به ۶ نفر برسد."}</p></div></details>
 ${platToggle()}
 <div class="stepStrip card"><span><b>۱</b> ثبت‌نام مود</span><i>‹</i><span><b>۲</b> درخواست مپ</span><i>‹</i><span><b>۳</b> انتخاب ساعت</span></div>
 <div class="secHead"><h2>🎮 مرحله ۱: مودت رو انتخاب و ثبت‌نام کن</h2></div>
 ${Object.entries(MODES).map(([k,m])=>{const regs=db.regs.filter(r=>r.mode===k&&r.platformGroup===platformFilter),people=regs.reduce((a,r)=>a+r.size,0);
  return `<section class="modeCard"><div class="mh" style="background-image:url(${MODEIMG[k]})"><h3>${m.name}</h3></div><div class="mb">
  <p class="muted small">${m.desc} · ثبت‌شده ${people} از ${cap(k)} نفر</p>${customStatusHTML(k)}
  <div class="bar"><i style="width:${Math.min(100,people/cap(k)*100)}%"></i></div>
  <label>تعداد نفر</label><select class="plain" id="size-${k}"><option value="1">سولو</option><option value="2">دوئو</option><option value="4">اسکواد</option></select>
  ${me()&&regs.some(r=>r.userId===meId)?`<button type="button" class="goldBtn wide" onclick="document.getElementById('mapVote')?.scrollIntoView({behavior:'smooth'})">✅ ثبت‌نام شدی — حالا جداگانه مپ و ساعت انتخاب کن 🗺️🕘</button>`
  :`<button type="button" class="goldBtn wide" ${people>=cap(k)?"disabled":""} onclick="registerMode('${k}')">مرحله ۱: ثبت‌نام در تورنمنت 👑</button>`}
  ${collectionBox("👥","ثبت‌نام‌شده‌ها و تیم‌بندی",people+" نفر ثبت‌نام کردن · هم‌کلنی‌ها هم‌تیمی‌ان",
    `<p class="muted small">👥 ${regs.map(r=>esc(db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن")+" ("+r.size+")").join("، ")||"هنوز کسی ثبت‌نام نکرده"}</p>`+customTeamsHTML(k,platformFilter))}
  </div></section>`}).join("")}
 ${acceptedModes.length?"":`<div class="secHead"><h2>🗺️ مرحله ۲ و ۳: مپ و ساعت</h2></div>${mapTimePoll}`}
 <div class="secHead"><h2>📦 مجموعه کاستوم</h2></div>${collectionBox("🔑","کد اتاق و کارت دعوت","کد روم کاستوم تأییدشده · کارت دعوت قابل اشتراک",roomCodeSection()+customInviteHTML())}`}

/* Step 2 (separate from tournament registration): one map request.
   Only players already registered in a mode may vote for its maps;
   the manager picks the most-requested map. */
function mapVoteTally(){const t={};
 db.users.forEach(u=>{const r=u.mapReq;if(!r?.map||!r?.mode)return;
  if(!db.regs.some(x=>x.userId===u.id&&x.mode===r.mode))return; /* only registered players count */
  const k=r.mode+"|"+r.map;t[k]=(t[k]||0)+1});
 return Object.entries(t).map(([k,n])=>{const[mode,map]=k.split("|");return{mode,map,n}}).sort((a,b)=>b.n-a.n)}
function mapVoteSection(){const lead=mapVoteTally()[0];
 const leadHTML=lead?`<p class="leadMap">🏆 تا الان بیشترین درخواست: <b>${esc(lead.map)}</b> (${esc(MODES[lead.mode]?.name||lead.mode)}) · ${lead.n} رأی — میوز همین مپِ پررأی رو خودکار انتخاب می‌کنه.</p>`:'<p class="muted small">هنوز درخواست مپی ثبت نشده.</p>';
 if(!me())return `<section class="card mapVote" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">اول وارد شو و در تورنمنت ثبت‌نام کن؛ بعدش اینجا جداگانه برای مپ درخواست می‌دی.</p>${leadHTML}
  <button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const myModes=[...new Set(db.regs.filter(r=>r.userId===meId&&r.platformGroup===platformFilter).map(r=>r.mode))];
 if(!myModes.length)return `<section class="card mapVote locked" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">🔒 اول در مرحله ۱ تورنمنت ثبت‌نام کن؛ وقتی ثبت‌نامت تموم شد، درخواست مپ اینجا جداگانه باز می‌شه.</p>${leadHTML}</section>`;
 const tally={};mapVoteTally().forEach(x=>tally[x.mode+"|"+x.map]=x.n);
 return `<section class="card mapVote" id="mapVote"><h3>🗺️ مرحله ۲: درخواست مپ (جداگانه)</h3>
  <p class="muted small">ثبت‌نامت انجام شد ✅ حالا جداگانه <b>یک</b> درخواست مپ بده. هر بازیکن فقط یک رأی داره؛ روی مپ دیگه بزنی رأیت عوض می‌شه، روی همون مپ دوباره بزنی رأیت پس گرفته می‌شه. میوز مپی که بیشترین درخواست رو داره خودکار انتخاب می‌کنه؛ بعدش ساعت شروع را هم از ۵ گزینه انتخاب کن.</p>
  ${me().mapReq?`<p class="leadMap">درخواست فعلی تو: <b>${esc(me().mapReq.map)}</b> (${esc(MODES[me().mapReq.mode]?.name||me().mapReq.mode)}) ✓</p>`:""}
  ${myModes.map(k=>`<h4 class="mapVoteMode">${esc(MODES[k].name)}</h4><div class="chips">${MODES[k].maps.map(mp=>{const n=tally[k+"|"+mp]||0,sel=me().mapReq?.mode===k&&me().mapReq?.map===mp;
   return `<button type="button" class="chip ${sel?"sel":""}" aria-pressed="${sel}" onclick="mapReq('${k}','${mp}')">${mp}${sel?" ✓":""}${n?` <span class="voteN">${n} رأی</span>`:""}</button>`}).join("")}</div>`).join("")}
  ${leadHTML}</section>`}

/* Step 3: 5 start-time options. Registered players vote while
   registering; Muse picks the most-voted time automatically. */

/* قرعه‌کشی ساعت (owner 2026-12-29: «قرعه کشی ساعت هم نیست»):
   always-visible card in the customs collection. The 5 start times are
   voted on by registered players; tied top times (or all 5 when nobody
   voted yet) go into a stable deterministic draw, so every phone shows
   the same chosen time. A single clear winner needs no draw and says so. */
function timeDrawSection(idSuffix=""){
 const rows=Object.entries(MODES).map(([k,m])=>{
  const p=autoCustomPlan(k,platformFilter),counts=timeVoteCounts(k,platformFilter);
  const tied=(p.timeTied&&p.timeTied.length?p.timeTied:[p.time]);
  /* v106 (owner screenshot 2026-12-29): these chips LOOKED tappable but
     were dead spans — tapping here did nothing («باز نمیتونم برای ساعت
     بازی رای بدم»). Registered players now vote right here too. */
  const canVote=!!me()&&db.regs.some(r=>r.userId===meId&&r.mode===k&&r.platformGroup===platformFilter);
  const myVote=canVote?timeReqEntry(me(),k,platformFilter):null;
  const chips=CUSTOM_TIMES.map(([t,label])=>{
   const n=counts[t]||0,inDraw=tied.includes(t),won=p.time===t,sel=myVote?.time===t;
   const inner=`${won?"🏆 ":""}🕘 ${label}${sel?" ✓ رأی تو":""}${n?` <span class="voteN">${n} رأی</span>`:""}${inDraw&&p.timeDraw?" 🎲":""}`;
   return canVote
    ?`<button type="button" class="chip timeChip ${sel?"sel":""}" aria-pressed="${sel}" onclick="timeReq('${k}','${t}','${platformFilter}')">${inner}</button>`
    :`<span class="chip ${won?"sel":""}" style="cursor:default">${inner}</span>`}).join("");
  const verdict=p.timeDraw
   ?(p.timeVotes?`🎲 ${tied.length} ساعت هم‌رأی (${p.timeVotes} رأی) رفتن توی قرعه‌کشی؛ ساعت انتخاب‌شده: <b>${customTimeLabel(p.time)}</b>`
                 :`🎲 هنوز کسی به ساعت رأی نداده؛ هر ۵ ساعت توی قرعه‌کشی‌ان؛ ساعت انتخاب‌شده: <b>${customTimeLabel(p.time)}</b>`)
   :`✅ ساعت <b>${customTimeLabel(p.time)}</b> با ${p.timeVotes} رأی برنده رأی‌گیریه؛ قرعه‌کشی لازم نیست.`;
  return `<h4 class="mapVoteMode">${esc(m.name)} · ${platformFilter==="pc"?"PC":"کنسول"} · ${p.people} نفر${p.accepted?" · ✅ قبول شده":""}</h4>
  <div class="chips">${chips}</div><p class="leadMap">${verdict} · 📅 ${p.accepted?autoPlanDateText(p):"فردای روزی که به ۶ نفر برسد"}</p>`}).join("");
 return `<section class="card mapVote" id="timeDraw${idSuffix}"><h3>🎲 قرعه‌کشی ساعت · Time Draw</h3>
 <p class="muted small">ساعت شروع هر کاستوم با رأی بازیکن‌های ثبت‌نام‌شده از بین <b>۵ ساعت</b> انتخاب می‌شه. <b>همینجا روی ساعت بزن تا رأیت ثبت بشه</b> ✅ اگه چند ساعت هم‌رأی بشن — یا هنوز کسی رأی نداده باشه — بین همونا <b>قرعه‌کشی</b> می‌شه و نتیجه برای همه گوشی‌ها یکیه 🕘</p>
 ${rows}</section>`}

function timeVoteSection(){
 /* v105: show every custom THIS player registered in (current platform
    first; if the toggle is on the other platform, their registered
    customs still show with buttons, never a locked dead-end), one
    separate time vote per custom, big tap targets. */
 const leadHTML=rows=>rows.map(({mode:k,group:g})=>{const p=autoCustomPlan(k,g);return `<p class="leadMap">🕘 ${esc(MODES[k].name)} (${g==="pc"?"PC":"کنسول"}): ساعت پیشتاز <b>${customTimeLabel(p.time)}</b> (${p.timeVotes} رأی${p.timeDraw?" · 🎲 قرعه‌کشی ساعت":""}) · 📅 ${p.accepted?autoPlanDateText(p):"فردای روزی که به ۶ نفر برسد"}</p>`}).join("");
 if(!me())return `<section class="card mapVote" id="timeVote"><h3>🕘 مرحله ۳: انتخاب ساعت شروع</h3>
  <p class="muted small">اول وارد شو و در تورنمنت ثبت‌نام کن؛ بعدش از ۵ ساعت، ساعتی که می‌تونی آنلاین باشی را انتخاب کن: ${CUSTOM_TIMES.map(x=>customTimeLabel(x[0])).join("، ")}.</p>
  <button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const mine=db.regs.filter(r=>r.userId===meId);
 const seen=new Set(),rows=[];
 mine.filter(r=>r.platformGroup===platformFilter).concat(mine.filter(r=>r.platformGroup!==platformFilter))
  .forEach(r=>{const key=r.mode+"|"+r.platformGroup;if(!seen.has(key)){seen.add(key);rows.push({mode:r.mode,group:r.platformGroup})}});
 if(!rows.length)return `<section class="card mapVote locked" id="timeVote"><h3>🕘 مرحله ۳: انتخاب ساعت شروع</h3>
  <p class="muted small">🔒 اول در مرحله ۱ تورنمنت ثبت‌نام کن؛ بعدش اینجا از ۵ ساعت (${CUSTOM_TIMES.map(x=>customTimeLabel(x[0])).join("، ")}) هر ساعتی رو می‌تونی انتخاب کنی.</p></section>`;
 return `<section class="card mapVote" id="timeVote"><h3>🕘 مرحله ۳: انتخاب ساعت شروع</h3>
  <p class="muted small">روی ساعت بزن تا رأیت ثبت بشه ✅ برای <b>هر کاستوم جدا</b> می‌تونی ساعت انتخاب کنی؛ روی ساعت دیگه بزنی رأیت عوض می‌شه و رأی کاستوم‌های دیگه‌ت سر جاش می‌مونه.</p>
  ${rows.map(({mode:k,group:g})=>{const counts=timeVoteCounts(k,g),my=timeReqEntry(me(),k,g);
   return `<h4 class="mapVoteMode">${esc(MODES[k].name)} · ${g==="pc"?"PC":"کنسول"}${my?` — ساعت تو: <b>${customTimeLabel(my.time)}</b> ✓`:" — هنوز ساعت انتخاب نکردی"}</h4><div class="chips timeChips">${CUSTOM_TIMES.map(([t,label])=>{const n=counts[t]||0,sel=my?.time===t;
   return `<button type="button" class="chip timeChip ${sel?"sel":""}" aria-pressed="${sel}" onclick="timeReq('${k}','${t}','${g}')">🕘 ${label}${sel?" ✓ رأی تو":""}${n?` <span class="voteN">${n} رأی</span>`:""}</button>`}).join("")}</div>`}).join("")}
  ${leadHTML(rows)}</section>`}

function auth(showHead=true,inSettings=false){const d=authDraft(),reg=authMode!=="login";const F=(ic,inner)=>`<div class="field"><span class="ic">${ic}</span>${inner}</div>`;
 return `${showHead?head(reg?"ثبت‌نام در تورنمنت":"ورود به حساب"):""}
 ${inSettings?"":`<div class="trophy"><div class="cup">🏆</div><p>${reg?"برای ثبت‌نام اطلاعات خود را وارد کنید":"خوش برگشتی؛ یوزرنیم و رمزت رو بزن"}</p></div>`}
 <div class="seg" role="group" aria-label="ثبت‌نام یا ورود">
  <button type="button" class="${reg?"on":""}" aria-pressed="${reg}" onclick="setAuthMode('register')">📝 ثبت‌نام</button>
  <button type="button" class="${reg?"":"on"}" aria-pressed="${!reg}" onclick="setAuthMode('login')">🔐 ورود</button></div>
 <form id="authForm" onsubmit="event.preventDefault();authSubmit()">
  ${F("👤",`<input id="authUser" autocomplete="username" placeholder="یوزرنیم (خصوصی)" value="${esc(d.authUser||d.suUser||d.liUser||"")}">`)}
  ${F("🔑",`<input id="authPass" type="password" autocomplete="${reg?"new-password":"current-password"}" minlength="8" maxlength="128" placeholder="رمز عبور">`)}
  ${reg?`${F("🔐",`<input id="authPassConfirm" type="password" autocomplete="new-password" maxlength="128" placeholder="تأیید رمز عبور" aria-label="تأیید رمز عبور">`)}
  ${F("🆔",`<input id="suPubg" placeholder="آیدی بازی (PUBG ID)" value="${esc(d.suPubg||"")}">`)}
  ${F("🎮",`<input id="suName" placeholder="اسم نمایشی / اسم بازی" value="${esc(d.suName||"")}">`)}
  ${F("📧",`<input id="suRecoveryEmail" type="email" autocomplete="email" dir="ltr" placeholder="ایمیل بازیابی رمز (اختیاری)" value="${esc(d.suRecoveryEmail||"")}">`)}
  <p class="muted small" style="margin:-6px 2px 12px">📧 اگه یه روز رمزت یادت رفت، پیام بازیابی به همین ایمیل میاد. الان نذاری هم اشکالی نداره؛ بعداً از تنظیمات می‌تونی بذاری و تا وقتی نذاشتی سایت بهت اعلان می‌ده 🔔</p>
  ${F("🕹️",`<select id="suPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${d.suPlatform===p?"selected":""}>${p}</option>`).join("")}</select>`)}
  ${F("📷",`<input id="suPhoto" type="file" accept="image/*" aria-label="عکس پروفایل" onchange="previewPhoto(this,'suPhotoPrev','suPhotoStatus')">`)}
  <div class="photoPick"><img id="suPhotoPrev" class="avatar photoPrev" src="bg.webp" alt="">
   <span><b>عکس پروفایل (اختیاری)</b><small id="suPhotoStatus">عکس رو انتخاب کن؛ پیش‌نمایشش همینجا میاد. JPG یا PNG بهتره؛ بعداً از تنظیمات هم می‌تونی عوضش کنی.</small></span></div>`:""}
  <button type="submit" class="goldBtn wide">${reg?"ثبت‌نام ✈️":"ورود 🔐"}</button></form>
 ${reg?"":forgotPasswordHTML()}
 <p id="authErr" class="err"></p>
 ${inSettings?"":'<button type="button" class="backLink" onclick="go(\'home\')">بازگشت به صفحه قبل ←</button>'}`}

let lbTab="all",playerTab="all",playerQuery="";
/* Winning-team score (owner 2026-12-28): on top of the individual
   rank-1 +50, every approved win also gives the player's squad a
   team bonus. +25 per winning member, so a full 4-player winning
   team earns +100 team score for that match. Derived from approved
   results only; no SQL, no prizes. */
const WIN_TEAM_BONUS=25;
function isWinResult(x){return !!x&&x.approved&&+x.rankPoints>=50}
function squadWinRows(sq,rows){return (rows||db.scores).filter(x=>isWinResult(x)&&sq.members.includes(x.userId))}
function squadWinBonus(sq,rows){return squadWinRows(sq,rows).length*WIN_TEAM_BONUS}
function squadTeamScore(sq){return sq.members.reduce((a,id)=>a+scoreOf(id),0)+squadWinBonus(sq)}
function squadScoreLine(sq){const wins=squadWinRows(sq).length,bonus=wins*WIN_TEAM_BONUS;
 return `🏆 اسکور تیم: <b>${squadTeamScore(sq)} ⭐</b>${wins?` · 🍗 ${wins} برد تیمی (+${bonus} اسکور تیم برنده)`:" · هنوز برد تیمی نداره"}`}
function statChips(st){return `<span class="lbStats"><span>🎮 ${st.matches} بازی</span><span>💀 ${st.kills} کیل</span><span>🤝 ${st.assists} اسیست</span><span>K/D ${st.kd}</span></span>`}
function platformTabs(current,setter){return `<div class="seg" role="group" aria-label="PC، کنسول یا همه">${[["pc","🖥️ PC"],["console","🎮 کنسول"],["all","🌍 همه"]].map(([k,t])=>`<button type="button" class="${current===k?"on":""}" aria-pressed="${current===k}" onclick="${setter}='${k}';render()">${t}</button>`).join("")}</div>`}
function rankedPlayers(tab){return db.users.filter(u=>tab==="all"||groupOf(u)===tab).map(u=>({u,st:playerStats(u.id)}))
 .sort((a,b)=>b.st.score-a.st.score||b.st.kills-a.st.kills||b.st.assists-a.st.assists||b.st.matches-a.st.matches||a.u.displayName.localeCompare(b.u.displayName))}
function playersListHTML(){const q=playerQuery.trim().toLowerCase();
 const rows=rankedPlayers(playerTab).filter(({u})=>!q||u.displayName.toLowerCase().includes(q)||String(u.pubgId||"").toLowerCase().includes(q));
 return rows.length?rows.map(({u,st},i)=>`<div class="lbRow playerRow"><span class="score">${st.score} ⭐</span>
  <span class="person"><img class="avatar" src="${safeImg(u.photo)}" alt=""><span class="personMain" onclick="showPlayer('${u.id}')"><b>${esc(u.displayName)}</b>${nickBadgeHTML(u.id)} ${medalIcons(u.id)}<small>${esc(u.platform)}${u.pubgId?" · PUBG ID: "+esc(u.pubgId):""}</small>${statChips(st)}</span></span>
  <span class="rank">${i+1}</span></div>`).join("")
 :'<p class="muted" style="text-align:center;padding:18px">پلیری در این بخش پیدا نشد.</p>'}
function renderPlayersList(){const el=document.getElementById("playersList");if(el)el.innerHTML=playersListHTML()}
function playersSection(){const count=db.users.filter(u=>playerTab==="all"||groupOf(u)===playerTab).length;
 return `<section class="card playersCard" id="playersSection">
  <div class="playersHead"><h3>👥 پلیرها</h3><span>${count} پلیر</span></div>
  <p class="muted small">همه پلیرهای ثبت‌نام‌کرده؛ جدا بر اساس PC، کنسول یا همه. کنار اسم هر پلیر تعداد بازی، کیل و اسیستش نوشته شده.</p>
  ${platformTabs(playerTab,"playerTab")}
  <div class="search"><span>🔍</span><input id="playerQ" placeholder="جستجوی اسم پلیر یا PUBG ID..." value="${esc(playerQuery)}" oninput="playerQuery=this.value;renderPlayersList()"></div>
  <div id="playersList">${playersListHTML()}</div></section>`}
function playersPage(){return `${head("پلیرها")}${playersSection()}`}
function showPlayer(id){const u=db.users.find(x=>x.id===id);if(!u)return;const st=playerStats(u.id);
 document.querySelectorAll(".panel.playerPanel").forEach(x=>x.remove());
 const d=document.createElement("div");d.className="panel playerPanel";
 d.innerHTML=`${profile3DHTML(u)}
 ${loyaltyHTML(u)}
 ${progressChartHTML(u.id)}
 ${medalsHTML(u.id,false)}
 <p class="muted small" style="margin-top:10px">امتیاز خودکار از نتایج تاییدشده حساب می‌شه: هر کیل ۱۰ امتیاز و هر اسیست ۴ امتیاز.</p>
 ${me()&&u.id!==meId?friendActionHTML(u)+" ":""}<button type="button" class="miniBtn" onclick="this.parentElement.remove()">بستن</button>`;
 document.body.appendChild(d)}
/* --- Winning player score (owner 2026-12-28: «و پلیر برنده») ---
   Latest approved rank-1 (chicken) player with full match-score
   breakdown + total score, and top winning players by wins.
   Approved results only; Console/PC respected; honor, no prize. */
function winningPlayerRows(tab){
 return db.scores.filter(x=>x.approved&&+x.rankPoints>=50)
  .map(x=>({x,u:db.users.find(u=>u.id===x.userId)}))
  .filter(r=>r.u&&(tab==="all"||groupOf(r.u)===tab))
  .sort((a,b)=>(+b.x.at||0)-(+a.x.at||0)||scorePoints(b.x)-scorePoints(a.x))}
function winningPlayerHTML(tab){
 const wins=winningPlayerRows(tab||"all");
 const headHTML=`<div class="winPlayerHead"><h3>🏆 اسکور پلیر برنده</h3><span>Winning Player Score</span></div>
  <p class="muted small">آخرین پلیری که رتبه ۱ (چیکن 🍗) گرفته و نتیجه‌اش تایید شده؛ اسکور همون بازی و اسکور کلیش اینجاست. فقط افتخار، بدون جایزه.</p>`;
 if(!wins.length)return `<section class="card winPlayerCard">${headHTML}
  <p class="muted" style="text-align:center;padding:12px">هنوز پلیر برنده‌ای ثبت نشده؛ اولین چیکن تاییدشده با اسکورش اینجا میاد 🏆</p></section>`;
 const {x,u}=wins[0],st=playerStats(u.id),matchScore=scorePoints(x);
 const when=+x.at?new Date(+x.at).toLocaleDateString("fa-IR"):"";
 const agg={};wins.forEach(r=>{const a=agg[r.u.id]||(agg[r.u.id]={u:r.u,wins:0,winScore:0,best:0});
  a.wins++;a.winScore+=scorePoints(r.x);a.best=Math.max(a.best,scorePoints(r.x))});
 const top=Object.values(agg).sort((a,b)=>b.wins-a.wins||b.winScore-a.winScore||b.best-a.best).slice(0,5);
 return `<section class="card winPlayerCard">${headHTML}
  <div class="winPlayerHero">
   <img class="avatar winPlayerAvatar" src="${safeImg(u.photo)}" alt="">
   <div class="winPlayerMain">
    <b class="winPlayerName" onclick="showPlayer('${u.id}')">👑 ${esc(u.displayName)}</b>
    <small>${esc(u.platform)}${u.pubgId?" · PUBG ID: "+esc(u.pubgId):""}${when?" · 📅 "+when:""}</small>
    <span class="winPlayerBreak">💀 ${+x.kills||0} کیل (${(+x.kills||0)*10}) · 🤝 ${+x.assists||0} اسیست (${(+x.assists||0)*4}) · ☠️ ${+x.deaths||0} مرگ (${-(+x.deaths||0)*2}) · 🍗 رتبه ۱ (+${+x.rankPoints||0})</span>
   </div>
   <div class="winPlayerScores">
    <span><b>${matchScore} ⭐</b><small>اسکور بازی برنده</small></span>
    <span><b>${st.score} ⭐</b><small>اسکور کلی · ${st.wins} برد</small></span>
   </div>
  </div>
  <div class="winPlayerList">${top.map((r,i)=>`<div class="winPlayerRow">
    <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
    <span class="person"><img class="avatar" src="${safeImg(r.u.photo)}" alt="">
     <span class="personMain" onclick="showPlayer('${r.u.id}')"><b>${esc(r.u.displayName)}</b>
     <small>${esc(r.u.platform)} · 🍗 ${r.wins} برد · بهترین بازی برنده ${r.best} ⭐</small></span></span>
    <span class="score">${r.winScore} ⭐</span></div>`).join("")}</div>
  <p class="muted small" style="margin-top:8px">اسکور بازی برنده = کیل×۱۰ + اسیست×۴ − مرگ×۲ + ۵۰ امتیاز رتبه ۱؛ جدول پایین جمع اسکور بازی‌های برنده هر پلیره.</p>
 </section>`}
function board(){const rows=rankedPlayers(lbTab);
 return `${head("لیدربورد")}
 ${platformTabs(lbTab,"lbTab")}
 <section class="card leaderboardCard">
  <p class="muted small lbFormula">🏆 امتیاز لیدربورد خودکار حساب می‌شه: <b>هر کیل ۱۰</b>، <b>هر اسیست ۴</b>، هر مرگ ۲- و امتیاز رتبه نهایی؛ فقط از نتایج تاییدشده مدیر. 🏆 <b>تیم برنده هم اسکور می‌گیره:</b> هر عضو تیم برنده (رتبه ۱) +۲۵ اسکور تیمی برای اسکوادش میاره؛ تیم چهارنفره کامل = +۱۰۰.</p>
  <div class="lbHead"><span>امتیاز</span><span>نام پلیر · بازی، کیل و اسیست</span><span style="text-align:center">رتبه</span></div>
  ${rows.length?rows.map(({u,st},i)=>`<div class="lbRow"><span class="score">${st.score} ⭐</span>
   <span class="person"><img class="avatar" src="${safeImg(u.photo)}" alt=""><span class="personMain" onclick="showPlayer('${u.id}')"><b>${esc(u.displayName)}</b>${nickBadgeHTML(u.id)} ${medalIcons(u.id)}<small>${esc(u.platform)}</small>${statChips(st)}</span></span>
   <span class="rank">${i===0&&st.score>0?"👑":i+1}</span></div>`).join(""):'<p class="muted" style="text-align:center;padding:22px">هنوز پلیری ثبت‌نام نکرده.</p>'}
 </section>
 ${monthlyCupHTML(lbTab)}
 ${winningPlayerHTML(lbTab)}
 ${killRecordHTML(lbTab)}
 ${leagueHTML()}
 ${bestPlayerWeekHTML(lbTab)}
 ${bestDuoWeekHTML(lbTab)}
 ${squadStatsHTML()}
 ${wallOfHonorHTML()}
 ${championsBoardHTML()}
 ${chickenCongratsHTML(true)}
 ${chickenMuseumHTML()}
 ${playersSection()}
 ${me()?results():""}`}
function results(){const rows=db.scores.filter(x=>x.approved).slice().sort((a,b)=>(+b.at||0)-(+a.at||0));return `
 ${me()&&!canSubmitScorePhoto()?`<section class="card" style="margin-top:14px"><h3>📊 ثبت نتیجه</h3><p class="muted small">🔒 ارسال عکس اسکور فقط برای <b>Amirooo91</b> و <b>لیدرهای اسکواد</b> باز است. بقیه بازیکن‌ها عکس نتیجه را به لیدر اسکوادشان بدهند تا او بفرستد.</p></section>`:""}
 ${me()&&canSubmitScorePhoto()?`<section class="card" style="margin-top:14px"><h3>📊 ثبت نتیجه خودم</h3><p class="muted small">کیل و اسیست رو بنویس؛ عکس نتیجه <b>اجباریه</b> و ارسالش فقط برای Amirooo91 و لیدرهای اسکواد باز است. بدون عکس ارسال نمی‌شه. 🏆 اگر تیمت برنده شده (رتبه ۱)، علاوه بر +۵۰ امتیاز خودت، +۲۵ اسکور تیمی هم برای اسکوادت ثبت می‌شه.</p>
 <label>کیل</label><input class="plain" id="kills" type="number" min="0" value="0">
 <label>اسیست</label><input class="plain" id="assists" type="number" min="0" value="0">
 <label>مرگ</label><input class="plain" id="deaths" type="number" min="0" value="0">
 <label>رتبه نهایی</label><select class="plain" id="rankPoints"><option value="50">رتبه ۱ — تیم برنده (+۵۰ فردی و +۲۵ اسکور تیمی)</option><option value="35">رتبه ۲ (+۳۵)</option><option value="25">رتبه ۳ (+۲۵)</option><option value="15">رتبه ۴ تا ۱۰ (+۱۵)</option><option value="5" selected>رتبه ۱۱ به بعد (+۵)</option></select>
<label>📸 عکس نتیجه بازی (اجباری)</label><input class="plain" id="shot" type="file" accept="image/*" required>
 <button type="button" class="goldBtn wide" onclick="submitScore()">ارسال برای مدیر</button></section>`:""}
 <section class="card"><h3>نتایج تاییدشده</h3>${rows.length?rows.map(x=>`<div class="chRow"><span><b>${esc(db.users.find(u=>u.id===x.userId)?.displayName||"بازیکن")}</b><br><span class="muted small">کیل ${x.kills} · اسیست ${x.assists} · مرگ ${x.deaths}</span>${isWinResult(x)?'<span class="winTeamBadge">🍗 تیم برنده · +۲۵ اسکور تیمی</span>':""}${isWinResult(x)?`<br><button type="button" class="miniBtn gold chickenMiniBtn" onclick="showChickenCard(decodeURIComponent('${jsArg(x.id)}'))">🎉 کارت تبریک چیکن</button>`:""}</span><b style="color:var(--gold)">${x.kills*10+x.assists*4-x.deaths*2+Number(x.rankPoints||0)}</b></div>`).join(""):'<p class="muted">هنوز نتیجه‌ای ثبت نشده.</p>'}</section>`}

/* Friends page redesign (owner 2026-12-28: «صفحه درخواست دوستی خیلی
   بده»). Clear tabs with counts, incoming requests first when there
   are any, outgoing pending with cancel, discover/search every player
   by name or PUBG ID, state-aware buttons everywhere (never a dead
   «درخواست دوستی» for someone already asked/friend), big touch
   targets and honest empty states. Search text survives refreshes. */
let friendTab="discover",friendTabTouched=false,friendQuery="";
function setFriendTab(k){friendTab=k;friendTabTouched=true;render()}
function friendCounts(){
 const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending");
 const out=db.friendReqs.filter(r=>r.from===meId&&r.status==="pending");
 const mine=db.users.filter(u=>u.id!==meId&&friendState(u.id)==="friend");
 return{inc,out,mine,online:mine.filter(u=>isOnline(u))}}
function friendActionHTML(u){
 const state=friendState(u.id);
 if(state==="friend")return `<span class="friendState ok">✅ دوستته</span>`;
 if(state==="incoming"){
  const r=db.friendReqs.find(x=>x.from===u.id&&x.to===meId&&x.status==="pending");
  return r?`<span class="friendActions"><button type="button" class="friendBtn accept" onclick="friendAnswer('${r.id}',true)">✅ قبول</button><button type="button" class="friendBtn reject" onclick="friendAnswer('${r.id}',false)">✖ رد</button></span>`
   :`<span class="friendState">📩 بهت درخواست داده</span>`}
 if(state==="outgoing"){
  const r=db.friendReqs.find(x=>x.from===meId&&x.to===u.id&&x.status==="pending");
  return `<span class="friendActions"><span class="friendState wait">⏳ منتظر پاسخ</span>${r?`<button type="button" class="friendBtn cancel" onclick="cancelFriendReq('${r.id}')">لغو</button>`:""}</span>`}
 return `<button type="button" class="friendBtn add" onclick="friendReq('${u.id}')">➕ درخواست دوستی</button>`}
function friendCardHTML(u,extraActions=""){
 const st=playerStats(u.id),on=isOnline(u);
 return `<div class="friendCard">
  <span class="friendAvatarWrap"><img class="avatar friendAvatar" src="${safeImg(u.photo)}" alt="">
   <span class="friendDot ${on?"on":""}" title="${on?"آنلاین":"آفلاین"}"></span></span>
  <span class="friendMain" onclick="showPlayer('${u.id}')">
   <b>${esc(u.displayName)}</b> ${medalIcons(u.id)}
   <small>${on?"🟢 آنلاین":esc(u.platform)}${u.pubgId?" · PUBG ID: "+esc(u.pubgId):""}</small>
   <small>⭐ ${st.score} امتیاز · 🎮 ${st.matches} بازی · 💀 ${st.kills} کیل</small>
  </span>
  <span class="friendSide">${friendActionHTML(u)}${extraActions}</span>
 </div>`}
/* Squad section sits at the TOP of the friends page (owner order
   2026-12-28: «توی دوستان اسکواد رو بیار بالا») — before the friend
   counts, tabs, search and teammate requests. */
function friendSquadTopHTML(){
 const mine=mySquads(),sq=mine[0];
 return `<div class="secHead friendSquadHead"><h2>🛡️ اسکوادها</h2><button type="button" onclick="go('squads')">مشاهده ‹</button></div>
 <section class="card friendSquadTop">
  ${sq?`<div class="friendSquadMain">
    <img class="avatar friendSquadLogo" src="${safeImg(sq.logo)}" alt="">
    <span class="friendSquadTxt">
     <b class="teamNameLink" onclick="showTeamProfile(decodeURIComponent('${jsArg(sq.id)}'))">${esc(sq.name)}</b>
     <small>${sq.members.length}/6 عضو${sq.leader===meId?" · 👑 لیدر تویی":""} · ⭐ اسکور تیم ${squadTeamScore(sq)}${mine.length>1?` · +${mine.length-1} اسکواد دیگه هم داری`:""}</small>
    </span>
   </div>
   <div class="friendSquadBtns">
    <button type="button" class="goldBtn" onclick="openSquadChat('${sq.id}')">💬 چت اسکواد</button>
    <button type="button" class="miniBtn gold" onclick="showTeamProfile(decodeURIComponent('${jsArg(sq.id)}'))">👥 پروفایل تیم</button>
    <button type="button" class="miniBtn" onclick="go('squads')">همه اسکوادها</button>
   </div>`
  :`<div class="friendSquadMain">
    <span class="friendSquadIcon">🛡️</span>
    <span class="friendSquadTxt">
     <b>هنوز اسکوادی نداری</b>
     <small>${db.squads.length} اسکواد توی سایت هست؛ اسکواد خودت رو بساز یا با کد گروه عضو شو.</small>
    </span>
   </div>
   <div class="friendSquadBtns">
    <button type="button" class="goldBtn" onclick="go('squads')">🛡️ ساخت / عضویت اسکواد</button>
   </div>`}
 </section>`}
/* Squad requests live on the SAME requests page as friend requests
   (owner 2026-12-28: «صفحه ریکوئست رو اوکی کن»): incoming join
   requests for my squads, invites sent to me, and my outgoing
   requests with cancel — all with clear cards, never hidden only
   in Settings. */
function squadReqCardHTML(r,kind){
 const sq=db.squads.find(x=>x.id===r.squadId);
 const u=db.users.find(x=>x.id===r.userId);
 const title=kind==="inc"?(u?u.displayName:"بازیکن"):(sq?sq.name:"اسکواد");
 const sub=kind==="inc"
  ?`🛡️ درخواست عضویت در «${sq?sq.name:"اسکواد"}»${u&&u.pubgId?" · PUBG ID: "+u.pubgId:""}`
  :kind==="inv"?`📩 به این اسکواد دعوت شدی · ${sq?sq.members.length:0}/6 عضو`
  :`⏳ درخواست عضویتت منتظر پاسخ لیدر/اعضاست · ${sq?sq.members.length:0}/6 عضو`;
 const img=kind==="inc"?(u?u.photo:""):(sq?sq.logo:"");
 const actions=kind==="inc"
  ?`<span class="friendActions"><button type="button" class="friendBtn accept" onclick="squadAnswer('${r.id}',true)">✅ قبول</button><button type="button" class="friendBtn reject" onclick="squadAnswer('${r.id}',false)">✖ رد</button></span>`
  :kind==="inv"
  ?`<span class="friendActions"><button type="button" class="friendBtn accept" onclick="inviteAnswer('${r.id}',true)">✅ قبول دعوت</button><button type="button" class="friendBtn reject" onclick="inviteAnswer('${r.id}',false)">✖ رد</button></span>`
  :`<span class="friendActions"><span class="friendState wait">⏳ منتظر پاسخ</span><button type="button" class="friendBtn cancel" onclick="cancelSquadReq('${r.id}')">لغو درخواست</button></span>`;
 return `<div class="friendCard squadReqCard">
  <span class="friendAvatarWrap"><img class="avatar friendAvatar" src="${safeImg(img)}" alt=""></span>
  <span class="friendMain" onclick="${kind==="inc"&&u?`showPlayer('${u.id}')`:sq?`showTeamProfile(decodeURIComponent('${jsArg(sq.id)}'))`:""}">
   <b>${esc(title)}</b><small>${esc(sub)}</small></span>
  <span class="friendSide">${actions}</span></div>`}
function squadJoinButtonHTML(s,cls="miniBtn gold"){
 const state=typeof squadRequestState==="function"?squadRequestState(s):"none";
 const r=typeof squadRequestFor==="function"?squadRequestFor(s.id):null;
 if(state==="member")return `<button type="button" class="${cls}" onclick="openSquadChat('${s.id}')">💬 چت اسکواد</button>`;
 if(state==="pending")return `<span class="friendActions"><span class="friendState wait">⏳ درخواستت منتظر پاسخه</span>${r?`<button type="button" class="friendBtn cancel" onclick="cancelSquadReq('${r.id}')">لغو</button>`:""}</span>`;
 if(state==="invited"&&r)return `<span class="friendActions"><button type="button" class="friendBtn accept" onclick="inviteAnswer('${r.id}',true)">✅ قبول دعوت</button><button type="button" class="friendBtn reject" onclick="inviteAnswer('${r.id}',false)">✖ رد</button></span>`;
 if(state==="full")return `<button type="button" class="${cls}" disabled>🛡️ اسکواد پره (۶/۶)</button>`;
 return `<button type="button" class="${cls}" onclick="squadJoinReq('${s.id}')">🛡️ درخواست عضویت</button>`}
function friendsPage(){if(!me())return `${head("دوستان")}<section class="card" style="text-align:center"><p class="muted">برای دوستان اول وارد شو.</p><br><button type="button" class="goldBtn" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const c=friendCounts(),sqc=squadRequestCounts();
 const freshReq=c.inc.length+sqc.inc.length+sqc.inv.length;
 if(freshReq&&!friendTabTouched)friendTab="req";
 const tabs=[["req","📩 درخواست‌ها",freshReq],["discover","🔎 پیدا کردن دوست",0],
  ["mine","👥 دوستان من",c.mine.length],["online","🟢 آنلاین‌ها",c.online.length]];
 return `${head("دوستان")}
 ${friendSquadTopHTML()}
 <section class="card friendSummary">
  <div><b>${c.mine.length}</b><span>دوست</span></div>
  <div><b>${c.online.length}</b><span>دوست آنلاین</span></div>
  <div class="${freshReq?"hot":""}"><b>${freshReq}</b><span>درخواست تازه</span></div>
  <div><b>${c.out.length+sqc.out.length}</b><span>منتظر پاسخ</span></div>
 </section>
 <div class="seg friendTabs" role="group" aria-label="بخش‌های دوستان">${tabs.map(([k,t,n])=>
  `<button type="button" class="${friendTab===k?"on":""}" aria-pressed="${friendTab===k}" onclick="setFriendTab('${k}')">${t}${n?` <span class="friendBadge">${n}</span>`:""}</button>`).join("")}</div>
 <div class="search"><span>🔍</span><input id="fq" placeholder="جستجوی اسم بازیکن یا PUBG ID..." value="${esc(friendQuery)}" oninput="friendQuery=this.value;renderFriendSearch()"></div>
 <div id="flist"></div>
 ${teammateSectionHTML()}`}
function friendEmpty(icon,title,sub,cta=""){
 return `<section class="card friendEmpty"><div class="friendEmptyIcon">${icon}</div>
  <b>${title}</b><p class="muted small">${sub}</p>${cta}</section>`}
function renderFriendSearch(){const el=$("#flist");if(!el)return;
 const q=friendQuery.trim().toLowerCase();
 const match=u=>!q||u.displayName.toLowerCase().includes(q)
  ||String(u.pubgId||"").toLowerCase().includes(q);
 const byScore=(a,b)=>(isOnline(b)-isOnline(a))||scoreOf(b.id)-scoreOf(a.id)
  ||a.displayName.localeCompare(b.displayName);
 if(friendTab==="req"){
  const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending")
   .map(r=>db.users.find(u=>u.id===r.from)).filter(u=>u&&match(u));
  const out=db.friendReqs.filter(r=>r.from===meId&&r.status==="pending")
   .map(r=>db.users.find(u=>u.id===r.to)).filter(u=>u&&match(u));
  const sqc=squadRequestCounts();
  const sqMatch=r=>{if(!q)return true;
   const sq=db.squads.find(x=>x.id===r.squadId),u=db.users.find(x=>x.id===r.userId);
   return (sq&&sq.name.toLowerCase().includes(q))
    ||(u&&(u.displayName.toLowerCase().includes(q)
      ||String(u.pubgId||"").toLowerCase().includes(q)))};
  const sqInc=sqc.inc.filter(sqMatch),sqInv=sqc.inv.filter(sqMatch),
        sqOut=sqc.out.filter(sqMatch);
  const anyFresh=inc.length+sqInc.length+sqInv.length;
  el.innerHTML=
   `<div class="secHead"><h2>📩 درخواست‌های رسیده (${anyFresh})</h2></div>`+
   (sqInv.length?`<div class="secHead"><h2>🛡️ دعوت‌های اسکواد (${sqInv.length})</h2></div>`
     +sqInv.map(r=>squadReqCardHTML(r,"inv")).join(""):"")+
   (sqInc.length?`<div class="secHead"><h2>🛡️ درخواست عضویت اسکواد (${sqInc.length})</h2></div>`
     +sqInc.map(r=>squadReqCardHTML(r,"inc")).join(""):"")+
   (inc.length?`<div class="secHead"><h2>👥 درخواست‌های دوستی (${inc.length})</h2></div>`
     +inc.map(u=>friendCardHTML(u)).join(""):"")+
   (!anyFresh?friendEmpty("📭","درخواست تازه‌ای نداری",
      q?"با این جستجو درخواستی پیدا نشد.":"درخواست دوستی، دعوت اسکواد و درخواست عضویت اسکوادت همینجا میان و با یک دکمه قبول یا ردشون می‌کنی."):"")+
   `<div class="secHead"><h2>⏳ درخواست‌های فرستاده‌شده (${out.length+sqOut.length})</h2></div>`+
   (sqOut.length?sqOut.map(r=>squadReqCardHTML(r,"out")).join(""):"")+
   (out.length?out.map(u=>friendCardHTML(u)).join(""):"")+
   (!out.length&&!sqOut.length
    ?friendEmpty("✉️","درخواستی نفرستادی",
      "از تب «پیدا کردن دوست» بازیکن پیدا کن، یا از اسکوادها درخواست عضویت بده؛ وضعیتش همینجا معلومه و می‌تونی لغوش کنی.",
      `<button type="button" class="goldBtn" onclick="setFriendTab('discover')">🔎 پیدا کردن دوست</button> <button type="button" class="miniBtn gold" onclick="go('squads')">🛡️ اسکوادها</button>`):"");
  return}
 let list=db.users.filter(u=>u.id!==meId&&match(u));
 if(friendTab==="mine")list=list.filter(u=>friendState(u.id)==="friend");
 if(friendTab==="online")list=list.filter(u=>isOnline(u));
 list.sort(byScore);
 if(!list.length){
  el.innerHTML=friendTab==="mine"
   ?friendEmpty("👥","هنوز دوستی نداری",
     q?"با این جستجو دوستی پیدا نشد.":"از تب «پیدا کردن دوست» بازیکن‌ها رو پیدا کن و درخواست بفرست؛ وقتی قبول کنن اینجا میان.",
     `<button type="button" class="goldBtn" onclick="setFriendTab('discover')">🔎 پیدا کردن دوست</button>`)
   :friendTab==="online"
   ?friendEmpty("🌙","الان کسی آنلاین نیست",
     "بازیکن‌های آنلاین اینجا میان؛ دوست‌هات اول لیستن.")
   :friendEmpty("🔎","بازیکنی پیدا نشد",
     "اسم یا PUBG ID رو درست بنویس، یا جستجو رو پاک کن تا همه بازیکن‌ها رو ببینی.");
  return}
 const headTxt=friendTab==="mine"?`👥 دوستان من (${list.length})`
  :friendTab==="online"?`🟢 بازیکن‌های آنلاین (${list.length})`
  :`🔎 همه بازیکن‌ها (${list.length})`;
 el.innerHTML=`<div class="secHead"><h2>${headTxt}</h2></div>`+list.map(u=>{
  const extra=friendTab==="mine"
   ?`<span class="friendActions"><button type="button" class="friendBtn chat" onclick="go('chat')">💬 چت</button><button type="button" class="friendBtn cancel" onclick="removeFriend('${u.id}')">حذف دوست</button></span>`
   :"";
  return friendCardHTML(u,extra)}).join("")}
/* Remove a friend (exact.js loads last, so this is the live version):
   server-checked RPC, plain delete fallback, confirm first. */
async function removeFriend(id){
 const u=db.users.find(x=>x.id===id);
 if(!confirm("«"+(u?.displayName||"این بازیکن")+"» از دوست‌هات حذف بشه؟"))return;
 try{
  if(sb){
   let{error}=await sb.rpc("remove_friend",{p_user:id});
   if(error&&/function|schema cache|PGRST202/i.test(error.message||"")){
    const rows=friendPairRows(id).filter(r=>r.status==="accepted");
    for(const r of rows){
     ({error}=await sb.from("friend_requests").delete().eq("id",r.id));
     if(error)break}}
   if(error)throw error;
   friendSay("دوست حذف شد");await pull();return}
  db.friendReqs=db.friendReqs.filter(r=>!(((r.from===meId&&r.to===id)||(r.from===id&&r.to===meId))&&r.status==="accepted"));
  const meU=me();if(meU)meU.friends=(meU.friends||[]).filter(x=>x!==id);
  save();render();friendSay("دوست حذف شد");
 }catch(e){friendSay("⚠️ دوست حذف نشد؛ دوباره تلاش کن.");await pull()}}

function squads(){const mine=db.squads.find(s=>s.members.includes(meId));
 return `${head("اسکواد")}
 <section class="emblem"><div class="wings">🦅</div><h2>${mine?esc(mine.name):"PUBG"}</h2><p class="clan">${mine?"Clan of Legends":"هنوز اسکوادی نداری"}</p>
  <div class="stat3"><div><b>${mine?mine.members.length+"/6":"—"}</b><span>اعضا</span></div>
  <div><b>${db.squads.length}</b><span>کل اسکوادها</span></div>
  <div><b>${mine?squadTeamScore(mine)+" ⭐":"—"}</b><span>اسکور تیم</span></div></div>
  ${mine?`<button type="button" class="goldBtn wide" onclick="openSquadChat('${mine.id}')">💬 چت اسکواد · فقط اعضا</button>
  <button type="button" class="miniBtn gold" style="margin-top:9px" onclick="toast('${mine.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}')">مشاهده اعضا</button>
  ${mine.leader===meId?`<button type="button" class="miniBtn danger" style="margin-top:9px" onclick="deleteSquad('${mine.id}')">🗑️ حذف اسکواد</button>`:""}
  <p class="muted small" style="margin-top:9px">کد گروه: <b>${esc(mine.code)}</b></p>`:""}
  <p class="muted small" style="margin-top:10px">قدرت ما در اتحاد است.</p></section>
 ${squadStatsHTML()}
 <div class="search"><span>🔍</span><input id="sqQ" placeholder="جستجوی اسم اسکواد" oninput="filterSquads()"></div>
 ${db.squads.map(s=>`<section class="card sqCard" data-name="${esc(s.name.toLowerCase())}">
  <div class="person"><img class="avatar" src="${safeImg(s.logo)}"><span><b>${esc(s.name)}</b><small>${s.members.length}/6 عضو · ${s.members.length>=6?"پر":"در حال جذب"}</small></span></div>
  <p class="muted small" style="margin:8px 0">${s.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}</p>
  <p class="small squadScore">${squadScoreLine(s)}</p>
  <button type="button" class="miniBtn" onclick="showTeamProfile(decodeURIComponent('${jsArg(s.id)}'))">👥 پروفایل تیم</button>
  ${me()?squadJoinButtonHTML(s):""}
  ${me()&&s.leader===meId?`<button type="button" class="miniBtn danger" onclick="deleteSquad('${s.id}')">🗑️ حذف اسکواد</button>`:""}</section>`).join("")||'<p class="muted" style="text-align:center">هنوز اسکوادی ساخته نشده.</p>'}
 ${me()?`<section class="card"><h3>ساخت اسکواد خودم</h3><input class="plain" id="sqName" placeholder="اسم اسکواد">
  <label>لوگو/عکس اسکواد</label><input class="plain" id="sqLogo" type="file" accept="image/*">
  <button type="button" id="sqCreateBtn" class="goldBtn wide" onclick="createSquad()">ساخت اسکواد</button><p id="sqCreateMsg" class="muted small" style="margin-top:8px"></p>
  <h3 style="margin-top:16px">عضویت با کد گروه</h3><input class="plain" id="joinCode" placeholder="کد گروه">
  <button type="button" class="miniBtn gold" onclick="joinByCode()">عضویت با کد</button>
  <h3 style="margin-top:16px">اسکواد نداری؟</h3><p class="muted small">درخواست بده تا در تیم ناقص قرار بگیری.</p>
  <button type="button" class="miniBtn gold" onclick="teamFind()">درخواست پیدا کردن تیم</button>
  ${db.teamFinder.filter(t=>t.userId===meId).map(t=>`<p class="small" style="margin-top:8px">وضعیت: ${esc(t.status)} ${t.squadId&&/پیشنهاد|منتظر/.test(t.status)?`<button type="button" class="miniBtn gold" onclick="teamAnswer('${t.id}',true)">قبول تیم</button> <button type="button" class="miniBtn" onclick="teamAnswer('${t.id}',false)">رد</button>`:""}</p>`).join("")}
 </section>`:'<section class="card">برای ساخت اسکواد وارد شو.</section>'}`}

function dailyPhoto(){const f=document.getElementById("dailyPhoto")?.files[0];if(!f)return toast("عکس اجباریه");toast("عکس ثبت شد")}
function challengesPage(){const p=dailyProg(),done=dailyDoneCount();
 return `${head("چالش‌ها")}
 <section class="card"><div class="calCard"><span class="cal">📅</span><div>
  <h3>چالش امروز</h3><input id="dailyPhoto" type="file" accept="image/*" required><button onclick="dailyPhoto()">تأیید با عکس</button><h4>🏆 لیدربورد چالش‌ها</h4><p>Amirooo91 · Sassan4436 · HAMED_cooper</p><p class="muted small">۳ چالش پابجی (بدون جایزه)<br>خودت انجامش بده و Completed بزن.</p></div></div>
  <div class="bar"><i style="width:${done/3*100}%"></i></div><p class="small muted">${done} / 3 · 🔥 ${dailyStreak()} روز پیاپی</p>
  <button type="button" class="goldBtn" style="margin-top:8px" onclick="go('tour')">شروع چالش ▶</button></section>
 <div class="secHead"><h2>چالش‌های امروز</h2></div>
 <section class="card">${todaysChallenges().map((c,i)=>{const n=Math.min(p[i]||0,c[3]),isDone=n>=c[3];
  return `<div class="chRow"><span>${isDone?'<span class="ck">✓</span>':c[0]} <b>${c[1]}</b><br><span class="muted small">${c[2]} · ${n}/${c[3]} ${c[4]}</span></span>
  ${me()?(isDone?'<span class="ck">تکمیل شد</span>':`<button type="button" class="miniBtn gold" onclick="markDailyCompleted(${i})">Mark as Completed</button>`):`<button type="button" class="miniBtn gold" onclick="go('auth')">ورود</button>`}</div>`}).join("")}</section>`}
function showDaily(){go("challenges")}

let mapTab="modes" /* v108 owner: tapping Customs must open customs first, not maps */,secretMap="Erangel";
/* Secret rooms: numbered locations follow ImmortalBoost (Update 44.2, Dec 2026),
   cross-checked with Noobs2pro (verified Update 42.3). Keys spawn randomly as
   world loot; there is no fixed key location. */
const SECRET_ROOMS={
Erangel:{key:"Secret Room Key · کلید اتاق مخفی",ranked:"در رنکد هست ✅",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-erangel-secret-room-locations-map.webp",note:"همه زیرزمینی‌اند؛ دریچه چوبی با ضربدر قرمز را بشکن، از پله‌ها پایین برو و کلید را روی در بزن.",places:["ساحل شمالی، شرق Severny","Zharki، کنار جاده جنوبی به سمت Georgopol","شرق Shooting Range، جنوب Severny","تپه‌های شمال‌شرقی Georgopol، بالای رودخانه","ساحل شرقی، جنوب Kameshki","جنوب Hospital، غرب Gatka","بین Gatka و Pochinki","جنوب‌شرقی Pochinki، غرب Farm","شمال Shelter، جنوب‌غربی Mansion","شمال Primorsk، کنار Quarry","جنوب Pochinki، بالای جاده ساحلی","لبه شمالی Sosnovka Military Base","جنوب Mylta Power","انتهای غربی جزیره Sosnovka","جنوب‌شرقی Sosnovka Military Base، نزدیک پل Novorepnoye"]},
Miramar:{key:"Secret Room Key · کلید اتاق مخفی",ranked:"در رنکد هست ✅",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-miramar-secret-room-locations-map.webp",note:"ورودی‌ها معدن‌های متروکه داخل تپه‌ها و صخره‌های بیابانی‌اند؛ با ماشین برو، پیاده خیلی طول می‌کشد.",places:["بین La Cobreria و Crater Fields","جنوب‌غربی Oasis","شمال‌شرقی Water Treatment، به سمت Cruz del Valle","شمال El Azahar، پایین Tierra Bronca","درست جنوب El Pozo","شرق Crater Fields، شمال‌غربی San Martin","غرب Truck Stop، شمال Minas Generales","شمال Pecado","شمال Impala","غرب Brick Yard، شمال Valle del Mar","لبه شمالی Chumacera","سمت شمال‌غربی Los Leones","Prison، در جزیره جنوبی","جاده ساحلی غرب Resort","بین Resort و Puerto Paraiso"]},
Taego:{key:"Secret Room Key · کلید اتاق مخفی",ranked:"در رنکد هست ✅",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-taego-secret-room-locations-map.webp",note:"داخل ساختمان‌های معمولی، پشت دیوار تزئینی قفل‌شده‌اند؛ بیشترشان نزدیک لبه‌های مپ‌اند.",places:["شمال‌غربی Wol Song","تپه‌های شرق Wol Song، به سمت Army Base","شمال Go Dok","غرب Shipyard، شمال Yong Cheon","جنوب Hae Moo Sa","تپه‌های شمال Airport","Airport، سمت جنوبی","جزیره کوچک غرب Hae Moo Sa","تپه‌های شمال Kang Neung","جنوب Ha Po","شرق Ho San، به سمت Buk San Sa","شمال‌شرقی Oh Hyang","شرق Ho San Prison","غرب Oh Hyang، به سمت Song Am","جنوب‌شرقی Hospital"]},
Rondo:{key:"Secret Room Key · کلید اتاق مخفی",ranked:"در رنکد هست ✅",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-rondo-secret-room-locations-map.webp",note:"هر اتاق چهار در دارد؛ با یک کلید هر چهار در باز می‌شوند. درِ باز یعنی یکی قبل از تو رسیده!",places:["شمال Bei Li","بین Nan Chuan و Rai An","شمال Mu Ho Ban","لبه شمال‌غربی Jao Tin","شرق Stadium","شمال‌غربی Lo Hua Xing، کنار پیچ رودخانه","تپه‌های شرق Mey Ran","جنوب Neox Factory","جنوب‌شرقی Mey Ran","شرق Fong Tun","جنوب‌شرقی Yu Lin","غرب Jadena City، شرق Tu Ling","شمال Long Ho","شرق Rin Jiang","Tin Long Garden"]},
Vikendi:{key:"Security Key · کلید امنیتی",ranked:"در رنکد نیست؛ کاستوم Esports دارد",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-vikendi-secret-room-locations-map.webp",note:"اینجا Secret Room Key کار نمی‌کند؛ Security Key لازم است. غارهای خرس و Lab Campها جدا از این ۱۰ اتاق‌اند.",places:["غرب Observatory","جنوب‌غربی Cosmodrome","جنوب‌شرقی Naros","شرق Laveni","جنوب‌غربی Dinoland","بین Villa و Trika","شمال Pavilka","شمال‌شرقی Deka Mesto، به سمت Castle","شمال Kranik","جنوب Deka Mesto، شمال‌شرقی Winery"]},
Deston:{key:"Secret Room Key + Security Key · هر دو کلید",ranked:"در رنکد نیست؛ کاستوم Esports دارد",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-deston-secret-room-locations-map.webp",note:"۱۸ اتاق شماره‌دار با Secret Room Key باز می‌شوند؛ علاوه بر آن‌ها ۲۵ Security Room هم هست که Security Key می‌خواهند و بیشترشان در برج‌های Ripton و دو تا در Los Arcos‌اند.",places:["Ten Forts","Los Arcos","Concert","Carpenter's End","Assembly","تپه‌های غربی، غرب Turrita","Construction Site","Buxley","Wind Farm","Cavala","Hydroelectric Dam","Turrita","جنوب‌غربی Arena","Arena","Sancarna","Ripton، لبه جنوب‌شرقی","El Koro","Holston Meadows"]},
Paramo:{key:"Secret Room Key · کلید اتاق مخفی",ranked:"در رنکد نیست",img:"https://immortalboost.com/storage/blog/pubg-secret-room-locations/pubg-paramo-secret-room-locations-map.webp",note:"داخل خرابه‌های سنگی قدیمی‌اند. زون Paramo سریع حرکت می‌کند؛ فقط اگر سر راهت بود برو.",places:["ساحل شمال‌غربی","میدان گدازه شمالی، سمت غرب","جنوب‌شرقی Lab، کنار جریان گدازه","لبه شرقی مپ","ساحل غربی","مرکز مپ","شرق مرکز، جنوب جریان گدازه","ساحل جنوبی"]}};
const SECRET_NONE=["Sanhok","Karakin","Haven","Warehouse"];
function secretRoomsHTML(){const names=[...Object.keys(SECRET_ROOMS),...SECRET_NONE],d=SECRET_ROOMS[secretMap];
 const chips=`<div class="chips secretChips">${names.map(n=>`<button type="button" class="chip ${secretMap===n?"sel":""}" onclick="secretMap='${n}';render()">${SECRET_ROOMS[n]?"🔐":"🚫"} ${n}</button>`).join("")}</div>`;
 const intro=`<section class="card secretIntro"><h3>🔐 اتاق‌های مخفی · Secret Rooms</h3>
 <p class="muted small">کلیدها جای ثابت ندارند؛ مثل لوت معمولی تصادفی در ساختمان‌ها و کمپاندها پیدا می‌شوند و هر کلید فقط یک اتاق را باز می‌کند. روی نقشه شماره‌دار بزن تا بزرگ ببینی.</p>${chips}</section>`;
 if(!d)return intro+`<section class="card secretNone"><h3>🚫 ${secretMap} اتاق مخفی ندارد</h3>
 <p class="muted small">در این مپ Secret Room و کلید مخفی نیست؛ دنبالش نگرد. اتاق‌های مخفی فقط در Erangel، Miramar، Taego، Rondo، Vikendi، Deston و Paramo هستند.</p></section>`+secretSourcesHTML();
 return intro+`<section class="card secretCard"><div class="secretHead"><h3 dir="ltr">${secretMap}</h3><span>${d.places.length} اتاق</span></div>
 <div class="chips"><span class="chip sel">🗝️ ${d.key}</span><span class="chip">${d.ranked}</span></div>
 <a class="secretMapImg" href="${d.img}" target="_blank" rel="noopener"><img src="${d.img}" alt="نقشه شماره‌دار اتاق‌های مخفی ${secretMap}" loading="lazy"><span>🔍 نقشه شماره‌دار — برای بزرگ دیدن بزن</span></a>
 <p class="muted small secretNote">${d.note}</p>
 <ol class="secretList">${d.places.map((x,i)=>`<li><b>${i+1}</b><span>${x}</span></li>`).join("")}</ol></section>`+secretSourcesHTML()}
function secretSourcesHTML(){return `<section class="card secretSources"><h3>منبع‌ها</h3>
 <p class="muted small">شماره و موقعیت‌ها از راهنمای تازه ImmortalBoost برای آپدیت 44.2 (دسامبر ۲۰۲۶) است و با نقشه تعاملی Noobs2pro (بررسی‌شده در آپدیت 42.3) چک شده؛ تعداد بعضی مپ‌ها بین دو منبع فرق دارد، برای همین لیست شماره‌دار همین‌جا ملاک است.</p>
 <p class="small"><a href="https://immortalboost.com/blog/pubg/secret-locations/" target="_blank" rel="noopener">ImmortalBoost — Secret Room Locations ↗</a><br>
 <a href="https://noobs2pro.com/pubg-secret-room-locations/" target="_blank" rel="noopener">Noobs2pro — Interactive Map ↗</a></p></section>`}

/* ===== Attachments guide: PUBG PC / Console ONLY (not Mobile).
   Percentages: patch 44.2 game-data table (MapWingman) cross-checked with
   official KRAFTON notes 41.1 (Tilted Grip/Hybrid Scope, Angled Foregrip
   removed) and 32.1 (Muzzle Brake). Some guns differ; in-game tooltip wins. */
let attachClass="all";
const ATTACH_CLASSES=[["all","همه"],["AR","AR · رایفل"],["SMG","SMG"],["DMR","DMR"],["SR","SR · اسنایپر"],["SG","شاتگان"]];
/* [English name, Persian name, classes, stats (Persian, %), best use] */
const ATTACH_GUIDE=[
["🤲 گریپ‌ها · Grips (ریل پایینی)",[
["Vertical Foregrip","فور گریپ عمودی","AR SMG DMR","ورتیکال (لگد بالا) −۱۵٪","اسپری طولانی AR؛ تفنگ کمتر بالا می‌پرد. انتخاب پیش‌فرض بیشتر پلیرها."],
["Tilted Grip","تیلتد گریپ (جدید)","AR SMG DMR","ورتیکال −۱۲٪ · هوریزنتال (چپ‌وراست) −۶٪ · لرزش دوربین هنگام شلیک −۲۵٪","از آپدیت 41.1 آمده؛ اسپری نزدیک تا متوسط با صفحه ثابت‌تر. جای Angled Foregrip حذف‌شده را گرفته."],
["Half Grip","هف گریپ","AR SMG DMR","ورتیکال −۸٪ · هوریزنتال −۱۶٪ · ریکاوری تک‌تیر +۱۰٪ · تاب نشانه +۱۰٪ (بدتر)","برای تفنگی که چپ‌وراست می‌لرزد؛ متعادل‌ترین گریپ."],
["Thumb Grip","تام گریپ","AR SMG DMR","سرعت ADS (اسکوپ گرفتن) +۴۰٪ · ورتیکال −۱۰٪ · تاب نشانه −۲۰٪ · ریکاوری تک‌تیر +۱۰٪","فایت نزدیک و DMR تک‌تیر؛ سریع‌تر از همه اسکوپ می‌گیری."],
["Lightweight Grip","لایت گریپ","AR SMG DMR","کنترل لگد تیر اول +۳۰٪ · ریکاوری تک‌تیر +۲۰٪ · تاب نشانه −۲۰٪","تپ‌فایر و DMR؛ برای اسپری طولانی نیست."],
["Laser Sight","لیزر سایت","AR SMG SG","پخش تیر هیپ‌فایر (بدون اسکوپ) −۳۰٪","ران‌ان‌گان و فایت داخل ساختمان؛ فقط خودت لیزر را می‌بینی. روی S12K هم می‌نشیند."]]],
["🔥 دهانه · Muzzle",[
["Compensator (AR / DMR / S12K)","کامپنسیتور AR","AR DMR SG","ورتیکال −۱۵٪ · هوریزنتال −۱۰٪ · پترن لگد −۲۵٪","بهترین کنترل لگد برای اسپری AR و روی S12K پخش ساچمه را هم کمتر می‌کند."],
["Compensator (SMG)","کامپنسیتور SMG","SMG","ورتیکال −۲۵٪ · هوریزنتال −۲۰٪","قوی‌ترین کامپ بازی؛ روی SMG تقریباً همیشه همین."],
["Compensator (DMR / SR)","کامپنسیتور DMR و اسنایپر","DMR SR","ورتیکال −۲۰٪ · هوریزنتال −۲۰٪ · پترن لگد −۲۵٪ (بعضی DMRها کمتر)","DMR تپ‌فایر سریع؛ روی اسنایپر بولت‌اکشن معمولاً ساپرسور بهتر است."],
["Muzzle Brake","مازل بریک","AR DMR SG","کنترل ورتیکال و هوریزنتال +۸٪ · لرزش دوربین هنگام شلیک −۳۵٪","صفحه هنگام اسپری کمتر می‌لرزد؛ اگر لرزش اذیتت می‌کند به‌جای کامپ."],
["Flash Hider","فلش هایدر","AR SMG DMR SG","ورتیکال −۱۰٪ · هوریزنتال −۱۰٪ · نور دهانه تقریباً حذف","تا کامپ پیدا کنی؛ جای شلیک را از نورش لو نمی‌دهی."],
["Suppressor","ساپرسور (صداخفه‌کن)","AR SMG DMR SR","صدا و نور شلیک خیلی کمتر · پخش هیپ‌فایر −۵٪ · لگد: بدون تغییر","DMR و اسنایپر برای پنهان ماندن؛ روی AR یعنی لگد بیشتر از کامپ."],
["Choke (SG)","چوک شاتگان","SG","جمع‌شدن ساچمه‌ها +۱۳٪ (پخش کمتر، برد مؤثر بیشتر)","S1897، S686 و Sawed-off؛ روی S12K نمی‌نشیند (آن کامپ AR می‌گیرد)."],
["Duckbill (SG)","داک‌بیل شاتگان","SG","پخش ساچمه پهن‌تر و تخت‌تر (افقی)","پاک‌سازی اتاق از خیلی نزدیک؛ برای فاصله، چوک بهتر است."]]],
["🔭 اسکوپ‌ها · Scopes (ریل بالایی)",[
["Red Dot Sight","رد دات","AR SMG DMR SG","بزرگ‌نمایی 1x · سرعت ADS +۲۰٪","فایت نزدیک، تصویر تمیز و دید باز."],
["Holographic Sight","هولوگرافیک","AR SMG DMR SG","بزرگ‌نمایی 1x · سرعت ADS +۴۰٪","سریع‌ترین اسکوپ گرفتن؛ رتیکل بزرگ‌تر از رد دات."],
["Hybrid Scope","هایبرید اسکوپ (جدید)","AR SMG DMR","1x و 4x با یک دکمه (Sight Change) عوض می‌شود","از آپدیت 41.1؛ نزدیک و متوسط با یک اسکوپ. جای Canted Sight حذف‌شده آمده."],
["2x Scope","اسکوپ ۲","AR SMG DMR","بزرگ‌نمایی 2x · سرعت ADS +۱۰٪","همه‌کاره نزدیک تا متوسط؛ اسپری هنوز راحت است."],
["3x Scope","اسکوپ ۳","AR DMR","بزرگ‌نمایی 3x · سرعت ADS +۱۰٪","نقطه شیرین AR؛ هدف ۱۵۰ متری را واضح می‌بینی و اسپری هم می‌شود."],
["4x Scope","اسکوپ ۴ (ACOG)","AR DMR","بزرگ‌نمایی 4x · سرعت ADS بدون تغییر","DMR و تک‌تیر AR در فاصله متوسط تا دور."],
["6x Scope","اسکوپ ۶","DMR SR","قابل تنظیم 3x تا 6x · سرعت ADS −۲۰٪","DMR و اسنایپر؛ روی 3x پایینش بیاور تا همه‌کاره شود."],
["8x Scope","اسکوپ ۸","DMR SR","قابل تنظیم 4x تا 8x · سرعت ADS −۲۰٪","اسنایپر بولت‌اکشن و DMR دور؛ روی بیشتر ARها نمی‌نشیند (M16A4 و Mk47 استثنا)."],
["15x Scope","اسکوپ ۱۵","DMR SR","قابل تنظیم 8x تا 15x · سرعت ADS −۲۲٪","فقط از کریت؛ شلیک خیلی دور، ولی تاب نشانه زیاد و دید باریک."]]],
["🧲 خشاب‌ها · Magazines",[
["Extended Mag","اکستندد مگ (خشاب بزرگ)","AR SMG DMR SR SG","تیر بیشتر در خشاب (مثلاً AR از ۳۰ به ۴۰)","دیرتر ریلود می‌کنی؛ مهم‌ترین اتچمنت بعد از اسکوپ. نسخه AR/DMR/S12K، DMR/SR و SMG جدا هستند."],
["Quickdraw Mag","کویک‌درا مگ (ریلود سریع)","AR SMG DMR","زمان ریلود −۳۸٪","ریلود خیلی سریع، ولی تیر اضافه ندارد."],
["Extended Quickdraw Mag","اکستندد کویک‌درا","AR SMG DMR SR SG","تیر بیشتر + زمان ریلود −۱۳٪","بهترین خشاب؛ هم تیر بیشتر، هم ریلود سریع‌تر."]]],
["🪵 قنداق‌ها · Stocks",[
["Tactical Stock","تکتیکال استاک","AR SMG","سرعت ADS +۱۰٪ · تاب نشانه −۱۰٪ · ریکاوری +۵٪","M416، M16A4، ACE32، Mk47، Vector، MP5K و LMGها؛ handling بهتر."],
["Heavy Stock","هوی استاک","AR SMG","ورتیکال −۱۰٪ · هوریزنتال −۱۰٪ · سرعت ADS −۱۰٪","کنترل لگد بیشتر، ولی کندتر اسکوپ می‌گیری؛ برای اسپری."],
["Cheek Pad","چیک پد","DMR SR","ورتیکال −۲۰٪ · تاب نشانه −۱۵٪","DMR و اسنایپر؛ نشانه ثابت‌تر برای شلیک دور."],
["Bullet Loops","بولت لوپس","SR SG","زمان ریلود −۲۳٪","Kar98k، Win94، S1897 و S686؛ روی Kar98k بین این و چیک پد یکی را انتخاب می‌کنی."],
["Folding Stock","فولدینگ استاک","SMG","ورتیکال −۲۰٪ · ریکاوری +۱۵٪","فقط Micro UZI، MP9 و Skorpion؛ بدونش این‌ها خیلی می‌لرزند."]]]];
function attachGuideHTML(){
 const chips=`<div class="chips attachChips">${ATTACH_CLASSES.map(([k,t])=>`<button type="button" class="chip ${attachClass===k?"sel":""}" onclick="attachClass='${k}';render()">${t}</button>`).join("")}</div>`;
 const groups=ATTACH_GUIDE.map(([title,items])=>{
  const list=items.filter(x=>attachClass==="all"||x[2].split(" ").includes(attachClass));
  if(!list.length)return"";
  return `<section class="card attachCard"><h3>${title}</h3>${list.map(x=>`<div class="attachRow">
   <div class="attachName"><b dir="ltr">${x[0]}</b><span>${x[1]}</span><span class="attachCls" dir="ltr">${x[2]}</span></div>
   <p class="attachStats">${x[3]}</p><p class="muted small">${x[4]}</p></div>`).join("")}</section>`}).join("");
 return `<section class="card attachIntro"><h3>🔧 اتچمنت‌ها · Attachments</h3>
 <p class="muted small">فقط <b>PC و کنسول</b> — اتچمنت‌های PUBG Mobile فرق دارند و اینجا نیستند. درصدها مال پچ <b>44.2</b> است؛ روی بعضی تفنگ‌ها عدد کمی فرق می‌کند، توضیح داخل خود بازی ملاک نهایی است. کلاس تفنگت را بزن تا فقط اتچمنت‌های همان را ببینی.</p>${chips}</section>
 ${groups}
 <section class="card attachBuilds"><h3>🏆 ترکیب پیشنهادی سریع</h3>
 <ul class="rules"><li><b>AR:</b> کامپنسیتور + فور گریپ عمودی یا تیلتد + اسکوپ ۳ یا هایبرید + اکستندد کویک‌درا</li>
 <li><b>SMG:</b> کامپنسیتور SMG + لیزر یا تام گریپ + رد دات + اکستندد کویک‌درا</li>
 <li><b>DMR:</b> ساپرسور یا کامپنسیتور + تام گریپ یا لایت گریپ + اسکوپ ۶ + چیک پد</li>
 <li><b>SR اسنایپر:</b> ساپرسور + اسکوپ ۸ + بولت لوپس یا چیک پد</li>
 <li><b>شاتگان:</b> چوک + بولت لوپس؛ برای S12K کامپنسیتور AR + خشاب بزرگ</li></ul>
 <p class="muted small">⚠️ Angled Foregrip و Canted Sight از بازی حذف شده‌اند؛ جایشان Tilted Grip و Hybrid Scope آمده است.</p>
 <p class="small"><a href="https://pubg.com/en/news/9926" target="_blank" rel="noopener">منبع رسمی KRAFTON — آپدیت 41.1 ↗</a><br>
 <a href="https://mapwingman.com/en/pubg/weapon-tier-list" target="_blank" rel="noopener">جدول درصدها — پچ 44.2 ↗</a></p></section>`}

function mapsPage(){return `${head("کاستوم‌ها")}
 <section class="card customsIntro"><h3>🎮 کاستوم‌ها، مرتب و مرحله‌ای</h3>
  <div class="stepStrip"><span><b>۱</b> ثبت‌نام مود</span><i>‹</i><span><b>۲</b> درخواست مپ</span><i>‹</i><span><b>۳</b> انتخاب ساعت</span></div>
  <p class="muted small">هر کاستوم به <b>۶ نفر</b> برسه خودکار تأیید می‌شه. مپ، اتاق مخفی، اتچمنت، سلاح و چرخ مپ هم هرکدوم تب جدا دارن 👇</p></section>
 <div class="seg seg6 customsTabs">${[["modes","کاستوم‌ها"],["maps","مپ‌ها"],["wheel","🎡 چرخ مپ"],["secret","🔐 اتاق مخفی"],["attach","🔧 اتچمنت"],["weapons","🔫 سلاح‌ها"]].map(([k,t])=>`<button type="button" class="${mapTab===k?"on":""}" onclick="mapTab='${k}';render()">${t}</button>`).join("")}</div>
 ${mapTab==="wheel"?mapWheelHTML():mapTab==="weapons"?weaponGuideHTML():mapTab==="attach"?attachGuideHTML():mapTab==="secret"?secretRoomsHTML():mapTab==="maps"?`<div class="grid6">${MAPDATA.slice(0,9).map((m,i)=>`<button type="button" class="mapCard ${i===0?"first":""}" onclick="showMap('${m[0]}')"><img src="${m[1]}" alt="${m[0]}" loading="lazy"><b>${m[0]}</b><span class="prog">${m[2]}</span></button>`).join("")}</div>
 <div class="secHead"><h2>کاستوم‌های ویژه</h2></div>
 <div class="modeNeon"><button type="button" class="c1" onclick="go('tour')"><span class="ic">🪖</span>Classic</button>
 <button type="button" class="c2" onclick="go('tour')"><span class="ic">🎯</span>Arcade</button>
 <button type="button" class="c3" onclick="go('tour')"><span class="ic">🏆</span>Arena</button></div>`
 :modesPage()}`}

/* --- 223) Custom history (تاریخچه کاستوم‌ها): every approved custom
   result, newest first, grouped by the day it was recorded, with the
   chicken winners, K/A/D, rank and score. Mode/map are not stored on
   result rows, so nothing is invented — grouping is by recording day.
   Console/PC filter, player search, result photo when there is one.
   Approved results only; no SQL, no prizes. --- */
let histTab="all",histQuery="",histShowAll=false;
function histRankLabel(rp){return +rp>=50?"🍗 رتبه ۱":+rp>=35?"🥈 رتبه ۲":
 +rp>=25?"🥉 رتبه ۳":+rp>=15?"رتبه ۴ تا ۱۰":"رتبه ۱۱ به بعد"}
function customHistoryRows(){
 const q=histQuery.trim().toLowerCase();
 return db.scores.filter(x=>x.approved)
  .map(x=>({x,u:db.users.find(u=>u.id===x.userId)}))
  .filter(r=>r.u&&(histTab==="all"||groupOf(r.u)===histTab)
   &&(!q||r.u.displayName.toLowerCase().includes(q)))
  .sort((a,b)=>(+b.x.at||0)-(+a.x.at||0)||scorePoints(b.x)-scorePoints(a.x))}
function customHistoryListHTML(){
 const rows=customHistoryRows();
 if(!rows.length)return `<p class="muted" style="text-align:center;padding:16px">هنوز نتیجه تاییدشده‌ای توی تاریخچه نیست؛ بعد از اولین کاستوم و تایید مدیر، اینجا میاد 📜</p>`;
 const shown=histShowAll?rows:rows.slice(0,30);
 const groups={};
 shown.forEach(r=>{const d=+r.x.at?new Date(+r.x.at).toLocaleDateString("fa-IR",
   {weekday:"long",day:"numeric",month:"long",year:"numeric"}):"تاریخ نامشخص";
  (groups[d]=groups[d]||[]).push(r)});
 return Object.entries(groups).map(([day,list])=>{
  const wins=list.filter(r=>+r.x.rankPoints>=50);
  return `<h4 class="histDay">📅 ${esc(day)} <span>${list.length} نتیجه${wins.length?` · 🍗 ${wins.map(r=>esc(r.u.displayName)).join("، ")}`:""}</span></h4>
  ${list.map(({x,u})=>`<div class="histRow ${+x.rankPoints>=50?"win":""}">
    <span class="person"><img class="avatar" src="${safeImg(u.photo)}" alt="">
     <span class="personMain" onclick="showPlayer('${u.id}')"><b>${esc(u.displayName)}</b>
     <small>${esc(u.platform)} · ${histRankLabel(x.rankPoints)} · 💀 ${+x.kills||0} کیل · 🤝 ${+x.assists||0} اسیست · ☠️ ${+x.deaths||0} مرگ</small></span></span>
    ${x.photo&&/^https?:|^data:image/.test(x.photo)?`<a class="miniBtn" href="${esc(x.photo)}" target="_blank" rel="noopener">📸 عکس نتیجه</a>`:""}
    <span class="score">${scorePoints(x)} ⭐</span></div>`).join("")}`}).join("")
  +(rows.length>30?`<button type="button" class="miniBtn gold wide" style="margin-top:10px" onclick="histShowAll=!histShowAll;render()">${histShowAll?"کمتر نشون بده":"همه تاریخچه رو نشون بده ("+rows.length+" نتیجه)"}</button>`:"")}
function customHistoryHTML(){
 const all=db.scores.filter(x=>x.approved);
 const days=new Set(all.map(x=>+x.at?new Date(+x.at).toDateString():"?")).size;
 const chickens=all.filter(x=>+x.rankPoints>=50).length;
 return `<section class="card histCard" id="customHistory">
  <h3>📜 تاریخچه کاستوم‌ها · Custom History</h3>
  <p class="muted small">همه کاستوم‌های قبلی و نتیجه‌های تاییدشده مدیر، از تازه‌ترین تا قدیمی‌ترین؛ برنده‌های چیکن 🍗، کیل و اسیست و اسکور هر بازی اینجاست. فقط افتخار، بدون جایزه.</p>
  <div class="histStats"><span>📅 <b>${days}</b> روز کاستوم</span><span>🎮 <b>${all.length}</b> نتیجه تاییدشده</span><span>🍗 <b>${chickens}</b> چیکن</span></div>
  ${platformTabs(histTab,"histTab")}
  <div class="search"><span>🔍</span><input id="histQ" placeholder="جستجوی اسم پلیر توی تاریخچه..." value="${esc(histQuery)}" oninput="histQuery=this.value;document.getElementById('histList').innerHTML=customHistoryListHTML()"></div>
  <div id="histList">${customHistoryListHTML()}</div>
 </section>`}

function modesPage(){const pref=me()?localStorage.getItem("pubgModePref:"+meId)||"":"";
 return `<div class="secHead"><h2>🎯 اول سبک بازیت رو انتخاب کن</h2></div>
 <section class="card customsStyle">
 <div class="modeNeon" style="margin-bottom:10px">${[["solo","👤","Solo"],["duo","👥","Duo"],["squad","🛡️","Squad"]].map(([k,i,t],j)=>`<button type="button" class="c${j+1}" onclick="pickModePref('${k}')"><span class="ic">${i}</span>${t}${pref===k?" ✓":""}</button>`).join("")}</div>
 <div class="chips" style="margin:0">${["tpp","fpp","ranked","casual"].map(k=>`<button type="button" class="chip ${pref===k?"sel":""}" onclick="pickModePref('${k}')">${k.toUpperCase()}${pref===k?" ✓":""}</button>`).join("")}</div></section>
 <div class="secHead"><h2>🎮 مودهای کاستوم</h2></div>
 <p class="muted small collectionIntro">روی هر مود بزن، ثبت‌نام کن؛ بعدش مپ و ساعت رو جدا انتخاب می‌کنی. کنسول و PC جدا هستن.</p>
 <div class="modeGrid">${Object.entries(MODES).map(([k,m])=>`<section class="modeCard"><div class="mh" style="background-image:url(${MODEIMG[k]})"><h3>${m.name}</h3></div>
 <div class="mb"><p class="muted small">${m.desc} · ${m.maps.length} مپ</p>${customStatusHTML(k)}
 <button type="button" class="goldBtn wide" style="margin-top:10px" onclick="go('tour')">شرکت در ${m.name}</button></div></section>`).join("")}</div>
 <div class="secHead"><h2>📦 مجموعه کاستوم</h2></div>
 ${collectionBox("🕘","قرعه‌کشی ساعت","رأی‌گیری و قرعه‌کشی ساعت شروع کاستوم",timeDrawSection())}
 ${collectionBox("🎲","قرعه‌کشی اسکوادها","قرعه‌کشی دثمچ بین اسکوادها",drawSection())}
 ${collectionBox("📜","تاریخچه کاستوم‌ها","نتیجه‌های تأییدشده و چیکن‌های قبلی",customHistoryHTML())}`}

/* ===== Settings: ONE page. Every row is a button that opens its panel
   right under itself on this same page — no duplicate cards, no dead rows.
   Profile and settings are the same single page. ===== */
const SET_T={fa:{settings:"تنظیمات",account:"حساب کاربری",requests:"درخواست‌ها",notif:"اعلان‌ها",theme:"تم برنامه",lang:"زبان برنامه",quality:"کیفیت تصویر",install:"نصب برنامه",support:"پشتیبانی",about:"درباره ما",on:"روشن",off:"خاموش",loggedOut:"وارد نشده‌ای",signedIn:"وارد شده‌ای ✓",themeName:"سفید و نارنجی",high:"بالا",medium:"متوسط",low:"کم",logout:"خروج از حساب"},
en:{settings:"Settings",account:"Account",requests:"Requests",notif:"Notifications",theme:"Theme",lang:"Language",quality:"Image quality",install:"Install app",support:"Support",about:"About",on:"On",off:"Off",loggedOut:"Not signed in",signedIn:"Signed in ✓",themeName:"White & orange",high:"High",medium:"Medium",low:"Low",logout:"Log out"}};
function langPref(){try{return localStorage.getItem("pubg-set-lang")==="en"?"en":"fa"}catch(e){return"fa"}}
function T(){return SET_T[langPref()]}
function qualityPref(){try{return["high","medium","low"].includes(localStorage.getItem("pubg-set-quality"))?localStorage.getItem("pubg-set-quality"):"high"}catch(e){return"high"}}
/* ===== Themes: default white & orange + 20 more. Choice saved on this phone. ===== */
const THEME_KEYS=["soft","soft2","card","line","line2","txt","mut","accent","gold","gold2","mid","head","deep","deep2","deep3","logo","sel1","sel2","onSel"];
const THEMES=[
{id:"white-orange",fa:"سفید و نارنجی",en:"White & orange",ic:"🤍🧡",v:["#fff7ed","#ffedd5","#ffffff","#fed7aa","#fdba74","#2b1a08","#7c5a3a","#f97316","#ea580c","#ffb020","#fb923c","#c2410c","#431407","#9a3412","#7c2d12","#431407","#ffd166","#ff8a00","#3a1800"]},
{id:"white-blue",fa:"سفید و آبی",en:"White & blue",ic:"🤍💙",v:["#eff6ff","#dbeafe","#ffffff","#bfdbfe","#93c5fd","#0b1e33","#47617d","#0284c7","#0369a1","#7dd3fc","#60a5fa","#0369a1","#082f49","#075985","#0c4a6e","#082f49","#bae6fd","#38bdf8","#082f49"]},
{id:"white-green",fa:"سفید و سبز",en:"White & green",ic:"🤍💚",v:["#f0fdf4","#dcfce7","#ffffff","#bbf7d0","#86efac","#0c2417","#4d6b57","#16a34a","#15803d","#86efac","#34d399","#15803d","#052e16","#166534","#14532d","#052e16","#bbf7d0","#4ade80","#052e16"]},
{id:"white-purple",fa:"سفید و بنفش",en:"White & purple",ic:"🤍💜",v:["#faf5ff","#f3e8ff","#ffffff","#e9d5ff","#d8b4fe","#2a0a3d","#6b4d80","#a855f7","#7e22ce","#d8b4fe","#a855f7","#7e22ce","#3b0764","#6b21a8","#581c87","#3b0764","#e9d5ff","#c084fc","#3b0764"]},
{id:"white-pink",fa:"سفید و صورتی",en:"White & pink",ic:"🤍🩷",v:["#fdf2f8","#fce7f3","#ffffff","#fbcfe8","#f9a8d4","#3d0a24","#7d4a63","#db2777","#be185d","#f9a8d4","#ec4899","#be185d","#500724","#9d174d","#831843","#500724","#fbcfe8","#f472b6","#500724"]},
{id:"white-red",fa:"سفید و قرمز",en:"White & red",ic:"🤍❤️",v:["#fef2f2","#fee2e2","#ffffff","#fecaca","#fca5a5","#3d0a0a","#7d4a4a","#dc2626","#b91c1c","#fca5a5","#ef4444","#b91c1c","#450a0a","#991b1b","#7f1d1d","#450a0a","#fecaca","#f87171","#450a0a"]},
{id:"white-teal",fa:"سفید و فیروزه‌ای",en:"White & teal",ic:"🤍🩵",v:["#f0fdfa","#ccfbf1","#ffffff","#99f6e4","#5eead4","#042f2e","#3d6b66","#0d9488","#0f766e","#5eead4","#14b8a6","#0f766e","#042f2e","#115e59","#134e4a","#042f2e","#99f6e4","#2dd4bf","#042f2e"]},
{id:"cream-gold",fa:"کرم و طلایی",en:"Cream & gold",ic:"👑",v:["#fffbeb","#fef3c7","#ffffff","#fde68a","#fcd34d","#3a2a05","#7a6234","#d97706","#b45309","#fcd34d","#f59e0b","#b45309","#451a03","#92400e","#78350f","#451a03","#fde68a","#fbbf24","#451a03"]},
{id:"sky",fa:"آبی آسمانی",en:"Sky blue",ic:"☁️",v:["#e0f2fe","#bae6fd","#f0f9ff","#7dd3fc","#38bdf8","#082f49","#38607d","#0284c7","#0369a1","#7dd3fc","#0ea5e9","#075985","#082f49","#0369a1","#0c4a6e","#082f49","#e0f2fe","#7dd3fc","#082f49"]},
{id:"mint",fa:"نعنایی",en:"Mint",ic:"🌿",v:["#ecfdf5","#d1fae5","#ffffff","#a7f3d0","#6ee7b7","#064e3b","#3f7263","#059669","#047857","#6ee7b7","#10b981","#047857","#022c22","#065f46","#064e3b","#022c22","#a7f3d0","#34d399","#022c22"]},
{id:"lavender",fa:"یاسی",en:"Lavender",ic:"🪻",v:["#eef2ff","#e0e7ff","#ffffff","#c7d2fe","#a5b4fc","#1e1b4b","#55508a","#6366f1","#4f46e5","#a5b4fc","#6366f1","#4338ca","#1e1b4b","#4338ca","#3730a3","#1e1b4b","#c7d2fe","#818cf8","#1e1b4b"]},
{id:"peach",fa:"هلویی",en:"Peach",ic:"🍑",v:["#fff1e6","#ffe4cc","#ffffff","#ffd0a8","#ffab73","#3d1e08","#7d5a3d","#ea580c","#c2410c","#fdba74","#fdba74","#c2410c","#431407","#9a3412","#7c2d12","#431407","#ffe4cc","#fdba74","#431407"]},
{id:"lemon",fa:"لیموئی",en:"Lemon",ic:"🍋",v:["#fefce8","#fef9c3","#ffffff","#fef08a","#fde047","#3a3405","#6b642e","#ca8a04","#a16207","#fde047","#facc15","#854d0e","#422006","#854d0e","#713f12","#422006","#fef08a","#fde047","#422006"]},
{id:"dark-navy",fa:"سرمه‌ای تیره",en:"Dark navy",ic:"🌌",v:["#0f1e3d","#16294f","#1b3057","#2c4a7c","#3b639e","#f2f7ff","#a9c2e4","#38bdf8","#0ea5e9","#7dd3fc","#60a5fa","#7dd3fc","#050d1f","#a9c2e4","#cfe4ff","#f2f7ff","#bae6fd","#38bdf8","#082f49"]},
{id:"black-gold",fa:"مشکی و طلایی",en:"Black & gold",ic:"🖤👑",v:["#14100a","#1f1a10","#241d10","#4a3d1c","#6b571f","#fff8e6","#d8c391","#f59e0b","#d97706","#fbbf24","#f59e0b","#fcd34d","#000000","#e7cf8f","#f5e3ae","#fff8e6","#fde68a","#fbbf24","#451a03"]},
{id:"dark-purple",fa:"بنفش تیره",en:"Dark purple",ic:"🔮",v:["#1e1033","#2a1747","#2f1b52","#4c2f7d","#6d45a8","#f6f0ff","#c4b0e6","#a855f7","#9333ea","#c084fc","#a855f7","#d8b4fe","#0d0518","#c4b0e6","#e9d5ff","#f6f0ff","#e9d5ff","#c084fc","#3b0764"]},
{id:"forest",fa:"جنگلی",en:"Forest",ic:"🌲",v:["#0c2417","#123320","#163d27","#245c3a","#2f7a4c","#effaf1","#a7d3b5","#22c55e","#16a34a","#4ade80","#34d399","#86efac","#03130a","#a7d3b5","#d1fae5","#effaf1","#bbf7d0","#4ade80","#052e16"]},
{id:"fire",fa:"آتشین",en:"Fire",ic:"🔥",v:["#2b0d0d","#3d1212","#471818","#6e2626","#943232","#fff1f1","#e3aaaa","#ef4444","#dc2626","#f87171","#f97316","#fca5a5","#170404","#e3aaaa","#fee2e2","#fff1f1","#fecaca","#f87171","#450a0a"]},
{id:"neon",fa:"نئون سایبری",en:"Neon cyber",ic:"🕹️",v:["#07131f","#0a1f30","#0d2739","#155e75","#0e7490","#ecfeff","#93c5d8","#06b6d4","#0891b2","#22d3ee","#e879f9","#67e8f9","#020a12","#93c5d8","#a5f3fc","#ecfeff","#a5f3fc","#22d3ee","#083344"]},
{id:"military",fa:"ارتشی",en:"Military",ic:"🪖",v:["#1c2113","#262d19","#2e3620","#4a5732","#647544","#f4f7e8","#c2cda3","#84cc16","#65a30d","#a3e635","#a3b86b","#bef264","#0d1006","#c2cda3","#e7f0c8","#f4f7e8","#d9f99d","#a3e635","#1a2e05"]},
{id:"sunset",fa:"غروب بنفش",en:"Purple sunset",ic:"🌇",v:["#2b1230","#3a1840","#421e47","#63305e","#85407a","#fff2f7","#e0b3d6","#f472b6","#db2777","#fb923c","#f472b6","#f9a8d4","#170818","#e0b3d6","#fce7f3","#fff2f7","#fbcfe8","#fb923c","#500724"]},
{id:"sunrise",fa:"طلوع",en:"Sunrise",ic:"🌅",v:["#fff1e6","#ffe0cc","#fffaf5","#ffd3b3","#ffb98a","#3d1e08","#8a5a3d","#f97316","#ea580c","#fda4af","#fb923c","#c2410c","#431407","#9a3412","#7c2d12","#431407","#fecdd3","#fb923c","#431407"]},
{id:"morning",fa:"صبح",en:"Morning",ic:"🌤️",v:["#f0f9ff","#e0f2fe","#ffffff","#bae6fd","#7dd3fc","#0c2d48","#4a6b82","#0284c7","#f59e0b","#fde68a","#38bdf8","#0369a1","#082f49","#0369a1","#0c4a6e","#082f49","#fef3c7","#38bdf8","#082f49"]},
{id:"afternoon",fa:"بعدازظهر",en:"Afternoon",ic:"☀️",v:["#fffbeb","#fef3c7","#ffffff","#fde68a","#fcd34d","#3a2a05","#7a6234","#d97706","#b45309","#fbbf24","#f59e0b","#92400e","#451a03","#92400e","#78350f","#451a03","#fde68a","#f59e0b","#451a03"]},
{id:"sunset-orange",fa:"غروب",en:"Sunset",ic:"🌇",v:["#fff1e6","#ffe4cc","#fffaf5","#fed7aa","#fdba74","#431407","#7c4a2d","#ea580c","#c2410c","#fbbf24","#fb923c","#9a3412","#431407","#9a3412","#7c2d12","#431407","#ffedd5","#fb923c","#431407"]},
{id:"night",fa:"شب",en:"Night",ic:"🌙",v:["#000000","#111111","#000000","#222222","#333333","#ffffff","#ffffff","#ff8a00","#ff8a00","#ff8a00","#ff8a00","#ffffff","#000000","#ffffff","#ffffff","#ffffff","#ffffff","#ff8a00","#000000"]}];
function themeById(id){return THEMES.find(t=>t.id===id)||THEMES[0]}
function themePref(){try{return themeById(localStorage.getItem("pubg-set-theme")).id}catch(e){return"white-orange"}}
/* Auto day/night by the phone CLOCK only (owner fix 2026-12-29):
   daytime hours are always a LIGHT theme even if the phone itself
   is in dark mode; dark night theme only 20:00-05:00. Default ON;
   can be disabled in Settings -> Theme, and picking a theme by hand
   turns auto off so the manual choice sticks. */
function autoThemeOn(){try{if(!localStorage.getItem("pubg-theme-hour-v87")){localStorage.setItem("pubg-set-auto-theme","1");localStorage.setItem("pubg-theme-hour-v87","1")}return localStorage.getItem("pubg-set-auto-theme")!=="0"}catch(e){return true}}
function themeForHour(h){h=(+h||0)%24;
 /* owner fix 2026-12-29: daytime background stays the main
    white & orange theme (no yellow afternoon/blue morning);
    only night 20:00-05:00 is dark. Time themes remain
    available as manual choices in Settings. */
 return h>=5&&h<20?"white-orange":"night"}
function autoThemeId(){/* clock only: day hours = light, 20-5 = night */
 return themeForHour(new Date().getHours())}
function effectiveThemeId(){return autoThemeOn()?autoThemeId():themePref()}
function autoThemeStateText(){if(!autoThemeOn())return"خاموشه؛ تم دستی خودت فعاله";
 const t=themeById(autoThemeId());
 return `${t.ic} طبق ساعت گوشیته؛ تم «${t.fa}» فعاله`}
function paintThemeSettings(){const t=themeById(effectiveThemeId()),auto=autoThemeOn();
 document.querySelectorAll(".themeBtn").forEach(b=>{const sel=!auto&&b.dataset.theme===themePref();
  b.classList.toggle("sel",sel);b.setAttribute("aria-pressed",String(sel));
  const ck=b.querySelector(".ck");if(ck)ck.textContent=sel?"✓":""});
 const sw=document.getElementById("autoThemeSwitch");
 if(sw){sw.classList.toggle("on",auto);sw.setAttribute("aria-pressed",String(auto))}
 const v=document.getElementById("setVal-theme");
 if(v)v.innerHTML=`<span class="themePill" style="background:linear-gradient(135deg,${t.v[16]},${t.v[17]} 48%,${t.v[7]});color:${t.v[18]}">${auto?"🌗 ":""}${t.ic} ${themeName(t)}</span>`;
 const st=document.getElementById("autoThemeState");
 if(st)st.textContent=autoThemeStateText()}
function setAutoTheme(btn){const on=!autoThemeOn();
 try{localStorage.setItem("pubg-set-auto-theme",on?"1":"0")}catch(e){}
 applyTheme();paintThemeSettings();
 const en=langPref()==="en";
 toast(on?(en?"🌗 Auto day/night by clock: on":"🌗 روز و شب خودکار با ساعت: روشن")
        :(en?"🎨 Auto day/night: off":"🎨 روز و شب خودکار: خاموش"))}
/* re-check the clock every minute so day->night flips while open */
try{setInterval(()=>{if(autoThemeOn()){applyTheme();paintThemeSettings()}},60000)}catch(e){}
function themeName(t){return langPref()==="en"?t.en:t.fa}
function applyTheme(id){const t=themeById(id||effectiveThemeId()),r=document.documentElement.style;
 THEME_KEYS.forEach((k,i)=>r.setProperty("--"+k,t.v[i]));
 r.setProperty("--bg",t.v[0]);
 r.setProperty("--rgb",`linear-gradient(90deg,${t.v[1]},${t.v[10]},${t.v[7]},${t.v[8]},${t.v[9]},${t.v[1]})`);
 document.documentElement.dataset.theme=t.id;if(document.body)document.body.dataset.theme=t.id;
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t.v[7]);
 return t}
function setTheme(id){/* picking a theme by hand disables auto day/night */
 try{localStorage.setItem("pubg-set-theme",themeById(id).id);
     localStorage.setItem("pubg-set-auto-theme","0")}catch(e){}
 const t=applyTheme();paintThemeSettings();
 toast("🎨 "+themeName(t)+" ✓")}
function applyQuality(){const q=qualityPref();document.body.dataset.quality=q;document.body.classList.remove("q-high","q-medium","q-low");document.body.classList.add("q-"+q)}
let setOpen="account";
function toggleSet(k){setOpen=setOpen===k?"":k;
 document.querySelectorAll(".setItem").forEach(el=>{const open=el.dataset.set===setOpen;
  el.classList.toggle("open",open);
  el.querySelector(".setRow")?.setAttribute("aria-expanded",String(open));
  const panel=el.querySelector(".setPanel");if(panel)panel.hidden=!open});
 if(setOpen==="notif"&&typeof markNotifsSeen==="function")markNotifsSeen()
 if(setOpen==="feedback")loadPlayerFeedback()
 if(setOpen)document.getElementById("set-"+setOpen)?.scrollIntoView({block:"nearest",behavior:"smooth"})}
function setNotif(btn){const on=!btn.classList.contains("on");btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));
 localStorage.setItem("pubg-set-notif",on?"1":"0");const v=document.getElementById("setVal-notif");if(v)v.textContent=on?T().on:T().off;
 toast(on?"🔔 "+T().notif+": "+T().on:"🔕 "+T().notif+": "+T().off)}
/* 27) Custom entry sound: an original short military-style chime made
   live with WebAudio (no audio file, no download, works offline).
   Plays only after a SUCCESSFUL custom registration; a bigger
   fanfare when that registration makes the custom auto-accepted
   (reaches 6). Default on; switch lives in Settings -> Notifications. */
function customSoundOn(){try{return localStorage.getItem("pubg-set-custom-sound")!=="0"}catch(e){return true}}
let customAudioCtx=null;
function ensureCustomAudio(force){
 if(!force&&!customSoundOn())return null;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 try{if(!customAudioCtx)customAudioCtx=new AC();
  if(customAudioCtx.state==="suspended")customAudioCtx.resume();
  return customAudioCtx}catch(e){return null}}
/* Called on the register tap itself so the browser unlocks audio
   before the async registration finishes. */
function primeCustomEntrySound(){ensureCustomAudio(false)}
function playCustomEntrySound(accepted,force){
 const ctx=ensureCustomAudio(force);if(!ctx)return false;
 try{
  const t0=ctx.currentTime+0.02;
  const master=ctx.createGain();master.gain.value=0.9;
  const comp=ctx.createDynamicsCompressor();
  master.connect(comp);comp.connect(ctx.destination);
  const tone=(freq,at,dur,type,vol,slideTo)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
   o.type=type;o.frequency.setValueAtTime(freq,t0+at);
   if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t0+at+dur);
   f.type="lowpass";f.frequency.value=type==="sawtooth"?1800:5200;
   g.gain.setValueAtTime(0.0001,t0+at);
   g.gain.exponentialRampToValueAtTime(vol,t0+at+0.018);
   g.gain.exponentialRampToValueAtTime(0.0001,t0+at+dur);
   o.connect(f);f.connect(g);g.connect(master);
   o.start(t0+at);o.stop(t0+at+dur+0.05)};
  const drum=(at,vol)=>tone(150,at,0.22,"sine",vol,52);
  const click=at=>{ /* metallic bolt click */
   const len=Math.floor(ctx.sampleRate*0.045),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
   const src=ctx.createBufferSource();src.buffer=buf;
   const f=ctx.createBiquadFilter();f.type="highpass";f.frequency.value=2600;
   const g=ctx.createGain();g.gain.value=0.16;
   src.connect(f);f.connect(g);g.connect(master);src.start(t0+at)};
  drum(0,0.5);click(0.02);
  /* rising horn-like notes: entered the custom */
  [[392,0.05],[523.25,0.17],[659.25,0.29]].forEach(([fr,at])=>{
   tone(fr,at,0.34,"sawtooth",0.11);tone(fr*2,at,0.3,"triangle",0.055)});
  if(accepted){ /* reached 6: full fanfare + drum roll */
   drum(0.42,0.42);drum(0.54,0.42);click(0.55);
   [[783.99,0.44],[1046.5,0.58]].forEach(([fr,at])=>{
    tone(fr,at,0.55,"sawtooth",0.12);tone(fr*2,at,0.5,"triangle",0.06)});
   drum(0.72,0.55)}
  if(navigator.vibrate)navigator.vibrate(accepted?[55,45,55,45,90]:35);
  return true}catch(e){return false}}
function setCustomSound(btn){const on=!btn.classList.contains("on");
 btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));
 try{localStorage.setItem("pubg-set-custom-sound",on?"1":"0")}catch(e){}
 const en=langPref()==="en";
 toast(on?(en?"🔊 Custom entry sound: on":"🔊 صدای ورود کاستوم: روشن")
        :(en?"🔇 Custom entry sound: off":"🔇 صدای ورود کاستوم: خاموش"));
 if(on)playCustomEntrySound(false,true)}
function previewCustomSound(accepted){
 const ok=playCustomEntrySound(!!accepted,true),en=langPref()==="en";
 toast(ok?(accepted?(en?"🏆 Auto-accepted fanfare":"🏆 صدای تأیید خودکار کاستوم")
                  :(en?"🔊 Custom entry sound":"🔊 صدای ورود کاستوم"))
        :(en?"Sound is not available in this browser":"صدا روی این مرورگر در دسترس نیست"))}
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

/* v86 recovery-email reminder card (home) + settings section. Shown
   only while the signed-in player has NO recovery email registered. */
function recoveryEmailCardHTML(){
 if(typeof recoveryMissing!=="function"||!recoveryMissing())return "";
 return `<section class="recoveryCard" aria-label="ایمیل بازیابی رمز">
  <div class="guestRegTxt"><b>📧 ایمیل بازیابی رمز رو ثبت کن</b>
  <span>هنوز ایمیلی برای حسابت ثبت نکردی؛ اگه رمزت یادت بره، پیام بازیابی فقط به ایمیلی میاد که از قبل گذاشته باشی.</span></div>
  <div class="guestRegBtns"><button type="button" class="goldBtn" onclick="setOpen='account';go('settings')">ثبت ایمیل 📧</button></div>
 </section>`}
function recoveryEmailPanelHTML(en){
 const known=typeof recoveryKnown!=="undefined"&&recoveryKnown;
 const email=known?myRecoveryEmail:null;
 const status=!known?(en?"Loading…":"در حال بررسی…")
  :email?(myRecoveryVerified
    ?(en?`✅ Registered and verified: <b dir="ltr">${esc(email)}</b>`:`✅ ثبت و تأیید شده: <b dir="ltr">${esc(email)}</b>`)
    :(en?`📧 Registered: <b dir="ltr">${esc(email)}</b> — open the confirmation email we sent to verify it.`:`📧 ثبت شده: <b dir="ltr">${esc(email)}</b> — ایمیل تأییدی که فرستادیم رو باز کن و روش بزن تا فعال بشه.`))
  :(en?"⚠️ No recovery email yet. Until you add one, the site will keep reminding you here and in the bell 🔔"
      :"⚠️ هنوز ایمیل بازیابی نداری. تا وقتی ثبتش نکنی، سایت اینجا و داخل زنگوله بهت اعلان می‌ده 🔔");
 return `<h4 style="margin:18px 0 4px">📧 ${en?"Password recovery email":"ایمیل بازیابی رمز"}</h4>
  <p class="muted small">${en?"If you ever forget your password, the recovery message is emailed to this address only. It stays private — other players never see it."
   :"اگه یه روز رمزت یادت رفت، پیام بازیابی رمز فقط به همین ایمیل میاد. ایمیلت خصوصی می‌مونه و هیچ بازیکنی نمی‌بینتش."}</p>
  <p class="muted small" id="recoveryEmailStatus">${status}</p>
  <label>${en?"Recovery email":"ایمیل بازیابی"}</label>
  <input class="plain" id="pRecoveryEmail" type="email" autocomplete="email" dir="ltr" placeholder="you@example.com" value="${esc(email||"")}">
  <p class="muted small">${en?"To save or remove it, first write your current username and password above (account security)."
   :"برای ثبت یا حذفش، اول یوزرنیم و رمز فعلی رو بالا در بخش امنیت حساب بنویس."}</p>
  <div class="chips" style="margin-top:7px">
   <button type="button" class="miniBtn gold" onclick="setRecoveryEmail()">${email?(en?"Change email 📧":"عوض کردن ایمیل 📧"):(en?"Save email 📧":"ثبت ایمیل 📧")}</button>
   ${email?`<button type="button" class="miniBtn danger" onclick="removeRecoveryEmail()">${en?"Remove email":"حذف ایمیل"}</button>`:""}
  </div>`}
function accountPanel(){const u=me(),en=langPref()==="en";
 if(!u)return `<p class="muted small">${en?"Sign in with one username and one password, or create an account. A recovery email is optional, only for a forgotten password.":"با یک یوزرنیم و یک رمز وارد شو، یا حساب بساز. ایمیل بازیابی اختیاریه و فقط برای فراموشی رمزه."}</p>${auth(false,true)}`;
 const st=playerStats(u.id);
 return `${profile3DHTML(u)}
  ${loyaltyHTML(u)}
  ${progressChartHTML(u.id)}
  ${medalsHTML(u.id,true)}
  <label>${en?"Display name":"اسم نمایشی"}</label><input class="plain" id="pName" value="${esc(u.displayName)}">
  <label>${en?"New login username (optional)":"یوزرنیم ورود جدید (اختیاری)"}</label><input class="plain" id="pUser" placeholder="${en?"Only if you want to change it":"فقط اگر می‌خوای عوضش کنی"}">
  <label>${en?"Platform":"پلتفرم"}</label><select class="plain" id="pPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${u.platform===p?"selected":""}>${p}</option>`).join("")}</select>
  <label>PUBG ID</label><input class="plain" id="pPubg" value="${esc(u.pubgId||"")}">
  <label>Bio</label><input class="plain" id="pBio" maxlength="300" value="${esc(u.bio||localStorage.getItem("pubgBio:"+meId)||"")}">
  <label>${en?"Nickname / title (small beside your name in chat)":"لقب (کوچک کنار اسمت توی چت میاد)"}</label>
  <input class="plain" id="pTitle" maxlength="24" placeholder="${en?"e.g. 👑 Chicken King":"مثلاً 👑 سلطان چیکن"}" value="${esc(nicknameOf(u.id))}">
  <div class="chips" style="margin-top:7px">${NICK_PRESETS.map(n=>`<button type="button" class="chip" onclick="pickNickname(decodeURIComponent('${jsArg(n)}'))">${esc(n)}</button>`).join("")}</div>
  <p class="muted small">${en?"Pick a preset or write your own, then Save details. It shows small beside your name in global and squad chat.":"یکی از اینا رو انتخاب کن یا لقب خودت رو بنویس، بعد «ذخیره مشخصات» رو بزن. لقبت کوچک کنار اسمت توی چت سراسری و چت اسکواد دیده می‌شه."}</p>
  <div class="photoUpload">
   <label class="photoUploadBtn" for="pPhoto" aria-label="${en?"Change profile photo":"عوض کردن عکس پروفایل"}">
    <img id="pPhotoPrev" class="avatar photoUploadImg" src="${safeImg(u.photo)}" alt="">
    <span class="photoCam">📷</span></label>
   <span class="photoUploadTxt"><b>${en?"Profile photo":"عکس پروفایل"}</b>
    <small>${en?"Tap the photo and pick a new one — it saves immediately, no Save button needed. JPG/PNG works best."
      :"روی عکس بزن و عکس جدید انتخاب کن؛ همون لحظه ذخیره می‌شه و لازم نیست دکمه ذخیره رو بزنی. JPG یا PNG بهتره."}</small>
    <span class="photoUploadBtns">
     <label class="miniBtn gold" for="pPhoto">📷 ${u.photo?(en?"Change photo":"عوض کردن عکس"):(en?"Add photo":"گذاشتن عکس")}</label>
     ${u.photo?`<button type="button" class="miniBtn danger" onclick="removeProfilePhoto()">🗑️ ${en?"Remove":"حذف عکس"}</button>`:""}
    </span>
    <small id="pPhotoStatus" class="photoStatus" role="status"></small></span>
   <input class="photoFileInput" id="pPhoto" type="file" accept="image/*" aria-label="${en?"Profile photo":"عکس پروفایل"}" onchange="uploadProfilePhoto(this)">
  </div>
  <button type="button" class="goldBtn wide" onclick="saveProfile()">${en?"Save details":"ذخیره مشخصات"}</button>
  <h4 style="margin:16px 0 4px">🔐 ${en?"Account security":"امنیت حساب"}</h4>
  <p class="muted small">${en?"Changing your username or password needs your current username and password.":"برای عوض کردن یوزرنیم یا رمز، یوزرنیم و رمز فعلی لازم است."}</p>
  <label>${en?"Current username":"یوزرنیم فعلی"}</label><input class="plain" id="pCurUser" autocomplete="username">
  <label>${en?"Current password":"رمز فعلی"}</label><input class="plain" id="pCurPass" type="password" autocomplete="current-password">
  <label>${en?"New password (min 8)":"رمز جدید (حداقل ۸ حرف)"}</label><input class="plain" id="pNewPass" type="password" autocomplete="new-password" minlength="8" maxlength="128">
  <button type="button" class="miniBtn gold" style="margin-top:9px" onclick="changePassword()">${en?"Change password":"عوض کردن رمز عبور"}</button>
  ${recoveryEmailPanelHTML(en)}`}
function requestsPanel(){const en=langPref()==="en";
 const inc=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending");
 const sqc=squadRequestCounts(),inv=sqc.inv,sqInc=sqc.inc,sqOut=sqc.out;
 const row=(name,fn,id)=>`<div class="chRow"><span>${esc(name)}</span><span><button type="button" class="miniBtn gold" onclick="${fn}('${id}',true)">${en?"Accept":"قبول"}</button> <button type="button" class="miniBtn" onclick="${fn}('${id}',false)">${en?"Reject":"رد"}</button></span></div>`;
 const parts=[];
 if(inc.length)parts.push(`<h4>${en?"Friend requests":"درخواست‌های دوستی"} (${inc.length})</h4>`+inc.map(r=>{
   const x=db.users.find(y=>y.id===r.from);if(!x)return"";
   return `<div class="friendCard"><span class="friendAvatarWrap"><img class="avatar friendAvatar" src="${safeImg(x.photo)}" alt=""><span class="friendDot ${isOnline(x)?"on":""}"></span></span><span class="friendMain" onclick="showPlayer('${x.id}')"><b>${esc(x.displayName)}</b><small>${esc(x.platform)}${x.pubgId?" · PUBG ID: "+esc(x.pubgId):""}</small></span><span class="friendActions"><button type="button" class="friendBtn accept" onclick="friendAnswer('${r.id}',true)">${en?"Accept":"✅ قبول"}</button><button type="button" class="friendBtn reject" onclick="friendAnswer('${r.id}',false)">${en?"Reject":"✖ رد"}</button></span></div>`}).join("")
  +`<button type="button" class="miniBtn gold" style="margin-top:8px" onclick="friendTab='req';friendTabTouched=true;go('friends')">${en?"Open friends page":"👥 رفتن به صفحه دوستان"}</button>`);
 if(inv.length)parts.push(`<h4>${en?"Squad invites":"🛡️ دعوت‌های اسکواد"}</h4>`+inv.map(r=>squadReqCardHTML(r,"inv")).join(""));
 if(sqInc.length)parts.push(`<h4>${en?"Squad join requests":"🛡️ درخواست‌های عضویت اسکواد"}</h4>`+sqInc.map(r=>squadReqCardHTML(r,"inc")).join(""));
 if(sqOut.length)parts.push(`<h4>${en?"My squad requests":"⏳ درخواست‌های عضویت من"}</h4>`+sqOut.map(r=>squadReqCardHTML(r,"out")).join(""));
 const tmN=teammateIncomingCount();
 if(tmN)parts.push(`<h4>🤝 درخواست‌های هم‌تیمی (${tmN})</h4><p class="muted small">در بخش دوستان ← درخواست هم‌تیمی قبول یا رد کن.</p>`);
 return parts.join("")||`<p class="muted small">${en?"No requests right now.":"الان درخواستی نیست."}</p>`}
async function sendSupport(){const name=(document.getElementById("supName")?.value||"").trim().slice(0,80);
 const msg=(document.getElementById("supMsg")?.value||"").trim().slice(0,2000);
 const out=document.getElementById("supOut");if(!msg){if(out)out.textContent="✍️ اول پیامت رو بنویس.";return}
 const u=me();const row={name:name||u?.displayName||"مهمان",message:msg,platform:u?.platform||"",pubg_id:u?.pubgId||"",user_id:(typeof meId!=="undefined"&&meId&&String(meId).length>20)?meId:null};
 try{if(typeof sb!=="undefined"&&sb){const{error}=await sb.from("support_messages").insert(row);if(error)throw error;
  if(out)out.textContent="✅ پیامت رسید؛ مدیر می‌بینه و جواب می‌ده.";document.getElementById("supMsg").value="";toast("🎧 پیام پشتیبانی ارسال شد ✓");return}
  throw new Error("offline")}catch(e){
  const q=JSON.parse(localStorage.getItem("pubgSupportQueue")||"[]");q.push({...row,at:new Date().toISOString()});
  localStorage.setItem("pubgSupportQueue",JSON.stringify(q));
  if(out)out.textContent="📩 پیامت روی گوشی ذخیره شد و وقتی جدول پشتیبانی فعال بشه خودکار ارسال می‌شه.";toast("📩 پیام ذخیره شد")}}
async function flushSupport(){try{const q=JSON.parse(localStorage.getItem("pubgSupportQueue")||"[]");
 if(!q.length||typeof sb==="undefined"||!sb)return;const rest=[];
 for(const r of q){const{error}=await sb.from("support_messages").insert({name:r.name,message:r.message,platform:r.platform,pubg_id:r.pubg_id,user_id:r.user_id});if(error)rest.push(r)}
 localStorage.setItem("pubgSupportQueue",JSON.stringify(rest))}catch(e){}}
function settingsPage(){const u=me(),t=T(),en=langPref()==="en",q=qualityPref();
 const notifOn=localStorage.getItem("pubg-set-notif")!=="0";
 const reqCount=u?db.friendReqs.filter(r=>r.to===meId&&r.status==="pending").length
   +db.squadReqs.filter(r=>r.userId===meId&&r.status==="invited").length
   +db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId)).length+teammateIncomingCount():0;
 const opt=(attrs,label,sel)=>`<button type="button" class="optBtn ${sel?"sel":""}" aria-pressed="${sel}" ${attrs}>${label}${sel?" ✓":""}</button>`;
 return `${head(t.settings)}
 <section class="card settingsCard">
 ${setItem("account","👤",t.account,u?`${esc(u.displayName)} · ${t.signedIn}`:t.loggedOut,accountPanel())}
 ${u?setItem("requests","📩",t.requests,reqCount?String(reqCount):"—",requestsPanel()):""}
 ${setItem("notif","🔔",t.notif,notifOn?t.on:t.off,
   `<div class="row between"><span>${t.notif}</span><button type="button" class="switch ${notifOn?"on":""}" aria-label="${t.notif}" aria-pressed="${notifOn}" onclick="setNotif(this)"></button></div>
    ${matchReminderSettingsHTML(en)}
    <div class="soundRow"><div class="row between"><span>🔊 ${en?"Custom entry sound":"صدای ورود کاستوم"}</span><button type="button" class="switch ${customSoundOn()?"on":""}" aria-label="${en?"Custom entry sound":"صدای ورود کاستوم"}" aria-pressed="${customSoundOn()}" onclick="setCustomSound(this)"></button></div>
    <p class="muted small">${en?"Plays when you successfully join a custom; a bigger fanfare when it reaches 6 and is auto-accepted.":"وقتی با موفقیت وارد کاستوم بشی پخش می‌شه؛ وقتی کاستوم به ۶ نفر برسه و خودکار تأیید بشه، صدای بزرگ‌تری میاد."}</p>
    <div class="chips"><button type="button" class="miniBtn gold" onclick="previewCustomSound(false)">▶️ ${en?"Test entry sound":"تست صدای ورود"}</button><button type="button" class="miniBtn" onclick="previewCustomSound(true)">🏆 ${en?"Test fanfare":"تست صدای تأیید"}</button></div></div>
    ${notifs().map(([a,b])=>`<div class="chRow"><span><b>${esc(a)}</b><br><span class="muted small" style="white-space:pre-line">${esc(b)}</span></span></div>`).join("")}`)}
 ${setItem("theme","🎨",t.theme,(()=>{const ct=themeById(effectiveThemeId());return `<span class="themePill" style="background:linear-gradient(135deg,${ct.v[16]},${ct.v[17]} 48%,${ct.v[7]});color:${ct.v[18]}">${autoThemeOn()?"🌗 ":""}${ct.ic} ${themeName(ct)}</span>`})(),
   `<div class="soundRow" style="border-top:0;margin-top:0;padding-top:0"><div class="row between"><span>🌗 ${en?"Auto day/night by clock":"روز و شب خودکار با ساعت"}</span><button type="button" id="autoThemeSwitch" class="switch ${autoThemeOn()?"on":""}" aria-label="${en?"Auto day/night by clock":"روز و شب خودکار با ساعت"}" aria-pressed="${autoThemeOn()}" onclick="setAutoTheme(this)"></button></div>
    <p class="muted small"><span id="autoThemeState">${autoThemeStateText()}</span><br>${en?"By your phone clock: 🤍🧡 white & orange in daytime 5–20, 🌙 night 20–5. Turn it off here, or pick a theme below to switch to manual.":"فقط با ساعت گوشی عوض می‌شه: 🤍🧡 روزها سفید و نارنجی ۵ تا ۲۰، 🌙 شب‌ها تیره ۲۰ تا ۵. از همینجا خاموشش کن، یا یه تم از پایین انتخاب کن تا دستی بشه."}</p></div>
    <p class="muted small"><b>${THEMES.length} ${en?"themes":"تم"}</b> — ${en?"tap one:":"یکی رو بزن:"}</p><div class="themeGrid">${THEMES.map(th=>{const sel=!autoThemeOn()&&themePref()===th.id;return `<button type="button" class="themeBtn ${sel?"sel":""}" data-theme="${th.id}" aria-pressed="${sel}" onclick="setTheme('${th.id}')"><span class="sw" style="background:linear-gradient(135deg,${th.v[1]} 0 45%,${th.v[7]} 45% 75%,${th.v[8]} 75%)"></span><span>${th.ic} ${themeName(th)}</span><span class="ck">${sel?"✓":""}</span></button>`}).join("")}</div>
    <p class="muted small">${en?THEMES.length+" themes. Your choice is saved on this phone.":THEMES.length+" تم؛ انتخابت روی همین گوشی ذخیره می‌شه."}</p>`)}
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
   `<p class="muted small">${en?"Message the tournament manager directly. Your message is saved and the manager will see it.":"مستقیم به مدیر پیام بده؛ پیامت ذخیره می‌شه و مدیر می‌بینه."}</p>
    <label class="fld"><span>${en?"Your name":"اسمت"}</span><input id="supName" maxlength="80" placeholder="${en?"Player name":"اسم پلیر"}" value="${u?esc(u.displayName):""}"></label>
    <label class="fld"><span>${en?"Message":"پیامت"}</span><textarea id="supMsg" rows="4" maxlength="2000" placeholder="${en?"Write your problem or question...":"مشکل یا سؤالت رو بنویس..."}"></textarea></label>
    <button type="button" class="goldBtn wide" onclick="sendSupport()">${en?"Send to manager 🎧":"ارسال به مدیر 🎧"}</button>
    <p class="muted small" id="supOut"></p>
    <div class="chips"><button type="button" class="optBtn" onclick="go('tour')">${en?"Tournament rules":"قوانین تورنمنت"}</button>
    <button type="button" class="optBtn" onclick="copySiteLink()">${en?"Copy site link":"کپی لینک سایت"}</button></div>`)}
 ${setItem("lobbymusic","🎵",en?"Lobby entry music":"آهنگ ملایم لابی",lobbyMusicOn()?(en?"On":"روشن"):(en?"Off":"خاموش"),
   `<div class="row between"><span>🎵 ${en?"Gentle music when entering the lobby":"آهنگ ملایم موقع ورود به لابی"}</span><button type="button" id="lobbyMusicSwitch" class="switch ${lobbyMusicOn()?"on":""}" aria-label="${en?"Lobby entry music":"آهنگ ملایم لابی"}" aria-pressed="${lobbyMusicOn()}" onclick="setLobbyMusic(this)"></button></div>
    <p class="muted small">${en?"When you join the squad (6-person) or lobby voice chat, a soft gentle tune plays just for you, quietly. Turn it off here anytime; it also stops when you leave the chat or a squad song starts.":"وقتی وارد چت صوتی اسکواد (۶ نفره) یا لابی می‌شی، یه آهنگ ملایم و آروم فقط برای خودت پخش می‌شه. هر وقت خواستی از همینجا قطعش کن؛ با خروج از چت یا شروع آهنگ اسکواد هم خودش قطع می‌شه."}</p>
    <div class="chips"><button type="button" class="miniBtn gold" onclick="previewLobbyMusic()">▶️ ${en?"Test gentle music":"تست آهنگ ملایم"}</button><button type="button" class="miniBtn" onclick="stopLobbyEntryMusic();toast('🔇 آهنگ ملایم قطع شد')">⏹️ ${en?"Stop now":"همین الان قطع کن"}</button></div>`)}
 ${setItem("feedback","💬",en?"Player feedback":"نظرخواهی از بازیکن‌ها",feedbackSummaryValue(),feedbackPanelHTML(en))}
 ${setItem("about","ℹ️",t.about,"",
   `<p class="muted small"><b>Pubg console</b> · Console / PC<br>${en?"Friendly PUBG tournaments for Iran's console and PC community. No prizes — just for fun and ranking.":"تورنمنت دوستانه پابجی برای جامعه کنسول و PC ایران. بدون جایزه — فقط برای تفریح و رتبه."}</p>
    <p class="muted small">🎮 Deathmatch · Instate Battle Royale · Battle Royale<br>🖥️ PC و 🎮 کنسول جدا از هم<br>🎯 چالش‌ها · 🏆 لیدربورد · 👥 اسکواد و دوستان<br>🎧 سؤال یا مشکلی داری؟ از بخش «پشتیبانی» همین صفحه به مدیر پیام بده.</p>
    <p class="small" dir="ltr" style="text-align:center;font-weight:700;color:var(--acc,#f97316)">Creators:Amirooo91&amp;Sassan4436</p>`)}
 ${u?`<button type="button" class="logout" onclick="logout()">${t.logout} ⎋</button>`:""}
 </section>`}

/* ===== Player Videos: up to 1 minute, bilingual category only =====
   No "custom" and no "I killed <person>" text: the player picks a
   category (English + Persian) and may add a short caption that is
   checked against those phrases (also enforced in the database). */
const VIDEO_CATS=[
 ["squad-wipe","💥","Squad Wipe","اسکواد وایپ"],
 ["four-kills","🎯","4 Kills","چهار کیل"],
 ["fun","😂","Fun","فان"],
 ["zone-escape","🏃","Zone Escape","فرار از زون"],
 ["chicken-dinner","🍗","Winner Winner","وینر وینر"],
 ["headshot","🎯","Headshot","هدشات"],
 ["sniper","🔭","Sniper","اسنایپر"],
 ["clutch","🔥","Clutch","کلچ؛ نجات لحظه آخر"]];
const VIDEO_MAX_SEC=60,VIDEO_MAX_MB=50;
let videoCat="squad-wipe",videoFilter="all",playerVideos=null,videosLoading=false,videoErr="",uploadingVideo=false;
function videoCatOf(id){return VIDEO_CATS.find(c=>c[0]===id)||VIDEO_CATS[0]}
function videoCatLabel(id){const c=videoCatOf(id);return `${c[1]} ${c[2]} · ${c[3]}`}
const VIDEO_BANNED=/(custom|کاستوم|killed|kill\s*کردم|کیل\s*کردم|کشتم|زدمش)/i;
function videoDuration(file){return new Promise((res,rej)=>{const v=document.createElement("video"),u=URL.createObjectURL(file);
 v.preload="metadata";v.onloadedmetadata=()=>{URL.revokeObjectURL(u);res(v.duration)};v.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("meta"))};v.src=u})}
async function loadPlayerVideos(force){if(videosLoading||(playerVideos&&!force))return;
 if(typeof sb==="undefined"||!sb){videoErr="بک‌اند وصل نیست؛ ویدیوها بعد از اتصال میان.";playerVideos=[];if(view==="videos")render();return}
 videosLoading=true;videoErr="";
 try{const{data,error}=await sb.from("player_videos")
   .select("id,user_id,display_name,platform,category,caption,storage_path,duration_sec,size_bytes,created_at")
   .eq("approved",true).order("created_at",{ascending:false}).limit(60);
  if(error)throw error;playerVideos=data||[]}
 catch(e){playerVideos=[];videoErr="بخش ویدیو هنوز فعال نشده؛ مدیر باید یک بار فایل supabase-videos.sql رو اجرا کنه."}
 videosLoading=false;if(view==="videos")render()}
function videoPublicUrl(path){try{return sb.storage.from("player-videos").getPublicUrl(path).data.publicUrl}catch(e){return""}}
async function uploadPlayerVideo(){if(uploadingVideo)return;
 if(!me())return go("auth");
 if(typeof sb==="undefined"||!sb)return toast("بک‌اند وصل نیست");
 const files=[...(document.getElementById("vidFile")?.files||[])];for(const f of files){
 const caption=(document.getElementById("vidCaption")?.value||"").trim().slice(0,120);
 if(!f)return toast("اول یه ویدیو انتخاب کن 🎬");
 if(!/^video\//.test(f.type)&&!/\.(mp4|webm|mov|m4v)$/i.test(f.name))return toast("فقط فایل ویدیو (MP4/WebM/MOV) قبول می‌شه");
 if(f.size>VIDEO_MAX_MB*1024*1024)return toast(`حجم ویدیو بیشتر از ${VIDEO_MAX_MB} مگه؛ کوتاه‌تر یا فشرده‌ش کن`);
 if(VIDEO_BANNED.test(caption))return toast("توضیح نباید «کاستوم» یا «فلانی رو کیل کردم» داشته باشه؛ فقط دسته رو انتخاب کن");
 let dur=0;try{dur=await videoDuration(f)}catch(e){return toast("مدت ویدیو خونده نشد؛ MP4 بفرست")}
 if(!isFinite(dur)||dur>VIDEO_MAX_SEC+0.5)return toast("ویدیو باید حداکثر ۱ دقیقه باشه ⏱️");
 const ext=(f.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp4";
 const path=`${meId}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
 uploadingVideo=true;render();
 try{const up=await sb.storage.from("player-videos").upload(path,f,{contentType:f.type||"video/mp4",upsert:false});
  if(up.error)throw up.error;
  const row={user_id:meId,display_name:me().displayName,platform:me().platform||"",category:videoCat,
   caption,storage_path:path,duration_sec:Math.round(dur),size_bytes:f.size};
  const ins=await sb.from("player_videos").insert(row);
  if(ins.error){await sb.storage.from("player-videos").remove([path]);throw ins.error}
  toast("ویدیوت آپلود شد 🎬✅");uploadingVideo=false;await loadPlayerVideos(true);render()}
 catch(e){uploadingVideo=false;render();
  toast(/bucket|not found|relation|does not exist/i.test(e.message||"")?
   "بخش ویدیو هنوز فعال نشده؛ به مدیر بگو supabase-videos.sql رو اجرا کنه":
   "آپلود نشد: "+(e.message||"خطا"))}}}
async function deletePlayerVideo(id,path){if(!confirm("ویدیوت حذف بشه؟"))return;
 try{await sb.storage.from("player-videos").remove([path]);
  const{error}=await sb.from("player_videos").delete().eq("id",id);if(error)throw error;
  toast("ویدیو حذف شد");await loadPlayerVideos(true);render()}
 catch(e){toast("حذف نشد: "+(e.message||"خطا"))}}
function fmtDur(sec){sec=Math.max(0,Math.round(sec||0));return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")}
function videosPage(){const u=me();
 const list=(playerVideos||[]).filter(v=>videoFilter==="all"||v.category===videoFilter);
 return `${head("ویدیوهای بازیکن‌ها")}
 <section class="card videoUpload"><h3>🎬 آپلود ویدیوی گیم‌پلی · Upload Gameplay</h3>
 <p class="muted small">ویدیو حداکثر <b>۱ دقیقه</b> و ${VIDEO_MAX_MB} مگابایت. دسته رو انتخاب کن؛ اسم کسی که کیل کردی یا «کاستوم» ننویس — فقط دسته و یه توضیح کوتاه.</p>
 ${u?`<div class="videoCats" role="group" aria-label="دسته ویدیو">${VIDEO_CATS.map(c=>
   `<button type="button" class="optBtn ${videoCat===c[0]?"sel":""}" aria-pressed="${videoCat===c[0]}" onclick="videoCat='${c[0]}';render()">${c[1]} ${c[2]}<small>${c[3]}</small></button>`).join("")}</div>
  <label class="fld"><span>توضیح کوتاه (اختیاری) · Caption</span>
  <input id="vidCaption" maxlength="120" placeholder="مثلاً: لحظه آخر بازی…"></label>
  <label class="fld"><span>فایل ویدیو · Video file (MP4/WebM/MOV)</span>
  <input id="vidFile" type="file" multiple accept="video/mp4,video/webm,video/quicktime,video/*"></label>
  <button type="button" class="goldBtn wide" ${uploadingVideo?"disabled":""} onclick="uploadPlayerVideo()">${uploadingVideo?"⏳ در حال آپلود… وایسا":"🎬 آپلود ویدیو"}</button>`
 :`<p class="muted">برای آپلود اول وارد شو.</p><br><button type="button" class="goldBtn" onclick="go('auth')">ورود / ثبت‌نام</button>`}
 </section>
 <div class="videoCats filter" role="group" aria-label="فیلتر دسته">
  <button type="button" class="optBtn ${videoFilter==="all"?"sel":""}" onclick="videoFilter='all';render()">🌍 همه · All</button>
  ${VIDEO_CATS.map(c=>`<button type="button" class="optBtn ${videoFilter===c[0]?"sel":""}" onclick="videoFilter='${c[0]}';render()">${c[1]} ${c[2]} · ${c[3]}</button>`).join("")}
 </div>
 ${videosLoading?'<section class="card"><p class="muted">⏳ در حال آوردن ویدیوها…</p></section>'
  :videoErr?`<section class="card"><p class="muted">${esc(videoErr)}</p></section>`
  :list.length?list.map(v=>`<section class="card videoCard">
    <video controls playsinline preload="metadata" src="${esc(videoPublicUrl(v.storage_path))}"></video>
    <div class="videoMeta"><span class="videoCatChip">${videoCatLabel(v.category)}</span>
    <b>${esc(v.display_name||"بازیکن")}</b><span class="muted small">${esc(v.platform||"")} · ⏱️ ${fmtDur(v.duration_sec)} · ${v.created_at?new Date(v.created_at).toLocaleDateString("fa-IR"):""}</span></div>
    ${v.caption?`<p class="videoCaption">${esc(v.caption)}</p>`:""}
    ${u&&v.user_id===meId?`<button type="button" class="miniBtn" onclick="deletePlayerVideo('${v.id}',decodeURIComponent('${jsArg(v.storage_path)}'))">🗑️ حذف ویدیوی من</button>`:""}
   </section>`).join("")
  :'<section class="card"><p class="muted">هنوز ویدیویی نیست؛ اولین نفر تو باش 🎬</p></section>'}`}


/* ===== Chat section (bottom nav «چت»): two tabs, global + squad.
   Chat entry no longer lives on Home. ===== */
function chatTabs(active){return `<div class="seg chatTabs" role="tablist" aria-label="بخش چت">
 <button type="button" role="tab" aria-selected="${active==="global"}" class="${active==="global"?"on":""}" onclick="go('chat')">💬 چت سراسری</button>
 <button type="button" role="tab" aria-selected="${active==="squad"}" class="${active==="squad"?"on":""}" onclick="go('squadchat')">🛡️ چت اسکواد</button></div>`}

/* ===== Global chat (Supabase): everyone reads, signed-in players write.
   Live via Realtime postgres_changes + 15s poll fallback while open.
   List updates touch only #chatList so typing is never wiped. ===== */
const CHAT_MAX=500;
let chatMsgs=null,chatLoading=false,chatErr="",chatSending=false,chatDraft="",chatChannel=null,chatPoll=null,chatLastSent=0;
let chatBan=null,chatBanKnown=false,chatBanErr="";
/* Profanity auto-ban: keep these lists in sync with
   supabase-chat-ban.sql. The server repeats the check in an RPC and
   a trigger, so editing/bypassing this client code cannot post a
   swear word or dodge the ban. A ban lasts until the manager unbans
   the player in manager.html. */
const CHAT_BAD_EXACT=["کس","کون","گه","گوه","خری","خره","احمق","ابله","نفهم","بیشعور","کثافت","اشغال","لعنتی","بیادب","بیتربیت","عوضی","نامرد","بیوجدان","رذل","حقیر","fuck","fucking","fucker","shit","bulshit","bitch","ashole","bastard","dick","pusy","cunt","whore","slut","damn","goddamn","retard","niger","fagot","moron","idiot","stupid","kir","kos","kon","kuni","koni","jende","qahbe","faheshe","haromzade","binamos","bishour","ahmagh","koskesh","koskhol","madarjende","pedarsag","kasafat","ashghal","lanati","biadab","avazi","عن","گوز","چس","شاش","کثیف","نجس","پست","خبیث","منحوس","هرزه","سلیطه","اوباش","چاقال","زباله","قمامه","کلب","حمار","خنزیر","قذر","وسخ","تافه","غبی","سخیف","لعنه","یلعن","انقلع","اخرس","کسک","طیزک","کیرت","کست","کونت","حرامزاده","پدرسوخته","مادرسوخته","مادرقحبه","نامرد","بیوجدان","رذل","خاری","خاره","گهی","مادرسگ","بیتربیت","بیلیاقت","بیعرضه","پفیوز","دیوث","قرمساق","جاکش","پاانداز","لوطی","مفعول","مأبون","کونیها","جندهها","fuk","fck","fuq","shyt","bich","biatch","wtf","stfu","gtfo","dumbas","jackas","smartas","prick","wanker","toser","bolocks","buger","damit","godamit","porn","porno","rape","rapist","pedo","pedophile","retarded","spastic","niga","nigah","chink","spic","kike","trany","dyke","homo","goh","gouh","khar","ablah","nafahm","bitarbiat","namard","bivejdan","razl","haghir","khari","khare","gohi","pedarsukhte","madarsukhte","haramzade","haromi","bighairat","bisharaf","biarze","biliyaghat","pofyoz","dayos","chaghal","madarsag","ghormsagh","jakesh","kosmash","kooni","kose","kosi","kiram","jendeh","ghahbe","fahesheh"];
const CHAT_BAD_STRONG=["کیر","کونی","جنده","قحبه","فاحشه","حرومزاده","بیناموس","بیغیرت","بیشرف","بیعرضه","بیلیاقت","بیشعور","پفیوز","دیوث","چاقال","کسکش","کسخل","مادرجنده","خواهرجنده","پدرسگ","مادرسگ","کثافت","بیوجدان","jende","qahbe","faheshe","haromzade","binamos","koskesh","koskhol","madarjende","pedarsag","kasafat","fuck","fck","btch","bitch","motherfucker","ashole","bastard","whore","کسمادر","کسننت","کوسمادر","خواهرکونی","خواهرجنده","دخترجنده","زنجنده","جندهخونه","مادرقحبه","کسننه","کیرم","کستو","کیرتو","کسکشا","مابون","شرموطه","قحبه","کسامک","کساختک","طیزی","زبی","منیوک","متناک","ینیک","ابنالشرموطه","ابنالقحبه","یلعنابوک","یلعنامک","kosemadar","kosenanat","khaharjende","madarghahbe","zanjende","dokhtarjende","jendekhone","pedarsagha"];
const CHAT_BAD_PREFIX=["fuck","bitch","ashole","bastard","motherfucker","whore","slut","pusy","dickhead","bulshit","fagot","niger","cunt","motherfuck","fuckin","shithead","shitface","dickface","cock","wank","prick","کیرم","کسم","جنده","قحبه","شرموطه"];
function chatNormalize(v){return String(v||"").toLowerCase()
 .replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/ة/g,"ه").replace(/ؤ/g,"و")
 .replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ی")
 .replace(/[ً-ٰٟـ‌‍]/g,"")
 .replace(/0/g,"o").replace(/1/g,"i").replace(/3/g,"e").replace(/4/g,"a")
 .replace(/5/g,"s").replace(/7/g,"t").replace(/@/g,"a").replace(/\$/g,"s")
 .replace(/[^a-z0-9ء-ی]+/g," ").trim().replace(/(.)\1+/g,"$1")}
function chatHasProfanity(v){const n=chatNormalize(v);if(!n)return false;
 const toks=n.split(" ").filter(Boolean),compact=toks.join("");
 if(toks.some(t=>CHAT_BAD_EXACT.includes(t)))return true;
 if(toks.some(t=>CHAT_BAD_PREFIX.some(x=>t.startsWith(x))))return true;
 if(CHAT_BAD_STRONG.some(x=>compact.includes(x)))return true;
 /* Spaced-out evasions: f u c k / ک ی ر */
 let run="";for(const t of [...toks,""]){if(t.length===1)run+=t;
  else{if(run&&[...CHAT_BAD_STRONG,...CHAT_BAD_EXACT].some(x=>run.includes(x)))return true;run=""}}
 return false}
async function loadChatBan(){chatBanErr="";
 if(!me()){chatBan=null;chatBanKnown=true;return}
 if(typeof sb==="undefined"||!sb){chatBanKnown=false;chatBanErr="بک‌اند وصل نیست";return}
 try{const{data,error}=await sb.from("global_chat_bans")
   .select("user_id,display_name,platform,reason,message,active,banned_at")
   .eq("user_id",meId).eq("active",true).maybeSingle();
  if(error)throw error;chatBan=data||null;chatBanKnown=true;if(!chatBan&&typeof chatWarnCount==="function"&&chatWarnCount()>=3)chatSetWarn(0)}
 catch(e){chatBan=null;chatBanKnown=false;
  chatBanErr="بن چت هنوز فعال نشده؛ مدیر باید supabase-chat-ban.sql را اجرا کند."}}
function chatBanNoticeHTML(){return `<div class="chatBanNotice" role="alert">
  <b>🚫 از چت سراسری بن شدی</b>
  <p>به‌خاطر فحش دادن نمی‌تونی پیام بفرستی. این بن خودکار برداشته نمی‌شه و فقط وقتی مدیر از پنل مدیریت آزادت کنه، دوباره می‌تونی چت کنی.</p>
 </div>`}

/* Player nickname/title (لقب, owner 2026-12-29): the player sets his
   own nickname in Settings -> Account; it shows small beside his name
   in global chat and squad chat (and on leaderboard/profile). Stored
   in profiles.title (supabase-player-title.sql) with a local copy so
   it shows on his own phone even before that SQL runs. Max 24 chars,
   profanity-checked like chat. */
const NICK_PRESETS=["👑 سلطان چیکن","🎯 اسنایپر","🔥 کیلر","🛡️ دیوار اسکواد",
 "🧡 رفیق لابی","⚡ سریع‌ترین","🌙 شب‌بیدار","🍗 چیکن‌خور"];
function nicknameOf(userId){
 const u=(db.users||[]).find(x=>x.id===userId);
 if(u&&(u.title||"").trim())return u.title.trim().slice(0,24);
 if(userId&&typeof meId!=="undefined"&&userId===meId){
  try{return (localStorage.getItem("pubgTitle:"+meId)||"").trim().slice(0,24)}catch(e){}}
 return ""}
function nickBadgeHTML(userId){const n=nicknameOf(userId);
 return n?` <span class="nickBadge">${esc(n)}</span>`:""}
function pickNickname(v){const el=document.getElementById("pTitle");
 if(el){el.value=v;el.focus()}}

function chatTime(ts){try{return new Date(ts).toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
function chatReply(name){const i=document.querySelector(".chatForm input,.chatForm textarea");if(i){i.value="@"+name+" ";i.focus()}}
function chatMsgHTML(m){const own=me()&&m.user_id===meId;
 return `<div class="chatMsg ${own?"own":""}"><div class="chatBubble">
  <div class="chatMeta"><b>${esc(m.display_name||"بازیکن")}</b>${nickBadgeHTML(m.user_id)}<span>${esc(m.platform||"")}${m.created_at?" · "+chatTime(m.created_at):""}</span></div>
  <p>${esc(m.message)}</p>
  <button type="button" class="chatDel" onclick="chatReply('${esc(m.display_name||"بازیکن")}')">↩️ ریپلای</button>
  ${own?`<button type="button" class="chatDel" onclick="deleteChatMsg('${m.id}')" aria-label="حذف پیام من">🗑️ حذف</button>`:""}
 </div></div>`}
function chatListHTML(){
 if(chatLoading&&!chatMsgs)return '<p class="muted chatEmpty">⏳ در حال آوردن پیام‌ها…</p>';
 if(chatErr)return `<p class="muted chatEmpty">${esc(chatErr)}</p>`;
 if(!chatMsgs||!chatMsgs.length)return '<p class="muted chatEmpty">هنوز پیامی نیست؛ اولین نفر تو باش و سلام کن 👋</p>';
 return chatMsgs.map(chatMsgHTML).join("")}
function paintChatList(){const el=document.getElementById("chatList");if(!el)return;
 const nearBottom=el.scrollHeight-el.scrollTop-el.clientHeight<140;
 el.innerHTML=chatListHTML();if(nearBottom)el.scrollTop=el.scrollHeight;paintChatStats()}
function scrollChatBottom(){requestAnimationFrame(()=>{const el=document.getElementById("chatList");if(el)el.scrollTop=el.scrollHeight})}
function upsertChatMsg(m){if(!m||!m.id)return;if(m.approved===false&&m.user_id!==meId){chatMsgs=(chatMsgs||[]).filter(x=>x.id!==m.id)}
 else{chatMsgs=chatMsgs||[];const i=chatMsgs.findIndex(x=>x.id===m.id);
  if(i>=0)chatMsgs[i]={...chatMsgs[i],...m};else chatMsgs.push(m);
  chatMsgs.sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  if(chatMsgs.length>120)chatMsgs=chatMsgs.slice(-120)}
 if(view==="chat")paintChatList()}
async function fetchChatMsgs(){const{data,error}=await sb.from("global_chat_messages")
  .select("id,user_id,display_name,platform,message,approved,created_at")
  .order("created_at",{ascending:false}).limit(100);
 if(error)throw error;return (data||[]).reverse()}
async function loadGlobalChat(){
 if(typeof sb==="undefined"||!sb){chatErr="بک‌اند وصل نیست؛ چت بعد از اتصال میاد.";chatMsgs=[];if(view==="chat")paintChatList();return}
 if(chatLoading)return;chatLoading=true;
 try{const[msgs]=await Promise.all([fetchChatMsgs(),loadChatBan()]);chatMsgs=msgs;chatErr=""}
 catch(e){chatMsgs=chatMsgs||[];chatErr="چت سراسری هنوز فعال نشده؛ مدیر باید یک بار فایل supabase-chat.sql رو اجرا کنه."}
 chatLoading=false;
 if(view==="chat"){render();scrollChatBottom()}
 subscribeGlobalChat();startChatPoll()}
function subscribeGlobalChat(){if(chatChannel||typeof sb==="undefined"||!sb||!sb.channel)return;
 try{chatChannel=sb.channel("global-chat")
  .on("postgres_changes",{event:"INSERT",schema:"public",table:"global_chat_messages"},p=>upsertChatMsg(p.new))
  .on("postgres_changes",{event:"UPDATE",schema:"public",table:"global_chat_messages"},p=>upsertChatMsg(p.new))
  .on("postgres_changes",{event:"DELETE",schema:"public",table:"global_chat_messages"},p=>{
    chatMsgs=(chatMsgs||[]).filter(x=>x.id!==p.old?.id);if(view==="chat")paintChatList()})
  .subscribe()}catch(e){chatChannel=null}}
function startChatPoll(){if(chatPoll)return;
 chatPoll=setInterval(async()=>{if(view!=="chat"||document.hidden||typeof sb==="undefined"||!sb)return;
  try{const wasBanned=!!chatBan,wasKnown=chatBanKnown;
   const[fresh]=await Promise.all([fetchChatMsgs(),loadChatBan()]);
   if(JSON.stringify(fresh.map(m=>m.id))!==JSON.stringify((chatMsgs||[]).map(m=>m.id))){chatMsgs=fresh;chatErr="";paintChatList()}
   /* Manager unban (or a new ban) appears without a manual refresh;
      re-render only on a real status change so typing is preserved. */
   if(wasBanned!==!!chatBan||wasKnown!==chatBanKnown)render()}
  catch(e){/* keep last good list; realtime may still deliver */}},15000)}
function chatWarnKey(){return "pubg-chat-warnings-"+(typeof meId!=="undefined"&&meId?meId:"guest")}function chatWarnCount(){try{return +localStorage.getItem(chatWarnKey())||0}catch(e){return 0}}function chatSetWarn(n){try{localStorage.setItem(chatWarnKey(),String(n))}catch(e){}}async function chatWarnBump(msg){let n=chatWarnCount()+1;try{const{data,error}=await sb.rpc("report_chat_warning",{p_message:msg});if(!error&&data!=null){const v=typeof data==="number"?data:(data.warnings??data.count);if(v!=null&&isFinite(+v))n=+v}}catch(e){}chatSetWarn(n);return n}async function sendChatMsg(){if(chatSending)return;
 if(!me())return go("auth");
 if(chatBan)return toast("🚫 از چت سراسری بن شدی؛ فقط مدیر می‌تونه آزادت کنه");
 if(!chatBanKnown)return toast(chatBanErr||"اول وضعیت بن چت باید مشخص بشه");
 if(typeof sb==="undefined"||!sb)return toast("بک‌اند وصل نیست");
 const input=document.getElementById("chatInput");
 const msg=(input?.value||chatDraft||"").trim().slice(0,CHAT_MAX);
 if(!msg)return toast("اول پیامت رو بنویس ✍️");if(chatHasProfanity(msg)){const wn=await chatWarnBump(msg);if(wn<3){chatDraft="";if(input)input.value="";toast("⚠️ اخطار "+wn+" از ۲: پیام به‌دلیل فحش منتشر نشد؛ بار سوم از چت عمومی بن می‌شی.","err");return}}
 if(Date.now()-chatLastSent<2000)return toast("یه لحظه صبر کن، بعد دوباره بفرست ⏳");
 chatSending=true;const btn=document.getElementById("chatSend");if(btn)btn.disabled=true;
 try{
  /* Always go through the server RPC, even when the local filter
     already spotted profanity: the RPC hides the message and records
     the ban in the database. There is deliberately NO direct-insert
     fallback, so a missing ban SQL fails closed instead of posting. */
  const{data,error}=await sb.rpc("send_global_chat_message",{p_message:msg});
  if(error)throw error;
  chatLastSent=Date.now();chatDraft="";if(input)input.value="";
  if(data?.status==="banned"){
   chatBan={user_id:meId,active:true,reason:data.reason||"profanity",banned_at:data.banned_at||null};
   chatBanKnown=true;render();
   toast(data.profanity?"🚫 فحش دادی و از چت سراسری بن شدی؛ فقط مدیر می‌تونه آزادت کنه":
    "🚫 از چت سراسری بن شدی؛ فقط مدیر می‌تونه آزادت کنه");
  }else if(data?.message){upsertChatMsg(data.message);scrollChatBottom()}
  else throw new Error("پاسخ چت نامشخص بود");
 }
 catch(e){toast(/send_global_chat_message|global_chat_bans|function|relation|does not exist|not found|schema cache/i.test(e.message||"")?
   "بن چت هنوز فعال نشده؛ به مدیر بگو supabase-chat-ban.sql رو اجرا کنه":
   "پیام ارسال نشد: "+(e.message||"خطا"))}
 chatSending=false;const b2=document.getElementById("chatSend");if(b2)b2.disabled=false;
 document.getElementById("chatInput")?.focus()}
async function deleteChatMsg(id){if(!confirm("پیامت حذف بشه؟"))return;
 try{const{error}=await sb.from("global_chat_messages").delete().eq("id",id);if(error)throw error;
  chatMsgs=(chatMsgs||[]).filter(x=>x.id!==id);paintChatList();toast("پیام حذف شد")}
 catch(e){toast("حذف نشد: "+(e.message||"خطا"))}}
function chatPage(){const u=me();
 return `${head("چت")}${chatTabs("global")}
 ${lobbyVoiceHTML()}
 <section class="card chatCard">
  <h3>💬 چت سراسری · Global Chat</h3>
  <p class="muted small">همه پلیرهای کنسول و PC اینجان. مودب باش؛ <b>فحش منتشر نمیشه؛ اخطار ۱ و ۲، بار سوم بن از چت عمومی بن می‌شه و فقط مدیر می‌تونه آزادش کنه.</b></p>
  <div id="chatStats">${chatStatsHTML()}</div>
  <div id="chatList" class="chatList" role="log" aria-label="پیام‌های چت سراسری">${chatListHTML()}</div>
  ${u&&chatBan?chatBanNoticeHTML():u&&!chatBanKnown?`<div class="chatBanNotice" role="alert"><b>⏳ وضعیت چت در حال بررسیه</b><p>${esc(chatBanErr||"یه لحظه صبر کن…")}</p></div>`:u?`<form class="chatForm" onsubmit="event.preventDefault();sendChatMsg()">
   <input id="chatInput" maxlength="${CHAT_MAX}" autocomplete="off" enterkeyhint="send"
     placeholder="پیامت رو بنویس…" aria-label="متن پیام" value="${esc(chatDraft)}"
     oninput="chatDraft=this.value">
   <button type="submit" id="chatSend" class="goldBtn chatSendBtn" aria-label="ارسال پیام">ارسال ➤</button>
  </form>`
  :`<p class="muted">برای پیام دادن اول وارد شو؛ خوندن چت برای همه آزاده.</p><br>
    <button type="button" class="goldBtn" onclick="go('auth')">ورود / ثبت‌نام</button>`}
 </section>`}

/* ===== Squad chat (Supabase): PRIVATE, members only.
   UI shows it only to members, and RLS in supabase-squad-chat.sql
   enforces the same on the server (anon gets nothing, non-members
   can neither read nor write). Realtime + 15s poll while open;
   list updates touch only #squadChatList so typing is never wiped. ===== */
let squadChatId="",squadChatLoadedId="",squadChatMsgs=null,squadChatLoading=false,
    squadChatErr="",squadChatSending=false,squadChatDraft="",squadChatChannel=null,
    squadChatPoll=null,squadChatLastSent=0;
function mySquads(){return me()?db.squads.filter(s=>s.members.includes(meId)):[]}
function selectedSquad(){const mine=mySquads();
 const s=mine.find(x=>x.id===squadChatId)||mine[0]||null;
 if(s)squadChatId=s.id;else squadChatId="";
 return s}
function openSquadChat(id){if(mySquads().some(s=>s.id===id)){squadChatId=id;squadChatDraft=""}go("squadchat")}
function selectSquadChat(id){if(!mySquads().some(s=>s.id===id))return;
 squadChatId=id;squadChatDraft="";squadChatMsgs=null;squadChatLoadedId="";squadChatErr="";
 render();loadSquadChat()}
function squadChatMsgHTML(m,s){const own=me()&&m.user_id===meId,leader=s&&s.leader===meId;
 return `<div class="chatMsg ${own?"own":""}"><div class="chatBubble">
  <div class="chatMeta"><b>${esc(m.display_name||"بازیکن")}${s&&s.leader===m.user_id?" 👑":""}</b>${nickBadgeHTML(m.user_id)}<span>${esc(m.platform||"")}${m.created_at?" · "+chatTime(m.created_at):""}</span></div>
  <p>${esc(m.message)}</p>
  ${own||leader?`<button type="button" class="chatDel" onclick="deleteSquadChatMsg('${m.id}')" aria-label="حذف پیام">🗑️ حذف</button>`:""}
 </div></div>`}
function squadChatListHTML(s){
 if(!s||squadChatLoadedId!==s.id)return '<p class="muted chatEmpty">⏳ در حال آوردن پیام‌های اسکواد…</p>';
 if(squadChatErr)return `<p class="muted chatEmpty">${esc(squadChatErr)}</p>`;
 if(!squadChatMsgs||!squadChatMsgs.length)return '<p class="muted chatEmpty">هنوز توی اسکواد پیامی نیست؛ اولین نفر تو باش 🛡️</p>';
 return squadChatMsgs.map(m=>squadChatMsgHTML(m,s)).join("")}
function paintSquadChatList(){const el=document.getElementById("squadChatList");if(!el)return;
 const s=selectedSquad();
 if(!s){squadChatMsgs=null;squadChatLoadedId="";render();return} /* kicked/left: drop private msgs */
 const nearBottom=el.scrollHeight-el.scrollTop-el.clientHeight<140;
 el.innerHTML=squadChatListHTML(s);if(nearBottom)el.scrollTop=el.scrollHeight}
function scrollSquadChatBottom(){requestAnimationFrame(()=>{const el=document.getElementById("squadChatList");if(el)el.scrollTop=el.scrollHeight})}
function upsertSquadChatMsg(m){const s=selectedSquad();
 if(!m||!m.id||!s||m.squad_id!==s.id)return; /* other squad / non-member: ignore */
 if(m.approved===false&&m.user_id!==meId){squadChatMsgs=(squadChatMsgs||[]).filter(x=>x.id!==m.id)}
 else{squadChatMsgs=squadChatMsgs||[];const i=squadChatMsgs.findIndex(x=>x.id===m.id);
  if(i>=0)squadChatMsgs[i]={...squadChatMsgs[i],...m};else squadChatMsgs.push(m);
  squadChatMsgs.sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  if(squadChatMsgs.length>120)squadChatMsgs=squadChatMsgs.slice(-120)}
 squadChatLoadedId=s.id;
 if(view==="squadchat")paintSquadChatList()}
async function fetchSquadChatMsgs(s){const{data,error}=await sb.from("squad_chat_messages")
  .select("id,squad_id,user_id,display_name,platform,message,approved,created_at")
  .eq("squad_id",s.id).order("created_at",{ascending:false}).limit(100);
 if(error)throw error;return (data||[]).reverse()}
async function loadSquadChat(){const s=selectedSquad();
 if(!me()||!s){squadChatMsgs=null;squadChatLoadedId="";return}
 if(typeof sb==="undefined"||!sb){squadChatErr="بک‌اند وصل نیست؛ چت اسکواد بعد از اتصال میاد.";squadChatMsgs=[];squadChatLoadedId=s.id;if(view==="squadchat")paintSquadChatList();return}
 if(squadChatLoading)return;squadChatLoading=true;
 try{const fresh=await fetchSquadChatMsgs(s);
  if(selectedSquad()?.id===s.id){squadChatMsgs=fresh;squadChatErr="";squadChatLoadedId=s.id}}
 catch(e){if(selectedSquad()?.id===s.id){squadChatMsgs=squadChatMsgs||[];squadChatLoadedId=s.id;
  squadChatErr="چت اسکواد هنوز فعال نشده؛ مدیر باید یک بار فایل supabase-squad-chat.sql رو اجرا کنه."}}
 squadChatLoading=false;if(view==="squadchat"){paintSquadChatList();scrollSquadChatBottom()}
 subscribeSquadChat();startSquadChatPoll()}
function subscribeSquadChat(){const s=selectedSquad();
 if(typeof sb==="undefined"||!sb||!sb.channel||!s)return;
 if(squadChatChannel&&squadChatChannel._squadId===s.id)return;
 if(squadChatChannel){try{sb.removeChannel(squadChatChannel)}catch(e){}squadChatChannel=null}
 try{squadChatChannel=sb.channel("squad-chat-"+s.id)
  .on("postgres_changes",{event:"INSERT",schema:"public",table:"squad_chat_messages",filter:"squad_id=eq."+s.id},p=>upsertSquadChatMsg(p.new))
  .on("postgres_changes",{event:"UPDATE",schema:"public",table:"squad_chat_messages",filter:"squad_id=eq."+s.id},p=>upsertSquadChatMsg(p.new))
  .on("postgres_changes",{event:"DELETE",schema:"public",table:"squad_chat_messages",filter:"squad_id=eq."+s.id},p=>{
    squadChatMsgs=(squadChatMsgs||[]).filter(x=>x.id!==p.old?.id);if(view==="squadchat")paintSquadChatList()})
  .subscribe();squadChatChannel._squadId=s.id}catch(e){squadChatChannel=null}}
function startSquadChatPoll(){if(squadChatPoll)return;
 squadChatPoll=setInterval(async()=>{if(view!=="squadchat"||document.hidden||typeof sb==="undefined"||!sb)return;
  const s=selectedSquad();
  if(!s){squadChatMsgs=null;squadChatLoadedId="";render();return}
  try{const fresh=await fetchSquadChatMsgs(s);
   if(selectedSquad()?.id!==s.id)return;
   if(JSON.stringify(fresh.map(m=>m.id))!==JSON.stringify((squadChatMsgs||[]).map(m=>m.id))){
    squadChatMsgs=fresh;squadChatErr="";squadChatLoadedId=s.id;paintSquadChatList()}}
  catch(e){/* keep last good list; realtime may still deliver */}},15000)}
async function sendSquadChatMsg(){if(squadChatSending)return;
 if(!me())return go("auth");
 const s=selectedSquad();
 if(!s)return toast("اول عضو یه اسکواد شو 🛡️");
 if(typeof sb==="undefined"||!sb)return toast("بک‌اند وصل نیست");
 const input=document.getElementById("squadChatInput");
 const msg=(input?.value||squadChatDraft||"").trim().slice(0,CHAT_MAX);
 if(!msg)return toast("اول پیامت رو بنویس ✍️");if(chatHasProfanity(msg)){squadChatDraft="";if(input)input.value="";return toast("پیام به‌دلیل فحش منتشر نشد 🚫","err")}
 if(Date.now()-squadChatLastSent<2000)return toast("یه لحظه صبر کن، بعد دوباره بفرست ⏳");
 squadChatSending=true;const btn=document.getElementById("squadChatSend");if(btn)btn.disabled=true;
 try{const row={squad_id:s.id,user_id:meId,display_name:me().displayName,platform:me().platform||"",message:msg};
  const{data,error}=await sb.from("squad_chat_messages").insert(row).select().single();
  if(error)throw error;
  squadChatLastSent=Date.now();squadChatDraft="";if(input)input.value="";
  upsertSquadChatMsg(data);scrollSquadChatBottom()}
 catch(e){toast(/relation|does not exist|not found/i.test(e.message||"")?
   "چت اسکواد هنوز فعال نشده؛ به مدیر بگو supabase-squad-chat.sql رو اجرا کنه":
   /row-level|policy|permission/i.test(e.message||"")?
   "فقط اعضای اسکواد می‌تونن پیام بدن 🛡️":
   "پیام ارسال نشد: "+(e.message||"خطا"))}
 squadChatSending=false;if(btn)btn.disabled=false;input?.focus()}
async function deleteSquadChatMsg(id){if(!confirm("این پیام حذف بشه؟"))return;
 try{const{error}=await sb.from("squad_chat_messages").delete().eq("id",id);if(error)throw error;
  squadChatMsgs=(squadChatMsgs||[]).filter(x=>x.id!==id);paintSquadChatList();toast("پیام حذف شد")}
 catch(e){toast("حذف نشد: "+(e.message||"خطا"))}}
function squadChatPage(){const u=me(),mine=mySquads(),s=selectedSquad();
 if(!u)return `${head("چت")}${chatTabs("squad")}
  <section class="card chatCard" style="text-align:center"><h3>🛡️ چت اسکواد · Squad Chat</h3>
  <p class="muted">این چت خصوصیه و فقط اعضای اسکواد می‌بیننش. برای دیدنش اول وارد شو.</p><br>
  <button type="button" class="goldBtn" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 if(!s)return `${head("چت")}${chatTabs("squad")}
  <section class="card chatCard" style="text-align:center"><h3>🛡️ چت اسکواد · Squad Chat</h3>
  <p class="muted">هنوز عضو اسکوادی نیستی. اسکواد بساز یا با کد گروه عضو شو؛ بعدش چت خصوصی اسکوادت اینجا باز می‌شه.</p><br>
  <button type="button" class="goldBtn" onclick="go('squads')">رفتن به اسکوادها</button></section>`;
 const names=s.members.map(id=>esc(db.users.find(x=>x.id===id)?.displayName||"بازیکن")).join("، ");
 return `${head("چت")}${chatTabs("squad")}${voicePanelHTML(s)}
 <section class="card chatCard">
  <h3>🛡️ چت ${esc(s.name)} · Squad Chat</h3>
  <p class="muted small">🔒 خصوصی — فقط ${s.members.length} عضو این اسکواد می‌بینن: ${names}</p>
  ${mine.length>1?`<div class="chips squadChatPick" role="group" aria-label="انتخاب اسکواد">${mine.map(x=>
   `<button type="button" class="chip ${x.id===s.id?"sel":""}" aria-pressed="${x.id===s.id}" onclick="selectSquadChat('${x.id}')">${esc(x.name)}${x.id===s.id?" ✓":""}</button>`).join("")}</div>`:""}
  <div id="squadChatList" class="chatList" role="log" aria-label="پیام‌های چت اسکواد">${squadChatListHTML(s)}</div>
  <form class="chatForm" onsubmit="event.preventDefault();sendSquadChatMsg()">
   <input id="squadChatInput" maxlength="${CHAT_MAX}" autocomplete="off" enterkeyhint="send"
     placeholder="به اسکوادت پیام بده…" aria-label="متن پیام اسکواد" value="${esc(squadChatDraft)}"
     oninput="squadChatDraft=this.value">
   <button type="submit" id="squadChatSend" class="goldBtn chatSendBtn" aria-label="ارسال پیام به اسکواد">ارسال ➤</button>
  </form>
 </section>`}


/* ===== Squad voice chat (WebRTC mesh, max 6) + Deathmatch squad draw =====
   Voice: microphone -> RTCPeerConnection mesh; signaling + presence over a
   Supabase Realtime broadcast channel (voice-<squadId>), members only in UI.
   No table/SQL needed for voice. STUN only (free): most home networks work;
   strict NAT may need TURN, which is not bought. Audio elements live outside
   #app so navigating the site does not cut the call. */
let voice={on:false,squadId:"",room:"",label:"",video:false,camOff:false,stream:null,channel:null,peers:{},names:{},muted:false,joining:false};
function voiceTilesHTML(){
 if(!voice.on)return"";
 const ids=Object.keys(voice.names);
 return `<div class="voiceTiles" id="voiceTiles">
  <div class="voiceTile"><video id="vlocal" autoplay muted playsinline></video><span>تو${voice.video?"":" 🎙️"}</span></div>
  ${ids.map(id=>`<div class="voiceTile"><video id="vt-${esc(id)}" autoplay playsinline></video><span>${esc(voice.names[id]||"بازیکن")}</span></div>`).join("")}
 </div>`}
function attachVoiceTiles(){
 const lv=document.getElementById("vlocal");
 if(lv&&voice.stream&&lv.srcObject!==voice.stream)lv.srcObject=voice.stream;
 Object.entries(voice.peers).forEach(([id,pc])=>{
  const v=document.getElementById("vt-"+id);if(!v)return;
  const stream=pc._remoteStream;
  if(stream&&v.srcObject!==stream)v.srcObject=stream})}
function voicePanelHTML(s){
 const inCall=voice.on&&voice.room==="squad:"+s.id;
 const others=Object.keys(voice.peers);
 return `<section class="card voiceCard" id="voicePanel">
  <h3>🎙️ چت صوتی اسکواد · Squad Voice</h3>
  <p class="muted small">با اعضای اسکوادت زنده حرف بزن (حداکثر ۶ نفر). میکروفون گوشی لازم است؛ صدا مستقیم بین گوشی‌ها ردوبدل می‌شود و ضبط نمی‌شود.</p>
  ${inCall?`<p class="leadMap">🟢 توی چت ${voice.video?"تصویری":"صوتی"} هستی${others.length?` · همراهت: ${others.map(id=>esc(voice.names[id]||"بازیکن")).join("، ")}`:" · هنوز کسی نیامده، منتظر بقیه باش…"}</p>
  ${voiceTilesHTML()}
  <div class="voiceBtns">
   <button type="button" class="miniBtn gold" onclick="toggleVoiceMute()">${voice.muted?"🔇 میکروفون خاموشه — روشن کن":"🎤 میکروفون روشنه — خاموش کن"}</button>
   ${voice.video?`<button type="button" class="miniBtn gold" onclick="toggleVoiceCam()">${voice.camOff?"📷 دوربین خاموشه — روشن کن":"📹 دوربین روشنه — خاموش کن"}</button>`:""}
   <button type="button" class="miniBtn voiceLeave" onclick="leaveVoice()">📴 خروج از چت</button>
  </div>`
  :`<div class="voiceBtns">
    <button type="button" class="goldBtn" ${voice.joining?"disabled":""} onclick="joinVoice('${s.id}')">${voice.joining?"⏳ در حال وصل شدن…":"🎙️ ورود صوتی"}</button>
    <button type="button" class="goldBtn" ${voice.joining?"disabled":""} onclick="joinVoice('${s.id}',true)">📹 ورود تصویری</button>
   </div>
  ${voice.on?'<p class="muted small">الان توی یه چت دیگه‌ای؛ ورود به این یکی، قبلی رو می‌بنده.</p>':""}`}
  ${musicPanelHTML(s)}
 </section>`}
function paintVoicePanel(){
 const el=document.getElementById("voicePanel");
 if(el){const s=selectedSquad();if(s)el.outerHTML=voicePanelHTML(s)}
 const lb=document.getElementById("lobbyVoicePanel");
 if(lb)lb.outerHTML=lobbyVoiceHTML();
 attachVoiceTiles();updateMusicProgress()}
function lobbyVoiceHTML(){
 const group=me()?groupOf(me()):platformFilter;
 const room="lobby:"+group;
 const inCall=voice.on&&voice.room===room;
 const others=Object.keys(voice.peers);
 const label=group==="pc"?"🖥️ لابی PC":"🎮 لابی کنسول";
 return `<section class="card voiceCard" id="lobbyVoicePanel">
  <h3>🎙️ چت صوتی و تصویری لابی · Lobby Voice & Video</h3>
  <p class="muted small">${label} جدا از لابی دیگه‌ست؛ با پلیرهای هم‌پلتفرمت زنده حرف بزن یا تصویری بیا (حداکثر ۸ نفر). صدا و تصویر مستقیم بین گوشی‌ها ردوبدل می‌شه و ضبط نمی‌شه. مودب باش 🧡</p>
  ${!me()?`<button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام برای چت لابی</button>`
  :inCall?`<p class="leadMap">🟢 توی چت ${voice.video?"تصویری":"صوتی"} لابی هستی${others.length?` · همراهت: ${others.map(id=>esc(voice.names[id]||"بازیکن")).join("، ")}`:" · هنوز کسی نیامده، منتظر بقیه باش…"}</p>
  ${voiceTilesHTML()}
  <div class="voiceBtns">
   <button type="button" class="miniBtn gold" onclick="toggleVoiceMute()">${voice.muted?"🔇 میکروفون خاموشه — روشن کن":"🎤 میکروفون روشنه — خاموش کن"}</button>
   ${voice.video?`<button type="button" class="miniBtn gold" onclick="toggleVoiceCam()">${voice.camOff?"📷 دوربین خاموشه — روشن کن":"📹 دوربین روشنه — خاموش کن"}</button>`:""}
   <button type="button" class="miniBtn voiceLeave" onclick="leaveVoice()">📴 خروج از چت لابی</button>
  </div>`
  :`<div class="voiceBtns">
    <button type="button" class="goldBtn" ${voice.joining?"disabled":""} onclick="joinLobbyVoice(false)">${voice.joining?"⏳ در حال وصل شدن…":"🎙️ ورود صوتی به لابی"}</button>
    <button type="button" class="goldBtn" ${voice.joining?"disabled":""} onclick="joinLobbyVoice(true)">📹 ورود تصویری به لابی</button>
   </div>
  ${voice.on?'<p class="muted small">الان توی یه چت دیگه‌ای؛ ورود به لابی، قبلی رو می‌بنده.</p>':""}`}
 </section>`}
function joinLobbyVoice(video){
 if(!me())return go("auth");
 joinVoiceRoom("lobby:"+groupOf(me()),"لابی",!!video,8)}
function toggleVoiceCam(){voice.camOff=!voice.camOff;
 voice.stream?.getVideoTracks().forEach(t=>t.enabled=!voice.camOff);
 paintVoicePanel();toast(voice.camOff?"📷 دوربینت خاموش شد":"📹 دوربینت روشن شد")}
function voiceAudioBox(){let b=document.getElementById("voiceAudios");
 if(!b){b=document.createElement("div");b.id="voiceAudios";b.style.display="none";document.body.appendChild(b)}return b}
function voiceSignal(to,type,data){voice.channel?.send({type:"broadcast",event:"signal",
 payload:{to,from:meId,name:me()?.displayName||"بازیکن",kind:type,data}})}
function voicePeer(id){
 if(voice.peers[id])return voice.peers[id];
 const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}]});
 voice.peers[id]=pc;
 voice.stream?.getTracks().forEach(t=>pc.addTrack(t,voice.stream));
 /* Squad music rides as a second, pre-added audio track (silent until
    the DJ presses play) so starting a song never needs renegotiation. */
 if(voice.room.startsWith("squad:")&&ensureMusicGraph()&&music.castTrack&&music.castStream)
  try{pc.addTrack(music.castTrack,music.castStream.stream)}catch(e){}
 pc.onicecandidate=e=>{if(e.candidate)voiceSignal(id,"ice",e.candidate.toJSON())};
 pc.ontrack=e=>{const box=voiceAudioBox();
  const isMusic=e.track.kind==="audio"&&(e.track.id===(music.remote?.trackId||"")||
   (!!pc._micTrackId&&e.track.id!==pc._micTrackId));
  if(e.track.kind==="audio"&&!isMusic)pc._micTrackId=e.track.id;
  if(isMusic){let m=document.getElementById("vm-"+id);
   if(!m){m=document.createElement("audio");m.id="vm-"+id;m.autoplay=true;m.playsInline=true;box.appendChild(m)}
   m.srcObject=new MediaStream([e.track]);m.volume=music.volume;m.play?.().catch(()=>{});
   reconcileRemoteMusic(id);return}
  let a=document.getElementById("va-"+id);
  if(!a){a=document.createElement("audio");a.id="va-"+id;a.autoplay=true;a.playsInline=true;box.appendChild(a)}
  a.srcObject=e.streams[0];a.play?.().catch(()=>{});
  if(e.track.kind==="video"||!pc._remoteStream)pc._remoteStream=e.streams[0];
  attachVoiceTiles();reconcileRemoteMusic(id)};
 pc.onconnectionstatechange=()=>{if(["failed","closed","disconnected"].includes(pc.connectionState))dropVoicePeer(id)};
 return pc}
function dropVoicePeer(id){try{voice.peers[id]?.close()}catch(e){}
 delete voice.peers[id];delete voice.names[id];
 document.getElementById("va-"+id)?.remove();
 document.getElementById("vm-"+id)?.remove();
 if(music.remote&&music.remote.from===id)music.remote=null;
 paintVoicePanel()}
async function voiceOffer(id){const pc=voicePeer(id);
 const offer=await pc.createOffer();await pc.setLocalDescription(offer);
 voiceSignal(id,"offer",pc.localDescription.toJSON())}
async function onVoiceSignal(p){
 if(!voice.on||p.to!==meId||p.from===meId)return;
 voice.names[p.from]=p.name||voice.names[p.from]||"بازیکن";
 try{
  if(p.kind==="offer"){const pc=voicePeer(p.from);
   await pc.setRemoteDescription(p.data);
   const ans=await pc.createAnswer();await pc.setLocalDescription(ans);
   voiceSignal(p.from,"answer",pc.localDescription.toJSON());paintVoicePanel()}
  else if(p.kind==="answer"){await voice.peers[p.from]?.setRemoteDescription(p.data);paintVoicePanel()}
  else if(p.kind==="ice"){await voice.peers[p.from]?.addIceCandidate(p.data)}
 }catch(e){console.warn("voice signal",e)}}
function joinVoice(squadId,video){
 if(!me())return go("auth");
 if(!mySquads().some(s=>s.id===squadId))return toast("فقط اعضای اسکواد می‌تونن وارد چت اسکواد بشن 🛡️");
 voice.squadId=squadId;
 joinVoiceRoom("squad:"+squadId,"اسکواد",!!video,6)}
async function joinVoiceRoom(room,label,video,cap){
 if(voice.joining)return;
 if(!me())return go("auth");
 if(typeof sb==="undefined"||!sb||!sb.channel)return toast("بک‌اند وصل نیست؛ چت صوتی بعد از اتصال میاد");
 if(!navigator.mediaDevices?.getUserMedia||typeof RTCPeerConnection==="undefined")
  return toast("مرورگرت چت صوتی رو پشتیبانی نمی‌کنه؛ با کروم یا مرورگر تازه باز کن 🎙️");
 voice.joining=true;paintVoicePanel();
 try{
  if(voice.on)await leaveVoice(true);
  voice.stream=await navigator.mediaDevices.getUserMedia({
   audio:{echoCancellation:true,noiseSuppression:true},
   video:video?{width:{ideal:320},height:{ideal:240},facingMode:"user"}:false});
  voice.room=room;voice.label=label;voice.video=!!video;voice.camOff=false;
  voice.on=true;voice.muted=false;voice.peers={};voice.names={};
  if(room.startsWith("squad:"))ensureMusicGraph();
  const ch=sb.channel("voice-"+room.replace(":","-"),{config:{presence:{key:meId},broadcast:{self:false}}});
  voice.channel=ch;
  ch.on("broadcast",{event:"signal"},({payload})=>onVoiceSignal(payload));
  ch.on("broadcast",{event:"music"},({payload})=>onMusicSignal(payload));
  ch.on("presence",{event:"sync"},()=>{
   if(!voice.on||voice.channel!==ch)return;
   const state=ch.presenceState();
   Object.entries(state).forEach(([id,metas])=>{
    if(id===meId)return;
    voice.names[id]=metas?.[0]?.name||voice.names[id]||"بازیکن";
    /* deterministic initiator (smaller id offers) avoids offer glare */
    if(meId<id&&!voice.peers[id])voiceOffer(id).catch(e=>console.warn(e))});
   Object.keys(voice.peers).forEach(id=>{if(!state[id])dropVoicePeer(id)});
   if(music.playing)musicBroadcast();
   const ids=Object.keys(state).sort();
   if(cap&&ids.length>cap&&ids.indexOf(meId)>=cap){
    toast(`🎙️ چت ${label} پره (${cap} نفر)؛ یه کم دیگه دوباره امتحان کن`);
    leaveVoice(true);paintVoicePanel();return}
   paintVoicePanel()});
  await new Promise((res,rej)=>ch.subscribe(async st=>{
   if(st==="SUBSCRIBED"){await ch.track({name:me().displayName,at:Date.now()});
    if(room.startsWith("squad:"))ch.send({type:"broadcast",event:"music",
     payload:{kind:"request",from:meId}}).catch(()=>{});
    res()}
   else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT")rej(new Error(st))}));
  toast(`🎙️ وارد چت ${video?"تصویری":"صوتی"} ${label} شدی`);paintVoicePanel();
  startLobbyEntryMusic();
 }catch(e){
  const denied=/NotAllowed|Permission|denied/i.test(e.name+" "+e.message);
  toast(denied?"دسترسی میکروفون رد شد؛ از تنظیمات مرورگر اجازه میکروفون بده 🎤":
   "چت صوتی وصل نشد: "+(e.message||"خطا"));
  await leaveVoice(true);
 }
 voice.joining=false;paintVoicePanel()}
function toggleVoiceMute(){voice.muted=!voice.muted;
 voice.stream?.getAudioTracks().forEach(t=>t.enabled=!voice.muted);
 paintVoicePanel();toast(voice.muted?"🔇 میکروفونت خاموش شد":"🎤 میکروفونت روشن شد")}
async function leaveVoice(silent){
 stopLobbyEntryMusic();
 if(music.playing){music.playing=false;musicBroadcast(true);try{musicEl().pause()}catch(e){}}
 music.remote=null;
 Object.keys(voice.peers).forEach(id=>{try{voice.peers[id].close()}catch(e){}});
 voice.peers={};voice.names={};
 voice.stream?.getTracks().forEach(t=>t.stop());voice.stream=null;
 if(voice.channel){try{await voice.channel.untrack()}catch(e){}
  try{sb.removeChannel(voice.channel)}catch(e){}voice.channel=null}
 voice.on=false;voice.squadId="";voice.room="";voice.label="";voice.video=false;voice.camOff=false;voice.muted=false;
 voiceAudioBox().innerHTML="";
 if(!silent){paintVoicePanel();toast("از چت صوتی خارج شدی 📴")}}

/* ===== Squad lobby music (owner 2026-12-29: «آهنگ‌های داخل گوشیم با
   انتخاب خواننده توسط خودم بذار توی لابی نه چت جهانی، برای اونهایی که
   داخل چت ۶ نفره چت می‌کنن؛ کسی بخواد پلی کنه و صدا رو کم و زیاد کنه»).
   Honest permission model: a website CANNOT read the phone's whole
   music library. The player picks songs himself with the file picker;
   only those files are used, they are NOT uploaded anywhere — the song
   streams live from his phone to the other squad voice members as a
   second WebRTC audio track (pre-added silent at join, so no
   renegotiation). Panel lives ONLY in the squad (6-person) voice card,
   never in global chat or the 8-person lobby. One DJ at a time; every
   listener has his own volume slider. No SQL, nothing bought. ===== */
const MUSIC_SINGERS=["سیاوش قمیشی","ابی","معین","هایده"];
let music={tracks:[],idx:-1,playing:false,singer:"",
 volume:(()=>{try{const v=parseFloat(localStorage.getItem("pubgMusicVolume"));
  return isFinite(v)?Math.min(1,Math.max(0,v)):0.7}catch(e){return 0.7}})(),
 el:null,ctx:null,src:null,localGain:null,castGain:null,castStream:null,
 castTrack:null,remote:null,timer:null,lastCast:0,prevVolume:0.7};
function musicInSquadCall(){return voice.on&&voice.room.startsWith("squad:")}
function musicEl(){if(!music.el){const a=document.createElement("audio");
  a.id="musicPlayer";a.preload="auto";a.playsInline=true;a.style.display="none";
  a.addEventListener("ended",()=>musicNext(true));
  a.addEventListener("timeupdate",updateMusicProgress);
  a.addEventListener("loadedmetadata",updateMusicProgress);
  document.body.appendChild(a);music.el=a}return music.el}
function ensureMusicGraph(){const el=musicEl();
 if(music.ctx){music.ctx.resume?.().catch(()=>{});return true}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 try{music.ctx=new AC();music.src=music.ctx.createMediaElementSource(el);
  music.localGain=music.ctx.createGain();music.localGain.gain.value=music.volume;
  music.castGain=music.ctx.createGain();music.castGain.gain.value=0.9;
  music.castStream=music.ctx.createMediaStreamDestination();
  music.src.connect(music.localGain);music.localGain.connect(music.ctx.destination);
  music.src.connect(music.castGain);music.castGain.connect(music.castStream);
  music.castTrack=music.castStream.stream.getAudioTracks()[0]||null;
  music.ctx.resume?.().catch(()=>{});return true}
 catch(e){console.warn("music graph",e);return false}}
function setMusicVolume(v){v=Math.min(1,Math.max(0,Number(v)||0));music.volume=v;
 try{localStorage.setItem("pubgMusicVolume",String(v))}catch(e){}
 if(music.localGain)music.localGain.gain.value=v;
 else if(music.el)music.el.volume=v;
 document.querySelectorAll('[id^="vm-"]').forEach(a=>{a.volume=v});
 document.querySelectorAll(".musicVolVal").forEach(e=>{e.textContent=Math.round(v*100)+"٪"});
 const sl=document.getElementById("musicVolume");
 if(sl&&document.activeElement!==sl)sl.value=Math.round(v*100)}
function toggleMusicMute(){if(music.volume>0){music.prevVolume=music.volume;setMusicVolume(0)}
 else setMusicVolume(music.prevVolume||0.7);paintMusicPanel()}
function musicParseName(name){const base=String(name||"").replace(/\.[^.]+$/,"")
  .replace(/_/g," ").trim();
 const parts=base.split(/\s+[-–—]\s+/);
 if(parts.length>=2)return{singer:parts[0].trim(),title:parts.slice(1).join(" - ").trim()};
 return{singer:"",title:base||name}}
function onMusicFiles(input){const files=[...(input.files||[])];input.value="";
 if(!files.length)return;let added=0,rejected=0;
 files.forEach(f=>{if(!(/^audio\//.test(f.type)||
   /\.(mp3|m4a|aac|ogg|oga|wav|flac|opus|webm)$/i.test(f.name))){rejected++;return}
  const p=musicParseName(f.name);
  music.tracks.push({id:"m"+Date.now()+"-"+Math.random().toString(36).slice(2,8),
   title:p.title,singer:music.singer||p.singer,url:URL.createObjectURL(f),size:f.size});
  added++});
 if(added&&music.idx<0)music.idx=0;
 toast(added?`🎵 ${added} آهنگ از گوشیت اضافه شد${rejected?` (${rejected} فایل صوتی نبود)`:""}`:
  "فایل صوتی پیدا نشد؛ MP3 یا M4A انتخاب کن 🎵");
 paintMusicPanel()}
function setMusicSinger(v){music.singer=String(v||"").trim().slice(0,60);
 const t=music.tracks[music.idx];
 if(t&&music.singer){t.singer=music.singer;if(music.playing)musicBroadcast()}}
function pickMusicSinger(v){setMusicSinger(v);
 music.tracks.forEach(t=>{if(!t.singer)t.singer=music.singer});paintMusicPanel()}
function musicBroadcast(force){if(!musicInSquadCall()||!voice.channel)return;
 const now=Date.now();if(!force&&now-music.lastCast<800)return;music.lastCast=now;
 const t=music.tracks[music.idx];
 try{voice.channel.send({type:"broadcast",event:"music",payload:{kind:"state",
  from:meId,name:me()?.displayName||"بازیکن",title:t?t.title:"",
  singer:t?(t.singer||music.singer):"",playing:!!music.playing,
  trackId:music.castTrack?.id||"",at:now}}).catch(()=>{})}catch(e){}}
function onMusicSignal(p){if(!p||p.from===meId||!musicInSquadCall())return;
 if(p.kind==="request"){if(music.playing)musicBroadcast(true);return}
 if(p.kind!=="state")return;
 music.remote={from:p.from,name:p.name||"بازیکن",title:p.title||"",
  singer:p.singer||"",playing:!!p.playing,trackId:p.trackId||""};
 if(music.remote.playing)stopLobbyEntryMusic();
 reconcileRemoteMusic(p.from);paintMusicPanel()}
function reconcileRemoteMusic(id){const pc=voice.peers[id];
 if(!pc||!music.remote||music.remote.from!==id||!music.remote.trackId)return;
 let tracks=[];try{tracks=(pc.getReceivers?.()||[]).map(r=>r.track)
  .filter(t=>t&&t.kind==="audio")}catch(e){}
 const mt=tracks.find(t=>t.id===music.remote.trackId);if(!mt)return;
 const mic=tracks.find(t=>t.id!==mt.id);if(mic)pc._micTrackId=mic.id;
 const box=voiceAudioBox();let m=document.getElementById("vm-"+id);
 if(!m){m=document.createElement("audio");m.id="vm-"+id;m.autoplay=true;
  m.playsInline=true;box.appendChild(m)}
 if(m.srcObject?.getAudioTracks?.()[0]!==mt)m.srcObject=new MediaStream([mt]);
 m.volume=music.volume;m.play?.().catch(()=>{});
 if(mic){const va=document.getElementById("va-"+id);
  if(va&&va.srcObject?.getAudioTracks?.().some(t=>t.id===mt.id)){
   va.srcObject=new MediaStream([mic]);va.play?.().catch(()=>{})}}}
function startMusicTimer(){if(music.timer)return;
 music.timer=setInterval(()=>{if(music.playing)musicBroadcast(true)},10000)}
async function musicPlay(i){if(i!=null)music.idx=i;
 const t=music.tracks[music.idx];
 if(!t)return toast("اول از گوشی آهنگ انتخاب کن 🎵");
 if(musicInSquadCall()&&music.remote?.playing&&music.remote.from!==meId)
  return toast(`🎵 ${music.remote.name} داره آهنگ می‌ذاره؛ صبر کن تموم شه یا ازش بخواه قطع کنه`);
 stopLobbyEntryMusic();
 ensureMusicGraph();const el=musicEl();
 if(el.dataset.trackId!==t.id){el.src=t.url;el.dataset.trackId=t.id}
 try{await el.play()}catch(e){return toast("پخش شروع نشد؛ دوباره دکمه پخش رو بزن ▶️")}
 music.playing=true;musicBroadcast(true);startMusicTimer();paintMusicPanel();
 if(!musicInSquadCall())toast("🎵 فقط خودت می‌شنوی؛ برای پخش برای اسکواد وارد چت صوتی شو")}
function musicPause(){musicEl().pause();music.playing=false;
 musicBroadcast(true);paintMusicPanel()}
function musicToggle(){if(music.playing)musicPause();
 else musicPlay(music.idx<0&&music.tracks.length?0:undefined)}
function musicStop(){const el=musicEl();el.pause();
 try{el.currentTime=0}catch(e){}
 music.playing=false;musicBroadcast(true);paintMusicPanel()}
function musicNext(auto){if(!music.tracks.length)return;
 if(music.idx>=music.tracks.length-1){
  if(auto){music.playing=false;musicBroadcast(true);paintMusicPanel();return}
  music.idx=0}
 else music.idx++;
 musicPlay()}
function musicPrev(){if(!music.tracks.length)return;
 const el=musicEl();
 if(el.currentTime>3){try{el.currentTime=0}catch(e){}return}
 music.idx=music.idx<=0?music.tracks.length-1:music.idx-1;musicPlay()}
function musicSeek(pct){const el=musicEl();
 if(isFinite(el.duration)&&el.duration>0)
  el.currentTime=el.duration*Math.min(100,Math.max(0,Number(pct)||0))/100;
 updateMusicProgress()}
function musicFmt(sec){if(!isFinite(sec)||sec<0)return"۰:۰۰";
 const m=Math.floor(sec/60),s2=Math.floor(sec%60);
 return (m+":"+String(s2).padStart(2,"0")).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d])}
function updateMusicProgress(){const el=music.el;if(!el)return;
 const seek=document.getElementById("musicSeek"),time=document.getElementById("musicTime");
 if(seek&&document.activeElement!==seek&&isFinite(el.duration)&&el.duration>0)
  seek.value=String(el.currentTime/el.duration*100);
 if(time)time.textContent=musicFmt(el.currentTime)+" / "+musicFmt(el.duration)}
function removeMusicTrack(id){const i=music.tracks.findIndex(t=>t.id===id);if(i<0)return;
 const wasCurrent=i===music.idx;
 try{URL.revokeObjectURL(music.tracks[i].url)}catch(e){}
 music.tracks.splice(i,1);
 if(wasCurrent){musicStop();music.el&&delete music.el.dataset.trackId;
  music.idx=music.tracks.length?Math.min(i,music.tracks.length-1):-1}
 else if(i<music.idx)music.idx--;
 paintMusicPanel()}
function clearMusicTracks(){musicStop();
 music.tracks.forEach(t=>{try{URL.revokeObjectURL(t.url)}catch(e){}});
 music.tracks=[];music.idx=-1;
 if(music.el)delete music.el.dataset.trackId;paintMusicPanel()}
function paintMusicPanel(){const el=document.getElementById("musicPanel");
 const s=selectedSquad();if(!el||!s)return;
 el.outerHTML=musicPanelHTML(s);updateMusicProgress()}

/* ===== Gentle lobby entry music (owner 2026-12-29: «یه چیزی بزار کسی
   که میاد لابی براش یه آهنگ ملایم پخش بشه و بتونه قطعش کنه از منوی
   تنظیمات»). An original soft pad made live with WebAudio — no audio
   file, no download, works offline, very quiet, local only (never
   broadcast to the squad). Starts when the player joins the squad
   (6-person) or lobby voice chat; stops on leaving, when a squad
   song starts, or from Settings -> 🎵 آهنگ ملایم لابی (default on,
   switch saved on this phone). ===== */
let lobbyMusic={playing:false,ctx:null,master:null,timer:null,step:0};
function lobbyMusicOn(){try{return localStorage.getItem("pubg-set-lobby-music")!=="0"}catch(e){return true}}
function lobbyMusicChord(ctx,out,freqs,at,dur){
 freqs.forEach((fr,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  o.type=i?"sine":"triangle";o.frequency.value=fr;
  f.type="lowpass";f.frequency.value=900;
  g.gain.setValueAtTime(0.0001,at);
  g.gain.exponentialRampToValueAtTime(i?0.16:0.22,at+1.1);
  g.gain.setValueAtTime(i?0.16:0.22,at+dur-1.2);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(f);f.connect(g);g.connect(out);
  o.start(at);o.stop(at+dur+0.1)});
 /* one soft high note, sparse */
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type="sine";o.frequency.value=freqs[freqs.length-1]*2;
 g.gain.setValueAtTime(0.0001,at+0.7);
 g.gain.exponentialRampToValueAtTime(0.045,at+1.0);
 g.gain.exponentialRampToValueAtTime(0.0001,at+2.6);
 o.connect(g);g.connect(out);o.start(at+0.7);o.stop(at+2.8)}
const LOBBY_CHORDS=[[220,261.63,329.63],[174.61,220,261.63],
 [196,246.94,293.66],[164.81,196,246.94]];
function startLobbyEntryMusic(force){
 if(lobbyMusic.playing)return true;
 if(!force&&!lobbyMusicOn())return false;
 if(!force&&(music.playing||music.remote?.playing))return false;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 try{
  if(!lobbyMusic.ctx)lobbyMusic.ctx=new AC();
  const ctx=lobbyMusic.ctx;ctx.resume?.().catch(()=>{});
  const master=ctx.createGain();
  master.gain.setValueAtTime(0.0001,ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.10,ctx.currentTime+2);
  const comp=ctx.createDynamicsCompressor();
  master.connect(comp);comp.connect(ctx.destination);
  lobbyMusic.master=master;lobbyMusic.playing=true;lobbyMusic.step=0;
  const playStep=()=>{if(!lobbyMusic.playing)return;
   lobbyMusicChord(ctx,master,LOBBY_CHORDS[lobbyMusic.step%LOBBY_CHORDS.length],
    ctx.currentTime+0.05,4.4);lobbyMusic.step++};
  playStep();
  lobbyMusic.timer=setInterval(playStep,4000);
  if(typeof paintMusicPanel==="function")paintMusicPanel();return true;
 }catch(e){console.warn("lobby music",e);lobbyMusic.playing=false;return false}}
function stopLobbyEntryMusic(){
 if(lobbyMusic.timer){clearInterval(lobbyMusic.timer);lobbyMusic.timer=null}
 if(lobbyMusic.master&&lobbyMusic.ctx){
  const m=lobbyMusic.master,t=lobbyMusic.ctx.currentTime;
  try{m.gain.cancelScheduledValues(t);
   m.gain.setValueAtTime(Math.max(m.gain.value,0.0001),t);
   m.gain.exponentialRampToValueAtTime(0.0001,t+0.7);
   setTimeout(()=>{try{m.disconnect()}catch(e){}},900)}catch(e){}}
 lobbyMusic.master=null;
 if(lobbyMusic.playing){lobbyMusic.playing=false;
  if(typeof paintMusicPanel==="function")paintMusicPanel()}
 else lobbyMusic.playing=false}
function setLobbyMusic(btn){const on=!lobbyMusicOn();
 try{localStorage.setItem("pubg-set-lobby-music",on?"1":"0")}catch(e){}
 if(btn){btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on))}
 const v=document.getElementById("setVal-lobbymusic");
 if(v)v.textContent=on?(langPref()==="en"?"On":"روشن"):(langPref()==="en"?"Off":"خاموش");
 if(on){if(typeof voice!=="undefined"&&voice.on)startLobbyEntryMusic()}
 else stopLobbyEntryMusic();
 toast(on?"🎵 آهنگ ملایم لابی: روشن":"🔇 آهنگ ملایم لابی: خاموش")}
function previewLobbyMusic(){
 if(lobbyMusic.playing){stopLobbyEntryMusic();toast("🔇 آهنگ ملایم قطع شد");return}
 toast(startLobbyEntryMusic(true)?"🎵 آهنگ ملایم لابی — دوباره تست رو بزن تا قطع شه"
  :"صدا روی این مرورگر در دسترس نیست")}

/* Owner's own song list (2026-12-29): 67 songs he uploaded himself —
   31 on Files.ir (names only, no direct link was given), 15 Picofile
   download pages, 21 FileSaver links (FileSaver keeps them ~23 hours
   from 2026-12-29, so those links expire). They are listed ONLY in
   the squad (6-person) music panel, never global chat. The links are
   download pages, not direct audio, so to play one for the squad the
   player downloads it and picks it with «انتخاب آهنگ از گوشی» above;
   nothing copyrighted is hosted on the site itself. */
const OWNER_SONGS=[["تحمل کن","ابی","","فایلز"],["Too Baroon Ke Rafti","سیاوش قمیشی","","فایلز"],["Rooze Barfi","سیاوش قمیشی","","فایلز"],["Ghorbat","سیاوش قمیشی","","فایلز"],["Navazesh","سیاوش قمیشی","","فایلز"],["Lanat","سیاوش قمیشی","","فایلز"],["Gozasht","سیاوش قمیشی","","فایلز"],["Jazireh","سیاوش قمیشی","","فایلز"],["Ghame Paeez","سیاوش قمیشی","","فایلز"],["Divooneh","سیاوش قمیشی","","فایلز"],["Faseleh","سیاوش قمیشی","","فایلز"],["Ashegh","سیاوش قمیشی","","فایلز"],["Kolle Donyami","معین","","فایلز"],["Pol","ابی","","فایلز"],["Neghab","سیاوش قمیشی","","فایلز"],["Bigharar","معین","","فایلز"],["Parandeh","معین و سیاوش قمیشی","","فایلز"],["Dasht Poonehaye Vahshi","معین","","فایلز"],["Del Sookhteh","معین","","فایلز"],["Ravy","هایده","","فایلز"],["وای به حالش","هایده","","فایلز"],["Soghati","هایده","","فایلز"],["افسانه هستی","هایده","","فایلز"],["راز دل","هایده","","فایلز"],["Ey Zendegi Salam","هایده","","فایلز"],["Bahuneh","هایده","","فایلز"],["عروسک","هایده","","فایلز"],["Sia Cheshmoon","هایده","","فایلز"],["Shabe Eshgh","هایده","","فایلز"],["Nagoo Nemiyam","هایده","","فایلز"],["Gole Sang","هایده","","فایلز"],["Hekayat","سیاوش قمیشی","https://www.picofile.com/f/TOEfTv327q/01-Hekayat.mp3","پیکوفایل"],["Zemzeme","سیاوش قمیشی","https://www.picofile.com/f/ie5ltnaiCe/11-Siavash-Ghomayshi-Zemzeme.mp3","پیکوفایل"],["Saffar","سیاوش قمیشی","https://www.picofile.com/f/epxwlTUtgg/05-Saffar.mp3","پیکوفایل"],["Eshareh","سیاوش قمیشی","https://www.picofile.com/f/OvsWSInzci/7-Eshareh.mp3","پیکوفایل"],["Divone","سیاوش قمیشی","https://www.picofile.com/f/lhhW8e1ivt/28-Siavash-Ghomayshi-Divone.mp3","پیکوفایل"],["Alame Eshgh","سیاوش قمیشی","https://www.picofile.com/f/FVC9SWZ5wT/02-Alame-Eshgh.mp3","پیکوفایل"],["Asal Banoo","سیاوش قمیشی","https://www.picofile.com/f/U8zPQ8IAgA/Asal-Banoo-Siavash-Ghomayshi.mp3","پیکوفایل"],["Ghoroub","سیاوش قمیشی","https://www.picofile.com/f/bymFo5NayL/01-Ghoroub.mp3","پیکوفایل"],["Aghaghy","سیاوش قمیشی","https://www.picofile.com/f/clyuawCj4p/05-Aghaghy.mp3","پیکوفایل"],["Gale","سیاوش قمیشی","https://www.picofile.com/f/LJTWFKXyHV/27-Siavash-Ghomayshi-Gale.mp3","پیکوفایل"],["Bn Bast","سیاوش قمیشی","https://www.picofile.com/f/6BYNzDfE0k/16-Siavash-Ghomayshi-Bn-Bast.mp3","پیکوفایل"],["Akhareh Ghesseh","سیاوش قمیشی","https://www.picofile.com/f/1oR8WIf6Ip/03-Akhareh-Ghesseh.mp3","پیکوفایل"],["Bi To","سیاوش قمیشی","https://www.picofile.com/f/WsDBTEgAjW/01-Siavash-Ghomayshi-Bi-To.mp3","پیکوفایل"],["Panjereh","سیاوش قمیشی","https://www.picofile.com/f/QFhRG0qhqM/05-Panjereh.mp3","پیکوفایل"],["Marham","سیاوش قمیشی","https://www.picofile.com/f/KN5EObpM2F/17-Siavash-Ghomayshi-Marham.mp3","پیکوفایل"],["Do Rahi","ابی","https://filesaver.ir/d/th6wqqYNHEB","فایل‌سیور"],["Nagoo Be Man","ابی","https://filesaver.ir/d/h5DERKDiNXn","فایل‌سیور"],["Pooste Shir","ابی","https://filesaver.ir/d/u4WiKjLRRnW","فایل‌سیور"],["Hamdam","ابی","https://filesaver.ir/d/MXz98eJWe2U","فایل‌سیور"],["Do Panjareh","ابی","https://filesaver.ir/d/h7Fa4HKC2bQ","فایل‌سیور"],["Gheseh Eshgh","ابی","https://filesaver.ir/d/LpSmBiJQ9ed","فایل‌سیور"],["In Akharin Bare","ابی","https://filesaver.ir/d/s5pfjbxXs3M","فایل‌سیور"],["Khanom Gol","ابی","https://filesaver.ir/d/jYAUgkMY69d","فایل‌سیور"],["Royaye Ma","ابی","https://filesaver.ir/d/icitqPYC2du","فایل‌سیور"],["Lalehzaar","ابی","https://filesaver.ir/d/U54GkzsT7bT","فایل‌سیور"],["Do Rahi (۲)","ابی","https://filesaver.ir/d/dF9dJqH6u7z","فایل‌سیور"],["Harighe Sabz","ابی","https://filesaver.ir/d/Da2LKgehp2x","فایل‌سیور"],["Kheyli Gharibi Vase Man","ابی","https://filesaver.ir/d/7AZL4LqWcnd","فایل‌سیور"],["Setarehaye Sorbi","ابی","https://filesaver.ir/d/EmfYRQJAkW3","فایل‌سیور"],["Navazesh","ابی","https://filesaver.ir/d/LXbKcPep9FC","فایل‌سیور"],["Aadat","ابی","https://filesaver.ir/d/DuYrCYBepth","فایل‌سیور"],["Gole Sang","هایده","https://filesaver.ir/d/JHKVAYQkzB8","فایل‌سیور"],["Noono Paniro Sabzi","ابی","https://filesaver.ir/d/AF3BZUXWJk3","فایل‌سیور"],["Ba To","ابی","https://filesaver.ir/d/XhXSaLe4gUh","فایل‌سیور"],["Sia Cheshmoon","هایده","https://filesaver.ir/d/8uFaE6eR3zC","فایل‌سیور"],["Nagoo Nemiyam","هایده","https://filesaver.ir/d/rRaqdei3XyK","فایل‌سیور"]];

function musicPanelHTML(s){const inCall=musicInSquadCall()&&voice.room==="squad:"+s.id;
 const cur=music.tracks[music.idx]||null;
 const remote=music.remote&&music.remote.from!==meId?music.remote:null;
 const vol=Math.round(music.volume*100);
 return `<div class="musicPanel" id="musicPanel">
  <h4>🎵 آهنگ لابی اسکواد · Squad Music</h4>
  <p class="muted small">از گوشی خودت آهنگ انتخاب کن و برای اعضای چت ۶ نفره اسکواد پخش کن؛ توی چت جهانی پخش نمی‌شه. سایت به همه آهنگ‌های گوشیت دسترسی نداره؛ فقط فایل‌هایی که خودت اینجا انتخاب می‌کنی پخش می‌شن و هیچ‌جا آپلود نمی‌شن. 🎧 هدفون بزن که صدای آهنگ توی میکروفونت نپیچه.</p>
  ${remote&&remote.playing?`<p class="musicNow">🎵 <b>${esc(remote.name)}</b> داره پخش می‌کنه: <b>${esc(remote.title||"آهنگ")}</b>${remote.singer?` — ${esc(remote.singer)}`:""}</p>`:""}
  ${cur?`<p class="musicNow">${music.playing?"▶️":"⏸️"} آهنگ تو: <b>${esc(cur.title)}</b>${cur.singer?` — ${esc(cur.singer)}`:""}<br><span class="muted small">${inCall&&music.playing?"🟢 داره برای اعضای چت اسکواد پخش می‌شه":inCall?"وارد چت اسکوادی؛ پلی بزن تا بقیه هم بشنون":"برای پخش برای بقیه اول وارد چت صوتی اسکواد شو؛ الان فقط خودت می‌شنوی"}</span></p>`:""}
  <label class="fld musicSingerFld"><span>🎤 خواننده رو خودت انتخاب کن</span>
   <input id="musicSinger" maxlength="60" autocomplete="off" placeholder="اسم خواننده…" aria-label="اسم خواننده"
    value="${esc(music.singer)}" oninput="setMusicSinger(this.value)"></label>
  <div class="chips musicSingers" role="group" aria-label="خواننده‌های پیشنهادی">
   ${MUSIC_SINGERS.map(n=>`<button type="button" class="chip ${music.singer===n?"sel":""}" onclick="pickMusicSinger(decodeURIComponent('${jsArg(n)}'))">${esc(n)}</button>`).join("")}
  </div>
  <label class="goldBtn wide musicPick">📂 انتخاب آهنگ از گوشی
   <input type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav,.flac,.opus" multiple hidden onchange="onMusicFiles(this)"></label>
  ${music.tracks.length?`<div class="musicList">${music.tracks.map((t,i)=>`
   <div class="musicRow ${i===music.idx?"on":""}">
    <button type="button" class="musicRowMain" onclick="musicPlay(${i})" aria-label="پخش ${esc(t.title)}">
     <span>${i===music.idx&&music.playing?"🔊":"🎵"}</span>
     <span class="musicRowTxt"><b>${esc(t.title)}</b>${t.singer?`<small>${esc(t.singer)}</small>`:""}</span>
    </button>
    <button type="button" class="miniBtn danger" onclick="removeMusicTrack(decodeURIComponent('${jsArg(t.id)}'))" aria-label="حذف ${esc(t.title)}">✕</button>
   </div>`).join("")}</div>
  <div class="musicControls">
   <button type="button" class="miniBtn gold" onclick="musicPrev()" aria-label="آهنگ قبلی">⏮️ قبلی</button>
   <button type="button" class="goldBtn musicPlayBtn" onclick="musicToggle()">${music.playing?"⏸️ مکث":"▶️ پخش"}</button>
   <button type="button" class="miniBtn gold" onclick="musicNext()" aria-label="آهنگ بعدی">بعدی ⏭️</button>
   <button type="button" class="miniBtn" onclick="musicStop()" aria-label="توقف">⏹️</button>
  </div>
  <div class="musicSeekRow"><span id="musicTime" class="musicTime">۰:۰۰ / ۰:۰۰</span>
   <input id="musicSeek" type="range" min="0" max="100" step="0.1" value="0" aria-label="جلو و عقب بردن آهنگ" oninput="musicSeek(this.value)"></div>
  <button type="button" class="miniBtn" onclick="clearMusicTracks()">🗑️ پاک کردن همه آهنگ‌ها</button>`:""}
  ${lobbyMusic.playing?`<p class="musicNow">🎵 آهنگ ملایم لابی داره برای خودت پخش می‌شه
   <button type="button" class="miniBtn" onclick="stopLobbyEntryMusic()">⏹️ قطعش کن</button>
   <span class="muted small">خاموش‌کردن همیشگی: تنظیمات ← 🎵 آهنگ ملایم لابی</span></p>`:""}
  <div class="musicVolRow">
   <button type="button" class="miniBtn gold" onclick="toggleMusicMute()" aria-label="بی‌صدا کردن آهنگ">${music.volume>0?"🔊":"🔇"}</button>
   <span class="musicVolLbl">صدای آهنگ برای من</span>
   <input id="musicVolume" type="range" min="0" max="100" step="1" value="${vol}" aria-label="کم و زیاد کردن صدای آهنگ" oninput="setMusicVolume(this.value/100)">
   <b class="musicVolVal">${vol}٪</b>
  </div>
  ${ownerSongsHTML()}
 </div>`}


let songPick={moods:new Set(),singers:new Set(),queue:[],idx:-1,audio:null};
function allSongsMerged(){
const seen=new Set(),all=[];
OWNER_SONGS.map(([t,s,u,src])=>[t,s,u,src,"","معمولی"])
.concat(window.ALL_OLD_SONGS||[]).forEach(r=>{
const k=r[1]+"|"+String(r[0]).toLowerCase().trim();
if(seen.has(k))return;seen.add(k);all.push(r)});
return all}
const OLD_SINGERS=["سیاوش قمیشی","ابی","معین","هایده","داریوش","گوگوش","مهستی","ستار","عارف","ویگن","حمیرا","لیلا فروهر","شهرام شبپره","اندی","منصور","حبیب","فرامرز اصلانی","فریدون فروغی","فرهاد مهراد","الهه","دلکش","مرضیه","پوران","بنان","عهدیه","رامش","محمد نوری","مازیار","شهره","حسن شماعیزاده","داود بهبودی","ناصر عبداللهی"];
function loadOldSongs(){
if(window.ALL_OLD_SONGS||window.__songsLoading)return;
window.__songsLoading=1;
const sc=document.createElement("script");sc.src="songs.js?v=158";
sc.onload=()=>{window.__allSongs=allSongsMerged();
const sm=document.getElementById("ownerSongsSummary");
if(sm)sm.textContent="🎶 آهنگهای خوانندههای قدیمی ("+window.__allSongs.length+" آهنگ)";
refreshPickedSongs()};
document.head.appendChild(sc)}
function ownerSongsHTML(){
loadOldSongs();
const all=allSongsMerged();window.__allSongs=all;
const singers=OLD_SINGERS;
return `<details class="ownerSongs">
<summary id="ownerSongsSummary">🎶 آهنگهای خوانندههای قدیمی (${window.ALL_OLD_SONGS?all.length+" آهنگ":"در حال بارگذاری..."})</summary>
<p class="muted small">فقط داخل چت ۶ نفره اسکواد. سبک و خوانندهها رو انتخاب کن، بعد پلی بزن. لینکها رسمی Apple Music هستن و هیچ آهنگی روی سایت هاست نشده.</p>
<h5>🎭 سبک</h5>
<div class="chips">${["شاد","غمگین","معمولی"].map(m=>
`<button type="button" class="chip ${songPick.moods.has(m)?"sel":""}"
onclick="toggleSongMood('${m}')">${m==="شاد"?"😄":m==="غمگین"?"😢":"🎵"} ${m}</button>`).join("")}</div>
<h5>🎤 خوانندهها (چندتا میتونی انتخاب کنی)</h5>
<div class="chips">${singers.map(s=>
`<button type="button" class="chip ${songPick.singers.has(s)?"sel":""}"
onclick="toggleSongSinger(decodeURIComponent('${jsArg(s)}'))">${esc(s)}</button>`).join("")}</div>
<div class="musicControls">
<button type="button" class="goldBtn" onclick="playPickedSongs()">▶️ پلی</button>
<button type="button" class="miniBtn gold" onclick="nextPickedSong()">⏭️ بعدی</button>
<button type="button" class="miniBtn danger" onclick="stopPickedSongs()">⏹️ قطع</button>
</div>
<p class="musicNow" id="pickedNow"></p>
<div class="ownerSongList" id="pickedList"></div>
</details>`}
function toggleSongMood(m){
songPick.moods.has(m)?songPick.moods.delete(m):songPick.moods.add(m);
refreshPickedSongs()}
function toggleSongSinger(s){
songPick.singers.has(s)?songPick.singers.delete(s):songPick.singers.add(s);
refreshPickedSongs()}
function pickedSongs(){
return (window.__allSongs||[]).filter(r=>
(!songPick.moods.size||songPick.moods.has(r[5]||"معمولی"))&&
(!songPick.singers.size||songPick.singers.has(r[1])))}
function refreshPickedSongs(){
document.querySelectorAll(".ownerSongs .chip").forEach(c=>{
const t=c.textContent.trim().replace(/^[😄😢🎵]\s*/,"");
c.classList.toggle("sel",songPick.moods.has(t)||songPick.singers.has(t))});
const list=pickedSongs(),box=document.getElementById("pickedList");
if(box)box.innerHTML=
`<p class="muted small">${list.length} آهنگ انتخاب شده</p>`+
list.slice(0,100).map(([t,s,u,src,pv,mood])=>`
<div class="ownerSongRow"><span class="musicRowTxt"><b>${esc(t)}</b>
<small>${esc(s)} · ${esc(mood||"معمولی")}</small></span>
${pv?`<button type="button" class="miniBtn gold"
onclick="playOneSong(decodeURIComponent('${jsArg(pv)}'),decodeURIComponent('${jsArg(t+" — "+s)}'))">▶️</button>`:""}
${u?`<a class="miniBtn gold ownerSongDl" href="${esc(u)}" target="_blank" rel="noopener">🎧 کامل</a>`:""}
</div>`).join("")}
function playOneSong(pv,label){
stopPickedSongs();
songPick.audio=new Audio(pv);
songPick.audio.play().catch(()=>{});
const n=document.getElementById("pickedNow");
if(n)n.textContent="🎵 در حال پخش: "+label}
function playPickedSongs(){
const list=pickedSongs().filter(r=>r[4]);
if(!list.length){const n=document.getElementById("pickedNow");
if(n)n.textContent="آهنگی با این انتخاب پیدا نشد.";return}
songPick.queue=list.slice().sort(()=>Math.random()-0.5);
songPick.idx=-1;nextPickedSong()}
function nextPickedSong(){
if(!songPick.queue.length)return playPickedSongs();
songPick.idx=(songPick.idx+1)%songPick.queue.length;
const r=songPick.queue[songPick.idx];
playOneSong(r[4],r[0]+" — "+r[1]);
songPick.audio.onended=()=>nextPickedSong()}
function stopPickedSongs(){
if(songPick.audio){songPick.audio.pause();songPick.audio=null}}
/* ===== Deathmatch squad draw (قرعه‌کشی اسکوادها برای کاستوم دثمچ) =====
   Squads enter per platform (Console/PC separate). Pairing is a seeded
   shuffle of the entered squads, so every phone sees the same pairs;
   «قرعه‌کشی دوباره» changes the shared seed. Entries/seed live in
   Supabase (supabase-voice-sniper-draw.sql); before that SQL runs the
   section says so honestly and nothing fake is shown. */
let drawEntries=null,drawSeed="",drawLoading=false,drawErr="";
async function loadDraw(force){
 if(drawLoading||(drawEntries&&!force))return;
 if(typeof sb==="undefined"||!sb){drawEntries=[];drawErr="بک‌اند وصل نیست.";return}
 drawLoading=true;
 try{
  const[e,st]=await Promise.all([
   sb.from("deathmatch_draw_entries").select("*").order("created_at"),
   sb.from("deathmatch_draw_state").select("*")]);
  if(e.error)throw e.error;if(st.error)throw st.error;
  drawEntries=e.data||[];
  drawSeed=(st.data||[]).find(x=>x.platform_group===platformFilter)?.seed||"";
  drawErr="";
 }catch(err){drawEntries=drawEntries||[];
  drawErr="قرعه‌کشی هنوز فعال نشده؛ مدیر باید یک بار فایل supabase-voice-sniper-draw.sql رو اجرا کنه."}
 drawLoading=false;if(view==="maps"||view==="modes")render()}
function drawHash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function drawPairs(entries,seed){
 const arr=[...entries].sort((a,b)=>drawHash(seed+"|"+a.squad_id)-drawHash(seed+"|"+b.squad_id));
 const pairs=[];for(let i=0;i<arr.length;i+=2)pairs.push([arr[i],arr[i+1]||null]);
 return pairs}
async function enterDraw(squadId){
 if(!me())return go("auth");
 const s=db.squads.find(x=>x.id===squadId);
 if(!s||!s.members.includes(meId))return toast("فقط عضو اسکواد می‌تونه اسکوادش رو وارد قرعه‌کشی کنه 🛡️");
 const{error}=await sb.from("deathmatch_draw_entries").insert(
  {squad_id:s.id,squad_name:s.name,platform_group:platformFilter,entered_by:meId});
 if(error)return toast(/duplicate|unique/i.test(error.message)?"اسکوادت قبلاً وارد قرعه‌کشی شده ✓":
  /relation|does not exist/i.test(error.message)?"قرعه‌کشی هنوز فعال نشده؛ به مدیر بگو SQL قرعه‌کشی رو اجرا کنه":
  "ثبت نشد: "+error.message);
 toast("🎲 اسکوادت وارد قرعه‌کشی دثمچ شد");loadDraw(true)}
async function leaveDraw(squadId){
 const{error}=await sb.from("deathmatch_draw_entries").delete()
  .eq("squad_id",squadId).eq("platform_group",platformFilter);
 if(error)return toast("حذف نشد: "+error.message);
 toast("اسکوادت از قرعه‌کشی بیرون اومد");loadDraw(true)}
async function reshuffleDraw(){
 if(!me())return go("auth");
 const seed=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const{error}=await sb.from("deathmatch_draw_state")
  .upsert({platform_group:platformFilter,seed,updated_by:meId,updated_at:new Date().toISOString()});
 if(error)return toast("قرعه‌کشی دوباره نشد: "+error.message);
 toast("🎲 قرعه‌کشی دوباره انجام شد");loadDraw(true)}
function drawSection(){
 if(drawEntries===null){loadDraw();return `<section class="card drawCard"><h3>🎲 قرعه‌کشی اسکوادها · Deathmatch Draw</h3><p class="muted small">⏳ در حال آوردن اسکوادهای قرعه‌کشی…</p></section>`}
 const entries=(drawEntries||[]).filter(e=>e.platform_group===platformFilter);
 const mine=mySquads();
 const pairs=drawPairs(entries,drawSeed||"pubg-draw");
 return `<section class="card drawCard">
  <h3>🎲 قرعه‌کشی اسکوادها برای کاستوم دثمچ · Deathmatch Draw</h3>
  <p class="muted small">اسکوادها وارد قرعه‌کشی می‌شن و دوتا‌دوتا به هم می‌خورن برای کاستوم <b>Deathmatch</b> (${platformFilter==="pc"?"PC":"کنسول"} جدا). هر اسکواد حداکثر ۶ عضو داره ولی توی بازی <b>۴ نفر</b> بازی می‌کنن.</p>
  ${drawErr?`<p class="muted small">⚠️ ${esc(drawErr)}</p>`:""}
  <p class="small"><b>${entries.length}</b> اسکواد وارد قرعه‌کشی شدن${entries.length?": "+entries.map(e=>esc(e.squad_name)).join("، "):""}</p>
  ${entries.length>=2?`<div class="drawPairs">${pairs.map((p,i)=>`<div class="drawPair">
    <span class="drawNo">بازی ${(i+1).toLocaleString("fa-IR")}</span>
    <b>${esc(p[0].squad_name)}</b><span class="drawVs">⚔️ در برابر</span>
    <b>${p[1]?esc(p[1].squad_name):"— استراحت (bye)"}</b></div>`).join("")}</div>`
   :'<p class="muted small">حداقل ۲ اسکواد لازم است تا قرعه‌کشی انجام شود.</p>'}
  ${me()?mine.length?mine.map(s=>entries.some(e=>e.squad_id===s.id)
    ?`<button type="button" class="miniBtn" onclick="leaveDraw('${s.id}')">🚪 خروج «${esc(s.name)}» از قرعه‌کشی</button>`
    :`<button type="button" class="miniBtn gold" onclick="enterDraw('${s.id}')">🎲 ورود «${esc(s.name)}» به قرعه‌کشی</button>`).join(" ")
   :'<button type="button" class="miniBtn gold" onclick="go(\'squads\')">اول اسکواد بساز یا عضو شو 🛡️</button>'
  :'<button type="button" class="miniBtn gold" onclick="go(\'auth\')">ورود برای شرکت در قرعه‌کشی</button>'}
  ${me()&&entries.length>=2?`<button type="button" class="miniBtn gold" onclick="reshuffleDraw()">🔀 قرعه‌کشی دوباره</button>`:""}
 </section>`}


/* ===== Room code + Medals + Teammate request + Wall of Honor =====
   Owner picked ideas 1/4/5/6 on 2026-12-28. No prizes anywhere:
   medals and the wall are honor only, derived from approved results. */

/* --- 4) Profile medals (derived, no fake data) --- */
function medalsOf(id){
 const st=playerStats(id),mine=db.scores.filter(x=>x.userId===id&&x.approved);
 const bestKills=mine.reduce((a,x)=>Math.max(a,+x.kills||0),0);
 const leader=db.squads.some(s=>s.leader===id);
 const top=rankedPlayers("all")[0];
 const defs=[
  ["🎖️","اولین نبرد","اولین بازی تاییدشده",st.matches,1],
  ["🍗","چیکن دینر","اولین برد (رتبه ۱)",st.wins,1],
  ["👑","سلطان چیکن","۵ برد",st.wins,5],
  ["💀","کیلر","۱۰ کیل مجموع",st.kills,10],
  ["🔥","کیلر حرفه‌ای","۵۰ کیل مجموع",st.kills,50],
  ["☠️","افسانه کیل","۱۰۰ کیل مجموع",st.kills,100],
  ["🎯","تک‌مچ طلایی","۸ کیل در یک بازی",bestKills,8],
  ["🤝","یار وفادار","۱۰ اسیست مجموع",st.assists,10],
  ["🧲","ناجی تیم","۲۵ اسیست مجموع",st.assists,25],
  ["🏟️","کهنه‌کار","۱۰ بازی تاییدشده",st.matches,10],
  ["🏛️","اسطوره میدان","۲۵ بازی تاییدشده",st.matches,25],
  ["⭐","ستاره امتیاز","۲۰۰ امتیاز",st.score,200],
  ["💎","الماس","۵۰۰ امتیاز",st.score,500],
  ["🛡️","لیدر اسکواد","رهبر یک اسکواد باش",leader?1:0,1],
  ["🥇","صدرنشین","رتبه ۱ لیدربورد همه",top&&top.u.id===id&&st.score>0?1:0,1]];
 return defs.map(([ic,name,how,cur,goal])=>({ic,name,how,cur,goal,got:cur>=goal}))}
function medalIcons(id){const got=medalsOf(id).filter(m=>m.got);
 return got.length?`<span class="medalIcons" title="${esc(got.map(m=>m.name).join("، "))}">${got.slice(0,4).map(m=>m.ic).join("")}${got.length>4?"+"+(got.length-4):""}</span>`:""}
function medalsHTML(id,own){
 const all=medalsOf(id),got=all.filter(m=>m.got),next=all.filter(m=>!m.got).slice(0,3);
 return `<div class="medalsBox"><h4>🏅 مدال‌های پروفایل <span class="muted small">${got.length} از ${all.length}</span></h4>
 ${got.length?`<div class="medalGrid">${got.map(m=>`<span class="medalChip" title="${esc(m.how)}">${m.ic} ${esc(m.name)}</span>`).join("")}</div>`
  :'<p class="muted small">هنوز مدالی نگرفته؛ با اولین نتیجه تاییدشده مدال‌ها شروع می‌شن. مدال فقط افتخاره، جایزه‌ای در کار نیست.</p>'}
 ${own&&next.length?`<p class="muted small" style="margin-top:8px">مدال بعدی: ${next.map(m=>`${m.ic} ${esc(m.name)} (${Math.min(m.cur,m.goal)}/${m.goal} — ${esc(m.how)})`).join(" · ")}</p>`:""}</div>`}

/* --- 6) Wall of Honor (approved results only) --- */
function wallEntries(){
 const rows=rankedPlayers("all").filter(r=>r.st.matches>0);
 if(!rows.length)return[];
 const best=(fn)=>rows.slice().sort((a,b)=>fn(b)-fn(a))[0];
 const single=db.scores.filter(x=>x.approved).slice().sort((a,b)=>(+b.kills)-(+a.kills))[0];
 const singleUser=single?db.users.find(u=>u.id===single.userId):null;
 const squads=db.squads.map(s=>({s,score:squadTeamScore(s),wins:squadWinRows(s).length,bonus:squadWinBonus(s)}))
  .filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const winTeam=db.squads.map(s=>({s,wins:squadWinRows(s).length,bonus:squadWinBonus(s)}))
  .filter(x=>x.wins>0).sort((a,b)=>b.wins-a.wins||b.bonus-a.bonus)[0];
 const out=[];
 const add=(ic,title,r,val)=>{if(r&&val>0)out.push({ic,title,name:r.u.displayName,photo:r.u.photo,val})};
 add("👑","قهرمان دیوار افتخار",best(r=>r.st.score),best(r=>r.st.score)?.st.score);
 add("💀","بیشترین کیل",best(r=>r.st.kills),best(r=>r.st.kills)?.st.kills);
 add("🤝","بیشترین اسیست",best(r=>r.st.assists),best(r=>r.st.assists)?.st.assists);
 add("🍗","بیشترین برد",best(r=>r.st.wins),best(r=>r.st.wins)?.st.wins);
 if(singleUser&&+single.kills>0)out.push({ic:"🎯",title:"بهترین تک‌مچ",name:singleUser.displayName,photo:singleUser.photo,val:+single.kills+" کیل در یک بازی"});
 add("🏟️","بیشترین بازی",best(r=>r.st.matches),best(r=>r.st.matches)?.st.matches);
 if(winTeam)out.push({ic:"🏆",title:"تیم برنده",name:winTeam.s.name,photo:winTeam.s.logo,val:winTeam.wins+" برد · +"+winTeam.bonus+" اسکور تیمی"});
 if(squads)out.push({ic:"🛡️",title:"بهترین اسکواد",name:squads.s.name,photo:squads.s.logo,val:squads.score+" ⭐"});
 return out}
function wallOfHonorHTML(){
 const entries=wallEntries();
 return `<section class="card wallCard"><h3>🏛️ دیوار افتخار · Wall of Honor</h3>
 <p class="muted small">بهترین‌های جامعه پابجی کنسول و PC ایران؛ فقط از نتایج تاییدشده مدیر. افتخار، بدون جایزه.</p>
 ${entries.length?`<div class="wallGrid">${entries.map(e=>`<div class="wallTile"><span class="wallIc">${e.ic}</span>
   <img class="avatar" src="${safeImg(e.photo)}" alt=""><b>${esc(e.name)}</b>
   <small>${esc(e.title)}</small><span class="wallVal">${esc(String(e.val))}</span></div>`).join("")}</div>`
  :'<p class="muted" style="text-align:center;padding:14px">هنوز نتیجه تاییدشده‌ای نیست؛ اولین قهرمان دیوار افتخار تو باش 🏆</p>'}
 </section>`}
function wallMiniHTML(){
 const entries=wallEntries().slice(0,3);
 if(!entries.length)return"";
 return `<div class="secHead"><h2>🏛️ دیوار افتخار</h2><button type="button" onclick="go('board')">مشاهده همه ‹</button></div>
 <section class="card wallCard"><div class="wallGrid">${entries.map(e=>`<div class="wallTile"><span class="wallIc">${e.ic}</span>
  <img class="avatar" src="${safeImg(e.photo)}" alt=""><b>${esc(e.name)}</b><small>${esc(e.title)}</small>
  <span class="wallVal">${esc(String(e.val))}</span></div>`).join("")}</div></section>`}

/* --- 1) Automatic room code (registered players only) --- */
let roomCodes=null,roomCodesLoading=false;
async function loadRoomCodes(force){
 if(roomCodesLoading||(roomCodes&&!force))return;
 if(typeof sb==="undefined"||!sb){roomCodes=[];return}
 roomCodesLoading=true;
 try{const{data,error}=await sb.from("custom_room_codes")
   .select("mode,platform_group,room_code,room_password");
  roomCodes=error?[]:(data||[])}catch(e){roomCodes=[]}
 roomCodesLoading=false;
 if(view==="tour"||view==="home")render()}
function autoRoomCode(mode,group,plan){
 const seed=mode+"|"+group+"|"+(plan?.date?plan.date.toISOString().slice(0,10):"")+"|"+(plan?.map||"")+"|"+(plan?.time||"");
 const h=drawHash("room|"+seed);
 return{code:"IR"+h.toString(36).toUpperCase().padStart(6,"0").slice(0,6),
        pass:String(1000+(h%9000)),auto:true}}
function roomCodeFor(mode,group,plan){
 const row=(roomCodes||[]).find(r=>r.mode===mode&&r.platform_group===group);
 if(row&&row.room_code)return{code:row.room_code,pass:row.room_password||"",auto:false};
 return autoRoomCode(mode,group,plan)}
async function copyRoomText(txt,label){
 try{await navigator.clipboard.writeText(txt);toast("📋 "+label+" کپی شد: "+txt)}
 catch(e){toast(label+": "+txt)}}
function roomCodeCardHTML(mode,group){
 const plan=autoCustomPlan(mode,group);
 if(!plan.accepted)return"";
 const registered=me()&&db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===group);
 if(!registered)return `<section class="card roomCard locked"><h3>🔑 روم کد کاستوم ${esc(MODES[mode].name)}</h3>
  <p class="muted small">کاستوم تایید شده ✅ روم کد خودکار ساخته شده و فقط به بازیکن‌های ثبت‌نام‌کرده همین کاستوم نشون داده می‌شه.</p></section>`;
 const rc=roomCodeFor(mode,group,plan);
 return `<section class="card roomCard"><h3>🔑 روم کد خودکار · ${esc(MODES[mode].name)} (${group==="pc"?"PC":"کنسول"})</h3>
 <p class="muted small">📅 ${autoPlanDateText(plan)} · 🕘 ${customTimeLabel(plan.time)} · 🗺️ ${esc(plan.map)}</p>
 <div class="roomCodeRow"><span>کد روم</span><b dir="ltr">${esc(rc.code)}</b>
  <button type="button" class="miniBtn gold" onclick="copyRoomText(decodeURIComponent('${jsArg(rc.code)}'),'کد روم')">📋 کپی</button></div>
 ${rc.pass?`<div class="roomCodeRow"><span>رمز روم</span><b dir="ltr">${esc(rc.pass)}</b>
  <button type="button" class="miniBtn gold" onclick="copyRoomText(decodeURIComponent('${jsArg(rc.pass)}'),'رمز روم')">📋 کپی</button></div>`:""}
 <p class="muted small">${rc.auto?"این کد خودکار با تایید کاستوم ساخته شده؛ لیدر کاستوم داخل بازی روم رو با همین اسم و رمز بسازه تا همه پیداش کنن. اگر مدیر کد واقعی روم رو ثبت کنه، همون اینجا جایگزین می‌شه.":"مدیر کد واقعی روم رو ثبت کرده؛ سر ساعت با همین کد وارد روم شو."} این کد رو بیرون از بازیکن‌های کاستوم پخش نکن 🔒</p></section>`}
function roomCodeSection(){
 if(roomCodes===null)loadRoomCodes();
 const cards=Object.keys(MODES).map(k=>roomCodeCardHTML(k,platformFilter)).filter(Boolean);
 if(cards.length)return cards.join("");
 return `<section class="card roomCard"><h3>🔑 روم کد خودکار</h3>
 <p class="muted small">وقتی یک کاستوم به ۶ نفر برسه و خودکار تایید بشه، روم کدش هم خودکار ساخته می‌شه و فقط بازیکن‌های ثبت‌نام‌کرده همون کاستوم اینجا می‌بیننش.</p></section>`}
function roomCodeHomeHTML(){
 if(!me())return"";
 if(roomCodes===null)loadRoomCodes();
 return Object.keys(MODES).map(k=>roomCodeCardHTML(k,platformFilter)).filter(Boolean).join("")}

/* --- 5) Teammate request board --- */
let teammatePosts=null,teammateReqs=null,teammateLoading=false,teammateErr="";
async function loadTeammates(force){
 if(teammateLoading||(teammatePosts&&!force))return;
 if(typeof sb==="undefined"||!sb){teammatePosts=[];teammateReqs=[];teammateErr="بک‌اند وصل نیست.";return}
 teammateLoading=true;
 try{
  const p=await sb.from("teammate_posts").select("*").eq("active",true)
   .order("created_at",{ascending:false}).limit(60);
  if(p.error)throw p.error;
  teammatePosts=p.data||[];teammateErr="";
  if(me()){const r=await sb.from("teammate_requests").select("*")
    .order("created_at",{ascending:false}).limit(120);
   teammateReqs=r.error?[]:(r.data||[])}else teammateReqs=[];
 }catch(e){teammatePosts=[];teammateReqs=[];
  teammateErr="درخواست هم‌تیمی هنوز فعال نشده؛ مدیر باید یک بار supabase-room-medals-teammate-wall.sql رو اجرا کنه."}
 teammateLoading=false;
 if(view==="friends"||view==="settings")render()}
async function postTeammate(){
 if(!me())return go("auth");
 const mode=document.getElementById("tmMode")?.value||"any";
 const needed=Math.min(3,Math.max(1,Number(document.getElementById("tmNeeded")?.value)||1));
 const note=(document.getElementById("tmNote")?.value||"").trim().slice(0,120);
 if(note&&typeof chatHasProfanity==="function"&&chatHasProfanity(note))
  return toast("🚫 توی توضیحت فحش هست؛ پاکش کن بعد بفرست");
 const{error}=await sb.from("teammate_posts").insert(
  {user_id:meId,mode,needed,note,platform:me().platform,active:true});
 if(error)return toast("ثبت نشد: "+error.message);
 toast("🤝 درخواست هم‌تیمی‌ت منتشر شد");loadTeammates(true)}
async function closeTeammatePost(id){
 const{error}=await sb.from("teammate_posts").update({active:false}).eq("id",id);
 if(error)return toast("بسته نشد: "+error.message);
 toast("درخواست هم‌تیمی بسته شد");loadTeammates(true)}
async function requestTeammate(postId){
 if(!me())return go("auth");
 const{error}=await sb.from("teammate_requests").insert({post_id:postId,from_user:meId});
 if(error)return toast(/duplicate|unique/i.test(error.message)?"قبلاً برای این درخواست پیام دادی ✓":"ارسال نشد: "+error.message);
 toast("🤝 درخواست هم‌تیمی ارسال شد");loadTeammates(true)}
async function answerTeammate(reqId,ok){
 const{error}=await sb.from("teammate_requests")
  .update({status:ok?"accepted":"rejected"}).eq("id",reqId);
 if(error)return toast("انجام نشد: "+error.message);
 toast(ok?"✅ هم‌تیمی قبول شد؛ PUBG ID همدیگه رو می‌بینید":"درخواست رد شد");
 loadTeammates(true)}
function teammateModeLabel(m){return m==="any"?"هر مودی":esc(MODES[m]?.name||m)}
function teammateSectionHTML(){
 if(teammatePosts===null){loadTeammates();
  return `<section class="card teammateCard"><h3>🤝 درخواست هم‌تیمی</h3><p class="muted small">⏳ در حال آوردن درخواست‌ها…</p></section>`}
 const posts=teammatePosts||[],reqs=teammateReqs||[];
 const myGroup=me()?groupOf(me()):platformFilter;
 const sorted=posts.slice().sort((a,b)=>
  ((groupOf(db.users.find(u=>u.id===b.user_id)||{platform:b.platform})===myGroup)?1:0)-
  ((groupOf(db.users.find(u=>u.id===a.user_id)||{platform:a.platform})===myGroup)?1:0));
 const postHTML=p=>{
  const u=db.users.find(x=>x.id===p.user_id),own=me()&&p.user_id===meId;
  const myReq=reqs.find(r=>r.post_id===p.id&&r.from_user===meId);
  const incoming=own?reqs.filter(r=>r.post_id===p.id):[];
  return `<div class="tmPost"><span class="person"><img class="avatar" src="${safeImg(u?.photo)}" alt="">
   <span><b>${esc(u?.displayName||"بازیکن")}</b> ${u?medalIcons(u.id):""}
   <small>${esc(p.platform||u?.platform||"")} · ${teammateModeLabel(p.mode)} · ${p.needed} هم‌تیمی می‌خواد</small>
   ${p.note?`<small>💬 ${esc(p.note)}</small>`:""}
   ${myReq?.status==="accepted"&&u?.pubgId?`<small>✅ قبول شدی! PUBG ID: <b>${esc(u.pubgId)}</b></small>`:""}
   </span></span>
   ${own?`<button type="button" class="miniBtn" onclick="closeTeammatePost('${p.id}')">بستن درخواست</button>`
    :me()?(myReq?`<span class="tmStatus">${myReq.status==="accepted"?"✅ قبول شدی":myReq.status==="rejected"?"رد شد":"⏳ منتظر پاسخ"}</span>`
      :`<button type="button" class="miniBtn gold" onclick="requestTeammate('${p.id}')">🤝 هم‌تیمی می‌شم</button>`)
    :`<button type="button" class="miniBtn gold" onclick="go('auth')">ورود</button>`}
   ${incoming.length?`<div class="tmIncoming">${incoming.map(r=>{
     const x=db.users.find(y=>y.id===r.from_user);
     return `<div class="chRow"><span>${esc(x?.displayName||"بازیکن")} <span class="muted small">${esc(x?.platform||"")}${r.status==="accepted"&&x?.pubgId?" · PUBG ID: "+esc(x.pubgId):""}</span></span>
     ${r.status==="pending"?`<span><button type="button" class="miniBtn gold" onclick="answerTeammate('${r.id}',true)">قبول</button> <button type="button" class="miniBtn" onclick="answerTeammate('${r.id}',false)">رد</button></span>`
      :`<span class="tmStatus">${r.status==="accepted"?"✅ هم‌تیمی":"رد شد"}</span>`}</div>`}).join("")}</div>`:""}
  </div>`};
 return `<section class="card teammateCard" id="teammateSection"><h3>🤝 درخواست هم‌تیمی · Teammate Request</h3>
 <p class="muted small">هم‌تیمی نداری؟ درخواست بذار؛ بقیه درخواست می‌دن و خودت قبول یا رد می‌کنی. بعد از قبول، PUBG ID همدیگه رو می‌بینید.</p>
 ${teammateErr?`<p class="muted small">⚠️ ${esc(teammateErr)}</p>`:""}
 ${me()?`<label>مود</label><select class="plain" id="tmMode">
   <option value="any">هر مودی</option>${Object.entries(MODES).map(([k,m])=>`<option value="${k}">${esc(m.name)}</option>`).join("")}</select>
  <label>چند هم‌تیمی می‌خوای؟</label><select class="plain" id="tmNeeded"><option>1</option><option>2</option><option>3</option></select>
  <label>توضیح کوتاه (اختیاری)</label><input class="plain" id="tmNote" maxlength="120" placeholder="مثلاً امشب ساعت ۹، اسنایپر بلدم">
  <button type="button" class="goldBtn wide" onclick="postTeammate()">🤝 انتشار درخواست هم‌تیمی</button>`
  :`<button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام برای درخواست هم‌تیمی</button>`}
 <div class="tmList">${sorted.length?sorted.map(postHTML).join("")
  :'<p class="muted" style="text-align:center;padding:14px">هنوز درخواستی نیست؛ اولین نفر تو باش 🤝</p>'}</div></section>`}
function teammateEntryHTML(){
 return `<div class="secHead"><h2>🤝 درخواست هم‌تیمی</h2><button type="button" onclick="go('friends')">مشاهده ‹</button></div>
 <section class="card"><p class="muted">هم‌تیمی نداری؟ درخواست بذار یا به درخواست بقیه جواب بده.</p>
 <button type="button" class="goldBtn wide" onclick="go('friends')">🤝 پیدا کردن هم‌تیمی</button></section>`}
function teammateIncomingCount(){
 if(!me()||!teammatePosts||!teammateReqs)return 0;
 const mine=new Set(teammatePosts.filter(p=>p.user_id===meId).map(p=>p.id));
 return teammateReqs.filter(r=>mine.has(r.post_id)&&r.status==="pending").length}


/* ===== Weekly squad league + Weapon guide =====
   Owner picked ideas 7/12 on 2026-12-28 (live zone removed same
   day at owner request). League is derived from manager-approved
   scores in the current (Saturday-start) week; honor only. */

/* --- 7) Weekly squad league --- */
function weekStart(offset){const d=new Date();d.setHours(0,0,0,0);
 d.setDate(d.getDate()-((d.getDay()+1)%7)+(offset||0)*7);return d}
function scorePoints(x){return (+x.kills||0)*10+(+x.assists||0)*4-(+x.deaths||0)*2+(+x.rankPoints||0)}
function leagueRows(offset,group){
 /* 171/172: separate Console and PC leagues. A squad's league
    score in a platform league counts only its members who play
    on that platform; group omitted = combined (home mini). */
 const from=weekStart(offset).getTime(),to=from+7*864e5;
 const rows=db.scores.filter(x=>x.approved&&x.at>=from&&x.at<to);
 return db.squads.map(sq=>{const mine=rows.filter(x=>sq.members.includes(x.userId)
   &&(!group||groupOf(db.users.find(u=>u.id===x.userId))===group));
  const wins=mine.filter(x=>+x.rankPoints>=50).length,winBonus=wins*WIN_TEAM_BONUS;
  return{s:sq,score:mine.reduce((a,x)=>a+scorePoints(x),0)+winBonus,matches:mine.length,
   kills:mine.reduce((a,x)=>a+(+x.kills||0),0),
   assists:mine.reduce((a,x)=>a+(+x.assists||0),0),
   wins,winBonus}})
 .filter(r=>r.matches>0)
 .sort((a,b)=>b.score-a.score||b.kills-a.kills||b.wins-a.wins||b.assists-a.assists)}
function leagueRowHTML(r,i){return `<div class="lbRow leagueRow"><span class="score">${r.score} ⭐</span>
 <span class="person"><img class="avatar" src="${safeImg(r.s.logo)}" alt=""><span class="personMain"><b class="teamNameLink" onclick="showTeamProfile(decodeURIComponent('${jsArg(r.s.id)}'))">${esc(r.s.name)}</b>
 <small>${r.s.members.length}/6 عضو · 🎮 ${r.matches} بازی · 💀 ${r.kills} کیل · 🤝 ${r.assists} اسیست · 🍗 ${r.wins} برد${r.winBonus?` · 🏆 +${r.winBonus} اسکور تیم برنده`:""}</small></span></span>
 <span class="rank">${i===0?"👑":["🥈","🥉"][i-1]||i+1}</span></div>`}
function leagueHTML(){
 const tab=lbTab==="pc"||lbTab==="console"?lbTab:null;
 const rows=leagueRows(0,tab),last=leagueRows(-1,tab)[0];
 const scope=tab==="pc"?"🖥️ لیگ PC":tab==="console"?"🎮 لیگ کنسول":"🏟️ لیگ همه";
 const from=weekStart(0),to=new Date(from.getTime()+6*864e5);
 const fmt=d=>d.toLocaleDateString("fa-IR",{day:"numeric",month:"long"});
 return `<section class="card leagueCard"><h3>${scope} · لیگ هفتگی اسکوادها</h3>
 <p class="muted small">هفته جاری: <b>${fmt(from)} تا ${fmt(to)}</b> (شنبه تا جمعه). امتیاز هر اسکواد = جمع امتیاز اعضای آن از نتایج تاییدشده مدیر در همین هفته + 🏆 اسکور تیم برنده (هر عضو برنده +۲۵، تیم چهارنفره کامل +۱۰۰)؛ هر هفته از صفر شروع می‌شود. 🎮 لیگ کنسول و 🖥️ لیگ PC جدا از همن؛ با تب بالای لیدربورد عوضش کن. فقط افتخار، بدون جایزه.</p>
 ${last?`<p class="leagueChamp">👑 قهرمان هفته قبل: <b>${esc(last.s.name)}</b> با ${last.score} ⭐</p>`:""}
 ${rows.length?rows.map(leagueRowHTML).join("")
  :'<p class="muted" style="text-align:center;padding:16px">این هفته هنوز نتیجه تاییدشده‌ای نیست؛ اولین اسکواد جدول این هفته شما باشید 🏟️</p>'}
 </section>`}
function leagueMiniHTML(){
 const con=leagueRows(0,"console").slice(0,3),pc=leagueRows(0,"pc").slice(0,3);
 const rows=[...con.map(r=>({...r,plat:"🎮 کنسول"})),...pc.map(r=>({...r,plat:"🖥️ PC"}))];
 return `<div class="secHead"><h2>🏟️ لیگ هفتگی اسکوادها</h2><button type="button" onclick="go('board')">جدول کامل ‹</button></div>
 <section class="card leagueCard">
  <h4 class="recordSubTitle">🎮 لیگ کنسول</h4>
  ${con.length?con.map(leagueRowHTML).join(""):'<p class="muted small">این هفته هنوز امتیاز کنسولی ثبت نشده.</p>'}
  <h4 class="recordSubTitle">🖥️ لیگ PC</h4>
  ${pc.length?pc.map(leagueRowHTML).join(""):'<p class="muted small">این هفته هنوز امتیاز PC ثبت نشده.</p>'}
  <p class="muted small">لیگ کنسول و PC جدا از هم حساب می‌شن.</p></section>`}


/* --- 72) Best player of the week (owner 2026-12-28) ---
   Same Saturday-Friday week as the squad league. Derived only
   from manager-approved scores in that week; Console/PC filter
   respected; honor only, no prize, no SQL needed. */
function bestPlayerWeekRows(offset,tab){
 const from=weekStart(offset).getTime(),to=from+7*864e5,agg={};
 db.scores.filter(x=>x.approved&&+x.at>=from&&+x.at<to).forEach(x=>{
  const u=db.users.find(y=>y.id===x.userId);
  if(!u||(tab&&tab!=="all"&&groupOf(u)!==tab))return;
  const a=agg[u.id]||(agg[u.id]={u,score:0,matches:0,kills:0,assists:0,deaths:0,wins:0,best:0});
  const pts=scorePoints(x);
  a.score+=pts;a.matches++;a.kills+=+x.kills||0;a.assists+=+x.assists||0;
  a.deaths+=+x.deaths||0;if(+x.rankPoints>=50)a.wins++;
  a.best=Math.max(a.best,pts)});
 return Object.values(agg).map(a=>({...a,
   kd:a.deaths?(a.kills/a.deaths).toFixed(2):String(a.kills)}))
  .sort((a,b)=>b.score-a.score||b.kills-a.kills||b.wins-a.wins||
   b.assists-a.assists||b.matches-a.matches||
   a.u.displayName.localeCompare(b.u.displayName))}
function bestPlayerWeekHTML(tab){
 const rows=bestPlayerWeekRows(0,tab||"all"),top=rows[0];
 const prev=bestPlayerWeekRows(-1,tab||"all")[0];
 const from=weekStart(0),to=new Date(from.getTime()+6*864e5);
 const fmt=d=>d.toLocaleDateString("fa-IR",{day:"numeric",month:"long"});
 const scope=tab==="pc"?"PC":tab==="console"?"کنسول":"همه بازیکن‌ها";
 const headHTML=`<div class="recordHead"><h3>🌟 بهترین بازیکن هفته</h3><span>Best Player of the Week · ${scope}</span></div>
  <p class="muted small">هفته جاری: <b>${fmt(from)} تا ${fmt(to)}</b> (شنبه تا جمعه). بهترین بازیکن با جمع اسکور نتایج <b>تاییدشده مدیر در همین هفته</b> انتخاب می‌شود؛ هر هفته از صفر شروع می‌شود. فقط افتخار، بدون جایزه.</p>
  ${prev?`<p class="leagueChamp">👑 بهترین بازیکن هفته قبل: <b>${esc(prev.u.displayName)}</b> با ${prev.score} ⭐ · 💀 ${prev.kills} کیل · 🍗 ${prev.wins} برد</p>`:""}`;
 if(!top)return `<section class="card weekPlayerCard">${headHTML}
  <p class="muted" style="text-align:center;padding:12px">این هفته هنوز نتیجه تاییدشده‌ای نیست؛ اولین نتیجه تاییدشده بهترین بازیکن هفته رو مشخص می‌کنه 🌟</p></section>`;
 const squad=db.squads.find(sq=>sq.members.includes(top.u.id));
 return `<section class="card weekPlayerCard">${headHTML}
  <div class="killRecordHero">
   <img class="avatar killRecordAvatar" src="${safeImg(top.u.photo)}" alt="">
   <div class="killRecordMain">
    <b class="killRecordName" onclick="showPlayer(decodeURIComponent('${jsArg(top.u.id)}'))">🌟 ${esc(top.u.displayName)}</b>
    <small>${esc(top.u.platform)}${top.u.pubgId?" · PUBG ID: "+esc(top.u.pubgId):""}${squad?" · 🛡️ "+esc(squad.name):""}</small>
    <span class="killRecordBreak">🎮 ${top.matches} بازی · 💀 ${top.kills} کیل · 🤝 ${top.assists} اسیست · ☠️ ${top.deaths} مرگ · 🍗 ${top.wins} برد · K/D ${top.kd}</span>
   </div>
   <div class="killRecordScore"><b>${top.score}</b><small>⭐ اسکور این هفته</small><span>بهترین مچ: ${top.best} ⭐</span></div>
  </div>
  <h4 class="recordSubTitle">🔥 برترین‌های این هفته</h4>
  <div class="killRecordList">${rows.slice(0,5).map((r,i)=>`<div class="killRecordRow">
    <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
    <span class="person"><img class="avatar" src="${safeImg(r.u.photo)}" alt="">
     <span class="personMain" onclick="showPlayer(decodeURIComponent('${jsArg(r.u.id)}'))"><b>${esc(r.u.displayName)}</b>
     <small>${esc(r.u.platform)} · 🎮 ${r.matches} بازی · 💀 ${r.kills} کیل · 🤝 ${r.assists} اسیست · 🍗 ${r.wins} برد</small></span></span>
    <span class="killRecordKills">${r.score} ⭐</span></div>`).join("")}</div>
  <p class="muted small" style="margin-top:8px">اگر اسکور برابر شود، کیل بیشتر، بعد برد و اسیست بیشتر بهترین بازیکن هفته را مشخص می‌کند. نتیجه تاییدنشده یا هفته‌های قبل حساب نمی‌شود.</p>
 </section>`}


/* --- 87) Best duo of the week (owner pick 2026-12-28) ---
   A duo = two members of the same squad, both with an approved
   result this (Saturday-Friday) week. Duo score = sum of both
   players' weekly scores. Console/PC respected; honor, no prize. */
function bestDuoWeekRows(offset,tab){
 const byId={};bestPlayerWeekRows(offset,"all").forEach(r=>byId[r.u.id]=r);
 const seen=new Set(),rows=[];
 db.squads.forEach(sq=>{
  const mem=sq.members.map(id=>byId[id]).filter(r=>r&&r.matches>0&&
   (!tab||tab==="all"||groupOf(r.u)===tab));
  for(let i=0;i<mem.length;i++)for(let j=i+1;j<mem.length;j++){
   const a=mem[i],b=mem[j],key=[a.u.id,b.u.id].sort().join("|");
   if(seen.has(key))continue;seen.add(key);
   rows.push({a,b,squad:sq,score:a.score+b.score,matches:a.matches+b.matches,
    kills:a.kills+b.kills,assists:a.assists+b.assists,deaths:a.deaths+b.deaths,
    wins:a.wins+b.wins})}});
 return rows.sort((x,y)=>y.score-x.score||y.kills-x.kills||y.wins-x.wins||
  y.assists-x.assists||y.matches-x.matches)}
function duoNames(r,cls){return `<span class="${cls||""}" onclick="showPlayer(decodeURIComponent('${jsArg(r.a.u.id)}'))">${esc(r.a.u.displayName)}</span> 🤝 <span class="${cls||""}" onclick="showPlayer(decodeURIComponent('${jsArg(r.b.u.id)}'))">${esc(r.b.u.displayName)}</span>`}
function bestDuoWeekHTML(tab){
 const rows=bestDuoWeekRows(0,tab||"all"),top=rows[0];
 const prev=bestDuoWeekRows(-1,tab||"all")[0];
 const from=weekStart(0),to=new Date(from.getTime()+6*864e5);
 const fmt=d=>d.toLocaleDateString("fa-IR",{day:"numeric",month:"long"});
 const scope=tab==="pc"?"PC":tab==="console"?"کنسول":"همه بازیکن‌ها";
 const headHTML=`<div class="recordHead"><h3>👥 بهترین دو نفره هفته</h3><span>Best Duo of the Week · ${scope}</span></div>
  <p class="muted small">هفته جاری: <b>${fmt(from)} تا ${fmt(to)}</b> (شنبه تا جمعه). دو نفره یعنی دو عضو یک اسکواد که هر دو این هفته نتیجه <b>تاییدشده مدیر</b> دارن؛ اسکور دو نفره = جمع اسکور هر دو نفر در همین هفته. فقط افتخار، بدون جایزه.</p>
  ${prev?`<p class="leagueChamp">👑 بهترین دو نفره هفته قبل: <b>${esc(prev.a.u.displayName)} 🤝 ${esc(prev.b.u.displayName)}</b> (${esc(prev.squad.name)}) با ${prev.score} ⭐</p>`:""}`;
 if(!top)return `<section class="card duoWeekCard">${headHTML}
  <p class="muted" style="text-align:center;padding:12px">این هفته هنوز دو نفره‌ای کامل نشده؛ وقتی دو عضو یک اسکواد هر دو نتیجه تاییدشده بگیرن، بهترین دو نفره هفته اینجا میاد 👥</p></section>`;
 return `<section class="card duoWeekCard">${headHTML}
  <div class="killRecordHero duoHero">
   <span class="duoAvatars"><img class="avatar killRecordAvatar" src="${safeImg(top.a.u.photo)}" alt=""><img class="avatar killRecordAvatar duoSecond" src="${safeImg(top.b.u.photo)}" alt=""></span>
   <div class="killRecordMain">
    <b class="killRecordName duoName">${duoNames(top)}</b>
    <small>🛡️ ${esc(top.squad.name)} · ${esc(top.a.u.platform)} / ${esc(top.b.u.platform)}</small>
    <span class="killRecordBreak">🎮 ${top.matches} بازی · 💀 ${top.kills} کیل · 🤝 ${top.assists} اسیست · ☠️ ${top.deaths} مرگ · 🍗 ${top.wins} برد</span>
    <span class="killRecordBreak">${esc(top.a.u.displayName)}: ${top.a.score} ⭐ · ${esc(top.b.u.displayName)}: ${top.b.score} ⭐</span>
   </div>
   <div class="killRecordScore"><b>${top.score}</b><small>⭐ اسکور دو نفره این هفته</small></div>
  </div>
  <h4 class="recordSubTitle">🔥 برترین دو نفره‌های این هفته</h4>
  <div class="killRecordList">${rows.slice(0,5).map((r,i)=>`<div class="killRecordRow">
    <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
    <span class="person"><img class="avatar" src="${safeImg(r.a.u.photo)}" alt=""><img class="avatar duoSecond" src="${safeImg(r.b.u.photo)}" alt="">
     <span class="personMain"><b>${duoNames(r)}</b>
     <small>🛡️ ${esc(r.squad.name)} · 🎮 ${r.matches} بازی · 💀 ${r.kills} کیل · 🤝 ${r.assists} اسیست · 🍗 ${r.wins} برد</small></span></span>
    <span class="killRecordKills">${r.score} ⭐</span></div>`).join("")}</div>
  <p class="muted small" style="margin-top:8px">اگر اسکور برابر شود، کیل بیشتر، بعد برد و اسیست بیشتر بهترین دو نفره را مشخص می‌کند. نتیجه تاییدنشده یا هفته‌های قبل حساب نمی‌شود.</p>
 </section>`}

/* --- 88) Squad stats (owner pick 2026-12-28) ---
   Full all-time stats per squad from manager-approved results:
   members, matches, kills, assists, deaths, wins, K/D, team score
   (incl. winning-team bonus), this week's league score and the
   squad's best player. Honor only, no prize, no SQL needed. */
function squadStatsRows(){
 const weekly={};leagueRows(0).forEach(r=>weekly[r.s.id]=r.score);
 return db.squads.map(sq=>{
  const rows=db.scores.filter(x=>x.approved&&sq.members.includes(x.userId));
  const kills=rows.reduce((a,x)=>a+(+x.kills||0),0),
   assists=rows.reduce((a,x)=>a+(+x.assists||0),0),
   deaths=rows.reduce((a,x)=>a+(+x.deaths||0),0),
   wins=rows.filter(x=>+x.rankPoints>=50).length;
  const best=sq.members.map(id=>db.users.find(u=>u.id===id)).filter(Boolean)
   .map(u=>({u,score:scoreOf(u.id)})).sort((a,b)=>b.score-a.score)[0];
  const team=squadTeamScore(sq);
  return{s:sq,members:sq.members.length,matches:rows.length,kills,assists,deaths,wins,
   kd:deaths?(kills/deaths).toFixed(2):String(kills),
   wr:rows.length?Math.round(wins/rows.length*100)+"%":"—",
   team,winBonus:squadWinBonus(sq),weekly:weekly[sq.id]||0,best,
   avg:sq.members.length?Math.round(team/sq.members.length):0}})
 .sort((a,b)=>b.team-a.team||b.kills-a.kills||b.wins-a.wins||b.matches-a.matches||
  a.s.name.localeCompare(b.s.name))}
function squadStatsHTML(){
 const rows=squadStatsRows();
 return `<section class="card squadStatsCard">
  <div class="recordHead"><h3>📊 آمار اسکوادها</h3><span>Squad Stats</span></div>
  <p class="muted small">آمار کامل هر اسکواد از نتایج <b>تاییدشده مدیر</b>: بازی، کیل، اسیست، مرگ، برد، K/D، اسکور تیم (با 🏆 اسکور تیم برنده)، اسکور لیگ این هفته و بهترین بازیکن اسکواد. فقط افتخار، بدون جایزه.</p>
  ${rows.length?rows.map((r,i)=>`<div class="squadStatRow">
    <div class="squadStatHead"><span class="rank">${i===0&&r.team>0?"👑":i+1}</span>
     <img class="avatar" src="${safeImg(r.s.logo)}" alt="">
     <span class="personMain"><b>${esc(r.s.name)}</b>
     <small>${r.members}/6 عضو${r.best?" · 🌟 بهترین بازیکن: "+esc(r.best.u.displayName)+" ("+r.best.score+" ⭐)":""}</small></span>
     <span class="killRecordKills">${r.team} ⭐</span></div>
    <div class="squadStatChips">
     <span>🎮 ${r.matches} بازی</span><span>💀 ${r.kills} کیل</span><span>🤝 ${r.assists} اسیست</span>
     <span>☠️ ${r.deaths} مرگ</span><span>🍗 ${r.wins} برد (${r.wr})</span><span>K/D ${r.kd}</span>
     <span>🏟️ این هفته ${r.weekly} ⭐</span><span>👤 میانگین هر عضو ${r.avg} ⭐</span>
     ${r.winBonus?`<span>🏆 +${r.winBonus} اسکور تیم برنده</span>`:""}</div>
   </div>`).join("")
  :'<p class="muted" style="text-align:center;padding:14px">هنوز اسکوادی ساخته نشده؛ اولین اسکواد رو بساز تا آمارش اینجا بیاد 📊</p>'}
 </section>`}

/* --- 89) Friendly elimination tournament (owner pick 2026-12-28) ---
   Squads enter per platform (Console/PC separate); seeding by team
   score, top seeds get byes, single-elimination bracket until a
   champion. A member of the winning squad records each win
   (server-checked RPC). Entries/winners in Supabase
   (supabase-elimination.sql); before that SQL runs the section
   says so honestly. Friendly only, no prize. */
let elimEntries=null,elimWinners=[],elimLoading=false,elimErr="";
async function loadElim(force){
 if(elimLoading||(elimEntries&&!force))return;
 if(typeof sb==="undefined"||!sb){elimEntries=[];elimErr="بک‌اند وصل نیست.";return}
 elimLoading=true;
 try{
  const[e,w]=await Promise.all([
   sb.from("elim_entries").select("*").order("created_at"),
   sb.from("elim_winners").select("*")]);
  if(e.error)throw e.error;if(w.error)throw w.error;
  elimEntries=e.data||[];elimWinners=w.data||[];elimErr="";
 }catch(err){elimEntries=elimEntries||[];
  elimErr="تورنمنت حذفی هنوز فعال نشده؛ مدیر باید یک بار فایل supabase-elimination.sql رو اجرا کنه."}
 elimLoading=false;if(view==="maps"||view==="modes")render()}
function elimSeedOrder(n){let order=[1];
 while(order.length<n){const m=order.length*2,next=[];
  order.forEach(x=>{next.push(x);next.push(m+1-x)});order=next}
 return order}
function elimBracket(entries){
 const seeded=[...entries].map(e=>({...e,
   squad:db.squads.find(s=>s.id===e.squad_id)||{id:e.squad_id,name:e.squad_name,members:[]}}))
  .sort((a,b)=>squadTeamScore(b.squad)-squadTeamScore(a.squad)||
   String(a.created_at).localeCompare(String(b.created_at)));
 if(seeded.length<2)return{seeded,rounds:[],champion:null};
 let size=2;while(size<seeded.length)size*=2;
 let slots=elimSeedOrder(size).map(seed=>seeded[seed-1]||null);
 const rounds=[];let champion=null;
 while(slots.length>=2){
  const roundNo=rounds.length+1,matches=[],next=[];
  for(let i=0;i<slots.length;i+=2){
   const a=slots[i],b=slots[i+1];
   let winner=null,key="";
   if(a&&!b)winner=a;else if(b&&!a)winner=b;
   else if(a&&b){key=platformFilter+"|"+roundNo+"|"+(i/2)+"|"+a.squad_id+"|"+b.squad_id;
    const w=elimWinners.find(x=>x.match_key===key);
    winner=w?(w.winner_squad_id===a.squad_id?a:w.winner_squad_id===b.squad_id?b:null):null}
   matches.push({a,b,winner,key,bye:!!(winner&&(!a||!b))});
   next.push(winner)}
  rounds.push(matches);
  if(slots.length===2){champion=matches[0].bye?null:matches[0].winner;break}
  slots=next}
 return{seeded,rounds,champion}}
async function enterElim(squadId){
 if(!me())return go("auth");
 const s=db.squads.find(x=>x.id===squadId);
 if(!s||!s.members.includes(meId))return toast("فقط عضو اسکواد می‌تونه اسکوادش رو وارد تورنمنت حذفی کنه 🛡️");
 const{error}=await sb.from("elim_entries").insert(
  {squad_id:s.id,squad_name:s.name,platform_group:platformFilter,entered_by:meId});
 if(error)return toast(/duplicate|unique/i.test(error.message)?"اسکوادت قبلاً وارد تورنمنت حذفی شده ✓":
  /relation|does not exist/i.test(error.message)?"تورنمنت حذفی هنوز فعال نشده؛ به مدیر بگو SQL تورنمنت حذفی رو اجرا کنه":
  "ثبت نشد: "+error.message);
 toast("⚔️ اسکوادت وارد تورنمنت حذفی دوستانه شد");loadElim(true)}
async function leaveElim(squadId){
 const{error}=await sb.from("elim_entries").delete()
  .eq("squad_id",squadId).eq("platform_group",platformFilter);
 if(error)return toast("حذف نشد: "+error.message);
 toast("اسکوادت از تورنمنت حذفی بیرون اومد");loadElim(true)}
async function setElimWinner(key,winnerId,name){
 if(!me())return go("auth");
 if(!confirm("برد «"+name+"» ثبت شود؟ برنده به مرحله بعد می‌رود."))return;
 const{error}=await sb.rpc("set_elim_winner",
  {p_key:key,p_group:platformFilter,p_winner:winnerId});
 if(error)return toast(/function|does not exist/i.test(error.message)?
  "تورنمنت حذفی هنوز فعال نشده؛ به مدیر بگو SQL تورنمنت حذفی رو اجرا کنه":
  "ثبت برد نشد: "+error.message);
 toast("🏆 برد «"+name+"» ثبت شد");loadElim(true)}
function elimRoundName(roundIdx,totalRounds){
 const left=totalRounds-roundIdx;
 return left===1?"🏆 فینال":left===2?"نیمه‌نهایی":left===3?"یک‌چهارم نهایی":"مرحله "+(roundIdx+1).toLocaleString("fa-IR")}
function elimSection(){
 if(elimEntries===null){loadElim();return `<section class="card elimCard"><h3>⚔️ تورنمنت حذفی دوستانه · Elimination</h3><p class="muted small">⏳ در حال آوردن اسکوادهای تورنمنت…</p></section>`}
 const entries=(elimEntries||[]).filter(e=>e.platform_group===platformFilter);
 const{rounds,champion}=elimBracket(entries);
 const mine=mySquads();
 const side=(e,m)=>{if(!e)return `<span class="elimTbd">— در انتظار برنده مرحله قبل</span>`;
  const won=m.winner&&m.winner.squad_id===e.squad_id;
  const canRecord=me()&&m.a&&m.b&&!m.winner&&e.squad.members.includes(meId);
  return `<span class="elimSide ${won?"won":""}"><img class="avatar elimAvatar" src="${safeImg(e.squad.logo)}" alt=""><b>${esc(e.squad.name)}</b>${won?" 🏆":""}
   ${canRecord?`<button type="button" class="miniBtn gold" onclick="setElimWinner(decodeURIComponent('${jsArg(m.key)}'),decodeURIComponent('${jsArg(e.squad_id)}'),decodeURIComponent('${jsArg(e.squad.name)}'))">🏆 ما بردیم</button>`:""}</span>`};
 return `<section class="card elimCard">
  <h3>⚔️ تورنمنت حذفی دوستانه · Friendly Elimination</h3>
  <p class="muted small">اسکوادها دوتا‌دوتا بازی می‌کنن، بازنده حذف می‌شه و برنده می‌ره مرحله بعد تا قهرمان مشخص شه (${platformFilter==="pc"?"PC":"کنسول"} جدا). سیدبندی با اسکور تیمه و اسکوادهای قوی‌تر اول استراحت (bye) می‌گیرن. هر اسکواد حداکثر ۶ عضو داره ولی توی بازی <b>۴ نفر</b> بازی می‌کنن. دوستانه و بدون جایزه؛ فقط افتخار.</p>
  ${elimErr?`<p class="muted small">⚠️ ${esc(elimErr)}</p>`:""}
  <p class="small"><b>${entries.length}</b> اسکواد وارد تورنمنت شدن${entries.length?": "+entries.map(e=>esc(e.squad_name)).join("، "):""}</p>
  ${champion?`<p class="leagueChamp elimChamp">👑 قهرمان تورنمنت حذفی: <b>${esc(champion.squad.name)}</b> 🏆</p>`:""}
  ${rounds.length?rounds.map((matches,ri)=>`<h4 class="recordSubTitle">${elimRoundName(ri,rounds.length)}</h4>
   <div class="drawPairs">${matches.map((m,i)=>`<div class="drawPair elimPair">
    <span class="drawNo">بازی ${(i+1).toLocaleString("fa-IR")}</span>
    ${side(m.a,m)}<span class="drawVs">⚔️ در برابر</span>${m.b?side(m.b,m):'<span class="elimTbd">— استراحت (bye)</span>'}
   </div>`).join("")}</div>`).join("")
  :'<p class="muted small">حداقل ۲ اسکواد لازم است تا تورنمنت حذفی شروع شود.</p>'}
  <p class="muted small">بعد از هر بازی، یکی از اعضای اسکواد برنده دکمه «🏆 ما بردیم» رو می‌زنه تا برنده به مرحله بعد بره.</p>
  ${me()?mine.length?mine.map(s=>entries.some(e=>e.squad_id===s.id)
    ?`<button type="button" class="miniBtn" onclick="leaveElim(decodeURIComponent('${jsArg(s.id)}'))">🚪 خروج «${esc(s.name)}» از تورنمنت</button>`
    :`<button type="button" class="miniBtn gold" onclick="enterElim(decodeURIComponent('${jsArg(s.id)}'))">⚔️ ورود «${esc(s.name)}» به تورنمنت حذفی</button>`).join(" ")
   :'<button type="button" class="miniBtn gold" onclick="go(\'squads\')">اول اسکواد بساز یا عضو شو 🛡️</button>'
  :'<button type="button" class="miniBtn gold" onclick="go(\'auth\')">ورود برای شرکت در تورنمنت حذفی</button>'}
 </section>`}

/* --- 12) Weapon guide (PC / Console) --- */
let weaponClass="all",weaponQuery="";
const WEAPON_CLASSES=[["all","همه"],["AR","AR · رایفل"],["SMG","SMG"],["DMR","DMR"],["SR","SR · اسنایپر"],["SG","شاتگان"],["LMG","LMG · تیربار"]];
/* [name, class, ammo, damage, fireRate, range, control (0-100 relative), tier, attachments, tip] */
const WEAPON_GUIDE=[
["M416","AR","5.56",62,78,70,88,"S","کامپ + فور گریپ عمودی + اسکوپ ۳ + تاکتیکال استاک","متعادل‌ترین AR بازی؛ اسپری راحت تا ۱۵۰ متر. انتخاب امن همه."],
["AKM","AR","7.62",78,62,72,55,"A","کامپ + هف گریپ + اسکوپ ۳","دمیج بالا، لگد زیاد؛ تپ‌فایر دور و اسپری نزدیک."],
["Beryl M762","AR","7.62",80,80,68,48,"S","کامپ + هف گریپ + اسکوپ ۲ یا ۳","سریع‌ترین TTK رایفل‌ها؛ فقط اگر لگدش را کنترل می‌کنی."],
["SCAR-L","AR","5.56",60,70,70,84,"A","کامپ + فور گریپ عمودی + اسکوپ ۳","لگد کم و راحت؛ دمیجش از M416 کمی کمتر است."],
["AUG","AR","5.56",66,82,74,80,"S","کامپ + تیلتد گریپ + اسکوپ ۳","کریت و رنکد؛ اسپری دقیق و دمیج خوب."],
["Groza","AR","7.62",82,84,62,52,"S","ساپرسور یا کامپ + اسکوپ ۲","فقط کریت؛ هیولای فایت نزدیک و متوسط."],
["ACE32","AR","7.62",70,72,70,74,"A","کامپ + تیلتد گریپ + اسکوپ ۳","7.62 با لگد قابل‌کنترل؛ بین AKM و M416."],
["Mk47 Mutant","AR","7.62",76,58,76,66,"B","کامپ + اسکوپ ۴ یا ۶","برست و تک‌تیر قوی؛ فول‌اتو ندارد."],
["Vector","SMG","9mm",52,95,38,82,"S","کامپ SMG + تاکتیکال استاک + رد دات + اکستندد","سریع‌ترین شلیک بازی؛ داخل ساختمان پادشاه است."],
["MP5K","SMG","9mm",54,86,42,86,"S","کامپ SMG + تاکتیکال استاک + رد دات","لگد خیلی کم، اسپری نزدیک دقیق."],
["Micro UZI","SMG","9mm",48,98,30,60,"A","فولدینگ استاک + رد دات","نرخ شلیک وحشی؛ بدون استاک نمی‌شود کنترلش کرد."],
["UMP45","SMG",".45 ACP",58,68,48,80,"B","کامپ SMG + لیزر + رد دات","دمیج هر تیر بالا ولی کند؛ متوسط."],
["P90","SMG","5.7mm",56,92,50,78,"S","رد دات + لیزر","کریت؛ خشاب ۵۰ تایی و اسپری لیزری."],
["Mini 14","DMR","5.56",64,70,86,82,"S","ساپرسور + اسکوپ ۶ + چیک پد","تپ‌فایر سریع و لگد کم؛ بهترین DMR برای شروع."],
["SKS","DMR","7.62",72,62,84,64,"A","کامپ + تام گریپ + اسکوپ ۶ + چیک پد","دمیج بالا؛ لگد هر تیر را باید جبران کنی."],
["SLR","DMR","7.62",76,58,86,58,"A","کامپ + اسکوپ ۶ + چیک پد","قوی‌ترین DMR معمولی؛ ریکاوری کند."],
["Mk14","DMR","7.62",78,66,88,60,"S","ساپرسور + اسکوپ ۶ + چیک پد","کریت؛ فول‌اتوی نزدیک هم دارد."],
["Dragunov (SVD)","DMR","7.62",74,64,88,62,"A","ساپرسور + اسکوپ ۶","دمیج بالا به بدن؛ تیر کمتر در خشاب."],
["VSS","DMR","9mm",50,76,66,76,"B","اسکوپ ۴ داخلی + اکستندد","ساپرسور و اسکوپ سرخود؛ دمیج کم، مخفی‌کاری خوب."],
["Kar98k","SR","7.62",88,30,96,70,"S","ساپرسور + اسکوپ ۸ + بولت لوپس","کلاسیک اسنایپر؛ هدشات یعنی ناک روی کلاه ۲."],
["M24","SR","7.62",90,32,97,72,"S","ساپرسور + اسکوپ ۸ + چیک پد","از Kar98k قوی‌تر و سریع‌تر ریلود می‌شود."],
["AWM","SR",".300 Magnum",100,26,100,68,"S","ساپرسور + اسکوپ ۸ + چیک پد","فقط کریت؛ هدشاتش حتی کلاه ۳ را هم می‌خواباند."],
["Mosin Nagant","SR","7.62",88,30,96,70,"A","ساپرسور + اسکوپ ۸ + بولت لوپس","مثل Kar98k با صدای خاص خودش."],
["S686","SG","12 Gauge",92,36,24,50,"A","چوک + بولت لوپس","دو تیر پشت سر هم؛ پاک‌سازی اتاق."],
["S1897","SG","12 Gauge",90,30,26,54,"B","چوک + بولت لوپس","پامپ‌اکشن قوی؛ بین هر تیر مکث دارد."],
["S12K","SG","12 Gauge",84,52,30,62,"A","کامپ AR + اکستندد + رد دات","نیمه‌اتوماتیک؛ اسپری شاتگان نزدیک."],
["DBS","SG","12 Gauge",88,44,28,58,"A","رد دات + لیزر","دو لوله پامپ؛ ۱۴ تیر در خشاب."],
["M249","LMG","5.56",64,80,72,66,"A","اسکوپ ۳ + تاکتیکال استاک","خشاب ۱۰۰ تایی؛ ساپرس فایر و اسپری ماشین."],
["DP-28","LMG","7.62",72,60,74,64,"B","اسکوپ ۳","۴۷ تیر، دمیج بالا؛ ریلودش طولانی است."],
["MG3","LMG","7.62",76,96,70,46,"S","اسکوپ ۳","کریت؛ سریع‌ترین LMG، لگدش وحشی است."]];
function weaponBar(label,v){return `<span class="wBar"><small>${label}</small>
 <i><b style="width:${v}%"></b></i><em>${v}</em></span>`}
function weaponListHTML(){
 const q=weaponQuery.trim().toLowerCase();
 const list=WEAPON_GUIDE.filter(w=>(weaponClass==="all"||w[1]===weaponClass)
  &&(!q||w[0].toLowerCase().includes(q)||w[2].toLowerCase().includes(q)));
 return list.length?list.map(w=>`<div class="weaponRow">
  <div class="weaponHead"><b dir="ltr">${esc(w[0])}</b>
   <span class="tier tier${w[7]}">${w[7]}</span>
   <span class="attachCls" dir="ltr">${w[1]} · ${esc(w[2])}</span></div>
  <div class="wBars">${weaponBar("دمیج",w[3])}${weaponBar("سرعت شلیک",w[4])}${weaponBar("برد",w[5])}${weaponBar("کنترل",w[6])}</div>
  <p class="small">🔧 ${esc(w[8])}</p><p class="muted small">${esc(w[9])}</p></div>`).join("")
  :'<p class="muted" style="text-align:center;padding:16px">سلاحی با این اسم پیدا نشد.</p>'}
function renderWeaponList(){const el=document.getElementById("weaponList");
 if(el)el.innerHTML=weaponListHTML()}
function weaponGuideHTML(){
 return `<section class="card weaponCard"><h3>🔫 راهنمای سلاح · Weapon Guide</h3>
 <p class="muted small">سلاح‌های <b>PC و کنسول</b> با تیر، درجه (Tier)، اتچمنت پیشنهادی و نکته هر سلاح. نمره‌ها نسبی و برای مقایسه‌اند؛ دمیج دقیق به فاصله و سطح جلیقه/کلاه بستگی دارد.</p>
 <div class="chips">${WEAPON_CLASSES.map(([k,t])=>`<button type="button" class="chip ${weaponClass===k?"sel":""}" onclick="weaponClass='${k}';render()">${t}</button>`).join("")}</div>
 <div class="search"><span>🔍</span><input id="weaponQ" placeholder="جستجوی سلاح یا تیر... مثلاً M416 یا 7.62" value="${esc(weaponQuery)}" oninput="weaponQuery=this.value;renderWeaponList()"></div>
 <div id="weaponList">${weaponListHTML()}</div></section>`}


/* ===== Site status only (owner correction 2026-12-28) =====
   The card checks only this tournament site from the player's
   device. No database row, game-server row or player report. */
let srvState={checking:false,site:null,ms:null,at:0};
function srvRow(ic,name,st,sub){
 const cls=st===null?"wait":st?"ok":"bad",txt=st===null?"در حال بررسی…":st?"آنلاین ✅":"قطع ❌";
 return `<div class="srvRow"><span class="srvDot ${cls}"></span><span class="srvName">${ic} ${name}<small>${sub}</small></span><b class="srvTxt ${cls}">${txt}</b></div>`}
function serverStatusHTML(){
 return `<section class="card srvCard" aria-label="وضعیت سایت"><div class="row between"><h3>🌐 وضعیت سایت · Site Status</h3>
 <button type="button" class="miniBtn" onclick="loadServerStatus(true)" ${srvState.checking?"disabled":""}>${srvState.checking?"⏳ بررسی…":"🔄 بررسی دوباره"}</button></div>
 ${srvRow("🌐","سایت تورنمنت",srvState.site,srvState.ms!=null?`پینگ سایت از گوشی/PC تو: ${srvState.ms} میلی‌ثانیه`:"همین صفحه‌ای که باز کردی")}
 ${srvState.at?`<p class="muted small" style="margin-top:9px">آخرین بررسی: ${new Date(srvState.at).toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"})}</p>`:""}</section>`}
async function loadServerStatus(force){
 if(srvState.checking)return;
 if(!force&&srvState.at&&Date.now()-srvState.at<60000)return;
 srvState.checking=true;
 if(view==="home")render();
 try{const t0=performance.now();
  const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});
  srvState.site=r.ok;srvState.ms=r.ok?Math.round(performance.now()-t0):null}
 catch(e){srvState.site=false;srvState.ms=null}
 srvState.checking=false;srvState.at=Date.now();
 if(view==="home")render()}



/* ===== v97: weather removed from the site (owner 2026-12-29) =====
   No lobby weather effects, no GPS weather, no weather settings.
   Clear the old on-phone weather preferences once so nothing from the
   removed feature lingers. */
try{["pubg-set-weather","pubg-set-weather-gps","pubg-gps-weather",
 "pubg-set-snow","pubg-set-snow-level","pubg-weather-permission-v90"]
 .forEach(k=>localStorage.removeItem(k));
 const oldWx=document.getElementById("snowLobby");if(oldWx)oldWx.remove()}catch(e){}


/* ===== 257) Live status (وضعیت زنده, owner picked 2026-12-29) =====
   One satellite card on Home: who is online right now (heartbeat
   seen within 5 minutes, spec.js isOnline) and where every custom
   stands (registrations per mode, Console/PC separate, reach-6
   auto-accept). Real data only — db.users/db.regs as pulled from
   Supabase every 20s (app.js pull); no SQL, no prizes. The separate
   site-only status card below it is untouched (owner rule). */
let liveRefreshing=false;
function liveCustomCap(mode){return mode==="battle"
 ?([32,64].includes(Number(db.settings?.battleCap))?Number(db.settings.battleCap):32)
 :MODES[mode].cap}
function liveStatusData(){
 const users=db.users||[],regs=db.regs||[];
 const online=users.filter(u=>typeof isOnline==="function"&&isOnline(u));
 const friendIds=new Set((me()?.friends)||[]);
 const onlineSorted=online.slice().sort((a,b)=>
  ((b.id===meId)-(a.id===meId))||((friendIds.has(b.id))-(friendIds.has(a.id)))
  ||String(a.displayName||"").localeCompare(String(b.displayName||"")));
 const customs=["console","pc"].flatMap(group=>Object.keys(MODES).map(mode=>{
  const plan=autoCustomPlan(mode,group);
  return{mode,group,people:plan.people,cap:liveCustomCap(mode),
   accepted:plan.accepted,need:Math.max(0,CUSTOM_AUTO_ACCEPT_AT-plan.people),
   map:plan.map,time:plan.time,date:plan.date,
   mine:regs.some(r=>r.mode===mode&&r.platformGroup===group&&r.userId===meId)}}))
  .sort((a,b)=>(b.accepted-a.accepted)||(b.people-a.people)
   ||a.group.localeCompare(b.group)||a.mode.localeCompare(b.mode));
 return{online:onlineSorted,
  onlineConsole:online.filter(u=>groupOf(u)==="console").length,
  onlinePc:online.filter(u=>groupOf(u)==="pc").length,
  totalPlayers:users.length,
  regPeople:regs.reduce((a,r)=>a+(Number(r.size)||0),0),
  regPlayers:new Set(regs.map(r=>r.userId)).size,
  customs,acceptedCustoms:customs.filter(c=>c.accepted).length,
  next:typeof nextAutoCustom==="function"?nextAutoCustom():null}}
function liveStatusHTML(){
 const d=liveStatusData(),en=langPref()==="en";
 const shown=d.online.slice(0,12),extra=d.online.length-shown.length;
 const stat=(v,t)=>`<span class="liveStat"><b>${v}</b><small>${t}</small></span>`;
 return `<section class="card liveCard" id="liveStatus" aria-label="وضعیت زنده بازیکن‌ها و کاستوم‌ها">
  <div class="row between"><h3>🛰️ ${en?"Live status":"وضعیت زنده"} · Live</h3>
  <button type="button" class="miniBtn" onclick="liveRefresh(this)" ${liveRefreshing?"disabled":""}>${liveRefreshing?"⏳ …":"🔄 "+(en?"Refresh":"تازه کن")}</button></div>
  <p class="muted small">${typeof sbReady!=="undefined"&&sbReady
   ?(en?"Online = active in the last 5 minutes. Refreshes automatically every 20 seconds.":"آنلاین یعنی توی ۵ دقیقه اخیر توی سایت بوده؛ این کارت هر ۲۰ ثانیه خودش تازه می‌شه.")
   :(en?"No server connection right now — showing the last saved data.":"الان اتصال به سرور نیست؛ آخرین اطلاعات ذخیره‌شده رو نشون می‌دم.")}</p>
  <div class="liveStats">
   ${stat("🟢 "+d.online.length,en?"online now":"آنلاین الان")}
   ${stat("🎮 "+d.onlineConsole+" · 🖥️ "+d.onlinePc,en?"console · PC online":"کنسول · PC آنلاین")}
   ${stat("👥 "+d.regPeople,en?"in customs":"نفر توی کاستوم‌ها")}
   ${stat("✅ "+d.acceptedCustoms+" / 8",en?"customs accepted":"کاستوم تأییدشده")}
  </div>
  ${d.next?`<p class="liveNext">⏭️ ${en?"Next custom":"کاستوم بعدی"}: <b>${esc(MODES[d.next.mode].name)}</b> (${d.next.group==="pc"?"PC":"کنسول"}) · 🗺️ ${esc(d.next.map)} · 📅 ${autoPlanDateText(d.next)} · 🕘 ${customTimeLabel(d.next.time)}</p>`:""}
  <h4 class="liveSub">🟢 ${en?"Online players":"بازیکن‌های آنلاین"} (${d.online.length}${d.totalPlayers?" / "+d.totalPlayers:""})</h4>
  ${shown.length?`<div class="livePlayers">${shown.map(u=>`<button type="button" class="livePlayer" onclick="showPlayer('${u.id}')" title="${esc(u.displayName)}">
    <img class="avatar" src="${safeImg(u.photo)}" alt=""><span class="liveDotSm" aria-hidden="true"></span>
    <span class="livePlayerName">${esc(u.displayName)}${u.id===meId?" (تو)":""}</span>
    <small>${groupOf(u)==="pc"?"🖥️ PC":"🎮 کنسول"}</small></button>`).join("")}
    ${extra>0?`<span class="liveMore">+${extra} نفر دیگه آنلاینن</span>`:""}</div>`
   :`<p class="muted small">🌙 الان کسی آنلاین نیست؛ اولین نفر خودت باش، وارد شو و توی یه کاستوم ثبت‌نام کن.</p>`}
  <h4 class="liveSub">🎮 ${en?"Customs right now":"کاستوم‌ها همین الان"}</h4>
  <div class="liveCustoms">${d.customs.map(c=>`<button type="button" class="liveCustom${c.accepted?" ok":""}${c.mine?" mine":""}"
    onclick="platformFilter='${c.group}';go('tour')" aria-label="${esc(MODES[c.mode].name)} ${c.group==="pc"?"PC":"کنسول"}، ${c.people} نفر">
    <span class="liveCustomTop"><b>${esc(MODES[c.mode].name)}</b><span>${c.group==="pc"?"🖥️ PC":"🎮 کنسول"}${c.mine?" · ✅ تو هستی":""}</span></span>
    <span class="liveBar"><i style="width:${Math.min(100,c.people/CUSTOM_AUTO_ACCEPT_AT*100)}%"></i></span>
    <small>${c.accepted
      ?`✅ تأییدشده · ${c.people}/${c.cap} نفر · 🗺️ ${esc(c.map)} · 🕘 ${customTimeLabel(c.time)}`
      :c.people?`⏳ ${c.people}/${c.cap} نفر · ${c.need} نفر دیگه تا تأیید خودکار (۶ نفر)`
      :"⚪ هنوز کسی ثبت‌نام نکرده"}</small></button>`).join("")}</div>
  <button type="button" class="goldBtn wide" style="margin-top:10px" onclick="go('tour')">🎮 ${en?"Join a custom":"شرکت در کاستوم"}</button>
 </section>`}
async function liveRefresh(btn){
 if(liveRefreshing)return;liveRefreshing=true;
 if(btn){btn.disabled=true;btn.textContent="⏳ …"}
 let ok=false;
 try{if(typeof touchPresence==="function")await touchPresence(true);
  if(typeof pull==="function")ok=await pull()}catch(e){}
 liveRefreshing=false;
 if(view==="home")render();
 if(typeof toast==="function")toast(ok?"🛰️ وضعیت زنده تازه شد":"⚠️ اتصال به سرور نشد؛ آخرین اطلاعات رو نشون می‌دم")}

/* ===== 21) 3D profile card (owner picked 2026-12-28) =====
   Interactive tilt + flip card from real approved stats/medals.
   Pure CSS/JS, no library, no fake data, no prizes. */
function profile3DTier(score){return score>=500?"conqueror":score>=300?"ace":score>=180?"crown":score>=100?"diamond":score>=50?"platinum":score>=20?"gold":"silver"}
function profile3DHTML(u){
 const st=playerStats(u.id),rk=rankOf(st.score),tier=profile3DTier(st.score);
 const sq=db.squads.find(s=>s.members.includes(u.id));
 const got=medalsOf(u.id).filter(m=>m.got);
 const pos=rankedPlayers("all").findIndex(x=>x.u.id===u.id)+1;
 const bio=(u.bio||"").trim();
 const chicken=chickenWins(u.id)[0];
 const stat=(v,t)=>`<span class="p3dStat"><b>${v}</b><small>${t}</small></span>`;
 return `<div class="p3dWrap"><div class="p3d p3d-${tier}" role="img" aria-label="پروفایل سه‌بعدی ${esc(u.displayName)}، رتبه ${rk[1]}، امتیاز ${st.score}"
   onpointermove="tilt3D(event,this)" onpointerleave="tilt3DReset(this)">
  <div class="p3dInner">
   <div class="p3dFace p3dFront">
    <div class="p3dShine" aria-hidden="true"></div>
    <div class="p3dTop"><span class="p3dBrand">🪖 Pubg console</span><span class="p3dRank">${rk[0]} ${rk[1]}</span></div>
    <img class="p3dAvatar" src="${safeImg(u.photo)}" alt="">
    <div class="p3dName">${esc(u.displayName)}${nickBadgeHTML(u.id)}</div>
    <div class="p3dSub">${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")}${pos?` · رتبه لیدربورد ${pos}`:""}</div>
    <div class="p3dStats">${stat(st.matches,"بازی")}${stat(st.kills,"کیل")}${stat(st.assists,"اسیست")}${stat(st.kd,"K/D")}${stat(st.wins,"برد")}${stat(st.score+" ⭐","امتیاز")}</div>
    <div class="p3dMedals">${got.length?got.slice(0,8).map(m=>`<span title="${esc(m.name)}">${m.ic}</span>`).join(""):"🎖️ هنوز مدالی نگرفته"}</div>
    <button type="button" class="p3dFlipBtn" onclick="flip3D(this)">🔄 بچرخونش</button>
   </div>
   <div class="p3dFace p3dBack">
    <div class="p3dShine" aria-hidden="true"></div>
    <div class="p3dTop"><span class="p3dBrand">🏅 مدال‌ها و اسکواد</span><span class="p3dRank">${got.length} مدال</span></div>
    <div class="p3dBackBody">
     ${bio?`<p class="p3dBio">💬 ${esc(bio)}</p>`:""}
     <p class="p3dSquad">${sq?`🛡️ اسکواد: <b>${esc(sq.name)}</b> (${sq.members.length}/6)${sq.leader===u.id?" · 👑 لیدر":""}`:"🛡️ هنوز اسکوادی نداره"}</p>
     <div class="p3dMedalList">${got.length?got.map(m=>`<span>${m.ic} ${esc(m.name)}</span>`).join(""):'<span>با اولین نتیجه تاییدشده مدال‌ها شروع می‌شن</span>'}</div>
     <p class="p3dNote">آمار فقط از نتایج تاییدشده مدیره؛ مدال فقط افتخاره، جایزه‌ای در کار نیست.</p>
    </div>
    <button type="button" class="p3dFlipBtn" onclick="flip3D(this)">🔄 برگردونش</button>
   </div>
  </div></div>
  <p class="muted small" style="text-align:center;margin:6px 0 0">👆 انگشتت رو روش حرکت بده تا سه‌بعدی بچرخه</p>
  ${chicken?`<button type="button" class="goldBtn wide chickenProfileBtn" onclick="showChickenCard(decodeURIComponent('${jsArg(chicken.id)}'))">🍗 کارت تبریک چیکن این بازیکن</button>`:""}</div>`}
function tilt3D(e,el){
 if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
 const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 el.style.transform=`rotateY(${((x-.5)*22).toFixed(2)}deg) rotateX(${((.5-y)*18).toFixed(2)}deg)`;
 el.style.setProperty("--mx",(x*100).toFixed(1)+"%");
 el.style.setProperty("--my",(y*100).toFixed(1)+"%")}
function tilt3DReset(el){el.style.transform="";el.style.removeProperty("--mx");el.style.removeProperty("--my")}
function flip3D(btn){const card=btn.closest(".p3d");if(card)card.classList.toggle("flipped")}

/* ===== 48) Chicken congrats card (owner picked 2026-12-28) =====
   A shareable/downloadable Winner Winner card for the latest
   manager-approved rank-1 result. Derived from approved scores
   only; unapproved or non-win results never get a card. The PNG
   is drawn on-device with Canvas: no SQL, no upload, no prize. */
function chickenWins(id){
 return db.scores.filter(x=>isWinResult(x)&&(!id||x.userId===id)).slice()
  .sort((a,b)=>(+b.at||0)-(+a.at||0)||scorePoints(b)-scorePoints(a))}
function chickenData(score){
 const u=score&&db.users.find(x=>x.id===score.userId);
 if(!isWinResult(score)||!u)return null;
 const squad=db.squads.find(s=>s.members.includes(u.id))||null;
 return{score,u,st:playerStats(u.id),points:scorePoints(score),squad,
  teamBonus:squad?(typeof WIN_TEAM_BONUS==="number"?WIN_TEAM_BONUS:25):0,
  date:+score.at?new Date(+score.at).toLocaleDateString("fa-IR"):""}}
function chickenConfetti(){
 const colors=["#fff7ed","#ffd166","#ff8a00","#f97316","#fde68a"];
 return Array.from({length:22},(_,i)=>{
  const x=(i*47+13)%100,y=(i*29+7)%100,r=(i*53)%160-80;
  return `<span style="left:${x}%;top:${y}%;background:${colors[i%colors.length]};transform:rotate(${r}deg);animation-delay:${(i%7)*.18}s"></span>`}).join("")}
function chickenCardHTML(score){
 const d=chickenData(score);if(!d)return"";
 const{x,u,st}= {x:d.score,u:d.u,st:d.st},id=jsArg(x.id);
 return `<article class="chickenCard" aria-label="کارت تبریک چیکن ${esc(u.displayName)}">
  <div class="chickenConfetti" aria-hidden="true">${chickenConfetti()}</div>
  <div class="chickenTop"><span>🪖 Pubg console</span><span>🍗 چیکن تاییدشده</span></div>
  <div class="chickenEmoji" aria-hidden="true">🏆🍗</div>
  <p class="chickenEn" dir="ltr">WINNER WINNER<br>CHICKEN DINNER!</p>
  <h3>🎉 تبریک قهرمان!</h3>
  <img class="chickenAvatar" src="${safeImg(u.photo)}" alt="">
  <button type="button" class="chickenName" onclick="showPlayer(decodeURIComponent('${jsArg(u.id)}'))">${esc(u.displayName)}</button>
  <p class="chickenSub">${esc(u.platform)}${u.pubgId?" · PUBG ID: "+esc(u.pubgId):""}${d.squad?" · 🛡️ "+esc(d.squad.name):""}${d.date?" · 📅 "+d.date:""}</p>
  <div class="chickenStats">
   <span><b>${+x.kills||0}</b><small>💀 کیل</small></span>
   <span><b>${+x.assists||0}</b><small>🤝 اسیست</small></span>
   <span><b>${d.points} ⭐</b><small>اسکور این بازی</small></span>
   <span><b>${st.wins} 🍗</b><small>مجموع بردها</small></span>
  </div>
  ${d.teamBonus?`<p class="chickenTeam">🏆 +${d.teamBonus} اسکور تیمی هم برای اسکواد «${esc(d.squad.name)}» ثبت شد.</p>`:""}
  <p class="chickenNote">رقابت دوستانه کنسول و PC ایران؛ بدون جایزه، فقط افتخار 🧡</p>
  <div class="chickenActions">
   <button type="button" class="chickenAction primary" onclick="downloadChickenCard(decodeURIComponent('${id}'),this)">⬇️ دانلود کارت</button>
   <button type="button" class="chickenAction" onclick="shareChickenCard(decodeURIComponent('${id}'),this)">📤 اشتراک‌گذاری</button>
   <button type="button" class="chickenAction" onclick="copyChickenText(decodeURIComponent('${id}'))">📋 کپی متن تبریک</button>
  </div>
 </article>`}
function chickenCongratsHTML(full){
 const wins=chickenWins(),latest=wins[0];
 const headHTML=`<div class="secHead"><h2>🍗 کارت تبریک چیکن</h2>${full?"":'<button type="button" onclick="go(\'board\')">مشاهده همه ‹</button>'}</div>`;
 if(!latest)return `${headHTML}<section class="card chickenEmpty">
  <div class="chickenEmoji" aria-hidden="true">🍗</div>
  <h3>هنوز چیکن تاییدشده‌ای نیست</h3>
  <p class="muted">هر بازیکنی رتبه ۱ بگیره و مدیر نتیجه‌اش رو تایید کنه، کارت تبریک چیکنش با اسم، آمار بازی و دکمه دانلود و اشتراک‌گذاری همینجا میاد. نتیجه تاییدنشده کارت نمی‌گیره.</p>
 </section>`;
 const previous=full?wins.slice(1,5):[];
 return `${headHTML}${chickenCardHTML(latest)}
 ${previous.length?`<section class="card chickenPrevious"><h3>🍗 چیکن‌های قبلی</h3>
  <div class="chickenPrevList">${previous.map(x=>{const d=chickenData(x);return d?`<button type="button" onclick="showChickenCard(decodeURIComponent('${jsArg(x.id)}'))">
   <img class="avatar" src="${safeImg(d.u.photo)}" alt=""><span><b>${esc(d.u.displayName)}</b><small>${esc(d.u.platform)}${d.date?" · "+d.date:""} · ${d.points} ⭐</small></span><span aria-hidden="true">‹</span></button>`:""}).join("")}</div></section>`:""}`}
/* ===== 115) Chicken museum (owner pick 2026-12-28) =====
   A museum gallery of EVERY manager-approved rank-1 chicken:
   numbered exhibits (oldest = #001), museum stats, Console/PC
   filter and search. Tapping an exhibit opens its congrats card.
   Approved results only; no SQL, honor only, no prize. */
let museumTab="all",museumQuery="";
function museumExhibits(){
 const wins=chickenWins(),total=wins.length;
 return wins.map((x,i)=>({x,d:chickenData(x),no:total-i})).filter(r=>r.d)}
function museumFiltered(){
 const q=museumQuery.trim().toLowerCase();
 return museumExhibits().filter(r=>
  (museumTab==="all"||groupOf(r.d.u)===museumTab)&&
  (!q||r.d.u.displayName.toLowerCase().includes(q)||
   String(r.d.u.pubgId||"").toLowerCase().includes(q)||
   String(r.d.squad?.name||"").toLowerCase().includes(q)))}
function museumListHTML(){
 const rows=museumFiltered();
 if(!rows.length)return '<p class="muted" style="text-align:center;padding:16px">🏛️ توی این بخش موزه هنوز چیکنی نیست.</p>';
 return `<div class="museumGrid">${rows.map(r=>{const{x,u}= {x:r.x,u:r.d.u};return `
  <button type="button" class="museumExhibit" onclick="showChickenCard(decodeURIComponent('${jsArg(x.id)}'))" aria-label="چیکن شماره ${r.no} ${esc(u.displayName)}">
   <span class="museumPlaque">🍗 #${String(r.no).padStart(3,"0")}</span>
   <img class="avatar museumAvatar" src="${safeImg(u.photo)}" alt="">
   <b>${esc(u.displayName)}</b>
   <small>${esc(u.platform)}${r.d.squad?" · 🛡️ "+esc(r.d.squad.name):""}${r.d.date?" · 📅 "+r.d.date:""}</small>
   <span class="museumNums">💀 ${+x.kills||0} · 🤝 ${+x.assists||0} · <b>${r.d.points} ⭐</b></span>
  </button>`}).join("")}</div>`}
function renderMuseumList(){const el=document.getElementById("museumList");if(el)el.innerHTML=museumListHTML()}
function openMuseum(){go("board");setTimeout(()=>document.getElementById("museumSection")?.scrollIntoView({behavior:"smooth",block:"start"}),80)}
function chickenMuseumHTML(){
 const all=museumExhibits();
 const headHTML=`<div class="secHead"><h2>🏛️ موزه چیکن‌ها</h2><span class="museumCount">${all.length} چیکن</span></div>`;
 if(!all.length)return `${headHTML}<section class="card museumCard" id="museumSection">
  <div class="museumEmpty"><span aria-hidden="true">🏛️🍗</span>
  <h3>موزه هنوز خالیه</h3>
  <p class="muted">اولین بازیکنی که رتبه ۱ بگیره و مدیر نتیجه‌اش رو تایید کنه، چیکنش با پلاک <b>#001</b> همینجا توی موزه میاد. هر چیکن تاییدشده یه اثر موزه‌ای می‌شه؛ نتیجه تاییدنشده وارد موزه نمی‌شه.</p></div></section>`;
 const winners=new Set(all.map(r=>r.d.u.id)).size;
 const consoleN=all.filter(r=>groupOf(r.d.u)==="console").length,pcN=all.length-consoleN;
 const first=all[all.length-1],latest=all[0];
 const best=[...all].sort((a,b)=>b.d.points-a.d.points||(+b.x.kills||0)-(+a.x.kills||0))[0];
 const agg={};all.forEach(r=>{const a=agg[r.d.u.id]||(agg[r.d.u.id]={u:r.d.u,n:0});a.n++});
 const collector=Object.values(agg).sort((a,b)=>b.n-a.n)[0];
 const stat=(ic,val,lbl)=>`<span class="museumStat"><b>${ic} ${val}</b><small>${lbl}</small></span>`;
 return `${headHTML}<section class="card museumCard" id="museumSection">
  <p class="muted small">همه چیکن‌های تاییدشده تاریخ سایت اینجاست؛ قدیمی‌ترین <b>#001</b> و جدیدترین آخرین شماره رو داره. روی هر اثر بزن تا کارت تبریک چیکنش باز بشه. فقط افتخار، بدون جایزه 🧡</p>
  <div class="museumStats">
   ${stat("🍗",all.length,"چیکن موزه")}
   ${stat("👑",winners,"قهرمان متفاوت")}
   ${stat("🎮",consoleN,"چیکن کنسول")}
   ${stat("🖥️",pcN,"چیکن PC")}
  </div>
  <div class="museumRecords">
   <p>🏺 <b>اولین چیکن موزه:</b> <button type="button" class="museumLink" onclick="showPlayer(decodeURIComponent('${jsArg(first.d.u.id)}'))">${esc(first.d.u.displayName)}</button> (#001${first.d.date?" · "+first.d.date:""})</p>
   <p>✨ <b>جدیدترین اثر:</b> <button type="button" class="museumLink" onclick="showPlayer(decodeURIComponent('${jsArg(latest.d.u.id)}'))">${esc(latest.d.u.displayName)}</button> (#${String(latest.no).padStart(3,"0")}${latest.d.date?" · "+latest.d.date:""})</p>
   <p>💎 <b>گران‌ترین اثر:</b> <button type="button" class="museumLink" onclick="showPlayer(decodeURIComponent('${jsArg(best.d.u.id)}'))">${esc(best.d.u.displayName)}</button> با ${best.d.points} ⭐ و ${+best.x.kills||0} کیل</p>
   <p>🗄️ <b>بزرگ‌ترین کلکسیون:</b> <button type="button" class="museumLink" onclick="showPlayer(decodeURIComponent('${jsArg(collector.u.id)}'))">${esc(collector.u.displayName)}</button> با ${collector.n} چیکن</p>
  </div>
  ${platformTabs(museumTab,"museumTab")}
  <div class="search"><span>🔍</span><input id="museumQ" placeholder="جستجو در موزه: اسم بازیکن، PUBG ID یا اسکواد..." value="${esc(museumQuery)}" oninput="museumQuery=this.value;renderMuseumList()"></div>
  <div id="museumList">${museumListHTML()}</div>
 </section>`}
function chickenMuseumMiniHTML(){
 const all=museumExhibits(),latest=all[0];
 return `<div class="secHead"><h2>🏛️ موزه چیکن‌ها</h2><button type="button" onclick="openMuseum()">ورود به موزه ‹</button></div>
 <section class="card museumMini">
  ${latest?`<p>🍗 تا الان <b>${all.length} چیکن تاییدشده</b> توی موزه‌ست؛ جدیدترین اثر مال <b>${esc(latest.d.u.displayName)}</b> با پلاک <b>#${String(latest.no).padStart(3,"0")}</b> و ${latest.d.points} ⭐.</p>`
  :'<p>🏛️ موزه چیکن‌ها منتظر اولین چیکن تاییدشده‌ست؛ اولین قهرمان پلاک <b>#001</b> رو می‌گیره.</p>'}
  <button type="button" class="goldBtn wide" onclick="openMuseum()">🏛️ دیدن همه چیکن‌های موزه</button>
 </section>`}
function showChickenCard(id){
 const score=db.scores.find(x=>x.id===id),d=chickenData(score);
 if(!d)return toast("🍗 این نتیجه چیکن تاییدشده نیست");
 document.querySelectorAll(".panel.chickenPanel").forEach(x=>x.remove());
 const p=document.createElement("div");p.className="panel chickenPanel";
 p.innerHTML=`${chickenCardHTML(score)}
  <button type="button" class="miniBtn chickenClose" onclick="this.parentElement.remove()">بستن</button>`;
 document.body.appendChild(p);
 p.scrollIntoView({behavior:"smooth",block:"center"})}
function chickenText(d){
 return `🍗🏆 WINNER WINNER CHICKEN DINNER!\n🎉 تبریک ${d.u.displayName}!\n`+
  `رتبه ۱ کاستوم Pubg console (${d.u.platform}) با ${+d.score.kills||0} کیل، ${+d.score.assists||0} اسیست و ${d.points} امتیاز.`+
  `${d.squad?`\n🛡️ اسکواد: ${d.squad.name} (+${d.teamBonus} اسکور تیمی)`:""}`+
  `\nرقابت دوستانه کنسول و PC ایران؛ بدون جایزه، فقط افتخار 🧡\nhttps://pubg-tournament-ir.github.io/pubg-tournament-ir/`}
async function copyChickenText(id){
 const d=chickenData(db.scores.find(x=>x.id===id));
 if(!d)return toast("🍗 این نتیجه چیکن تاییدشده نیست");
 const text=chickenText(d);
 try{
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
  else{
   const t=document.createElement("textarea");t.value=text;t.style.position="fixed";t.style.opacity="0";
   document.body.appendChild(t);t.select();document.execCommand("copy");t.remove()}
  toast("📋 متن تبریک چیکن کپی شد")
 }catch(e){toast(text)}}
function chickenFileName(d){
 const clean=String(d.u.displayName||"player").trim().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"")||"player";
 return `chicken-dinner-${clean}.png`}
function chickenPhotoUrl(u){return safeImg(u?.photo,"").replace(/&amp;/g,"&")}
function loadChickenAvatar(u){
 const src=chickenPhotoUrl(u);if(!src)return Promise.resolve(null);
 return new Promise(resolve=>{
  const img=new Image();let done=false;
  const finish=v=>{if(!done){done=true;resolve(v)}};
  img.onload=()=>finish(img);img.onerror=()=>finish(null);
  if(/^https:\/\//.test(src))img.crossOrigin="anonymous";
  img.src=src;setTimeout(()=>finish(null),2500)})}
function chickenRoundRect(ctx,x,y,w,h,r){
 ctx.beginPath();
 if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return}
 ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
async function makeChickenCardBlob(id){
 const d=chickenData(db.scores.find(x=>x.id===id));if(!d)return null;
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext("2d");if(!ctx)return null;
 const grad=ctx.createLinearGradient(0,0,1080,1350);
 grad.addColorStop(0,"#431407");grad.addColorStop(.42,"#9a3412");
 grad.addColorStop(.78,"#f97316");grad.addColorStop(1,"#fbbf24");
 ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);
 const glow=ctx.createRadialGradient(540,500,40,540,500,620);
 glow.addColorStop(0,"rgba(255,247,237,.48)");glow.addColorStop(1,"rgba(255,247,237,0)");
 ctx.fillStyle=glow;ctx.fillRect(0,0,1080,1350);
 let seed=1234567;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const colors=["#fff7ed","#ffd166","#ff8a00","#fde68a","#ffffff"];
 for(let i=0;i<130;i++){
  ctx.save();ctx.translate(rnd()*1080,rnd()*1350);ctx.rotate(rnd()*Math.PI);
  ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=.35+rnd()*.55;
  ctx.fillRect(-14,-4,28,8);ctx.restore()}
 ctx.globalAlpha=1;ctx.strokeStyle="rgba(255,247,237,.85)";ctx.lineWidth=5;
 chickenRoundRect(ctx,38,38,1004,1274,48);ctx.stroke();
 ctx.textAlign="center";ctx.textBaseline="middle";
 const fit=(text,max,size,weight="900")=>{
  let s=size;ctx.font=`${weight} ${s}px Vazirmatn, Arial, sans-serif`;
  while(ctx.measureText(text).width>max&&s>24){s-=3;ctx.font=`${weight} ${s}px Vazirmatn, Arial, sans-serif`}
  return s};
 ctx.direction="ltr";ctx.fillStyle="#fff7ed";
 fit("🪖 Pubg console · Console / PC",880,38,"800");ctx.fillText("🪖 Pubg console · Console / PC",540,96);
 ctx.font="118px Arial, sans-serif";ctx.fillText("🏆🍗",540,218);
 ctx.fillStyle="#ffffff";fit("WINNER WINNER",920,82);ctx.fillText("WINNER WINNER",540,330);
 ctx.fillStyle="#ffd166";fit("CHICKEN DINNER!",920,82);ctx.fillText("CHICKEN DINNER!",540,420);
 ctx.direction="rtl";ctx.fillStyle="#fff7ed";fit("🎉 تبریک قهرمان!",880,54);ctx.fillText("🎉 تبریک قهرمان!",540,500);
 const avatar=await loadChickenAvatar(d.u),cx=540,cy=650,r=104;
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 if(avatar){
  const scale=Math.max((r*2)/avatar.width,(r*2)/avatar.height);
  const w=avatar.width*scale,h=avatar.height*scale;
  ctx.drawImage(avatar,cx-w/2,cy-h/2,w,h);
 }else{
  ctx.fillStyle="rgba(255,247,237,.92)";ctx.fillRect(cx-r,cy-r,r*2,r*2);
  ctx.font="104px Arial, sans-serif";ctx.fillText("🪖",cx,cy+4)}
 ctx.restore();ctx.strokeStyle="#fff7ed";ctx.lineWidth=8;
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
 ctx.direction="rtl";ctx.fillStyle="#ffffff";
 fit(d.u.displayName,900,72);ctx.fillText(d.u.displayName,540,812);
 const sub=`${d.u.platform}${d.u.pubgId?" · PUBG ID: "+d.u.pubgId:""}${d.squad?" · 🛡️ "+d.squad.name:""}${d.date?" · 📅 "+d.date:""}`;
 ctx.fillStyle="#ffedd5";fit(sub,920,34,"700");ctx.fillText(sub,540,872);
 const stats=[[String(+d.score.kills||0),"💀 کیل"],[String(+d.score.assists||0),"🤝 اسیست"],
  [d.points+" ⭐","اسکور بازی"],[d.st.wins+" 🍗","مجموع بردها"]];
 stats.forEach(([v,t],i)=>{
  const x=72+i*240,y=930,w=216,h=132;
  ctx.fillStyle="rgba(67,20,7,.42)";chickenRoundRect(ctx,x,y,w,h,28);ctx.fill();
  ctx.strokeStyle="rgba(255,247,237,.55)";ctx.lineWidth=2;ctx.stroke();
  ctx.direction="ltr";ctx.fillStyle="#ffffff";fit(v,w-24,48);ctx.fillText(v,x+w/2,y+45);
  ctx.direction="rtl";ctx.fillStyle="#ffedd5";fit(t,w-24,30,"700");ctx.fillText(t,x+w/2,y+94)});
 ctx.fillStyle="#fff7ed";ctx.direction="rtl";
 const note=d.teamBonus?`🏆 +${d.teamBonus} اسکور تیمی برای اسکواد ${d.squad.name} · بدون جایزه، فقط افتخار 🧡`
  :"رقابت دوستانه کنسول و PC ایران؛ بدون جایزه، فقط افتخار 🧡";
 fit(note,920,34,"800");ctx.fillText(note,540,1142);
 ctx.direction="ltr";ctx.fillStyle="#ffffff";
 fit("pubg-tournament-ir.github.io/pubg-tournament-ir",920,31,"800");
 ctx.fillText("pubg-tournament-ir.github.io/pubg-tournament-ir",540,1218);
 return new Promise(resolve=>{
  if(canvas.toBlob)canvas.toBlob(resolve,"image/png");
  else resolve(null)})}
async function withChickenButton(btn,fn){
 const old=btn?.textContent;
 if(btn){btn.disabled=true;btn.textContent="⏳ در حال ساخت کارت…"}
 try{return await fn()}
 finally{if(btn){btn.disabled=false;btn.textContent=old}}}
function saveChickenBlob(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000)}
async function downloadChickenCard(id,btn){
 return withChickenButton(btn,async()=>{
  const d=chickenData(db.scores.find(x=>x.id===id));
  const blob=d&&await makeChickenCardBlob(id);
  if(!blob)return toast("❌ کارت ساخته نشد؛ یک بار دیگر امتحان کن");
  saveChickenBlob(blob,chickenFileName(d));
  toast("⬇️ کارت تبریک چیکن دانلود شد 🍗")})}
async function shareChickenCard(id,btn){
 return withChickenButton(btn,async()=>{
  const d=chickenData(db.scores.find(x=>x.id===id));
  const blob=d&&await makeChickenCardBlob(id);
  if(!blob)return toast("❌ کارت ساخته نشد؛ یک بار دیگر امتحان کن");
  const file=new File([blob],chickenFileName(d),{type:"image/png"});
  const payload={title:"🍗 کارت تبریک چیکن",text:chickenText(d),files:[file]};
  if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
   try{await navigator.share(payload);toast("📤 کارت تبریک چیکن اشتراک‌گذاری شد");return}
   catch(e){if(e?.name==="AbortError")return}
  }
  saveChickenBlob(blob,file.name);
  toast("📤 اشتراک مستقیم فایل روی این مرورگر نیست؛ کارت دانلود شد تا خودت بفرستی")})}


/* ===== 51) Single-match kill record + 54) Champions board =====
   Owner picked ideas 51/54 on 2026-12-28. Both are derived only
   from manager-approved results; honor only, no prizes, no SQL. */
function killRecordRows(tab){
 return db.scores.filter(x=>x.approved&&(+x.kills||0)>0)
  .map(x=>({x,u:db.users.find(u=>u.id===x.userId)}))
  .filter(r=>r.u&&(!tab||tab==="all"||groupOf(r.u)===tab))
  .map(r=>({...r,kills:+r.x.kills||0,assists:+r.x.assists||0,
    deaths:+r.x.deaths||0,points:scorePoints(r.x)}))
  .sort((a,b)=>b.kills-a.kills||b.assists-a.assists||b.points-a.points||
    (+a.x.at||0)-(+b.x.at||0))}
function resultRankLabel(x){
 const p=+x.rankPoints||0;
 return p>=50?"رتبه ۱ 🍗":p>=35?"رتبه ۲":p>=25?"رتبه ۳":p>=15?"رتبه ۴ تا ۱۰":"رتبه ۱۱ به بعد"}
function resultDateLabel(x){
 return x.at?new Date(x.at).toLocaleDateString("fa-IR",
  {day:"numeric",month:"long",year:"numeric"}):""}
function killRecordHTML(tab){
 const rows=killRecordRows(tab||"all"),top=rows[0];
 const scope=tab==="pc"?"PC":tab==="console"?"کنسول":"همه بازیکن‌ها";
 const headHTML=`<div class="recordHead"><h3>💀 رکورد کیل یک مچ</h3><span>Kill Record · ${scope}</span></div>`;
 if(!top)return `<section class="card killRecordCard">${headHTML}
  <p class="muted" style="text-align:center;padding:12px">هنوز رکورد کیلی ثبت نشده؛ اولین نتیجه تاییدشده مدیر رکورددار رو مشخص می‌کنه 💀</p></section>`;
 const u=top.u,squad=db.squads.find(s=>s.members.includes(u.id));
 const date=resultDateLabel(top.x);
 return `<section class="card killRecordCard">${headHTML}
  <p class="muted small">بیشترین کیل در <b>یک بازی</b>، فقط از نتایج تاییدشده مدیر. اگر کیل برابر شود، اسیست بیشتر و بعد اسکور بالاتر رکورد را می‌گیرد.</p>
  <div class="killRecordHero">
   <img class="avatar killRecordAvatar" src="${safeImg(u.photo)}" alt="">
   <div class="killRecordMain">
    <b class="killRecordName" onclick="showPlayer(decodeURIComponent('${jsArg(u.id)}'))">👑 ${esc(u.displayName)}</b>
    <small>${esc(u.platform)}${u.pubgId?" · PUBG ID: "+esc(u.pubgId):""}${squad?" · 🛡️ "+esc(squad.name):""}</small>
    <span class="killRecordBreak">🤝 ${top.assists} اسیست · ☠️ ${top.deaths} مرگ · ${resultRankLabel(top.x)}${date?" · 📅 "+date:""}</span>
   </div>
   <div class="killRecordScore"><b>${top.kills}</b><small>کیل در یک مچ</small><span>${top.points} ⭐ اسکور مچ</span></div>
  </div>
  <h4 class="recordSubTitle">🔥 بهترین عملکردهای تک‌مچ</h4>
  <div class="killRecordList">${rows.slice(0,5).map((r,i)=>`<div class="killRecordRow">
    <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
    <span class="person"><img class="avatar" src="${safeImg(r.u.photo)}" alt="">
     <span class="personMain" onclick="showPlayer(decodeURIComponent('${jsArg(r.u.id)}'))"><b>${esc(r.u.displayName)}</b>
     <small>${esc(r.u.platform)} · 🤝 ${r.assists} اسیست · ${resultRankLabel(r.x)}${resultDateLabel(r.x)?" · "+resultDateLabel(r.x):""}</small></span></span>
    <span class="killRecordKills">${r.kills} 💀</span></div>`).join("")}</div>
 </section>`}
function championPlayer(tab){
 return rankedPlayers(tab).filter(r=>r.st.matches>0)[0]||null}
function championsEntries(){
 const out=[];
 const addPlayer=(ic,title,r,val)=>{if(r)out.push({ic,title,
   name:r.u.displayName,photo:r.u.photo,id:r.u.id,val,
   sub:esc(r.u.platform)+" · 🎮 "+r.st.matches+" بازی · 💀 "+r.st.kills+" کیل"})};
 addPlayer("👑","قهرمان کلی",championPlayer("all"),
   championPlayer("all")?championPlayer("all").st.score+" ⭐":"");
 const record=killRecordRows("all")[0];
 if(record)out.push({ic:"💀",title:"رکورددار کیل یک مچ",
   name:record.u.displayName,photo:record.u.photo,id:record.u.id,
   val:record.kills+" کیل",sub:esc(record.u.platform)+" · "+resultRankLabel(record.x)});
 const league=leagueRows(0)[0],lastLeague=leagueRows(-1)[0];
 if(league?.s)out.push({ic:"🏟️",title:"قهرمان لیگ این هفته",
   name:league.s.name,photo:league.s.logo,val:league.score+" ⭐",
   sub:"🍗 "+league.wins+" برد · 💀 "+league.kills+" کیل"});
 else if(lastLeague?.s)out.push({ic:"🏟️",title:"قهرمان لیگ هفته قبل",
   name:lastLeague.s.name,photo:lastLeague.s.logo,val:lastLeague.score+" ⭐",
   sub:"🍗 "+lastLeague.wins+" برد · 💀 "+lastLeague.kills+" کیل"});
 addPlayer("🎮","قهرمان کنسول",championPlayer("console"),
   championPlayer("console")?championPlayer("console").st.score+" ⭐":"");
 addPlayer("🖥️","قهرمان PC",championPlayer("pc"),
   championPlayer("pc")?championPlayer("pc").st.score+" ⭐":"");
 const squad=db.squads.map(s=>({s,score:squadTeamScore(s),
    wins:squadWinRows(s).length,
    matches:db.scores.filter(x=>x.approved&&s.members.includes(x.userId)).length}))
  .filter(x=>x.matches>0)
  .sort((a,b)=>b.score-a.score||b.wins-a.wins)[0];
 if(squad)out.push({ic:"🛡️",title:"بهترین اسکواد",name:squad.s.name,
   photo:squad.s.logo,val:squad.score+" ⭐",
   sub:"🍗 "+squad.wins+" برد تیمی · "+squad.s.members.length+"/6 عضو"});
 const chicken=rankedPlayers("all").filter(r=>r.st.wins>0)
  .sort((a,b)=>b.st.wins-a.st.wins||b.st.score-a.st.score)[0];
 if(chicken)out.push({ic:"🍗",title:"سلطان چیکن",name:chicken.u.displayName,
   photo:chicken.u.photo,id:chicken.u.id,val:chicken.st.wins+" برد",
   sub:esc(chicken.u.platform)+" · "+chicken.st.score+" ⭐"});
 return out}
function championTileHTML(e){
 return `<div class="champTile"><span class="champIc">${e.ic}</span>
  <img class="avatar" src="${safeImg(e.photo)}" alt="">
  ${e.id?`<b class="champName" onclick="showPlayer(decodeURIComponent('${jsArg(e.id)}'))">${esc(e.name)}</b>`
        :`<b class="champName">${esc(e.name)}</b>`}
  <small>${esc(e.title)}</small><span class="champVal">${esc(String(e.val))}</span>
  <span class="champSub">${e.sub||""}</span></div>`}
function championsBoardHTML(){
 const entries=championsEntries();
 return `<section class="card championsCard">
  <div class="recordHead"><h3>🏆 تابلوی قهرمان‌ها</h3><span>Champions Board</span></div>
  <p class="muted small">قهرمان‌های فعلی جامعه پابجی کنسول و PC ایران: کلی، کنسول، PC، لیگ هفته، بهترین اسکواد و رکورد کیل. فقط از نتایج تاییدشده مدیر؛ افتخار، بدون جایزه.</p>
  ${entries.length?`<div class="champGrid">${entries.map(championTileHTML).join("")}</div>`
   :'<p class="muted" style="text-align:center;padding:14px">هنوز قهرمانی ثبت نشده؛ اولین نتیجه تاییدشده مدیر تابلوی قهرمان‌ها را روشن می‌کند 🏆</p>'}
 </section>`}
function championsMiniHTML(){
 const entries=championsEntries().slice(0,3);
 return `<div class="secHead"><h2>🏆 تابلوی قهرمان‌ها</h2><button type="button" onclick="go('board')">مشاهده همه ‹</button></div>
 <section class="card championsCard">${entries.length
   ?`<div class="champGrid">${entries.map(championTileHTML).join("")}</div>`
   :'<p class="muted">هنوز قهرمانی ثبت نشده؛ با اولین نتیجه تاییدشده اینجا قهرمان‌ها میان 🏆</p>'}</section>`}


/* ===== 104) Custom invite card (owner pick 2026-12-28) =====
   A shareable/downloadable invitation for the next custom: the
   accepted auto custom if one exists, otherwise the mode closest
   to the 6-player auto-accept line. Real registration data only;
   PNG drawn on-device with Canvas. No SQL, no prize. */
function invitePlan(group){
 const g=group||platformFilter;
 const accepted=nextAutoCustom(g);
 if(accepted)return accepted;
 return Object.keys(MODES).map(m=>autoCustomPlan(m,g))
  .sort((a,b)=>b.people-a.people)[0]}
function inviteData(group){
 const p=invitePlan(group);if(!p)return null;
 return{p,modeName:MODES[p.mode].name,groupLabel:p.group==="pc"?"PC":"کنسول",
  when:p.accepted?autoPlanDateText(p)+" · ساعت "+customTimeLabel(p.time)
   :"فردای روزی که به ۶ نفر برسد · ساعت با رأی‌گیری/قرعه‌کشی",
  status:p.accepted?"✅ کاستوم خودکار تأیید شده"
   :"⏳ "+p.people+" از ۶ نفر — "+(CUSTOM_AUTO_ACCEPT_AT-p.people)+" نفر دیگر تا تأیید خودکار"}}
function inviteText(d){
 return "🎮 دعوت به کاستوم Pubg console!\n"+
  "🏆 "+d.modeName+" · "+d.groupLabel+" (کنسول و PC جدا)\n"+
  "🗺️ مپ: "+d.p.map+"\n📅 "+d.when+"\n"+d.status+"\n"+
  "بیا توی سایت ثبت‌نام کن، مپ و ساعت رو رأی بده و اسکوادت رو بیار؛ هم‌کلنی‌ها هم‌تیمی می‌شن.\n"+
  "رقابت دوستانه کنسول و PC ایران؛ بدون جایزه، فقط افتخار 🧡\n"+
  "https://pubg-tournament-ir.github.io/pubg-tournament-ir/"}
function customInviteHTML(){
 const d=inviteData();if(!d)return"";
 return `<div class="secHead"><h2>🎟️ کارت دعوت کاستوم</h2></div>
 <section class="card inviteCard">
  <div class="inviteTop"><span>🪖 Pubg console</span><span>🎟️ دعوت‌نامه کاستوم</span></div>
  <h3 class="inviteTitle">🎮 ${esc(d.modeName)}</h3>
  <p class="inviteSub">${d.groupLabel} · کنسول و PC جدا · 🗺️ مپ <b>${esc(d.p.map)}</b></p>
  <div class="inviteStats">
   <span><b>${d.p.people}/${CUSTOM_AUTO_ACCEPT_AT}</b><small>👥 نفر ثبت‌نام‌کرده</small></span>
   <span><b>${esc(customTimeLabel(d.p.time))}</b><small>🕘 ساعت پیشتاز/انتخابی</small></span>
   <span><b>${d.p.accepted?"✅ تأیید شده":"⏳ در انتظار ۶ نفر"}</b><small>وضعیت کاستوم</small></span>
  </div>
  <p class="inviteWhen">📅 ${esc(d.when)}</p>
  <p class="muted small">${esc(d.status)} · این کارت رو دانلود کن یا اشتراک بذار تا دوستات بیان ثبت‌نام کنن. بدون جایزه، فقط افتخار 🧡</p>
  <div class="chickenActions">
   <button type="button" class="chickenAction primary" onclick="downloadInviteCard(this)">⬇️ دانلود کارت دعوت</button>
   <button type="button" class="chickenAction" onclick="shareInviteCard(this)">📤 اشتراک‌گذاری</button>
   <button type="button" class="chickenAction" onclick="copyInviteText()">📋 کپی متن دعوت</button>
  </div>
 </section>`}
async function copyInviteText(){
 const d=inviteData();if(!d)return toast("🎟️ کاستومی برای دعوت نیست");
 const text=inviteText(d);
 try{
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
  else{const t=document.createElement("textarea");t.value=text;
   t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);
   t.select();document.execCommand("copy");t.remove()}
  toast("📋 متن دعوت کاستوم کپی شد")
 }catch(e){toast(text)}}
async function makeInviteCardBlob(){
 const d=inviteData();if(!d)return null;
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext("2d");if(!ctx)return null;
 const grad=ctx.createLinearGradient(0,0,1080,1350);
 grad.addColorStop(0,"#431407");grad.addColorStop(.45,"#9a3412");
 grad.addColorStop(.8,"#f97316");grad.addColorStop(1,"#fbbf24");
 ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);
 const glow=ctx.createRadialGradient(540,480,40,540,480,640);
 glow.addColorStop(0,"rgba(255,247,237,.5)");glow.addColorStop(1,"rgba(255,247,237,0)");
 ctx.fillStyle=glow;ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle="rgba(255,247,237,.85)";ctx.lineWidth=5;
 chickenRoundRect(ctx,38,38,1004,1274,48);ctx.stroke();
 ctx.textAlign="center";ctx.textBaseline="middle";
 const fit=(text,max,size,weight="900")=>{
  let s=size;ctx.font=weight+" "+s+"px Vazirmatn, Arial, sans-serif";
  while(ctx.measureText(text).width>max&&s>24){s-=3;
   ctx.font=weight+" "+s+"px Vazirmatn, Arial, sans-serif"}return s};
 ctx.direction="ltr";ctx.fillStyle="#fff7ed";
 fit("🪖 Pubg console · Console / PC",880,38,"800");
 ctx.fillText("🪖 Pubg console · Console / PC",540,100);
 ctx.font="130px Arial, sans-serif";ctx.fillText("🎟️🎮",540,240);
 ctx.direction="rtl";ctx.fillStyle="#ffffff";
 fit("دعوت به کاستوم!",920,84);ctx.fillText("دعوت به کاستوم!",540,370);
 ctx.fillStyle="#ffd166";ctx.direction="ltr";
 fit(d.modeName,920,76);ctx.fillText(d.modeName,540,470);
 ctx.direction="rtl";ctx.fillStyle="#fff7ed";
 const sub=d.groupLabel+" · کنسول و PC جدا · 🗺️ مپ "+d.p.map;
 fit(sub,920,44,"800");ctx.fillText(sub,540,560);
 const stats=[[d.p.people+"/"+CUSTOM_AUTO_ACCEPT_AT,"👥 نفر ثبت‌نام‌کرده"],
  [customTimeLabel(d.p.time),"🕘 ساعت کاستوم"],
  [d.p.accepted?"✅ تأیید شده":"⏳ "+(CUSTOM_AUTO_ACCEPT_AT-d.p.people)+" نفر دیگر","وضعیت کاستوم"]];
 stats.forEach(([v,t],i)=>{
  const x=72+i*320,y=640,w=296,h=150;
  ctx.fillStyle="rgba(67,20,7,.42)";chickenRoundRect(ctx,x,y,w,h,28);ctx.fill();
  ctx.strokeStyle="rgba(255,247,237,.55)";ctx.lineWidth=2;ctx.stroke();
  ctx.direction="rtl";ctx.fillStyle="#ffffff";fit(v,w-24,44);ctx.fillText(v,x+w/2,y+52);
  ctx.fillStyle="#ffedd5";fit(t,w-24,30,"700");ctx.fillText(t,x+w/2,y+108)});
 ctx.fillStyle="#fff7ed";ctx.direction="rtl";
 fit("📅 "+d.when,920,40,"800");ctx.fillText("📅 "+d.when,540,890);
 fit(d.status,920,38,"800");ctx.fillText(d.status,540,960);
 fit("بیا ثبت‌نام کن، مپ و ساعت رو رأی بده و اسکوادت رو بیار!",920,40,"800");
 ctx.fillText("بیا ثبت‌نام کن، مپ و ساعت رو رأی بده و اسکوادت رو بیار!",540,1050);
 fit("رقابت دوستانه؛ بدون جایزه، فقط افتخار 🧡",920,36,"800");
 ctx.fillText("رقابت دوستانه؛ بدون جایزه، فقط افتخار 🧡",540,1130);
 ctx.direction="ltr";ctx.fillStyle="#ffffff";
 fit("pubg-tournament-ir.github.io/pubg-tournament-ir",920,32,"800");
 ctx.fillText("pubg-tournament-ir.github.io/pubg-tournament-ir",540,1225);
 return new Promise(resolve=>{
  if(canvas.toBlob)canvas.toBlob(resolve,"image/png");else resolve(null)})}
async function downloadInviteCard(btn){
 return withChickenButton(btn,async()=>{
  const blob=await makeInviteCardBlob();
  if(!blob)return toast("❌ کارت دعوت ساخته نشد؛ یک بار دیگر امتحان کن");
  saveChickenBlob(blob,"custom-invite.png");
  toast("⬇️ کارت دعوت کاستوم دانلود شد 🎟️")})}
async function shareInviteCard(btn){
 return withChickenButton(btn,async()=>{
  const d=inviteData(),blob=d&&await makeInviteCardBlob();
  if(!blob)return toast("❌ کارت دعوت ساخته نشد؛ یک بار دیگر امتحان کن");
  const file=new File([blob],"custom-invite.png",{type:"image/png"});
  if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
   try{await navigator.share({title:"🎟️ کارت دعوت کاستوم",
    text:inviteText(d),files:[file]});
    toast("📤 کارت دعوت اشتراک‌گذاری شد");return}
   catch(e){if(e?.name==="AbortError")return}}
  saveChickenBlob(blob,file.name);
  toast("📤 اشتراک مستقیم فایل روی این مرورگر نیست؛ کارت دانلود شد تا خودت بفرستی")})}

/* ===== 105) Map wheel (owner pick 2026-12-28) =====
   Spin a wheel over the mode's real map list (MAIN maps for
   Battle/Instate, TDM maps for Deathmatch/Sniper). The result is
   read from the final wheel angle; a registered player can send
   it straight in as their map request. Fun only, no SQL. */
let mapWheelMode="battle",mapWheelDeg=0,mapWheelResult="",mapWheelSpinning=false;
const WHEEL_COLORS=["#f97316","#ffd166","#fb923c","#fff7ed","#ea580c",
 "#fbbf24","#fdba74","#ff8a00","#ffedd5","#c2410c"];
function wheelMaps(mode){return MODES[mode||mapWheelMode].maps}
/* Owner report 2026-12-29: «داخل گردونه عکس مپ ها مشکل داره».
   The wheel had NO map images inside it (text labels only, spilling
   past the circle on phones) and TDM/Sniper results had no image
   at all (only Warehouse is in MAPDATA). Every wheel map now has
   a light square thumb in maps/thumb/<slug>.jpg (~15KB, cropped
   from the site's own map art; TDM maps without dedicated art use
   a distinct crop of their parent map). Shown inside each segment
   and in the result card; a failed thumb hides itself so no
   broken-image icon ever shows. */
function wheelImg(name){return "maps/thumb/"+
 String(name||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".jpg"}
function wheelIndexForAngle(deg,count){
 const seg=360/count;
 const pos=(((-deg)%360)+360)%360;
 return Math.floor(((pos+seg/2)%360)/seg)%count}
function mapWheelHTML(){
 const maps=wheelMaps(),seg=360/maps.length;
 const grad=maps.map((m,i)=>WHEEL_COLORS[i%WHEEL_COLORS.length]+" "+
  (i*seg-seg/2)+"deg "+((i+1)*seg-seg/2)+"deg").join(",");
 const labels=maps.map((m,i)=>{
  const a=i*seg;
  return `<span class="wheelSeg" style="transform:rotate(${a}deg)"><span class="wheelChip"><img src="${wheelImg(m)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'"><span class="wheelLabel">${esc(m)}</span></span></span>`}).join("");
 const voted=me()&&me().mapReq&&me().mapReq.mode===mapWheelMode&&
  me().mapReq.map===mapWheelResult;
 return `<section class="card mapWheelCard">
  <div class="recordHead"><h3>🎡 چرخ انتخاب مپ</h3><span>Map Wheel</span></div>
  <p class="muted small">مود رو انتخاب کن و چرخ رو بچرخون؛ مپی که زیر نشونه وایسه انتخاب چرخه. اگه توی اون مود ثبت‌نام کردی، می‌تونی همون رو مستقیم درخواست مپت کنی. فقط برای تفریح 🎡</p>
  <div class="chips">${Object.entries(MODES).map(([k,m])=>
   `<button type="button" class="chip ${mapWheelMode===k?"sel":""}" aria-pressed="${mapWheelMode===k}" onclick="setWheelMode('${k}')">${esc(m.name)}</button>`).join("")}</div>
  <div class="wheelWrap">
   <div class="wheelPointer" aria-hidden="true">▼</div>
   <div class="mapWheel${maps.length>10?" wheelMany":""}" id="mapWheel" role="img" aria-label="چرخ مپ‌های ${esc(MODES[mapWheelMode].name)}"
    style="background:conic-gradient(${grad});transform:rotate(${mapWheelDeg}deg)">${labels}</div>
   <div class="wheelHub" aria-hidden="true">🪖</div>
  </div>
  <button type="button" class="goldBtn wide" id="wheelSpinBtn" ${mapWheelSpinning?"disabled":""} onclick="spinMapWheel()">${mapWheelSpinning?"🎡 داره می‌چرخه…":"🎡 بچرخونش!"}</button>
  <div id="wheelResult">${mapWheelResult?wheelResultHTML(voted):'<p class="muted small" style="text-align:center;margin-top:10px">هنوز نچرخوندی؛ بزن بچرخه 🎡</p>'}</div>
 </section>`}
function wheelResultHTML(voted){
 const m=MAPDATA.find(x=>x[0]===mapWheelResult);
 return `<div class="wheelResult">
  <img src="${wheelImg(mapWheelResult)}" alt="${esc(mapWheelResult)}" decoding="async" onerror="this.style.display='none'">
  <div><b>🎯 مپ انتخابی چرخ: ${esc(mapWheelResult)}</b>
  <small>${esc(MODES[mapWheelMode].name)}${m?" · "+esc(m[2])+" · "+esc(m[3]):" · نقشه دث‌مچ"}</small></div></div>
  ${voted?'<p class="leadMap">✅ همین مپ الان درخواست مپ توئه.</p>'
   :`<button type="button" class="miniBtn gold" style="margin-top:9px" onclick="wheelVoteMap()">🗺️ همین رو درخواست مپم کن</button>`}`}
function setWheelMode(k){
 if(mapWheelSpinning||!MODES[k])return;
 mapWheelMode=k;mapWheelResult="";mapWheelDeg=0;render()}
function spinMapWheel(){
 if(mapWheelSpinning)return;
 const maps=wheelMaps(),seg=360/maps.length;
 const target=Math.floor(Math.random()*maps.length);
 const jitter=(Math.random()-.5)*seg*.7;
 const base=Math.ceil(mapWheelDeg/360)*360+360*5;
 mapWheelDeg=base-target*seg+jitter;
 mapWheelSpinning=true;mapWheelResult="";
 const wheel=document.getElementById("mapWheel"),
  btn=document.getElementById("wheelSpinBtn"),
  out=document.getElementById("wheelResult");
 if(btn){btn.disabled=true;btn.textContent="🎡 داره می‌چرخه…"}
 if(out)out.innerHTML='<p class="muted small" style="text-align:center;margin-top:10px">🎡 چرخ داره می‌چرخه…</p>';
 if(wheel){wheel.style.transition="transform 4.2s cubic-bezier(.12,.8,.08,1)";
  wheel.style.transform="rotate("+mapWheelDeg+"deg)"}
 setTimeout(()=>{
  mapWheelSpinning=false;
  mapWheelResult=maps[wheelIndexForAngle(mapWheelDeg,maps.length)];
  if(view==="maps"||view==="modes")render();
  toast("🎯 مپ انتخابی چرخ: "+mapWheelResult);
 },4350)}
function wheelVoteMap(){
 if(!mapWheelResult)return toast("🎡 اول چرخ رو بچرخون");
 if(!me())return go("auth");
 if(!db.regs.some(r=>r.userId===meId&&r.mode===mapWheelMode)){
  toast("🔒 اول توی "+MODES[mapWheelMode].name+" ثبت‌نام کن؛ بعد درخواست مپ بده");
  return go("tour")}
 if(me().mapReq&&me().mapReq.mode===mapWheelMode&&me().mapReq.map===mapWheelResult)
  return toast("✅ همین مپ الان درخواست مپ توئه");
 mapReq(mapWheelMode,mapWheelResult)}

/* ===== 106) Live chat stats (owner pick 2026-12-28) =====
   Live numbers over the loaded global-chat messages (latest 100):
   total, chatters, today, last hour, console/PC split and the
   most active chatter. Updates with every realtime/poll refresh
   through paintChatList, without touching the typing box. */
function chatStatsData(msgs,now){
 const list=(msgs||[]).filter(m=>m&&m.approved!==false);
 const t=now||Date.now(),dayStart=new Date(t);dayStart.setHours(0,0,0,0);
 const byUser={},byPlat={console:0,pc:0,other:0};
 let today=0,lastHour=0,lastAt=0;
 list.forEach(m=>{
  const at=m.created_at?new Date(m.created_at).getTime():0;
  if(at>=dayStart.getTime())today++;
  if(at&&t-at<=3600e3)lastHour++;
  if(at>lastAt)lastAt=at;
  const name=m.display_name||"بازیکن";
  byUser[name]=(byUser[name]||0)+1;
  const pl=String(m.platform||"").toLowerCase();
  if(pl==="pc")byPlat.pc++;
  else if(pl==="xbox"||pl==="playstation")byPlat.console++;
  else byPlat.other++});
 const top=Object.entries(byUser).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 return{total:list.length,chatters:Object.keys(byUser).length,today,lastHour,
  console:byPlat.console,pc:byPlat.pc,other:byPlat.other,
  topName:top?top[0]:"",topCount:top?top[1]:0,lastAt}}
function chatStatsHTML(){
 if(chatErr)return"";
 const st=chatStatsData(chatMsgs||[]);
 return `<div class="chatStats" aria-label="آمار زنده چت">
  <div class="chatStatsHead"><b>📊 آمار زنده چت</b>
   <span class="liveDot" aria-hidden="true"></span><small>زنده · از ${st.total} پیام آخر</small></div>
  <div class="chatStatsGrid">
   <span><b>${st.total}</b><small>💬 پیام</small></span>
   <span><b>${st.chatters}</b><small>👥 چت‌کننده</small></span>
   <span><b>${st.today}</b><small>📅 امروز</small></span>
   <span><b>${st.lastHour}</b><small>⏰ ساعت اخیر</small></span>
   <span><b>${st.console}</b><small>🎮 کنسول</small></span>
   <span><b>${st.pc}</b><small>🖥️ PC</small></span>
  </div>
  ${st.topName?`<p class="chatStatsTop">🔥 فعال‌ترین چت‌کننده: <b>${esc(st.topName)}</b> با ${st.topCount} پیام${st.lastAt?" · آخرین پیام "+chatTime(new Date(st.lastAt).toISOString()):""}</p>`
   :'<p class="chatStatsTop">هنوز پیامی نیست؛ اولین نفر تو باش 👋</p>'}
 </div>`}
function paintChatStats(){
 const el=document.getElementById("chatStats");
 if(el)el.innerHTML=chatStatsHTML()}

/* ===== 107) Team profile (owner pick 2026-12-28) =====
   Full profile panel for one squad: logo, leader, members with
   platform/online/stats, team score incl. winning-team bonus,
   weekly league score, wins and best player. Approved results
   only; honor, no prize, no SQL. */
function teamProfileData(id){
 const sq=db.squads.find(s=>s.id===id);if(!sq)return null;
 const row=squadStatsRows().find(r=>r.s.id===id);
 const rank=squadStatsRows().findIndex(r=>r.s.id===id)+1;
 const members=sq.members.map(mid=>db.users.find(u=>u.id===mid)).filter(Boolean)
  .map(u=>({u,st:playerStats(u.id),leader:sq.leader===u.id,
   online:typeof isOnline==="function"&&isOnline(u)}))
  .sort((a,b)=>(b.leader-a.leader)||b.st.score-a.st.score);
 const leader=db.users.find(u=>u.id===sq.leader)||null;
 return{sq,row,rank,members,leader}}
function showTeamProfile(id){
 const d=teamProfileData(id);
 if(!d)return toast("🛡️ این اسکواد پیدا نشد");
 const{sq,row,rank,members,leader}=d;
 document.querySelectorAll(".panel.teamPanel").forEach(x=>x.remove());
 const p=document.createElement("div");p.className="panel teamPanel";
 p.setAttribute("role","dialog");p.setAttribute("aria-label","پروفایل تیم "+sq.name);
 p.innerHTML=`
  <div class="teamHead">
   <img class="teamLogo" src="${safeImg(sq.logo)}" alt="">
   <div><h2>🛡️ ${esc(sq.name)}</h2>
   <p class="muted small">👥 ${sq.members.length}/6 عضو · ${sq.members.length>=6?"پر":"در حال جذب"}${rank?" · 🏅 رتبه اسکوادها: "+rank:""}${leader?" · 👑 لیدر: "+esc(leader.displayName):""}</p></div>
  </div>
  <div class="inviteStats teamStats">
   <span><b>${row?row.team:0} ⭐</b><small>🏆 اسکور تیم</small></span>
   <span><b>${row?row.wins:0} 🍗</b><small>برد تیمی (${row?row.wr:"—"})</small></span>
   <span><b>${row?row.kills:0}</b><small>💀 کیل تیم</small></span>
   <span><b>${row?row.weekly:0} ⭐</b><small>🏟️ لیگ این هفته</small></span>
  </div>
  ${row&&row.best?`<p class="leadMap">🌟 بهترین بازیکن تیم: <b>${esc(row.best.u.displayName)}</b> (${row.best.score} ⭐)${row.winBonus?" · 🏆 +"+row.winBonus+" اسکور تیم برنده":""}</p>`:""}
  <h3 class="recordSubTitle">👥 اعضای تیم</h3>
  <div class="teamMembers">${members.length?members.map(m=>`
   <div class="lbRow" style="grid-template-columns:1fr auto">
    <span class="person"><img class="avatar" src="${safeImg(m.u.photo)}" alt="">
     <span class="dot ${m.online?"":"off"}"></span>
     <span class="personMain" onclick="showPlayer(decodeURIComponent('${jsArg(m.u.id)}'))">
      <b>${esc(m.u.displayName)}${m.leader?" 👑":""}</b>
      <small>${esc(m.u.platform)}${m.u.pubgId?" · PUBG ID: "+esc(m.u.pubgId):""} · ${m.online?"آنلاین":"آفلاین"}</small>
      ${statChips(m.st)}</span></span>
    <span class="killRecordKills">${m.st.score} ⭐</span></div>`).join("")
   :'<p class="muted">عضوی ثبت نشده.</p>'}</div>
  <p class="muted small">آمار تیم فقط از نتایج تاییدشده مدیره؛ قدرت ما در اتحاد است 🧡</p>
  <div class="chickenActions">
   ${me()?squadJoinButtonHTML(sq,"chickenAction primary")
    :`<button type="button" class="chickenAction primary" onclick="go('auth')">ورود / ثبت‌نام</button>`}
   <button type="button" class="chickenAction" onclick="this.parentElement.parentElement.remove()">بستن</button>
  </div>`;
 document.body.appendChild(p);
 p.scrollIntoView({behavior:"smooth",block:"center"})}


/* ===== Ideas 132/136/141/155/156 (owner picked 2026-12-29) =====
   132 player progress chart, 136 player feedback, 141 match
   reminder, 155 monthly cup, 156 loyalty level. Everything is
   derived from approved results / account age except feedback,
   which lives in player_feedback (supabase-feedback.sql) with a
   support-message fallback so no opinion is lost before the SQL
   runs. No prizes anywhere; honour and fun only. */

/* --- 132) Progress chart: last 12 approved matches, bars = match
   score, line = cumulative score. Pure SVG, no library. --- */
function progressRows(id){
 return db.scores.filter(x=>x.userId===id&&x.approved)
  .slice().sort((a,b)=>(+a.at||0)-(+b.at||0)).slice(-12)
  .map(x=>({x,pts:scorePoints(x)}))}
function progressChartHTML(id){
 const rows=progressRows(id);
 const head=`<div class="progHead"><h3>📈 نمودار پیشرفت</h3><span>Progress</span></div>`;
 if(!rows.length)return `<div class="progCard">${head}
  <p class="muted small" style="text-align:center;padding:10px">هنوز بازی تاییدشده‌ای نداری؛ بعد از اولین کاستوم، نمودار پیشرفتت اینجا کشیده می‌شه 📈</p></div>`;
 let cum=0;const data=rows.map(r=>({...r,cum:cum+=r.pts}));
 const W=320,H=130,pad=14;
 const maxV=Math.max(10,...data.map(d=>Math.max(d.pts,d.cum)));
 const minV=Math.min(0,...data.map(d=>Math.min(d.pts,d.cum)));
 const X=i=>data.length===1?W/2:pad+i*(W-2*pad)/(data.length-1);
 const Y=v=>H-18-((v-minV)/(maxV-minV||1))*(H-42);
 const bw=Math.max(8,Math.min(26,(W-2*pad)/data.length-6));
 const bars=data.map((d,i)=>`<rect x="${(X(i)-bw/2).toFixed(1)}" y="${Math.min(Y(d.pts),Y(0)).toFixed(1)}" width="${bw}" height="${Math.max(2,Math.abs(Y(0)-Y(d.pts))).toFixed(1)}" rx="3" class="progBar${+d.x.rankPoints>=50?" win":""}"><title>بازی ${i+1}: ${d.pts} امتیاز</title></rect>`).join("");
 const line=data.map((d,i)=>`${X(i).toFixed(1)},${Y(d.cum).toFixed(1)}`).join(" ");
 const dots=data.map((d,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(d.cum).toFixed(1)}" r="3.2" class="progDot"><title>جمع تا بازی ${i+1}: ${d.cum}</title></circle>`).join("");
 const best=Math.max(...data.map(d=>d.pts));
 const avg=Math.round(data.reduce((a,d)=>a+d.pts,0)/data.length);
 const last3=data.slice(-3),prev3=data.slice(-6,-3);
 const avgOf=a=>a.length?a.reduce((x,d)=>x+d.pts,0)/a.length:0;
 const trend=prev3.length?Math.round(avgOf(last3)-avgOf(prev3)):null;
 const trendTxt=trend===null?"":trend>0?`📈 روندت صعودیه (+${trend} نسبت به ۳ بازی قبل)`:trend<0?`📉 روندت نزولیه (${trend} نسبت به ۳ بازی قبل)`:"➡️ روندت ثابته";
 return `<div class="progCard">${head}
  <svg class="progSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="نمودار پیشرفت ${data.length} بازی آخر" dir="ltr">
   <line x1="${pad}" y1="${Y(0).toFixed(1)}" x2="${W-pad}" y2="${Y(0).toFixed(1)}" class="progAxis"/>
   ${bars}<polyline points="${line}" class="progLine"/>${dots}
   <text x="${W-pad}" y="14" text-anchor="end" class="progLbl">${cum} ⭐</text>
  </svg>
  <div class="progStats">
   <span><b>${data.length}</b><small>بازی آخر</small></span>
   <span><b>${best} ⭐</b><small>بهترین بازی</small></span>
   <span><b>${avg} ⭐</b><small>میانگین هر بازی</small></span>
   <span><b>${cum} ⭐</b><small>جمع این بازی‌ها</small></span>
  </div>
  ${trendTxt?`<p class="leadMap">${trendTxt}</p>`:""}
  <p class="muted small">ستون‌ها اسکور هر بازی تاییدشده‌ان (چیکن طلاییه 🍗) و خط، جمع امتیاز تا همون بازیه.</p></div>`}

/* --- 156) Loyalty level: account age + approved matches + wins.
   Transparent points, honour only, no prize. --- */
const LOYALTY_LEVELS=[[0,"🌱","تازه‌وارد"],[40,"🧡","همراه"],[120,"🔥","وفادار"],[300,"👑","ستون سایت"]];
function loyaltyOf(u){
 const st=playerStats(u.id);
 const created=Date.parse(u.createdAt||"");
 const ageDays=Number.isFinite(created)?Math.max(0,Math.floor((Date.now()-created)/86400000)):0;
 const agePts=Math.min(ageDays,90);
 const pts=agePts+st.matches*5+st.wins*10;
 let lvl=LOYALTY_LEVELS[0],next=null;
 for(const L of LOYALTY_LEVELS){if(pts>=L[0])lvl=L;else{next=L;break}}
 const pct=next?Math.min(100,Math.round((pts-lvl[0])/(next[0]-lvl[0])*100)):100;
 return{pts,ageDays,agePts,st,lvl,next,pct}}
function loyaltyHTML(u){
 const L=loyaltyOf(u);
 return `<div class="loyalCard">
  <div class="loyalTop"><b>${L.lvl[1]} سطح وفاداری: ${L.lvl[2]}</b><span>${L.pts} امتیاز وفاداری</span></div>
  <div class="loyalBar"><div style="width:${L.pct}%"></div></div>
  <p class="muted small">${L.next?`تا سطح بعدی (${L.next[1]} ${L.next[2]}) فقط <b>${L.next[0]-L.pts}</b> امتیاز مونده.`:"به بالاترین سطح وفاداری رسیدی 👑"}
  امتیاز وفاداری = روزهای عضویت (سقف ۹۰${L.ageDays?`، الان ${L.ageDays} روز`:""}) + هر بازی تاییدشده ۵ + هر چیکن ۱۰. فقط افتخار، بدون جایزه.</p></div>`}

/* --- 155) Monthly cup: Persian-calendar month, approved scores.
   Current month race + last month's champion. No prize. --- */
function faMonthKey(ts){
 try{const parts=new Intl.DateTimeFormat("fa-IR-u-nu-latn",{year:"numeric",month:"numeric"}).formatToParts(new Date(ts));
  const y=parts.find(p=>p.type==="year")?.value,m=parts.find(p=>p.type==="month")?.value;
  return y&&m?y+"-"+m:""}catch(e){const d=new Date(ts);return d.getFullYear()+"-"+(d.getMonth()+1)}}
function faMonthName(ts){
 try{return new Intl.DateTimeFormat("fa-IR",{month:"long",year:"numeric"}).format(new Date(ts))}
 catch(e){return ""}}
function monthlyCupRows(tab,when){
 const key=faMonthKey(when),agg={};
 db.scores.filter(x=>x.approved&&+x.at&&faMonthKey(+x.at)===key)
  .forEach(x=>{const u=db.users.find(y=>y.id===x.userId);
   if(!u||(tab!=="all"&&groupOf(u)!==tab))return;
   const a=agg[u.id]||(agg[u.id]={u,score:0,matches:0,kills:0,wins:0});
   a.score+=scorePoints(x);a.matches++;a.kills+=+x.kills||0;
   if(+x.rankPoints>=50)a.wins++});
 return Object.values(agg).sort((a,b)=>b.score-a.score||b.wins-a.wins||b.kills-a.kills)}
function monthlyCupHTML(tab){
 tab=tab||"all";
 const now=Date.now(),rows=monthlyCupRows(tab,now);
 const prevRows=monthlyCupRows(tab,now-32*86400000);
 const champ=prevRows[0];
 const myRow=me()?rows.find(r=>r.u.id===meId):null;
 const myRank=myRow?rows.indexOf(myRow)+1:0;
 return `<section class="card cupCard">
  <div class="winPlayerHead"><h3>🏆 جام ماهانه</h3><span>Monthly Cup</span></div>
  <p class="muted small">رقابت اسکور ${esc(faMonthName(now))} از نتایج تاییدشده؛ آخر ماه قهرمان ماه مشخص می‌شه. فقط افتخار، بدون جایزه.</p>
  ${champ?`<p class="leadMap">👑 قهرمان ماه قبل: <b>${esc(champ.u.displayName)}</b> با ${champ.score} ⭐ (${champ.matches} بازی · ${champ.wins} چیکن)</p>`:""}
  ${myRow?`<p class="leadMap">🎯 رتبه تو این ماه: <b>${myRank}</b> با ${myRow.score} ⭐</p>`:""}
  ${rows.length?`<div class="winPlayerList">${rows.slice(0,5).map((r,i)=>`<div class="winPlayerRow">
    <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
    <span class="person"><img class="avatar" src="${safeImg(r.u.photo)}" alt="">
     <span class="personMain" onclick="showPlayer('${r.u.id}')"><b>${esc(r.u.displayName)}</b>
     <small>${esc(r.u.platform)} · ${r.matches} بازی · 💀 ${r.kills} کیل · 🍗 ${r.wins} چیکن</small></span></span>
    <span class="score">${r.score} ⭐</span></div>`).join("")}</div>`
   :'<p class="muted" style="text-align:center;padding:12px">این ماه هنوز نتیجه تاییدشده‌ای نیست؛ اولین بازی ماه رو تو بزن 🏆</p>'}
 </section>`}

/* --- 141) Match reminder: my accepted customs, bell entry inside
   24h, toast + phone notification at 60/30/10 minutes and start.
   Honest limit: phone notification fires while the site/app is
   open (no paid push server); the bell always shows it. --- */
function matchReminderOn(){try{return localStorage.getItem("pubg-match-reminder")!=="0"}catch(e){return true}}
function myMatchPlans(){
 if(!me())return[];
 const plans=[];
 Object.keys(MODES).forEach(mode=>["console","pc"].forEach(g=>{
  if(!db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===g))return;
  const p=autoCustomPlan(mode,g);
  if(p.accepted&&p.date)plans.push(p)}));
 return plans.sort((a,b)=>a.date-b.date)}
function reminderWhenText(p,now=Date.now()){
 const mins=Math.round((p.date-now)/60000);
 if(mins<=0)return"همین الان شروع می‌شه 🎮";
 if(mins<60)return`${mins} دقیقه دیگه`;
 const h=Math.floor(mins/60),m=mins%60;
 return h<24?`${h} ساعت${m?` و ${m} دقیقه`:""} دیگه`:`${autoPlanDateText(p)} ساعت ${customTimeLabel(p.time)}`}
function matchReminderNotifs(){
 if(!matchReminderOn())return[];
 const now=Date.now();
 return myMatchPlans().filter(p=>p.date-now<24*3600000&&p.date-now>-30*60000)
  .map(p=>[`⏰ یادآوری مسابقه: ${MODES[p.mode].name}`,
   `${p.group==="pc"?"PC":"کنسول"} · مپ ${p.map} · ${autoPlanDateText(p)} ساعت ${customTimeLabel(p.time)} — ${reminderWhenText(p,now)} شروع می‌شه. هم‌کلنی‌ها هم‌تیمی‌ان؛ آماده باش 🪖`,
   "match-reminder:"+p.mode+":"+p.group+":"+p.date.toISOString()])}
function matchReminderCardHTML(){
 if(!me()||!matchReminderOn())return"";
 const now=Date.now();
 const p=myMatchPlans().find(x=>x.date-now<24*3600000&&x.date-now>-30*60000);
 if(!p)return"";
 return `<section class="card reminderCard">
  <div class="reminderTop"><b>⏰ یادآوری مسابقه</b><span>${reminderWhenText(p,now)}</span></div>
  <div class="reminderTimer" data-date="${p.date}">⏳</div><script>setInterval(()=>{document.querySelectorAll(".reminderTimer").forEach(e=>{let d=+e.dataset.date-Date.now();e.textContent=d>0?Math.floor(d/3600000)+":"+String(Math.floor(d/60000)%60).padStart(2,"0")+":"+String(Math.floor(d/1000)%60).padStart(2,"0"):"شروع شد"})},1000)</script></section>`}
function matchReminderSettingsHTML(en){
 const on=matchReminderOn();
 const perm=typeof Notification!=="undefined"?Notification.permission:"unsupported";
 return `<div class="soundRow"><div class="row between"><span>⏰ ${en?"Match reminder":"یادآوری مسابقه"}</span>
  <button type="button" class="switch ${on?"on":""}" aria-label="${en?"Match reminder":"یادآوری مسابقه"}" aria-pressed="${on}" onclick="setMatchReminder(this)"></button></div>
  <p class="muted small">${en?"For customs you registered in: a bell reminder within 24 hours, plus a phone notification 60, 30 and 10 minutes before start while the site/app is open."
   :"برای کاستوم‌هایی که ثبت‌نام کردی: از ۲۴ ساعت قبل داخل زنگوله میاد و ۶۰، ۳۰ و ۱۰ دقیقه قبل از شروع، وقتی سایت یا برنامه بازه، اعلان گوشی هم می‌گیری."}</p>
  ${perm==="granted"?`<p class="muted small">✅ ${en?"Phone notifications are on.":"اعلان گوشی فعاله."}</p>`
   :perm==="denied"?`<p class="muted small">🔕 ${en?"Phone notifications are blocked in the browser; the bell reminder still works.":"اعلان گوشی توی مرورگر بسته‌ست؛ یادآوری زنگوله همچنان کار می‌کنه."}</p>`
   :perm==="unsupported"?`<p class="muted small">${en?"This browser has no phone notifications; the bell reminder still works.":"این مرورگر اعلان گوشی نداره؛ یادآوری زنگوله همچنان کار می‌کنه."}</p>`
   :`<button type="button" class="miniBtn gold" onclick="enableMatchNotifications()">${en?"Enable phone notifications 🔔":"فعال کردن اعلان گوشی 🔔"}</button>`}
 </div>`}
function setMatchReminder(btn){
 const on=!btn.classList.contains("on");
 btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));
 try{localStorage.setItem("pubg-match-reminder",on?"1":"0")}catch(e){}
 toast(on?"⏰ یادآوری مسابقه روشن شد":"🔕 یادآوری مسابقه خاموش شد");
 if(on)checkMatchReminders()}
async function enableMatchNotifications(){
 if(typeof Notification==="undefined")return toast("این مرورگر اعلان گوشی نداره");
 try{const r=await Notification.requestPermission();
  toast(r==="granted"?"✅ اعلان گوشی فعال شد":"🔕 اعلان گوشی فعال نشد");
  render()}catch(e){toast("🔕 اعلان گوشی فعال نشد")}}
let reminderTimer=null;
function startMatchReminders(){
 if(reminderTimer)return;
 checkMatchReminders();
 reminderTimer=setInterval(checkMatchReminders,30000)}
function checkMatchReminders(){
 if(!me()||!matchReminderOn())return;
 const now=Date.now();
 let sent=[];try{sent=JSON.parse(localStorage.getItem("pubgReminderSent:"+meId)||"[]")}catch(e){}
 let changed=false;
 myMatchPlans().forEach(p=>{
  const mins=(p.date-now)/60000;
  const base="match:"+p.mode+":"+p.group+":"+p.date.toISOString();
  let fire=null;
  if(mins<=0&&mins>-30)fire=[0,"🎮 مسابقه‌ت شروع شد!"];
  else if(mins<=10)fire=[10,"⏰ ۱۰ دقیقه دیگه مسابقه‌ت شروع می‌شه"];
  else if(mins<=30)fire=[30,"⏰ نیم ساعت دیگه مسابقه‌ت شروع می‌شه"];
  else if(mins<=60)fire=[60,"⏰ یک ساعت دیگه مسابقه‌ت شروع می‌شه"];
  if(!fire||sent.includes(base+":"+fire[0]))return;
  [60,30,10,0].forEach(t=>{if(t>=fire[0]&&!sent.includes(base+":"+t)){sent.push(base+":"+t);changed=true}});
  const body=`${MODES[p.mode].name} (${p.group==="pc"?"PC":"کنسول"}) · مپ ${p.map} · ساعت ${customTimeLabel(p.time)}`;
  toast(fire[1]+" — "+body);
  try{if(navigator.vibrate)navigator.vibrate(200)}catch(e){}
  try{if(typeof Notification!=="undefined"&&Notification.permission==="granted")
   new Notification(fire[1],{body,icon:"art/hero.jpg",tag:base})}catch(e){}});
 if(changed)try{localStorage.setItem("pubgReminderSent:"+meId,JSON.stringify(sent.slice(-60)))}catch(e){}}

/* --- 136) Player feedback: one opinion per player, editable,
   star rating + category + text, public aggregate and recent
   opinions. Falls back to a support message until the SQL runs. --- */
const FEEDBACK_CATS=[["customs","🎮 کاستوم‌ها"],["site","🌐 سایت"],["squad","🛡️ اسکواد و دوستان"],["chat","💬 چت"],["idea","💡 پیشنهاد تازه"]];
let playerFeedback=null,feedbackLoading=false,feedbackErr="",feedbackRating=0,feedbackCat="customs",feedbackSending=false;
function feedbackCatLabel(k){return (FEEDBACK_CATS.find(c=>c[0]===k)||FEEDBACK_CATS[0])[1]}
function myFeedbackRow(){
 if(!me())return null;
 const row=(playerFeedback||[]).find(r=>r.user_id===meId);
 if(row)return row;
 try{return JSON.parse(localStorage.getItem("pubgMyFeedback:"+meId)||"null")}catch(e){return null}}
function feedbackSummaryValue(){
 if(!playerFeedback||!playerFeedback.length)return"—";
 const avg=playerFeedback.reduce((a,r)=>a+(+r.rating||0),0)/playerFeedback.length;
 return "⭐ "+avg.toFixed(1)+" ("+playerFeedback.length+")"}
async function loadPlayerFeedback(force){
 if(feedbackLoading||(playerFeedback&&!force))return;
 if(typeof sb==="undefined"||!sb)return;
 feedbackLoading=true;
 try{const{data,error}=await sb.from("player_feedback")
   .select("id,user_id,display_name,rating,category,message,created_at")
   .order("created_at",{ascending:false}).limit(200);
  if(error)throw error;
  playerFeedback=data||[];feedbackErr=""}
 catch(e){playerFeedback=playerFeedback||[];feedbackErr="offline"}
 feedbackLoading=false;
 const box=document.getElementById("feedbackBox");
 if(box)box.innerHTML=feedbackInnerHTML(langPref()==="en");
 const v=document.getElementById("setVal-feedback");
 if(v)v.textContent=feedbackSummaryValue()}
function setFeedbackRating(n){feedbackRating=n;
 document.querySelectorAll(".fbStar").forEach((b,i)=>{
  b.classList.toggle("on",i<n);b.setAttribute("aria-pressed",String(i<n))})}
function setFeedbackCat(k){feedbackCat=k;
 document.querySelectorAll(".fbCat").forEach(b=>{
  const sel=b.dataset.cat===k;b.classList.toggle("sel",sel);b.setAttribute("aria-pressed",String(sel))})}
function feedbackPanelHTML(en){
 return `<div id="feedbackBox">${feedbackInnerHTML(en)}</div>`}
function feedbackInnerHTML(en){
 const list=playerFeedback||[];
 const mine=myFeedbackRow();
 if(mine&&!feedbackRating){feedbackRating=+mine.rating||0;feedbackCat=mine.category||"customs"}
 const avg=list.length?list.reduce((a,r)=>a+(+r.rating||0),0)/list.length:0;
 const catCounts=FEEDBACK_CATS.map(([k,label])=>({k,label,n:list.filter(r=>r.category===k).length}));
 const maxCat=Math.max(1,...catCounts.map(c=>c.n));
 const agg=list.length?`<div class="fbAgg"><b>⭐ ${avg.toFixed(1)} از ۵</b><span>${list.length} نظر بازیکن‌ها</span></div>
  ${catCounts.filter(c=>c.n).map(c=>`<div class="fbCatBar"><span>${c.label}</span><div class="pollBar"><div class="pollFill" style="width:${Math.round(c.n/maxCat*100)}%"></div></div><b>${c.n}</b></div>`).join("")}`
  :`<p class="muted small">${feedbackErr?"نظرها الان لود نشدن؛ نظرت رو بفرست، به مدیر می‌رسه.":"هنوز نظری ثبت نشده؛ اولین نظر رو تو بده 💬"}</p>`;
 const form=me()?`
  <p class="muted small">${mine?"نظرت ثبت شده؛ می‌تونی عوضش کنی و دوباره بفرستی. نظرت با اسم نمایشی‌ت دیده می‌شه.":"به سایت چند ستاره می‌دی؟ نظرت با اسم نمایشی‌ت دیده می‌شه."}</p>
  <div class="fbStars" role="group" aria-label="امتیاز ستاره‌ای">${[1,2,3,4,5].map(n=>`<button type="button" class="fbStar ${feedbackRating>=n?"on":""}" aria-pressed="${feedbackRating>=n}" aria-label="${n} ستاره" onclick="setFeedbackRating(${n})">★</button>`).join("")}</div>
  <div class="chips">${FEEDBACK_CATS.map(([k,label])=>`<button type="button" class="optBtn fbCat ${feedbackCat===k?"sel":""}" data-cat="${k}" aria-pressed="${feedbackCat===k}" onclick="setFeedbackCat('${k}')">${label}</button>`).join("")}</div>
  <label class="fld"><span>نظرت</span><textarea id="fbMsg" rows="3" maxlength="600" placeholder="چی خوبه؟ چی رو بهتر کنیم؟">${mine?esc(mine.message||""):""}</textarea></label>
  <button type="button" class="goldBtn wide" onclick="sendPlayerFeedback()">${mine?"به‌روز کردن نظرم 💬":"فرستادن نظرم 💬"}</button>
  ${mine?`<button type="button" class="miniBtn danger" style="margin-top:8px" onclick="deletePlayerFeedback()">🗑️ حذف نظرم</button>`:""}
  <p class="muted small" id="fbOut"></p>`
  :`<p class="muted small">برای نظر دادن وارد حسابت شو.</p>
    <button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام</button>`;
 const recent=list.filter(r=>r.message).slice(0,8);
 return `${agg}${form}
  ${recent.length?`<h4 style="margin:14px 0 4px">💬 نظرهای تازه بازیکن‌ها</h4>
   ${recent.map(r=>`<div class="chRow"><span><b>${esc(r.display_name||"بازیکن")}</b> <span class="fbStarsSmall">${"★".repeat(Math.max(0,Math.min(5,+r.rating||0)))}</span><br>
    <span class="muted small">${esc(feedbackCatLabel(r.category))} · ${esc(r.message)}</span></span></div>`).join("")}`:""}`}
async function sendPlayerFeedback(){
 if(feedbackSending||!me())return;
 const out=document.getElementById("fbOut");
 const msg=(document.getElementById("fbMsg")?.value||"").trim().slice(0,600);
 if(!feedbackRating){if(out)out.textContent="⭐ اول ستاره‌ها رو بزن.";return}
 if(typeof chatHasProfanity==="function"&&chatHasProfanity(msg)){
  if(out)out.textContent="🚫 نظرت کلمه نامناسب داره؛ اصلاحش کن.";return}
 feedbackSending=true;
 const u=me();
 const row={user_id:meId,display_name:u.displayName,rating:feedbackRating,category:feedbackCat,message:msg,updated_at:new Date().toISOString()};
 try{if(typeof sb==="undefined"||!sb)throw new Error("offline");
  const{error}=await sb.from("player_feedback").upsert(row,{onConflict:"user_id"});
  if(error)throw error;
  try{localStorage.setItem("pubgMyFeedback:"+meId,JSON.stringify(row))}catch(e){}
  feedbackSending=false;
  await loadPlayerFeedback(true);
  toast("💬 نظرت ثبت شد، ممنون 🧡");
  const o2=document.getElementById("fbOut");if(o2)o2.textContent="✅ نظرت ثبت شد؛ ممنون که کمک می‌کنی سایت بهتر بشه 🧡";
  return}
 catch(e){
  /* Table not created yet (or offline): the opinion still reaches
     the manager as a support message, and stays on this phone. */
  try{localStorage.setItem("pubgMyFeedback:"+meId,JSON.stringify(row))}catch(_){}
  let delivered=false;
  try{if(typeof sb!=="undefined"&&sb){
   const{error}=await sb.from("support_messages").insert({
    name:u.displayName,platform:u.platform||"",pubg_id:u.pubgId||"",user_id:meId,
    message:`[نظرخواهی بازیکن‌ها] ${"★".repeat(feedbackRating)} · ${feedbackCatLabel(feedbackCat)}${msg?" — "+msg:""}`});
   delivered=!error}}catch(_){}
  feedbackSending=false;
  if(out)out.textContent=delivered?"✅ نظرت رسید؛ مدیر می‌بینه. ممنون 🧡":"📩 نظرت روی گوشی ذخیره شد و به مدیر می‌رسه.";
  toast("💬 نظرت ثبت شد، ممنون 🧡")}}
async function deletePlayerFeedback(){
 if(!me()||!confirm("نظرت حذف بشه؟"))return;
 try{if(typeof sb!=="undefined"&&sb)
  await sb.from("player_feedback").delete().eq("user_id",meId)}catch(e){}
 try{localStorage.removeItem("pubgMyFeedback:"+meId)}catch(e){}
 feedbackRating=0;feedbackCat="customs";
 playerFeedback=(playerFeedback||[]).filter(r=>r.user_id!==meId);
 const box=document.getElementById("feedbackBox");
 if(box)box.innerHTML=feedbackInnerHTML(langPref()==="en");
 toast("🗑️ نظرت حذف شد")}


/* ===== Own player matches: Ranked / Normal (owner 2026-12-29:
   «یه بخش جدا درست کن واسه مچ خود پلیرها Ranked / Normal و بگو
   کسی میخواد رنکش ثبت بشه عکس از پروفایل رنکش بیفته و برای ثبت
   کیدی هر دو نوع عکس از پروفایل لازمه»).
   Separate section for each player's OWN in-game stats:
   - Ranked tab: rank + KD; registering a rank REQUIRES a screenshot
     of the player's ranked profile.
   - Normal tab: KD; registering KD for BOTH kinds REQUIRES a
     profile screenshot. No photo -> nothing is saved (enforced in
     the form, in submit, and by a DB check constraint).
   Rows live in player_match_stats (supabase-player-match-stats.sql),
   public-read so the proof photo is visible to everyone; each player
   edits/deletes only his own row per kind. Until the SQL runs, the
   entry stays on the player's phone and a note reaches the manager
   through support, honestly labelled. No prizes anywhere. */
/* v96 rank ladder exactly as owner listed 2026-12-29, low to high:
   برونز، سیلور، گلد، پلات، کرستال، دایمند، مستر، سروایور */
const OM_RANKS=["برونز · Bronze","سیلور · Silver","گلد · Gold","پلات · Platinum","کرستال · Crystal","دایمند · Diamond","مستر · Master","سروایور · Survivor"];
const OM_RANK_OLD={"برنز · Bronze":OM_RANKS[0],"پلاتینیوم · Platinum":OM_RANKS[3],"کریستال · Crystal":OM_RANKS[4],"دایموند · Diamond":OM_RANKS[5],"گرندمستر · Grandmaster":OM_RANKS[7],"سروابور · Survivor":OM_RANKS[7]};
function omRankName(r){return OM_RANK_OLD[r]||r||""}
function omRankLadderHTML(){return `<div class="omLadder" aria-label="ترتیب رنک‌ها از اول تا آخر">${OM_RANKS.map((r,i)=>`<span class="omRankChip${i===OM_RANKS.length-1?" top":""}"><b>${i+1}</b>${i===OM_RANKS.length-1?"👑 ":""}${r}</span>${i<OM_RANKS.length-1?'<span class="omRankArrow" aria-hidden="true">‹</span>':""}`).join("")}</div><p class="muted small omLadderNote">رنک اول <b>برونز</b>ه و بالاترین رنک <b>سروایور 👑</b>؛ به همین ترتیب بالا می‌ری.</p>`}
let omTab="ranked",omRows=null,omLoading=false,omErr="",omSending=false,omPhotoData="";
function omKindLabel(k){return k==="ranked"?"🏅 Ranked · رنکد":"🎮 Normal · نرمال"}
function omLocalRows(){try{return JSON.parse(localStorage.getItem("pubgOwnMatches")||"[]")}catch(e){return[]}}
function omAllRows(){
 const rows=(omRows||[]).slice();
 omLocalRows().forEach(r=>{if(!rows.some(x=>x.user_id===r.user_id&&x.kind===r.kind))rows.push(r)});
 return rows}
function omMyRow(kind){return omAllRows().find(r=>r.user_id===meId&&r.kind===kind)||null}
async function loadOwnMatches(force){
 if(omLoading||(omRows&&!force))return;
 if(typeof sb==="undefined"||!sb){omRows=omRows||[];return}
 omLoading=true;
 try{const{data,error}=await sb.from("player_match_stats")
   .select("user_id,kind,display_name,platform_group,rank_name,rp,kd,matches,photo_url,updated_at")
   .order("kd",{ascending:false}).limit(200);
  if(error)throw error;
  omRows=data||[];omErr=""}
 catch(e){omRows=omRows||[];omErr="offline"}
 omLoading=false;
 if(view==="ownmatches")render()}
function omSetTab(k){omTab=k;omPhotoData="";render()}
function omPhotoPicked(input){
 const f=input?.files?.[0],st=document.getElementById("omPhotoStatus"),
  prev=document.getElementById("omPhotoPrev");
 omPhotoData="";
 if(!f){if(st)st.textContent="";return}
 if(st)st.textContent="⏳ در حال آماده کردن عکس پروفایل…";
 readPhoto(f,(photo,err)=>{
  if(err){if(st)st.textContent="⚠️ "+err;return}
  omPhotoData=photo;
  if(prev){prev.src=photo;prev.style.display=""}
  if(st)st.textContent="✅ عکس پروفایل انتخاب شد؛ رنک و KD باید توی عکس دیده بشن."},
  {max:1100})}
function omRowHTML(r,i){
 const u=db.users.find(x=>x.id===r.user_id);
 const photo=r.photo_url&&/^https?:|^data:image/.test(r.photo_url)?r.photo_url:"";
 return `<div class="omRow">
  <span class="rank">${["🥇","🥈","🥉"][i]||i+1}</span>
  <span class="person"><img class="avatar" src="${safeImg(u?.photo||"")}" alt="">
   <span class="personMain" ${u?`onclick="showPlayer('${u.id}')"`:""}><b>${esc(r.display_name||u?.displayName||"بازیکن")}</b>
   <small>${r.platform_group==="pc"?"🖥️ PC":"🎮 کنسول"}${r.kind==="ranked"&&r.rank_name?" · 🏅 "+esc(omRankName(r.rank_name)):""}${r.kind==="ranked"&&+r.rp?" · "+(+r.rp)+" RP":""}${+r.matches?" · 🎮 "+(+r.matches)+" مچ":""}</small>
   <small class="omProof">📸 با عکس پروفایل ثبت شده</small></span></span>
  ${photo?`<button type="button" class="omThumbBtn" onclick="omShowPhoto('${r.user_id}','${r.kind}')" aria-label="دیدن عکس پروفایل"><img class="omThumb" src="${esc(photo)}" alt="عکس پروفایل"></button>`:""}
  <span class="omKd"><b>${(+r.kd||0).toFixed(2)}</b><small>KD</small></span></div>`}
function omShowPhoto(userId,kind){
 const r=omAllRows().find(x=>x.user_id===userId&&x.kind===kind);
 if(!r||!r.photo_url)return;
 document.querySelectorAll(".panel.omPanel").forEach(x=>x.remove());
 const d=document.createElement("div");d.className="panel omPanel";
 d.innerHTML=`<h3>📸 عکس پروفایل ${esc(r.display_name||"بازیکن")} · ${omKindLabel(kind)}</h3>
  <p class="muted small">${kind==="ranked"&&r.rank_name?"🏅 رنک ثبت‌شده: <b>"+esc(omRankName(r.rank_name))+"</b> · ":""}KD ثبت‌شده: <b>${(+r.kd||0).toFixed(2)}</b> — با عکس مقایسه کن.</p>
  <img src="${esc(r.photo_url)}" alt="عکس پروفایل" style="width:100%;border-radius:14px">
  <button type="button" class="miniBtn" style="margin-top:10px" onclick="this.parentElement.remove()">بستن</button>`;
 document.body.appendChild(d)}
function omListHTML(){
 const rows=omAllRows().filter(r=>r.kind===omTab&&r.platform_group===platformFilter)
  .sort((a,b)=>(+b.kd||0)-(+a.kd||0));
 if(!rows.length)return `<p class="muted" style="text-align:center;padding:16px">هنوز کسی ${omTab==="ranked"?"رنک و KD رنکدش":"KD نرمالش"} رو ثبت نکرده؛ اولین نفر تو باش 📸</p>`;
 return rows.map((r,i)=>omRowHTML(r,i)).join("")}
function omFormHTML(){
 if(!me())return `<section class="card"><h3>📝 ثبت رنک و KD من</h3>
  <p class="muted small">اول وارد حسابت شو، بعد رنک و KD مچ‌های خودت رو با عکس پروفایل ثبت کن.</p>
  <button type="button" class="goldBtn wide" onclick="go('auth')">ورود / ثبت‌نام</button></section>`;
 const mine=omMyRow(omTab);
 return `<section class="card"><h3>📝 ${mine?"به‌روز کردن":"ثبت"} ${omTab==="ranked"?"رنک و KD رنکد":"KD نرمال"} من</h3>
  ${mine?`<p class="muted small">ثبت فعلی تو: ${omTab==="ranked"&&mine.rank_name?"🏅 <b>"+esc(omRankName(mine.rank_name))+"</b> · ":""}KD <b>${(+mine.kd||0).toFixed(2)}</b> 📸 — فرم رو دوباره بفرستی، جاش رو می‌گیره.</p>`:""}
  ${omTab==="ranked"?`<label>🏅 رنک فعلیت</label>
  <select class="plain" id="omRank">${OM_RANKS.map(r=>`<option ${mine&&omRankName(mine.rank_name)===r?"selected":""}>${r}</option>`).join("")}</select>
  <label>امتیاز رنک (RP) — اختیاری</label>
  <input class="plain" id="omRp" type="number" min="0" max="100000" value="${mine&&+mine.rp?+mine.rp:""}" placeholder="مثلاً ۳۲۰۰">`:""}
  <label>🎯 KD ${omTab==="ranked"?"رنکد":"نرمال"}ت</label>
  <input class="plain" id="omKd" type="number" min="0" max="30" step="0.01" value="${mine?+mine.kd:""}" placeholder="مثلاً ۲.۴۵">
  <label>تعداد مچ — اختیاری</label>
  <input class="plain" id="omMatches" type="number" min="0" max="100000" value="${mine&&+mine.matches?+mine.matches:""}" placeholder="مثلاً ۱۲۰">
  <label>📸 عکس پروفایل ${omTab==="ranked"?"رنکد":""} (اجباری)</label>
  <p class="muted small">${omTab==="ranked"
   ?"از <b>پروفایل رنکدت</b> توی بازی عکس بگیر طوری که <b>رنک و KD</b>ت توی عکس دیده بشه و همون رو بفرست؛ بدون عکس رنکد، رنکت ثبت نمی‌شه."
   :"از <b>پروفایلت</b> توی بازی عکس بگیر طوری که <b>KD نرمال</b>ت توی عکس دیده بشه و همون رو بفرست؛ بدون عکس پروفایل، KD ثبت نمی‌شه."}</p>
  <input class="plain" id="omPhoto" type="file" accept="image/*" required onchange="omPhotoPicked(this)">
  <img id="omPhotoPrev" alt="" style="display:none;width:100%;border-radius:14px;margin-top:8px">
  <p class="muted small" id="omPhotoStatus">${mine?"عکس قبلی‌ت ثبت شده؛ برای به‌روز کردن، عکس تازه پروفایل رو انتخاب کن.":""}</p>
  <button type="button" class="goldBtn wide" onclick="submitOwnMatch()">${omTab==="ranked"?"ثبت رنک و KD با عکس پروفایل 🏅":"ثبت KD با عکس پروفایل 🎮"}</button>
  ${mine?`<button type="button" class="miniBtn danger" style="margin-top:8px" onclick="deleteOwnMatch()">🗑️ حذف ثبت ${omTab==="ranked"?"رنکد":"نرمال"} من</button>`:""}
  <p class="muted small" id="omOut"></p></section>`}
function ownMatchesPage(){
 return `<div class="scrHead"><span class="sp"></span><h2>🏅 Match</h2><span class="sp"></span></div>
 <section class="card omIntro">
  <h3>🎮 Match · مچ‌های خود پلیرها · Ranked / Normal</h3>
  <p class="muted small">اینجا هر پلیر رنک و KD مچ‌های <b>خودش</b> رو ثبت می‌کنه؛ جدا برای <b>Ranked</b> و <b>Normal</b> و جدا برای کنسول و PC. فقط افتخار، بدون جایزه.</p>
  <p class="omRule">📸 <b>قانون عکس:</b> کسی می‌خواد <b>رنکش</b> ثبت بشه باید از <b>پروفایل رنکدش</b> عکس بفرسته. برای ثبت <b>KD هر دو نوع</b> (Ranked و Normal) هم <b>عکس پروفایل لازمه</b>؛ بدون عکس هیچی ثبت نمی‌شه و عکس کنار اسم هر پلیر دیده می‌شه تا همه بتونن چک کنن.</p>
  <h4 class="omLadderTitle">🏅 ترتیب رنک‌ها</h4>
  ${omRankLadderHTML()}
 </section>
 ${platToggle()}
 <div class="seg" role="tablist" aria-label="Ranked یا Normal">
  <button type="button" role="tab" aria-selected="${omTab==="ranked"}" class="${omTab==="ranked"?"on":""}" onclick="omSetTab('ranked')">🏅 Ranked · رنکد</button>
  <button type="button" role="tab" aria-selected="${omTab==="normal"}" class="${omTab==="normal"?"on":""}" onclick="omSetTab('normal')">🎮 Normal · نرمال</button>
 </div>
 <section class="card"><h3>${omKindLabel(omTab)} · ${platformFilter==="pc"?"PC":"کنسول"}</h3>
  <p class="muted small">جدول بر اساس KD از بالا به پایین؛ روی عکس هر پلیر بزن تا عکس پروفایلش بزرگ دیده بشه.</p>
  ${omErr?`<p class="muted small">⚠️ جدول الان از سرور لود نشد؛ ثبتت روی گوشی می‌مونه و به مدیر می‌رسه.</p>`:""}
  <div id="omList">${omListHTML()}</div></section>
 ${omFormHTML()}`}
function ownMatchesEntryHTML(){
 return `<div class="secHead"><h2>🏅 Match · مچ‌های خود پلیرها · Ranked / Normal</h2><button type="button" onclick="go('ownmatches')">مشاهده همه ‹</button></div>
 <section class="card videoEntry"><p class="muted">رنک و KD مچ‌های خودت رو ثبت کن؛ <b>رنک فقط با عکس پروفایل رنکد</b> و <b>KD هر دو نوع فقط با عکس پروفایل</b> ثبت می‌شه 📸</p>
 <button type="button" class="goldBtn wide" onclick="go('ownmatches')">🏅 دیدن جدول Ranked و Normal و ثبت رنک و KD من</button></section>`}
async function submitOwnMatch(){
 if(!me())return go("auth");
 if(omSending)return;
 const out=document.getElementById("omOut");
 const say=t=>{if(out)out.textContent=t};
 const kd=parseFloat(document.getElementById("omKd")?.value);
 if(!isFinite(kd)||kd<0||kd>30)return say("⚠️ KD رو درست بنویس؛ مثلاً ۲.۴۵");
 const file=document.getElementById("omPhoto")?.files?.[0];
 if(!file&&!omPhotoData)return say(omTab==="ranked"
  ?"⚠️ عکس پروفایل رنکد اجباریه؛ بدون عکس رنک و KD ثبت نمی‌شه 📸"
  :"⚠️ عکس پروفایل اجباریه؛ بدون عکس KD ثبت نمی‌شه 📸");
 omSending=true;say("⏳ در حال ثبت…");
 const finish=async photo=>{
  const u=me();
  const row={user_id:meId,kind:omTab,display_name:u.displayName,
   platform_group:groupOf(u),
   rank_name:omTab==="ranked"?(document.getElementById("omRank")?.value||""):"",
   rp:omTab==="ranked"?(parseInt(document.getElementById("omRp")?.value)||0):0,
   kd:Math.round(kd*100)/100,
   matches:parseInt(document.getElementById("omMatches")?.value)||0,
   photo_url:photo,updated_at:new Date().toISOString()};
  try{
   if(typeof sb==="undefined"||!sb)throw new Error("offline");
   const{error}=await sb.from("player_match_stats")
    .upsert(row,{onConflict:"user_id,kind"});
   if(error)throw error;
   try{localStorage.setItem("pubgOwnMatches",
    JSON.stringify(omLocalRows().filter(r=>!(r.user_id===meId&&r.kind===omTab))))}catch(_){}
   omSending=false;omPhotoData="";
   toast("🏅 رنک و KDت با عکس پروفایل ثبت شد ✅");
   await loadOwnMatches(true);render();return}
  catch(e){
   /* Table not created yet (or offline): keep it on this phone and
      tell the manager through support, honestly labelled. */
   try{const keep=omLocalRows().filter(r=>!(r.user_id===meId&&r.kind===omTab));
    keep.push(row);localStorage.setItem("pubgOwnMatches",JSON.stringify(keep))}catch(_){}
   let delivered=false;
   try{if(typeof sb!=="undefined"&&sb){
    const{error}=await sb.from("support_messages").insert({
     name:u.displayName,platform:u.platform||"",pubg_id:u.pubgId||"",user_id:meId,
     message:`[مچ خود پلیر · ${omTab==="ranked"?"Ranked":"Normal"}] ${row.rank_name?row.rank_name+" · ":""}KD ${row.kd}${row.matches?" · "+row.matches+" مچ":""} · عکس پروفایل فرستاده شده و روی گوشی پلیر ذخیره است`});
    delivered=!error}}catch(_){}
   omSending=false;omPhotoData="";
   toast("📸 ثبتت ذخیره شد");
   say(delivered?"✅ ثبتت روی گوشی ذخیره شد و به مدیر رسید؛ وقتی جدول سرور آماده بشه برای همه دیده می‌شه."
    :"📩 ثبتت روی گوشی ذخیره شد و توی جدول خودت دیده می‌شه.");
   render()}};
 if(omPhotoData)return finish(omPhotoData);
 readPhoto(file,(photo,err)=>{
  if(err){omSending=false;return say("⚠️ "+err)}
  finish(photo)},{max:1100})}
async function deleteOwnMatch(){
 if(!me()||!confirm("ثبت "+(omTab==="ranked"?"رنکد":"نرمال")+"ت حذف بشه؟"))return;
 try{if(typeof sb!=="undefined"&&sb)
  await sb.from("player_match_stats").delete()
   .eq("user_id",meId).eq("kind",omTab)}catch(e){}
 try{localStorage.setItem("pubgOwnMatches",
  JSON.stringify(omLocalRows().filter(r=>!(r.user_id===meId&&r.kind===omTab))))}catch(_){}
 omRows=(omRows||[]).filter(r=>!(r.user_id===meId&&r.kind===omTab));
 toast("🗑️ ثبتت حذف شد");render()}


function profile(){return settingsPage()}

function render(){applyTheme();applyQuality();nav();document.title="Pubg console | تورنمنت پابجی کنسول و PC";
 $("#app").innerHTML=view==="home"?home():view==="tour"?tour():view==="maps"?mapsPage():view==="modes"?mapsPage():
  view==="challenges"?challengesPage():view==="board"?board():view==="squads"?squads():
  view==="chat"?chatPage():view==="squadchat"?squadChatPage():view==="friends"?friendsPage():view==="players"?playersPage():view==="videos"?videosPage():view==="settings"?settingsPage():view==="profile"?profile():
  view==="ownmatches"?ownMatchesPage():view==="poll"?pollPage():view==="register"?(me()?tour():auth()):view==="results"?head("نتایج")+results():auth();
if(view==="settings"||view==="profile")loadPlayerFeedback();startMatchReminders();
if(view==="friends")renderFriendSearch();if(view==="chat")scrollChatBottom();if(view==="squadchat")scrollSquadChatBottom();
 if(typeof syncTop==="function")syncTop();if(window.__bootAppReady)__bootAppReady()}
try{render()}catch(e){try{console.error(e)}catch(_){}}finally{if(window.__bootAppReady)__bootAppReady()}try{flushSupport();if(view==="home")loadServerStatus()}catch(e){}
setInterval(()=>{const e=$("#cdNum");if(e&&!document.hidden)e.textContent=cdText()},1000);

/* v146 moderation: strict profanity, name/photo approval, bad-profile punishment, cache purge */
(function(){try{
var _origProf=(typeof chatHasProfanity==='function')?chatHasProfanity:function(){return false};
function compactStrict(s){s=String(s||'').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/ة/g,'ه').replace(/[أإآ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ی').replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/@/g,'a').replace(/\$/g,'s');s=s.replace(/[^\p{L}]/gu,'');return s.replace(/(.)\1+/g,'$1')}
var EXTRA_STRONG=['kiram','kirto','koskesh','kosnanat','madarjende','madarghabe','kharkos','fuck','fck','motherfucker','bitch','btch','asshole','کیرم','کیرتو','کسکش','مادرجنده','مادرقحبه','خارکس','حرومزاده','پدرسگ','مادرسگ','زنازاده','کونکش','کونی','جنده','قحبه','دیوث','بی‌ناموس','بیناموس'];
var EXTRA_EXACT=['kir','kiri','kos','kon','koni','goh','gaidam','jende','ghabe','dayus','harumzade','کیر','کس','کون','گوه','جنده','قحبه','دیوث'];
function lists(){var ex=[],st=[],pf=[];try{ex=CHAT_BAD_EXACT||[]}catch(e){}try{st=CHAT_BAD_STRONG||[]}catch(e){}try{pf=CHAT_BAD_PREFIX||[]}catch(e){}return{ex:ex.concat(EXTRA_EXACT),st:st.concat(EXTRA_STRONG),pf:pf}}
function strictProf(s){if(_origProf(s))return true;var c=compactStrict(s);if(!c)return false;var L=lists(),i,w;for(i=0;i<L.st.length;i++){w=compactStrict(L.st[i]);if(w&&c.indexOf(w)>=0)return true}for(i=0;i<L.pf.length;i++){w=compactStrict(L.pf[i]);if(w&&w.length>=4&&c.indexOf(w)>=0)return true}var toks=String(s||'').split(/[^\p{L}0-9@$]+/u).map(compactStrict).filter(Boolean);for(i=0;i<L.ex.length;i++){w=compactStrict(L.ex[i]);if(!w)continue;if(c===w||toks.indexOf(w)>=0)return true;if(w.length>=4&&c.indexOf(w)>=0)return true}return false}
function certainBad(s){var c=compactStrict(s);if(!c)return false;var L=lists(),i,w;for(i=0;i<L.st.length;i++){w=compactStrict(L.st[i]);if(w&&w.length>=4&&c.indexOf(w)>=0)return true}var toks=String(s||'').split(/[^\p{L}0-9@$]+/u).map(compactStrict).filter(Boolean);for(i=0;i<L.ex.length;i++){w=compactStrict(L.ex[i]);if(w&&(c===w||toks.indexOf(w)>=0))return true}return false}
try{chatHasProfanity=strictProf}catch(e){}
window.chatHasProfanityStrict=strictProf;window.chatCertainBadName=certainBad;window.__modTest={strict:strictProf,certain:certainBad,compact:compactStrict};
function purgeCache(){try{if(typeof db==='undefined'||!db)return;var removed={},changed=false;if(Array.isArray(db.users)){db.users=db.users.filter(function(u){var bad=u&&(strictProf(u.name||u.displayName||'')||strictProf(u.username||''));if(bad){removed[u.id]=1;changed=true}return !bad})}['regs','friendReqs','teamFinder','squadReqs'].forEach(function(k){if(Array.isArray(db[k])){var before=db[k].length;db[k]=db[k].filter(function(r){return r&&!removed[r.userId]&&!removed[r.fromId]&&!removed[r.toId]&&!strictProf(r.name||r.displayName||'')});if(db[k].length!==before)changed=true}});if(db.scores&&typeof db.scores==='object'){Object.keys(db.scores).forEach(function(k){if(removed[k]){delete db.scores[k];changed=true}})}if(Array.isArray(db.squads)){db.squads.forEach(function(sq){if(sq&&Array.isArray(sq.members)){var b=sq.members.length;sq.members=sq.members.filter(function(m){return m&&!removed[m.id]&&!removed[m.userId]&&!strictProf(m.name||m.displayName||'')});if(sq.members.length!==b)changed=true}})}try{if(typeof chatMsgs!=='undefined'&&Array.isArray(chatMsgs)){var cb=chatMsgs.length;chatMsgs=chatMsgs.filter(function(m){return m&&!removed[m.user_id]&&!strictProf(m.display_name||m.name||'')});if(chatMsgs.length!==cb)changed=true}}catch(e){}if(changed){try{save()}catch(e){}try{render()}catch(e){}}}catch(e){}}
setTimeout(purgeCache,800);setTimeout(purgeCache,3000);setInterval(purgeCache,30000);
async function requestChange(kind,value){try{var r=await sb.rpc('request_profile_change',{p_kind:kind,p_value:value});if(r.error)return{ok:false,reason:r.error.message};return r.data||{ok:false}}catch(e){return{ok:false,reason:String(e&&e.message||e)}}}
async function punish(kind,value){try{await sb.rpc('punish_bad_profile',{p_kind:kind,p_value:value,p_reason:'certain bad '+kind})}catch(e){}try{localStorage.removeItem('pubgMe');localStorage.removeItem('pubgRemember')}catch(e){}try{await sb.auth.signOut()}catch(e){}document.body.innerHTML='<div dir="rtl" style="background:#000;color:#fff;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;padding:24px"><div><h2>🚫 دسترسی تو به سایت بسته شد</h2><p>به دلیل آیدی/عکس نامناسب قطعی، حسابت حذف و از کل سایت بن شدی. دلیل برای مدیر ثبت شد.</p></div></div>'}
function fileToData(file){return new Promise(function(res,rej){var img=new Image(),url=URL.createObjectURL(file);img.onload=function(){try{var max=512,sc=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.width*sc));cv.height=Math.max(1,Math.round(img.height*sc));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);res(cv.toDataURL('image/jpeg',0.82))}catch(e){rej(e)}};img.onerror=rej;img.src=url})}
async function queuePhotoFile(file){var data=await fileToData(file);return requestChange('photo',data)}
if(typeof saveProfile==='function'){var _saveOrig=saveProfile;saveProfile=async function(){var u=(typeof me==='function')?me():null;if(!u)return _saveOrig();var pName=document.getElementById('pName'),pUser=document.getElementById('pUser'),pPhoto=document.getElementById('pPhoto');var newName=pName?pName.value.trim():'';var newUser=pUser?pUser.value.trim():'';var vals=[newName,newUser].filter(Boolean);for(var i=0;i<vals.length;i++){if(certainBad(vals[i])){toast('🚫 آیدی نامناسب قطعی؛ حساب حذف و از سایت بن شدی');return punish('display_name',vals[i])}if(strictProf(vals[i])){toast('⛔ این آیدی/اسم رد شد: کلمه نامناسب دارد');return}}var notes=[];if(newName&&newName!==(u.name||u.displayName||'')){var r1=await requestChange('display_name',newName);if(r1&&r1.ok)notes.push('اسم جدید برای تأیید مدیر ارسال شد و تا تأیید فعال نمی‌شود');else notes.push(r1&&r1.reason==='taken'?'⛔ این اسم قبلاً گرفته شده':'⛔ اسم رد شد: '+((r1&&r1.reason)||''));if(pName)pName.value=u.name||u.displayName||''}if(newUser&&newUser!==(u.username||'')){var r2=await requestChange('username',newUser);if(r2&&r2.ok)notes.push('آیدی جدید برای تأیید مدیر ارسال شد و تا تأیید فعال نمی‌شود');else notes.push(r2&&r2.reason==='taken'?'⛔ این آیدی قبلاً گرفته شده':'⛔ آیدی رد شد: '+((r2&&r2.reason)||''));if(pUser)pUser.value=u.username||''}if(pPhoto&&pPhoto.files&&pPhoto.files[0]){try{var r3=await queuePhotoFile(pPhoto.files[0]);notes.push(r3&&r3.ok?'عکس پروفایل برای تأیید مدیر ارسال شد و تا تأیید نمایش داده نمی‌شود':'⛔ عکس رد شد')}catch(e){notes.push('⛔ عکس خوانده نشد')}pPhoto.value=''}var out=await _saveOrig();if(notes.length)setTimeout(function(){toast(notes.join(' · '))},700);return out}}
if(typeof uploadProfilePhoto==='function'){var _upOrig=uploadProfilePhoto;uploadProfilePhoto=async function(file){if(!file)return;try{var r=await queuePhotoFile(file);toast(r&&r.ok?'📸 عکس برای تأیید مدیر ارسال شد؛ تا تأیید نمایش داده نمی‌شود':'⛔ عکس رد شد: '+((r&&r.reason)||''))}catch(e){toast('⛔ عکس خوانده نشد')}}}
if(typeof signup==='function'){var _suOrig=signup;signup=async function(){var suName=document.getElementById('suName'),suUser=document.getElementById('suUser')||document.getElementById('authUser');var name=suName?suName.value.trim():'';var user=suUser?suUser.value.trim():'';var vals=[name,user].filter(Boolean);for(var i=0;i<vals.length;i++){if(strictProf(vals[i])){toast('⛔ این آیدی/اسم رد شد: کلمه نامناسب دارد');return}}try{var q=await sb.from('profiles').select('id').or('display_name.ilike.'+name.replace(/,/g,'')+',username.ilike.'+user.replace(/,/g,'')+',display_name.ilike.'+user.replace(/,/g,'')+',username.ilike.'+name.replace(/,/g,''));if(q.data&&q.data.length){toast('⛔ این آیدی/اسم قبلاً گرفته شده');return}}catch(e){}if(suName&&name&&name!==user)suName.value=user;var out=await _suOrig();if(name&&name!==user){setTimeout(async function(){try{if(typeof meId!=='undefined'&&meId){var r=await requestChange('display_name',name);toast(r&&r.ok?'اسم نمایشی برای تأیید مدیر ارسال شد؛ تا تأیید آیدی‌ات نمایش داده می‌شود':'⛔ اسم نمایشی رد شد')}}catch(e){}},1200)}return out}}
if(typeof sendChatMsg==='function'&&typeof chatWarnBump==='function'){var _sendOrig=sendChatMsg;sendChatMsg=async function(){var text=(typeof chatDraft!=='undefined'&&chatDraft)||'';var inp=document.querySelector('.chatForm input,.chatForm textarea');if(!text&&inp)text=inp.value;if(text&&strictProf(text)){var n=await chatWarnBump(text);try{chatDraft=''}catch(e){}if(inp)inp.value='';if(n<3){toast('⚠️ اخطار '+n+' از ۲: پیام فحش منتشر نشد؛ بار سوم از چت عمومی بن می‌شوی');try{render()}catch(e){}return}try{chatDraft='کیر'}catch(e){}if(inp)inp.value='کیر';return _sendOrig()}return _sendOrig()}}
}catch(e){try{console.error(e)}catch(_){}}})();

/* v146 player profile modal: clear close, stays on screen, internal scroll */
(function(){function fix(){try{var btns=[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.trim()==='بستن'});btns.forEach(function(closeBtn){var el=closeBtn;for(var i=0;i<12&&el&&el!==document.body;i++){el=el.parentElement;if(el&&el.querySelector&&el.querySelector('[alt*="پروفایل سه"],img[alt*="پروفایل"]')&&(el.textContent||'').indexOf('مدال')>=0)break}if(!el||el===document.body||el.id==='app')return;if(el.classList.contains('playerProfileModal'))return;el.classList.add('playerProfileModal');document.body.classList.add('playerProfileOpen');var x=document.createElement('button');x.type='button';x.className='playerProfileClose';x.textContent='✕';x.setAttribute('aria-label','بستن پروفایل');x.onclick=function(){document.body.classList.remove('playerProfileOpen');try{closeBtn.click()}catch(e){}setTimeout(function(){if(document.body.contains(el))el.remove();document.body.classList.remove('playerProfileOpen')},50)};el.insertBefore(x,el.firstChild);el.scrollTop=0})}catch(e){}}var mo=new MutationObserver(function(){fix();if(!document.querySelector('.playerProfileModal'))document.body.classList.remove('playerProfileOpen')});try{mo.observe(document.body,{childList:true,subtree:true})}catch(e){}setInterval(fix,1000);fix()})();

/* v146 profile modal fix v2 */
(function(){function fix2(){try{[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.trim()==='بستن'}).forEach(function(closeBtn){var el=closeBtn;while(el.parentElement&&el.parentElement!==document.body&&el.parentElement.tagName!=='MAIN'&&el.parentElement.id!=='app')el=el.parentElement;if(!el||el===closeBtn||!el.querySelector||!el.querySelector('img[alt*="پروفایل"]'))return;if(el.classList.contains('playerProfileModal'))return;el.classList.add('playerProfileModal');document.body.classList.add('playerProfileOpen');var x=document.createElement('button');x.type='button';x.className='playerProfileClose';x.textContent='✕ بستن';x.style.width='auto';x.style.padding='0 16px';x.setAttribute('aria-label','بستن پروفایل');x.onclick=function(){document.body.classList.remove('playerProfileOpen');try{closeBtn.click()}catch(e){}setTimeout(function(){if(document.body.contains(el))el.remove();document.body.classList.remove('playerProfileOpen')},50)};el.insertBefore(x,el.firstChild);el.scrollTop=0})}catch(e){}}setInterval(fix2,700);fix2()})();

/* v147 profile modal final */
(function(){function fix3(){try{[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.trim()==='بستن'}).forEach(function(closeBtn){var el=closeBtn;while(el.parentElement&&el.parentElement!==document.body&&el.parentElement.tagName!=='MAIN'&&el.parentElement.id!=='app'&&el.parentElement.id!=='phone')el=el.parentElement;if(!el||el===closeBtn||!el.querySelector||!el.querySelector('img[alt*="پروفایل"]'))return;if(el.querySelector('#nav,.bottomNav,.friendTabs'))return;if(el.classList.contains('playerProfileModal'))return;el.classList.add('playerProfileModal');document.body.classList.add('playerProfileOpen');if(!el.querySelector('.playerProfileClose')){var x=document.createElement('button');x.type='button';x.className='playerProfileClose';x.textContent='✕ بستن';x.style.width='auto';x.style.padding='0 16px';x.onclick=function(){document.body.classList.remove('playerProfileOpen');try{closeBtn.click()}catch(e){}setTimeout(function(){if(document.body.contains(el))el.remove();document.body.classList.remove('playerProfileOpen')},50)};el.insertBefore(x,el.firstChild)}el.scrollTop=0})}catch(e){}}setInterval(fix3,600);fix3()})();

/* v148 profile modal selector fix */
(function(){function fix4(){try{[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.trim()==='بستن'}).forEach(function(closeBtn){var el=closeBtn;while(el.parentElement&&el.parentElement!==document.body&&el.parentElement.tagName!=='MAIN'&&el.parentElement.id!=='app'&&el.parentElement.id!=='phone')el=el.parentElement;if(!el||el===closeBtn)return;var txt=el.textContent||'';if(txt.indexOf('مدالهای پروفایل')<0&&txt.indexOf('مدال‌های پروفایل')<0)return;if(el.querySelector('#nav,.bottomNav,.friendTabs'))return;if(!el.classList.contains('playerProfileModal')){el.classList.add('playerProfileModal');document.body.classList.add('playerProfileOpen')}if(!el.querySelector('.playerProfileClose')){var x=document.createElement('button');x.type='button';x.className='playerProfileClose';x.textContent='✕ بستن';x.style.width='auto';x.style.padding='0 16px';x.onclick=function(){document.body.classList.remove('playerProfileOpen');try{closeBtn.click()}catch(e){}setTimeout(function(){if(document.body.contains(el))el.remove();document.body.classList.remove('playerProfileOpen')},50)};el.insertBefore(x,el.firstChild);el.scrollTop=0}})}catch(e){}}setInterval(fix4,600);fix4()})();
