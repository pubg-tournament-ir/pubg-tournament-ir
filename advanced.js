/* Advanced PUBG Iran community layer */
/* Latest PUBG Console/PC news in Persian. Checked 2026-12-28 against the
   Telegram channel the user sent (t.me/pubg_battlegrounds_cis) and the
   official PUBG teaser videos linked on each card. No PUBG Mobile news. */
const NEWS=[
["۲۷ دسامبر ۲۰۲۶","🎨 Contender شماره ۰۰۵ در راه است","پابجی با تیزر «رنگ تازه؛ دست نزن!» از Contender بعدی رونمایی کرد. آب‌نباتِ تیزر تنها سرنخ فعلی است؛ اسم شخصیت و تاریخ انتشار هنوز اعلام نشده.","art/hero.jpg","https://www.youtube.com/watch?v=Pa_f8Ot_pJU"],
["۲۵ دسامبر ۲۰۲۶","🗺️ مپ کاملاً جدید در مارس ۲۰۲۷","پابجی در پیام تعطیلاتش تأیید کرد یک مپ تازه برای کشف‌کردن در مارس ۲۰۲۷ می‌آید؛ همان ماهِ دهمین سالگرد بازی. اسم، اندازه و روز دقیق انتشار هنوز اعلام نشده.","maps/miramar.jpg","https://www.youtube.com/watch?v=CgvAHD7lMXc"],
["تازه در تلگرام","🔫 UMP «شاهکار اسباب‌بازی‌ساز» رسید","اسکین تازه UMP با نام Toymaker's Masterpiece حالا در Hideout در دسترس است؛ برای بازیکن‌هایی که می‌خواهند جشن را برعکس کنند!","maps/warehouse.jpg","https://t.me/pubg_battlegrounds_cis/3803"],
["تازه در تلگرام","🏹 کمان چندتیره را امتحان کردی؟","Repeating Crossbow اسلحه تازه میدان نبرد است؛ کانال رسمی از بازیکن‌ها پرسیده چه کسی از همان اول با آن مرغِ شام گرفته است.","maps/karakin.jpg","https://t.me/pubg_battlegrounds_cis/3797"],
["تازه در تلگرام","💣 Demolition؛ Hacienda و Paradise","برای مود تاکتیکی Demolition تاکتیک‌های Hacienda و Paradise را کامل کنید؛ پابجی گفته در آپدیت‌های بعدی به این مود چیزهای تازه اضافه می‌شود.","maps/haven.jpg","https://t.me/pubg_battlegrounds_cis/3789"],
["تازه در تلگرام","🎵 اجرای IVE در PUBG UNITED استانبول","اجرای کامل گروه IVE در مراسم افتتاحیه فینال PUBG UNITED 2026 منتشر شد؛ با مش‌آپ‌های «BANG BANG» و «LOVE DIVE» به سبک پابجی و اجرای زنده «Renegade».","maps/hero-erangel.jpg","https://t.me/pubg_battlegrounds_cis/3807"]];
/* Welcome bell (owner 2026-12-28: «تا یک روز اول ثبت نام هر نفر
   پیام خوش‌آمد داخل زنگوله رو نشونش بده»): the welcome messages
   show only in the first 24 hours after THIS player's signup, then
   leave the bell by themselves. Guests have not registered yet, so
   they only get the make-an-account prompt. The signup instant is
   the earliest known of profiles.created_at / Auth created_at /
   the signup-time fallback; unknown or long-future dates hide it
   instead of showing welcome forever. */
const WELCOME_WINDOW_MS=24*60*60*1000;
function welcomeVisible(now=Date.now()){
 const u=me();if(!u)return false;
 let stored="";try{stored=localStorage.getItem("pubgWelcomeSince:"+meId)||""}catch(e){}
 const times=[u.createdAt,stored].map(x=>Date.parse(x||""))
  .filter(t=>Number.isFinite(t)&&t<=now+5*60*1000);
 if(!times.length)return false;
 const age=now-Math.min(...times);
 return age>=-5*60*1000&&age<WELCOME_WINDOW_MS}
/* Owner 2026-12-28 approved the two welcome texts joined into ONE
   bell message («به هم بچسبون» / «عالیه بزار») under the name
   Pubg tournament Iran, with a close button below it in the bell. */
function welcomeNotifs(){const u=me();if(!u||!welcomeVisible())return[];
 return[
 ["🎉 به Pubg tournament Iran خوش اومدی!","اینجا خونه‌ی پابجی‌بازهای کنسول و PC ایرانه؛ اسکوادت رو جمع کن، چالش‌ها رو بزن و اسمت رو بالای لیدربورد بنویس. 🪖🏆\n✨ سایت تازه متولد شد!\nبا کلی ذوق از اول طراحی‌ش کردیم: سفید و نارنجی، سریع‌تر، قشنگ‌تر و پر از امکانات تازه؛ از کاستوم و درخواست مپ تا پلیرها و دوستان. این تازه شروعشه؛ بهترین‌ها هنوز تو راهن! 🧡🎮","welcome:"+meId]]}
/* One accepted-custom announcement for EVERY signed-in site member
   (owner 2026-12-29: «یدونه اعلان هم برای اعضای سایت بفرست موقعی که
   کاستوم قبول شده»), shared verbatim by the bell and the one-time
   on-screen popup below. The stable id is mode+group+the moment the
   custom reached 6, so later map/time vote changes update this same
   notification instead of sending another one. */
