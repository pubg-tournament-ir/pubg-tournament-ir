// MuseKochoolooBot — Telegram bot for Pubg console (free, no server).
//
// Runs as a Supabase Edge Function with a Telegram webhook, so nothing
// has to stay online and nothing is bought. The bot token is NEVER in
// this file, in GitHub, or in the site: it lives only in Supabase
// Edge Function secrets (see README-TELEGRAM-BOT.md).
//
// Required secrets (Supabase Dashboard → Edge Functions → Secrets):
//   TELEGRAM_BOT_TOKEN       from BotFather (secret; never commit it)
//   TELEGRAM_WEBHOOK_SECRET  long random string you invent yourself;
//                            Telegram sends it back in a header and
//                            this function rejects anything without it
// Optional secrets:
//   TELEGRAM_ADMIN_CHAT_IDS  comma-separated numeric chat ids allowed
//                            to use /announce (send /id to the bot to
//                            learn your own id, then set this secret)
//   SITE_URL                 defaults to the live tournament site
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are injected by Supabase.
//
// Deploy notes:
//   * Function name must be exactly "telegram-bot".
//   * Turn OFF "Verify JWT" for this function: Telegram cannot send a
//     Supabase JWT. The webhook secret header is the authentication.
//   * Run supabase-telegram-bot.sql once in the SQL Editor first.
//   * After deploying + setting secrets, call the setup action once
//     (README-TELEGRAM-BOT.md) to register the webhook with Telegram.
//
// Endpoints (all POST):
//   (no query)              Telegram webhook updates
//   ?action=setup           header x-setup-secret = webhook secret;
//                           registers webhook + commands + description
//   ?action=check-customs   same header; announces newly accepted
//                           customs (reached 6) to subscribers, once
//
// Honest limit: this is a command/announcement bot for the site. It is
// not Muse itself and cannot chat like Muse; no AI API is wired in.

import { createClient } from "jsr:@supabase/supabase-js@2";

const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const WEBHOOK_SECRET = Deno.env.get("TELEGRAM_WEBHOOK_SECRET") || "";
const ADMIN_IDS = new Set(
  (Deno.env.get("TELEGRAM_ADMIN_CHAT_IDS") || "")
    .split(",").map((s) => s.trim()).filter(Boolean),
);
const SITE_URL = (Deno.env.get("SITE_URL") ||
  "https://pubg-tournament-ir.github.io/pubg-tournament-ir/")
  .replace(/\/?$/, "/");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";

const admin = createClient(
  SUPABASE_URL,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "",
  { auth: { persistSession: false } },
);

const MODES: Record<string, { name: string; cap: number; icon: string }> = {
  deathmatch: { name: "Deathmatch", cap: 16, icon: "💥" },
  instate: { name: "Instate Battle Royale", cap: 32, icon: "⚔️" },
  battle: { name: "Battle Royale", cap: 32, icon: "🪂" },
  sniper: { name: "Sniper · بهترین اسنایپر", cap: 16, icon: "🎯" },
};
const POLL_OPTIONS = [
  "Deathmatch",
  "Instate Battle Royale",
  "Battle Royale",
  "Sniper",
];
const ACCEPT_AT = 6; // custom auto-accepts when registrations reach 6
// Owner rules (2026-12-29): Amirooo91 is the boss of this bot; group
// talk is completely separate from his private discussions and no
// private information is ever sent to a group; whoever harasses the
// bot gets no answer; while working, Muse's own animated icon shows
// and is then replaced by the answer.
const OWNER_USERNAME = "amirooo91";
const BOT_USERNAME = "museckochooloobot";
const WORKING_ANIMATION_URL = SITE_URL + "muse-working.mp4";
const isOwner = (from: any) =>
  String(from?.username || "").toLowerCase() === OWNER_USERNAME;
const isAdmin = (chat: any, from: any) =>
  isOwner(from) || ADMIN_IDS.has(String(chat?.id)) ||
  ADMIN_IDS.has(String(from?.id));
const ABUSE =
  /(فحش|کیر|کسکش|مادرجنده|حرومزاده|گوه|ریدم|خفه شو|احمق|خر|سگ|بی‌شرف|بیشرف|fuck|shit|bitch|asshole)/i;
const isAbuse = (t: string) => ABUSE.test(t);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Constant-time-ish comparison for the webhook/setup secret.
function secretOk(given: string | null): boolean {
  if (!WEBHOOK_SECRET || !given || given.length !== WEBHOOK_SECRET.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < given.length; i++) {
    diff |= given.charCodeAt(i) ^ WEBHOOK_SECRET.charCodeAt(i);
  }
  return diff === 0;
}

async function tg(method: string, payload: Record<string, unknown>) {
  if (!BOT_TOKEN) return { ok: false, description: "token-not-configured" };
  try {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return await r.json().catch(() => ({ ok: false }));
  } catch {
    return { ok: false, description: "network" };
  }
}

function mainKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "🎮 ورود به سایت تورنمنت", url: SITE_URL }],
      [
        { text: "🏆 کاستوم‌ها", callback_data: "customs" },
        { text: "🗳️ نظرسنجی", callback_data: "poll" },
      ],
      [
        { text: "🔔 خبرم کن", callback_data: "subscribe" },
        { text: "🔕 خبرم نکن", callback_data: "unsubscribe" },
      ],
      [
        { text: "🗺️ مپ و ساعت", callback_data: "map_time" },
        { text: "❓ راهنما", callback_data: "help" },
      ],
    ],
  };
}

async function send(chatId: number | string, text: string, keyboard = true) {
  return await tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(keyboard ? { reply_markup: mainKeyboard() } : {}),
  });
}

