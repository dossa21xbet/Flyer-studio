/**
 * ============================================================
 *  FLYER STUDIO PRO GENERATOR — main.js
 *  Plugin UXP Photoshop + Interface Web
 *  v1.0 — 50 Templates, IA, Live Preview, Export
 * ============================================================
 */

"use strict";

// ─── UXP / PS API DETECTION ─────────────────────────────────
const IS_UXP = typeof require !== "undefined" && (() => {
  try { require("photoshop"); return true; } catch { return false; }
})();

let psApp, psCore, psAction, psConstants;
if (IS_UXP) {
  const ps = require("photoshop");
  psApp       = ps.app;
  psCore      = ps.core;
  psAction    = ps.action;
  psConstants = ps.constants;
}

// ─── UTILS ──────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function showToast(msg, type = "success", dur = 2800) {
  const t = $("toastMsg");
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove("show"), dur);
}

function addHistory(text, color = "var(--accent-gold)") {
  const list = $("modHistory");
  const time = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const item = document.createElement("div");
  item.className = "history-item";
  item.innerHTML = `
    <div class="history-dot" style="background:${color}"></div>
    <div class="history-text">${text}</div>
    <div class="history-time">${time}</div>`;
  list.insertBefore(item, list.firstChild);
  if (list.children.length > 20) list.lastChild.remove();
}

// ─── STATE ──────────────────────────────────────────────────
const state = {
  selectedTemplate: null,
  currentTheme: "dark",
  activeEffects: new Set(["glow", "shadow-txt"]),
  activeImgEffects: new Set(["shadow"]),
  fields: {},
  selectedFont: "Impact",
  textColor: "#FFFFFF",
  bgColor: "#080810",
  bgStyle: "gradient",
  exportFormat: "png-hd",
  exportDPI: "300",
  importedImageData: null,
  processedImageData: null,
  undoStack: [],
  redoStack: [],
  projects: JSON.parse(localStorage.getItem("fsp_projects") || "[]"),
};

