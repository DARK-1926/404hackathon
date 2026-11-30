/* The 404 Séance.
   A missing page has "passed on". Its spirit is still at the board: put your hand on the
   planchette and it drags it (and your cursor) across a candle-lit talking board to spell
   the page you actually meant. Built on three.js (MIT). Everything else is drawn in code. */
// three.js is loaded on demand, so the page (and every way home) works even if the CDN is unreachable.
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
let THREE = null;

const $ = (s) => document.querySelector(s);
const I18N = window.PORT_I18N;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================= 1. Where were they going? ================= */
const QUAYS = [
  { path: "/", words: ["home", "index", "harbour", "harbor", "main", "start", "port"] },
  { path: "/timetable", words: ["timetable", "schedule", "times", "ferries", "routes", "calendar", "blog", "posts", "news", "events"] },
  { path: "/lighthouse", words: ["lighthouse", "light", "keeper", "beam", "contact", "help", "support", "faq"] },
  { path: "/about", words: ["about", "story", "team", "who", "info", "credits", "me", "us"] }
];
let raw = location.pathname;
try { raw = decodeURIComponent(raw); } catch {}
const path = raw.length > 40 ? raw.slice(0, 38) + "…" : raw || "/";
function lev(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function guess(p) {
  let best = { path: "/", score: Infinity };
  for (const part of p.toLowerCase().split(/[\/\-_.\s?#=&]+/).filter(Boolean))
    for (const q of QUAYS) for (const w of q.words) {
      const d = lev(part, w) / w.length;
      if (d < best.score) best = { path: q.path, score: d };
    }
  return best.score <= 0.45 ? best.path : "/";
}
let target = guess(raw);
const wordOf = (t) => (t === "/" ? "HOME" : t.slice(1).toUpperCase());

/* ================= 2. Language ================= */
const nav2 = (navigator.language || "en").slice(0, 2);
let lang = store.get("port.lang", null) || (nav2 in I18N ? nav2 : "en");
const t = (k) => I18N[lang][k] ?? I18N.en[k];
const fill = (s, x = {}) => { let o = s.replaceAll("{path}", path).replaceAll("{guess}", target); for (const k in x) o = o.replaceAll("{" + k + "}", x[k]); return o; };
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  $("#lanText").placeholder = t("lanterns")[0];
  if (!$("#follow").hidden) $("#followTxt").textContent = fill(t("follow"));
  renderLanterns(); renderMute(); renderLog();
}
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; store.set("port.lang", lang); applyLang(); }));

/* ================= 3. Escape routes (always there) ================= */
$("#path").textContent = path;
$("#guessText").textContent = target;
$("#guessLink").href = target;
if (target === "/") $("#guessLink").hidden = true;
$("#back").addEventListener("click", () => {
  let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
  if (history.length > 1 && same) history.back(); else location.href = "/";
});

/* ================= 4. Log + candles (guestbook) ================= */
const log = store.get("port.slog", {});
const STAMPS = [["answer", "☾"], ["listen", "✋"], ["candle", "🕯"]];
function stamp(id) { if (!log[id]) { log[id] = 1; store.set("port.slog", log); renderLog(id); } }
function renderLog(fresh) {
  const ul = $("#log"); ul.innerHTML = "";
  STAMPS.forEach(([k, icon], i) => {
    const li = document.createElement("li");
    li.className = "stamp" + (log[k] ? " is-on" : "") + (fresh === k ? " is-new" : "");
    li.textContent = log[k] ? icon : "?";
    li.setAttribute("aria-label", log[k] ? t("stamps")[i] : "?"); li.title = log[k] ? t("stamps")[i] : "???";
    ul.append(li);
  });
  $("#logCount").textContent = STAMPS.filter(([k]) => log[k]).length + "/3";
}
function renderLanterns() {
  const mine = store.get("port.candles", []);
  const all = [...t("lanterns").map((x) => ({ x, seed: 1 })), ...mine.map((x) => ({ x }))].slice(-8);
  const ul = $("#lanterns"); ul.innerHTML = "";
  all.forEach((l, i) => { const li = document.createElement("li"); li.className = "lantern" + (l.seed ? "" : " lantern--mine"); li.style.setProperty("--i", i); li.textContent = l.x; ul.append(li); });
}
$("#lanForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#lanText").value.trim().slice(0, 60); if (!v) return;
  const mine = store.get("port.candles", []); mine.push(v); store.set("port.candles", mine.slice(-5));
  $("#lanText").value = ""; renderLanterns(); stamp("candle"); $("#lanStatus").textContent = t("lanterned");
});

/* ================= 5. Subtitles ================= */
const subs = $("#subs"), live = $("#live");
let subTimer = null;
function say(lines, cls = "") {
  clearTimeout(subTimer);
  const all = lines.map((l) => fill(l));
  live.textContent = all.join(" ");
  subs.className = "subs" + (cls ? " subs--" + cls : "");
  return new Promise((res) => {
    let i = 0;
    const next = () => {
      subs.textContent = all[i++];
      subTimer = setTimeout(i < all.length ? next : res, 1500 + all[i - 1].length * 34);
    };
    next();
  });
}