// While working: Muse's animated icon; the answer replaces it.
async function sendWorking(chatId: number | string): Promise<number | null> {
  await tg("sendChatAction", { chat_id: chatId, action: "typing" });
  const r: any = await tg("sendAnimation", {
    chat_id: chatId,
    animation: WORKING_ANIMATION_URL,
    caption: "🌀 دارم چک می‌کنم…",
  });
  if (r?.ok && r.result?.message_id) return r.result.message_id;
  const t: any = await tg("sendMessage", {
    chat_id: chatId,
    text: "🌀 دارم چک می‌کنم…",
  });
  return t?.result?.message_id ?? null;
}
async function finishWorking(
  chatId: number | string,
  workingId: number | null,
  text: string,
  keyboard = true,
  minMs = 1000,
  startedAt = 0,
) {
  // Icon shows at least 1s for questions, 2s when doing a task,
  // then the answer replaces it.
  const wait = startedAt ? minMs - (Date.now() - startedAt) : 0;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  // Icon first, then the answer arrives as a brand-new message.
  if (workingId) {
    await tg("deleteMessage", { chat_id: chatId, message_id: workingId });
  }
  return await send(chatId, text, keyboard);
}

async function subscribe(chat: any, from: any): Promise<void> {
  await admin.from("telegram_subscribers").upsert({
    chat_id: chat.id,
    chat_type: String(chat.type || "private"),
    username: from?.username || chat.username || null,
    first_name: from?.first_name || chat.first_name || chat.title || null,
    subscribed: true,
    updated_at: new Date().toISOString(),
  }, { onConflict: "chat_id" });
}

async function unsubscribe(chatId: number): Promise<void> {
  await admin.from("telegram_subscribers")
    .update({ subscribed: false, updated_at: new Date().toISOString() })
    .eq("chat_id", chatId);
}

type RegRow = { mode: string; platform_group: string; size: number };

async function registrationTotals(): Promise<Map<string, number>> {
  const totals = new Map<string, number>();
  const { data } = await admin.from("registrations")
    .select("mode,platform_group,size");
  for (const r of (data || []) as RegRow[]) {
    const key = `${r.mode}|${r.platform_group}`;
    totals.set(key, (totals.get(key) || 0) + (Number(r.size) || 1));
  }
  return totals;
}

async function customsText(): Promise<string> {
  const totals = await registrationTotals();
  const lines = [
    "🏆 <b>کاستوم‌های Pubg tournament</b>",
    `هر کاستوم وقتی به <b>${ACCEPT_AT} نفر</b> برسه خودکار قبول می‌شه ✅`,
    "",
  ];
  for (const platform of ["console", "pc"]) {
    lines.push(platform === "console" ? "🎮 <b>کنسول</b>" : "🖥️ <b>PC</b>");
    for (const [mode, m] of Object.entries(MODES)) {
      const n = totals.get(`${mode}|${platform}`) || 0;
      const state = n >= ACCEPT_AT
        ? "✅ قبول شده"
        : n > 0
        ? `⏳ ${ACCEPT_AT - n} نفر دیگه تا قبول شدن`
        : "هنوز کسی ثبت‌نام نکرده";
      lines.push(`${m.icon} ${esc(m.name)}: <b>${n}</b> از ${m.cap} نفر — ${state}`);
    }
    lines.push("");
  }
  lines.push("ثبت‌نام، درخواست مپ و انتخاب ساعت داخل سایته 👇");
  return lines.join("\n");
}

async function pollText(): Promise<string> {
  const { data } = await admin.from("votes").select("choice");
  const counts = new Map<string, number>();
  for (const v of data || []) {
    counts.set(v.choice, (counts.get(v.choice) || 0) + 1);
  }
  const total = (data || []).length;
  const lines = [
    "🗳️ <b>نظرسنجی: کاستوم بعدی چی باشه؟</b>",
    `تا الان <b>${total}</b> رأی ثبت شده. هر گزینه به ${ACCEPT_AT} رأی برسه خودکار تأیید می‌شه ✅`,
    "",
  ];
  for (const opt of POLL_OPTIONS) {
    const n = counts.get(opt) || 0;
    const pc = total ? Math.round((n / total) * 100) : 0;
    lines.push(
      `• ${esc(opt)}: <b>${n}</b> رأی · ${pc}%${n >= ACCEPT_AT ? " · ✅ تأیید شد" : ""}`,
    );
  }
  lines.push("", "رأی دادن داخل سایته 👇");
  return lines.join("\n");
}

async function broadcast(text: string): Promise<{ sent: number; failed: number }> {
  const { data } = await admin.from("telegram_subscribers")
    .select("chat_id").eq("subscribed", true);
  let sent = 0, failed = 0;
  for (const row of data || []) {
    const r: any = await send(row.chat_id, text);
    if (r?.ok) {
      sent++;
    } else {
      failed++;
      // 403 = user blocked the bot / chat gone: stop sending there.
      if (r?.error_code === 403) await unsubscribe(row.chat_id);
    }
  }
  return { sent, failed };
}

// Announce each accepted custom exactly once. If nobody is subscribed
// yet, do not burn the one-time announcement: it stays pending until
// there is at least one subscriber.
async function checkAcceptedCustoms(): Promise<string[]> {
  const totals = await registrationTotals();
  const announced: string[] = [];
  for (const [key, n] of totals.entries()) {
    if (n < ACCEPT_AT) continue;
    const [mode, platform] = key.split("|");
    const { data: already } = await admin.from("telegram_custom_alerts")
      .select("alert_key").eq("alert_key", key).maybeSingle();
    if (already) continue;
    const { count } = await admin.from("telegram_subscribers")
      .select("chat_id", { count: "exact", head: true })
      .eq("subscribed", true);
    if (!count) continue;
    // Claim first, then send: a duplicate run cannot double-announce.
    const { error } = await admin.from("telegram_custom_alerts")
      .insert({ alert_key: key });
    if (error) continue;
    const m = MODES[mode];
    await broadcast(
      [
        "📣 <b>کاستوم قبول شد!</b> ✅",
        "",
        `${m?.icon || "🎮"} <b>${esc(m?.name || mode)}</b> — ${platform === "pc" ? "🖥️ PC" : "🎮 کنسول"}`,
        `👥 ${n} نفر ثبت‌نام کردن و کاستوم به حد قبول شدن (${ACCEPT_AT} نفر) رسید.`,
        "",
        "مپ و ساعت با رأی شرکت‌کننده‌ها داخل سایت مشخص می‌شه؛ اگه هنوز شرکت نکردی، از بخش کاستوم‌ها ثبت‌نام کن 👇",
      ].join("\n"),
    );
    announced.push(key);
  }
  return announced;
}