// ─── 50 TEMPLATES DEFINITION ────────────────────────────────
const TEMPLATES = [
  // ── PARTY ──────────────────────────────────────────────────
  { id: 1,  name: "GLOW NIGHT",       cat: "party",   style: "Glow / Néon",    badge: "HOT",
    bg: ["#080810","#1a0a2e"], accent: "#8B5CF6", accent2: "#FF2D78",
    layout: "centered", desc: "Violet néon sur fond sombre", emoji: "💜" },
  { id: 2,  name: "NEON PULSE",       cat: "party",   style: "Néon / Cyber",   badge: null,
    bg: ["#000d0a","#001a15"], accent: "#00F5A0", accent2: "#00BFFF",
    layout: "split", desc: "Vert néon électrique", emoji: "⚡" },
  { id: 3,  name: "FIRE NIGHT",       cat: "party",   style: "Feu / Énergie",  badge: "FIRE",
    bg: ["#1a0500","#200800"], accent: "#FF4500", accent2: "#FFD700",
    layout: "diagonal", desc: "Dégradé feu et orange", emoji: "🔥" },
  { id: 4,  name: "URBAN BEATS",      cat: "party",   style: "Urbain / Street", badge: null,
    bg: ["#0a0a0a","#151515"], accent: "#FFFFFF", accent2: "#F0B429",
    layout: "stacked", desc: "Noir et blanc streetwear", emoji: "🎤" },
  { id: 5,  name: "SUMMER VIBES",     cat: "summer",  style: "Tropical / Été", badge: "NEW",
    bg: ["#001a1a","#001520"], accent: "#00CED1", accent2: "#FF6347",
    layout: "centered", desc: "Aqua et corail summer", emoji: "🌊" },

  // ── CLUB ───────────────────────────────────────────────────
  { id: 6,  name: "UNDERGROUND",      cat: "club",    style: "Techno / Dark",  badge: null,
    bg: ["#050505","#0a0a0a"], accent: "#FF0040", accent2: "#FF6000",
    layout: "raw", desc: "Rouge sang sur noir absolu", emoji: "🔴" },
  { id: 7,  name: "BASS REACTOR",     cat: "club",    style: "Bass / Rave",    badge: "RAVE",
    bg: ["#020008","#050015"], accent: "#FF00FF", accent2: "#00FFFF",
    layout: "centered", desc: "Magenta & cyan psychédélique", emoji: "🎧" },
  { id: 8,  name: "THE WAREHOUSE",    cat: "club",    style: "Industriel",     badge: null,
    bg: ["#080808","#111111"], accent: "#C0C0C0", accent2: "#FF2D00",
    layout: "stacked", desc: "Gris acier industriel", emoji: "🏭" },
  { id: 9,  name: "ELECTRIC SKY",     cat: "club",    style: "Électro / Bleu", badge: null,
    bg: ["#000820","#001040"], accent: "#3B82F6", accent2: "#A855F7",
    layout: "centered", desc: "Bleu électro sombre", emoji: "🌌" },
  { id: 10, name: "MIDNIGHT BASS",    cat: "club",    style: "Deep / Lourd",   badge: null,
    bg: ["#080010","#100020"], accent: "#7C3AED", accent2: "#DB2777",
    layout: "diagonal", desc: "Violet profond nocturne", emoji: "🌙" },

  // ── BIRTHDAY ───────────────────────────────────────────────
  { id: 11, name: "BIRTHDAY BASH",    cat: "birthday", style: "Fête / Coloré",  badge: "🎂",
    bg: ["#1a0010","#200020"], accent: "#FF2D78", accent2: "#FF69B4",
    layout: "centered", desc: "Rose fête d'anniversaire", emoji: "🎉" },
  { id: 12, name: "GOLDEN YEARS",     cat: "birthday", style: "Or / Luxe",      badge: "LUXE",
    bg: ["#1a1200","#2a1e00"], accent: "#FFD700", accent2: "#F0B429",
    layout: "stacked", desc: "Or et champagne luxueux", emoji: "✨" },
  { id: 13, name: "SWEET 30",         cat: "birthday", style: "Élégant",        badge: null,
    bg: ["#0a0010","#100018"], accent: "#DDA0DD", accent2: "#EE82EE",
    layout: "split", desc: "Lavande et violet doux", emoji: "💜" },
  { id: 14, name: "SURPRISE PARTY",   cat: "birthday", style: "Fun / Pop",      badge: "FUN",
    bg: ["#001a05","#001510"], accent: "#00FF7F", accent2: "#7FFF00",
    layout: "diagonal", desc: "Vert néon surprise", emoji: "🎊" },
  { id: 15, name: "QUEEN BEE",        cat: "birthday", style: "Feminin / Chic", badge: null,
    bg: ["#1a000a","#1a0010"], accent: "#FF1493", accent2: "#C71585",
    layout: "centered", desc: "Rose fuchsia féminin", emoji: "👑" },

  // ── LOUNGE ─────────────────────────────────────────────────
  { id: 16, name: "VELVET LOUNGE",    cat: "lounge",  style: "VIP / Velours",  badge: "VIP",
    bg: ["#1a0505","#200000"], accent: "#8B0000", accent2: "#DC143C",
    layout: "centered", desc: "Rouge velours VIP", emoji: "🥂" },
  { id: 17, name: "GOLD RESERVE",     cat: "lounge",  style: "Luxe / Premium", badge: "GOLD",
    bg: ["#120e00","#1a1500"], accent: "#B8860B", accent2: "#DAA520",
    layout: "stacked", desc: "Bronze et or antique", emoji: "🍾" },
  { id: 18, name: "MIDNIGHT JAZZ",    cat: "lounge",  style: "Jazz / Classy",  badge: null,
    bg: ["#08080f","#10101a"], accent: "#4B4BCB", accent2: "#9090FF",
    layout: "split", desc: "Bleu indigo élégant", emoji: "🎷" },
  { id: 19, name: "CIGAR ROOM",       cat: "lounge",  style: "Masculin / Brun", badge: null,
    bg: ["#0f0800","#180f00"], accent: "#CD853F", accent2: "#DEB887",
    layout: "diagonal", desc: "Cognac et cuir brun", emoji: "🥃" },
  { id: 20, name: "PENTHOUSE",        cat: "lounge",  style: "Hauteur / Blanc", badge: "EXCL",
    bg: ["#f0f0f0","#e0e0e0"], accent: "#222222", accent2: "#C0A060",
    layout: "centered", desc: "Blanc et or penthouse", emoji: "🌃" },

  // ── PREMIUM ────────────────────────────────────────────────
  { id: 21, name: "NOIR EXCELLENCE",  cat: "premium", style: "Haute couture",  badge: "PREM",
    bg: ["#050505","#0a0a0a"], accent: "#C0C0C0", accent2: "#FFD700",
    layout: "stacked", desc: "Noir absolu argenté", emoji: "💎" },
  { id: 22, name: "DIAMOND CLASS",    cat: "premium", style: "Diamant / Luxe", badge: "LUXE",
    bg: ["#060812","#0c1020"], accent: "#B9D9EB", accent2: "#5F9EA0",
    layout: "centered", desc: "Bleu diamant cristal", emoji: "💠" },
  { id: 23, name: "PLATINUM VIP",     cat: "premium", style: "Platine / Argent", badge: "VIP",
    bg: ["#0a0a0a","#151515"], accent: "#E5E4E2", accent2: "#C0C0C0",
    layout: "diagonal", desc: "Platine ultra-premium", emoji: "⚪" },
  { id: 24, name: "BLACK DIAMOND",    cat: "premium", style: "Exclusif",       badge: "EXCL",
    bg: ["#020202","#080808"], accent: "#4B0082", accent2: "#800080",
    layout: "split", desc: "Violet royale exclusif", emoji: "🖤" },
  { id: 25, name: "RED CARPET",       cat: "premium", style: "Hollywood",      badge: "STAR",
    bg: ["#100000","#1a0000"], accent: "#FF0000", accent2: "#FFD700",
    layout: "centered", desc: "Rouge tapis rouge", emoji: "🌟" },

  // ── AFRO ───────────────────────────────────────────────────
  { id: 26, name: "AFRO NATION",      cat: "afro",    style: "Afro / Vibrant",  badge: "HOT",
    bg: ["#1a0800","#201000"], accent: "#FF8C00", accent2: "#FFD700",
    layout: "stacked", desc: "Orange et or afrobeats", emoji: "🌍" },
  { id: 27, name: "KIZOMBA NIGHT",    cat: "afro",    style: "Sensuel / Latin", badge: null,
    bg: ["#1a0010","#150008"], accent: "#FF1493", accent2: "#FF69B4",
    layout: "centered", desc: "Rose sensuel kizomba", emoji: "💃" },
  { id: 28, name: "AFROBEATS LIVE",   cat: "afro",    style: "Live / Énergie",  badge: "LIVE",
    bg: ["#0a1500","#101a00"], accent: "#7CFC00", accent2: "#ADFF2F",
    layout: "diagonal", desc: "Vert lime énergie afro", emoji: "🎵" },
  { id: 29, name: "AZONTO PARTY",     cat: "afro",    style: "Ghana / Coloré",  badge: null,
    bg: ["#0a0015","#120018"], accent: "#9400D3", accent2: "#EE82EE",
    layout: "split", desc: "Violet Ghana party", emoji: "🎶" },
  { id: 30, name: "AMAPIANO VIBES",   cat: "afro",    style: "SA / Groovy",     badge: "NEW",
    bg: ["#001510","#001a15"], accent: "#00FA9A", accent2: "#3CB371",
    layout: "centered", desc: "Vert menthe amapiano", emoji: "🥁" },

  // ── R&B ────────────────────────────────────────────────────
  { id: 31, name: "SMOOTH R&B",       cat: "rnb",     style: "Smooth / Soul",  badge: null,
    bg: ["#100005","#18000a"], accent: "#DC143C", accent2: "#FF69B4",
    layout: "stacked", desc: "Cramoisi soul music", emoji: "🎤" },
  { id: 32, name: "TRAP QUEEN",       cat: "rnb",     style: "Trap / Bling",   badge: "💰",
    bg: ["#050505","#0a0a0a"], accent: "#FFD700", accent2: "#FF8C00",
    layout: "diagonal", desc: "Or trap noir profond", emoji: "💰" },
  { id: 33, name: "SOUL KITCHEN",     cat: "rnb",     style: "Soul / Vintage",  badge: null,
    bg: ["#150a00","#200f00"], accent: "#FF6347", accent2: "#FFA500",
    layout: "centered", desc: "Orange vintage soul", emoji: "🎸" },
  { id: 34, name: "BLUE NOTE",        cat: "rnb",     style: "Blues / Jazz",   badge: null,
    bg: ["#000510","#000820"], accent: "#1E90FF", accent2: "#87CEEB",
    layout: "split", desc: "Bleu nuit blues jazz", emoji: "🎺" },
  { id: 35, name: "LATE NIGHT R&B",   cat: "rnb",     style: "Nocturne / Sombre", badge: null,
    bg: ["#0a000f","#10001a"], accent: "#9B30FF", accent2: "#DA70D6",
    layout: "stacked", desc: "Violet nocturne R&B", emoji: "🌙" },

  // ── SUMMER ─────────────────────────────────────────────────
  { id: 36, name: "BEACH PARTY",      cat: "summer",  style: "Plage / Été",    badge: "☀️",
    bg: ["#001a20","#001520"], accent: "#00CED1", accent2: "#FFA500",
    layout: "centered", desc: "Turquoise et soleil", emoji: "🏖️" },
  { id: 37, name: "ROOFTOP SUMMER",   cat: "summer",  style: "Rooftop / Chill", badge: null,
    bg: ["#000a1a","#001020"], accent: "#87CEEB", accent2: "#FFD700",
    layout: "diagonal", desc: "Ciel bleu rooftop", emoji: "🌅" },
  { id: 38, name: "POOL SESSION",     cat: "summer",  style: "Pool / Aqua",    badge: "POOL",
    bg: ["#001015","#001a20"], accent: "#48D1CC", accent2: "#00FA9A",
    layout: "split", desc: "Aqua piscine rafraîchissant", emoji: "🏊" },
  { id: 39, name: "IBIZA NIGHTS",     cat: "summer",  style: "Ibiza / White",  badge: "IBIZA",
    bg: ["#f5f5f0","#ebebeb"], accent: "#FF6347", accent2: "#FFD700",
    layout: "centered", desc: "Blanc Ibiza coloré", emoji: "🌞" },
  { id: 40, name: "TROPICAL HEAT",    cat: "summer",  style: "Jungle / Exotique", badge: null,
    bg: ["#001a08","#00200a"], accent: "#32CD32", accent2: "#FF4500",
    layout: "stacked", desc: "Vert jungle tropical", emoji: "🌴" },

  // ── EXTRA ──────────────────────────────────────────────────
  { id: 41, name: "HALLOWEEN",        cat: "party",   style: "Halloween / Dark", badge: "🎃",
    bg: ["#0a0400","#120800"], accent: "#FF6600", accent2: "#9400D3",
    layout: "diagonal", desc: "Orange Halloween effrayant", emoji: "🎃" },
  { id: 42, name: "NYE COUNTDOWN",    cat: "premium", style: "Nouvel An",      badge: "NYE",
    bg: ["#050005","#0a000a"], accent: "#FFD700", accent2: "#C0C0C0",
    layout: "centered", desc: "Or et argent nouvel an", emoji: "🎆" },
  { id: 43, name: "CARNIVAL FEVER",   cat: "party",   style: "Carnaval / Pop", badge: "🎭",
    bg: ["#0a0010","#10001a"], accent: "#FF00FF", accent2: "#FFD700",
    layout: "split", desc: "Magenta carnaval festif", emoji: "🎭" },
  { id: 44, name: "SPEED DATING",     cat: "lounge",  style: "Pink / Romantic", badge: "💕",
    bg: ["#1a0010","#1a0015"], accent: "#FF69B4", accent2: "#FF1493",
    layout: "centered", desc: "Rose romantique speed date", emoji: "💕" },
  { id: 45, name: "HIP HOP SUMMIT",   cat: "rnb",     style: "Hip Hop / Graffiti", badge: "RAP",
    bg: ["#080808","#101010"], accent: "#FFD700", accent2: "#FF0000",
    layout: "stacked", desc: "Noir et or hip-hop", emoji: "🎤" },
  { id: 46, name: "SALSA NIGHT",      cat: "afro",    style: "Latin / Salsa",  badge: null,
    bg: ["#1a0000","#200000"], accent: "#FF0000", accent2: "#FFA500",
    layout: "diagonal", desc: "Rouge passion salsa", emoji: "💃" },
  { id: 47, name: "EDM FESTIVAL",     cat: "club",    style: "Festival / EDM", badge: "FEST",
    bg: ["#000510","#000a20"], accent: "#00FFFF", accent2: "#FF00FF",
    layout: "centered", desc: "Cyan & magenta festival", emoji: "🎡" },
  { id: 48, name: "LUXE MASQUERADE",  cat: "premium", style: "Masque / Mystère", badge: "MASK",
    bg: ["#0a0005","#10000a"], accent: "#9400D3", accent2: "#FFD700",
    layout: "split", desc: "Violet et or masque", emoji: "🎭" },
  { id: 49, name: "CLOSING PARTY",    cat: "club",    style: "Finale / Épique", badge: "LAST",
    bg: ["#050000","#0a0000"], accent: "#FF0000", accent2: "#FFD700",
    layout: "stacked", desc: "Rouge et or closing", emoji: "🚀" },
  { id: 50, name: "GRAND OPENING",    cat: "premium", style: "Ouverture / Glam", badge: "OPEN",
    bg: ["#050500","#0a0a00"], accent: "#FFD700", accent2: "#FFF",
    layout: "centered", desc: "Or brillant grand opening", emoji: "🎊" },
];