function autoCustomNotifKey(mode,g){return "auto-custom:"+mode+":"+g+":"+(customThresholdAt(mode,g)||"accepted")}
function autoCustomNotif(mode,g){const p=autoCustomPlan(mode,g);if(!p.accepted)return null;
 const mine=!!me()&&(db.regs||[]).some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===g);
 return["📣 کاستوم قبول شد",`${MODES[mode].name} (${g==="pc"?"PC":"کنسول"}) با ${p.people} نفر به ۶ درخواست رسید و خودکار قبول شد؛ نیاز به تأیید مدیر نیست. مپ رأی‌گیری/قرعه‌کشی ${p.map}، تاریخ ${autoPlanDateText(p)}، ساعت رأی‌گیری/قرعه‌کشی ${customTimeLabel(p.time)}${p.timeDraw?" (🎲 با قرعه‌کشی ساعت بین ساعت‌های هم‌رأی)":""}.${mine?" تو توی این کاستوم شرکت کردی؛ آماده باش 🪖":" اگه می‌خوای شرکت کنی، از بخش کاستوم‌ها ثبت‌نام کن 🎮"} هم‌کلنی‌ها هم‌تیمی‌ان؛ تیم‌بندی اول برای Amirooo91 فرستاده می‌شه و بعد از تأیید اون روی سایت میاد. بعد از بازی، فقط Amirooo91 و لیدرهای اسکواد عکس نتیجه را بفرستند تا اسکور اضافه شود؛ بقیه بازیکن‌ها عکس را به لیدرشان بدهند.`,autoCustomNotifKey(mode,g)]}