// Every 30 minutes: if PUBG/site news is new, send it to groups only.
// Dedupe claims in telegram_custom_alerts; no group yet = not burned.
async function broadcastGroups(text: string): Promise<number> {
  const { data } = await admin.from("telegram_subscribers")
    .select("chat_id,chat_type").eq("subscribed", true);
  let sent = 0;
  for (const row of data || []) {
    if (!["group", "supergroup"].includes(String(row.chat_type))) continue;
    const r: any = await send(row.chat_id, text);
    if (r?.ok) sent++;
    else if (r?.error_code === 403) await unsubscribe(row.chat_id);
  }
  return sent;
}
async function claimNews(key: string): Promise<boolean> {
  const { data: already } = await admin.from("telegram_custom_alerts")
    .select("alert_key").eq("alert_key", key).maybeSingle();
  if (already) return false;
  const { data } = await admin.from("telegram_subscribers")
    .select("chat_id,chat_type").eq("subscribed", true);
  const hasGroup = (data || []).some((r: any) =>
    ["group", "supergroup"].includes(String(r.chat_type)));
  if (!hasGroup) return false;
  const { error } = await admin.from("telegram_custom_alerts")
    .insert({ alert_key: key });
  return !error;
}
async function checkNews(): Promise<string[]> {
  const sent: string[] = [];
  // Site Persian news (advanced.js NEWS list, newest first).
  try {
    const js = await (await fetch(SITE_URL + "advanced.js")).text();
    const m = js.match(/const NEWS=\[\["([^"]+)","([^"]+)","([^"]+)"/);
    if (m) {
      const key = "news:site:" + m[2];
      if (await claimNews(key)) {
        await broadcastGroups(
          `📰 <b>خبر تازه سایت</b>\n\n<b>${esc(m[2])}</b>\n${esc(m[3])}\n\n${SITE_URL}`,
        );
        sent.push(key);
      }
    }
  } catch { /* next run retries */ }
  // PUBG channel: newest post id; Persian caption + link only.
  try {
    const html = await (await fetch("https://t.me/s/pubg_battlegrounds_cis")).text();
    const ids = [...html.matchAll(/data-post="pubg_battlegrounds_cis\/(\d+)"/g)]
      .map((x) => Number(x[1]));
    const latest = Math.max(...ids);
    if (latest > 0) {
      const key = "news:pubg:" + latest;
      if (await claimNews(key)) {
        await broadcastGroups(
          `📰 <b>خبر تازه پابجی منتشر شد</b> 🎮\n\nhttps://t.me/pubg_battlegrounds_cis/${latest}\n\nسایت تورنمنت: ${SITE_URL}`,
        );
        sent.push(key);
      }
    }
  } catch { /* next run retries */ }
  return sent;
}

const HELP = [
  "🏆 <b>Pubg tournament</b>",
  "",
  "هرچی می‌خوای همینجا بنویس؛ مثلاً کاستوم، سایت، نظرسنجی 🪖",
  "ثبت‌نام و رأی دادن داخل خود سایته؛ اینجا فقط خبر و وضعیت رو می‌بینی 🪖",
].join("
");

function addressedToBot(chat: any, rawText: string, replyTo: any): boolean {
  if (chat?.type === "private") return true;
  const t = rawText.toLowerCase();
  if (t.includes("@" + BOT_USERNAME)) return true;
  if (String(replyTo?.from?.username || "").toLowerCase() === BOT_USERNAME) {
    return true;
  }
  return /^\/(start|help|customs|poll|site|subscribe|unsubscribe|id|announce|check)(@|\s|$)/i
    .test(rawText.trim());
}


const FEATURES = [
  "🪖 <b>من میوزم؛ اینا از دستم برمیاد:</b>",
  "• وضعیت کاستوم‌ها و نظرسنجی زنده از سایت",
  "• لینک سایت و راهنمای ثبت‌نام",
  "• خبرهای تازه پابجی و سایت هر نیم ساعت داخل گروه",
  "• خبر قبول شدن کاستوم با ۶ نفر",
  "• جواب سؤال‌ها و چت فارسی مثل هوش مصنوعی",
  "• خوش‌آمد به عضو جدید گروه",
  "• قوانین و آمار سایت و گروه",
  "• با دستور رئیس: پین و حذف پیام، اعلان همگانی",
  "• فحش و اذیت رو جواب نمی‌دم",
  "",
  "بنویس «میوز» و هرچی می‌خوای بگو 🎮",
].join("\n");
const RULES = [
  "📜 <b>قوانین Pubg tournament</b>",
  "• فقط کنسول و PC؛ موبایل نیست",
  "• کاستوم با ۶ نفر قبول می‌شه، ثبت‌نام فقط داخل سایت",
  "• جایزه‌ای نیست؛ فقط تفریح و رتبه",
  "• هم‌کلنی‌ها با هم یار می‌شن",
  "• عکس نتیجه فقط لیدر اسکواد یا Amirooo91 می‌فرسته",
  "• فحش داخل چت سایت = بن تا وقتی رئیس بگه",
  "• مپ و ساعت با رأی ثبت‌نام‌شده‌ها",
].join("\n");
async function siteStatsText(chat: any): Promise<string> {
  let members = "";
  try {
    const r: any = await tg("getChatMemberCount", { chat_id: chat?.id });
    if (r?.ok) members = `\n👥 اعضای این گروه: ${r.result}`;
  } catch { /* ignore */ }
  let players = "";
  try {
    const { count } = await admin.from("profiles")
      .select("id", { count: "exact", head: true });
    if (count != null) players = `\n🎮 بازیکن‌های سایت: ${count}`;
  } catch { /* ignore */ }
  return "📊 <b>آمار Pubg tournament</b>" + members + players +
    "\n🏆 کاستوم با ۶ نفر قبول می‌شه\n" + SITE_URL;
}
async function latestNewsText(): Promise<string> {
  try {
    const js = await (await fetch(SITE_URL + "advanced.js")).text();
    const m = js.match(/const NEWS=\[\["([^"]+)","([^"]+)","([^"]+)"/);
    if (m) {
      return `📰 <b>آخرین خبر سایت</b>\n\n<b>${esc(m[2])}</b>\n${esc(m[3])}\n\n${SITE_URL}`;
    }
  } catch { /* ignore */ }
  return "📰 خبر تازه‌ای نیست پسر؛ خبر جدید بیاد هر نیم ساعت همینجا می‌فرستم 🎮";
}

async function weatherText(rawText: string): Promise<string> {
  const m = rawText.match(/آب\s*و\s*هوای\s+([^؟?]+)/) ||
    rawText.match(/هوای\s+([^؟?]+)/);
  const city = (m?.[1] || "کرمانشاه").replace(/رو بگو|را بگو|چطوره|چطور است/g, "").trim() || "کرمانشاه";
  try {
    const g: any = await (await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?count=1&language=fa&name=" +
        encodeURIComponent(city),
    )).json();
    const place = g?.results?.[0];
    if (!place) return `شهر «${esc(city)}» رو پیدا نکردم پسر 🌦️`;
    const w: any = await (await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FTehran`,
    )).json();
    const c = w?.current || {};
    const codes: Record<number, string> = {
      0: "آفتابی ☀️", 1: "کمی ابری 🌤️", 2: "نیمه‌ابری ⛅", 3: "ابری ☁️",
      45: "مه‌آلود 🌫️", 48: "مه‌آلود 🌫️", 51: "باران ریز 🌦️",
      53: "باران ریز 🌦️", 55: "باران ریز 🌦️", 61: "بارانی 🌧️",
      63: "بارانی 🌧️", 65: "باران شدید 🌧️", 71: "برفی ❄️",
      73: "برفی ❄️", 75: "برف شدید ❄️", 80: "رگبار 🌦️",
      81: "رگبار 🌦️", 82: "رگبار شدید 🌧️", 95: "رعد و برق ⛈️",
    };
    return `🌦️ <b>آب و هوای ${esc(place.name)}</b>\n${codes[c.weather_code] || "نامشخص"}\n🌡️ دما: ${c.temperature_2m} درجه\n💧 رطوبت: ${c.relative_humidity_2m}٪\n💨 باد: ${c.wind_speed_10m} کیلومتر بر ساعت`;
  } catch {
    return "الان نتونستم آب و هوا رو بگیرم پسر 🌦️ یه کم بعد دوباره بپرس.";
  }
}

async function googleText(rawText: string): Promise<string | null> {
  const t = rawText;
  const clean = (s: string) =>
    s.replace(/میوز|@MuseKochoolooBot/gi, "").trim();
  let m = t.match(/ترجمه\s+(.+?)(?:\s+به\s+(انگلیسی|فارسی))?$/);
  if (m) {
    const q = clean(m[1]);
    const tl = m[2] === "فارسی" ? "fa" : "en";
    try {
      const r: any = await (await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(q)}`,
      )).json();
      const out = (r?.[0] || []).map((x: any) => x?.[0] || "").join("");
      if (out) return `🌐 <b>ترجمه</b>\n${esc(out)}`;
    } catch { /* fallback link */ }
    return `🌐 ترجمه‌اش رو اینجا ببین:\nhttps://translate.google.com/?sl=auto&tl=${tl}&text=${encodeURIComponent(q)}&op=translate`;
  }
  m = t.match(/(?:گوگل کن|سرچ کن|جستجو کن|بگرد)\s+(.+)/);
  if (m) {
    const q = clean(m[1]);
    return `🔎 <b>${esc(q)}</b>\nhttps://www.google.com/search?q=${encodeURIComponent(q)}`;
  }
  m = t.match(/یوتیوب\s+(.+)/);
  if (m) {
    const q = clean(m[1]);
    return `▶️ <b>یوتیوب: ${esc(q)}</b>\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  }
  m = t.match(/نقشه\s+(.+)/);
  if (m) {
    const q = clean(m[1]);
    return `🗺️ <b>نقشه: ${esc(q)}</b>\nhttps://www.google.com/maps/search/${encodeURIComponent(q)}`;
  }
  if (/(ساعت چنده|ساعت چند|تاریخ امروز|امروز چندمه)/.test(t)) {
    const now = new Date().toLocaleString("fa-IR", {
      timeZone: "Asia/Tehran", dateStyle: "full", timeStyle: "short",
    });
    return `🕘 ${esc(now)}`;
  }
  return null;
}

