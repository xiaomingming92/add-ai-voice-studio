/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Seven App voice modes and press gestures.
OUTPUT: Spring-smoothed render channels for the seven-state voice workflow.
POS: App-owned voice state machine; renderer consumes channels and never changes modes.
*/
(function () {
  const TAU = Math.PI * 2;
  const EPS = 1e-4;
  const MASS = 1;

  function springParams(response, dampingRatio) {
    const r = Math.max(response, EPS);
    const damp = Math.max(0, dampingRatio);
    const omega = TAU / r;
    return {
      mass: MASS,
      stiffness: MASS * omega * omega,
      damping: 2 * damp * MASS * omega,
      naturalAngularFrequency: omega,
    };
  }

  function integrate(value, velocity, target, params, dt) {
    const omega0 = params.stiffness / params.mass;
    const natural = params.naturalAngularFrequency;
    const dampingRate = params.damping / (2 * params.mass);
    const time = Math.max(dt, 0);
    const delta = value - target;
    if (time <= 0 || (delta === 0 && velocity === 0)) {
      return [value, velocity];
    }

    if (dampingRate < natural) {
      const frequency = Math.sqrt(omega0 - dampingRate * dampingRate);
      const decay = Math.exp(-dampingRate * time);
      const cosine = Math.cos(frequency * time);
      const sine = Math.sin(frequency * time);
      const velocityScale = (velocity + dampingRate * delta) / frequency;
      const displacement = delta * cosine + velocityScale * sine;
      return [
        target + decay * displacement,
        decay * (-dampingRate * displacement + (-delta * frequency * sine + velocityScale * frequency * cosine)),
      ];
    }

    if (natural < dampingRate) {
      const rootA = -dampingRate + Math.sqrt(dampingRate * dampingRate - omega0);
      const rootB = -dampingRate - Math.sqrt(dampingRate * dampingRate - omega0);
      const coefficientA = (velocity - rootB * delta) / (rootA - rootB);
      const coefficientB = delta - coefficientA;
      const decayA = Math.exp(rootA * time);
      const decayB = Math.exp(rootB * time);
      return [
        target + coefficientA * decayA + coefficientB * decayB,
        coefficientA * rootA * decayA + coefficientB * rootB * decayB,
      ];
    }

    const decay = Math.exp(-dampingRate * time);
    const linear = velocity + dampingRate * delta;
    const displacement = delta + linear * time;
    return [
      target + decay * displacement,
      decay * (linear - dampingRate * displacement),
    ];
  }

  class Spring {
    constructor(value, response, dampingRatio) {
      this.value = value;
      this.velocity = 0;
      this.target = value;
      this.params = springParams(response, dampingRatio);
    }

    setOptions(response, dampingRatio) {
      this.params = springParams(response, dampingRatio);
    }

    setTarget(target) {
      this.target = target;
    }

    step(dt) {
      const next = integrate(this.value, this.velocity, this.target, this.params, dt);
      this.value = next[0];
      this.velocity = next[1];
      return this.value;
    }
  }

  const MODES = Object.freeze({
    IDLE: "idle",
    HOLDING: "holding",
    LISTENING: "listening",
    RECOGNIZING: "recognizing",
    SUCCESS: "success",
    FAILED: "failed",
    CANCELLED: "cancelled",
  });

  const TRANSITIONS = Object.freeze({
    idle: ["holding"],
    holding: ["listening", "idle"],
    listening: ["recognizing", "cancelled"],
    recognizing: ["success", "failed"],
    success: ["idle"],
    failed: ["idle"],
    cancelled: ["idle"],
  });

  const MODE_STYLE = {
    idle: { waveActive: true, dotsActive: false, waveOpacity: 1 },
    holding: { waveActive: true, dotsActive: false, waveOpacity: 0.94 },
    listening: { waveActive: true, dotsActive: false, waveOpacity: 1 },
    recognizing: { waveActive: false, dotsActive: true, waveOpacity: 0 },
    success: { waveActive: true, dotsActive: false, waveOpacity: 0.62 },
    failed: { waveActive: true, dotsActive: false, waveOpacity: 0.72 },
    cancelled: { waveActive: true, dotsActive: false, waveOpacity: 0.42 },
  };

  const WAVE_PHASE_WRAP = TAU * 10;
  const ORGANIC_PHASE_WRAP = TAU * 1000;
  const WAVE_SPEED_BASE = -2.5;
  const WAVE_SPEED_AUDIO = -12;

  function audioDrive(bands) {
    if (!bands) {
      return 0;
    }
    const gain = window.VOICE_COMPAT_SNAPSHOT?.parameters.audioGain ?? 0.48;
    const peak = Math.max(bands.low || 0, bands.mid || 0, bands.high || 0);
    return Math.max(0, Math.min(1, peak * gain));
  }

  class VoiceOrbState {
    constructor() {
      this.mode = MODES.IDLE;
      this.waveOpacity = new Spring(1, 0.314, 1);
      this.fluidDots = new Spring(-1, 0.5, 0.85);
      this.effectScale = new Spring(1, 0.5, 1);
      this.press = new Spring(0, 0.2, 1);
      this.errorAmount = new Spring(0, 0.18, 0.9);
      this.derived = {
        waveOpacity: 1,
        waveLayerOpacity: 0.98,
        wavePhase: 0,
        dotsResolved: -1,
        effectScale: 1,
        sharedResolved: 1,
        dotsAppear: 0,
        press: 0,
        errorAmount: 0,
        organicPhase: 0,
        contourSpeed: 0,
      };
    }

    canTransition(nextMode) {
      return Boolean(TRANSITIONS[this.mode]?.includes(nextMode));
    }

    _apply(nextMode) {
      if (!MODE_STYLE[nextMode] || nextMode === this.mode) {
        return false;
      }
      this.mode = nextMode;
      const style = MODE_STYLE[nextMode];
      this.waveOpacity.setOptions(style.waveActive ? 0.314 : 0.3, 1);
      this.waveOpacity.setTarget(style.waveOpacity);
      this.fluidDots.setTarget(style.dotsActive ? 1 : -1);
      const success = nextMode === MODES.SUCCESS;
      const cancelled = nextMode === MODES.CANCELLED;
      const holding = nextMode === MODES.HOLDING;
      this.effectScale.setTarget(
        style.dotsActive
          ? 2 / 3
          : success
            ? 1.035
            : cancelled
              ? 0.96
              : holding
                ? 0.985
                : nextMode === MODES.FAILED
                  ? 0.94
                  : 1,
      );
      this.errorAmount.setTarget(nextMode === MODES.FAILED ? 1 : 0);
      return true;
    }

    select(nextMode) {
      if (!this.canTransition(nextMode)) {
        return false;
      }
      return this._apply(nextMode);
    }

    force(nextMode) {
      return this._apply(nextMode);
    }

    setPressed(pressed) {
      this.press.setTarget(pressed ? 1 : 0);
    }

    step(dt, bands) {
      const wave = this.waveOpacity.step(dt);
      const dots = this.fluidDots.step(dt);
      const scale = this.effectScale.step(dt);
      const press = this.press.step(dt);
      const errorAmount = this.errorAmount.step(dt);
      const derived = this.derived;
      derived.waveOpacity = wave;
      derived.waveLayerOpacity = 0.98 * Math.min(1, Math.max(0, wave));
      derived.dotsResolved = dots;
      derived.effectScale = scale;
      derived.wavePhase = (
        derived.wavePhase + (WAVE_SPEED_BASE + WAVE_SPEED_AUDIO * audioDrive(bands)) * dt
      ) % WAVE_PHASE_WRAP;
      if (derived.wavePhase < 0) {
        derived.wavePhase += WAVE_PHASE_WRAP;
      }
      const compatibilityParameters = window.VOICE_COMPAT_SNAPSHOT?.parameters;
      const contourBase = compatibilityParameters?.contourSpeed ?? 0.32;
      const contourAudioBoost =
        compatibilityParameters?.contourAudioBoost ?? 4;
      const contourSpeed = contourBase * (0.75 + audioDrive(bands) * contourAudioBoost);
      derived.contourSpeed = contourSpeed;
      derived.organicPhase = (derived.organicPhase + contourSpeed * dt) % ORGANIC_PHASE_WRAP;
      derived.sharedResolved = 1;
      derived.dotsAppear = Math.max(0, Math.min(1, dots));
      derived.press = press;
      derived.errorAmount = Math.max(0, Math.min(1, errorAmount));
      return derived;
    }
  }

  window.VOICE_MODES = MODES;
  window.VoiceOrbState = VoiceOrbState;
})();