function notifs(){const n=welcomeNotifs();n.push(["🛡️ تیم‌بندی کاستوم آماده شد","به درخواست شرکت‌کنندگان قرعه‌کشی از اول شد\nتیم ۱: Amirooo91، REVENGE_IRAN-، Sassan4436، amir_iran454\nتیم ۲: Iran loki3579، Shadsari، Woody_natter1، HAMED_cooper\nتوسط بات انتخاب شده","teams-redraw-2026-12-30-woody"]);
 /* v86: until this player registers a recovery email, keep reminding
    them in the bell (owner: «تا زمانی که کسی ایمیلش رو داخل اکانتش
    ثبت نکرده شما اون یه اعلان بهش میدی»). The entry itself stays
    until the email exists; only the badge clears once seen. */
 if(typeof recoveryMissing==="function"&&recoveryMissing())
  n.push(["📧 ایمیل بازیابی رمز رو ثبت کن","هنوز برای حسابت ایمیل بازیابی ثبت نکردی. اگه یه روز رمزت یادت بره، پیام بازیابی فقط به ایمیلی میاد که از قبل ثبت کرده باشی؛ بدون ایمیل، حسابت ممکنه گم بشه.\nاز تنظیمات ← حساب کاربری ← «ایمیل بازیابی رمز» ایمیلت رو بذار؛ یه ایمیل تأیید هم به همون آدرس میاد. تا وقتی ثبتش نکنی، این اعلان اینجا می‌مونه 🔔","recovery-email:"+meId]);
 if(!me()){n.push(["🪖 هنوز حساب نداری؟","یه حساب بساز تا توی کاستوم‌ها ثبت‌نام کنی، درخواست مپ بدی و اسکواد و دوست پیدا کنی.","guest-register"]);return n}
 db.friendReqs.filter(r=>r.to===meId&&r.status==="pending").forEach(r=>n.push(["درخواست دوستی",db.users.find(u=>u.id===r.from)?.displayName||"بازیکن","friend-req:"+r.id]));
 db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId)).forEach(r=>n.push(["درخواست عضویت اسکواد",db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن","squad-req:"+r.id]));
 Object.keys(MODES).forEach(mode=>["console","pc"].forEach(g=>{const e=autoCustomNotif(mode,g);if(e)n.push(e)}));
 if(typeof matchReminderNotifs==="function")matchReminderNotifs().forEach(x=>n.push(x));
 /* The poll reaching 6 is only a request signal. Once registrations
    for that mode also reach 6, the single all-member accepted-custom
    announcement above replaces it, so members never get two
    notifications for the same accepted custom. */
 const pollMode={"Deathmatch":"deathmatch","Instate Battle Royale":"instate","Battle Royale":"battle","Sniper":"sniper"};
 Object.keys(pollMode).forEach(c=>{const mode=pollMode[c];
  if(pollAutoAccepted(c)&&!["console","pc"].some(g=>customAutoAccepted(mode,g)))
   n.push(["✅ درخواست کاستوم خودکار تأیید شد",`${c} به ۶ درخواست رسید و خودکار قبول شد؛ مدیر لازم نیست تأییدش کند.`,"poll-auto:"+c])});
 if(!nextAutoCustom()&&db.settings.start)n.push(["زمان تورنمنت",new Date(db.settings.start).toLocaleString("fa-IR"),"tournament:"+db.settings.start]);
 return n}
/* Seen state is per account and by stable id, so the welcome leaving
   after day one can never swallow the badge of a later notification,
   and a new account on the same phone still sees its own welcome. */
const notifId=n=>String(n[2]||(n[0]+"|"+n[1]));
const notifSeenKey=()=>"pubgNotifSeenIds:"+(meId||"guest");
function notifSeenIds(list){
 try{const raw=localStorage.getItem(notifSeenKey());
  if(raw)return new Set(JSON.parse(raw)||[]);
  /* Migrate the old count-based seen mark only when no welcome is
     showing; a first-day player must not inherit another account's
     seen count on a shared phone. */
  const oldCount=Number(localStorage.getItem("pubgNotifSeen")||0);
  if(oldCount>0&&!list.some(n=>String(n[2]||"").startsWith("welcome")))
   return new Set(list.slice(0,oldCount).map(notifId));
 }catch(e){}
 return new Set()}
function unseenNotifCount(list=notifs()){
 const seen=notifSeenIds(list);
 return list.filter(n=>!seen.has(notifId(n))).length}
function markNotifsSeen(list=notifs()){
 try{localStorage.setItem(notifSeenKey(),JSON.stringify(list.map(notifId)));
  localStorage.setItem("pubgNotifSeen",String(list.length))}catch(e){}
 syncTop()}
function showNotifs(){const list=notifs();
 /* One clear close button pinned at the bottom of the bell, below
    the (merged) welcome message — owner: «یک منوی بستن هم پایینش
    بزار». It replaces the generic panel close so there is exactly
    one «بستن» in the bell, always reachable while scrolling. */
 showPanel("<h2>🔔 اعلان‌ها</h2>"+(list.length?list.map(([t,d])=>`<div class="match"><b>${esc(t)}</b><p class="muted" style="white-space:pre-line">${esc(d)}</p></div>`).join(""):'<p class="muted">اعلان تازه‌ای نیست.</p>')
  +'<div style="position:sticky;bottom:-16px;padding:12px 0 16px;background:var(--card)"><button type="button" class="btn2" style="width:100%" onclick="closePanel()">بستن</button></div>',true);
 markNotifsSeen(list)}
/* Owner 2026-12-28: «چرا پیامش رو صفحه ظاهر نشد» — the merged
   welcome ALSO pops up on screen (not only inside the bell) during
   the first 24h after signup, once per browser session per account,
   so closing it does not nag on every render; reopening the site
   within the first day shows it again. The bell copy stays. */
let welcomePopupTimer=0;
function closeWelcomePopup(){$("#welcomePopup")?.remove()}
function maybeWelcomePopup(){
 if(welcomePopupTimer||$("#welcomePopup")||$("#advPanel"))return;
 const list=welcomeNotifs();if(!list.length)return;
 const key="pubgWelcomePopup:"+meId;
 try{if(sessionStorage.getItem(key))return}catch(e){}
 welcomePopupTimer=setTimeout(()=>{welcomePopupTimer=0;
  if($("#welcomePopup")||$("#advPanel"))return;
  const n=welcomeNotifs()[0];if(!n)return;
  try{sessionStorage.setItem(key,"1")}catch(e){}
  const o=document.createElement("div");o.id="welcomePopup";o.className="welcomeOverlay";
  o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",n[0]);
  /* Owner 2026-12-28: Creators credit at the very bottom of the popup. */
  o.innerHTML=`<div class="welcomeCard"><h2>${esc(n[0])}</h2><p style="white-space:pre-line">${esc(n[1])}</p><p class="muted small">🔔 این پیام تا یک روز اول ثبت‌نامت داخل زنگوله هم هست.</p><button type="button" class="btn welcomeClose" onclick="closeWelcomePopup()">بستن</button><p class="welcomeCreators" dir="ltr">Creators:Amirooo91&amp;Sassan4436</p></div>`;
  o.addEventListener("click",e=>{if(e.target===o)closeWelcomePopup()});
  document.body.appendChild(o);o.querySelector(".welcomeClose")?.focus()},600)}
/* Owner 2026-12-29, in two steps: first participants saw the bell
   message once on screen; then «یدونه اعلان هم برای اعضای سایت
   بفرست موقعی که کاستوم قبول شده». So EVERY signed-in member now
   gets that one announcement once on screen after entering the site,
   participant or not, with a close button. Seen state is per account
   in localStorage, keyed by mode+group+the moment the custom reached
   6, so map/time vote changes never re-pop it, while a later accepted
   custom pops once again. Guests do not get the member announcement.
   If phone notifications were already allowed and the Settings
   notification switch is on, the same single announcement also goes
   to the phone while the site/app is open; permission is never
   requested automatically. The bell copy stays for everyone. */
function allAcceptedCustomNotifs(){if(!me())return[];
 const out=[];
 Object.keys(MODES).forEach(mode=>["console","pc"].forEach(g=>{
  const e=autoCustomNotif(mode,g);if(!e)return;
  out.push({title:e[0],body:e[1],key:"auto-custom-popup:"+mode+":"+g+":"+(customThresholdAt(mode,g)||"accepted")})}));
 return out}
/* Backwards-compatible name for any older call site. */
function myAcceptedCustomNotifs(){return allAcceptedCustomNotifs()}
function customAnnouncementOn(){try{return localStorage.getItem("pubg-set-notif")!=="0"}catch(e){return true}}
function sendCustomAcceptedPhoneNotif(n){
 if(!customAnnouncementOn())return;
 try{if(typeof Notification!=="undefined"&&Notification.permission==="granted")
  new Notification(n.title,{body:n.body,icon:"art/hero.jpg",tag:n.key})}catch(e){}}
const customPopupSeenKey=()=>"pubgCustomAcceptedPopupSeen:"+(meId||"guest");
function customPopupSeen(){try{return new Set(JSON.parse(localStorage.getItem(customPopupSeenKey())||"[]"))}catch(e){return new Set()}}
let customPopupTimer=0;
function closeCustomAcceptedPopup(){$("#customAcceptedPopup")?.remove()}
function maybeCustomAcceptedPopup(){
 if(customPopupTimer||$("#customAcceptedPopup"))return;
 if(!me()||!customAnnouncementOn())return;
 const seen=customPopupSeen();
 if(!allAcceptedCustomNotifs().some(n=>!seen.has(n.key)))return;
 customPopupTimer=setTimeout(()=>{customPopupTimer=0;
  /* Never stack on the welcome popup or an open panel; retry
     shortly instead of marking anything seen. */
  if($("#customAcceptedPopup"))return;
  if($("#welcomePopup")||$("#advPanel")){maybeCustomAcceptedPopupRetry();return}
  if(!me()||!customAnnouncementOn())return;
  const seenNow=customPopupSeen();
  const list=allAcceptedCustomNotifs().filter(n=>!seenNow.has(n.key));
  if(!list.length)return;
  list.forEach(n=>{seenNow.add(n.key);sendCustomAcceptedPhoneNotif(n)});
  try{localStorage.setItem(customPopupSeenKey(),JSON.stringify([...seenNow]))}catch(e){}
  const o=document.createElement("div");o.id="customAcceptedPopup";o.className="welcomeOverlay";
  o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",list[0].title);
  o.innerHTML=`<div class="welcomeCard">${list.map(n=>`<h2>${esc(n.title)}</h2><p style="white-space:pre-line">${esc(n.body)}</p>`).join("")}<p class="muted small">🔔 این اعلان برای همه اعضای سایت فرستاده شده و داخل زنگوله هم هست.</p><button type="button" class="btn welcomeClose" onclick="closeCustomAcceptedPopup()">بستن</button></div>`;
  o.addEventListener("click",e=>{if(e.target===o)closeCustomAcceptedPopup()});
  document.body.appendChild(o);o.querySelector(".welcomeClose")?.focus()},900)}
function maybeCustomAcceptedPopupRetry(){
 if(customPopupTimer)return;
 customPopupTimer=setTimeout(()=>{customPopupTimer=0;maybeCustomAcceptedPopup()},1500)}
function toast(t){const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),3500)}
function showPanel(html,ownClose){closePanel();const p=document.createElement("div");p.className="panel";p.id="advPanel";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.innerHTML=html+(ownClose?"":'<p><button class="btn2" onclick="closePanel()">بستن</button></p>');document.body.appendChild(p);p.querySelector("button")?.focus()}
function closePanel(){$("#advPanel")?.remove()}
function globalSearch(q){q=q.trim().toLowerCase();if(!q)return closePanel();
 const us=db.users.filter(u=>(u.displayName+" "+u.platform+" "+(u.pubgId||"")).toLowerCase().includes(q));
 const sq=db.squads.filter(s=>s.name.toLowerCase().includes(q));const mp=MAPDATA.filter(m=>m[0].toLowerCase().includes(q));
 showPanel(`<h2>🔎 نتایج جستجو</h2><h3>بازیکنان</h3>${us.map(u=>`<div class="match row"><img class="avatar" src="${safeImg(u.photo)}" alt=""><span><b>${esc(u.displayName)}</b><br><span class="muted">${esc(u.platform)} · ${scoreOf(u.id)} ⭐</span></span>${me()&&u.id!==meId?`<button class="btn2" onclick="friendReq('${u.id}')">درخواست دوستی</button>`:""}</div>`).join("")||'<p class="muted">بازیکنی نیست.</p>'}
 <h3>اسکوادها</h3>${sq.map(s=>`<div class="match"><b>${esc(s.name)}</b> · ${s.members.length}/6 عضو</div>`).join("")||'<p class="muted">اسکوادی نیست.</p>'}
 <h3>مپ‌ها</h3>${mp.map(m=>`<div class="match"><b>${m[0]}</b> ${m[2]} — ${m[3]}</div>`).join("")||'<p class="muted">مپی نیست.</p>'}`)}
