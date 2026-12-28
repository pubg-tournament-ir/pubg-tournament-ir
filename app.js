const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TDM=["Palace","Market","Mountain","Docks","Paradise Resort","Boardwalk","Pillar Compound","Liana","Warehouse","Camp Bravo","Train Station","Arena","Ruins","Boatyard","Shooting Range"];
const MAIN=["Erangel","Miramar","Sanhok","Vikendi","Karakin","Paramo","Taego","Deston","Rondo","Haven"];
const MODES={deathmatch:{name:"Deathmatch",cap:16,desc:"۸ در برابر ۸ — مجموع ۱۶ نفر",maps:TDM},instate:{name:"Instate Battle Royale",cap:32,desc:"۴ در برابر ۴ — مجموع ۳۲ نفر",maps:MAIN},battle:{name:"Battle Royale",cap:32,desc:"۴ در برابر ۴ — ظرفیت ۳۲ یا ۶۴ به انتخاب مدیر",maps:MAIN}};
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
const MODEIMG={deathmatch:"art/mode-deathmatch.jpg",instate:"art/mode-instate.jpg",battle:"art/mode-battle.jpg"};
let db=JSON.parse(localStorage.getItem("pubgTournamentDB")||"null")||{users:[],regs:[],votes:{},squads:[],friendReqs:[],squadReqs:[],teamFinder:[],scores:[],settings:{start:"",map:"",battleCap:32}};
let meId=localStorage.getItem("pubgMe")||"", view="home", platformFilter="console";
const me=()=>db.users.find(u=>u.id===meId), save=()=>localStorage.setItem("pubgTournamentDB",JSON.stringify(db));
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
$("#backendBadge").textContent=(window.PUBG_CONFIG?.supabaseUrl?"بک‌اند مشترک فعال":"نسخه محلی — بک‌اند مشترک هنوز وصل نشده");
function nav(){const items=[["home","🏠","خانه"],["tour","🏆","تورنمنت"],["register","📝","ثبت‌نام"],["board","🥇","لیدربورد"],["players","👥","بازیکنان"],["squads","🛡️","اسکوادها"],["results","📊","نتایج"],[me()?"profile":"auth",me()?"👤":"🔐",me()?"پروفایل":"ورود"]];$("#nav").innerHTML='<span id="navPill"></span>'+items.map(([v,i,t])=>`<button data-view="${v}" class="${view===v||(view==="register"&&v==="register")?"on":""}" onclick="go('${v}')"><span class="ic">${i}</span>${t}</button>`).join("");requestAnimationFrame(moveNavPill);const hs=$("#heroStats");if(hs)hs.innerHTML=[["بازیکن",db.users.length],["اسکواد",db.squads.length],["ثبت‌نام",db.regs.length],["مچ ثبت‌شده",db.scores.length]].map(([t,n])=>`<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("")}
function moveNavPill(){const pill=$("#navPill"),btn=document.querySelector("#nav button.on");if(!pill||!btn)return;pill.style.left=btn.offsetLeft+"px";pill.style.width=btn.offsetWidth+"px"}
addEventListener("resize",moveNavPill);
function go(v){view=v;render();const a=$("#app");a.classList.remove("pageIn");void a.offsetWidth;a.classList.add("pageIn");scrollTo({top:0,behavior:"smooth"})}
function pollHTML(){const opts=["Deathmatch","Instate Battle Royale","Battle Royale"],icons={"Deathmatch":"💥","Instate Battle Royale":"⚔️","Battle Royale":"🪂"},vals=Object.values(db.votes),total=vals.length;return `<section class="card"><h2>نظرسنجی: کاستوم بعدی چی باشه؟</h2>${opts.map(o=>{const n=vals.filter(x=>x===o).length,p=total?Math.round(n/total*100):0;return `<div class="pollOpt"><div class="row between"><button class="btn2 ${me()&&db.votes[meId]===o?"sel":""}" onclick="vote('${o}')">${icons[o]} ${o}${me()&&db.votes[meId]===o?" ✓":""}</button><span><b>${n}</b> رأی · <b>${p}%</b></span></div><div class="pollBar"><div class="pollFill" style="width:${p}%"></div></div></div>`}).join("")}<p class="muted">مجموع رأی‌ها: ${total} · برای رأی دادن وارد حسابت شو.</p></section>`}
function vote(o){if(!me())return go("auth");db.votes[meId]=o;save();render()}
function countdown(){if(!db.settings.start)return [["--","روز"],["--","ساعت"],["--","دقیقه"],["--","ثانیه"]];let d=new Date(db.settings.start)-Date.now();if(d<0)return [["🎮","شروع شده"]];let s=Math.floor(d/1000);return [[Math.floor(s/86400),"روز"],[Math.floor(s%86400/3600),"ساعت"],[Math.floor(s%3600/60),"دقیقه"],[s%60,"ثانیه"]]}
function countdownHTML(){return `<div class="cdGrid">${countdown().map(([n,t])=>`<div class="cdBox"><b>${n}</b><span>${t}</span></div>`).join("")}</div>`}
function home(){return `${pollHTML()}
<section class="card"><h2>کنسول یا PC؟</h2><div class="seg" style="margin:0"><button class="${platformFilter==="console"?"btn":"btn2"}" onclick="platformFilter='console';render()">🎮 کنسول</button><button class="${platformFilter==="pc"?"btn":"btn2"}" onclick="platformFilter='pc';render()">🖥️ PC</button></div><p class="muted small">بخش کنسول و PC کاملاً جدا هستن؛ لیدربورد و ثبت‌نام هر کدوم جدا حساب می‌شه.</p></section>
<section class="card"><h2>شمارش معکوس شروع تورنمنت</h2><div id="cd">${countdownHTML()}</div><p class="muted">🗺️ مپ انتخابی مدیر: <b>${esc(db.settings.map||"هنوز انتخاب نشده")}</b></p><button class="btn" onclick="go('tour')">ثبت‌نام در تورنمنت</button></section>
<section class="card"><h2>مودهای مسابقه</h2><div class="grid">${Object.entries(MODES).map(([k,m])=>`<div class="card modeCard" style="margin:0"><div class="modeHead" style="background-image:linear-gradient(180deg,#0000,#000d),url(${MODEIMG[k]})"><h2>${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"} ${m.name}</h2><span class="cap">${m.desc}</span></div><div class="modeBody"><p class="muted">${m.maps.length} مپ قابل درخواست · سولو، دوئو یا اسکواد</p><div id="cd-${k}">${countdownHTML()}</div><p style="margin:12px 0 0"><button class="btn" onclick="go('tour')">شرکت در ${m.name}</button></p></div></div>`).join("")}</div></section>
<section class="card"><h2>مپ‌ها</h2><div class="mapGrid">${MAPDATA.map(([n,img,size,desc,famous])=>`<div class="card mapCard"><img src="${img}" alt="${n}" loading="lazy"><div class="mapBody"><h3>${n} <span class="sizeTag">${size}</span></h3><p class="muted small" style="margin:4px 0">${desc}</p><p class="small" style="margin:4px 0">📍 ${famous}</p><div class="mapBtns"><button class="btn2" onclick="quickReg(1)">سولو</button><button class="btn2" onclick="quickReg(2)">دو نفره</button><button class="btn2" onclick="quickReg(4)">اسکواد</button></div></div></div>`).join("")}</div></section>
<section class="card"><h2>چطور شرکت کنم؟</h2><p class="row"><span class="stepNum">۱</span><b>حساب بساز</b></p>${me()?"":'<button class="btn" onclick="go(\'auth\')">ثبت‌نام / ورود</button>'}
<p class="muted">📸 عکس نتیجه اختیاری است، ولی حتماً تلاش کنید بفرستید تا امتیازها دقیق ثبت بشن. کیل و اسیست را خودتان بنویسید.</p></section>
<section class="card"><h2>جدول امتیازدهی</h2><table class="score"><tr><th>عمل</th><th style="text-align:left">امتیاز</th></tr><tr><td>هر کیل</td><td>+۱۰</td></tr><tr><td>هر اسیست</td><td>+۴</td></tr><tr><td>هر مرگ</td><td>‎-۲</td></tr><tr><td>رتبه ۱</td><td>+۵۰</td></tr><tr><td>رتبه ۲</td><td>+۳۵</td></tr><tr><td>رتبه ۳</td><td>+۲۵</td></tr><tr><td>رتبه ۴ تا ۱۰</td><td>+۱۵</td></tr><tr><td>رتبه ۱۱ به بعد</td><td>+۵</td></tr></table></section>
<section class="card"><h2>صدر جدول</h2>${[...db.users].sort((a,b)=>scoreOf(b.id)-scoreOf(a.id)).slice(0,3).map((u,i)=>`<div class="boardRow"><span>${["🥇","🥈","🥉"][i]} <b>${esc(u.displayName)}</b></span><b>${scoreOf(u.id)} ⭐</b></div>`).join("")||'<p class="muted">هنوز امتیازی ثبت نشده.</p>'}<button class="btn2" onclick="go('board')">دیدن لیدربورد کامل</button></section>`}
function quickReg(size){if(!me())return go("auth");go("tour")}
function tour(){const cap=m=>m==="battle"?Number(db.settings.battleCap||32):MODES[m].cap;return `${pollHTML()}<div class="seg"><button class="${platformFilter==="console"?"btn":"btn2"}" onclick="platformFilter='console';render()">🎮 کنسول</button><button class="${platformFilter==="pc"?"btn":"btn2"}" onclick="platformFilter='pc';render()">🖥️ PC</button></div>
<div class="grid">${Object.entries(MODES).map(([k,m])=>{const regs=db.regs.filter(r=>r.mode===k&&r.platformGroup===platformFilter),people=regs.reduce((a,r)=>a+r.size,0);return `<section class="card modeCard mode-${k}"><div class="modeHead" style="background-image:linear-gradient(180deg,#0000,#000d),url(${MODEIMG[k]})"><h2>${k==="deathmatch"?"💥":k==="instate"?"⚔️":"🪂"} ${m.name}</h2><span class="cap">${m.desc}</span></div><div class="modeBody"><p>ثبت‌شده: <b>${people}</b> از <b>${cap(k)}</b> نفر</p><div class="capBar"><div class="capFill" style="width:${Math.min(100,cap(k)?people/cap(k)*100:0)}%"></div></div>
<label>تعداد نفر</label><select id="size-${k}"><option value="1">سولو</option><option value="2">دوئو</option><option value="4">اسکواد</option></select>
<details><summary>انتخاب مپ و ثبت درخواست</summary><p class="small muted">هر بازیکن فقط یک درخواست مپ در همه مودها دارد؛ انتخاب دوباره همان مپ یعنی پس گرفتن درخواست.</p><div class="mapChips">${m.maps.map(mp=>`<button class="btn2 mapbtn ${me()?.mapReq?.map===mp&&me()?.mapReq?.mode===k?"sel":""}" onclick="mapReq('${k}','${mp}')">🗺️ ${mp}${me()?.mapReq?.map===mp&&me()?.mapReq?.mode===k?" ✓":""}</button>`).join("")}</div></details>
<p><button class="btn" ${people>=cap(k)?"disabled":""} onclick="registerMode('${k}')">ثبت‌نام در ${m.name}</button></p>
<p class="small muted">👥 ${regs.map(r=>esc(db.users.find(u=>u.id===r.userId)?.displayName||"بازیکن")+" ("+r.size+")").join("، ")||"هنوز کسی ثبت‌نام نکرده"}</p></div></section>`}).join("")}</div>
<section class="card"><h3>اندازه مپ‌های اصلی</h3><p class="muted">Erangel: 8×8 · Miramar: 8×8 · Sanhok: 4×4 · Vikendi: 6×6 · Karakin: 2×2 · Paramo: 3×3 · Taego: 8×8 · Deston: 8×8 · Rondo: 8×8 · Haven: 1×1</p></section>`}
function mapReq(mode,map){if(!me())return go("auth");me().mapReq=(me().mapReq?.mode===mode&&me().mapReq?.map===map)?null:{mode,map};save();render()}
function registerMode(mode){if(!me())return go("auth");const size=Number($("#size-"+mode).value);if(db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===platformFilter))return alert("قبلاً در این مود ثبت‌نام کردی");db.regs.push({id:uid(),userId:meId,mode,platformGroup:platformFilter,size,at:Date.now()});save();render()}
function scoreOf(id){return db.scores.filter(s=>s.userId===id&&s.approved).reduce((a,s)=>a+s.kills*10+s.assists*4-s.deaths*2+Number(s.rankPoints||0),0)}
function board(){const rows=[...db.users].sort((a,b)=>scoreOf(b.id)-scoreOf(a.id));return `<section class="card"><h2>لیدربورد</h2>${rows.length?rows.map((u,i)=>`<div class="boardRow ${i===0?"top1":""}"><span class="row"><span class="medal">${["🥇","🥈","🥉"][i]||"🎖️"}</span><img class="avatar" style="width:44px;height:44px" src="${u.photo||"bg.webp"}"><span><b>${esc(u.displayName)}</b><br><span class="muted small">${esc(u.platform)}</span></span></span><span class="rankNum">${scoreOf(u.id)} ⭐</span></div>`).join(""):'<p class="muted">هنوز امتیازی ثبت نشده.</p>'}</section>
${me()?`<section class="card"><h2>ثبت نتیجه خودم</h2><label>کیل</label><input id="kills" type="number" min="0" value="0"><label>اسیست</label><input id="assists" type="number" min="0" value="0"><label>مرگ</label><input id="deaths" type="number" min="0" value="0"><label>امتیاز رتبه</label><input id="rankPoints" type="number" value="0"><label>عکس نتیجه (اختیاری، ولی حتماً بفرستید)</label><input id="shot" type="file" accept="image/*"><button class="btn" onclick="submitScore()">ارسال برای مدیر</button></section>`:""}`}
function submitScore(){const f=$("#shot").files[0],add=photo=>{db.scores.push({id:uid(),userId:meId,kills:+$("#kills").value||0,assists:+$("#assists").value||0,deaths:+$("#deaths").value||0,rankPoints:+$("#rankPoints").value||0,photo:photo||"",approved:false});save();alert("برای مدیر ارسال شد");render()};if(f){const r=new FileReader;r.onload=()=>add(r.result);r.readAsDataURL(f)}else add("")}
function players(){return `<section class="card"><h2>بازیکنان</h2><input id="q" placeholder="جستجوی اسم نمایشی / اسم بازی" oninput="renderPlayers()"><div id="plist"></div></section>`}
function renderPlayers(){const q=($("#q")?.value||"").toLowerCase();$("#plist").innerHTML=db.users.filter(u=>u.displayName.toLowerCase().includes(q)).map(u=>`<div class="row between card"><span class="row"><img class="avatar" src="${u.photo||"bg.webp"}"><span><b>${esc(u.displayName)}</b><br><span class="muted">${esc(u.platform)} · امتیاز ${scoreOf(u.id)}</span></span></span>${me()&&u.id!==meId?`<button class="btn2" onclick="friendReq('${u.id}')">درخواست دوستی</button>`:""}</div>`).join("")||'<p class="muted">بازیکنی پیدا نشد.</p>'}
function friendReq(to){if(db.friendReqs.some(r=>r.from===meId&&r.to===to&&r.status==="pending"))return alert("درخواست قبلاً ارسال شده");db.friendReqs.push({id:uid(),from:meId,to,status:"pending"});save();alert("درخواست دوستی ارسال شد")}
function squads(){return `<section class="card"><h2>اسکوادها</h2>${db.squads.map(s=>`<div class="card"><div class="row"><img class="avatar" src="${s.logo||"bg.webp"}"><span><b>${esc(s.name)}</b><br><span class="muted">${s.members.length}/4 عضو · کد گروه: ${esc(s.code)}</span></span></div><p class="small">${s.members.map(id=>esc(db.users.find(u=>u.id===id)?.displayName||"")).join("، ")}</p>${me()&&!s.members.includes(meId)?`<button class="btn2" ${s.members.length>=4?"disabled":""} onclick="squadJoinReq('${s.id}')">درخواست عضویت</button>`:""}</div>`).join("")||'<p class="muted">هنوز اسکوادی ساخته نشده.</p>'}</section>
${me()?`<section class="card"><h2>ساخت اسکواد خودم</h2><input id="sqName" placeholder="اسم اسکواد"><label>لوگو/عکس اسکواد</label><input id="sqLogo" type="file" accept="image/*"><button class="btn" onclick="createSquad()">ساخت اسکواد</button>
<h3>عضویت با کد گروه</h3><input id="joinCode" placeholder="کد گروه"><button class="btn2" onclick="joinByCode()">عضویت با کد</button>
<h3>اسکواد نداری؟</h3><p class="muted">درخواست بده تا در تیم ناقصِ دارای جای خالی قرار بگیری.</p><button class="btn2" onclick="teamFind()">درخواست پیدا کردن تیم</button><p>${db.teamFinder.filter(t=>t.userId===meId).map(t=>"وضعیت درخواست تیم: "+esc(t.status)).join("")}</p></section>`:'<section class="card">برای ساخت اسکواد وارد شو.</section>'}`}
function createSquad(){const name=$("#sqName").value.trim();if(!name)return alert("اسم اسکواد را بنویس");const f=$("#sqLogo").files[0],add=logo=>{db.squads.push({id:uid(),name,logo:logo||"",leader:meId,members:[meId],code:Math.random().toString(36).slice(2,8).toUpperCase()});save();render()};if(f){const r=new FileReader;r.onload=()=>add(r.result);r.readAsDataURL(f)}else add("")}
function squadJoinReq(id){db.squadReqs.push({id:uid(),squadId:id,userId:meId,status:"pending"});save();alert("درخواست عضویت ارسال شد؛ رهبر/عضو اسکواد باید تأیید کند")}
function joinByCode(){const s=db.squads.find(x=>x.code===$("#joinCode").value.trim().toUpperCase());if(!s)return alert("کد پیدا نشد");if(s.members.length>=4)return alert("اسکواد پر است");if(!s.members.includes(meId))s.members.push(meId);save();render()}
function teamFind(){const s=db.squads.find(x=>x.members.length<4&&!x.members.includes(meId));db.teamFinder.push({id:uid(),userId:meId,status:s?"پیشنهاد تیم: "+s.name+" — منتظر تأیید":"در صف انتظار",squadId:s?.id||""});save();render()}
function auth(){return `<section class="card"><h2>ثبت‌نام</h2><p class="muted">بدون جیمیل و شماره؛ فقط یوزرنیم و رمز. یوزرنیم خصوصی و فقط برای ورود است؛ اسم نمایشی جدا و برای نمایش و جستجوست.</p>
<label>یوزرنیم ورود</label><input id="suUser" autocomplete="username"><label>رمز عبور</label><input id="suPass" type="password" autocomplete="new-password"><label>اسم نمایشی / اسم بازی</label><input id="suName"><label>پلتفرم</label><select id="suPlatform"><option>Xbox</option><option>PlayStation</option><option>PC</option></select><label>PUBG ID</label><input id="suPubg"><label>عکس پروفایل</label><input id="suPhoto" type="file" accept="image/*"><button class="btn" onclick="signup()">ساخت حساب</button></section>
<section class="card"><h2>ورود</h2><label>یوزرنیم</label><input id="liUser" autocomplete="username"><label>رمز عبور</label><input id="liPass" type="password" autocomplete="current-password"><button class="btn" onclick="login()">ورود</button><p id="authErr" class="err"></p></section>`}
async function signup(){const username=$("#suUser").value.trim(),displayName=$("#suName").value.trim();if(!username||!displayName||!$("#suPass").value)return alert("همه فیلدهای اصلی را کامل کن");if(db.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))return alert("این یوزرنیم قبلاً گرفته شده");const passHash=await sha(username.toLowerCase()+":"+$("#suPass").value),f=$("#suPhoto").files[0],add=photo=>{const u={id:uid(),username,passHash,displayName,platform:$("#suPlatform").value,pubgId:$("#suPubg").value.trim(),photo:photo||"",friends:[],mapReq:null};db.users.push(u);meId=u.id;localStorage.setItem("pubgMe",meId);save();go("profile")};if(f){const r=new FileReader;r.onload=()=>add(r.result);r.readAsDataURL(f)}else add("")}
async function login(){const username=$("#liUser").value.trim(),h=await sha(username.toLowerCase()+":"+$("#liPass").value),u=db.users.find(x=>x.username.toLowerCase()===username.toLowerCase()&&x.passHash===h);if(!u){$("#authErr").textContent="یوزرنیم یا رمز اشتباه است";return}meId=u.id;localStorage.setItem("pubgMe",meId);go("profile")}
function profile(){const u=me();if(!u)return auth();const incoming=db.friendReqs.filter(r=>r.to===meId&&r.status==="pending"),sqIncoming=db.squadReqs.filter(r=>r.status==="pending"&&db.squads.find(s=>s.id===r.squadId)?.members.includes(meId));
return `<section class="card"><div class="row"><img class="avatar" src="${u.photo||"bg.webp"}"><span><h2>${esc(u.displayName)}</h2><p class="muted">${esc(u.platform)} · PUBG ID: ${esc(u.pubgId||"-")} · امتیاز ${scoreOf(u.id)}</p></span></div>
<label>اسم نمایشی</label><input id="pName" value="${esc(u.displayName)}"><label>پلتفرم</label><select id="pPlatform">${["Xbox","PlayStation","PC"].map(p=>`<option ${u.platform===p?"selected":""}>${p}</option>`).join("")}</select><label>PUBG ID</label><input id="pPubg" value="${esc(u.pubgId||"")}"><label>عکس جدید</label><input id="pPhoto" type="file" accept="image/*"><button class="btn" onclick="saveProfile()">ذخیره پروفایل</button> <button class="btn2" onclick="logout()">خروج</button></section>
<section class="card"><h2>درخواست‌های دوستی</h2>${incoming.map(r=>`<div class="row between"><span>${esc(db.users.find(x=>x.id===r.from)?.displayName||"")}</span><span><button class="btn2" onclick="friendAnswer('${r.id}',true)">قبول</button> <button class="btn2" onclick="friendAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}<h3>دوستان من</h3><p>${(u.friends||[]).map(id=>esc(db.users.find(x=>x.id===id)?.displayName||"")).join("، ")||"هنوز دوستی نداری"}</p></section>
<section class="card"><h2>درخواست‌های عضویت اسکواد</h2>${sqIncoming.map(r=>`<div class="row between"><span>${esc(db.users.find(x=>x.id===r.userId)?.displayName||"")} → ${esc(db.squads.find(s=>s.id===r.squadId)?.name||"")}</span><span><button class="btn2" onclick="squadAnswer('${r.id}',true)">قبول</button> <button class="btn2" onclick="squadAnswer('${r.id}',false)">رد</button></span></div>`).join("")||'<p class="muted">درخواستی نیست.</p>'}</section>`}
function saveProfile(){const u=me(),f=$("#pPhoto").files[0],done=()=>{u.displayName=$("#pName").value.trim()||u.displayName;u.platform=$("#pPlatform").value;u.pubgId=$("#pPubg").value.trim();save();render()};if(f){const r=new FileReader;r.onload=()=>{u.photo=r.result;done()};r.readAsDataURL(f)}else done()}
function logout(){meId="";localStorage.removeItem("pubgMe");go("home")}
function friendAnswer(id,ok){const r=db.friendReqs.find(x=>x.id===id);r.status=ok?"accepted":"rejected";if(ok){me().friends=[...new Set([...(me().friends||[]),r.from])];const o=db.users.find(u=>u.id===r.from);o.friends=[...new Set([...(o.friends||[]),meId])]}save();render()}
function squadAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r.squadId);r.status=ok?"accepted":"rejected";if(ok&&s.members.length<4&&!s.members.includes(r.userId))s.members.push(r.userId);save();render()}

const HEROES={
 home:{t:"تورنمنت پابجی",s:"جامعه پابجی ایران؛ کنسول و PC جدا، رقابت دوستانه و بدون جایزه.",c:"🎮 رقابت دوستانه، بدون جایزه",k:"Xbox · PlayStation · PC",img:"art/hero.jpg",b2:["دیدن لیدربورد","board"],stats:1},
 tour:{t:"تورنمنت‌ها",s:"مودت رو انتخاب کن، مپ درخواست بده و سولو، دوئو یا اسکواد ثبت‌نام کن.",c:"🏆 Deathmatch · Instate · Battle Royale",k:"TOURNAMENTS",img:"art/mode-battle.jpg",b2:["دیدن نتایج","results"],stats:0},
 register:{t:"ثبت‌نام",s:"بدون جیمیل و شماره؛ فقط یوزرنیم و رمز بساز و وارد شو.",c:"📝 ساخت حساب بازیکن",k:"REGISTER",img:"art/mode-instate.jpg",b2:["ورود به حساب","auth"],stats:0},
 board:{t:"لیدربورد",s:"برترین بازیکن‌های جامعه؛ امتیاز از کیل، اسیست و رتبه میاد.",c:"🥇 جدول برترین‌ها",k:"LEADERBOARD",img:"art/mode-deathmatch.jpg",b2:["بازیکنان","players"],stats:0},
 players:{t:"بازیکنان",s:"بازیکن‌ها رو پیدا کن، درخواست دوستی بفرست و هم‌تیمی بگیر.",c:"👥 پیدا کردن هم‌تیمی",k:"PLAYERS",img:"maps/erangel.jpg",b2:["اسکوادها","squads"],stats:0},
 squads:{t:"اسکوادها",s:"اسکواد خودت رو بساز یا با کد گروه به یه تیم ملحق شو.",c:"🛡️ تیم‌های چهارنفره",k:"SQUADS",img:"maps/miramar.jpg",b2:["بازیکنان","players"],stats:0},
 results:{t:"نتایج",s:"کیل و اسیستت رو ثبت کن؛ عکس نتیجه رو هم بفرست تا امتیازت تایید بشه.",c:"📊 ثبت و تایید نتیجه",k:"RESULTS",img:"maps/sanhok.jpg",b2:["لیدربورد","board"],stats:0},
 auth:{t:"ورود",s:"خوش برگشتی؛ با یوزرنیم و رمزت وارد حساب شو.",c:"🔐 ورود بازیکن",k:"LOGIN",img:"maps/vikendi.jpg",b2:["ساخت حساب","register"],stats:0},
 profile:{t:"پروفایل من",s:"مشخصات، پلتفرم و آیدی پابجیت رو اینجا مدیریت کن.",c:"👤 حساب من",k:"MY PROFILE",img:"maps/taego.jpg",b2:["تورنمنت‌ها","tour"],stats:0}
};
function heroFor(v){const H=HEROES[v]||HEROES.home,hero=$("#hero");if(!hero)return;hero.classList.toggle("sub",v!=="home");hero.style.backgroundImage=`linear-gradient(180deg,#070b1033 20%,#070b10aa 68%,#070b10 100%),url(${H.img})`;$("#heroTitle").textContent=H.t;$("#heroSub").textContent=H.s;$("#heroChip").textContent=H.c;$("#heroKicker").textContent=H.k;const b2=$("#heroBtn2");if(b2){b2.textContent=H.b2[0];b2.onclick=()=>go(H.b2[1])}const hs=$("#heroStats");if(hs)hs.style.display=H.stats?"":"none";document.title=H.t+" | Pubg Tournament"}
function render(){nav();heroFor(view==="register"&&me()?"tour":view);const hj=$("#heroJoinBtn");if(hj)hj.style.display=(view==="home"||view==="tour")?"":"none";$("#app").innerHTML=view==="home"?home():view==="tour"?tour():view==="players"?players():view==="squads"?squads():view==="board"?board():view==="profile"?profile():view==="register"?(me()?tour():auth()):view==="results"?results():auth();if(view==="players")renderPlayers()}
render();setInterval(()=>{const e=$("#cd");if(e&&!document.hidden)e.innerHTML=countdownHTML()},1000);

function results(){const rows=db.scores.filter(x=>x.approved);return `<section class="card"><h2>نتایج</h2>${rows.length?rows.map(x=>`<div class="boardRow"><span><b>${esc(db.users.find(u=>u.id===x.userId)?.displayName||"بازیکن")}</b><br><span class="muted small">کیل ${x.kills} · اسیست ${x.assists} · مرگ ${x.deaths}</span></span><b>${x.kills*10+x.assists*4-x.deaths*2+Number(x.rankPoints||0)} ⭐</b></div>`).join(""):'<p class="muted">هنوز نتیجه‌ای ثبت نشده.</p>'}</section>`}

/* ===== Supabase shared backend (fallback: localStorage if offline/not set up) ===== */
let sb=null,sbReady=false;
try{if(window.supabase&&window.PUBG_CONFIG?.supabaseUrl)sb=window.supabase.createClient(window.PUBG_CONFIG.supabaseUrl,window.PUBG_CONFIG.supabaseAnonKey)}catch(e){sb=null}
const emailFor=u=>{u=u.trim().toLowerCase();return(/^[a-z0-9][a-z0-9._-]*$/.test(u)?u:"u"+[...new TextEncoder().encode(u)].map(b=>b.toString(16).padStart(2,"0")).join(""))+"@pubg-tournament-ir.local"};
const badge=ok=>{const b=$("#backendBadge");if(!b)return;if(ok){b.style.display="none"}else{b.style.display="";b.textContent="نسخه محلی — بک‌اند مشترک هنوز وصل نشده"}};
function readPhoto(file,cb){if(!file)return cb("");const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const c=document.createElement("canvas"),s=Math.min(1,512/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);cb(c.toDataURL("image/jpeg",.82))};img.onerror=()=>cb("");img.src=url}
async function pull(){if(!sb)return false;
 try{const q=async(t,c="*")=>{const{data,error}=await sb.from(t).select(c);if(error)throw error;return data};
 const settled=await Promise.allSettled([
  q("profiles","id,display_name,platform,pubg_id,photo_url,map_req"),q("registrations"),q("votes"),q("squads"),q("squad_members"),q("friend_requests"),q("squad_requests"),q("team_finder"),q("scores"),q("settings")]);
 if(settled[0].status!=="fulfilled")throw settled[0].reason;
 settled.forEach((r,i)=>{if(r.status==="rejected")console.warn("Supabase table unavailable",i,r.reason?.message||r.reason)});
 const[profiles,regs,votes,squads,members,freqs,sreqs,tf,scores,settings]=settled.map(r=>r.status==="fulfilled"?r.value:[]);
 const friends={};freqs.filter(r=>r.status==="accepted").forEach(r=>{(friends[r.from_user]??=[]).push(r.to_user);(friends[r.to_user]??=[]).push(r.from_user)});
 db={users:profiles.map(p=>({id:p.id,displayName:p.display_name,platform:p.platform,pubgId:p.pubg_id||"",photo:p.photo_url||"",friends:friends[p.id]||[],mapReq:p.map_req||null})),
 regs:regs.map(r=>({id:r.id,userId:r.user_id,mode:r.mode,platformGroup:r.platform_group,size:r.size})),
 votes:Object.fromEntries(votes.map(v=>[v.user_id,v.choice])),
 squads:squads.map(s=>({id:s.id,name:s.name,logo:s.logo_url||"",leader:s.leader,code:s.code,members:members.filter(m=>m.squad_id===s.id).map(m=>m.user_id)})),
 friendReqs:freqs.map(r=>({id:r.id,from:r.from_user,to:r.to_user,status:r.status})),
 squadReqs:sreqs.map(r=>({id:r.id,squadId:r.squad_id,userId:r.user_id,status:r.status})),
 teamFinder:tf.map(t=>({id:t.id,userId:t.user_id,status:t.status,squadId:t.squad_id||""})),
 scores:scores.map(s=>({id:s.id,userId:s.user_id,kills:s.kills,assists:s.assists,deaths:s.deaths,rankPoints:s.rank_points,photo:s.photo_url||"",approved:s.approved})),
 settings:settings[0]?{start:settings[0].start_at?settings[0].start_at.slice(0,16):"",map:settings[0].map||"",battleCap:settings[0].battle_cap}:{start:"",map:"",battleCap:32}};
 sbReady=true;badge(true);save();render();return true}catch(e){sbReady=false;badge(false);return false}}
