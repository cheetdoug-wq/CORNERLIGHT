// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
Chapters.finale = () => Story.go('credits');
(function boot() {
  Font.init();
  G.init();
  Input.init();
  Game.load();
  G.scene = new BootScene();
  if (G.scene.enter) G.scene.enter();
  // Hooks for the iOS wrapper and for automated tests
  window.CL = {
    pause() { G.onBlur(); },
    resume() { Audio_.resume(); },
    get scene() { return G.scene; },
    G, Game, Story, Chapters, Settings, Input, UI, Audio_,
  };
  requestAnimationFrame(t => G.loop(t));
})();