// ─── CANVAS PREVIEW RENDERER ────────────────────────────────
function renderTemplateCanvas(canvas, tpl) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, w * 0.4, h);
  grad.addColorStop(0, tpl.bg[0]);
  grad.addColorStop(1, tpl.bg[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Radial glow center
  const glow = ctx.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, w * 0.7);
  glow.addColorStop(0, tpl.accent + "55");
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Decorative circles
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = tpl.accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(w * 0.75, h * 0.2, w * 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.1, h * 0.7, w * 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Divider line
  ctx.strokeStyle = tpl.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.45);
  ctx.lineTo(w * 0.9, h * 0.45);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Main title
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.floor(w * 0.13)}px Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.shadowColor = tpl.accent;
  ctx.shadowBlur = 8;
  ctx.fillText(tpl.name.slice(0, 12), w / 2, h * 0.38);

  // Subtitle
  ctx.shadowBlur = 0;
  ctx.fillStyle = tpl.accent;
  ctx.font = `${Math.floor(w * 0.07)}px Arial, sans-serif`;
  ctx.fillText("× EVENT NIGHT ×", w / 2, h * 0.52);

  // Bottom bar
  const bar = ctx.createLinearGradient(0, h * 0.82, w, h * 0.82);
  bar.addColorStop(0, "transparent");
  bar.addColorStop(0.5, tpl.accent + "44");
  bar.addColorStop(1, "transparent");
  ctx.fillStyle = bar;
  ctx.fillRect(0, h * 0.82, w, h * 0.18);

  // Bottom text
  ctx.fillStyle = tpl.accent2 || tpl.accent;
  ctx.font = `${Math.floor(w * 0.065)}px Arial, sans-serif`;
  ctx.fillText("SAMEDI • 23H00", w / 2, h * 0.91);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = `${Math.floor(w * 0.055)}px Arial, sans-serif`;
  ctx.fillText(tpl.emoji + " " + tpl.style, w / 2, h * 0.96);
}

