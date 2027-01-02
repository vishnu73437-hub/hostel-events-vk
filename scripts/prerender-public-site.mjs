import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ORIGIN = (process.env.EVENTHUB_SITE_ORIGIN || "https://ksmuhostel5.cc.cd").replace(/\/+$/, "");
const API_BASE = (process.env.EVENTHUB_API_BASE_URL || "https://api.ksmuhostel5.cc.cd").replace(/\/+$/, "");
const OUTPUT = path.resolve(process.env.EVENTHUB_SEO_OUTPUT_DIR || argumentValue("--output") || path.join(ROOT, "_site"));
const EVENTS_URL = process.env.EVENTHUB_PUBLIC_EVENTS_URL || API_BASE + "/api/public/events";
const ANNOUNCEMENTS_URL = process.env.EVENTHUB_PUBLIC_ANNOUNCEMENTS_URL || API_BASE + "/api/public/announcements";

function argumentValue(flag) {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : "";
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function ruToLatin(value) {
  const map = {
    а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"
  };
  return Array.from(String(value || "").toLowerCase()).map(char => map[char] ?? char).join("");
}
function slugify(value) {
  const slug = ruToLatin(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64).replace(/-+$/g, "");
  return slug || "event";
}
function eventPath(event) {
  const id = String(event.id ?? "").replace(/[^0-9]/g, "");
  if (!id) throw new Error("Public event is missing a numeric ID.");
  return "/events/" + id + "-" + slugify(event.title_en || event.name || event.title_ru || "event");
}
function localizedRoute(route, language) {
  const clean = "/" + String(route || "/").split("/").filter(Boolean).join("/");
  const normalized = clean === "/" ? "/" : clean;
  return language === "ru" ? (normalized === "/" ? "/ru/" : "/ru" + normalized) : normalized;
}
function localizedPageUrl(route, language) {
  const localized = localizedRoute(route, language);
  return localized.endsWith("/") ? localized : localized + "/";
}
function filePathForUrl(urlPath) {
  const relative = String(urlPath).replace(/^\/+|\/+$/g, "");
  return relative ? path.join(OUTPUT, relative, "index.html") : path.join(OUTPUT, "index.html");
}
function absoluteUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(String(value), API_BASE);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}
function localStartDate(event) {
  const date = String(event.event_date || "").slice(0, 10);
  const time = String(event.event_time || "23:59").slice(0, 5);
  const zone = String(event.timezone || "Europe/Moscow");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return "";
  const parts = date.split("-").map(Number);
  const clock = time.split(":").map(Number);
  const target = Date.UTC(parts[0], parts[1] - 1, parts[2], clock[0], clock[1]);
  if (!Number.isFinite(target)) return "";
  let candidate = target;
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    for (let index = 0; index < 4; index += 1) {
      const fields = Object.fromEntries(formatter.formatToParts(new Date(candidate)).map(part => [part.type, part.value]));
      const represented = Date.UTC(Number(fields.year), Number(fields.month) - 1, Number(fields.day), Number(fields.hour), Number(fields.minute));
      candidate += target - represented;
    }
    const offset = Math.round((target - candidate) / 60000);
    const sign = offset >= 0 ? "+" : "-";
    const absolute = Math.abs(offset);
    const offsetText = sign + String(Math.floor(absolute / 60)).padStart(2, "0") + ":" + String(absolute % 60).padStart(2, "0");
    return date + "T" + time + ":00" + offsetText;
  } catch {
    return "";
  }
}
function eventTimestamp(event) {
  const local = localStartDate(event);
  return local ? Date.parse(local) : NaN;
}
function eventIsPast(event) {
  const timestamp = eventTimestamp(event);
  if (Number.isFinite(timestamp)) return timestamp < Date.now();
  const date = String(event.event_date || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Date.parse(date + "T23:59:59Z") < Date.now();
}
function dateLabel(event, language) {
  const date = String(event.event_date || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const parts = date.split("-").map(Number);
  const value = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12));
  const formatted = new Intl.DateTimeFormat(language === "ru" ? "ru-RU" : "en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC"
  }).format(value);
  const time = String(event.event_time || "").slice(0, 5);
  return formatted + (time && /^\d{2}:\d{2}$/.test(time) ? " · " + time : "");
}
function eventTitle(event, language) {
  return language === "ru"
    ? (event.title_ru || event.title_en || event.name || "Событие")
    : (event.title_en || event.name || event.title_ru || "Event");
}
function eventDescription(event, language) {
  return language === "ru"
    ? (event.description_ru || event.description_en || "")
    : (event.description_en || event.description_ru || "");
}
async function fetchJson(url, label) {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(label + " returned HTTP " + response.status);
  return response.json();
}