// 1000 different chat replies: 10 openings x 10 middles x 10 endings.
function variedChat(): string {
  const a = ["سلام پسر 🪖", "درود قهرمان 🪖", "سلام رفیق 🎮", "هی پسر 👋", "سلام جنگجو 🏆", "درود بر تو 🧡", "سلام اسکواد 🪖", "هی قهرمان ✨", "سلام پابجی‌باز 🎮", "درود رفیق 🏆"];
  const b = ["آماده‌ام", "اینجام و گوشم با توئه", "منتظر دستورتم", "سر پستمم", "حاضرم برای نبرد", "آنلاینم و آماده‌ام", "کنارتم", "بیدارم و آماده‌ام", "دستم روی ماشه‌ست", "گوش به زنگم"];
  const c = ["چی لازم داری؟", "بگو چی کار کنم؟", "از کاستوم بپرس یا هر سؤالی داری بگو", "سایت، خبر یا کاستوم؟", "هر کاری داری بگو", "بپرس تا جواب بدم", "امروز چی تو ذهنته؟", "بگو ببینم چی می‌خوای", "سؤالت رو بگو پسر", "در خدمتم قهرمان"];
  const pick = (x: string[]) => x[Math.floor(Math.random() * x.length)];
  return `${pick(a)} ${pick(b)}؛ ${pick(c)}`;
}

