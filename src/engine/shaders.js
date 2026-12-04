/*
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
INPUT: The six local GLSL passes retained from the attributed glass study.
OUTPUT: One shared vertex source + named fragment sources for the multi-pass pipeline.
POS: Adapter only; visual math lives in src/engine/shaders/*.glsl, App controls live in config.js.
*/
(function () {
  const DIR = "./src/engine/shaders/";
  const FRAGMENTS = {
    background: "background.frag.glsl",
    wave: "wave.frag.glsl",
    dots: "dots.frag.glsl",
    compose: "compose.frag.glsl",
    glass: "glass.frag.glsl",
  };

  async function fetchText(file) {
    const response = await fetch(DIR + file, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Failed to load shader ${file}: ${response.status}`);
    }
    return response.text();
  }

  async function load() {
    if (window.VOICE_SHADER_SOURCES) {
      return window.VOICE_SHADER_SOURCES;
    }
    const vertex = await fetchText("screen.vert.glsl");
    const names = Object.keys(FRAGMENTS);
    const sources = await Promise.all(names.map((name) => fetchText(FRAGMENTS[name])));
    const fragments = {};
    names.forEach((name, i) => {
      fragments[name] = sources[i];
    });
    return { vertex, fragments };
  }

  window.VoiceOrbShaders = { load };
})();