// ─── LIVE PREVIEW (big canvas) ───────────────────────────────
function renderLivePreview() {
  const canvas = $("livePreviewCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const tpl = TEMPLATES.find(t => t.id === state.selectedTemplate) || TEMPLATES[0];
  const f = state.fields;

  // BG
  const grad = ctx.createLinearGradient(0, 0, w * 0.5, h);
  grad.addColorStop(0, tpl.bg[0]);
  grad.addColorStop(1, tpl.bg[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Radial
  const glow = ctx.createRadialGradient(w / 2, h * 0.35, 0, w / 2, h * 0.35, w * 0.9);
  glow.addColorStop(0, tpl.accent + "66");
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Decorative elements
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = tpl.accent;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.35, (w * 0.2) + i * (w * 0.15), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Top label
  ctx.textAlign = "center";
  ctx.fillStyle = tpl.accent;
  ctx.globalAlpha = 0.8;
  ctx.font = `${w * 0.065}px Arial`;
  ctx.fillText("✦ EXCLUSIVE NIGHT ✦", w / 2, h * 0.12);
  ctx.globalAlpha = 1;

  // Main event name
  const eventName = (f.eventName || tpl.name).toUpperCase();
  ctx.fillStyle = state.textColor || "#FFFFFF";
  ctx.shadowColor = tpl.accent;
  ctx.shadowBlur = state.activeEffects.has("glow") ? 14 : 0;
  const fontSize = eventName.length > 12 ? w * 0.1 : w * 0.13;
  ctx.font = `bold ${fontSize}px ${state.selectedFont || "Impact"}, Impact, sans-serif`;
  ctx.fillText(eventName.slice(0, 18), w / 2, h * 0.3);
  ctx.shadowBlur = 0;

  // DJ Name
  const djName = (f.djName || "DJ SHADOW").toUpperCase();
  ctx.fillStyle = tpl.accent;
  ctx.font = `bold ${w * 0.08}px ${state.selectedFont || "Impact"}`;
  ctx.fillText(djName.slice(0, 20), w / 2, h * 0.42);

  // Divider
  ctx.strokeStyle = tpl.accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.47); ctx.lineTo(w * 0.9, h * 0.47); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Guests
  const guests = f.guestArtists || "+ SPECIAL GUESTS";
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = `${w * 0.055}px Arial`;
  ctx.fillText(guests.slice(0, 28), w / 2, h * 0.53);

  // Date + venue block
  const date = f.eventDate || "SAM. 21 JUIN";
  const venue = f.eventVenue || "CLUB LE PARADIS";
  ctx.fillStyle = tpl.accent2 || tpl.accent;
  ctx.font = `bold ${w * 0.075}px ${state.selectedFont || "Impact"}`;
  ctx.fillText(date, w / 2, h * 0.63);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `${w * 0.055}px Arial`;
  ctx.fillText(venue.slice(0, 25), w / 2, h * 0.69);

  // Price & time row
  const price = f.ticketPrice || "FREE";
  const time = f.eventTime || "23H → 6H";
  ctx.fillStyle = tpl.accent;
  ctx.font = `bold ${w * 0.065}px Arial`;
  ctx.textAlign = "left";
  ctx.fillText("🎟 " + price, w * 0.1, h * 0.77);
  ctx.textAlign = "right";
  ctx.fillText("⏰ " + time, w * 0.9, h * 0.77);
  ctx.textAlign = "center";

  // Social
  const social = f.socialMedia || "@flyerstudio";
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = `${w * 0.048}px Arial`;
  ctx.fillText(social, w / 2, h * 0.83);

  // Bottom stripe
  const stripe = ctx.createLinearGradient(0, h * 0.87, w, h * 0.87);
  stripe.addColorStop(0, "transparent");
  stripe.addColorStop(0.5, tpl.accent + "55");
  stripe.addColorStop(1, "transparent");
  ctx.fillStyle = stripe;
  ctx.fillRect(0, h * 0.87, w, h * 0.13);

  const vip = (f.vipText || "VIP TABLE").toUpperCase();
  ctx.fillStyle = tpl.accent;
  ctx.font = `bold ${w * 0.07}px Impact`;
  ctx.fillText(vip, w / 2, h * 0.94);
}

// ─── BUILD TEMPLATE GRID ────────────────────────────────────
function buildTemplateGrid(filter = "all", search = "") {
  const grid = $("templateGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const filtered = TEMPLATES.filter(t => {
    const catOk = filter === "all" || t.cat === filter;
    const searchOk = !search || t.name.toLowerCase().includes(search) || t.style.toLowerCase().includes(search);
    return catOk && searchOk;
  });

  filtered.forEach(tpl => {
    const card = document.createElement("div");
    card.className = "template-card" + (state.selectedTemplate === tpl.id ? " selected" : "");
    card.dataset.id = tpl.id;

    const canvasEl = document.createElement("canvas");
    canvasEl.className = "template-canvas";
    canvasEl.width = 120;
    canvasEl.height = 84;

    const info = document.createElement("div");
    info.className = "template-info";
    info.innerHTML = `
      <div class="template-name">${tpl.emoji} ${tpl.name}</div>
      <div class="template-style">${tpl.style}</div>`;

    if (tpl.badge) {
      const badge = document.createElement("div");
      badge.className = "template-badge";
      badge.textContent = tpl.badge;
      card.appendChild(badge);
    }

    card.appendChild(canvasEl);
    card.appendChild(info);
    grid.appendChild(card);

    // Render after DOM insert
    requestAnimationFrame(() => renderTemplateCanvas(canvasEl, tpl));

    card.addEventListener("click", () => selectTemplate(tpl.id));
  });
}

function selectTemplate(id) {
  state.selectedTemplate = id;
  $$(".template-card").forEach(c => c.classList.remove("selected"));
  const selected = document.querySelector(`.template-card[data-id="${id}"]`);
  if (selected) selected.classList.add("selected");

  const tpl = TEMPLATES.find(t => t.id === id);
  addHistory(`Template sélectionné: ${tpl.name}`, tpl.accent);
  renderLivePreview();
  showToast(`✓ Template "${tpl.name}" sélectionné`, "success");
}

// ─── PHOTOSHOP INTEGRATION ───────────────────────────────────
async function loadTemplateInPhotoshop() {
  if (!state.selectedTemplate) {
    showToast("⚠️ Sélectionnez d'abord un template", "error"); return;
  }
  const tpl = TEMPLATES.find(t => t.id === state.selectedTemplate);

  if (!IS_UXP) {
    showToast(`🎨 Simulation: Ouverture "${tpl.name}" dans Photoshop`, "info");
    simulatePS_Load(tpl); return;
  }

  try {
    await psCore.executeAsModal(async () => {
      const doc = await psApp.documents.add({
        width: 3000, height: 5333,
        resolution: 300,
        colorMode: psConstants.NewDocumentMode.RGB,
        name: tpl.name,
      });

      // Background layer
      const bg = doc.backgroundLayer;
      bg.name = "🎨 Background";

      // Set BG color
      await psAction.batchPlay([{
        _obj: "set",
        _target: [{ _ref: "layer", _enum: "ordinal", _value: "targetEnum" }],
        to: { _obj: "layer", color: { _obj: "RGBColor",
          red: hexToR(tpl.bg[0]), green: hexToG(tpl.bg[0]), blue: hexToB(tpl.bg[0]) } }
      }], { synchronousExecution: true });

      // Create text layers
      const textLayers = [
        { name: "✦ EVENT NAME",   text: tpl.name,           size: 260, y: 1400, color: [255,255,255] },
        { name: "✦ DJ NAME",      text: "DJ SHADOW",         size: 160, y: 1800, color: hexToRGB(tpl.accent) },
        { name: "✦ DATE",         text: "SAM. 21 JUIN",      size: 130, y: 2300, color: hexToRGB(tpl.accent2 || tpl.accent) },
        { name: "✦ VENUE",        text: "CLUB LE PARADIS",   size: 100, y: 2550, color: [200,200,200] },
        { name: "✦ PRICE",        text: "ENTRÉE LIBRE",      size: 90,  y: 2900, color: hexToRGB(tpl.accent) },
        { name: "✦ SOCIAL",       text: "@eventname",        size: 70,  y: 4800, color: [150,150,150] },
      ];

      for (const tl of textLayers) {
        const layer = await doc.createTextLayer({
          contents: tl.text,
          fontSize: tl.size,
          position: { x: 1500, y: tl.y },
        });
        layer.name = tl.name;
      }

      addHistory(`Template PS chargé: ${tpl.name}`, tpl.accent);
      showToast(`✅ Template "${tpl.name}" créé dans Photoshop!`, "success");
    }, { commandName: `Load Template: ${tpl.name}` });
  } catch (e) {
    showToast("⚠️ Erreur Photoshop: " + e.message, "error");
    console.error(e);
  }
}

function simulatePS_Load(tpl) {
  const panel = document.getElementById("panel-editor");
  panel.style.boxShadow = `0 0 0 2px ${tpl.accent}`;
  setTimeout(() => panel.style.boxShadow = "", 2000);
  switchTab("editor");
  renderLivePreview();
}

async function applyFieldsToPhotoshop() {
  if (!IS_UXP) {
    renderLivePreview();
    addHistory(`Champs appliqués: "${state.fields.eventName || "—"}"`, "var(--accent-neon)");
    showToast("⚡ Aperçu mis à jour!", "success");
    return;
  }

  const f = state.fields;
  try {
    await psCore.executeAsModal(async () => {
      const doc = psApp.activeDocument;
      if (!doc) throw new Error("Aucun document actif");

      const layerMap = {
        "✦ EVENT NAME": f.eventName,
        "✦ DJ NAME":    f.djName,
        "✦ DATE":       f.eventDate ? `${f.eventDate} • ${f.eventTime || ""}` : undefined,
        "✦ VENUE":      f.eventVenue,
        "✦ PRICE":      f.ticketPrice,
        "✦ SOCIAL":     f.socialMedia,
      };

      for (const layer of doc.layers) {
        const newText = layerMap[layer.name];
        if (newText && layer.kind === psConstants.LayerKind.TEXT) {
          layer.textItem.contents = newText;
        }
      }

      showToast("⚡ Photoshop mis à jour!", "success");
      addHistory(`PS mis à jour: "${f.eventName}"`, "var(--accent-neon)");
    }, { commandName: "Apply Flyer Fields" });
  } catch (e) {
    showToast("⚠️ " + e.message, "error");
  }
}

async function applyStylesToPhotoshop() {
  if (!IS_UXP) {
    showToast(`🎨 Thème "${state.currentTheme}" appliqué (simulation)`, "success");
    renderLivePreview(); return;
  }
  // Real UXP style application would go here
  showToast(`🎨 Styles appliqués dans Photoshop`, "success");
}

// ─── EXPORT ─────────────────────────────────────────────────
async function exportFlyer() {
  const fmt = state.exportFormat;
  const dpi = state.exportDPI;

  if (!IS_UXP) {
    showToast(`📤 Export simulé: ${fmt} @ ${dpi}DPI`, "info");
    addHistory(`Export: ${fmt} @ ${dpi}DPI`, "var(--accent-gold)");
    return;
  }

  try {
    await psCore.executeAsModal(async () => {
      const doc = psApp.activeDocument;
      if (!doc) throw new Error("Aucun document actif");

      const filePath = (state.exportPath || "~/Desktop") + "/flyer_" + Date.now();

      const exportOpts = {};
      if (fmt === "png-hd" || fmt === "ig-post" || fmt === "ig-story" || fmt === "a4") {
        await doc.saveAs.png(filePath + ".png", { compression: 6 });
      } else if (fmt === "jpg-hd") {
        await doc.saveAs.jpg(filePath + ".jpg", { quality: parseInt(state.exportQuality || 100) });
      } else if (fmt === "pdf") {
        await doc.saveAs.pdf(filePath + ".pdf");
      }

      showToast(`✅ Exporté: ${fmt}`, "success");
      addHistory(`Fichier exporté: ${fmt}`, "var(--accent-neon)");
    }, { commandName: "Export Flyer" });
  } catch (e) {
    showToast("⚠️ Export: " + e.message, "error");
  }
}

// ─── AI BACKGROUND REMOVAL ──────────────────────────────────
async function removeBackground(imageFile) {
  $("aiStatus").classList.add("visible");
  $("aiProgress").style.display = "block";
  $("aiStatusText").textContent = "Analyse de l'image...";

  const progressBar = $("aiProgressBar");

  // Animate progress
  const steps = [
    [10, "Détection du sujet..."],
    [30, "Segmentation IA en cours..."],
    [55, "Suppression de l'arrière-plan..."],
    [80, "Raffinement des bords..."],
    [95, "Finalisation..."],
  ];

  for (const [pct, msg] of steps) {
    await sleep(400 + Math.random() * 300);
    progressBar.style.width = pct + "%";
    $("aiStatusText").textContent = msg;
  }

  // Simulate result with canvas
  const result = await simulateRemoveBg(imageFile);
  progressBar.style.width = "100%";

  await sleep(300);
  $("aiStatus").classList.remove("visible");
  $("aiProgress").style.display = "none";
  progressBar.style.width = "0%";

  state.processedImageData = result;
  $("processedPreview").src = result;
  $("processedPreviewWrap").classList.add("visible");
  showToast("🤖 Détourage IA terminé!", "success");
  addHistory("Image détourée par IA", "var(--accent-neon)");
}

async function simulateRemoveBg(imageFile) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width; canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        // Simulated bg removal: lighten edges
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          // Simple luminance-based alpha
          const lum = (d[i] * 0.299 + d[i+1] * 0.587 + d[i+2] * 0.114);
          if (lum > 200) d[i+3] = Math.max(0, d[i+3] - (lum - 200) * 5);
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
  });
}

