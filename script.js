(() => {
'use strict';

/* ============ helpers ============ */
const $ = s => document.querySelector(s);
const stageEl = $('#stage'), dialogEl = $('#dialog'), choicesEl = $('#choices');
const cardEl = $('#card'), backBtn = $('#backBtn'), nextBtn = $('#nextBtn');
const TOTAL = 7;
const CANCEL = { cancelled: true };
let R = 0, cur = 0, done = false, timers = [];
const NAMES = { lilu: 'Lilu', babylu: 'Babylu', narr: '✨ Story' };
const charState = {};

const sl = ms => { const t = R; return new Promise((res, rej) => setTimeout(() => t === R ? res() : rej(CANCEL), ms)); };
const rnd = (a, b) => a + Math.random() * (b - a);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ============ character art (inline SVG, original chibi) ============ */
function eyes(mood, xs, y, r) {
  let s = '';
  xs.forEach((x, i) => {
    if (mood === 'happy' || mood === 'blush' || mood === 'joy') {
      s += `<path d="M${x - r} ${y + 2} Q${x} ${y - r - 3} ${x + r} ${y + 2}" fill="none" stroke="#3a2a4a" stroke-width="3.6" stroke-linecap="round"/>`;
    } else if (mood === 'shock') {
      s += `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#fff" stroke="#3a2a4a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#3a2a4a"/>`;
    } else {
      s += `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#3a2a4a"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.38}" fill="#fff"/><circle cx="${x - r * 0.35}" cy="${y + r * 0.45}" r="${r * 0.2}" fill="#fff"/></g>`;
    }
    if (mood === 'sad' || mood === 'cry') {
      const a = i === 0 ? [x - r, y - r * 1.7, x + r, y - r * 2.5] : [x - r, y - r * 2.5, x + r, y - r * 1.7];
      s += `<path d="M${a[0]} ${a[1]} L${a[2]} ${a[3]}" stroke="#3a2a4a" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<ellipse class="tear ${i ? 'tear2' : ''}" cx="${x}" cy="${y + r + 3}" rx="3" ry="4.5" fill="#8fd3ff"/>`;
      if (mood === 'cry') s += `<rect x="${x - 2.5}" y="${y + r}" width="5" height="26" rx="2.5" fill="#8fd3ff" opacity=".55"/>`;
    }
    if (mood === 'angry') {
      const a = i === 0 ? [x - r, y - r * 2.5, x + r, y - r * 1.6] : [x - r, y - r * 1.6, x + r, y - r * 2.5];
      s += `<path d="M${a[0]} ${a[1]} L${a[2]} ${a[3]}" stroke="#3a2a4a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  });
  return s;
}
function mouth(mood, cx, y) {
  const c = '#c0556b';
  switch (mood) {
    case 'joy': return `<path d="M${cx - 11} ${y} Q${cx} ${y + 18} ${cx + 11} ${y} Z" fill="${c}"/><ellipse cx="${cx}" cy="${y + 8}" rx="5" ry="3" fill="#ff9fb8"/>`;
    case 'shock': return `<ellipse cx="${cx}" cy="${y + 5}" rx="5" ry="7" fill="${c}"/>`;
    case 'sad': return `<path d="M${cx - 8} ${y + 6} Q${cx} ${y - 3} ${cx + 8} ${y + 6}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    case 'cry': return `<path d="M${cx - 9} ${y + 9} Q${cx} ${y - 6} ${cx + 9} ${y + 9} Z" fill="${c}"/>`;
    case 'angry': return `<path d="M${cx - 7} ${y + 4} Q${cx} ${y - 2} ${cx + 7} ${y + 4}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    case 'blush': return `<path d="M${cx - 6} ${y} Q${cx} ${y + 6} ${cx + 6} ${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    default: return `<path d="M${cx - 9} ${y} Q${cx} ${y + 11} ${cx + 9} ${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  }
}
function char(who, mood = 'happy', o = {}) {
  const L = who === 'lilu', skin = '#ffe4d4';
  const ex = L ? [54, 86] : [52, 88], ey = L ? 82 : 86, er = L ? 4.6 : 7.2, my = L ? 99 : 104;
  const blushOp = (mood === 'sad' || mood === 'cry') ? .3 : .6;
  const face = eyes(mood, ex, ey, er)
    + `<ellipse cx="${L ? 44 : 40}" cy="${my - 3}" rx="7" ry="4" fill="#ff9fb8" opacity="${blushOp}"/><ellipse cx="${L ? 96 : 100}" cy="${my - 3}" rx="7" ry="4" fill="#ff9fb8" opacity="${blushOp}"/>`
    + mouth(mood, 70, my);
  let body;
  if (L) {
    const suit = o.suitcase ? `<g class="suit"><rect x="14" y="146" width="34" height="42" rx="7" fill="#ffc2dc" stroke="#fff" stroke-width="2"/><rect x="26" y="136" width="10" height="10" rx="3" fill="none" stroke="#b79af0" stroke-width="3"/><rect x="14" y="160" width="34" height="4" fill="#fff" opacity=".7"/><text x="31" y="182" font-size="12" text-anchor="middle">♥</text></g>` : '';
    body = `
<ellipse cx="70" cy="192" rx="40" ry="6" fill="rgba(80,60,120,.15)"/>
<rect x="53" y="158" width="14" height="28" rx="6" fill="#5a67b0"/><rect x="73" y="158" width="14" height="28" rx="6" fill="#5a67b0"/>
<ellipse cx="58" cy="188" rx="11" ry="5.5" fill="#fff"/><ellipse cx="82" cy="188" rx="11" ry="5.5" fill="#fff"/>
${suit}
<path d="M44 126 Q70 116 96 126 L99 166 Q70 173 41 166Z" fill="#8ec5ff"/>
<path d="M60 121 L70 135 L80 121Z" fill="#fff"/>
<g class="arm-l" style="transform-origin:42px 128px"><rect x="35" y="124" width="14" height="40" rx="7" fill="#8ec5ff"/><circle cx="42" cy="166" r="7" fill="${skin}"/></g>
<g class="arm-r" style="transform-origin:98px 128px"><rect x="91" y="124" width="14" height="40" rx="7" fill="#8ec5ff"/><circle cx="98" cy="166" r="7" fill="${skin}"/></g>
<rect x="62" y="108" width="16" height="16" rx="6" fill="${skin}"/>
<circle cx="70" cy="76" r="40" fill="${skin}"/>
<circle cx="31" cy="80" r="6" fill="${skin}"/><circle cx="109" cy="80" r="6" fill="${skin}"/>
<path d="M28 78 C24 30 60 18 82 24 C108 28 118 56 112 80 C106 62 96 52 82 50 C74 60 56 56 50 50 C40 56 32 66 28 78Z" fill="#3d3b73"/>
<path d="M56 26 Q60 8 74 3 Q70 18 82 25Z" fill="#3d3b73"/>
<path d="M28 78 Q25 96 33 106 Q34 90 37 80Z" fill="#3d3b73"/><path d="M112 80 Q116 96 108 106 Q106 90 104 80Z" fill="#3d3b73"/>
${face}`;
  } else {
    body = `
<ellipse cx="70" cy="192" rx="42" ry="6" fill="rgba(80,60,120,.15)"/>
<path d="M26 80 C20 24 120 24 114 80 C116 118 110 140 100 140 L40 140 C30 140 24 118 26 80Z" fill="#ff8fbf"/>
<ellipse cx="14" cy="106" rx="12" ry="34" fill="#ff8fbf" transform="rotate(12 14 106)"/>
<ellipse cx="126" cy="106" rx="12" ry="34" fill="#ff8fbf" transform="rotate(-12 126 106)"/>
<circle cx="20" cy="76" r="5" fill="#fff6a8"/><circle cx="120" cy="76" r="5" fill="#fff6a8"/>
<rect x="56" y="162" width="12" height="22" rx="6" fill="${skin}"/><rect x="72" y="162" width="12" height="22" rx="6" fill="${skin}"/>
<ellipse cx="62" cy="187" rx="10" ry="5.5" fill="#ff8fb8"/><ellipse cx="78" cy="187" rx="10" ry="5.5" fill="#ff8fb8"/>
<path d="M43 128 Q70 118 97 128 L109 172 Q70 182 31 172Z" fill="#ffb6d9"/>
<path d="M57 123 Q70 138 83 123Z" fill="#fff"/><path d="M70 140 l-5 -4 a3 3 0 0 1 5 -3 a3 3 0 0 1 5 3z" fill="#ff6fa5"/>
<g class="arm-l" style="transform-origin:42px 128px"><rect x="36" y="124" width="12" height="38" rx="6" fill="${skin}"/><circle cx="42" cy="127" r="8" fill="#ffb6d9"/><circle cx="42" cy="164" r="6.5" fill="${skin}"/></g>
<g class="arm-r" style="transform-origin:98px 128px"><rect x="92" y="124" width="12" height="38" rx="6" fill="${skin}"/><circle cx="98" cy="127" r="8" fill="#ffb6d9"/><circle cx="98" cy="164" r="6.5" fill="${skin}"/></g>
<circle cx="70" cy="78" r="43" fill="${skin}"/>
<path d="M27 78 C24 28 64 14 84 20 C114 26 116 58 113 78 C105 56 92 48 78 48 C70 62 52 56 44 48 C34 54 30 66 27 78Z" fill="#ff8fbf"/>
<path d="M40 50 Q54 60 62 48 Q72 62 90 50" fill="none" stroke="#ff75ae" stroke-width="2" opacity=".6"/>
${face}
<g transform="translate(96 22) rotate(18)"><path d="M0 0 L-16 -9 L-16 9Z M0 0 L16 -9 L16 9Z" fill="#fff" stroke="#ff6fa5" stroke-width="2.5" stroke-linejoin="round"/><circle r="5" fill="#ff6fa5"/></g>`;
  }
  const vb = o.crop ? (L ? '22 14 96 104' : '20 8 100 112') : '0 0 140 200';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-label="${who}">${body}</svg>`;
}

/* ============ stage / characters ============ */
const PLANE = `<svg viewBox="0 0 150 60" width="150"><ellipse cx="75" cy="30" rx="62" ry="15" fill="#fff" stroke="#b79af0" stroke-width="3"/><path d="M60 28 L38 4 L54 4 L84 28Z" fill="#ffd0e6" stroke="#b79af0" stroke-width="2.5"/><path d="M60 34 L40 56 L56 56 L86 34Z" fill="#ffd0e6" stroke="#b79af0" stroke-width="2.5"/><path d="M122 24 L134 8 L144 8 L136 26Z" fill="#ff8fbf"/><circle cx="104" cy="28" r="4" fill="#8fd3ff"/><circle cx="116" cy="28" r="4" fill="#8fd3ff"/><circle cx="92" cy="28" r="4" fill="#8fd3ff"/><path d="M130 30 Q140 28 136 34" fill="#ffd0e6"/></svg>`;
const SKYLINE = `<svg viewBox="0 0 400 140" preserveAspectRatio="none" width="100%" height="100%"><g fill="#b79af0" opacity=".55"><rect x="10" y="60" width="40" height="80"/><rect x="60" y="30" width="30" height="110"/><rect x="100" y="70" width="46" height="70"/><path d="M160 140 V70 Q200 20 240 70 V140Z"/><rect x="250" y="50" width="34" height="90"/><rect x="292" y="80" width="40" height="60"/><rect x="340" y="40" width="40" height="100"/></g><g fill="#9a7ae0"><rect x="150" y="50" width="6" height="30"/><rect x="244" y="50" width="6" height="30"/><path d="M196 20 L200 4 L204 20Z"/></g></svg>`;

function stage(bg, list = [], deco = '') {
  timers.forEach(clearInterval); timers = [];
  stageEl.className = 'stage ' + bg;
  cardEl.classList.remove('ending');
  stageEl.innerHTML = `<div class="bgdeco">${deco}</div><div class="chars"></div><div class="fx"></div>`;
  const wrap = stageEl.querySelector('.chars');
  list.forEach(c => {
    charState[c.who] = { mood: c.mood || 'happy', opts: { suitcase: !!c.suitcase } };
    const d = document.createElement('div');
    d.className = `char pos-${c.x} ${c.cls || ''}`; d.id = 'c-' + c.who;
    d.innerHTML = char(c.who, charState[c.who].mood, charState[c.who].opts);
    wrap.appendChild(d);
  });
}
function setMood(who, mood) {
  const el = $('#c-' + who); if (!el || !charState[who]) return;
  charState[who].mood = mood; el.innerHTML = char(who, mood, charState[who].opts);
}
const cls = (who, c, on = true) => { const el = $('#c-' + who); if (el) el.classList.toggle(c, on); };
function pulseAnim(who, c, ms) { cls(who, c, true); return sl(ms).then(() => cls(who, c, false)); }
function burst(n = 10, items = ['💖', '💗', '💕', '✨', '💞']) {
  const fx = stageEl.querySelector('.fx'); if (!fx) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = items[i % items.length];
    s.style.left = rnd(15, 82) + '%'; s.style.bottom = rnd(18, 48) + '%';
    s.style.animationDelay = rnd(0, .8) + 's'; s.style.fontSize = rnd(18, 34) + 'px';
    fx.appendChild(s); setTimeout(() => s.remove(), 3500);
  }
}
function confetti(ms = 6000) {
  const colors = ['#ff8fbf', '#ffd36e', '#8fd3ff', '#b79af0', '#8affb0'];
  const iv = setInterval(() => {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = rnd(0, 100) + '%'; c.style.background = colors[Math.floor(rnd(0, 5))];
    c.style.animationDuration = rnd(2.2, 4) + 's';
    stageEl.appendChild(c); setTimeout(() => c.remove(), 4200);
  }, 110);
  timers.push(iv); setTimeout(() => clearInterval(iv), ms);
}

/* ============ dialogue engine ============ */
async function say(who, text, moods) {
  const t = R;
  if (moods) for (const k in moods) setMood(k, moods[k]);
  dialogEl.className = 'dialog ' + who;
  dialogEl.innerHTML = `<div class="name">${NAMES[who]}</div><p class="txt"></p><span class="tap">tap ▾</span>`;
  const p = dialogEl.querySelector('.txt');
  let skip = false; dialogEl.onclick = () => { skip = true; };
  if (who !== 'narr') cls(who, 'talk', true);
  for (let i = 1; i <= text.length && !skip; i++) { p.textContent = text.slice(0, i); await sl(24); }
  p.textContent = text; if (who !== 'narr') cls(who, 'talk', false);
  dialogEl.classList.add('ready');
  await new Promise(res => {
    const to = setTimeout(res, 1000 + text.length * 45);
    dialogEl.onclick = () => { clearTimeout(to); res(); };
  });
  if (t !== R) throw CANCEL;
}
function choose(opts, big = false) {
  const t = R;
  return new Promise(res => {
    choicesEl.innerHTML = '';
    opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (big ? ' big' : ''); b.textContent = o; b.style.animationDelay = i * 130 + 'ms';
      b.onclick = () => { choicesEl.innerHTML = ''; if (t === R) res(i); };
      choicesEl.appendChild(b);
    });
  });
}
const act = label => choose([label], true);
async function typeInto(el, text, ms = 38) {
  el.classList.add('typing');
  for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await sl(ms); }
  el.classList.remove('typing');
}
function finish() {
  done = true; nextBtn.disabled = false; nextBtn.classList.add('ready');
  if (cur === TOTAL - 1) nextBtn.textContent = 'The End ❤️';
}
const setCap = txt => { const old = stageEl.querySelector('.tag'); if (old) old.remove(); if (!txt) return; const d = document.createElement('div'); d.className = 'tag'; d.textContent = txt; stageEl.appendChild(d); };

/* ============ backgrounds ============ */
const ROOM = `<div class="floor" style="background:#f6c9a8"></div><div class="win">☁️</div><div class="heartpic">💌</div>`;
const AIRPORT = `<div class="board"><b>DEPARTURES</b><div class="row"><span>06:45</span><span class="dest">DELHI ✈</span><span class="ok">ON TIME</span></div><div class="row dim"><span>07:10</span><span>GOA</span><span>GATE 4</span></div></div><div class="glass"></div><div class="planeParked">🛫</div>`;
const HOME = `<div class="win moon">🌙<br>⭐</div><div class="floor" style="background:#7a5fb0"></div>`;
const BED = `<div class="fairy">⭐ 💡 ⭐ 💡 ⭐ 💡 ⭐</div><div class="floor" style="background:#d9b8ff"></div>`;
const DELHI = `<div class="sun"></div><div class="skyline">${SKYLINE}</div>`;

/* ============ scenes ============ */
async function s1() {
  stage('room', [{ who: 'lilu', x: 'l', mood: 'happy', suitcase: true }, { who: 'babylu', x: 'r', mood: 'happy' }], ROOM);
  await say('lilu', "Babyluuuu... I have something to tell you! 🥺", { lilu: 'blush' });
  await say('babylu', "What is it, Lilu? Tell meeee!", { babylu: 'happy' });
  await say('lilu', "I have to go to Delhi tomorrow! ✈️", { lilu: 'sad' });
  setMood('babylu', 'shock'); pulseAnim('babylu', 'shake', 1100);
  dialogEl.className = 'dialog narr'; dialogEl.innerHTML = '<div class="name">✨ Story</div><p class="txt">Babylu is in complete shock... How does she react?</p>';
  const i = await choose(["WHATTTT? DELHI? 😭", "Why are you leaving meeee? 🥺", "I don't want you to go! 😤"]);
  setMood('babylu', ['cry', 'sad', 'angry'][i]);
  const replies = [
    "Okay okay, breathe, Babylu! It's Delhi, not the moon! 😂 I'll be back before you know it.",
    "Leaving you? Never! It's only work, my Kuchu Puchu. I'm leaving my heart right here with you. 🥹",
    "Hehe... look at that angry little face. You're the cutest when you're mad! 😆"
  ];
  await say('lilu', replies[i], { lilu: 'happy' });
  finish();
}

async function s2() {
  stage('room', [{ who: 'lilu', x: 'r', mood: 'sad' }, { who: 'babylu', x: 'l', mood: 'sad' }], ROOM);
  await say('lilu', "Babylu... are you feeling sad?", { lilu: 'sad', babylu: 'cry' });
  const i = await choose(["Yes, very very sad 😭", "I'll miss you so much 🥺", "Who will irritate me now? 😤"]);
  setMood('babylu', ['cry', 'sad', 'angry'][i]);
  const replies = [
    "Areyyy my Kuchu Puchu, don't be sad. It's just a short trip!",
    "I'll miss you too, you know. But I'll text you from every corner of Delhi, okay?",
    "Hahaha! Don't worry, you'll still have me to irritate you... on video calls! 😜"
  ];
  await say('lilu', replies[i], { lilu: 'happy' });
  setMood('babylu', 'blush');
  await say('babylu', "Hmph... okay. But you better text me. A lot.", { babylu: 'blush' });
  await say('lilu', "Deal. Come on, let's go to the airport together. 🧳", { lilu: 'happy' });
  finish();
}

async function s3() {
  stage('airport', [{ who: 'lilu', x: 'l', mood: 'happy', suitcase: true }, { who: 'babylu', x: 'r', mood: 'sad' }], AIRPORT);
  await say('babylu', "Do you really have to go?", { babylu: 'sad' });
  await say('lilu', "Yes, my baby. I have some important work in Delhi.", { lilu: 'sad' });
  await say('babylu', "Then when will you come back?", { babylu: 'cry' });
  await say('lilu', "I promise I'll come back on the SAME DAY. I won't make my Babylu wait.", { lilu: 'happy' });
  await act("GIVE LILU ONE LAST HUG 🤗");
  cls('lilu', 'hug', true); cls('babylu', 'hug', true);
  setMood('lilu', 'blush'); setMood('babylu', 'joy');
  await sl(700); burst(16);
  await sl(1800); burst(10);
  await say('babylu', "Okay... now go. And come back fast. 🥺❤️", { babylu: 'blush' });
  finish();
}

async function s4() {
  stage('sky', [], `<div class="cloudy" style="top:60%;position:absolute">☁️</div><div class="cloudy" style="top:12%;position:absolute;animation-delay:-4s">☁️</div><div class="plane">${PLANE}</div>`);
  setCap('✈️ Flight to Delhi');
  await say('narr', "The little plane lifts off, carrying Lilu (and one very overpacked suitcase) across the sky... ☁️");
  stage('cabin', [{ who: 'lilu', x: 'c', mood: 'happy', cls: 'wave' }], `<div class="cabinwin"><span style="top:20%">☁️</span><span style="top:55%;animation-delay:-3s">☁️</span></div><div class="seat"></div>`);
  setCap('Window seat, naturally 😌');
  await say('lilu', "Babyluuu, I'm on the flight now. Don't be sad, okay? I'll come back very soon.", { lilu: 'blush' });
  stage('home', [{ who: 'babylu', x: 'c', mood: 'sad' }], HOME + '<div class="moon">✈️</div>');
  setCap('Meanwhile, at home...');
  await say('babylu', "My Lilu is going so far away today... 😭", { babylu: 'cry' });
  await act("LET'S SEE WHAT BABYLU IS DOING...");
  go(4);
}

async function s5() {
  stage('bedroom', [{ who: 'babylu', x: 'l', mood: 'sad' }], BED + '<div class="prop" id="prop"></div>');
  const prop = h => { const p = $('#prop'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; p.innerHTML = h; };
  setCap('1 · Checking the phone 📱');
  prop(`<div class="p-phone"><div class="scr"><b>💤</b>No new messages</div></div>`);
  await say('babylu', "Why hasn't Lilu messaged me yet?", { babylu: 'sad' });
  setCap('2 · His photo 🖼️');
  prop(`<div class="p-frame">${char('lilu', 'happy', { crop: true })}<i>💕</i></div>`);
  await say('babylu', "I miss this irritating fellow...", { babylu: 'blush' });
  setMood('babylu', 'cry'); burst(5, ['💔', '💧']);
  setCap('3 · Hugging the pillow 🧸');
  prop(`<div class="p-pillow">🤍</div>`); cls('babylu', 'squish', true);
  await say('babylu', "I wish Lilu was here.", { babylu: 'cry' });
  cls('babylu', 'squish', false);
  setCap('4 · Watching the clock ⏰');
  prop(`<div class="p-clock"><b class="h"></b><b class="m"></b><u></u></div>`);
  await say('babylu', "How many more hours, Lilu?", { babylu: 'sad' });
  setCap('');
  const ph = $('#prop'); ph.innerHTML = '';
  await act("I'm MISSING LILU SO MUCH 😭");
  setMood('babylu', 'cry');
  prop(`<div class="p-frame" style="border-color:#8ec5ff">${char('lilu', 'blush', { crop: true })}<i>💬</i></div>`);
  burst(8);
  await say('lilu', "Babyluuuu! Don't cry. I'm thinking about you too. ❤️", { babylu: 'blush' });
  burst(12);
  finish();
}

async function s6() {
  stage('delhi', [{ who: 'lilu', x: 'c', mood: 'happy', suitcase: true }], DELHI);
  setCap('Delhi 🏙️');
  await say('narr', "Meanwhile, in Delhi...");
  await say('lilu', "Meeting done. Files signed. Not a single minute wasted. Time to surprise my Babylu... 😌", { lilu: 'blush' });
  setCap('');
  stageEl.innerHTML = `<div class="bgdeco">${DELHI}</div><div class="phone"><div class="phone-in"><div class="ph-head"><div class="ava">${char('lilu', 'happy', { crop: true })}</div><div><b>Lilu 🌸</b><small>typing…</small></div></div><div class="ph-body"><div class="msg" id="msg"></div></div></div></div><div class="fx"></div>`;
  dialogEl.className = 'dialog narr'; dialogEl.innerHTML = '<div class="name">✨ Story</div><p class="txt">📱 Lilu is typing a message...</p>';
  await sl(900);
  await typeInto($('#msg'), "Babyluuuuuu ❤️\n\nMy work is almost done!\n\nGuess what???\n\nI'M COMING BACK TODAY!\n\nI promised you, didn't I? 🥹❤️", 36);
  await sl(1000);
  stage('home', [{ who: 'babylu', x: 'c', mood: 'sad' }], HOME + `<div class="notif">💌 <b>Lilu:</b> I'M COMING BACK TODAY!</div>`);
  dialogEl.innerHTML = '<div class="name">✨ Story</div><p class="txt">Babylu’s phone buzzes...</p>';
  await sl(1500); setMood('babylu', 'shock'); cls('babylu', 'shake', true);
  await sl(1400); cls('babylu', 'shake', false); setMood('babylu', 'joy'); burst(12);
  await act("REALLYYYYYY??? 😍");
  cls('babylu', 'jump', true); burst(18);
  await say('babylu', "He's coming back TODAY?! He actually promised and he's doing it! 😭❤️", { babylu: 'joy' });
  cls('babylu', 'jump', false);
  finish();
}

async function s7() {
  stage('happy', [{ who: 'lilu', x: 'l', mood: 'happy', suitcase: true, cls: 'enter-l' }, { who: 'babylu', x: 'r', mood: 'joy', cls: 'enter-r' }],
    `<div class="heartpic" style="left:42%;top:8%;font-size:42px">💖</div><div class="floor" style="background:rgba(255,255,255,.5)"></div>`);
  burst(10, ['💖', '✨', '🎉', '💗']); confetti(9000);
  setCap('Lilu is back! 🛬');
  await sl(300);
  cls('lilu', 'enter-l', false); cls('babylu', 'enter-r', false);
  await sl(1100);
  cls('lilu', 'hug', true); cls('babylu', 'hug', true); await sl(900); burst(18);
  await say('babylu', "LILUUUUUU! You're back! I missed you so much! 😭❤️", { babylu: 'cry', lilu: 'blush' });
  await say('lilu', "I told you, my Kuchu Puchu. Your Lilu always comes back.", { lilu: 'happy' });
  cls('lilu', 'hug', false); cls('babylu', 'hug', false); setMood('babylu', 'angry');
  await say('babylu', "Don't go anywhere again! 😤", { babylu: 'angry' });
  await say('lilu', "Okay, okay! Now give me a big hug!", { lilu: 'joy' });
  cls('lilu', 'hug', true); cls('babylu', 'hug', true); setMood('babylu', 'joy');
  burst(24); await sl(500); burst(12);
  await act("Continue ❤️");
  finish();
}

async function ending() {
  cardEl.classList.add('ending');
  timers.forEach(clearInterval); timers = [];
  stageEl.className = 'stage ending';
  stageEl.innerHTML = `<div class="endcard">
    <div class="duo"><div>${char('lilu', 'joy', { crop: true })}</div><div>${char('babylu', 'joy', { crop: true })}</div></div>
    <h2>THE END... BUT OUR LOVE STORY NEVER ENDS ❤️</h2>
    <p>Delhi was just a few hours away, but Babylu's heart missed Lilu every second.

And Lilu?

He kept one promise...

No matter where he goes, he always comes back to his Babylu. ❤️</p>
    <div class="sig">Forever Lilu &amp; Babylu ❤️</div><div class="fx"></div></div>`;
  dialogEl.className = 'dialog'; dialogEl.innerHTML = ''; dialogEl.onclick = null;
  confetti(8000);
  setTimeout(() => { if (cardEl.classList.contains('ending')) burst(16); }, 400);
  nextBtn.classList.add('hidden');
  const i = await choose(["PLAY OUR STORY AGAIN 🔄"], true);
  go(0);
}

const scenes = [s1, s2, s3, s4, s5, s6, s7];

/* ============ navigation ============ */
function go(n) {
  R++; const t = R; cur = n; done = false;
  cardEl.classList.add('swap');
  nextBtn.disabled = true; nextBtn.classList.remove('ready', 'hidden'); nextBtn.textContent = 'Next ▶';
  backBtn.disabled = n === 0;
  choicesEl.innerHTML = ''; dialogEl.onclick = null;
  const isEnd = n >= TOTAL;
  $('#pageLabel').textContent = isEnd ? 'The End ❤️' : `Page ${n + 1} of ${TOTAL}`;
  $('#barFill').style.width = (isEnd ? 100 : ((n + 1) / TOTAL) * 100) + '%';
  setTimeout(async () => {
    if (t !== R) return;
    cardEl.classList.remove('swap');
    try { await (isEnd ? ending() : scenes[n]()); }
    catch (e) { if (e !== CANCEL) console.error(e); }
  }, 330);
}
backBtn.addEventListener('click', () => { if (cur > 0) go(cur - 1); });
nextBtn.addEventListener('click', () => { if (done) go(cur + 1); });

/* ============ floating hearts + music ============ */
const heartsEl = $('#hearts'), HE = ['💗', '💖', '💕', '🌸', '✨', '💞', '⭐'];
setInterval(() => {
  if (document.hidden) return;
  const h = document.createElement('span'); h.textContent = HE[Math.floor(rnd(0, HE.length))];
  h.style.left = rnd(0, 100) + '%'; h.style.fontSize = rnd(14, 30) + 'px';
  h.style.animationDuration = rnd(7, 13) + 's';
  heartsEl.appendChild(h); setTimeout(() => h.remove(), 13500);
}, 750);

const audio = $('#bgm'), mBtn = $('#music'); let musicOn = false;
mBtn.addEventListener('click', () => {
  if (musicOn) { audio.pause(); musicOn = false; mBtn.textContent = '🔇'; mBtn.classList.remove('on'); return; }
  audio.volume = .5;
  const p = audio.play();
  if (p && p.then) p.then(() => { musicOn = true; mBtn.textContent = '🎵'; mBtn.classList.add('on'); })
    .catch(() => toast('Add a music file at assets/music.mp3 to hear the soft music 🎶'));
});

go(0);
})();
