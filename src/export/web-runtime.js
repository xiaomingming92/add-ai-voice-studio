/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Exported shader sources, background data, palette snapshot, and renderer dependencies.
OUTPUT: <add-ai-voice-visual> custom element with seven-state workflow and compatibility snapshot.
POS: Standalone Web Component adapter; keeps App-specific task UI outside the visual component.
*/
(function () {
  if (customElements.get("add-ai-voice-visual")) {
    return;
  }

  const MODES = new Set([
    "idle",
    "holding",
    "listening",
    "recognizing",
    "success",
    "failed",
    "cancelled",
  ]);
  const THEMES = new Set(["dark", "light"]);
  const parameter = (key, fallback) => {
    const value = window.VOICE_COMPAT_SNAPSHOT?.parameters?.[key];
    return typeof value === "number" ? value : fallback;
  };

  function neutralSurface(theme) {
    const center = theme === "light" ? "#f2f5ee" : "#0d1812";
    const edge = theme === "light" ? "#dfe8dd" : "#07100c";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">` +
      `<defs><radialGradient id="g" cx=".48" cy=".42" r=".78">` +
      `<stop offset="0" stop-color="${center}"/><stop offset="1" stop-color="${edge}"/>` +
      `</radialGradient></defs><rect width="256" height="256" fill="url(#g)"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  class AddAiVoiceVisualElement extends HTMLElement {
    static get observedAttributes() {
      return [
        "mode",
        "theme",
        "size",
        "audio",
        "interactive",
        "dark-background",
        "light-background",
      ];
    }

    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
        <style>
          :host { display:inline-block; width:160px; height:160px; touch-action:none; }
          canvas { display:block; width:100%; height:100%; }
        </style>
        <canvas part="canvas" aria-label="任务 AI 视觉实体"></canvas>
      `;
      this.canvas = root.querySelector("canvas");
      this.renderer = null;
      this.state = null;
      this.meter = null;
      this.frameId = 0;
      this.startedAt = 0;
      this.lastFrame = 0;
      this.holdTimer = 0;
      this.finishTimer = 0;
      this.pointerId = null;
      this.baseAiVisualEntityDiameter = Math.max(
        40,
        Number(window.VOICE_COMPAT_SNAPSHOT?.parameters.visualEntityDiameter) || 92,
      );
    }

    connectedCallback() {
      this._syncSize();
      this._init();
      this.addEventListener("pointerdown", this._onPointerDown);
      window.addEventListener("pointerup", this._onPointerUp);
      window.addEventListener("pointercancel", this._onPointerCancel);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.holdTimer);
      clearTimeout(this.finishTimer);
      this.meter?.stop();
      this.removeEventListener("pointerdown", this._onPointerDown);
      window.removeEventListener("pointerup", this._onPointerUp);
      window.removeEventListener("pointercancel", this._onPointerCancel);
    }

    attributeChangedCallback(name) {
      if (name === "size") {
        this._syncSize();
      }
      if (name === "theme" && this.renderer) {
        this.setTheme(this.getAttribute("theme"));
      }
      if (
        (name === "dark-background" || name === "light-background") &&
        this.renderer
      ) {
        this.setTheme(this.getAttribute("theme") || "dark");
      }
      if (name === "mode" && this.state) {
        this.setMode(this.getAttribute("mode"));
      }
    }

    async _init() {
      if (this.renderer) {
        return;
      }
      window.VOICE_COMPONENT_MODE = true;
      this.renderer = new window.AiVisualEntityRenderer(this.canvas);
      this.state = new window.AiVisualEntityState({
        animationPolicy: window.VOICE_VISUAL_ANIMATION_POLICY,
      });
      this.meter = new window.AiVisualEntityAudioMeter();
      await this.renderer.init();
      this.setTheme(this.getAttribute("theme") || "dark");
      this.setMode(this.getAttribute("mode") || "idle");
      this.startedAt = performance.now();
      this.lastFrame = this.startedAt;
      this._frame();
    }

    _syncSize() {
      const size = Math.max(72, Number.parseFloat(this.getAttribute("size") || "160"));
      this.style.width = `${size}px`;
      this.style.height = `${size}px`;
      const margin = Math.max(4, Math.min(10, size * 0.06));
      const fittedDiameter = Math.max(40, size - margin * 2 - 8) * 0.9;
      const compatibility = window.VOICE_COMPAT_SNAPSHOT;
      if (compatibility) {
        window.VOICE_COMPAT_SNAPSHOT = {
          ...compatibility,
          parameters: {
            ...compatibility.parameters,
            margin,
            visualEntityDiameter: Math.min(
              this.baseAiVisualEntityDiameter,
              fittedDiameter,
            ),
          },
        };
      }
    }

    _themeValue(theme) {
      return THEMES.has(theme) ? theme : "dark";
    }

    setTheme(theme = "dark") {
      const next = this._themeValue(theme);
      if (this.getAttribute("theme") !== next) {
        this.setAttribute("theme", next);
      }
      const compatibility = window.VOICE_COMPAT_SNAPSHOT;
      if (compatibility) {
        window.VOICE_COMPAT_SNAPSHOT = {
          ...compatibility,
          theme: next,
          themeValue: next === "light" ? 1 : 0,
        };
      }
      const customSurface = this.getAttribute(next === "light" ? "light-background" : "dark-background");
      this.renderer?.setBackground(
        customSurface || neutralSurface(next),
      );
      this.dispatchEvent(new CustomEvent("add-ai-voice-visual:theme-change", {
        detail: { theme: next },
      }));
      return this;
    }

    setMode(mode = "idle") {
      const next = MODES.has(mode) ? mode : "idle";
      if (this.getAttribute("mode") !== next) {
        this.setAttribute("mode", next);
      }
      this.state?.force(next);
      if (next === "listening") {
        this.state?.setPressed(true);
        window.VOICE_AUDIO_MODE = this.getAttribute("audio") || "demo";
        this.meter?.start();
      } else {
        this.state?.setPressed(false);
        this.meter?.stop();
      }
      this.dispatchEvent(new CustomEvent("add-ai-voice-visual:mode-change", {
        detail: { mode: next },
      }));
      return this;
    }

    getMode() {
      return this.getAttribute("mode") || "idle";
    }

    getTheme() {
      return this.getAttribute("theme") || "dark";
    }

    _onPointerDown = (event) => {
      if (!this.hasAttribute("interactive") || this.pointerId !== null) {
        return;
      }
      event.preventDefault();
      this.pointerId = event.pointerId;
      this.setPointerCapture?.(event.pointerId);
      this.setMode("holding");
      clearTimeout(this.holdTimer);
      this.holdTimer = window.setTimeout(
        () => this.setMode("listening"),
        parameter("holdMs", 300),
      );
    };

    _onPointerUp = (event) => {
      if (this.pointerId === null || event.pointerId !== this.pointerId) {
        return;
      }
      clearTimeout(this.holdTimer);
      if (this.getMode() === "listening") {
        this.setMode("recognizing");
        this.finishTimer = window.setTimeout(() => {
          this.setMode("success");
          this.finishTimer = window.setTimeout(
            () => this.setMode("idle"),
            parameter("successMs", 900),
          );
        }, parameter("thinkingMs", 1000));
      } else if (this.getMode() === "holding") {
        this.setMode("idle");
      }
      this.pointerId = null;
    };

    _onPointerCancel = () => {
      clearTimeout(this.holdTimer);
      clearTimeout(this.finishTimer);
      this.pointerId = null;
      this.setMode("cancelled");
      this.finishTimer = window.setTimeout(
        () => this.setMode("idle"),
        parameter("cancelMs", 600),
      );
    };

    _frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      const compatibility = window.VOICE_COMPAT_SNAPSHOT;
      if (compatibility) {
        window.VOICE_COMPAT_SNAPSHOT = {
          ...compatibility,
          parameters: {
            ...compatibility.parameters,
            visualEntityBottom: Math.max(24, this.canvas.clientHeight * 0.5),
          },
        };
      }
      const audio = this.meter.sample();
      this.state.configure({
        audioGain: parameter("audioGain", 0.48),
        contourSpeed: parameter("contourSpeed", 0.32),
        contourAudioBoost: parameter("contourAudioBoost", 4),
      });
      const channels = this.state.step(dt, audio);
      channels.audio = audio;
      this.renderer.setFrame(channels, (now - this.startedAt) / 1000);
      this.renderer.render();
      this.frameId = requestAnimationFrame(this._frame);
    };
  }

  customElements.define("add-ai-voice-visual", AddAiVoiceVisualElement);
})();
