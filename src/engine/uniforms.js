/*
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
INPUT: Renderer (dpr/size/time/channels/background) and compatibility snapshot.
OUTPUT: Per-pass uniform maps without reading mutable frame-time globals.
POS: Pure uniform dictionary; no GL calls and no state transitions.
*/
(function () {
  const C = () => window.VOICE_AI_VISUAL_ENTITY_CONTAINER;
  const num = (key, fallback) => {
    const p = window.VOICE_COMPAT_SNAPSHOT?.parameters;
    return p && typeof p[key] === "number" ? p[key] : fallback;
  };

  function build(r, L) {
    const ch = r.channels;
    const dpr = r.dpr;
    const res = [r.width, r.height];
    const canvas = [r.width, r.height];
    const effectRes = L.effectSize; // wave/dots 画进方形 FBO，分辨率用其自身尺寸
    const anchor = [0.5, 0.5];
    const mouse = [0, 0, 0, 0];
    const audio = ch.audio || { low: 0, mid: 0, high: 0 };
    const compatibility = window.VOICE_COMPAT_SNAPSHOT;
    const palette = compatibility?.palette;
    let paletteColors = palette
      ? (compatibility.themeValue ? palette.light : palette.dark)
      : [
        [0, 0.612, 0.871],
        [1, 0.404, 0.122],
        [0.373, 0.145, 0.624],
        [0.267, 0.839, 0.173],
        [0.855, 0.094, 0.514],
        [0, 0.565, 0.855],
        [0.7, 0.7, 0.7],
        [0.2, 0.2, 0.2],
      ];
    let paletteAlphas = palette
      ? (compatibility.themeValue ? palette.lightAlpha : palette.darkAlpha)
      : [1, 1, 1, 1, 1, 1, 1, 1];
    const paletteTransition = compatibility?.paletteTransition;
    if (paletteTransition) {
      const elapsed = performance.now() - paletteTransition.startedAtMs;
      const linear = Math.min(
        1,
        Math.max(0, elapsed / Math.max(1, paletteTransition.durationMs)),
      );
      if (linear < 1) {
        const progress = linear * linear * (3 - 2 * linear);
        const fromPalette = paletteTransition.fromPalette;
        const fromColors = paletteTransition.fromThemeValue
          ? fromPalette.light
          : fromPalette.dark;
        const fromAlphas = paletteTransition.fromThemeValue
          ? fromPalette.lightAlpha
          : fromPalette.darkAlpha;
        const mix = (from, to) => from + (to - from) * progress;
        paletteColors = paletteColors.map((color, index) => {
          const previous = fromColors[index] ?? color;
          return [
            mix(previous[0], color[0]),
            mix(previous[1], color[1]),
            mix(previous[2], color[2]),
          ];
        });
        paletteAlphas = paletteAlphas.map((alpha, index) =>
          mix(fromAlphas[index] ?? alpha, alpha),
        );
      }
    }

    const wave = {
      uResolution: effectRes,
      uTime: r.time,
      uMouse: mouse,
      uResolved: ch.sharedResolved,
      uLayerOpacity: ch.waveLayerOpacity,
      uUnresolvedScale: 0.14,
      uEffectScale: ch.effectScale,
      uAnchor: anchor,
      uAmplitude: num("waveAmplitude", 0.2),
      uFreq: 1.1,
      uAberrationFreq: 1,
      uWavePhase: ch.wavePhase,
      uWaveSpeed: -1,
      uWaveScale: num("waveScale", 0.86),
      uAberration: num("waveAberration", 2.2),
      uThickness: num("waveThickness", 2.8),
      uIntensity: num("waveIntensity", 2.2),
      uFalloff: 1.7,
      uEdgeMask: 0.4,
      uEdgeMaskInset: 0,
      uBandFill: num("waveBandFill", 30000),
      uBandFillThickness: num("waveBandFillThickness", 0.08),
      uSoftness: num("waveSoftness", 2.5),
      uLow: audio.low,
      uMid: audio.mid,
      uHigh: audio.high,
      uLowAmplitude: 6,
      uLowIntensity: 1.5,
      uMidAberration: 0.8,
      uMidAberrationAmplitude: 0.05,
      uMidBandFill: 0,
      uMidSoftness: 0.4,
      uHighAberration: 0.5,
      uHighAberrationAmplitude: 0.06,
      uWhiteClip: num("waveWhiteClip", 1),
      uStrandLaneCount: num("strandLaneCount", 7),
      uStrandSpectrumMix: num("strandSpectrumMix", 0),
      uPhaseSpread: num("phaseSpread", 0.72),
      uPathRotation: num("pathRotation", 0.72),
      uPathRotationVariance: num("pathRotationVariance", 0.55),
      uTheme: compatibility?.themeValue || 0,
      uErrorAmount: ch.errorAmount,
      uPalette0: paletteColors[0],
      uPalette1: paletteColors[1],
      uPalette2: paletteColors[2],
      uPalette3: paletteColors[3],
      uPalette4: paletteColors[4],
      uPalette5: paletteColors[5],
      uPalette6: paletteColors[6],
      uPalette7: paletteColors[7],
      uPaletteAlpha0: paletteAlphas[0] ?? 1,
      uPaletteAlpha1: paletteAlphas[1] ?? 1,
      uPaletteAlpha2: paletteAlphas[2] ?? 1,
      uPaletteAlpha3: paletteAlphas[3] ?? 1,
      uPaletteAlpha4: paletteAlphas[4] ?? 1,
      uPaletteAlpha5: paletteAlphas[5] ?? 1,
      uPaletteAlpha6: paletteAlphas[6] ?? 1,
      uPaletteAlpha7: paletteAlphas[7] ?? 1,
    };

    const dots = {
      uResolution: effectRes,
      uTime: r.time,
      uMouse: mouse,
      uDotsResolved: ch.dotsResolved,
      uEffectScale: ch.effectScale,
      uAnchor: anchor,
      uRotation: 0.7,
      uRingRadius: 0.45,
      uDotRadius: 0.1,
      uPairOffset: 0.085,
      uPairSmoothness: 0.2,
      uSmoothness: 0.2,
      uProgress0: 0,
      uProgress1: 0,
      uProgress2: 0,
      uProgress3: 0,
      uProgress4: 0,
      uProgress5: 0,
      uScaleDuration: 2,
      uScaleStagger: 0.167,
      uScaleMin: 0.001,
      uScaleMax: 0.65,
      uGlowIntensity: num("dotGlow", 0.055),
      uFalloffPower: 0.7,
      uGlowFadeStart: 0,
      uGlowFadeEnd: 0.7,
      uDotsAberration: -0.05,
      uCenterCore: 0.5,
      uDotsScale: 1,
      uAppear: ch.dotsAppear,
      uPalette0: paletteColors[0],
      uPalette1: paletteColors[1],
      uPalette2: paletteColors[2],
      uPalette3: paletteColors[3],
      uPalette4: paletteColors[4],
      uPalette5: paletteColors[5],
      uPalette6: paletteColors[6],
      uPalette7: paletteColors[7],
      uPaletteAlpha0: paletteAlphas[0] ?? 1,
      uPaletteAlpha1: paletteAlphas[1] ?? 1,
      uPaletteAlpha2: paletteAlphas[2] ?? 1,
      uPaletteAlpha3: paletteAlphas[3] ?? 1,
      uPaletteAlpha4: paletteAlphas[4] ?? 1,
      uPaletteAlpha5: paletteAlphas[5] ?? 1,
      uPaletteAlpha6: paletteAlphas[6] ?? 1,
      uPaletteAlpha7: paletteAlphas[7] ?? 1,
    };

    const background = {
      uResolution: res,
      uTextureSize: [r.background.width, r.background.height],
      uCanvasSize: canvas,
      uBackgroundReady: r.background.ready,
      uTheme: compatibility?.themeValue || 0,
    };

    const lightTheme = Boolean(window.VOICE_COMPAT_SNAPSHOT?.themeValue);
    const compose = {
      uResolution: res,
      uCanvasSize: canvas,
      uEffectOrigin: L.effectOrigin,
      uEffectSize: L.effectSize,
      uContainer: num("containerStrength", C().strength) *
        Math.min(1, Math.max(0, ch.sharedResolved)) *
        (lightTheme ? 0.38 : 1.0),
      uContainerBlack: lightTheme ? 0.08 : num("containerBlack", C().black),
      uContainerFade: lightTheme ? 0.88 : num("containerFade", C().fade),
      uContainerGauss: num("containerGauss", C().gauss),
    };

    const glass = {
      uResolution: res,
      uTextureSize: [r.background.width, r.background.height],
      uPanelSize: L.panelSize,
      uCanvasSize: canvas,
      uPanelOrigin: L.panelOrigin,
      uMarginPx: L.margin,
      uCornerRadius: L.cornerRadius,
      uHeight: num("glassHeight", 16) * dpr,
      uCurvature: num("curvature", 1),
      uRefractAmount: num("glassRefraction", -44) * dpr,
      uAngle: 0,
      uGradRadialMix: 0.08,
      uKeyAngle: Math.PI * 0.25,
      uFillAngle: Math.PI * 1.25,
      uHlHeight: num("hlHeight", 2.2) * dpr,
      uHlCut: num("hlCut", 0.52),
      uHlNorm: 8,
      uHlAmount: num("glassHighlight", 0.78),
      uGlassOpacity: num("glassOpacity", 1),
      uHlCurv: 1,
      uShadowAmount: num("glassShadow", 0.34),
      uCausticAmount: num("glassCaustic", 1.2),
      uShadowOffsetY: num("shadowOffsetY", 0.3),
      uCausticOffsetY: num("causticOffsetY", -1),
      uProjectionSoftness: num("projectionSoftness", 4.2) * dpr,
      uBackgroundReady: r.background.ready,
      uTime: r.time,
      uTheme: compatibility?.themeValue || 0,
      uOrganicAmount: num("contourAmount", 0.046),
      uOrganicPhase: ch.organicPhase,
      uTransparentOutside: window.VOICE_COMPONENT_MODE || window.VOICE_TRANSPARENT_OUTSIDE
        ? 1
        : 0,
    };

    return { background, wave, dots, compose, glass };
  }

  window.AiVisualEntityUniforms = { build };
})();
