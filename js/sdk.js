"use strict";
/* CrazyGames SDK v3 wrapper. Every call is safe when the SDK is missing (local testing). */
const CG = {
  ready: false,
  playing: false,
  sdkMuted: false,

  async init() {
    try {
      if (window.CrazyGames && window.CrazyGames.SDK) {
        await window.CrazyGames.SDK.init();
        this.ready = true;
        try {
          const s = window.CrazyGames.SDK.game.settings;
          this.sdkMuted = !!(s && s.muteAudio);
          window.CrazyGames.SDK.game.addSettingsChangeListener((n) => {
            this.sdkMuted = !!n.muteAudio;
            Music.apply();
          });
        } catch (e) {}
      }
    } catch (e) { this.ready = false; }
  },
  loadingStart() { try { if (this.ready) window.CrazyGames.SDK.game.loadingStart(); } catch (e) {} },
  loadingStop() { try { if (this.ready) window.CrazyGames.SDK.game.loadingStop(); } catch (e) {} },
  start() {
    if (this.playing) return;
    this.playing = true;
    try { if (this.ready) window.CrazyGames.SDK.game.gameplayStart(); } catch (e) {}
  },
  stop() {
    if (!this.playing) return;
    this.playing = false;
    try { if (this.ready) window.CrazyGames.SDK.game.gameplayStop(); } catch (e) {}
  },
  happytime() { try { if (this.ready) window.CrazyGames.SDK.game.happytime(); } catch (e) {} },

  /* Midgame ad between natural breaks. Always calls done() exactly once. */
  adBreak(done) {
    let called = false;
    const finish = () => { if (called) return; called = true; Music.adPause(false); done(); };
    if (!this.ready) return finish();
    try {
      this.stop();
      window.CrazyGames.SDK.ad.requestAd("midgame", {
        adStarted: () => Music.adPause(true),
        adFinished: finish,
        adError: finish
      });
    } catch (e) { finish(); }
  }
};

/* Save storage: SDK data module when available, localStorage as fallback. */
const Store = {
  get(key) {
    try {
      if (CG.ready && window.CrazyGames.SDK.data) {
        const v = window.CrazyGames.SDK.data.getItem(key);
        if (v != null) return v;
      }
    } catch (e) {}
    try { return localStorage.getItem(key); } catch (e) { return null; }
  },
  set(key, value) {
    try { if (CG.ready && window.CrazyGames.SDK.data) window.CrazyGames.SDK.data.setItem(key, value); } catch (e) {}
    try { localStorage.setItem(key, value); } catch (e) {}
  }
};

/* Background music. Browsers block autoplay, so it starts on the first click or tap. */
const Music = {
  el: null,
  muted: false,
  adPaused: false,
  started: false,
  VOL: 0.55,
  init() {
    this.muted = Store.get("mdq_muted") === "1";
    this.el = new Audio("assets/audio/theme.mp3");
    this.el.loop = true;
    this.el.preload = "auto";
    this.apply();
    const go = () => { this.ensure(); };
    window.addEventListener("pointerdown", go, { once: false });
    window.addEventListener("keydown", go, { once: false });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { try { this.el.pause(); } catch (e) {} } else this.ensure();
    });
  },
  silent() { return this.muted || CG.sdkMuted || this.adPaused; },
  apply() {
    if (!this.el) return;
    this.el.volume = this.silent() ? 0 : this.VOL;
    this.el.muted = this.silent();
    if (typeof UI !== "undefined" && UI.updateMuteButtons) UI.updateMuteButtons();
  },
  ensure() {
    if (!this.el || document.hidden || this.adPaused) return;
    if (this.el.paused) {
      const p = this.el.play();
      if (p && p.then) p.then(() => { this.started = true; }).catch(() => {});
    }
  },
  toggle() {
    this.muted = !this.muted;
    Store.set("mdq_muted", this.muted ? "1" : "0");
    this.apply();
    this.ensure();
  },
  adPause(on) {
    this.adPaused = on;
    if (on) { try { this.el.pause(); } catch (e) {} } else { this.apply(); this.ensure(); }
  }
};
