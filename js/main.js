"use strict";
window.addEventListener("DOMContentLoaded", async () => {
  await CG.init();
  CG.loadingStart();
  Music.init();
  UI.init();
  CG.loadingStop();
});