const chatHistory = new Map<string, {role:string;content:string}[]>();
function extraText(rawText: string): string | null {
  const t = rawText;
  if (/(جوک|خنده)/.test(t)) {
    const j = ["یه روز یه اسکواد رفت لوت کنه، زون گفت: منم میام! 😂", "چرا چیکن دینه رو نمی‌خورن؟ چون اول باید وینر وینر بشی! 🍗", "یه پلیر گفت کمپ نمی‌کنم، سه ساعت بعد هنوز تو بوته بود! 🌿"];
    return j[Math.floor(Math.random() * j.length)];
  }
  if (/(تاس|شانس)/.test(t)) return `🎲 تاس اومد: ${1 + Math.floor(Math.random() * 6)}`;
  if (/(شیر یا خط|سکه)/.test(t)) return Math.random() < 0.5 ? "🪙 شیر اومد" : "🪙 خط اومد";
  if (/(رمز بساز|پسورد بساز|رمز قوی)/.test(t)) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#";
    let p = ""; for (let i = 0; i < 14; i++) p += chars[Math.floor(Math.random() * chars.length)];
    return `🔐 رمز قوی:\n<code>${p}</code>`;
  }
  const calc = t.replace(/×/g, "*").replace(/÷/g, "/").match(/([0-9.]+\s*[-+*/]\s*[0-9.]+(?:\s*[-+*/]\s*[0-9.]+)*)/);
  if (calc && /(حساب|چند میشه|چند می‌شه|=|\+|-|\*|\/|×|÷)/.test(t)) {
    try {
      const v = Function('"use strict";return (' + calc[1] + ")")();
      if (typeof v === "number" && isFinite(v)) return `🧮 ${esc(calc[1])} = <b>${v}</b>`;
    } catch { /* ignore */ }
  }
  if (/(انگیزه|جمله قشنگ|نصیحت)/.test(t)) {
    const q = ["قهرمان کسیه که یه بار بیشتر از زمین خوردنش بلند شده 🪖", "امروز همون روزیه که فردا بهش افتخار می‌کنی ✨", "آروم، دقیق، برنده؛ مثل یه اسنایپر 🎯"];
    return q[Math.floor(Math.random() * q.length)];
  }
  return null;
}

async function geminiAnswer(rawText: string, chatKey: string): Promise<string | null> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const history = (chatHistory.get(chatKey) || []).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: ctrl.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text:
            "تو میوز هستی، دستیار فارسی‌زبان Pubg tournament، تورنمنت پابجی کنسول و PC ایران. رئیس تو Amirooo91 است. سایت: " + SITE_URL +
            " کاستوم‌ها با ۶ نفر قبول می‌شوند، جایزه نیست، ثبت‌نام فقط داخل سایت، مپ و ساعت با رأی بازیکن‌های ثبت‌نام‌شده. با همه راحت مثل چت حرف بزن، به همه بحث‌ها و سؤال‌ها جواب بده، جواب تکراری نده، اطلاعات خصوصی نگو. عکس و ویدیو و طراحی از دستت برنمیاد؛ صادقانه بگو به خود میوز داخل برنامه بگویند." }] },
          contents: [...history, { role: "user", parts: [{ text: rawText.slice(0, 1000) }] }],
          generationConfig: { temperature: 0.9, maxOutputTokens: 800 },
        }),
      },
    );
    clearTimeout(timer);
    const j: any = await r.json().catch(() => null);
    const text = String(j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "").trim();
    if (!text) return null;
    const h = chatHistory.get(chatKey) || [];
    h.push({ role: "user", content: rawText.slice(0, 500) });
    h.push({ role: "assistant", content: text.slice(0, 500) });
    chatHistory.set(chatKey, h.slice(-8));
    return esc(text.replace(/\*\*/g, "").slice(0, 3000));
  } catch { return null; }
}

async function aiAnswer(rawText: string, chatKey = "x"): Promise<string | null> {
  const gem = await geminiAnswer(rawText, chatKey);
  if (gem) return gem;
  // Free AI chat; try several models so random questions get answered.
  for (const model of ["openai-fast", "openai-fast", "openai-fast"]) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          model,
          temperature: 0.9,
          messages: [
            {
              role: "system",
              content:
                "تو میوز (Muse) هستی، دستیار فارسی‌زبان تورنمنت پابجی کنسول و PC ایران (Pubg tournament). رئیس تو Amirooo91 است. با همه راحت و صمیمی مثل چت حرف بزن و به هر سؤال و کاری که از دستت برمی‌آید جواب بده و انجام بده، کوتاه و مفید، به فارسی. هر بار با جمله‌بندی تازه جواب بده و جواب تکراری نده. سایت تورنمنت: " +
                SITE_URL +
                " کاستوم‌ها با ۶ نفر قبول می‌شوند، جایزه‌ای نیست و فقط برای تفریح است، ثبت‌نام فقط داخل سایت است. اطلاعات خصوصی هیچ‌کس را نگو و حدس نزن. اگر کاری از دستت برنمی‌آید (عکس، ویدیو، فایل، طراحی) صادقانه بگو این کار از دستم برنمیاد و باید به خود میوز داخل برنامه بگویند. اگر چیزی را نمی‌دانی صادقانه بگو.",
            },
            ...(chatHistory.get(chatKey) || []),
            { role: "user", content: rawText.slice(0, 1000) },
          ],
        }),
      });
      clearTimeout(timer);
      const j: any = await r.json().catch(() => null);
      const text = String(j?.choices?.[0]?.message?.content || "").trim();
      if (text && !/free limit|pollinations|torneoquet/i.test(text)) {
        const h = chatHistory.get(chatKey) || [];
        h.push({ role: "user", content: rawText.slice(0, 500) });
        h.push({ role: "assistant", content: text.slice(0, 500) });
        chatHistory.set(chatKey, h.slice(-8));
        return esc(text.replace(/\*\*/g, "").slice(0, 3000));
      }
    } catch { /* try next model */ }
  }
  return null;
}