async function sbInit(){if(!sb){badge(false);return}
 try{const{data}=await sb.auth.getSession();if(data.session){meId=data.session.user.id;localStorage.setItem("pubgMe",meId)}}catch(e){}
 await pull();setInterval(()=>{if(!document.hidden)pull()},20000)}
const needAuth=()=>{if(!me()){go("auth");return true}return false};
async function vote(o){if(needAuth())return;if(sbReady){const{error}=await sb.from("votes").upsert({user_id:meId,choice:o});if(!error)return pull()}db.votes[meId]=o;save();render()}
async function mapReq(mode,map){if(needAuth())return;const v=(me().mapReq?.mode===mode&&me().mapReq?.map===map)?null:{mode,map};
 if(sbReady){const{error}=await sb.from("profiles").update({map_req:v}).eq("id",meId);if(!error)return pull()}me().mapReq=v;save();render()}
async function registerMode(mode){if(needAuth())return;const size=Number($("#size-"+mode).value);
 if(db.regs.some(r=>r.userId===meId&&r.mode===mode&&r.platformGroup===platformFilter))return alert("قبلاً در این مود ثبت‌نام کردی");
 if(sbReady){const{error}=await sb.from("registrations").insert({user_id:meId,mode,platform_group:platformFilter,size});if(error)return alert("ثبت‌نام نشد: "+error.message);return pull()}
 db.regs.push({id:uid(),userId:meId,mode,platformGroup:platformFilter,size});save();render()}