/* ================= 6. Sound (silent until pressed) ================= */
const sound = (() => {
  let ctx, master, wet, on = false, scrapeGain = null;
  const noiseBuf = (secs, brown) => {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    return b;
  };
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    // a small stone room: generated impulse response
    const ir = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = 0.55; wet.connect(verb).connect(master);
    // room tone: a low A-minor pad that breathes
    const padF = ctx.createBiquadFilter(); padF.type = "lowpass"; padF.frequency.value = 700; padF.Q.value = 0.7;
    const padG = ctx.createGain(); padG.gain.value = 0.05; padF.connect(padG); padG.connect(master); padG.connect(wet);
    [[110, -6], [110, 5], [164.8, 3], [261.6, -4], [329.6, 7]].forEach(([f, det], i) => {
      const o = ctx.createOscillator(); o.type = i < 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = det;
      const g = ctx.createGain(); g.gain.value = i < 2 ? 0.5 : 0.22; o.connect(g).connect(padF); o.start();
    });
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = 320; lfo.connect(lfoG).connect(padF.frequency); lfo.start();
    // air moving through the room
    const air = ctx.createBufferSource(); air.buffer = noiseBuf(4, true); air.loop = true;
    const airF = ctx.createBiquadFilter(); airF.type = "lowpass"; airF.frequency.value = 500;
    const airG = ctx.createGain(); airG.gain.value = 0.05; air.connect(airF).connect(airG).connect(master); air.start();
    // the planchette scraping on wood (gain follows its speed)
    const sc = ctx.createBufferSource(); sc.buffer = noiseBuf(2, false); sc.loop = true;
    const scF = ctx.createBiquadFilter(); scF.type = "bandpass"; scF.frequency.value = 850; scF.Q.value = 0.9;
    scrapeGain = ctx.createGain(); scrapeGain.gain.value = 0; sc.connect(scF).connect(scrapeGain); scrapeGain.connect(master); scrapeGain.connect(wet); sc.start();
    // candle crackle: small random pops
    setInterval(() => { if (on && Math.random() < 0.5) pop(2500 + Math.random() * 3000, 0.03 + Math.random() * 0.04, 0.03); }, 380);
  }
  function pop(freq, vol, dur) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(0.1, false);
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 2;
    const g = ctx.createGain(), now = ctx.currentTime; g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(f).connect(g).connect(master); s.start(now); s.stop(now + dur + 0.02);
  }
  function panTo(node, pan) {
    if (!ctx.createStereoPanner) return node;
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan || 0)); node.connect(p); return p;
  }
  function bell(freq = 220, pan = 0) {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    const bus = ctx.createGain(); bus.gain.value = 1;
    const out = panTo(bus, pan); out.connect(master); out.connect(wet);
    [[1, 0.16, 3.5], [2.01, 0.07, 2.4], [2.76, 0.05, 1.8], [5.4, 0.025, 0.9]].forEach(([m, v, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq * m; g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(v, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      o.connect(g); g.connect(bus); o.start(now); o.stop(now + d + 0.1);
    });
    // a low knock under it, like the planchette tapping the board
    const k = ctx.createOscillator(), kg = ctx.createGain(); k.frequency.setValueAtTime(90, now); k.frequency.exponentialRampToValueAtTime(40, now + 0.25);
    kg.gain.setValueAtTime(0.25, now); kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.35); k.connect(kg).connect(master); k.start(now); k.stop(now + 0.4);
  }
  function swell() { // the room inhales when the spirit arrives
    if (!on || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(3, false);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; const now = ctx.currentTime;
    f.frequency.setValueAtTime(200, now); f.frequency.exponentialRampToValueAtTime(3500, now + 2.2);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.12, now + 2); g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    s.connect(f).connect(g); g.connect(master); g.connect(wet); s.start(now); s.stop(now + 3);
  }
  function scrape(speed) { if (scrapeGain && on) scrapeGain.gain.setTargetAtTime(Math.min(0.22, speed * 0.09), ctx.currentTime, 0.05); }
  let voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const want = lang === "hi" ? "hi" : lang === "es" ? "es" : "en";
    const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(want));
    voice = vs.find((v) => /female|zira|samantha|helena|kalpana|swara|hazel/i.test(v.name)) || vs[0] || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function whisper(text, slow) {
    if (!on || !("speechSynthesis" in window)) return;
    try {
      pickVoice();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : lang === "hi" ? "hi-IN" : lang === "es" ? "es-ES" : "en-GB";
      u.rate = slow ? 0.55 : 0.75; u.pitch = 0.45; u.volume = 1;
      speechSynthesis.cancel(); // never let letters queue up behind the planchette
      if (!slow) u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch {}
  }
  function toggle() {
    on = !on;
    if (on && !ctx) build();
    if (ctx) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
      if (on) { ctx.resume(); master.gain.linearRampToValueAtTime(0.9, now + 1.5); }
      else { master.gain.linearRampToValueAtTime(0, now + 0.25); setTimeout(() => { if (!on) ctx.suspend(); }, 300); }
    }
    if (!on && "speechSynthesis" in window) speechSynthesis.cancel();
    renderMute();
  }
  // heartbeat under the possession; it quickens with every letter
  let heartOn = false, bpm = 62, heartT = null;
  function thump(at, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(70, at); o.frequency.exponentialRampToValueAtTime(38, at + 0.18);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    o.connect(g).connect(master); o.start(at); o.stop(at + 0.3);
  }
  function beat() {
    if (!heartOn) return;
    if (on && ctx) { const now = ctx.currentTime; thump(now, 0.5); thump(now + 0.2, 0.32); }
    heartT = setTimeout(beat, 60000 / bpm);
  }
  // many voices whispering around you (filtered noise, panned at random)
  let whisperT = null;
  function ghostWhisper() {
    if (!heartOn) return;
    if (on && ctx) {
      const now = ctx.currentTime, dur = 0.35 + Math.random() * 0.7;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(1.2, false);
      const f1 = ctx.createBiquadFilter(); f1.type = "bandpass"; f1.frequency.value = 1800 + Math.random() * 2600; f1.Q.value = 5;
      const am = ctx.createGain(); am.gain.value = 0;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 7 + Math.random() * 9; const lg = ctx.createGain(); lg.gain.value = 0.5; lfo.connect(lg).connect(am.gain); lfo.start(now); lfo.stop(now + dur);
      const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, now); env.gain.exponentialRampToValueAtTime(0.09, now + dur * 0.3); env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      const out = panTo(env, Math.random() * 1.6 - 0.8);
      s.connect(f1).connect(am).connect(env); out.connect(wet); out.connect(master);
      s.start(now); s.stop(now + dur + 0.05);
    }
    whisperT = setTimeout(ghostWhisper, 500 + Math.random() * 1100);
  }
  function heart(v) { heartOn = v; clearTimeout(heartT); clearTimeout(whisperT); if (v) { bpm = 62; beat(); ghostWhisper(); } }
  // the reveal: a ghost choir (sawtooth through vowel formants) and a deep boom
  function choir() {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, now); bus.gain.exponentialRampToValueAtTime(0.12, now + 1.4); bus.gain.setValueAtTime(0.12, now + 2.6); bus.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
    bus.connect(wet); bus.connect(master);
    [[220, -8], [261.6, 6], [329.6, -5], [440, 4], [523.3, -3]].forEach(([fr, det]) => {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr; o.detune.value = det;
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5 + Math.random(); vg.gain.value = 6; vib.connect(vg).connect(o.detune); vib.start(now); vib.stop(now + 5.6);
      [[730, 0.6], [1090, 0.35], [2440, 0.12]].forEach(([ff, gv]) => {
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = ff; bp.Q.value = 9;
        const g = ctx.createGain(); g.gain.value = gv; o.connect(bp).connect(g).connect(bus);
      });
      o.start(now); o.stop(now + 5.6);
    });
    const b = ctx.createOscillator(), bg = ctx.createGain();
    b.frequency.setValueAtTime(60, now); b.frequency.exponentialRampToValueAtTime(28, now + 1.6);
    bg.gain.setValueAtTime(0.0001, now); bg.gain.exponentialRampToValueAtTime(0.7, now + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, now + 2);
    b.connect(bg); bg.connect(master); bg.connect(wet); b.start(now); b.stop(now + 2.1);
  }
  function quicken() { bpm = Math.min(118, bpm + 10); }
  function fwoomp() { // the candles flare
    if (!on || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(0.6, false);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; const now = ctx.currentTime;
    f.frequency.setValueAtTime(250, now); f.frequency.exponentialRampToValueAtTime(1600, now + 0.12); f.frequency.exponentialRampToValueAtTime(300, now + 0.5);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.16, now + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    s.connect(f).connect(g); g.connect(master); g.connect(wet); s.start(now); s.stop(now + 0.6);
  }
  function snuffSnd() {
    if (!on || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(1.2, false);
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.4; const now = ctx.currentTime;
    f.frequency.setValueAtTime(2400, now); f.frequency.exponentialRampToValueAtTime(300, now + 0.9);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.2, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    s.connect(f).connect(g); g.connect(master); g.connect(wet); s.start(now); s.stop(now + 1.2);
  }
  return { toggle, bell, swell, scrape, whisper, heart, quicken, fwoomp, choir, snuff: snuffSnd, get on() { return on; } };
})();
const ICON_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function renderMute() {
  const m = $("#mute"); m.setAttribute("aria-pressed", String(sound.on));
  m.querySelector(".mute__icon").innerHTML = sound.on ? ICON_ON : ICON_OFF;
  m.querySelector(".mute__txt").textContent = t(sound.on ? "soundOn" : "soundOff");
  m.setAttribute("aria-label", t(sound.on ? "soundOn" : "soundOff"));
}
$("#mute").addEventListener("click", () => sound.toggle());
let userMuted = false;
$("#mute").addEventListener("click", () => { if (!sound.on) userMuted = true; });

