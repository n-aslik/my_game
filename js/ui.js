"use strict";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const EV_TYPES = {
  photo: ["PHOTO", "📷", "#7fb2ff"], doc: ["DOCUMENT", "📄", "var(--warm)"], symbol: ["SYMBOL", "✨", "#d6a8ff"],
  audio: ["RECORDING", "🎧", "var(--accent2)"], witness: ["TESTIMONY", "🗣️", "#ff8fb1"], object: ["OBJECT", "📦", "#b8e986"]
};
const END_TYPES = { truth: ["TRUTH", "✅", "var(--accent2)"], incomplete: ["UNFINISHED", "⏳", "var(--warm)"], mystery: ["MYSTERY", "🌀", "#d6a8ff"] };

/* ---------- ambient particle background ---------- */
const FX = {
  c: null, ctx: null, parts: [], kind: "dust", color: "#ffffff", w: 0, h: 0, last: 0,
  init() {
    this.c = $("#fx");
    this.ctx = this.c.getContext("2d");
    this.reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rs = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = innerWidth; this.h = innerHeight;
      this.c.width = this.w * dpr; this.c.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    rs(); addEventListener("resize", rs);
    this.set("dust", "#b48cff");
    requestAnimationFrame((t) => this.loop(t));
  },
  set(kind, color) {
    this.kind = kind; this.color = color;
    const n = { rain: 90, dust: 55, mist: 26, sparks: 45, embers: 50 }[kind] || 50;
    this.parts = Array.from({ length: this.reduced ? Math.floor(n / 3) : n }, () => this.make(true));
  },
  make(init) {
    const k = this.kind, r = Math.random;
    const p = { x: r() * this.w, y: init ? r() * this.h : -10, s: 0.5 + r() * 1.8, a: 0.15 + r() * 0.5, v: 0.2 + r() * 0.6, ph: r() * 6.28 };
    if (k === "rain") { p.v = 9 + r() * 7; p.s = 8 + r() * 14; p.y = init ? r() * this.h : -20; }
    if (k === "embers" || k === "sparks") { p.y = init ? r() * this.h : this.h + 10; }
    if (k === "mist") { p.s = 60 + r() * 120; p.a = 0.03 + r() * 0.05; p.v = 0.1 + r() * 0.25; }
    return p;
  },
  loop(t) {
    const ctx = this.ctx, dt = Math.min(2, (t - this.last) / 16.7 || 1); this.last = t;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.fillStyle = this.color; ctx.strokeStyle = this.color;
    const k = this.kind;
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      p.ph += 0.02 * dt;
      if (k === "rain") { p.y += p.v * dt; p.x -= 1.2 * dt; ctx.globalAlpha = 0.28; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 1.5, p.y - p.s); ctx.stroke(); if (p.y > this.h) this.parts[i] = this.make(false); }
      else if (k === "mist") { p.x += p.v * dt; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); g.addColorStop(0, this.color); g.addColorStop(1, "transparent"); ctx.globalAlpha = p.a; ctx.fillStyle = g; ctx.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); ctx.fillStyle = this.color; if (p.x - p.s > this.w) p.x = -p.s; }
      else if (k === "sparks" || k === "embers") { p.y -= p.v * 1.1 * dt; p.x += Math.sin(p.ph) * 0.5; ctx.globalAlpha = p.a * (0.5 + 0.5 * Math.sin(p.ph * 3)); ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.283); ctx.fill(); if (p.y < -10) this.parts[i] = this.make(false); }
      else { p.y += p.v * 0.35 * dt; p.x += Math.sin(p.ph) * 0.25; ctx.globalAlpha = p.a * 0.7; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.283); ctx.fill(); if (p.y > this.h + 5) { p.y = -5; p.x = Math.random() * this.w; } }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame((tt) => this.loop(tt));
  }
};

/* ---------- toasts (queued so no message is lost) ---------- */
const Toast = {
  q: [], busy: false,
  push(text) {
    if (!text || this.q[this.q.length - 1] === text) return;
    this.q.push(text);
    if (this.q.length > 3) this.q.shift();
    if (!this.busy) this.next();
  },
  next() {
    const text = this.q.shift();
    if (!text) { this.busy = false; return; }
    this.busy = true;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = "<span>✦</span><p>" + esc(text) + "</p>";
    $("#toasts").appendChild(el);
    setTimeout(() => el.classList.add("out"), 2600);
    setTimeout(() => { el.remove(); this.next(); }, 3000);
  },
  clear() { this.q = []; $("#toasts").innerHTML = ""; this.busy = false; }
};