function submitScore(){const row={kills:+$("#kills").value||0,assists:+$("#assists").value||0,deaths:+$("#deaths").value||0,rankPoints:+$("#rankPoints").value||0};
 readPhoto($("#shot").files[0],async photo=>{if(sbReady){const{error}=await sb.from("scores").insert({user_id:meId,kills:row.kills,assists:row.assists,deaths:row.deaths,rank_points:row.rankPoints,photo_url:photo,approved:false});if(error)return alert("ارسال نشد: "+error.message);alert("برای مدیر ارسال شد");return pull()}
 db.scores.push({id:uid(),userId:meId,...row,photo,approved:false});save();alert("برای مدیر ارسال شد");render()})}
async function friendReq(to){if(db.friendReqs.some(r=>r.from===meId&&r.to===to&&r.status==="pending"))return alert("درخواست قبلاً ارسال شده");
 if(sbReady){const{error}=await sb.from("friend_requests").upsert({from_user:meId,to_user:to,status:"pending"},{onConflict:"from_user,to_user"});if(error)return alert(error.message);alert("درخواست دوستی ارسال شد");return pull()}
 db.friendReqs.push({id:uid(),from:meId,to,status:"pending"});save();alert("درخواست دوستی ارسال شد")}
async function friendAnswer(id,ok){if(sbReady){const{error}=await sb.from("friend_requests").update({status:ok?"accepted":"rejected"}).eq("id",id);if(!error)return pull()}
 const r=db.friendReqs.find(x=>x.id===id);if(r){r.status=ok?"accepted":"rejected";save();render()}}