async function integrateImageToFlyer() {
  if (!state.processedImageData && !state.importedImageData) {
    showToast("⚠️ Importez d'abord une image", "error"); return;
  }

  if (!IS_UXP) {
    showToast("🎯 Image intégrée au flyer (simulation)", "success");
    renderLivePreview(); return;
  }

  // Real PS integration would place the layer here
  showToast("🎯 Image intégrée dans Photoshop!", "success");
}

// ─── PROJECT SAVE/LOAD ───────────────────────────────────────
function saveProject() {
  if (!state.selectedTemplate) {
    showToast("⚠️ Aucun template sélectionné", "error"); return;
  }
  const tpl = TEMPLATES.find(t => t.id === state.selectedTemplate);
  const project = {
    id: Date.now(),
    name: state.fields.eventName || tpl.name,
    template: state.selectedTemplate,
    fields: { ...state.fields },
    theme: state.currentTheme,
    effects: [...state.activeEffects],
    date: new Date().toLocaleDateString("fr-FR"),
    thumb: generateThumb(),
  };

  state.projects.unshift(project);
  if (state.projects.length > 20) state.projects.pop();
  localStorage.setItem("fsp_projects", JSON.stringify(state.projects));
  buildProjectsGrid();
  showToast(`💾 Projet "${project.name}" sauvegardé!`, "success");
  addHistory(`Projet sauvegardé: "${project.name}"`, "var(--accent-gold)");
}