/* ---------- main UI ---------- */
const UI = {
  partNo: 1, game: null, screen: "menu", overlay: null, pz: null, talkReply: null, animateWorld: true, typer: null,

  init() {
    FX.init();
    this.partNo = Number(Store.get("mdq_lastpart")) === 2 ? 2 : 1;
    document.addEventListener("click", (e) => { const t = e.target.closest("[data-act]"); if (t && !t.disabled) this.act(t.dataset.act, t.dataset.arg, t); });
    document.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", " "].includes(e.key) && e.target === document.body) e.preventDefault();
    });
    document.addEventListener("contextmenu", (e) => e.preventDefault());
    this.menu();
  },

  theme() {
    const p = PARTS[this.partNo].palette, r = document.documentElement.style;
    ["bg", "surface", "accent", "accent2", "warm", "text", "dim"].forEach((k) => r.setProperty("--" + k, p[k]));
    document.body.classList.toggle("chrono", !!p.chrono);
  },

  updateMuteButtons() {
    document.querySelectorAll("[data-act=mute]").forEach((b) => { b.textContent = Music.silent() ? "🔇" : "🔊"; b.title = Music.silent() ? "Sound off" : "Sound on"; });
  },

  saveKey() { return "mdq_save_p" + this.partNo; },
  hasSave(n) { return !!Store.get("mdq_save_p" + n); },
  autosave() { if (this.game) Store.set(this.saveKey(), this.game.serialize()); },

  /* ---------- actions ---------- */
  act(a, arg, el) {
    switch (a) {
      case "part": this.partNo = Number(arg); Store.set("mdq_lastpart", String(this.partNo)); this.menu(); break;
      case "new": this.begin(false); break;
      case "continue": this.begin(true); break;
      case "mute": Music.toggle(); break;
      case "menu": this.closeOverlay(true); this.autosave(); this.menu(); break;
      case "save": this.autosave(); Toast.push("Game saved."); break;
      case "pick": this.game.pickUp(arg); this.after(); break;
      case "inv": this.game.tapInventory(arg); this.after(); break;
      case "go": this.animateWorld = true; this.game.go(arg); this.after(true); break;
      case "obj": this.useObj(arg); break;
      case "talk": this.openTalk(); break;
      case "ask": this.ask(Number(arg)); break;
      case "evidence": this.openEvidence(); break;
      case "endings": this.openEndings(); break;
      case "ending": this.showEnding(Number(arg)); break;
      case "close": this.closeOverlay(); break;
      case "howto": this.openHowTo(); break;
      case "howto-done": Store.set("mdq_howto", "1"); this.closeOverlay(); break;
      case "tok": this.pzInsert(Number(arg)); break;
      case "erase": this.pzErase(); break;
      case "clear": this.pzClear(); break;
      case "check": this.pzCheck(); break;
      case "hint": this.pz.hint = true; this.renderPuzzle(); break;
    }
  },

  begin(load) {
    const go = () => {
      const g = new Game(PARTS[this.partNo]);
      g.onMessage = (t) => Toast.push(t);
      if (load && !g.load(Store.get(this.saveKey()))) { Toast.push("No saved game found."); return; }
      this.game = g;
      this.screen = "game";
      this.animateWorld = true;
      Toast.clear();
      this.render();
      CG.start();
      if (!load && Store.get("mdq_howto") !== "1") this.openHowTo();
    };
    if (this.adShown) CG.adBreak(go); else go();
    this.adShown = true;
  },

  after(moved) {
    this.autosave();
    this.render();
    if (moved) { const w = $("#world"); if (w) w.scrollTop = 0; }
  },

  useObj(id) {
    const g = this.game, o = g.objMap[id];
    if (g.usedObjects.has(id)) return;
    if (g.selected && o.need) { g.useSelectedOn(id); return this.after(); }
    if (o.puzzle) return this.openPuzzle(o.puzzle);
    g.useObject(id);
    this.after();
  },

  /* ---------- menu ---------- */
  menu() {
    this.game = null; this.screen = "menu"; this.closeOverlay(true);
    CG.stop();
    this.theme();
    const P = PARTS[this.partNo], pal = P.palette;
    FX.set("dust", pal.accent);
    const tabs = [1, 2].map((n) => `<button class="tab ${n === this.partNo ? "on" : ""}" data-act="part" data-arg="${n}">${PARTS[n].tag}</button>`).join("");
    document.body.style.setProperty("--menu-glow", pal.accent);
    $("#app").innerHTML = `
      <div class="screen menu fade">
        <button class="glass-btn corner" data-act="mute" title="Sound">🔊</button>
        <div class="menu-inner">
          <div class="tabs">${tabs}</div>
          <div class="hero">
            <div class="halo"></div>
            ${pal.chrono ? `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"/><line class="hand h1" x1="50" y1="50" x2="50" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line class="hand h2" x1="50" y1="50" x2="50" y2="28" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>` : ""}
            <div class="house">${this.partNo === 1 ? "🏚️" : "🕰️"}</div>
          </div>
          <h1 class="title">${esc(P.title).replace("\n", "<br>")}</h1>
          <p class="subtitle">${esc(P.subtitle)}</p>
          <p class="blurb">${esc(P.blurb)}</p>
          <button class="btn primary" data-act="new">▶ New Game</button>
          <button class="btn ghost" data-act="continue" ${this.hasSave(this.partNo) ? "" : "disabled"}>↻ Continue</button>
        </div>
      </div>`;
    this.updateMuteButtons();
  },

  /* ---------- game screen ---------- */
  render() {
    if (!this.game) return;
    const g = this.game, loc = g.loc, mood = g.P.moods[loc.id];
    this.theme();
    FX.set(mood[3], mood[2]);
    const worldScroll = $("#world") ? $("#world").scrollTop : 0;
    const anim = this.animateWorld ? "reveal" : "";
    this.animateWorld = false;
    let n = 0;
    const delay = () => `style="--i:${n++}"`;

    const items = loc.items.map((id) => {
      const it = g.itemMap[id], taken = g.collected.has(id);
      return `<div class="card item ${taken ? "taken" : ""} ${anim}" ${delay()}>
        <div class="ico">${it.icon}</div>
        <div class="txt"><b>${esc(it.name)}</b><span>${esc(it.desc)}</span></div>
        ${taken ? `<span class="check">✔</span>` : `<button class="btn sm primary" data-act="pick" data-arg="${id}">Take</button>`}
      </div>`;
    }).join("");

    const objs = loc.objects.map((id) => {
      const o = g.objMap[id], used = !!o.need && g.usedObjects.has(id), has = !!o.puzzle;
      const can = g.selected && o.need === g.selected;
      const solved = has && g.solved.has(o.puzzle);
      const sub = used ? "Nothing more to do here" : solved ? "Solved" : (g.selected ? (can ? "Use the selected item" : o.desc) : o.desc);
      return `<button class="card obj ${used ? "used" : ""} ${can ? "can" : ""} ${anim}" ${delay()} data-act="obj" data-arg="${id}" ${used ? "disabled" : ""}>
        <div class="dot">${used || solved ? "✔" : can ? "⚡" : has ? "🧩" : "🔎"}</div>
        <div class="txt"><b>${esc(o.name)}${has && !solved && !used ? ` <i class="pill">PUZZLE</i>` : ""}</b><span>${esc(sub)}</span></div>
        <span class="chev">${used ? "" : has ? "›" : "☝"}</span>
      </button>`;
    }).join("");

    const ch = g.P.character, showChar = loc.id === g.P.dialogueLocation;
    const char = showChar ? `<h3 class="sec">👥 Characters</h3>
      <button class="card obj ${anim}" ${delay()} data-act="talk"><div class="dot pulse">${ch.icon}</div>
      <div class="txt"><b>${esc(ch.name)}</b><span>${esc(ch.wait)}</span></div><span class="chev">💬</span></button>` : "";

    const inv = [...g.inventory].map((id) => {
      const it = g.itemMap[id], sel = g.selected === id;
      return `<button class="inv ${sel ? "sel" : ""}" data-act="inv" data-arg="${id}" title="${esc(it.name)}"><span>${it.icon}</span><small>${esc(it.name)}</small></button>`;
    }).join("");

    const nav = loc.exits.map((id) => {
      const t = g.locMap[id], ok = g.unlocked.has(id), m = g.P.moods[id];
      return `<button class="nav ${ok ? "" : "locked"}" style="--g:${m[2]}" data-act="go" data-arg="${id}" ${ok ? "" : "disabled"}>${ok ? "➜" : "🔒"} ${esc(t.name)}</button>`;
    }).join("");

    $("#app").innerHTML = `
      <div class="screen game ${anim ? "fade" : ""}">
        <header class="top">
          <button class="glass-btn" data-act="menu" title="Back to menu">←</button>
          <div class="where"><small>LOCATION</small><b>${esc(loc.name)}</b></div>
          <button class="glass-btn" data-act="howto" title="How to play">?</button>
          <button class="glass-btn" data-act="mute" title="Sound">🔊</button>
          <button class="glass-btn" data-act="save" title="Save">💾</button>
          <button class="glass-btn" data-act="evidence" title="Investigation">🧭${g.evidenceFound.size ? `<i class="badge">${g.evidenceFound.size}</i>` : ""}</button>
          <button class="glass-btn" data-act="endings" title="Finale">🏁</button>
        </header>
        <main id="world" class="world">
          <div class="scene ${anim}" style="--t:${mood[0]};--b:${mood[1]};--g:${mood[2]}">
            <div class="arch"></div>
            <div class="scene-ico">${loc.icon}</div>
            <div class="scene-txt"><h2>${esc(loc.name)}</h2><p>${esc(loc.atmo)}</p></div>
          </div>
          <div class="cols">
            <div>${loc.items.length ? `<h3 class="sec">🎒 Items</h3>${items}` : ""}</div>
            <div>${loc.objects.length ? `<h3 class="sec">🔎 Objects</h3>${objs}` : ""}${char}</div>
          </div>
        </main>
        <section class="invbar">
          <div class="invhead"><span>🎒 INVENTORY</span><em class="${g.selected ? "hl" : ""}">${g.selected ? "choose a target or a second item" : g.inventory.size}</em></div>
          <div class="invlist">${inv || `<p class="empty">Empty. Look around.</p>`}</div>
        </section>
        <nav class="navbar">${nav}</nav>
      </div>`;
    const w = $("#world"); if (w && !anim) w.scrollTop = worldScroll;
    this.updateMuteButtons();
  },

  /* ---------- overlays ---------- */
  openOverlay(html, cls = "") {
    this.overlay = cls || "ov";
    const o = $("#overlay");
    o.hidden = false;
    o.className = "overlay " + cls;
    o.innerHTML = `<div class="sheet">${html}</div>`;
    o.scrollTop = 0;
  },
  closeOverlay(silent) {
    const was = this.overlay;
    this.overlay = null; this.pz = null;
    clearInterval(this.typer);
    const o = $("#overlay"); o.hidden = true; o.innerHTML = "";
    if (!silent && this.game && was) { this.render(); CG.start(); }
  },
  head(title) { return `<header class="ohead"><button class="glass-btn" data-act="close">←</button><h2>${esc(title)}</h2><span></span></header>`; },

  /* ----- quick how-to (shown once, skippable, icon-led) ----- */
  openHowTo() {
    const steps = [
      ["🎒", "Take items", "Tap <b>Take</b> on anything you find."],
      ["🔎", "Examine objects", "Tap objects. Puzzles open on their own."],
      ["⚡", "Use or combine", "Tap an item in the inventory, then tap an object or a second item."],
      ["🧭", "Find the truth", "Collect evidence and solve every puzzle for the best ending."]
    ];
    this.openOverlay(`
      <div class="howto">
        <h2>How to play</h2>
        ${steps.map(([i, t, d]) => `<div class="card plain step"><div class="ico">${i}</div><div class="txt"><b>${t}</b><span>${d}</span></div></div>`).join("")}
        <button class="btn primary wide" data-act="howto-done">Got it</button>
        <button class="btn link" data-act="howto-done">Skip</button>
      </div>`, "howto-ov");
  },

  /* ----- puzzle ----- */
  openPuzzle(id) {
    const g = this.game, p = g.puzzleMap[id];
    this.pz = { id, assembled: [], hint: false, wrong: false, shake: 0 };
    this.pz.remaining = this.startTokens(p);
    this.renderPuzzle();
    CG.start();
  },
  startTokens(p) { return p.pieces.length ? this.game.foundTokens(p) : [...p.tokens]; },
  renderPuzzle() {
    const g = this.game, z = this.pz, p = g.puzzleMap[z.id];
    const solved = g.solved.has(p.id), uses = p.pieces.length > 0, total = p.pieces.length, found = g.piecesFound(p);
    const hasTokens = p.tokens.length > 0 || uses, all = !uses || found >= total;
    const text = z.assembled.join(p.sep);
    const toks = z.remaining.length || !uses ? z.remaining.map((t, i) => `<button class="tok" data-act="tok" data-arg="${i}">${esc(t)}</button>`).join("") : `<p class="dimtxt">No fragments yet. Find at least one first.</p>`;
    this.openOverlay(`
      ${this.head(p.title)}
      <div class="puzzle">
        <div class="orb ${solved ? "ok" : ""}">${solved ? "🔓" : "🧩"}</div>
        <div class="card plain"><p class="big">${esc(p.desc)}</p></div>
        ${uses && !solved ? `<div class="card plain frag ${all ? "done" : ""}"><b>${all ? "✔" : "🔍"} Fragments found: ${found} of ${total}</b>
          <div class="bar"><i style="width:${(found / total) * 100}%"></i></div>
          ${all ? "" : `<p class="dimtxt">The other fragments are hidden in the house. Explore other rooms and come back later.</p>`}</div>` : ""}
        ${z.hint ? `<div class="card plain hintbox">💡 <span>Hint: ${esc(p.hint)}</span></div>` : ""}
        ${!solved ? `
          ${hasTokens ? `
            <div class="answer ${z.wrong ? "wrong" : ""} ${z.shake ? "shake" : ""}">${z.assembled.length ? esc(text) : `<em>Tap the pieces below to enter your answer…</em>`}</div>
            <div class="toks">${toks}</div>
            <div class="row2"><button class="btn ghost" data-act="erase" ${z.assembled.length ? "" : "disabled"}>⌫ Erase</button>
            <button class="btn ghost" data-act="clear" ${z.assembled.length ? "" : "disabled"}>⟲ Clear</button></div>` : ""}
          <button class="btn primary wide" data-act="check" ${hasTokens && !z.assembled.length ? "disabled" : ""}>✔ Check</button>
          <button class="btn link" data-act="hint">💡 Show hint</button>`
          : `<div class="card plain okbox">✔ Solved</div>`}
        <p class="note">Note: the solution should follow the logic of the clues you found, not random guessing.</p>
      </div>`, "puzzle-ov");
  },
  pzInsert(i) {
    const z = this.pz, p = this.game.puzzleMap[z.id], t = z.remaining[i];
    if (t === undefined) return;
    z.assembled.push(t);
    if (!p.repeat) z.remaining.splice(i, 1);
    z.wrong = false; z.shake = 0;
    this.renderPuzzle();
  },
  pzErase() {
    const z = this.pz, p = this.game.puzzleMap[z.id];
    if (!z.assembled.length) return;
    const last = z.assembled.pop();
    if (!p.repeat) z.remaining.push(last);
    z.wrong = false; z.shake = 0;
    this.renderPuzzle();
  },
  pzClear() {
    const z = this.pz, p = this.game.puzzleMap[z.id];
    z.assembled = []; z.remaining = this.startTokens(p); z.wrong = false; z.shake = 0;
    this.renderPuzzle();
  },
  pzCheck() {
    const z = this.pz, g = this.game, p = g.puzzleMap[z.id];
    const ok = g.solve(p.id, z.assembled.join(p.sep));
    if (ok) { this.autosave(); this.closeOverlay(); this.render(); CG.start(); if (p.id === g.P.finalPuzzle) CG.happytime(); }
    else { z.wrong = true; z.shake = 1; this.renderPuzzle(); }
  },

  /* ----- dialogue ----- */
  openTalk() {
    this.talkReply = null;
    this.renderTalk();
  },
  renderTalk() {
    const g = this.game, ch = g.P.character, d = g.P.dialogue;
    const opts = d.options.map((o, i) => ({ o, i })).filter(({ o }) => !o.needEvidence || g.evidenceFound.has(o.needEvidence));
    this.openOverlay(`
      ${this.head("Conversation")}
      <div class="talk">
        <div class="avatar pulse">${ch.icon}</div>
        <h3 class="who">${esc(ch.name)}</h3><p class="role">${esc(ch.role.toUpperCase())}</p>
        <div class="bubble"><i>${esc(d.intro)}</i></div>
        ${this.talkReply ? `<div class="bubble"><span id="typed"></span></div>` : ""}
        <h3 class="sec">💬 Your question</h3>
        ${opts.map(({ o, i }) => `<button class="card obj" data-act="ask" data-arg="${i}"><div class="dot">↪</div><div class="txt"><b>${esc(o.text)}</b></div></button>`).join("")}
      </div>`, "talk-ov");
    if (this.talkReply) this.typeText(this.talkReply);
  },
  ask(i) {
    const g = this.game, o = g.P.dialogue.options[i];
    this.talkReply = o.reply;
    if (o.grants) g.collectEvidence(o.grants);
    this.autosave();
    this.renderTalk();
  },
  typeText(text) {
    const el = $("#typed"); let n = 0;
    clearInterval(this.typer);
    this.typer = setInterval(() => { n += 2; el.textContent = text.slice(0, n); if (n >= text.length) clearInterval(this.typer); }, 18);
  },

  /* ----- evidence board ----- */
  openEvidence() {
    CG.stop();
    const g = this.game, P = g.P;
    const found = P.evidence.filter((e) => g.evidenceFound.has(e.id));
    const pct = Math.round((found.length / P.evidence.length) * 100);
    const links = P.links.filter(([a, b]) => g.evidenceFound.has(a) && g.evidenceFound.has(b));
    this.openOverlay(`
      ${this.head("Investigation")}
      <div class="board">
        <div class="card plain prog"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div>
          <div><h3>Evidence</h3><p class="dimtxt">Collected ${found.length} of ${P.evidence.length}</p></div></div>
        <h3 class="sec">📌 Evidence board</h3>
        ${found.length ? found.map((e) => { const t = EV_TYPES[e.type]; return `<div class="card plain ev" style="--c:${t[2]}"><div class="ico">${t[1]}</div><div class="txt"><i class="pill" style="--c:${t[2]}">${t[0]}</i><b>${esc(e.title)}</b><span>${esc(e.desc)}</span></div></div>`; }).join("") : `<div class="card plain"><p class="dimtxt">Nothing found yet.</p></div>`}
        <h3 class="sec">🕸️ Connections</h3>
        ${links.length ? links.map(([a, b, t]) => `<div class="card plain"><div class="chain"><i class="pill">${esc(g.evMap[a].title)}</i> → <i class="pill alt">${esc(g.evMap[b].title)}</i></div><p class="dimtxt">${esc(t)}</p></div>`).join("") : `<div class="card plain"><p class="dimtxt">Connections will appear when you find enough evidence.</p></div>`}
      </div>`, "board-ov");
  },

  /* ----- endings ----- */
  openEndings() {
    CG.stop();
    const av = this.game.availableEndings();
    this.endList = av;
    this.openOverlay(`
      ${this.head("Finale of the Investigation")}
      <div class="endings">
        <div class="orb">🏁</div>
        <p class="lead">Your conclusions depend on the evidence you have gathered.</p>
        ${av.length ? av.map((e, i) => { const t = END_TYPES[e.type]; return `<button class="card obj" style="--c:${t[2]}" data-act="ending" data-arg="${i}"><div class="dot">${t[1]}</div><div class="txt"><i class="pill" style="--c:${t[2]}">${t[0]}</i><b>${esc(e.title)}</b><span class="clamp">${esc(e.text)}</span></div><span class="chev">›</span></button>`; }).join("")
          : `<div class="card plain"><p class="dimtxt">🔒 Not enough evidence for a finale yet. Keep investigating.</p></div>`}
        <button class="btn ghost wide" data-act="close">Keep investigating</button>
      </div>`, "end-ov");
  },
  showEnding(i) {
    const e = this.endList[i], t = END_TYPES[e.type];
    if (e.type === "truth") CG.happytime();
    this.openOverlay(`
      <div class="final" style="--c:${t[2]}">
        <div class="orb">${t[1]}</div>
        <i class="pill" style="--c:${t[2]}">${t[0]}</i>
        <h2>${esc(e.title)}</h2>
        <p>${esc(e.text)}</p>
        <button class="btn primary wide" data-act="menu">Main menu</button>
        <button class="btn ghost wide" data-act="endings">Back</button>
      </div>`, "final-ov");
  }
};