function createSquad(){const name=$("#sqName").value.trim();if(!name)return alert("اسم اسکواد را بنویس");
 readPhoto($("#sqLogo").files[0],async logo=>{const code=Math.random().toString(36).slice(2,8).toUpperCase();
 if(sbReady){const{data,error}=await sb.from("squads").insert({name,logo_url:logo,leader:meId,code}).select().single();if(error)return alert(error.message);
  await sb.from("squad_members").insert({squad_id:data.id,user_id:meId});return pull()}
 db.squads.push({id:uid(),name,logo,leader:meId,members:[meId],code});save();render()})}
async function squadJoinReq(id){if(sbReady){const{error}=await sb.from("squad_requests").upsert({squad_id:id,user_id:meId,status:"pending"},{onConflict:"squad_id,user_id"});if(error)return alert(error.message);alert("درخواست عضویت ارسال شد");return pull()}
 db.squadReqs.push({id:uid(),squadId:id,userId:meId,status:"pending"});save();alert("درخواست عضویت ارسال شد")}
async function joinByCode(){const s=db.squads.find(x=>x.code===$("#joinCode").value.trim().toUpperCase());if(!s)return alert("کد پیدا نشد");if(s.members.length>=4)return alert("اسکواد پر است");
 if(sbReady){const{error}=await sb.from("squad_members").insert({squad_id:s.id,user_id:meId});if(error)return alert(error.message);return pull()}
 if(!s.members.includes(meId))s.members.push(meId);save();render()}
