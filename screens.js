/* Screens layer: reference-sheet titles/heads per view. Backend/spec untouched.
   No prizes, no UC, no fake players/scores — real data only. */
(function(){
const TITLES={home:["تورنمنت پابجی","کنسول و PC"],tour:["جزئیات تورنمنت",""],modes:["مپ‌ها و مودها",""],
maps:["مپ‌ها و مودها",""],register:["ثبت‌نام در تورنمنت",""],auth:["ثبت‌نام در تورنمنت",""],
board:["لیدربورد",""],friends:["دوستان",""],players:["دوستان",""],squads:["اسکواد",""],
challenges:["چالش‌های روزانه",""],profile:["پروفایل",""],results:["نتایج",""]};
const NAV5=[["home","🏠","خانه"],["board","🏆","لیدربورد"],["modes","🎮","بازی‌ها"],["friends","👥","دوستان"],["profile","⚙️","تنظیمات"]];
function esc2(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function head(t){return `<div class="screenHead"><button class="back" onclick="go('home')" aria-label="بازگشت">←</button><h2>${t}</h2><span class="sp"></span></div>`}
function seg(id,items){return `<div class="segTabs" role="tablist">${items.map((t,i)=>
 `<button class="${i===0?"on":""}" onclick="segPick(this,'${id}')">${t}</button>`).join("")}</div>`}
window.segPick=function(btn,id){btn.parentElement.querySelectorAll("button").forEach(b=>b.classList.remove("on"));btn.classList.add("on");
 const q=btn.textContent.trim();
 if(id==="friends"){document.querySelectorAll(".friendRow").forEach(r=>{
   const s=r.textContent;let show=true;
   if(q.includes("آنلاین"))show=/آنلاین|Online/.test(s)&&!/آفلاین|Offline/.test(s);
   if(q.includes("درخواست"))show=/درخواست|Accept|قبول/.test(s);
   r.style.display=show?"":"none"})}};
window.toggleSet=function(el,key){el.classList.toggle("on");try{localStorage.setItem("pubg-set-"+key,el.classList.contains("on")?"1":"0")}catch(e){}};
function setOn(key,def){try{const v=localStorage.getItem("pubg-set-"+key);return v===null?def:v==="1"}catch(e){return def}}
function settingsHTML(){const u=(typeof me==="function"&&me())||null;
 const row=(ic,t,ctl)=>`<div class="setRow"><span class="ic">${ic}</span><span>${t}</span><span class="sp"></span>${ctl}</div>`;
 const sw=(k,d)=>`<button class="switch${setOn(k,d)?" on":""}" onclick="toggleSet(this,'${k}')" aria-label="تغییر"></button>`;
 return `<section class="card" aria-label="تنظیمات"><div class="screenHead" style="margin-top:0"><h2>تنظیمات</h2></div>
 ${u?`<div class="setRow"><span class="ic">🪖</span><span><b dir="ltr">${esc2(u.displayName||u.name||"بازیکن")}</b><br><span class="muted small">${esc2(u.platform||"")}</span></span><span class="sp"></span>‹</div>`:""}
 ${row("👤","حساب کاربری",`<button class="btn2" onclick="go('${u?"profile":"auth"}')">${u?"پروفایل":"ورود"}</button>`)}
 ${row("🔔","اعلان‌ها",sw("notif",true))}
 ${row("🌙","حالت تاریک",sw("dark",true))}
 ${row("🌐","زبان برنامه",`<b>فارسی</b>`)}
 ${row("🎨","کیفیت تصویر",`<b>بالا</b>`)}
 ${row("🎧","پشتیبانی",`<button class="btn2" onclick="showNotifs&&showNotifs()">پیام‌ها</button>`)}
 ${row("ℹ️","درباره ما",`<span class="muted small">Pubg console · Console / PC</span>`)}
 ${u?`<button class="logoutBtn" onclick="logout()">خروج از حساب</button>`:""}</section>`}
function detailsHTML(){const s=(typeof db!=="undefined"&&db.settings)||{};
 const when=s.start?new Date(s.start):null;
 const date=when?when.toLocaleDateString("fa-IR"):"توسط مدیر";
 const time=when?when.toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"}):"—";
 return `<section class="card emblem" aria-label="جزئیات تورنمنت"><div class="wings">🪖</div>
 <h2>تورنمنت پابجی<br><span style="color:var(--gold)">کنسول و PC</span></h2>
 <div class="detailGrid"><div><span>نوع مسابقه</span><b>اسکواد</b></div>
 <div><span>ساعت شروع</span><b dir="ltr">${esc2(time)}</b></div>
 <div><span>تاریخ برگزاری</span><b>${esc2(date)}</b></div></div>
 <h3 style="color:var(--gold)">قوانین مسابقه</h3>
 <ul class="rules"><li>استفاده از سرور رسمی</li><li>عدم تقلب و استفاده از باگ</li>
 <li>حداکثر ۴ نفر در هر تیم</li><li>بدون جایزه — فقط رقابت و رتبه</li></ul>
 <button class="btn" style="width:100%" onclick="go(me()?'modes':'register')">ثبت‌نام در تورنمنت 👑</button></section>`}
function squadHead(){const u=(typeof me==="function"&&me())||null;
 const sq=u&&typeof db!=="undefined"?db.squads.find(s=>(s.members||[]).includes(u.id)):null;
 return `<section class="card emblem" aria-label="اسکواد"><div class="wings">🦅</div>
 <h2 dir="ltr">${esc2(sq?sq.name:"PUBG")}</h2><p class="muted">${sq?"اسکواد تو":"هنوز اسکوادی نداری — پایین بساز یا عضو شو"}</p>
 <div class="detailGrid" style="grid-template-columns:1fr 1fr">
 <div><span>اعضا</span><b>${sq?(sq.members||[]).length+"/4":"—"}</b></div>
 <div><span>وضعیت</span><b>${sq?((sq.members||[]).length>=4?"تکمیل":"در حال عضوگیری"):"—"}</b></div></div>
 ${sq?`<button class="btn" style="width:100%" onclick="document.querySelector('.sqCard')?.scrollIntoView({behavior:'smooth'})">مشاهده اعضا</button>`:""}
 <p class="muted small">توضیحات اسکواد<br>قدرت ما در اتحاد است.</p></section>`}
function profileHead(){const u=(typeof me==="function"&&me())||null;if(!u)return "";
 let m=0,w=0,kd="—",wr=0;
 if(typeof playerStats==="function"){try{const p=playerStats(u.id);m=p.matches??p.m??0;w=p.wins??p.w??0;kd=p.kd??"—";wr=m?Math.round(w/m*100):0}catch(e){}}
 return `<section class="card emblem" aria-label="پروفایل"><div class="wings">🪖</div>
 <h2 dir="ltr">${esc2(u.displayName||u.name||"بازیکن")}</h2><p class="muted">${esc2(u.platform||"Console / PC")} ⭐</p>
 <div class="detailGrid"><div><span>بازی</span><b>${m}</b></div><div><span>برد</span><b>${w}</b></div>
 <div><span>KD</span><b dir="ltr">${esc2(kd)}</b></div></div>
 <h3>آمار کلی</h3><div class="ringStats">
 <div class="ring"><div><b>${wr}%</b><span>برد</span></div></div>
 <div class="ring"><div><b>${m}</b><span>مچ</span></div></div>
 <div class="ring"><div><b>${w}</b><span>پیروزی</span></div></div></div></section>`}
function apply(){
 const v=(typeof view!=="undefined"?view:"home");
 document.body.dataset.view=v;
 const t=TITLES[v]||TITLES.home,ht=document.querySelector("#heroTitle");
 if(ht)ht.innerHTML=t[1]?`${t[0]}<span class="goldLine">${t[1]}</span>`:t[0];
 const hero=document.querySelector("#hero");if(hero)hero.classList.toggle("sub",v!=="home");
 /* bottom nav: 5 items like sheet */
 const nav=document.querySelector("#nav");
 if(nav){const map={tour:"modes",maps:"modes",players:"friends",auth:"profile",register:"modes",challenges:"home",results:"board",squads:"friends"};
  const cur=NAV5.some(n=>n[0]===v)?v:(map[v]||"home");
  nav.innerHTML='<span id="navPill"></span>'+NAV5.map(([k,i,fa])=>
   `<button data-view="${k}" class="${cur===k?"on":""}" onclick="go('${k==="profile"&&!(typeof me==="function"&&me())?"auth":k}')"><span class="ic">${i}</span>${fa}</button>`).join("");
  if(typeof moveNavPill==="function")requestAnimationFrame(moveNavPill)}
 const app=document.querySelector("#app");if(!app||app.dataset.screen===v+app.innerHTML.length)return;
 let pre="";
 if(v==="modes"||v==="tour")pre=head("جزئیات تورنمنت")+detailsHTML()+seg("mapsmodes",["مپ‌ها","مودها"]);
 else if(v==="maps")pre=head("مپ‌ها و مودها")+seg("mapsmodes",["مپ‌ها","مودها"]);
 else if(v==="board")pre=head("لیدربورد")+seg("board",["عمومی","هفتگی","ماهانه"]);
 else if(v==="friends"||v==="players")pre=head("دوستان")+seg("friends",["دوستان من","درخواست‌ها","آنلاین‌ها"]);
 else if(v==="squads")pre=head("اسکواد")+squadHead();
 else if(v==="challenges")pre=head("چالش‌های روزانه");
 else if(v==="register"||v==="auth")pre=head("ثبت‌نام در تورنمنت")+`<div class="trophyBig">🏆</div><p style="text-align:center" class="muted">برای ثبت‌نام اطلاعات خود را وارد کنید</p>`;
 else if(v==="profile")pre=head("پروفایل")+profileHead();
 else if(v==="results")pre=head("نتایج");
 if(pre)app.innerHTML=pre+app.innerHTML;
 if(v==="profile")app.innerHTML+=settingsHTML();
 if(v==="home"&&typeof dailyDoneCount==="function"){
  const b=document.querySelector("#dailyBadge");if(b){const left=Math.max(0,3-dailyDoneCount());b.textContent=left;b.style.display=left?"":"none"}}
 app.dataset.screen=v+app.innerHTML.length;
}
const _render=render;render=function(){_render();apply()};
apply();
})();