function newsHTML(){return `<section class="card" aria-label="آخرین خبرهای پابجی"><div class="row between"><h2>📰 آخرین خبرهای پابجی</h2><span class="pill">Console / PC</span></div>
 <p class="muted small">خبرهای تازه پابجی کنسول و PC، به فارسی و خلاصه؛ منبع اصلی: <a href="https://t.me/pubg_battlegrounds_cis" target="_blank" rel="noopener noreferrer">کانال تلگرام PUBG: BATTLEGROUNDS ↗</a></p>
 <div class="newsGrid" style="display:grid;gap:12px">${NEWS.map(([date,t,d,img,src])=>`<article class="newsCard" style="overflow:hidden;border:1px solid var(--line);border-radius:14px;background:var(--soft)"><img src="${img}" alt="" loading="lazy" style="width:100%;height:130px;object-fit:cover;display:block"><div style="padding:12px"><span class="pill">${date}</span><h3 style="margin:8px 0 4px">${t}</h3><p class="muted" style="margin:0 0 10px">${d}</p><a class="btn2" href="${src}" target="_blank" rel="noopener noreferrer">منبع خبر ↗</a></div></article>`).join("")}</div></section>`}
function bracketHTML(){const sq=[...db.squads];const pairs=[];for(let i=0;i<sq.length;i+=2)pairs.push([sq[i],sq[i+1]]);
 return `<section class="card" aria-label="براکت تورنمنت"><h2>🏆 براکت تورنمنت <span class="liveDot" aria-label="زنده"></span></h2>${pairs.length?`<div class="bracket">${pairs.map(([a,b],i)=>`<div><h3>مسابقه ${i+1}</h3><div class="match"><b>${esc(a.name)}</b><div class="vs">VS</div><b>${b?esc(b.name):"استراحت / منتظر حریف"}</b></div></div>`).join("")}</div>`:'<p class="muted">هنوز اسکوادی ثبت نشده؛ براکت بعد از ساخت اسکوادها خودکار ساخته می‌شود.</p>'}</section>`}