async function teamFind(){const s=db.squads.find(x=>x.members.length<4&&!x.members.includes(meId)),status=s?"پیشنهاد تیم: "+s.name+" — منتظر تأیید":"در صف انتظار";
 if(sbReady){const{error}=await sb.from("team_finder").insert({user_id:meId,status,squad_id:s?.id||null});if(error)return alert(error.message);return pull()}
 db.teamFinder.push({id:uid(),userId:meId,status,squadId:s?.id||""});save();render()}
async function squadAnswer(id,ok){const r=db.squadReqs.find(x=>x.id===id),s=db.squads.find(x=>x.id===r?.squadId);
 if(sbReady){await sb.from("squad_requests").update({status:ok?"accepted":"rejected"}).eq("id",id);
  if(ok&&s&&s.members.length<4)await sb.from("squad_members").insert({squad_id:s.id,user_id:r.userId});return pull()}
 if(r){r.status=ok?"accepted":"rejected";if(ok&&s&&s.members.length<4&&!s.members.includes(r.userId))s.members.push(r.userId);save();render()}}
async function saveOwnProfile(row){let{error}=await sb.from("profiles").insert(row);
 if(error&&(error.code==="23505"||/duplicate|unique/i.test(error.message||""))){const{id,username,...rest}=row;({error}=await sb.from("profiles").update(rest).eq("id",id))}
 return error}