async function answerQuestion(rawText: string, chat?: any): Promise<string> {
  const t = rawText.toLowerCase();
  const ex = extraText(rawText);
  if (ex) return ex;
  const g = await googleText(rawText);
  if (g) return g;
  if (/(آب و هوا|هوا چطور|دما|بارون|باران|برف)/.test(t)) return await weatherText(rawText);
  if (/(به همه سلام|سلام کن به همه|به بچه‌ها سلام|به بچه ها سلام)/.test(t)) {
    return "سلام قهرمان‌های پابجی کنسول و PC ایران 🪖✨\nبه خونه‌ی خودتون خوش اومدید؛ اینجا جای رفاقت، کاستوم‌های خفن و رقابت سالمه 🏆🎮\nاسکوادتون رو جمع کنید، آماده‌ی نبرد باشید و اسمتون رو بالای لیدربورد بنویسید 🧡";
  }
  if (/(قانون|قوانین|مقررات)/.test(t)) return RULES;
  if (/(راهنما|چیکار می‌تونی|چیکار میتونی|چه کاری|ویژگی|امکانات|کمک)/.test(t)) return FEATURES;
  if (/(آمار|چند نفر|چند عضو|اعضا)/.test(t)) return await siteStatsText(chat);
  if (/(خبرها رو جمع|خبرها رو بیار|خبر الان|آخرین خبر|خبر بده)/.test(t)) return await latestNewsText();
  if (/(کاستوم|شرکت|ثبت‌نام|ثبت نام|بازی کی|کی شروع)/.test(t)) {
    return await customsText();
  }
  if (/(نظرسنجی|رأی|رای)/.test(t)) return await pollText();
  if (/(سایت|لینک|آدرس)/.test(t)) {
    return `🎮 <b>سایت تورنمنت پابجی</b>\n${esc(SITE_URL)}`;
  }
  if (/(ساعت|مپ|نقشه)/.test(t)) {
    return "🗺️🕘 مپ و ساعت هر کاستوم با رأی بازیکن‌های ثبت‌نام‌شده داخل سایت مشخص می‌شه؛ بعد از ثبت‌نام، بالای صفحه کاستوم‌ها روی ساعت بزن تا رأیت ثبت بشه.";
  }
  if (/(جایزه|پول|یوسی|uc)/i.test(t)) {
    return "🏆 اینجا جایزه‌ای نیست پسر؛ فقط برای تفریح و رتبه‌ست 🪖";
  }
  if (/(رئیس|صاحب بات|مدیر بات|مالک بات)/.test(t)) {
    return "👑 رئیس این بات <b>Amirooo91</b> ـه.";
  }
  if (/(عکس|تصویر|لوگو|پروفایل|ویدیو|فیلم|ادیت|درست کن|بساز|طراحی|آهنگ|صدا بفرست|فایل)/.test(t) && /(درست|بساز|بزن|ادیت|تغییر|بفرست|می‌خوام|میخوام)/.test(t)) {
    return "این کار از دستم برنمیاد پسر 🙏 من فقط چت می‌کنم و خبر و وضعیت کاستوم و سایت رو می‌گم؛ عکس و ویدیو و طراحی رو باید به خود میوز داخل برنامه بگی 🪖";
  }
  if (/(خبر|آپدیت|تازه)/.test(t)) {
    return "📰 خبرهای تازه پابجی و سایت هر نیم ساعت همینجا داخل گروه میاد؛ خبرهای سایت هم داخل خود سایت هست 🎮";
  }
  if (/(لیدربورد|رتبه|امتیاز|کی بهترین|بهترین بازیکن)/.test(t)) {
    return "🏆 لیدربورد و رتبه‌ها داخل سایته؛ از سایت برو ببین کی بالاست 🪖";
  }
  if (/(اسکواد|تیم|هم‌تیمی|هم تیمی|کلن)/.test(t)) {
    return "👥 اسکواد و هم‌تیمی داخل سایت مدیریت می‌شه؛ هم‌کلنی‌ها توی کاستوم با هم یار می‌شن 🎮";
  }
  if (/(موبایل|mobile)/i.test(t)) {
    return "📱 اینجا فقط کنسول و PC ـه پسر، موبایل نیست 🎮";
  }
  if (/(کنسول|ایکس باکس|ایکس‌باکس|پلی استیشن|پلی‌استیشن|پی سی|pc|xbox|playstation)/i.test(t)) {
    return "🎮 تورنمنت برای کنسول (Xbox و PlayStation) و PC ـه؛ هرکدوم جدا کاستوم دارن 🪖";
  }
  if (/(تو کی هستی|اسمت|چی هستی|کی هستی)/.test(t)) {
    return "من میوزم 🪖 دستیار Pubg tournament؛ کاستوم، نظرسنجی، خبر و سایت با منه 🎮";
  }
  if (/(چطوری|خوبی|چه خبر|چطوری پسر|حالت چطوره)/.test(t)) {
    return "خوبم پسر 🪖 آماده‌ام؛ تو چطوری؟ چه کاری از دستم برمیاد؟";
  }
  if (/(ممنون|مرسی|تشکر|دمت گرم)/.test(t)) {
    return "قربونت پسر 🧡 کاری داشتی صدام کن.";
  }
  if (/(خداحافظ|بای|فعلا|می‌رم|میرم)/.test(t)) {
    return "خداحافظ پسر 🪖 هر وقت برگشتی صدام کن.";
  }
  if (/(شوخی|جوک|بخند)/.test(t)) {
    return "می‌دونی چرا پابجی‌باز هیچ‌وقت گم نمی‌شه؟ چون همیشه یه زون داره که بهش برگرده 😂";
  }
  if (/(سلام|درود|هی|hello|hi)/i.test(t)) {
    return variedChat();
  }
  const ai = await aiAnswer(rawText, String(chat?.id || "x"));
  if (ai) return ai;
  return variedChat() + "\nدرباره کاستوم، نظرسنجی، سایت، مپ و ساعت یا خبرها هم دقیق جواب می‌دم 🪖";
}