function liveBoardHTML(){const rows=db.users.filter(u=>groupOf(u)===platformFilter).sort((a,b)=>scoreOf(b.id)-scoreOf(a.id)).slice(0,5);
 return `<section class="card"><h2><span class="liveDot"></span> لیدربورد زنده ${platformFilter==="pc"?"PC":"کنسول"}</h2>${rows.map((u,i)=>`<div class="boardRow"><span>${["🥇","🥈","🥉","🎖️","🎖️"][i]} <b>${esc(u.displayName)}</b> <span class="muted small">${esc(u.platform)}</span></span><b>${scoreOf(u.id)} ⭐</b></div>`).join("")||'<p class="muted">هنوز امتیازی نیست.</p>'}</section>`}
const _home=home;home=function(){return _home()+liveBoardHTML()+bracketHTML()};
const _tour=tour;tour=function(){return bracketHTML()+_tour()};
const _board=board;board=function(){return liveBoardHTML()+_board()};
/* ===== PUBG hub: daily challenges (top-right) + community features =====
   Structure inspired by clan-site layouts (sticky menu, tabs, scannable
   cards, recruiting rows, stat cards) — original PUBG content, no prizes. */
const DAILY_POOL=[
["🎯","شکارچی هدشات","با هدشات دشمن‌ها را از پا دربیاور",5,"هدشات"],
["💥","ماشین کیل","در Deathmatch کیل بگیر",15,"کیل"],
["🍗","شام مرغی","یک مچ Battle Royale را اول شو (Winner Winner)",1,"برد"],
["🪂","فرود داغ","در یک نقطه شلوغ و معروف مپ فرود بیا و زنده بیرون بیا",2,"فرود"],
["📦","شکار ایردراپ","از ایردراپ (Air Drop) لوت بردار",1,"ایردراپ"],
["🤝","رفیق واقعی","هم‌تیمی ناک‌شده‌ات را ریوایو کن",3,"ریوایو"],
["🔭","تک‌تیرانداز","از فاصله دور با اسنایپر/DMR کیل بگیر",3,"کیل دور"],
["🚗","راننده جنگی","با وسیله نقلیه از زون فرار کن و به دایره امن برس",2,"بار"],
["💣","نارنجک‌باز","با نارنجک یا مولوتوف دشمن را ناک کن",2,"ناک"],
["🛡️","زنده‌ماندن","تا ۱۰ نفر آخر یک مچ Battle Royale زنده بمان",2,"مچ"],
["🔫","بدون اسکوپ","بدون اسکوپ (Iron Sight) کیل بگیر",4,"کیل"],
["🏚️","پاک‌سازی خانه","یک ساختمان را کامل پاک‌سازی کن",3,"ساختمان"],
["⚔️","دوئل نزدیک","با شات‌گان از نزدیک کیل بگیر",4,"کیل"],
["🧭","مپ‌خوان","در سه مپ مختلف بازی کن",3,"مپ"]];
const dailyDate=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function todaysChallenges(){let h=0;for(const c of dailyDate())h=(h*31+c.charCodeAt(0))>>>0;const idx=DAILY_POOL.map((_,i)=>i);
 for(let i=idx.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
 return idx.slice(0,3).map(i=>DAILY_POOL[i])}
const dailyStoreKey=()=>"pubgDaily:"+(meId||"guest")+":"+dailyDate();
function dailyProg(){try{return JSON.parse(localStorage.getItem(dailyStoreKey())||"{}")}catch(e){return{}}}
function dailyDoneCount(){const p=dailyProg();return todaysChallenges().filter((c,i)=>(p[i]||0)>=c[3]).length}
function dailyStreak(){try{return JSON.parse(localStorage.getItem("pubgDailyStreak:"+(meId||"guest"))||"{}").count||0}catch(e){return 0}}
function bumpDaily(i,d){const p=dailyProg(),c=todaysChallenges()[i];p[i]=Math.max(0,Math.min(c[3],(p[i]||0)+d));
 localStorage.setItem(dailyStoreKey(),JSON.stringify(p));
 if(dailyDoneCount()===3){const k="pubgDailyStreak:"+(meId||"guest");let s={};try{s=JSON.parse(localStorage.getItem(k)||"{}")}catch(e){}
  if(s.last!==dailyDate()){const y=new Date(Date.now()-864e5),yd=y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0");
   s={count:s.last===yd?(s.count||0)+1:1,last:dailyDate()};localStorage.setItem(k,JSON.stringify(s));toast("🍗 هر سه چالش امروز کامل شد!")}}
 syncDaily();showDaily()}
function dailyRows(){const p=dailyProg();return todaysChallenges().map((c,i)=>{const n=Math.min(p[i]||0,c[3]),done=n>=c[3];
 return `<div class="match dailyRow${done?" done":""}"><div class="row between"><b>${c[0]} ${c[1]} ${done?"✅":""}</b><span class="dailyCount">${n} / ${c[3]} ${c[4]}</span></div>
 <p class="muted small">${c[2]}</p><div class="pollBar"><div class="pollFill" style="width:${Math.round(n/c[3]*100)}%"></div></div>
 <div class="row" style="margin-top:10px"><button class="btn" onclick="bumpDaily(${i},1)" ${done?"disabled":""}>+۱ انجام شد</button>${n?`<button class="btn2" onclick="bumpDaily(${i},-1)">−۱</button>`:""}</div></div>`}).join("")}
function showDaily(){showPanel(`<h2>🎯 چالش‌ها پابجی</h2><p class="muted">سه چالش تازه هر روز؛ پیشرفتت همین‌جا روی گوشی‌ات ثبت می‌شود. بدون جایزه، فقط برای تفریح و رکورد شخصی. 🔥 روزهای پیاپی: <b>${dailyStreak()}</b></p>${dailyRows()}<p class="muted small">چالش‌های فردا نیمه‌شب عوض می‌شوند.</p>`)}
function dailyHTML(){return `<section class="card" aria-label="چالش‌ها"><div class="row between"><h2>🎯 چالش‌ها</h2><span class="pill">${dailyDoneCount()} از ۳ کامل · 🔥 ${dailyStreak()} روز پیاپی</span></div>${dailyRows()}<p class="muted small">بدون جایزه — فقط افتخار و رکورد شخصی.</p></section>`}
function syncDaily(){const b=$("#dailyBadge");if(!b)return;const left=3-dailyDoneCount();b.textContent=left;b.style.display=left?"flex":"none"}
const rankOf=s=>s>=500?["👑","Conqueror"]:s>=300?["💎","Ace"]:s>=180?["🏅","Crown"]:s>=100?["🥇","Diamond"]:s>=50?["🥈","Platinum"]:s>=20?["🥉","Gold"]:["🎖️","Silver"];
function lobbyHTML(){const open=db.squads.filter(s=>s.members.length<6).length;
 const fills=Object.entries(MODES).map(([k,m])=>{const cap=k==="battle"?Number(db.settings.battleCap||32):m.cap;
  const people=db.regs.filter(r=>r.mode===k).reduce((a,r)=>a+r.size,0);
  return `<div class="pollOpt"><div class="row between"><span>${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"} <b>${m.name}</b></span><span class="muted">${people} / ${cap} نفر</span></div><div class="capBar"><div class="capFill" style="width:${Math.min(100,cap?people/cap*100:0)}%"></div></div></div>`}).join("");
 return `<section class="card" aria-label="وضعیت لابی"><h2>🪖 وضعیت لابی تورنمنت</h2>
 <div class="lobbyGrid"><div class="lobbyStat"><b>${db.users.length}</b><span>بازیکن</span></div><div class="lobbyStat"><b>${db.squads.length}</b><span>اسکواد</span></div><div class="lobbyStat"><b>${open}</b><span>اسکواد با جای خالی</span></div><div class="lobbyStat"><b>${db.regs.length}</b><span>ثبت‌نام</span></div></div>
 ${fills}<p class="muted small">${(()=>{const p=nextAutoCustom(platformFilter);return p?`✅ ${esc(MODES[p.mode].name)} خودکار تأیید شد · مپ <b>${esc(p.map)}</b> · 📅 ${autoPlanDateText(p)} · 🕘 ${customTimeLabel(p.time)}`:"🗺️ مپ و ساعت را میوز با رأی‌گیری و قرعه‌کشی بین هم‌رأی‌ها خودکار انتخاب می‌کند؛ تاریخ فردای رسیدن کاستوم به ۶ نفر است."})()}</p></section>`}
function recruitingHTML(){const open=db.squads.filter(s=>s.members.length<6);
 return `<section class="card" aria-label="اسکوادهای در حال عضوگیری"><h2>🛡️ اسکوادهای در حال عضوگیری</h2>
 ${open.map(s=>`<div class="boardRow"><span class="row"><img class="avatar" style="width:44px;height:44px" src="${safeImg(s.logo)}" alt=""><span><b>${esc(s.name)}</b><br><span class="muted small">${s.members.length}/6 عضو · ${6-s.members.length} جای خالی</span></span></span>
 ${me()?(typeof squadJoinButtonHTML==="function"?squadJoinButtonHTML(s,"btn2"):`<button class="btn2" onclick="squadJoinReq('${s.id}')">درخواست عضویت</button>`):`<button class="btn2" onclick="go('auth')">ورود</button>`}</div>`).join("")||'<p class="muted">فعلاً اسکوادی جای خالی ندارد؛ اسکواد خودت را بساز.</p>'}
 <button class="btn2" onclick="go('squads')">همه اسکوادها</button></section>`}
function fraggersHTML(){const agg={};db.scores.filter(s=>s.approved).forEach(s=>{const a=agg[s.userId]||(agg[s.userId]={k:0,a:0});a.k+=s.kills;a.a+=s.assists});
 const top=(key,label,icon)=>Object.entries(agg).sort((x,y)=>y[1][key]-x[1][key]).slice(0,3)
  .map(([id,v],i)=>`<div class="boardRow"><span>${["🥇","🥈","🥉"][i]} <b>${esc(db.users.find(u=>u.id===id)?.displayName||"بازیکن")}</b></span><b>${icon} ${v[key]} ${label}</b></div>`).join("");
 const mp={};db.users.forEach(u=>{if(u.mapReq?.map)mp[u.mapReq.map]=(mp[u.mapReq.map]||0)+1});
 const pop=Object.entries(mp).sort((a,b)=>b[1]-a[1]).slice(0,5),max=pop[0]?.[1]||1;
 return `<section class="card" aria-label="آمار پابجی"><h2>🔥 آمار میدان نبرد</h2>
 <h3>💀 بیشترین کیل</h3>${top("k","کیل","💀")||'<p class="muted">هنوز نتیجه تاییدشده‌ای نیست.</p>'}
 <h3>🤝 بیشترین اسیست</h3>${top("a","اسیست","🤝")||'<p class="muted">هنوز نتیجه تاییدشده‌ای نیست.</p>'}
 <h3>🗺️ محبوب‌ترین مپ‌های درخواستی</h3>${pop.map(([m,n])=>`<div class="pollOpt"><div class="row between"><b>${esc(m)}</b><span class="muted">${n} درخواست</span></div><div class="pollBar"><div class="pollFill" style="width:${Math.round(n/max*100)}%"></div></div></div>`).join("")||'<p class="muted">هنوز درخواست مپی ثبت نشده.</p>'}</section>`}
const WEAPONS=["M416","AKM","Kar98k","AWM","S686","UMP45","Mini 14","Beryl M762","SCAR-L","DP-28","Groza","S12K","Vector","SLR"];
const ATTACH=["Compensator","Vertical Foregrip","Extended Mag","Suppressor","Cheek Pad","Bullet Loops","Tactical Stock"];
const SCOPES=["Red Dot","Holographic","2x","3x","4x","6x","8x"];
function spinLoadout(){const r=a=>a[Math.floor(Math.random()*a.length)],m=r(MAPDATA),e=$("#loadoutOut");if(!e)return;
 e.innerHTML=`<div class="loadoutGrid"><div class="lobbyStat"><b>🔫</b><span>${r(WEAPONS)} + ${r(WEAPONS)}</span></div>
 <div class="lobbyStat"><b>🔭</b><span>اسکوپ ${r(SCOPES)}</span></div><div class="lobbyStat"><b>🧩</b><span>${r(ATTACH)}</span></div>
 <div class="lobbyStat"><b>🪂</b><span>${m[0]} — ${esc(m[4].split("،")[0])}</span></div></div>`}
function loadoutHTML(){return `<section class="card" aria-label="لوداوت و نقطه فرود شانسی"><h2>🎲 لوداوت و فرود شانسی</h2>
 <p class="muted">نمی‌دونی کجا فرود بیای و چی برداری؟ بزن تا شانس تصمیم بگیره.</p><div id="loadoutOut"></div>
 <p style="margin-top:12px"><button class="btn" onclick="spinLoadout()">🎲 بچرخون</button></p></section>`}
function killfeedHTML(){const rows=db.scores.filter(s=>s.approved).slice(-6).reverse();
 return `<section class="card" aria-label="فید نتایج"><h2>📡 فید آخرین نتایج</h2>
 ${rows.map(x=>`<div class="boardRow"><span>💀 <b>${esc(db.users.find(u=>u.id===x.userId)?.displayName||"بازیکن")}</b> <span class="muted small">${x.kills} کیل · ${x.assists} اسیست · ${x.deaths} مرگ</span></span><b>${x.kills*10+x.assists*4-x.deaths*2+Number(x.rankPoints||0)} ⭐</b></div>`).join("")||'<p class="muted">هنوز نتیجه‌ای در فید نیست؛ اولین نفر باش.</p>'}</section>`}
const _home2=home;home=function(){return _home2()+dailyHTML()+lobbyHTML()+recruitingHTML()+loadoutHTML()+killfeedHTML()};
const _board2=board;board=function(){return _board2()+fraggersHTML()};
const _squads=squads;squads=function(){return recruitingHTML()+_squads()};
const _profile=profile;profile=function(){const u=me();if(!u)return _profile();const r=rankOf(scoreOf(u.id));
 return _profile()+`<section class="card"><h2>${r[0]} رنک من: ${r[1]}</h2><p class="muted">امتیاز فعلی: <b>${scoreOf(u.id)} ⭐</b> · چالش‌های امروز: <b>${dailyDoneCount()} از ۳</b> · 🔥 ${dailyStreak()} روز پیاپی</p><button class="btn" onclick="showDaily()">🎯 چالش‌ها</button></section>`};
function syncTop(){const b=$("#notifBadge");if(!b)return;const n=unseenNotifCount();b.textContent=n>9?"9+":n;b.style.display=n?"flex":"none"}
function syncTabs(){const bar=$("#tabbar");if(!bar)return;const btns=[...document.querySelectorAll("#nav button")];
 bar.innerHTML=btns.map(b=>{const v=b.dataset.view,on=b.classList.contains("on");const label=b.textContent.trim();
  return `<button class="tabBtn${on?" on":""}" data-view="${v}" ${on?'aria-current="page"':""} onclick="go('${v}')"><span class="ic">${b.querySelector(".ic")?.textContent||""}</span>${esc(label.replace(b.querySelector(".ic")?.textContent||"","").trim())}</button>`}).join("");
 bar.querySelector(".tabBtn.on")?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}
const _render=render;render=function(){_render();syncTop();syncTabs();syncDaily();maybeWelcomePopup();maybeCustomAcceptedPopup()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeWelcomePopup();closeCustomAcceptedPopup();closePanel()};if(e.key==="/"&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();$("#globalQ")?.focus()}});
let installEvt;addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;const b=$("#installBtn");if(b)b.style.display=""});
async function installApp(){if(installEvt){installEvt.prompt();await installEvt.userChoice;installEvt=null}else toast("از منوی مرورگر «افزودن به صفحه اصلی» را بزن")}
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