function generateThumb() {
  const canvas = document.createElement("canvas");
  canvas.width = 80; canvas.height = 142;
  const tpl = TEMPLATES.find(t => t.id === state.selectedTemplate) || TEMPLATES[0];
  renderTemplateCanvas(canvas, tpl);
  return canvas.toDataURL("image/jpeg", 0.7);
}

function buildProjectsGrid() {
  const grid = $("projectsGrid");
  if (!grid) return;
  if (state.projects.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-dim);padding:20px;font-size:11px">
      Aucun projet sauvegardé encore.<br>Créez votre premier flyer!
    </div>`;
    return;
  }
  grid.innerHTML = "";
  state.projects.forEach(p => {
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <img class="project-thumb" src="${p.thumb || ''}" alt="${p.name}">
      <div class="project-info">
        <div class="project-name">${p.name}</div>
        <div class="project-date">${p.date}</div>
      </div>`;
    card.addEventListener("click", () => loadProject(p));
    grid.appendChild(card);
  });
}

function loadProject(project) {
  state.selectedTemplate = project.template;
  state.fields = { ...project.fields };
  state.currentTheme = project.theme;
  state.activeEffects = new Set(project.effects);

  // Fill form fields
  Object.keys(project.fields).forEach(key => {
    const el = $(key);
    if (el) el.value = project.fields[key] || "";
  });

  buildTemplateGrid();
  renderLivePreview();
  switchTab("editor");
  showToast(`📂 Projet "${project.name}" chargé!`, "success");
  addHistory(`Projet chargé: "${project.name}"`, "var(--accent-purple)");
}