/* ================= 7. Possessed tab ================= */
const baseTitle = document.title;
const EYE = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0b0607"/><path d="M3 16c4-7 22-7 26 0-4 7-22 7-26 0z" fill="#f1e6d6"/><circle cx="16" cy="16" r="5" fill="#ff5c61"/><circle cx="16" cy="16" r="2" fill="#0b0607"/></svg>`);
let titleTimer = null;
function possessTab(lines) {
  $("#favicon").href = EYE;
  clearInterval(titleTimer);
  let i = 0;
  const glitch = (s) => s.split("").map((c) => (Math.random() < 0.12 && c !== " " ? c + "̷" : c)).join("");
  titleTimer = setInterval(() => { document.title = "👁 " + glitch(fill(lines[i++ % lines.length])); }, 1600);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state !== "idle") document.title = "👁 " + (lang === "en" ? "come back… I know where it went" : fill(t("possessed")[0]));
});

/* ================= 8. The board layout (shared with the 3D texture) ================= */
const TW = 2048, TH = 1400;
const SPOTS = {}; // char -> {x,y} in texture px
function layoutBoard() {
  const cx = TW / 2, cy = TH * 1.02;
  const row = (chars, r, a0, a1) => chars.split("").forEach((c, i) => {
    const a = a0 + (a1 - a0) * (i / (chars.length - 1));
    SPOTS[c] = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, rot: a + Math.PI / 2 };
  });
  row("ABCDEFGHIJKLM", TH * 0.74, -Math.PI * 0.83, -Math.PI * 0.17);
  row("NOPQRSTUVWXYZ", TH * 0.56, -Math.PI * 0.8, -Math.PI * 0.2);
  "1234567890".split("").forEach((c, i) => { SPOTS[c] = { x: TW * 0.27 + i * TW * 0.051, y: TH * 0.66, rot: 0 }; });
  SPOTS.YES = { x: TW * 0.14, y: TH * 0.13, rot: 0 };
  SPOTS.NO = { x: TW * 0.86, y: TH * 0.13, rot: 0 };
  SPOTS.BYE = { x: TW * 0.5, y: TH * 0.82, rot: 0 };
  SPOTS.CENTER = { x: TW * 0.5, y: TH * 0.5, rot: 0 };
}
layoutBoard();

function paintBoard() {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH;
  const g = c.getContext("2d");
  // aged wood: tan base, burnt edges, grain
  g.fillStyle = "#c39a68"; g.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 520; i++) {
    const y = Math.random() * TH, a = 0.03 + Math.random() * 0.08;
    g.strokeStyle = Math.random() < 0.7 ? `rgba(70,38,18,${a})` : `rgba(255,236,200,${a})`;
    g.lineWidth = 1 + Math.random() * 3;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= TW; x += 64) g.lineTo(x, y + Math.sin(x / 300 + i) * 6 + Math.sin(x / 41 + i * 3) * 1.5);
    g.stroke();
  }
  const burn = g.createRadialGradient(TW / 2, TH / 2, TH * 0.3, TW / 2, TH / 2, TW * 0.62);
  burn.addColorStop(0, "rgba(40,18,6,0)"); burn.addColorStop(0.75, "rgba(40,18,6,.35)"); burn.addColorStop(1, "rgba(25,10,3,.92)");
  g.fillStyle = burn; g.fillRect(0, 0, TW, TH);
  // border
  g.strokeStyle = "rgba(42,20,8,.85)"; g.lineWidth = 6; g.strokeRect(46, 46, TW - 92, TH - 92);
  g.lineWidth = 2; g.strokeRect(66, 66, TW - 132, TH - 132);
  const ink = "#2a1308";
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
  const glyph = (txt, s, size) => { g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.font = `700 ${size}px Cinzel, Georgia, serif`; g.fillText(txt, 0, 0); g.restore(); };
  "ABCDEFGHIJKLM".split("").forEach((ch) => glyph(ch, SPOTS[ch], 124));
  "NOPQRSTUVWXYZ".split("").forEach((ch) => glyph(ch, SPOTS[ch], 112));
  "1234567890".split("").forEach((ch) => glyph(ch, SPOTS[ch], 82));
  glyph("YES", SPOTS.YES, 100); glyph("NO", SPOTS.NO, 100); glyph("GOOD BYE", SPOTS.BYE, 92);
  // sun + moon
  const sun = { x: TW * 0.14, y: TH * 0.27 }, moon = { x: TW * 0.86, y: TH * 0.27 };
  g.strokeStyle = ink; g.lineWidth = 6;
  g.beginPath(); g.arc(sun.x, sun.y, 42, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(sun.x + Math.cos(a) * 56, sun.y + Math.sin(a) * 56); g.lineTo(sun.x + Math.cos(a) * 80, sun.y + Math.sin(a) * 80); g.stroke(); }
  g.beginPath(); g.arc(moon.x, moon.y, 50, Math.PI * 0.3, Math.PI * 1.7); g.arc(moon.x + 26, moon.y, 42, Math.PI * 1.62, Math.PI * 0.38, true); g.closePath(); g.fill();
  // maker's mark
  g.font = "500 34px Cinzel, Georgia, serif"; g.fillText("✦  PORT OF 404  ·  TALKING BOARD  ✦", TW / 2, TH * 0.93);
  g.font = "500 30px Cinzel, Georgia, serif"; g.fillText("ERROR · 404 · NOT · FOUND", TW / 2, TH * 0.075);
  return c;
}