/* ===== MOCKUP EXACT (2026-12-28 image): layout/order ===== */
function goMaps(){go('home');setTimeout(()=>document.querySelector('.mapsStrip')?.scrollIntoView({behavior:'smooth'}),80)}
function syncTabs(){const bar=$("#tabbar");if(!bar)return;
 const items=[["home","🏠","خانه","go('home')"],["maps","🗺️","نقشه‌ها","goMaps()"],["tour","🎯","حالت‌ها","go('tour')"],["board","🏆","لیدربورد","go('board')"],["daily","◎","چالش‌ها","showDaily()"]];
 bar.innerHTML=items.map(([v,i,t,fn])=>`<button class="tabBtn${view===v?" on":""}" ${view===v?'aria-current="page"':""} onclick="${fn}"><span class="ic">${i}</span>${t}</button>`).join("")}
function syncMock(){const c=$("#platConsole"),pc=$("#platPc");if(c)c.classList.toggle("on",platformFilter==="console");if(pc)pc.classList.toggle("on",platformFilter==="pc");
 const e=$("#heroCdNum");if(e){const cd=countdown();e.textContent=cd.length===4?cd.map(x=>String(x[0]).padStart(2,"0")).join(" : "):"شروع شده 🎮"}}
const _renderMock=render;render=function(){_renderMock();syncMock()};
setInterval(()=>{if(!document.hidden)syncMock()},1000);
function dailyCards(){const p=dailyProg();return `<section class="mockSec" aria-label="چالش‌ها"><div class="mockHead"><h2>🔥 چالش‌ها <span class="todayTag">امروز</span></h2><button class="mockMore" onclick="showDaily()">مشاهده همه ‹</button></div>
 <div class="dailyCards">${todaysChallenges().map((c,i)=>{const n=Math.min(p[i]||0,c[3]),done=n>=c[3];
  return `<article class="dailyCard${done?" done":""}"><div class="dcIcon">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>
  <div class="pollBar"><div class="pollFill" style="width:${Math.round(n/c[3]*100)}%"></div></div>
  <div class="dcFoot"><span dir="ltr">${n} / ${c[3]}</span>${done?'<span class="doneTag">تکمیل شد</span>':`<button class="doneBtn" onclick="bumpDaily(${i},1)">+۱ انجام شد</button>`}</div></article>`}).join("")}</div></section>`}