async function signup(){const username=$("#suUser").value.trim(),displayName=$("#suName").value.trim(),pass=$("#suPass").value;
 if(!username||!displayName||!pass)return alert("همه فیلدهای اصلی را کامل کن");
 readPhoto($("#suPhoto").files[0],async photo=>{
  if(sb){try{const pw=await sha(username.toLowerCase()+":"+pass);
   let{data,error}=await sb.auth.signUp({email:emailFor(username),password:pw});
   if(error&&/registered|exists/i.test(error.message))return alert("این یوزرنیم قبلاً گرفته شده");
   if(error)throw error;
   if(!data.session){const r=await sb.auth.signInWithPassword({email:emailFor(username),password:pw});data=r.data;if(r.error)throw r.error}
   const user=data.user||data.session?.user;if(!user)throw new Error("no user");
   const pe=await saveOwnProfile({id:user.id,username:username.toLowerCase(),display_name:displayName,platform:$("#suPlatform").value,pubg_id:$("#suPubg").value.trim(),photo_url:photo});
   if(pe)throw pe;meId=user.id;localStorage.setItem("pubgMe",meId);await pull();go("profile");return}catch(e){console.warn("Supabase signup fallback",e)}}
  if(db.users.some(u=>u.username?.toLowerCase()===username.toLowerCase()))return alert("این یوزرنیم قبلاً گرفته شده");
  const u={id:uid(),username,passHash:await sha(username.toLowerCase()+":"+pass),displayName,platform:$("#suPlatform").value,pubgId:$("#suPubg").value.trim(),photo,friends:[],mapReq:null};
  db.users.push(u);meId=u.id;localStorage.setItem("pubgMe",meId);save();badge(false);go("profile")})}