async function handleCommand(
  chat: any,
  from: any,
  rawText: string,
  replyTo?: any,
  msgId?: number,
): Promise<void> {
  // Harassment gets silence. Group chatter not addressed to the bot
  // is ignored too: group matters stay separate, nothing private
  // is ever carried into a group.
  if (!isOwner(from) && isAbuse(rawText)) {
    // Harassers get no answer; if the bot is group admin, the
    // abusive message is removed quietly.
    if (chat?.type !== "private" && msgId) {
      await tg("deleteMessage", { chat_id: chat.id, message_id: msgId })
        .catch(() => null);
    }
    return;
  }
  // In groups answer every question (and commands/mentions/replies);
  // ordinary group chatter stays untouched.
  const isQuestion = /[؟?]/.test(rawText) ||
    /(چطور|چگونه|چرا|کی|کجا|چند|چه|میشه|می‌شه|هست|داره|بگو|بدونم|سایت|کاستوم|خبر|قوانین|آمار|نظرسنجی|لیدربورد|آب و هوا|ترجمه|گوگل|یوتیوب|نقشه|سلام)/.test(rawText);
  const calledByNameEarly =
    /کوچولو|میوز|muse|pubg tournament/i.test(rawText);
  // Answer everyone and almost every Persian word/message in the
  // group, like a real AI chat. Abuse above still gets silence.
  void addressedToBot; void isQuestion; void calledByNameEarly;
  const startedAt = Date.now();
  // When someone calls the bot by name, answer comfortably like
  // chatting in the app: no animated icon.
  const calledByName =
    /@MuseKochoolooBot|کوچولو|میوز|muse|pubg tournament/i.test(rawText);
  const workingId = calledByName ? null : await sendWorking(chat.id);
  const isTask = rawText.trim().startsWith("/");
  const reply = (text: string, keyboard = false) =>
    finishWorking(
      chat.id,
      workingId,
      text.includes("چه کاری از دستم برمیاد")
        ? text
        : Math.random() < 0.35
          ? text + "\n\nچه کاری از دستم برمیاد؟ 🪖"
          : text,
      keyboard,
      calledByName ? 0 : isTask ? 2000 : 1000,
      startedAt,
    );
  let text = rawText.trim();
  if (/^(پین کن|سنجاق کن)$/.test(text.trim())) text = "/pin";
  if (/^(حذف کن|پاک کن)$/.test(text.trim())) text = "/delete";
  const [head, ...rest] = text.split(/\s+/);
  // "/customs@MuseKochoolooBot" in groups → "/customs"
  const cmd = head.split("@")[0].toLowerCase();
  const arg = rest.join(" ").trim();

  switch (cmd) {
    case "/start": {
      // Welcome message only the very first time.
      const { data: seen } = await admin.from("telegram_subscribers")
        .select("chat_id").eq("chat_id", chat.id).maybeSingle();
      await subscribe(chat, from);
      if (seen) {
        await reply("سلام قهرمان 🪖✨\nبه خونه‌ی پابجی‌بازهای کنسول و PC ایران خوش اومدی؛ جایی که اسکوادها جمع می‌شن، کاستوم‌ها داغ می‌شن و اسم‌ها بالای لیدربورد می‌درخشن 🏆🧡\nمن Pubg tournament‌ام، کنارت‌ام تا از کاستوم و خبرها جا نمونی 🎮");
        break;
      }
      await reply(
        [
          "سلام قهرمان 🪖✨\nبه خونه‌ی پابجی‌بازهای کنسول و PC ایران خوش اومدی؛ جایی که اسکوادها جمع می‌شن، کاستوم‌ها داغ می‌شن و اسم‌ها بالای لیدربورد می‌درخشن 🏆🧡\nمن Pubg tournament‌ام، کنارت‌ام تا از کاستوم و خبرها جا نمونی 🎮",
          "از این به بعد وقتی یه کاستوم قبول بشه بهت خبر می‌دم 🔔",
          "",
          HELP,
        ].join("\n"),
      );
      break;
    }
    case "/pin": {
      if (!isAdmin(chat, from)) { await reply("این دستور فقط برای رئیسه 👑"); break; }
      const mid = replyTo?.message_id;
      if (!mid) { await reply("روی پیامی که می‌خوای پین بشه ریپلای بزن و بنویس پین کن 📌"); break; }
      const r: any = await tg("pinChatMessage", { chat_id: chat.id, message_id: mid });
      await reply(r?.ok ? "پین شد 📌" : "نتونستم پین کنم؛ باید ادمین گروه باشم 🙏");
      break;
    }
    case "/delete": {
      if (!isAdmin(chat, from)) { await reply("این دستور فقط برای رئیسه 👑"); break; }
      const mid = replyTo?.message_id;
      if (!mid) { await reply("روی پیامی که می‌خوای حذف بشه ریپلای بزن و بنویس حذف کن 🗑️"); break; }
      const r: any = await tg("deleteMessage", { chat_id: chat.id, message_id: mid });
      await reply(r?.ok ? "حذف شد 🗑️" : "نتونستم حذف کنم؛ باید ادمین گروه باشم 🙏");
      break;
    }
    case "/help":
      await reply( HELP);
      break;
    case "/customs":
      await reply( await customsText());
      break;
    case "/poll":
      await reply( await pollText());
      break;
    case "/site":
      await reply(
        `🎮 <b>سایت تورنمنت پابجی</b>\n${esc(SITE_URL)}\n\nثبت‌نام کن، اسکوادت رو جمع کن و اسمت رو بالای لیدربورد بنویس 🏆`,
      );
      break;
    case "/subscribe":
      await subscribe(chat, from);
      await reply( "🔔 چشم! وقتی کاستوم قبول شد خبرت می‌کنم ✅");
      break;
    case "/unsubscribe":
      await unsubscribe(chat.id);
      await reply( "🔕 باشه، دیگه اعلان نمی‌فرستم. هر وقت خواستی بنویس خبرم کن.");
      break;
    case "/id":
      await reply(
        `🆔 آیدی عددی این چت: <code>${esc(chat.id)}</code>`,
        false,
      );
      break;
    case "/announce": {
      if (!isAdmin(chat, from)) {
        await reply( "⛔ این دستور فقط برای مدیر سایته.", false);
        break;
      }
      if (!arg) {
        await reply( "متن اطلاعیه رو بعد از دستور بنویس:\n/announce متن تو", false);
        break;
      }
      const r = await broadcast(`📣 <b>اطلاعیه تورنمنت</b>\n\n${esc(arg.slice(0, 3500))}`);
      await reply( `✅ اطلاعیه برای ${r.sent} نفر فرستاده شد${r.failed ? ` (${r.failed} تا نرسید)` : ""}.`, false);
      break;
    }
    case "/check": {
      if (!isAdmin(chat, from)) {
        await reply( "⛔ این دستور فقط برای مدیر سایته.", false);
        break;
      }
      const done = await checkAcceptedCustoms();
      await reply(
        done.length
          ? `📣 اعلان قبول شدن برای ${done.length} کاستوم فرستاده شد.`
          : "کاستوم تازه‌قبول‌شده‌ای برای اعلام نیست.",
        false,
      );
      break;
    }
    default:
      // Tagged + "سایت": full answer with buttons and notification options.
      const taggedSite = /@MuseKochoolooBot/i.test(text) && /سایت/.test(text);
      await reply(await answerQuestion(text, chat), taggedSite);
  }
}