/* ================= 9. The séance (state machine, works with or without WebGL) ================= */
let state = "idle"; // idle | possessed | listening | leaving
let gl = null;      // set if WebGL is up
const spelledEl = $("#spelled");

async function go(key) {
  if (gl) await gl.glide(key);
  else await sleep(reduced ? 300 : 900);
}
// Everything that marks a letter happens on the same frame the planchette lands.
const SCALE = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];
let note = 0;
function hit(key) {
  sound.bell(key === "YES" ? 164.8 : SCALE[Math.min(SCALE.length - 1, note++)], gl ? gl.pan() : 0);
  sound.fwoomp(); sound.quicken();
  gl?.flare(key);
  if (key.length === 1) {
    sound.whisper(key.toLowerCase());
    const b = document.createElement("b"); b.textContent = key; spelledEl.append(b);
    subs.textContent = spelledEl.textContent;
  }
}
async function summon() {
  if (state !== "idle") return;
  state = "possessed";
  $("#scene").classList.add("is-possessed");
  $("#ask").hidden = true; $("#hint").hidden = true;
  possessTab(t("possessed"));
  if (!sound.on && !userMuted) sound.toggle(); // the visitor clicked to summon: sound may start now
  gl?.grip(true); gl?.dip(); sound.swell(); sound.heart(true);
  $("#scene").classList.add("is-cinema");
  $("#scene").classList.add("is-arriving"); setTimeout(() => $("#scene").classList.remove("is-arriving"), 2400);
  say(t("summon"));
  await sleep(reduced ? 600 : 2100);
  await go("YES"); hit("YES");
  await sleep(reduced ? 500 : 700);
  $("#spelledWrap").hidden = false;
  const word = wordOf(target);
  subs.className = "subs subs--spirit"; subs.textContent = "";
  for (const c of word) {
    await go(c); hit(c);
    await sleep(reduced ? 500 : 620);
  }
  live.textContent = "/" + word.toLowerCase();
  sound.heart(false);
  sound.choir();
  setTimeout(() => sound.whisper(word.toLowerCase(), true), 700);
  gl?.reveal();
  setTimeout(() => $("#scene").classList.remove("is-cinema"), 1800);
  $("#spelledWrap").classList.add("is-done");
  await go("CENTER");
  gl?.grip(false);
  $("#scene").classList.remove("is-possessed");
  stamp("answer");
  const f = $("#follow"); f.href = target; $("#followTxt").textContent = fill(t("follow")); f.hidden = false;
  await say(t("done"));
  state = "listening";
  f.focus({ preventScroll: true });
  setTimeout(() => { if (state === "listening") say([t("listen")]); }, 2500);
}
$("#ask").addEventListener("click", summon);

