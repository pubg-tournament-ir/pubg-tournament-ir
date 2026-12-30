/* Patch for exact.js (live v157 -> v158): replace ownerSongsHTML() with the
   code below (ownerSongsHTML + helpers). Upload songs.js as a NEW file in
   the repo root; it is lazy-loaded only when the music panel renders, so
   index.html needs no new script tag. Bump SITE_VERSION, all ?v=
   cache-busts, version.json and sw.js cache to v158 together.
   songs.js defines:
     window.ALL_OLD_SONGS = [[title, singerFa, appleMusicUrl, "Apple Music",
                               previewUrl, mood], ...]
   mood is "شاد" | "غمگین" | "معمولی" (guessed from the title).
   User picks mood(s) شاد/غمگین and MULTIPLE singers, then ▶️ پلی plays a
   shuffled queue of the official 30-second Apple previews in-site; each row
   also links out to the full song on Apple Music. Nothing is hosted.
*/
let songPick={moods:new Set(),singers:new Set(),queue:[],idx:-1,audio:null};
function allSongsMerged(){
 const seen=new Set(),all=[];
 OWNER_SONGS.map(([t,s,u,src])=>[t,s,u,src,"","معمولی"])
  .concat(window.ALL_OLD_SONGS||[]).forEach(r=>{
   const k=r[1]+"|"+String(r[0]).toLowerCase().trim();
   if(seen.has(k))return;seen.add(k);all.push(r)});
 return all}
const OLD_SINGERS=["سیاوش قمیشی","ابی","معین","هایده","داریوش","گوگوش","مهستی","ستار","عارف","ویگن","حمیرا","لیلا فروهر","شهرام شب‌پره","اندی","منصور","حبیب","فرامرز اصلانی","فریدون فروغی","فرهاد مهراد","الهه","دلکش","مرضیه","پوران","بنان","عهدیه","رامش","محمد نوری","مازیار","شهره","حسن شماعی‌زاده","داود بهبودی","ناصر عبداللهی"];
function loadOldSongs(){
 if(window.ALL_OLD_SONGS||window.__songsLoading)return;
 window.__songsLoading=1;
 const sc=document.createElement("script");sc.src="songs.js?v=158";
 sc.onload=()=>{window.__allSongs=allSongsMerged();
  const sm=document.getElementById("ownerSongsSummary");
  if(sm)sm.textContent="🎶 آهنگ‌های خواننده‌های قدیمی ("+window.__allSongs.length+" آهنگ)";
  refreshPickedSongs()};
 document.head.appendChild(sc)}
function ownerSongsHTML(){
 loadOldSongs();
 const all=allSongsMerged();window.__allSongs=all;
 const singers=OLD_SINGERS;
 return `<details class="ownerSongs">
  <summary id="ownerSongsSummary">🎶 آهنگ‌های خواننده‌های قدیمی (${window.ALL_OLD_SONGS?all.length+" آهنگ":"در حال بارگذاری…"})</summary>
  <p class="muted small">فقط داخل چت ۶ نفره اسکواد. سبک و خواننده‌ها رو انتخاب کن، بعد پلی بزن. لینک‌ها رسمی Apple Music هستن و هیچ آهنگی روی سایت هاست نشده.</p>
  <h5>🎭 سبک</h5>
  <div class="chips">${["شاد","غمگین","معمولی"].map(m=>
   `<button type="button" class="chip ${songPick.moods.has(m)?"sel":""}"
     onclick="toggleSongMood('${m}')">${m==="شاد"?"😄":m==="غمگین"?"😢":"🎵"} ${m}</button>`).join("")}</div>
  <h5>🎤 خواننده‌ها (چندتا می‌تونی انتخاب کنی)</h5>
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