const FONT = {
  A:["01110","10001","10001","11111","10001","10001","10001"], B:["11110","10001","10001","11110","10001","10001","11110"],
  C:["01111","10000","10000","10000","10000","10000","01111"], D:["11110","10001","10001","10001","10001","10001","11110"],
  E:["11111","10000","10000","11110","10000","10000","11111"], F:["11111","10000","10000","11110","10000","10000","10000"],
  G:["01111","10000","10000","10111","10001","10001","01111"], H:["10001","10001","10001","11111","10001","10001","10001"],
  I:["11111","00100","00100","00100","00100","00100","11111"], J:["00111","00010","00010","00010","10010","10010","01100"],
  K:["10001","10010","10100","11000","10100","10010","10001"], L:["10000","10000","10000","10000","10000","10000","11111"],
  M:["10001","11011","10101","10101","10001","10001","10001"], N:["10001","11001","10101","10011","10001","10001","10001"],
  O:["01110","10001","10001","10001","10001","10001","01110"], P:["11110","10001","10001","11110","10000","10000","10000"],
  Q:["01110","10001","10001","10001","10101","10010","01101"], R:["11110","10001","10001","11110","10100","10010","10001"],
  S:["01111","10000","10000","01110","00001","00001","11110"], T:["11111","00100","00100","00100","00100","00100","00100"],
  U:["10001","10001","10001","10001","10001","10001","01110"], V:["10001","10001","10001","10001","10001","01010","00100"],
  W:["10001","10001","10001","10101","10101","10101","01010"], X:["10001","10001","01010","00100","01010","10001","10001"],
  Y:["10001","10001","01010","00100","00100","00100","00100"], Z:["11111","00001","00010","00100","01000","10000","11111"],
  "0":["01110","10001","10011","10101","11001","10001","01110"], "1":["00100","01100","00100","00100","00100","00100","01110"],
  "2":["01110","10001","00001","00010","00100","01000","11111"], "3":["11110","00001","00001","01110","00001","00001","11110"],
  "4":["00010","00110","01010","10010","11111","00010","00010"], "5":["11111","10000","10000","11110","00001","00001","11110"],
  "6":["01110","10000","10000","11110","10001","10001","01110"], "7":["11111","00001","00010","00100","01000","01000","01000"],
  "8":["01110","10001","10001","01110","10001","10001","01110"], "9":["01110","10001","10001","01111","00001","00001","01110"],
  " ":["00000","00000","00000","00000","00000","00000","00000"], "-":["00000","00000","00000","11111","00000","00000","00000"],
  ".":["00000","00000","00000","00000","00000","00110","00110"], "&":["01100","10010","10100","01000","10101","10010","01101"],
  ":":["00000","00110","00110","00000","00110","00110","00000"]
};
const CRC_TABLE = new Uint32Array(256);
for (let index = 0; index < 256; index += 1) {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  CRC_TABLE[index] = value >>> 0;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const name = Buffer.from(type), length = Buffer.alloc(4), checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, checksum]);
}
function makeSocialPng(title, subtitle) {
  const width = 1200, height = 630, pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const t = x / width, i = (y * width + x) * 4;
    pixels[i] = Math.round(10 + 12 * t + 5 * y / height);
    pixels[i + 1] = Math.round(18 + 24 * t + 12 * y / height);
    pixels[i + 2] = Math.round(34 + 35 * t + 22 * y / height);
    pixels[i + 3] = 255;
  }
  function rect(x, y, w, h, color) {
    for (let py = Math.max(0, Math.floor(y)); py < Math.min(height, Math.ceil(y + h)); py += 1)
      for (let px = Math.max(0, Math.floor(x)); px < Math.min(width, Math.ceil(x + w)); px += 1) {
        const i = (py * width + px) * 4;
        pixels[i] = color[0]; pixels[i + 1] = color[1]; pixels[i + 2] = color[2]; pixels[i + 3] = color[3] ?? 255;
      }
  }
  function circle(cx, cy, radius, color, thickness) {
    const outer = radius * radius, inner = (radius - thickness) * (radius - thickness);
    for (let py = Math.max(0, Math.floor(cy - radius)); py < Math.min(height, Math.ceil(cy + radius)); py += 1)
      for (let px = Math.max(0, Math.floor(cx - radius)); px < Math.min(width, Math.ceil(cx + radius)); px += 1) {
        const d = (px - cx) * (px - cx) + (py - cy) * (py - cy);
        if (d <= outer && d >= inner) {
          const i = (py * width + px) * 4;
          pixels[i] = color[0]; pixels[i + 1] = color[1]; pixels[i + 2] = color[2]; pixels[i + 3] = color[3] ?? 255;
        }
      }
  }
  function drawText(value, x, y, scale, color, maxChars) {
    const text = ruToLatin(String(value || "")).toUpperCase().replace(/[^A-Z0-9 .:&-]/g, " ").slice(0, maxChars || 40);
    let cursor = x;
    for (const char of text) {
      const glyph = FONT[char] || FONT[" "];
      for (let row = 0; row < 7; row += 1) for (let col = 0; col < 5; col += 1)
        if (glyph[row][col] === "1") rect(cursor + col * scale, y + row * scale, scale, scale, color);
      cursor += 6 * scale;
    }
  }
  circle(1030, 305, 255, [82, 202, 220, 95], 3);
  circle(1030, 305, 205, [82, 202, 220, 65], 2);
  circle(1030, 305, 150, [82, 202, 220, 45], 2);
  rect(86, 100, 8, 390, [94, 224, 232, 255]);
  rect(125, 102, 110, 8, [94, 224, 232, 255]);
  drawText("EVENTHUB", 125, 145, 12, [245, 249, 252, 255], 18);
  drawText(title || "KSMU HOSTEL 5", 125, 275, 5, [116, 229, 235, 255], 34);
  drawText(subtitle || "EVENTS AND COMMUNITY", 125, 355, 4, [240, 244, 248, 255], 48);
  rect(125, 440, 390, 2, [94, 224, 232, 180]);
  drawText("KAZAN - RUSSIA", 125, 475, 3, [180, 202, 216, 255], 34);
  drawText("KSMU HOSTEL 5", 125, 545, 2, [180, 202, 216, 255], 34);
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const target = y * (width * 4 + 1);
    raw[target] = 0;
    pixels.copy(raw, target + 1, y * width * 4, (y + 1) * width * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4);
  header[8] = 8; header[9] = 6; header[10] = 0; header[11] = 0; header[12] = 0;
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    pngChunk("IHDR", header), pngChunk("IDAT", deflateSync(raw, { level: 9 })), pngChunk("IEND", Buffer.alloc(0))
  ]);
}
function setMeta(html, attr, name, content) {
  const expression = new RegExp('<meta\\s+' + attr + '=["\\x27]' + name + '["\\x27][^>]*>', "i");
  const tag = '<meta ' + attr + '="' + name + '" content="' + escapeHtml(content) + '">';
  return expression.test(html) ? html.replace(expression, tag) : html.replace("</head>", "  " + tag + "\\n</head>");
}
function setLink(html, rel, href) {
  const expression = new RegExp('<link\\s+[^>]*rel=["\\x27]' + rel + '["\\x27][^>]*>', "i");
  const tag = '<link rel="' + rel + '" href="' + escapeHtml(href) + '">';
  return expression.test(html) ? html.replace(expression, tag) : html.replace("</head>", "  " + tag + "\\n</head>");
}
function setHead(template, options) {
  let html = template.replace(/<html\b[^>]*>/i, '<html lang="' + options.language + '">');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, "<title>" + escapeHtml(options.title) + "</title>");
  html = setMeta(html, "name", "description", options.description);
  html = setMeta(html, "name", "robots", "index,follow,max-image-preview:large");
  html = setMeta(html, "property", "og:title", options.title);
  html = setMeta(html, "property", "og:description", options.description);
  html = setMeta(html, "property", "og:type", options.type || "website");
  html = setMeta(html, "property", "og:url", options.canonical);
  html = setMeta(html, "property", "og:site_name", "EventHub — KSMU Hostel 5");
  html = setMeta(html, "property", "og:image", options.image);
  html = setMeta(html, "property", "og:image:width", "1200");
  html = setMeta(html, "property", "og:image:height", "630");
  html = setMeta(html, "property", "og:image:alt", options.imageAlt || "EventHub — KSMU Hostel 5 events and student community");
  html = setMeta(html, "property", "og:locale", options.language === "ru" ? "ru_RU" : "en_US");
  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  html = setMeta(html, "name", "twitter:title", options.title);
  html = setMeta(html, "name", "twitter:description", options.description);
  html = setMeta(html, "name", "twitter:image", options.image);
  html = setLink(html, "canonical", options.canonical);
  html = html.replace(/\s*<link\b[^>]*rel=["\x27]alternate["\x27][^>]*hreflang=["\x27][^"\x27]+["\x27][^>]*>/gi, "");
  const alternates = [
    '<link rel="alternate" hreflang="en" href="' + escapeHtml(options.englishUrl) + '">',
    '<link rel="alternate" hreflang="ru" href="' + escapeHtml(options.russianUrl) + '">',
    '<link rel="alternate" hreflang="x-default" href="' + escapeHtml(options.englishUrl) + '">'
  ].join("\\n  ");
  html = html.replace("</head>", "  " + alternates + "\\n</head>");
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    '<script type="application/ld+json">' + safeJson(options.schema) + "</script>");
  return html;
}
function siteSchema(language, url) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": ORIGIN + "/#organization", "name": "EventHub", "url": ORIGIN + "/", "logo": ORIGIN + "/assets/pwa-icon-512.png" },
      { "@type": "WebSite", "@id": ORIGIN + "/#website", "name": "EventHub — KSMU Hostel 5", "url": ORIGIN + "/", "inLanguage": language, "publisher": { "@id": ORIGIN + "/#organization" } },
      { "@type": "WebPage", "@id": url + "#webpage", "url": url, "name": language === "ru" ? "События и сообщество общежития № 5 КГМУ" : "KSMU Hostel 5 events and student community", "inLanguage": language, "isPartOf": { "@id": ORIGIN + "/#website" } }
    ]
  };
}
function linkFor(route, language, label, className) {
  return '<a href="' + escapeHtml(localizedPageUrl(route, language)) + '" data-route="' + escapeHtml(route) + '"' +
    (className ? ' class="' + escapeHtml(className) + '"' : "") + ">" + label + "</a>";
}
function navigation(language) {
  const labels = language === "ru"
    ? [["/", "Главная"], ["/events", "События"], ["/calendar", "Календарь"], ["/about", "О сообществе"], ["/contacts", "Контакты"]]
    : [["/", "Home"], ["/events", "Events"], ["/calendar", "Calendar"], ["/about", "About"], ["/contacts", "Contacts"]];
  return '<nav class="seo-static-nav" aria-label="' + (language === "ru" ? "Основная навигация" : "Main navigation") + '">' +
    labels.map(item => linkFor(item[0], language, item[1])).join("") + "</nav>";
}
function eventCard(event, language) {
  const route = eventPath(event);
  const title = escapeHtml(eventTitle(event, language));
  const description = escapeHtml(eventDescription(event, language));
  const date = escapeHtml(dateLabel(event, language));
  const venue = escapeHtml(event.venue || (language === "ru" ? "Казань" : "Kazan"));
  const state = eventIsPast(event) ? (language === "ru" ? "Завершено" : "Completed") :
    (event.registration_open ? (language === "ru" ? "Регистрация открыта" : "Registration open") : (language === "ru" ? "Событие" : "Event"));
  return '<article class="event-card"><div class="event-body"><div class="event-meta-line"><time>' + date + "</time><span>" + venue +
    '</span></div><h2><a href="' + escapeHtml(localizedPageUrl(route, language)) + '" data-route="' + escapeHtml(route) + '">' + title +
    "</a></h2><p>" + description + '</p><div class="event-bottom"><span>' + escapeHtml(state) + "</span>" +
    linkFor(route, language, language === "ru" ? "Подробнее" : "View event", "text-link") + "</div></div></article>";
}
function staticMain(language, page, events, announcements) {
  const ru = language === "ru";
  const nav = navigation(language);
  const upcoming = events.filter(event => !eventIsPast(event));
  const list = (items, empty) => items.length
    ? '<div class="event-grid">' + items.map(event => eventCard(event, language)).join("") + "</div>"
    : '<p class="seo-empty">' + empty + "</p>";
  let content = "";
  if (page === "home") {
    content = '<section class="container section seo-intro"><p class="eyebrow">' + (ru ? "ОБЩЕЖИТИЕ № 5 КГМУ · КАЗАНЬ" : "KSMU HOSTEL 5 · KAZAN") +
      '</p><h1>' + (ru ? "События и студенческое сообщество общежития № 5 КГМУ" : "KSMU Hostel 5 Events &amp; Student Community") +
      '</h1><p class="seo-tagline">' + (ru ? "Лучшее случается, когда мы вместе." : "Good things happen when we come together.") + '</p><p class="lead">' + (ru
        ? "Открывайте мероприятия, знакомьтесь с соседями и находите новые интересы в сообществе общежития № 5 Казанского государственного медицинского университета."
        : "Discover events, meet your neighbours and find shared interests in the Hostel 5 community at Kazan State Medical University.") +
      '</p><p>' + linkFor("/events", ru ? "Все события" : "Explore all events", "btn btn-primary") + " " +
      linkFor("/about", ru ? "О сообществе" : "About the community", "text-link") + "</p></section>" +
      '<section class="container section"><div class="section-head"><div><p class="eyebrow">' + (ru ? "БЛИЖАЙШИЕ ВСТРЕЧИ" : "UPCOMING GATHERINGS") +
      '</p><h2>' + (ru ? "Предстоящие события" : "What's coming up") + "</h2></div></div>" +
      list(upcoming.slice(0, 6), ru ? "Новые мероприятия скоро появятся здесь." : "New public events will appear here as they are announced.") + "</section>";
  } else if (page === "events" || page === "calendar") {
    content = '<section class="container section seo-intro"><p class="eyebrow">' + (ru ? "КАЛЕНДАРЬ ОБЩЕЖИТИЯ № 5" : "HOSTEL 5 CALENDAR") +
      '</p><h1>' + (page === "calendar" ? (ru ? "Календарь мероприятий KSMU Hostel 5" : "KSMU Hostel 5 event calendar") :
        (ru ? "Мероприятия общежития № 5 КГМУ" : "Events at KSMU Hostel 5")) +
      '</h1><p class="lead">' + (ru ? "Публичные мероприятия и встречи студенческого сообщества в Казани." :
        "Public events and gatherings from the KSMU Hostel 5 student community in Kazan.") + "</p></section>" +
      '<section class="container section">' + list(page === "calendar" ? upcoming : events, ru ? "Опубликованные мероприятия появятся здесь." : "Published events will appear here.") + "</section>";
  } else if (page === "announcements") {
    const items = announcements.map(item => {
      const title = ru ? (item.title_ru || item.title_en || "") : (item.title_en || item.title_ru || "");
      const body = ru ? (item.body_ru || item.body_en || "") : (item.body_en || item.body_ru || "");
      return '<article class="glass panel"><h2>' + escapeHtml(title) + "</h2><p>" + escapeHtml(body) + "</p></article>";
    }).join("");
    content = '<section class="container section seo-intro"><h1>' + (ru ? "Объявления EventHub" : "EventHub announcements") +
      '</h1><p class="lead">' + (ru ? "Новости и объявления сообщества общежития № 5 КГМУ." : "News and updates from the KSMU Hostel 5 community.") +
      "</p></section><section class=\"container section\">" + (items || (ru ? "Новых объявлений пока нет." : "There are no current announcements.")) + "</section>";
  } else if (page === "about") {
    content = '<section class="container section seo-intro"><p class="eyebrow">EVENTHUB · KSMU</p><h1>' +
      (ru ? "О сообществе общежития № 5 КГМУ" : "About the KSMU Hostel 5 community") + "</h1><p class=\"lead\">" +
      (ru
        ? "EventHub помогает жителям общежития № 5 Казанского государственного медицинского университета находить мероприятия, регистрироваться и оставаться на связи."
        : "EventHub helps residents of Hostel 5 at Kazan State Medical University discover public events, register to attend and stay connected.") +
      "</p>" + linkFor("/events", ru ? "Посмотреть мероприятия" : "Discover events", "btn btn-primary") + "</section>";
  } else if (page === "contacts") {
    content = '<section class="container section seo-intro"><h1>' + (ru ? "Контакты EventHub" : "Contact EventHub") +
      '</h1><p class="lead">' + (ru
        ? "По вопросам мероприятий, регистрации или работы сайта обратитесь к команде EventHub через раздел помощи на сайте."
        : "For questions about events, registration or the website, contact the EventHub team through the Help & Support section.") +
      "</p>" + linkFor("/help", ru ? "Помощь и поддержка" : "Help and support", "btn btn-primary") + "</section>";
  } else if (page === "volunteer") {
    content = '<section class="container section seo-intro"><h1>' + (ru ? "Волонтёрство в EventHub" : "Volunteer with EventHub") +
      '</h1><p class="lead">' + (ru
        ? "Помогайте проводить мероприятия общежития № 5 КГМУ. Доступ волонтёров предоставляется администраторами EventHub."
        : "Help deliver events at KSMU Hostel 5. Volunteer access is granted by EventHub administrators.") +
      "</p>" + linkFor("/contacts", ru ? "Связаться с командой" : "Contact the team", "btn btn-primary") + "</section>";
  }
  const footer = '<footer class="container section seo-footer">' +
    linkFor("/events", ru ? "События" : "Events") + " · " + linkFor("/about", ru ? "О нас" : "About") +
    " · " + linkFor("/contacts", ru ? "Контакты" : "Contacts") + "</footer>";
  return nav + content + footer;
}
function eventMain(event, language) {
  const ru = language === "ru";
  const title = eventTitle(event, language);
  const image = absoluteUrl(event.cover_image_url || (Array.isArray(event.media) ? event.media.find(item => item.is_cover)?.url : ""));
  const description = eventDescription(event, language);
  const past = eventIsPast(event);
  const date = dateLabel(event, language);
  const venue = event.venue || (ru ? "Общежитие № 5 КГМУ, Казань" : "KSMU Hostel 5, Kazan");
  const registerRoute = eventPath(event) + "/register";
  return navigation(language) +
    '<article class="container section seo-event"><p class="eyebrow">' + (ru ? "МЕРОПРИЯТИЕ · ОБЩЕЖИТИЕ № 5 КГМУ" : "EVENT · KSMU HOSTEL 5") +
    '</p><p>' + linkFor("/events", ru ? "← Все события" : "← All events", "text-link") + "</p><h1>" + escapeHtml(title) +
    '</h1><p class="lead">' + escapeHtml(description) + '</p><dl><dt>' + (ru ? "Дата и время" : "Date and time") +
    "</dt><dd>" + escapeHtml(date || (ru ? "Дата уточняется" : "Date to be announced")) + "</dd><dt>" +
    (ru ? "Место" : "Venue") + "</dt><dd>" + escapeHtml(venue) + "</dd><dt>" + (ru ? "Статус" : "Status") +
    "</dt><dd>" + (past ? (ru ? "Мероприятие завершено" : "Event completed") :
      (event.registration_open ? (ru ? "Регистрация открыта" : "Registration open") : (ru ? "Опубликовано" : "Published"))) +
    "</dd></dl>" + (image ? '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async" style="max-width:100%;height:auto;border-radius:18px">' : "") +
    (!past && event.registration_open ? "<p>" + linkFor(registerRoute, ru ? "Перейти к регистрации" : "Continue to registration", "btn btn-primary") + "</p>" : "") +
    "<p>" + linkFor("/events", ru ? "Другие мероприятия" : "More events", "text-link") + "</p></article>";
}
function replaceMain(template, content) {
  const result = template.replace(/<main id="app" tabindex="-1">[\s\S]*?<\/main>/i,
    '<main id="app" tabindex="-1">' + content + "</main>");
  if (result === template) throw new Error("index.html does not contain the expected #app mount point.");
  return result;
}
async function writePage(template, route, language, title, description, body, image, schema, englishUrl, russianUrl) {
  const pageUrl = new URL(localizedPageUrl(route, language), ORIGIN).href;
  const mainHtml = replaceMain(template, body);
  const noScriptHtml = '<noscript><div style="position:fixed;inset:0;z-index:100000;overflow:auto;background:#101827;color:#f5f8fb;padding:28px;font:16px/1.6 system-ui,sans-serif"><div style="max-width:1080px;margin:0 auto">' +
    body + '<p>EventHub needs JavaScript for interactive registration and sign-in. Public event information and navigation remain available above.</p></div></div></noscript>';
  const withNoScript = mainHtml.replace(/<noscript>[\s\S]*?<\/noscript>/i, noScriptHtml);
  const html = setHead(withNoScript, {
    language, title, description, canonical: pageUrl, image,
    imageAlt: language === "ru" ? "EventHub — мероприятия общежития № 5 КГМУ" : "EventHub — KSMU Hostel 5 events",
    schema, englishUrl: new URL(englishUrl, ORIGIN).href, russianUrl: new URL(russianUrl, ORIGIN).href
  });
  const destination = filePathForUrl(localizedPageUrl(route, language));
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, html, "utf8");
}
function sitemapXml(entries, buildDate) {
  const urls = entries.flatMap(entry => {
    const englishUrl = new URL(entry.routeUrl, ORIGIN).href;
    const russianUrl = new URL(entry.ruUrl, ORIGIN).href;
    const alternates = '<xhtml:link rel="alternate" hreflang="en" href="' + escapeHtml(englishUrl) + '"/>' +
      '<xhtml:link rel="alternate" hreflang="ru" href="' + escapeHtml(russianUrl) + '"/>' +
      '<xhtml:link rel="alternate" hreflang="x-default" href="' + escapeHtml(englishUrl) + '"/>';
    return [englishUrl, russianUrl].map(pageUrl =>
      "<url><loc>" + escapeHtml(pageUrl) + "</loc><lastmod>" + buildDate +
      "</lastmod><changefreq>" + entry.changefreq + "</changefreq><priority>" + entry.priority + "</priority>" + alternates + "</url>"
    );
  }).join("\n");
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls + "\n</urlset>\n";
}