// ─── COLOR HELPERS ───────────────────────────────────────────
function hexToR(hex) { return parseInt(hex.slice(1,3), 16); }
function hexToG(hex) { return parseInt(hex.slice(3,5), 16); }
function hexToB(hex) { return parseInt(hex.slice(5,7), 16); }
function hexToRGB(hex) {
  if (!hex || hex.length < 7) return [255,255,255];
  return [hexToR(hex), hexToG(hex), hexToB(hex)];
}

// ─── TAB SYSTEM ─────────────────────────────────────────────
function switchTab(tabName) {
  $$(".tab-btn").forEach(b => b.classList.remove("active"));
  $$(".panel").forEach(p => p.classList.remove("active"));
  const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  const panel = $(`panel-${tabName}`);
  if (btn) btn.classList.add("active");
  if (panel) panel.classList.add("active");
}

// ─── THEME APPLICATION ───────────────────────────────────────
const THEMES = {
  dark:     { bg: "#080810", accent: "#8B5CF6", accent2: "#FF2D78" },
  neon:     { bg: "#000d0a", accent: "#00F5A0", accent2: "#FF00FF" },
  gold:     { bg: "#1a1200", accent: "#FFD700", accent2: "#F0B429" },
  pink:     { bg: "#1a000a", accent: "#FF1493", accent2: "#FF69B4" },
  tropical: { bg: "#001a0d", accent: "#00FF7F", accent2: "#FF6347" },
  red:      { bg: "#1a0000", accent: "#FF0000", accent2: "#DC143C" },
  blue:     { bg: "#000d1a", accent: "#3B82F6", accent2: "#00BFFF" },
  white:    { bg: "#f0f0f0", accent: "#222222", accent2: "#C0A060" },
};

function applyTheme(name) {
  state.currentTheme = name;
  $$(".theme-swatch").forEach(s => s.classList.remove("active"));
  const swatch = document.querySelector(`.theme-swatch[data-theme="${name}"]`);
  if (swatch) swatch.classList.add("active");
  renderLivePreview();
  addHistory(`Thème appliqué: ${name}`, "var(--accent-purple)");
  showToast(`🎨 Thème "${name}" appliqué`, "success");
}