async function login(){const username=$("#liUser").value.trim(),pass=$("#liPass").value;
 if(sb){try{const pw=await sha(username.toLowerCase()+":"+pass);
  const{data,error}=await sb.auth.signInWithPassword({email:emailFor(username),password:pw});
  if(!error&&data.user){meId=data.user.id;localStorage.setItem("pubgMe",meId);
   if(await pull()){if(!me()){await saveOwnProfile({id:meId,username:username.toLowerCase(),display_name:username,platform:"Xbox"});await pull()}go("profile");return}}}catch(e){console.warn(e)}}
 const h=await sha(username.toLowerCase()+":"+pass),u=db.users.find(x=>x.username?.toLowerCase()===username.toLowerCase()&&x.passHash===h);
 if(!u){$("#authErr").textContent="یوزرنیم یا رمز اشتباه است";return}meId=u.id;localStorage.setItem("pubgMe",meId);go("profile")}
function saveProfile(){const u=me();readPhoto($("#pPhoto").files[0],async photo=>{
 const vals={display_name:$("#pName").value.trim()||u.displayName,platform:$("#pPlatform").value,pubg_id:$("#pPubg").value.trim(),...(photo?{photo_url:photo}:{})};
 if(sbReady){const{error}=await sb.from("profiles").update(vals).eq("id",meId);if(!error)return pull()}
 u.displayName=vals.display_name;u.platform=vals.platform;u.pubgId=vals.pubg_id;if(photo)u.photo=photo;save();render()})}
async function logout(){try{await sb?.auth.signOut()}catch(e){}meId="";localStorage.removeItem("pubgMe");go("home")}
sbInit();