// Secret: after the séance the board listens to your keyboard. Type a real page name and it goes there.
let typed = "";
document.addEventListener("keydown", async (e) => {
  if (state !== "listening" || (e.target.matches && e.target.matches("input, textarea")) || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toUpperCase();
  if (!/^[A-Z0-9]$/.test(k)) return;
  typed = (typed + k).slice(-12);
  stamp("listen");
  subs.className = "subs subs--spirit"; subs.textContent = typed;
  gl?.glide(k); gl?.flare(k); sound.bell(392);
  for (const q of QUAYS) for (const w of q.words) if (typed.endsWith(w.toUpperCase()) && w.length > 2) {
    target = q.path;
    const f = $("#follow"); f.href = target; $("#followTxt").textContent = fill(t("follow"));
    live.textContent = fill(t("heard")) + " " + target;
    say([t("heard"), target], "spirit");
    typed = "";
  }
});
$("#follow").addEventListener("click", (e) => {
  if (reduced) return;
  e.preventDefault(); state = "leaving";
  document.body.classList.add("is-leaving"); gl?.snuff(); sound.snuff(); sound.swell(); gl?.pull();
  try { sessionStorage.setItem("arrive", "wake"); } catch {}
  setTimeout(() => (location.href = $("#follow").href), gl ? 2900 : 700);
});

/* ================= 10. WebGL: the room ================= */
function startGL() {
  const canvas = $("#gl");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070304);
  scene.fog = new THREE.FogExp2(0x070304, 0.06);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0x3a2a40, 0x0a0503, 0.35));

  // table
  const tableTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
    g.fillStyle = "#2a160c"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.2})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + Math.random() * 6); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6); return tx;
  })();
  const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.85 }));
  table.rotation.x = -Math.PI / 2; scene.add(table);

  // board
  const BW = 6, BH = BW * TH / TW, TOP = 0.08;
  const boardTex = new THREE.CanvasTexture(paintBoard()); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.06, TOP, BH + 0.06), new THREE.MeshStandardMaterial({ color: 0x2b1409, roughness: 0.7 }));
  slab.position.y = TOP / 2; scene.add(slab);
  // the answer burns into the board: an emissive map we paint letters onto as they are spelled
  const emberCv = document.createElement("canvas"); emberCv.width = TW / 2; emberCv.height = TH / 2;
  const eg = emberCv.getContext("2d"); eg.fillStyle = "#000"; eg.fillRect(0, 0, emberCv.width, emberCv.height);
  const emberTex = new THREE.CanvasTexture(emberCv); emberTex.colorSpace = THREE.SRGBColorSpace;
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.72, emissive: 0xff7a2a, emissiveMap: emberTex, emissiveIntensity: 0 });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardMat);
  const SIZE = (k) => (k.length > 1 ? (k === "BYE" ? 92 : 100) : /[A-M]/.test(k) ? 124 : /[N-Z]/.test(k) ? 112 : 82);
  let emberGlow = 0, emberBase = 0;
  function burn(k) {
    const s = SPOTS[k]; if (!s) return;
    const txt = k === "BYE" ? "GOOD BYE" : k;
    eg.save(); eg.scale(0.5, 0.5); eg.translate(s.x, s.y); eg.rotate(s.rot);
    eg.font = "700 " + SIZE(k) + "px Cinzel, Georgia, serif"; eg.textAlign = "center"; eg.textBaseline = "middle";
    eg.shadowColor = "#ffb066"; eg.shadowBlur = 40; eg.fillStyle = "#ffd9a0";
    eg.fillText(txt, 0, 0); eg.shadowBlur = 12; eg.fillText(txt, 0, 0);
    eg.restore(); emberTex.needsUpdate = true; emberGlow = 1; emberBase = 0.9;
  }
  board.rotation.x = -Math.PI / 2; board.position.y = TOP + 0.001; scene.add(board);
  const spot = (k) => { const s = SPOTS[k]; return new THREE.Vector3((s.x / TW - 0.5) * BW, TOP, (s.y / TH - 0.5) * BH); };

  // soft sprite textures
  const radial = (stops) => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
  const flameTex = (() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 92, 2, 32, 80, 60); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.25, "rgba(255,200,110,.95)"); gr.addColorStop(0.6, "rgba(255,110,40,.5)"); gr.addColorStop(1, "rgba(255,80,20,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(60, 60, 56, 120, 32, 124); g.bezierCurveTo(8, 120, 4, 60, 32, 4); g.fill();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
  const glowTex = radial([[0, "rgba(255,190,110,.55)"], [0.4, "rgba(255,140,60,.18)"], [1, "rgba(255,120,40,0)"]]);
  const shadowTex = radial([[0, "rgba(0,0,0,.65)"], [1, "rgba(0,0,0,0)"]]);
  const smokeTex = radial([[0, "rgba(200,190,185,.35)"], [0.5, "rgba(160,150,145,.12)"], [1, "rgba(120,110,110,0)"]]);

  // candles
  const candles = [];
  const CANDLES = [[-3.75, -1.25, 1.05], [-2.0, 2.75, 0.55], [3.7, -1.45, 0.9], [3.45, 1.55, 0.6], [-0.9, -2.55, 0.75], [1.4, -2.6, 1.15]];
  const wax = new THREE.MeshStandardMaterial({ color: 0xeee2c8, roughness: 0.55, emissive: 0x2a1406, emissiveIntensity: 0.6 });
  for (const [x, z, h] of CANDLES) {
    const r = 0.15 + Math.random() * 0.04;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, h, 28), wax); body.position.set(x, h / 2, z); scene.add(body);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.9, r * 2, 0.04, 28), new THREE.MeshStandardMaterial({ color: 0x5a4632, metalness: 0.6, roughness: 0.4 })); plate.position.set(x, 0.02, z); scene.add(plate);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    flame.scale.set(0.13, 0.28, 1); flame.position.set(x, h + 0.13, z); scene.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.scale.set(1.3, 1.3, 1); glow.position.copy(flame.position); scene.add(glow);
    const light = new THREE.PointLight(0xff9d4a, 0, 9, 1.6); light.position.set(x, h + 0.25, z); scene.add(light);
    // smoke for when it is snuffed
    const puffs = Array.from({ length: 7 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.set(x, h + 0.15, z); scene.add(sp); return { sp, t: -99, dx: (Math.random() - 0.5) * 0.25 }; });
    candles.push({ flame, glow, light, h, x, z, puffs, seed: Math.random() * 100, on: 0, base: 4.2 + h * 1.5 });
  }

  // planchette
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.62);
  shape.bezierCurveTo(0.36, 0.45, 0.6, 0.05, 0.54, -0.28);
  shape.bezierCurveTo(0.48, -0.62, -0.48, -0.62, -0.54, -0.28);
  shape.bezierCurveTo(-0.6, 0.05, -0.36, 0.45, 0, 0.62);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.17, 0, Math.PI * 2, true); shape.holes.push(hole);
  const pGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 4, curveSegments: 32 });
  pGeo.rotateX(-Math.PI / 2);
  const planchette = new THREE.Group();
  const pMesh = new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color: 0xe6d6b8, roughness: 0.42 }));
  pMesh.position.y = 0.05; planchette.add(pMesh);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshStandardMaterial({ color: 0xfff4dd, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2 }));
  lens.rotation.x = -Math.PI / 2; lens.position.y = 0.1; planchette.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 40), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.8, roughness: 0.3 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.1; planchette.add(ring);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; planchette.add(shadow);
  const pLight = new THREE.PointLight(0xff6a3a, 0, 2.2, 2); pLight.position.y = 0.45; planchette.add(pLight);
  planchette.scale.setScalar(0.8); planchette.position.copy(spot("CENTER")); scene.add(planchette);

  // letter flare
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd08a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  flare.scale.set(1.1, 1.1, 1); scene.add(flare);

  // dust in the candlelight
  const N = 260, dpos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dpos[i * 3] = (Math.random() - 0.5) * 10; dpos[i * 3 + 1] = Math.random() * 3; dpos[i * 3 + 2] = (Math.random() - 0.5) * 7; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xffcf9a, size: 0.025, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  /* --- framing: board right of the message on wide screens, below it on phones --- */
  const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3(), from: new THREE.Vector3() };
  function frame() {
    const w = innerWidth, h = Math.max(innerHeight, 660), narrow = w < 760;
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    if (narrow) { camera.fov = 50; cam.pos.set(0, 7.4, 4.6); cam.look.set(0, 0, -1.55); }
    else { camera.fov = 34; cam.pos.set(-0.6, 7.6, 7.2); cam.look.set(-2.0, 0, 0.45); }
    camera.updateProjectionMatrix();
    cam.from.copy(cam.pos).add(new THREE.Vector3(0, 3.5, 3));
  }
  frame(); addEventListener("resize", frame);

  /* --- pointer: grab the planchette --- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP);
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, moved: 0, world: new THREE.Vector3() };
  const toWorld = (cx, cy) => { const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, new THREE.Vector3()); };
  const scene_el = $("#scene");
  scene_el.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = performance.now(); });
  canvas.parentElement.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, input, .msg, .dock, .top")) return;
    const hit = toWorld(e.clientX, e.clientY);
    if (hit && hit.distanceTo(planchette.position) < 0.75) summon();
  });
  scene_el.addEventListener("pointermove", (e) => {
    if (state !== "idle" || e.target.closest("a, button, .msg, .dock, .top")) { scene_el.style.cursor = ""; return; }
    const hit = toWorld(e.clientX, e.clientY);
    scene_el.style.cursor = hit && hit.distanceTo(planchette.position) < 0.75 ? "grab" : "";
  });

  /* --- planchette physics: the spirit pulls, with a tremor --- */
  // Each move is an eased arc from where it is to the letter, then a small "circling" settle,
  // like a real planchette under nervous hands.
  const goal = spot("CENTER").clone(), from = goal.clone(), prevPos = goal.clone(), vel = new THREE.Vector3();
  let arrive = null, gripped = false, yaw = 0, mv = null, settle = 0, lift = 0, hover = 0;
  function glide(key) {
    if (!SPOTS[key]) return Promise.resolve();
    from.copy(planchette.position); goal.copy(spot(key));
    if (reduced) { planchette.position.copy(goal); return Promise.resolve(); }
    const dist = from.distanceTo(goal);
    mv = { start: performance.now(), dur: 0.55 + dist * 0.2, side: Math.random() < 0.5 ? -1 : 1, dist };
    // safety net: if frames stop (hidden tab), still arrive
    return new Promise((res) => { arrive = res; setTimeout(() => { if (arrive === res) { arrive = null; mv = null; planchette.position.copy(goal); res(); } }, (mv.dur + 1.2) * 1000); });
  }
  let flareT = 0;
  function flareAt(key) { if (!SPOTS[key]) return; flare.position.copy(spot(key)).setY(TOP + 0.08); flareT = 1; candles.forEach((c) => (c.kick = 1)); }
  let snuffed = false;
  let shake = 0;
  let dipAt = -99, jolt = 0, revealAt = -99, flaredBack = false;
  // ectoplasm: pale wisps shed by the planchette while the spirit moves it
  const ectoTex = radial([[0, "rgba(220,240,255,.55)"], [0.45, "rgba(170,210,255,.16)"], [1, "rgba(150,190,255,0)"]]);
  const wisps = Array.from({ length: 36 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ectoTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(sp); return { sp, life: 0, vy: 0 }; });
  let wispI = 0, wispAcc = 0;
  gl = { glide, pan: () => { v3.copy(planchette.position).project(camera); return v3.x; }, flare: (k) => { flareAt(k); burn(k); shake = 1; jolt = 1; }, grip: (v) => { gripped = v; },
    dip: () => { dipAt = t0; }, reveal: () => { revealAt = t0; },
    snuff: () => { snuffed = true; candles.forEach((c, i) => c.puffs.forEach((p, k) => { p.t = -k * 0.12 - i * 0.05; })); },
    pull: () => { leaveAt = t0; leaveFrom.copy(camPos); leaveLook.copy(camLook); } };
  // the exit shot: you are pulled down through the planchette's lens
  let leaveAt = -1; const leaveFrom = new THREE.Vector3(), leaveLook = new THREE.Vector3(), v3c = new THREE.Vector3();
  const portal = document.createElement("div"); portal.className = "portal"; portal.setAttribute("aria-hidden", "true"); document.body.append(portal);
  scene_el.addEventListener("pointermove", (e) => { const hit = state === "idle" && toWorld(e.clientX, e.clientY); hoverWant = hit && hit.distanceTo(planchette.position) < 0.75 ? 1 : 0; });
  let hoverWant = 0;
  // smoothed camera state
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3(), par = { x: 0, y: 0 };
  let camReady = false;

  /* --- loop --- */
  /* --- the intro: fall, black out, wake up, stand up (any click or key skips it) --- */
  const INTRO_END = 6.4, v3a = new THREE.Vector3(), v3b = new THREE.Vector3();
  let introShift = 0, phase = "";
  const baseFov = camera.fov;
  const lids = document.createElement("div"); lids.className = "lids"; lids.setAttribute("aria-hidden", "true");
  lids.innerHTML = '<div class="lid lid--t"></div><div class="lid lid--b"></div>'; document.body.append(lids);
  const WHERE = { en: "…where am I?", hi: "…मैं कहाँ हूँ?", es: "…¿dónde estoy?" };
  function setPhase(p) {
    if (p === phase) return; phase = p;
    document.body.classList.toggle("is-falling", p === "fall");
    document.body.classList.toggle("is-out", p === "out");
    document.body.classList.toggle("is-waking", p === "wake");
    document.body.classList.toggle("in-intro", p !== "done");
    if (p === "out") shake = 1.6;
    if (p === "wake") { subs.className = "subs"; subs.textContent = WHERE[lang] || WHERE.en; }
    if (p === "done") say(t("intro"));
  }
  function introPhase(it) { setPhase(it < 1.5 ? "fall" : it < 2.7 ? "out" : it < 4.6 ? "wake" : it < INTRO_END - 0.6 ? "rise" : "done"); }
  const skipIntro = (e) => {
    if (phase === "done" || phase === "") return;
    if (e && e.type === "keydown" && e.key === "Tab") { /* tabbing still skips, and lands on the skip link */ }
    introShift = INTRO_END - (performance.now() - startedAt) / 1000;
  };
  addEventListener("pointerdown", skipIntro, true); addEventListener("keydown", skipIntro, true);
  const clock = new THREE.Clock(); const startedAt = performance.now(); let t0 = 0; const hand = $("#hand"); const v3 = new THREE.Vector3();
  function tick() {
    const dt = Math.min(0.05, clock.getDelta()); t0 = (performance.now() - startedAt) / 1000; const T = reduced ? 0 : t0;
    const it = reduced ? INTRO_END : t0 + introShift; // intro clock (skippable)
    introPhase(it);
    par.x += (((pointer.x / innerWidth) - 0.5) - par.x) * Math.min(1, dt * 2);
    par.y += (((pointer.y / innerHeight) - 0.5) - par.y) * Math.min(1, dt * 2);
    shake = Math.max(0, shake - dt * 2.2);
    if (it < INTRO_END) {
      // first person: fall from the dark, black out on the floor, wake, get up
      const L = cam.look, P = cam.pos;
      const floorPos = v3a.set(L.x + 1.7, 0.3, L.z + 3.7), floorLook = v3b.set(L.x + 0.1, 0.6, L.z + 0.2);
      let roll = 0, fov = baseFov;
      if (it < 1.5) {
        const u = it / 1.5, e3 = u * u * u;
        camPos.set(L.x + 0.4, 30, L.z + 1.2).lerp(v3.set(L.x + 1.1, 1.6, L.z + 2.6), e3);
        camLook.set(L.x, 0, L.z);
        roll = u * u * 6.5; fov = baseFov + 30 * (1 - u);
        camera.up.set(Math.sin(roll), 0.25, -Math.cos(roll)).normalize();
      } else {
        if (it < 4.4) {
          const w = Math.max(0, it - 2.7);
          camPos.copy(floorPos).add(v3.set(0, Math.sin(w * 1.4) * 0.03, 0));
          camLook.copy(floorLook).add(v3.set(Math.sin(w * 0.9) * 0.12, Math.sin(w * 0.7) * 0.05, 0));
          roll = 0.6 - Math.min(1, w / 1.7) * 0.15;
        } else {
          const u = Math.min(1, (it - 4.4) / (INTRO_END - 4.4)), s = u * u * u * (u * (u * 6 - 15) + 10);
          camPos.lerpVectors(floorPos, P, s).add(v3.set(0, Math.sin(u * Math.PI) * 0.5, 0));
          camLook.lerpVectors(floorLook, L, s);
          roll = 0.45 * (1 - s);
        }
        camera.up.set(Math.sin(roll), Math.cos(roll), 0);
      }
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      camReady = true;
    } else {
      camera.up.set(0, 1, 0);
      if (camera.fov !== baseFov) { camera.fov = baseFov; camera.updateProjectionMatrix(); }
      // clean tracking: one damped target, no jitter
      wantPos.copy(cam.pos); wantLook.copy(cam.look);
      const tracking = state === "possessed" || (state === "listening" && mv);
      if (tracking) {
        wantLook.lerp(planchette.position, 0.45);
        wantPos.add(v3.copy(planchette.position).sub(cam.look).multiplyScalar(0.3)).add(v3.set(0, -0.8, -0.7));
      }
      if (state === "leaving") { wantLook.copy(planchette.position); wantPos.lerp(planchette.position, 0.35); }
      if (!reduced) {
        const k = tracking ? 0.2 : 1;
        wantPos.add(v3.set(par.x * 0.6 * k, -par.y * 0.3 * k, 0));
        if (!tracking) wantPos.add(v3.set(Math.sin(T * 0.21) * 0.06, Math.sin(T * 0.17) * 0.04, 0));
      }
      if (!camReady || reduced) { camPos.copy(wantPos); camLook.copy(wantLook); camReady = true; }
      camPos.lerp(wantPos, 1 - Math.exp(-dt * (state === "leaving" ? 1.4 : 1.8)));
      camLook.lerp(wantLook, 1 - Math.exp(-dt * 2.6));
      if (state === "leaving" && leaveAt > -1) {
        const u = t0 - leaveAt, lens = v3a.copy(planchette.position).setY(TOP + 0.1);
        const anti = v3b.copy(leaveFrom).add(v3c.set(0, 0.6, 0.5));
        if (u < 0.7) { // a breath back: rise a little and turn to the lens
          const e = Math.sin((u / 0.7) * Math.PI / 2);
          camPos.lerpVectors(leaveFrom, anti, e); camLook.lerpVectors(leaveLook, lens, e);
        } else { // the plunge: accelerate into the hole, twist, stretch the lens wide
          const k = Math.min(1, (u - 0.7) / 1.15), e = k * k * k;
          camPos.lerpVectors(anti, v3c.copy(lens).add(v3.set(0, 0.06, 0.002)), e);
          camLook.copy(lens).add(v3.set(0, -0.4 * k, 0));
          const r = k * k * 4.2;
          camera.up.set(Math.sin(r) * k, 1 - k, -Math.cos(r) * k).normalize();
          const f = baseFov + 80 * e; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
        }
        v3.copy(lens).project(camera);
        document.body.style.setProperty("--px", ((v3.x + 1) / 2 * 100).toFixed(1) + "%");
        document.body.style.setProperty("--py", ((1 - v3.y) / 2 * 100).toFixed(1) + "%");
        if (u > 1.1) document.body.classList.add("is-sleeping");
      }
    }
    // smooth, decaying shake (no random jitter)
    camera.position.copy(camPos).add(v3.set(Math.sin(T * 38) * 0.03 * shake, Math.cos(T * 31) * 0.022 * shake, 0));
    camera.lookAt(camLook);
    // candles light one by one, then flicker; they dip when the spirit arrives and lean toward the planchette
    const dd = t0 - dipAt;
    const dipMul = reduced || dd < 0 || dd > 2.2 ? 1 : dd < 1.5 ? 1 - 0.88 * Math.sin((dd / 1.5) * Math.PI / 2) : 0.12 + 0.88 * ((dd - 1.5) / 0.7);
    if (!flaredBack && dd > 2.1 && dd < 5) { flaredBack = true; candles.forEach((c) => (c.kick = 1.2)); sound.fwoomp(); shake = 0.8; }
    const pv = Math.hypot(vel.x, vel.z);
    candles.forEach((c, i) => {
      if (snuffed) c.on = Math.max(0, c.on - dt * 4);
      else { const ii = t0 + introShift; c.on = (reduced ? 1 : ii < 1.5 ? 0.75 : Math.min(1, Math.max(0, (ii - 2.6 - i * 0.28) / 0.6))) * dipMul; }
      c.puffs.forEach((p) => {
        if (p.t < -50) return;
        p.t += dt;
        if (p.t < 0) return;
        const k = p.t / 2.6; if (k > 1) { p.sp.material.opacity = 0; return; }
        p.sp.position.set(c.x + p.dx * k + Math.sin(p.t * 3) * 0.05, c.h + 0.15 + k * 1.6, c.z);
        p.sp.scale.setScalar(0.15 + k * 0.9); p.sp.material.opacity = (1 - k) * 0.7;
      });
      c.kick = Math.max(0, (c.kick || 0) - dt * 1.5);
      const fl = reduced ? 1 : 0.86 + Math.sin(T * 9 + c.seed) * 0.05 + Math.sin(T * 23 + c.seed * 2) * 0.04 + (Math.random() - 0.5) * 0.06;
      c.light.intensity = c.base * c.on * (fl + c.kick * 0.9);
      c.flame.material.opacity = c.on; c.glow.material.opacity = c.on * (0.6 + c.kick * 0.4);
      c.flame.scale.set(0.13 * (1 + c.kick * 0.4), 0.28 * fl * (1 + c.kick * 0.6), 1);
      const lx = planchette.position.x - c.x, lz = planchette.position.z - c.z, ln = Math.hypot(lx, lz) || 1;
      const lean = reduced ? 0 : Math.min(0.06, pv * 0.02) / Math.max(1, ln * 0.6);
      c.flame.position.x = c.x + (reduced ? 0 : Math.sin(T * 3 + c.seed) * 0.012 + c.kick * Math.sin(T * 40) * 0.02) + (lx / ln) * lean;
      c.flame.position.z = c.z + (lz / ln) * lean;
    });
    // planchette
    if (!reduced) {
      prevPos.copy(planchette.position);
      if (mv) {
        const u = Math.min(1, (performance.now() - mv.start) / 1000 / mv.dur), s = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep
        planchette.position.lerpVectors(from, goal, s);
        // arc sideways a little, and tremble mid-move
        const dir = v3.copy(goal).sub(from); const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
        planchette.position.addScaledVector(perp, Math.sin(u * Math.PI) * Math.min(0.35, mv.dist * 0.08) * mv.side);
        const tr = Math.sin(u * Math.PI) * 0.012;
        planchette.position.x += Math.sin(T * 47) * tr; planchette.position.z += Math.cos(T * 41) * tr;
        lift = Math.sin(u * Math.PI);
        if (u >= 1) { mv = null; settle = 1; if (arrive) { const r = arrive; arrive = null; r(); } }
      } else if (settle > 0) {
        settle = Math.max(0, settle - dt * 0.9);
        const a = T * 7, r = 0.05 * settle;
        planchette.position.set(goal.x + Math.cos(a) * r, TOP, goal.z + Math.sin(a) * r * 0.7);
      } else if (state === "idle") {
        planchette.position.set(goal.x + Math.sin(T * 0.7) * 0.05, TOP, goal.z + Math.cos(T * 0.5) * 0.04);
      }
      vel.copy(planchette.position).sub(prevPos).divideScalar(Math.max(dt, 1e-3));
      const sp = Math.hypot(vel.x, vel.z);
      sound.scrape(sp);
      hover += (hoverWant - hover) * Math.min(1, dt * 6);
      planchette.position.y = TOP + lift * 0.05 + hover * 0.06;
      // lean into the motion, tip turning toward where it is going
      if (sp > 0.2) yaw += (Math.atan2(vel.x, -vel.z) * 0.25 - yaw) * Math.min(1, dt * 3);
      else yaw += (0 - yaw) * Math.min(1, dt * 0.8);
      planchette.rotation.set(Math.max(-0.12, Math.min(0.12, vel.z * 0.03)), -yaw, Math.max(-0.12, Math.min(0.12, -vel.x * 0.03)));
    }
    pLight.intensity = gripped ? 2.2 + Math.sin(T * 8) * 0.5 : 0.4;
    if (!reduced) {
      const spd = Math.hypot(vel.x, vel.z);
      wispAcc += gripped || state === "listening" ? dt * Math.min(40, spd * 14) : 0;
      while (wispAcc > 1) {
        wispAcc -= 1; const w = wisps[wispI++ % wisps.length];
        w.life = 1; w.vy = 0.25 + Math.random() * 0.3;
        w.sp.position.set(planchette.position.x + (Math.random() - 0.5) * 0.25, TOP + 0.12, planchette.position.z + (Math.random() - 0.5) * 0.25);
      }
      for (const w of wisps) {
        if (w.life <= 0) { w.sp.material.opacity = 0; continue; }
        w.life -= dt * 0.8; w.sp.position.y += w.vy * dt; w.sp.position.x += Math.sin(T * 2 + w.vy * 20) * dt * 0.08;
        w.sp.scale.setScalar(0.25 + (1 - w.life) * 0.7); w.sp.material.opacity = Math.max(0, w.life) * 0.55;
      }
    }
    // embers on the board: flash on each letter, then smoulder; the whole answer pulses at the reveal
    emberGlow = Math.max(0, emberGlow - dt * 1.2);
    const rv = t0 - revealAt, revealPulse = rv > 0 && rv < 2.5 ? Math.sin((rv / 2.5) * Math.PI) * 1.6 : 0;
    boardMat.emissiveIntensity = snuffed ? Math.max(0, boardMat.emissiveIntensity - dt * 2) : emberBase * (0.75 + (reduced ? 0 : Math.sin(T * 2.3) * 0.15)) + emberGlow * 2.2 + revealPulse;
    jolt = Math.max(0, jolt - dt * 5);
    const jy = Math.sin(jolt * Math.PI) * 0.025; board.position.y = TOP + 0.001 + jy; slab.position.y = TOP / 2 + jy;
    flareT = Math.max(0, flareT - dt * 0.9); flare.material.opacity = flareT; flare.scale.setScalar(0.9 + (1 - flareT) * 0.8);
    // dust drift
    const p = dGeo.attributes.position.array;
    if (!reduced) for (let i = 0; i < N; i++) { p[i * 3 + 1] += dt * 0.04; p[i * 3] += Math.sin(T + i) * dt * 0.02; if (p[i * 3 + 1] > 3) p[i * 3 + 1] = 0; }
    dGeo.attributes.position.needsUpdate = true;
    // the ghost hand: your cursor, pulled toward the planchette
    if (state === "possessed") {
      v3.copy(planchette.position).project(camera);
      const r = canvas.getBoundingClientRect();
      const sx = r.left + (v3.x + 1) / 2 * r.width, sy = r.top + (1 - v3.y) / 2 * r.height;
      const pull = performance.now() - pointer.moved < 1200 ? 0.82 : 1;
      hand.style.transform = `translate(${pointer.x + (sx - pointer.x) * pull}px, ${pointer.y + (sy - pointer.y) * pull}px)`;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ================= 11. Start ================= */
applyLang();
const scene = $("#scene");
scene.classList.remove("is-intro");
if (!reduced) document.body.classList.add("in-intro", "is-falling");
// safety: if three.js is slow or blocked, never keep the way home hidden
setTimeout(() => { if (!gl) { document.body.classList.remove("in-intro", "is-falling", "is-out", "is-waking"); say(t("intro")); } }, 4000);
try { THREE = await import(THREE_URL); await Promise.race([document.fonts ? document.fonts.load("700 100px Cinzel") : 0, sleep(1500)]); startGL(); }
catch (err) { console.warn("No WebGL: the séance continues in text.", err); $("#gl").hidden = true; document.body.classList.remove("in-intro", "is-falling"); say(t("intro")); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