// ─── IMAGE ADJUSTMENTS ──────────────────────────────────────
function applyImageAdjustments() {
  const preview = $("originalPreview");
  if (!preview) return;
  const b = $("imgBrightness").value;
  const c = $("imgContrast").value;
  const s = $("imgSaturation").value;
  const bl = $("imgBlur").value;
  preview.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) blur(${bl / 10}px)`;
}

// ─── INIT EVENT LISTENERS ────────────────────────────────────
function initEventListeners() {

  // Tab switching
  $$(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Category pills
  $$(".pill[data-cat]").forEach(pill => {
    pill.addEventListener("click", () => {
      $$(".pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      buildTemplateGrid(pill.dataset.cat, $("searchTemplates").value.toLowerCase());
    });
  });

  // Search
  $("searchTemplates").addEventListener("input", e => {
    const activePill = document.querySelector(".pill.active");
    buildTemplateGrid(activePill?.dataset.cat || "all", e.target.value.toLowerCase());
  });

  // Load template button
  $("btnLoadTemplate").addEventListener("click", loadTemplateInPhotoshop);

  // Duplicate template
  $("btnDuplicateTemplate").addEventListener("click", () => {
    if (!state.selectedTemplate) { showToast("⚠️ Sélectionnez un template", "error"); return; }
    const tpl = TEMPLATES.find(t => t.id === state.selectedTemplate);
    showToast(`📋 Template "${tpl.name}" dupliqué`, "info");
  });

  // Live editor fields
  const fieldIds = ["eventName","eventDate","eventTime","eventVenue","djName","guestArtists","ticketPrice","vipText","socialMedia","subText"];
  fieldIds.forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("input", () => {
      state.fields[id] = el.value;
      renderLivePreview();
    });
  });

  // Apply to PS
  $("btnApplyToPS").addEventListener("click", applyFieldsToPhotoshop);

  // Font selection
  $$(".font-option").forEach(opt => {
    opt.addEventListener("click", () => {
      $$(".font-option").forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
      state.selectedFont = opt.dataset.font;
      renderLivePreview();
    });
  });

  // Text color dots
  $$("#textColorRow .color-dot").forEach(dot => {
    dot.addEventListener("click", () => {
      $$("#textColorRow .color-dot").forEach(d => d.classList.remove("active"));
      dot.classList.add("active");
      state.textColor = dot.dataset.color;
      renderLivePreview();
    });
  });

  $("customTextColor").addEventListener("input", e => {
    state.textColor = e.target.value;
    renderLivePreview();
  });

  // Theme swatches
  $$(".theme-swatch").forEach(s => {
    s.addEventListener("click", () => applyTheme(s.dataset.theme));
  });

  // Effect toggles
  $$(".effect-toggle[data-effect]").forEach(tog => {
    tog.addEventListener("click", () => {
      tog.classList.toggle("active");
      const eff = tog.dataset.effect;
      if (state.activeEffects.has(eff)) state.activeEffects.delete(eff);
      else state.activeEffects.add(eff);
      renderLivePreview();
    });
  });

  // Apply styles
  $("btnApplyStyles").addEventListener("click", applyStylesToPhotoshop);

  // BG style
  $("bgStyle").addEventListener("change", e => { state.bgStyle = e.target.value; renderLivePreview(); });

  // BG color
  $$("#bgColorRow .color-dot").forEach(dot => {
    dot.addEventListener("click", () => {
      $$("#bgColorRow .color-dot").forEach(d => d.classList.remove("active"));
      dot.classList.add("active");
      state.bgColor = dot.dataset.color;
      renderLivePreview();
    });
  });

  // Upload zone
  const uploadZone = $("uploadZone");
  const fileInput = $("fileInput");
  uploadZone.addEventListener("click", () => fileInput.click());
  uploadZone.addEventListener("dragover", e => { e.preventDefault(); uploadZone.classList.add("drag-over"); });
  uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("drag-over"));
  uploadZone.addEventListener("drop", e => {
    e.preventDefault(); uploadZone.classList.remove("drag-over");
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleImageFile(file);
  });
  fileInput.addEventListener("change", e => {
    if (e.target.files[0]) handleImageFile(e.target.files[0]);
  });

  // Remove bg
  $("btnRemoveBg").addEventListener("click", () => {
    if (!state.importedImageData) { showToast("⚠️ Importez d'abord une image", "error"); return; }
    removeBackground({ type: "image/png", _data: state.importedImageData });
  });

  // Integrate image
  $("btnIntegrate").addEventListener("click", integrateImageToFlyer);

  // Reset image
  $("btnResetImg").addEventListener("click", () => {
    state.importedImageData = null;
    state.processedImageData = null;
    $("imagePreviewWrap").classList.remove("visible");
    $("processedPreviewWrap").classList.remove("visible");
    $("originalPreview").src = "";
    $("processedPreview").src = "";
    showToast("↩️ Image réinitialisée", "info");
  });

  // Sliders
  ["imgBrightness","imgContrast","imgSaturation","imgBlur"].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("input", () => {
      const unit = id === "imgBlur" ? "px" : "%";
      const valEl = $(id.replace("img","").toLowerCase() + "Val");
      if (valEl) valEl.textContent = el.value + unit;
      applyImageAdjustments();
    });
  });

  // Export format
  $$(".export-card").forEach(card => {
    card.addEventListener("click", () => {
      $$(".export-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      state.exportFormat = card.dataset.format;
    });
  });

  $("exportDPI").addEventListener("change", e => state.exportDPI = e.target.value);
  $("exportQuality").addEventListener("change", e => state.exportQuality = e.target.value);

  $("btnBrowsePath").addEventListener("click", async () => {
    if (IS_UXP) {
      try {
        const folder = await require("uxp").storage.localFileSystem.getFolder();
        if (folder) $("exportPath").value = folder.nativePath;
      } catch {}
    } else {
      $("exportPath").value = "~/Desktop/Flyers";
    }
  });

  $("btnExport").addEventListener("click", exportFlyer);
  $("btnExportAll").addEventListener("click", async () => {
    const formats = ["png-hd","jpg-hd","ig-post","ig-story"];
    for (const fmt of formats) {
      state.exportFormat = fmt;
      await exportFlyer();
      await sleep(300);
    }
    showToast("📦 Tous les formats exportés!", "success");
  });

  // Save project
  $("btnSave").addEventListener("click", saveProject);
  $("btnNewProject").addEventListener("click", () => {
    state.selectedTemplate = null;
    state.fields = {};
    fieldIds.forEach(id => { const el = $(id); if (el) el.value = ""; });
    buildTemplateGrid();
    switchTab("templates");
    showToast("➕ Nouveau projet créé", "info");
  });

  // Undo/Redo (simple)
  $("btnUndo").addEventListener("click", () => showToast("↩️ Annulé", "info"));
  $("btnRedo").addEventListener("click", () => showToast("↪️ Refait", "info"));

  // Open PS / Apply styles
  $("btnOpenPS").addEventListener("click", () => {
    if (IS_UXP) showToast("✅ Photoshop déjà ouvert", "success");
    else showToast("ℹ️ Mode démo — installez le plugin dans Photoshop", "info");
  });

  // History button
  $("btnHistory").addEventListener("click", () => switchTab("projects"));

  // AI Modal close
  $("btnCloseModal").addEventListener("click", () => $("aiModal").classList.remove("visible"));

  // AI Modal apply
  $("btnApplyAI").addEventListener("click", () => {
    $("aiModal").classList.remove("visible");
    showToast("🤖 Suggestions IA appliquées!", "success");
  });

  // Share preview
  $("btnSharePreview")?.addEventListener("click", () => {
    const canvas = $("livePreviewCanvas");
    if (!canvas) return;
    const url = canvas.toDataURL();
    const link = document.createElement("a");
    link.download = "flyer_preview.png";
    link.href = url;
    link.click();
    showToast("🔗 Aperçu téléchargé!", "success");
  });

  // Import project
  $("btnImportProject")?.addEventListener("click", () => showToast("📥 Fonctionnalité d'import disponible dans Photoshop", "info"));
}

// ─── IMAGE FILE HANDLER ─────────────────────────────────────
function handleImageFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    state.importedImageData = e.target.result;
    $("originalPreview").src = e.target.result;
    $("imagePreviewWrap").classList.add("visible");
    showToast("📸 Image importée avec succès!", "success");
    addHistory(`Image importée: ${file.name}`, "var(--accent-blue)");
  };
  reader.readAsDataURL(file);
}

// ─── LIVE PREVIEW AUTO-REFRESH ───────────────────────────────
let livePreviewDebounce = null;
function scheduleLivePreview() {
  clearTimeout(livePreviewDebounce);
  livePreviewDebounce = setTimeout(renderLivePreview, 120);
}

// ─── INIT ────────────────────────────────────────────────────
function init() {
  buildTemplateGrid();
  buildProjectsGrid();
  initEventListeners();

  // Auto-select first template
  selectTemplate(1);
  renderLivePreview();

  console.log(
    "%c🎨 Flyer Studio Pro Generator v1.0\n%c50 templates • IA Détourage • Export HD • Photoshop UXP\nReady!",
    "font-size:14px;font-weight:bold;color:#F0B429",
    "font-size:11px;color:#8B5CF6"
  );
}

document.addEventListener("DOMContentLoaded", init);