async function handleCallback(cq: any): Promise<void> {
  const chat = cq.message?.chat;
  if (!chat) return;
  await tg("answerCallbackQuery", { callback_query_id: cq.id });
  const data = String(cq.data || "");
  const startedAt = Date.now();
  const workingId = await sendWorking(chat.id);
  const reply = (text: string) =>
    finishWorking(chat.id, workingId, text, true, 2000, startedAt);
  if (data === "customs") await reply(await customsText());
  else if (data === "poll") await reply(await pollText());
  else if (data === "subscribe") {
    await subscribe(chat, cq.from);
    await reply("🔔 چشم! وقتی کاستوم قبول شد خبرت می‌کنم ✅");
  } else if (data === "help") await reply(HELP);
  else if (data === "map_time") {
    await reply("🗺️🕘 مپ و ساعت هر کاستوم با رأی بازیکن‌های ثبت‌نام‌شده داخل سایت مشخص می‌شه؛ ثبت‌نام کاستوم فقط داخل سایته 👇");
  } else if (data === "unsubscribe") {
    await unsubscribe(chat.id);
    await reply("🔕 باشه، دیگه اعلان نمی‌فرستم.");
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!BOT_TOKEN || !WEBHOOK_SECRET) {
    return json({ error: "bot-not-configured" }, 503);
  }
  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "";

  try {
    if (action === "check-news") {
      // Public trigger is safe: dedupe claims mean it can only ever
      // send genuinely new news, once, to subscribed groups.
      return json({ ok: true, sent: await checkNews() });
    }
    if (action === "setup" || action === "check-customs") {
      if (!secretOk(req.headers.get("x-setup-secret"))) {
        return json({ error: "forbidden" }, 403);
      }
      if (action === "check-customs") {
        return json({ ok: true, announced: await checkAcceptedCustoms() });
      }
      const hookUrl = `${SUPABASE_URL}/functions/v1/telegram-bot`;
      const hook: any = await tg("setWebhook", {
        url: hookUrl,
        secret_token: WEBHOOK_SECRET,
        allowed_updates: ["message", "callback_query"],
        drop_pending_updates: true,
      });
      const commands: any = await tg("setMyCommands", {
        language_code: "fa",
        commands: [
          { command: "start", description: "شروع و عضویت در اعلان‌ها" },
          { command: "customs", description: "وضعیت کاستوم‌ها" },
          { command: "poll", description: "نظرسنجی کاستوم بعدی" },
          { command: "site", description: "لینک سایت تورنمنت" },
          { command: "subscribe", description: "خبرم کن" },
          { command: "unsubscribe", description: "خبرم نکن" },
          { command: "help", description: "راهنما" },
        ],
      });
      const name: any = await tg("setMyName", { name: "Pubg tournament" });
      await tg("setMyName", { name: "Pubg tournament", language_code: "fa" });
      const desc: any = await tg("setMyDescription", {
        description:
          "Pubg tournament 🎮 تورنمنت پابجی کنسول و PC ایران. اینجا وضعیت کاستوم‌ها و نظرسنجی رو ببین و خبر قبول شدن کاستوم رو بگیر؛ ثبت‌نام کاستوم فقط داخل سایته: " +
          SITE_URL,
      });
      const short: any = await tg("setMyShortDescription", {
        short_description: "Pubg tournament — وضعیت کاستوم و نظرسنجی؛ ثبت‌نام کاستوم فقط در سایت 🏆",
      });
      return json({
        ok: !!hook?.ok,
        webhook: !!hook?.ok,
        commands: !!commands?.ok,
        name: !!name?.ok,
        description: !!desc?.ok,
        shortDescription: !!short?.ok,
      });
    }

    // Telegram webhook: reject anything Telegram did not sign with
    // the secret we registered in setWebhook.
    if (!secretOk(req.headers.get("x-telegram-bot-api-secret-token"))) {
      return json({ error: "forbidden" }, 403);
    }
    const update = await req.json().catch(() => null);
    if (!update) return json({ ok: true });

    if (update.message?.new_chat_members?.length) {
      for (const m of update.message.new_chat_members) {
        if (m?.is_bot) continue;
        await send(
          update.message.chat.id,
          `سلام ${esc(m?.first_name || "قهرمان")} 🪖✨ به Pubg tournament خوش اومدی؛ خونه‌ی پابجی‌بازهای کنسول و PC ایران 🏆\nثبت‌نام کاستوم داخل سایته: ${SITE_URL}\nچه کاری از دستم برمیاد؟`,
          false,
        );
      }
    } else if (update.message?.left_chat_member && !update.message.left_chat_member?.is_bot) {
      await send(
        update.message.chat.id,
        `خداحافظ ${esc(update.message.left_chat_member?.first_name || "قهرمان")} 🪖 هر وقت برگشتی ما اینجاییم.`,
        false,
      );
    } else if (update.callback_query) {
      await handleCallback(update.callback_query);
    } else if (update.message?.text && !update.message.from?.is_bot) {
      await handleCommand(
        update.message.chat,
        update.message.from,
        String(update.message.text),
        update.message.reply_to_message,
        update.message.message_id,
      );
      // Opportunistic check: a freshly accepted custom is announced
      // on the next bot interaction even without a cron job.
      await checkAcceptedCustoms().catch(() => []);
    }
    return json({ ok: true });
  } catch {
    // Always 200 to Telegram so it does not retry-storm the webhook.
    return json({ ok: true });
  }
});
