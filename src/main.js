/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: App gesture controls, speech recognition simulation, and task confirmation actions.
OUTPUT: idle → listening → thinking → idle/error, then a native-style task draft sheet.
POS: Product interaction coordinator; owns timers and exposes a small review API.
*/
(function () {
  const canvas = document.querySelector("#voice-canvas");
  const trigger = document.querySelector("#voice-trigger");
  const stateTitle = document.querySelector("#voice-state-title");
  const stateHint = document.querySelector("#voice-state-hint");
  const liveStatus = document.querySelector("#voice-live-status");
  const sheetHost = document.querySelector("#task-sheet-host");
  const toastElement = document.querySelector("#voice-toast");
  const themeToggle = document.querySelector("#theme-toggle");
  const renderer = new window.VoiceOrbRenderer(canvas);
  const state = new window.VoiceOrbState();
  const meter = new window.VoiceOrbAudioMeter();
  const MODES = window.VOICE_MODES;
  const params = window.VOICE_PARAMS;

  let holdTimer = 0;
  let thinkingTimer = 0;
  let errorTimer = 0;
  let toastTimer = 0;
  let activePointerId = null;
  let longPressReached = false;
  let lastFrame = performance.now();
  let startTime = performance.now();
  let currentTheme = window.VOICE_INITIAL_THEME || "dark";
  document.documentElement.dataset.theme = currentTheme;

  const COPY = {
    idle: {
      title: "按住说话",
      hint: "语音仅生成任务草稿，确认后才下发",
      live: "语音入口待机",
    },
    listening: {
      title: "正在聆听",
      hint: "松开后开始理解任务",
      live: "正在聆听，松开结束",
    },
    thinking: {
      title: "正在理解",
      hint: "正在提取田块、路线与监测参数",
      live: "正在理解语音",
    },
    error: {
      title: "没有听清",
      hint: "请重新长按，再说一次巡检任务",
      live: "识别失败，可以重新尝试",
    },
  };

  function clearInteractionTimers() {
    window.clearTimeout(holdTimer);
    window.clearTimeout(thinkingTimer);
    window.clearTimeout(errorTimer);
  }

  function updateModeUI(mode) {
    const copy = COPY[mode];
    document.body.dataset.voiceMode = mode;
    trigger.dataset.mode = mode;
    trigger.setAttribute("aria-label", copy.live);
    stateTitle.textContent = copy.title;
    stateHint.textContent = copy.hint;
    liveStatus.textContent = copy.live;
  }

  function moveTo(mode, force = false) {
    if (state.mode === mode) {
      updateModeUI(mode);
      return true;
    }
    const changed = force ? state.force(mode) : state.select(mode);
    if (changed) {
      updateModeUI(mode);
    }
    return changed;
  }

  function resetToIdle() {
    clearInteractionTimers();
    meter.stop();
    activePointerId = null;
    longPressReached = false;
    state.setPressed(false);
    if (state.mode === MODES.THINKING) {
      moveTo(MODES.IDLE);
    } else if (state.mode === MODES.ERROR) {
      moveTo(MODES.IDLE);
    } else if (state.mode === MODES.LISTENING) {
      moveTo(MODES.IDLE);
    } else {
      updateModeUI(MODES.IDLE);
    }
  }

  function beginListening() {
    if (state.mode !== MODES.IDLE) {
      return;
    }
    clearInteractionTimers();
    longPressReached = true;
    moveTo(MODES.LISTENING);
    state.setPressed(true);
    meter.start();
  }

  function finishListening() {
    if (state.mode !== MODES.LISTENING) {
      return;
    }
    clearInteractionTimers();
    meter.stop();
    state.setPressed(false);
    moveTo(MODES.THINKING);
    thinkingTimer = window.setTimeout(() => {
      if (state.mode !== MODES.THINKING) {
        return;
      }
      moveTo(MODES.IDLE);
      openTaskSheet();
      toast("识别结果已装订到任务草稿");
    }, params.thinkingMs);
  }

  function showError(message) {
    clearInteractionTimers();
    meter.stop();
    state.setPressed(false);
    moveTo(MODES.ERROR, true);
    if (message) {
      stateHint.textContent = message;
    }
    errorTimer = window.setTimeout(() => {
      if (state.mode === MODES.ERROR) {
        moveTo(MODES.IDLE);
      }
    }, params.errorMs);
  }

  function cancelActiveGesture() {
    if (state.mode === MODES.LISTENING) {
      resetToIdle();
      toast("语音输入已取消");
    }
    activePointerId = null;
    longPressReached = false;
  }

  function onPointerDown(event) {
    if (sheetHost.classList.contains("is-open") || activePointerId !== null) {
      return;
    }
    event.preventDefault();
    activePointerId = event.pointerId;
    longPressReached = false;
    trigger.setPointerCapture?.(event.pointerId);
    trigger.classList.add("is-pressing");
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(beginListening, params.holdMs);
  }

  function onPointerUp(event) {
    if (activePointerId === null || event.pointerId !== activePointerId) {
      return;
    }
    event.preventDefault();
    window.clearTimeout(holdTimer);
    trigger.classList.remove("is-pressing");
    if (state.mode === MODES.LISTENING) {
      finishListening();
    } else if (!longPressReached && state.mode === MODES.IDLE) {
      toast("请长按语音入口后再说话");
    }
    activePointerId = null;
    longPressReached = false;
  }

  function onPointerCancel(event) {
    if (activePointerId === null || event.pointerId !== activePointerId) {
      return;
    }
    trigger.classList.remove("is-pressing");
    cancelActiveGesture();
  }

  function openTaskSheet() {
    sheetHost.classList.add("is-open");
    sheetHost.setAttribute("aria-hidden", "false");
    window.setTimeout(() => {
      sheetHost.querySelector("[data-confirm-task]")?.focus({ preventScroll: true });
    }, 220);
  }

  function closeTaskSheet() {
    sheetHost.classList.remove("is-open");
    sheetHost.setAttribute("aria-hidden", "true");
    trigger.focus({ preventScroll: true });
  }

  function toast(message) {
    window.clearTimeout(toastTimer);
    toastElement.textContent = message;
    toastElement.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toastElement.classList.remove("is-visible"), 1900);
  }

  function applyTheme(theme, { persist = true } = {}) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    window.VOICE_THEME_VALUE = currentTheme === "light" ? 1 : 0;
    renderer.setBackground(
      currentTheme === "light"
        ? window.VOICE_LIGHT_BG
        : window.VOICE_DEFAULT_BG,
    );
    themeToggle?.setAttribute(
      "aria-label",
      currentTheme === "light" ? "切换为黑色主题" : "切换为白色主题",
    );
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      currentTheme === "light" ? "#edf1e8" : "#0b1410",
    );
    if (persist) {
      try {
        window.localStorage.setItem("voice-orb-theme", currentTheme);
      } catch (error) {
        // Local files may disable storage; theme still applies for this session.
      }
    }
    window.dispatchEvent(new CustomEvent("voice-theme-change", {
      detail: { theme: currentTheme },
    }));
  }

  function applyPalette(paletteId, { persist = true } = {}) {
    const palettes = window.VOICE_COLOR_PALETTES || [];
    const source = palettes.find((item) => item.id === paletteId) || palettes[0];
    if (!source) {
      return;
    }
    const palette = {
      ...source,
      colors: source.colors.map((color) => ({ ...color, rgb: [...color.rgb] })),
      dark: source.dark.map((color) => [...color]),
      light: source.light.map((color) => [...color]),
    };
    window.VOICE_CURRENT_PALETTE = palette;
    if (persist) {
      try {
        window.localStorage.setItem("voice-orb-palette", palette.id);
        window.localStorage.removeItem("voice-orb-custom-colors");
      } catch (error) {
        // The selected palette still applies for this session.
      }
    }
    window.dispatchEvent(new CustomEvent("voice-palette-change", {
      detail: { palette },
    }));
  }

  function setPaletteColor(index, hex, { persist = true } = {}) {
    const palette = window.VOICE_CURRENT_PALETTE;
    if (!palette || !/^#[0-9a-f]{6}$/i.test(hex)) {
      return;
    }
    const safeIndex = Math.max(0, Math.min(7, Number(index) || 0));
    const rgb = [
      Number.parseInt(hex.slice(1, 3), 16) / 255,
      Number.parseInt(hex.slice(3, 5), 16) / 255,
      Number.parseInt(hex.slice(5, 7), 16) / 255,
    ];
    const next = {
      name: `Custom ${safeIndex + 1}`,
      code: hex.toUpperCase(),
      hex: hex.toUpperCase(),
      rgb,
    };
    palette.colors[safeIndex] = next;
    palette.dark[safeIndex] = rgb;
    palette.light[safeIndex] = rgb;
    if (persist) {
      try {
        window.localStorage.setItem("voice-orb-custom-colors", JSON.stringify({
          paletteId: palette.id,
          colors: palette.colors.map((color) => color.hex),
        }));
      } catch (error) {
        // Keep the edit for this session.
      }
    }
    window.dispatchEvent(new CustomEvent("voice-palette-change", {
      detail: { palette },
    }));
  }

  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const audio = meter.sample();
    const channels = state.step(dt, audio);
    channels.audio = audio;
    renderer.setFrame(channels, (now - startTime) / 1000);
    renderer.render();
    requestAnimationFrame(frame);
  }

  trigger.addEventListener("pointerdown", onPointerDown);
  themeToggle?.addEventListener("click", () => {
    applyTheme(currentTheme === "light" ? "dark" : "light");
  });
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  trigger.addEventListener("contextmenu", (event) => event.preventDefault());
  sheetHost.addEventListener("pointerdown", (event) => event.stopPropagation());
  sheetHost.querySelectorAll("[data-close-sheet]").forEach((control) => {
    control.addEventListener("click", closeTaskSheet);
  });
  sheetHost.querySelector("[data-save-draft]").addEventListener("click", () => {
    closeTaskSheet();
    toast("草稿已保存");
  });
  sheetHost.querySelector("[data-confirm-task]").addEventListener("click", () => {
    closeTaskSheet();
    toast("演示任务已确认；未连接真实设备");
  });
  sheetHost.addEventListener("click", (event) => {
    if (event.target === sheetHost) {
      closeTaskSheet();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sheetHost.classList.contains("is-open")) {
      closeTaskSheet();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelActiveGesture();
      meter.stop();
    }
  });
  window.addEventListener("pagehide", () => meter.stop());

  window.VOICE_APP = {
    forceMode(mode) {
      clearInteractionTimers();
      meter.stop();
      state.setPressed(false);
      if (mode === MODES.IDLE) {
        resetToIdle();
        return;
      }
      moveTo(mode, true);
    },
    showError,
    openTaskSheet,
    closeTaskSheet,
    setTheme: applyTheme,
    setPalette: applyPalette,
    setPaletteColor,
    getTheme() {
      return currentTheme;
    },
    getPalette() {
      return window.VOICE_CURRENT_PALETTE;
    },
  };

  async function boot() {
    try {
      await renderer.init();
      applyTheme(currentTheme, { persist: false });
      try {
        const saved = JSON.parse(window.localStorage.getItem("voice-orb-custom-colors") || "null");
        if (saved?.paletteId === window.VOICE_CURRENT_PALETTE?.id && Array.isArray(saved.colors)) {
          saved.colors.slice(0, 8).forEach((hex, index) => {
            setPaletteColor(index, hex, { persist: false });
          });
        }
      } catch (error) {
        // Ignore malformed or unavailable local customization.
      }
      updateModeUI(MODES.IDLE);
      startTime = performance.now();
      lastFrame = startTime;
      frame();
    } catch (error) {
      showError("当前浏览器无法启用 WebGL2");
      console.error(error);
    }
  }

  boot();
})();
