/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Canonical state ids, audio bands, and user motion controls.
OUTPUT: Continuous render channels produced by project-owned damped motion.
POS: Animation projection only; transition authority stays in EffectWorkflow.
*/
(function () {
  const MIN_RESPONSE = 0.0001;

  function clampUnit(value) {
    return Math.max(0, Math.min(1, value));
  }

  function peakBand(bands) {
    if (!bands) {
      return 0;
    }
    return Math.max(bands.low || 0, bands.mid || 0, bands.high || 0);
  }

  class DampedChannel {
    constructor(value, profile, fixedStep, maxFrameStep) {
      this.value = value;
      this.velocity = 0;
      this.target = value;
      this.response = profile.response;
      this.dampingRatio = profile.dampingRatio;
      this.fixedStep = fixedStep;
      this.maxFrameStep = maxFrameStep;
    }

    tune(response, dampingRatio) {
      this.response = Math.max(response, MIN_RESPONSE);
      this.dampingRatio = Math.max(0, dampingRatio);
    }

    moveTo(target) {
      this.target = target;
    }

    advance(duration) {
      let remaining = Math.max(0, Math.min(duration, this.maxFrameStep));
      if (remaining === 0) {
        this.value = this.target;
        this.velocity = 0;
        return this.value;
      }

      while (remaining > 0) {
        const step = Math.min(remaining, this.fixedStep);
        const angularFrequency = (Math.PI * 2) / this.response;
        const springForce =
          (this.target - this.value) *
          angularFrequency *
          angularFrequency;
        const dampingForce =
          this.velocity * 2 * this.dampingRatio * angularFrequency;
        this.velocity += (springForce - dampingForce) * step;
        this.value += this.velocity * step;
        remaining -= step;
      }
      return this.value;
    }
  }

  class AiVisualEntityState {
    constructor(options = {}) {
      const animation = options.animationPolicy;
      if (!animation) {
        throw new Error("MISSING_VISUAL_ANIMATION_POLICY");
      }
      this.animation = animation;
      this.stateTargets = animation.states;
      this.knownModes = new Set(Object.keys(this.stateTargets));
      window.VOICE_MODES = Object.freeze(
        Object.fromEntries(
          [...this.knownModes].map((mode) => [mode.toUpperCase(), mode]),
        ),
      );
      this.fixedStep = 1 / animation.substepHz;
      this.maxFrameStep = animation.maxFrameDt;
      this.mode = "idle";
      this.audioGain = options.audioGain ?? 0.48;
      this.contourSpeed = options.contourSpeed ?? 0.32;
      this.contourAudioBoost = options.contourAudioBoost ?? 4;
      this.wave = new DampedChannel(
        this.stateTargets.idle.wave,
        {
          response: this.stateTargets.idle.waveResponse,
          dampingRatio: animation.motions.wave.dampingRatio,
        },
        this.fixedStep,
        this.maxFrameStep,
      );
      this.dots = new DampedChannel(
        this.stateTargets.idle.dots,
        animation.motions.dots,
        this.fixedStep,
        this.maxFrameStep,
      );
      this.scale = new DampedChannel(
        this.stateTargets.idle.scale,
        animation.motions.scale,
        this.fixedStep,
        this.maxFrameStep,
      );
      this.press = new DampedChannel(
        0,
        animation.motions.press,
        this.fixedStep,
        this.maxFrameStep,
      );
      this.error = new DampedChannel(
        this.stateTargets.idle.error,
        animation.motions.error,
        this.fixedStep,
        this.maxFrameStep,
      );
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
      this.applyMode("idle");
    }

    configure(options = {}) {
      if (typeof options.audioGain === "number") {
        this.audioGain = options.audioGain;
      }
      if (typeof options.contourSpeed === "number") {
        this.contourSpeed = options.contourSpeed;
      }
      if (typeof options.contourAudioBoost === "number") {
        this.contourAudioBoost = options.contourAudioBoost;
      }
    }

    canTransition(nextMode) {
      return this.knownModes.has(nextMode);
    }

    applyMode(nextMode) {
      const targets = this.stateTargets[nextMode];
      if (!targets) {
        return false;
      }
      if (nextMode !== this.mode) {
        this.mode = nextMode;
        this.wave.tune(
          targets.waveResponse,
          this.animation.motions.wave.dampingRatio,
        );
      }
      this.wave.moveTo(targets.wave);
      this.dots.moveTo(targets.dots);
      this.scale.moveTo(targets.scale);
      this.error.moveTo(targets.error);
      return true;
    }

    select(nextMode) {
      return this.applyMode(nextMode);
    }

    force(nextMode) {
      return this.applyMode(nextMode);
    }

    setPressed(isPressed) {
      this.press.moveTo(isPressed ? 1 : 0);
    }

    step(duration, bands) {
      const wave = this.wave.advance(duration);
      const dots = this.dots.advance(duration);
      const scale = this.scale.advance(duration);
      const press = this.press.advance(duration);
      const error = this.error.advance(duration);
      const audio = clampUnit(peakBand(bands) * this.audioGain);
      const derived = this.derived;

      derived.waveOpacity = wave;
      derived.waveLayerOpacity = 0.98 * clampUnit(wave);
      derived.dotsResolved = dots;
      derived.effectScale = scale;
      derived.dotsAppear = clampUnit(dots);
      derived.press = press;
      derived.errorAmount = clampUnit(error);
      derived.sharedResolved = Math.max(
        0,
        Math.min(1, wave),
        Math.min(1, dots),
      );
      derived.wavePhase =
        (derived.wavePhase -
          (this.animation.waveSpeedBase +
            audio * Math.abs(this.animation.waveSpeedAudio)) *
            duration) %
        this.animation.phaseWrap;
      if (derived.wavePhase < 0) {
        derived.wavePhase += this.animation.phaseWrap;
      }
      derived.contourSpeed =
        this.contourSpeed * (0.75 + audio * this.contourAudioBoost);
      derived.organicPhase =
        (derived.organicPhase + derived.contourSpeed * duration) %
        this.animation.contourWrap;
      return derived;
    }
  }

  window.AiVisualEntityState = AiVisualEntityState;
})();