async function main() {
  const template = await readFile(path.join(OUTPUT, "index.html"), "utf8");
  const [eventPayload, announcementPayload] = await Promise.all([
    fetchJson(EVENTS_URL, "Public events API"),
    fetchJson(ANNOUNCEMENTS_URL, "Public announcements API").catch(error => {
      console.warn("EventHub SEO: announcements could not be fetched: " + error.message);
      return { ok: true, announcements: [] };
    })
  ]);
  if (!eventPayload || eventPayload.ok !== true || !Array.isArray(eventPayload.events)) {
    throw new Error("Public events API returned an unexpected response; refusing to publish an incomplete sitemap.");
  }
  const events = eventPayload.events.filter(event =>
    event && event.id != null && event.status === "active" && (event.active === true || event.active === 1)
  );
  const announcements = announcementPayload && Array.isArray(announcementPayload.announcements)
    ? announcementPayload.announcements.filter(item => item && item.active !== 0 && item.active !== false)
    : [];
  const socialDirectory = path.join(OUTPUT, "assets", "seo");
  await mkdir(path.join(socialDirectory, "events"), { recursive: true });
  await writeFile(path.join(socialDirectory, "eventhub-social-card.png"), makeSocialPng("KSMU HOSTEL 5", "EVENTS AND COMMUNITY"));
  const globalImageUrl = ORIGIN + "/assets/seo/eventhub-social-card.png";
  const entries = [];
  const pages = [
    { route: "/", key: "home", title: ["KSMU Hostel 5 Kazan — Events & Student Community", "События и сообщество общежития № 5 КГМУ"], description: [
      "Discover public events and student community at KSMU Hostel 5 in Kazan, Russia.",
      "Открывайте мероприятия и знакомьтесь с сообществом общежития № 5 Казанского государственного медицинского университета в Казани."
    ] },
    { route: "/events", key: "events", title: ["Events at KSMU Hostel 5 — EventHub", "Мероприятия общежития № 5 КГМУ — EventHub"], description: [
      "Browse public events, gatherings and activities at KSMU Hostel 5 in Kazan.",
      "Афиша публичных мероприятий и встреч общежития № 5 КГМУ в Казани."
    ] },
    { route: "/calendar", key: "calendar", title: ["KSMU Hostel 5 Event Calendar — EventHub", "Календарь мероприятий общежития № 5 КГМУ"], description: [
      "See upcoming and past public events from the KSMU Hostel 5 student community.",
      "Смотрите предстоящие и прошедшие публичные мероприятия сообщества общежития № 5 КГМУ."
    ] },
    { route: "/about", key: "about", title: ["About EventHub — KSMU Hostel 5 Community", "Об EventHub — сообщество общежития № 5 КГМУ"], description: [
      "Learn about EventHub, the public events and community platform for KSMU Hostel 5.",
      "Узнайте об EventHub — платформе мероприятий и сообщества общежития № 5 КГМУ."
    ] },
    { route: "/announcements", key: "announcements", title: ["EventHub Announcements — KSMU Hostel 5", "Объявления EventHub — общежитие № 5 КГМУ"], description: [
      "Read public news and announcements from the KSMU Hostel 5 community.",
      "Читайте новости и объявления сообщества общежития № 5 КГМУ."
    ] },
    { route: "/contacts", key: "contacts", title: ["Contact EventHub — KSMU Hostel 5", "Контакты EventHub — общежитие № 5 КГМУ"], description: [
      "Find support information for KSMU Hostel 5 EventHub visitors and participants.",
      "Информация о поддержке посетителей и участников EventHub общежития № 5 КГМУ."
    ] },
    { route: "/volunteer", key: "volunteer", title: ["Volunteer at KSMU Hostel 5 — EventHub", "Волонтёрство в общежитии № 5 КГМУ"], description: [
      "Learn how to help deliver events at KSMU Hostel 5 through EventHub.",
      "Узнайте, как помогать в проведении мероприятий общежития № 5 КГМУ."
    ] }
  ];
  for (const page of pages) {
    const englishUrl = localizedPageUrl(page.route, "en");
    const russianUrl = localizedPageUrl(page.route, "ru");
    entries.push({ routeUrl: englishUrl, ruUrl: russianUrl, changefreq: "weekly", priority: page.key === "home" ? "1.0" : "0.8" });
    for (const language of ["en", "ru"]) {
      const index = language === "ru" ? 1 : 0;
      const title = page.title[index], description = page.description[index];
      const body = staticMain(language, page.key, events, announcements);
      const schema = siteSchema(language, new URL(localizedPageUrl(page.route, language), ORIGIN).href);
      await writePage(template, page.route, language, title, description, body, globalImageUrl, schema, englishUrl, russianUrl);
    }
  }
  for (const event of events) {
    const route = eventPath(event);
    const englishUrl = localizedPageUrl(route, "en"), russianUrl = localizedPageUrl(route, "ru");
    const titleEn = eventTitle(event, "en") + " — KSMU Hostel 5 | EventHub";
    const titleRu = eventTitle(event, "ru") + " — общежитие № 5 КГМУ | EventHub";
    const descriptionEn = (eventDescription(event, "en") || "Event details, date and venue at KSMU Hostel 5 in Kazan.").slice(0, 300);
    const descriptionRu = (eventDescription(event, "ru") || "Информация о мероприятии, дате и месте проведения в общежитии № 5 КГМУ.").slice(0, 300);
    const imageName = "events/event-" + String(event.id).replace(/[^0-9]/g, "") + ".png";
    const imagePath = path.join(socialDirectory, imageName);
    await mkdir(path.dirname(imagePath), { recursive: true });
    const dateForCard = String(event.event_date || "").replace(/-/g, ".");
    await writeFile(imagePath, makeSocialPng(ruToLatin(eventTitle(event, "en")).toUpperCase(), "KSMU HOSTEL 5 - " + dateForCard));
    const eventImage = ORIGIN + "/assets/seo/" + imageName;
    const cover = absoluteUrl(event.cover_image_url || (Array.isArray(event.media) ? event.media.find(item => item.is_cover)?.url : ""));
    const startDate = localStartDate(event);
    const eventSchema = {
      "@type": "Event", "name": eventTitle(event, "en"), "description": descriptionEn,
      "url": new URL(englishUrl, ORIGIN).href, "image": cover ? [eventImage, cover] : [eventImage],
      "inLanguage": "en",
      "eventStatus": eventIsPast(event) ? "https://schema.org/EventCompleted" : "https://schema.org/EventScheduled",
      "location": { "@type": "Place", "name": event.venue || "KSMU Hostel 5", "address": { "@type": "PostalAddress", "addressLocality": "Kazan", "addressCountry": "RU" } }
    };
    if (startDate) eventSchema.startDate = startDate;
    for (const language of ["en", "ru"]) {
      const ru = language === "ru";
      const title = ru ? titleRu : titleEn;
      const description = ru ? descriptionRu : descriptionEn;
      const localizedSchema = { ...eventSchema, name: eventTitle(event, language), description, inLanguage: language, url: new URL(localizedPageUrl(route, language), ORIGIN).href };
      const schema = { "@context": "https://schema.org", "@graph": [
        { "@type": "WebSite", "@id": ORIGIN + "/#website", "name": "EventHub — KSMU Hostel 5", "url": ORIGIN + "/" },
        localizedSchema
      ] };
      await writePage(template, route, language, title, description, eventMain(event, language), eventImage, schema, englishUrl, russianUrl);
    }
    entries.push({ routeUrl: englishUrl, ruUrl: russianUrl, changefreq: "monthly", priority: "0.7" });
  }
  const buildDate = new Date().toISOString().slice(0, 10);
  await writeFile(path.join(OUTPUT, "sitemap.xml"), sitemapXml(entries, buildDate), "utf8");
  const eventLabel = events.length === 1 ? "bilingual event page" : "bilingual event pages";
  console.log("EventHub SEO prerender: " + pages.length + " bilingual public routes, " + events.length + " " + eventLabel + "; sitemap URLs: " + (entries.length * 2) + ".");
}
main().catch(error => {
  console.error("EventHub SEO prerender failed:", error?.stack || error);
  process.exitCode = 1;
});