function mapsStrip(){return `<section class="mockSec mapsStrip" aria-label="نقشه‌ها"><div class="mockHead"><h2>🗺️ نقشه‌ها</h2><button class="mockMore" onclick="go('tour')">همه نقشه‌ها ‹</button></div>
 <div class="mapsRow">${MAPDATA.map(([n,img,size])=>`<article class="mapMini" onclick="showMap('${n}')" title="نمایش بزرگ"><img src="${img}" alt="${n}" loading="lazy"><div><b dir="ltr">${n}</b><span>${size} کیلومتر</span></div></article>`).join("")}</div></section>`}
function modesMock(){return `<section class="mockSec" aria-label="حالت‌های بازی"><div class="mockHead"><h2>🎮 حالت‌های بازی</h2><button class="mockMore" onclick="go('tour')">جزئیات ‹</button></div>
 <div class="modesGrid">${Object.entries(MODES).map(([k,m],i)=>`<button class="modeMini ${i%2?"blue":"gold"}" onclick="go('tour')"><span class="mmName" dir="ltr">${m.name}</span><span class="mmDesc">${m.desc}<br>سولو · دوئو · اسکواد</span><span class="mmIcon">${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"}</span></button>`).join("")}
 <button class="modeMini blue" onclick="go('tour')"><span class="mmName" dir="ltr">Solo / Duo</span><span class="mmDesc">تک‌نفره و دونفره<br>انفرادی / دو نفره</span><span class="mmIcon">👥</span></button></div></section>`}
const _homeMock=home;home=function(){return dailyCards()+mapsStrip()+modesMock()+newsHTML()+liveBoardHTML()+
 `<section class="noPrize">🏆 <span>این تورنمنت <b>بدون جایزه</b> برگزار می‌شود؛ هدف: رقابت سالم، رتبه‌بندی و تجربه بهتر Console و PC.</span></section>`+_homeMock()};

render();
