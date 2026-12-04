#version 460 core
#include <flutter/runtime_effect.glsl>

precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uLow;
uniform float uMid;
uniform float uHigh;
uniform float uResolved;
uniform float uLayerOpacity;
uniform float uWaveOpacity;
uniform float uEffectScale;
uniform float uWavePhase;
uniform float uDotsResolved;
uniform float uAppear;
uniform float uTheme;
uniform float uThemeWaveGain;
uniform float uThemeBodyAlpha;
uniform float uThemeRimGain;
uniform float uThemeCenterGlow;
uniform float uThemeCausticGlow;
uniform float uThemeHighlightThreshold;
uniform float uThemeHighlightCompression;
uniform float uErrorAmount;
uniform float uOrganicPhase;

uniform vec2 uPanelSize;
uniform vec2 uCanvasSize;
uniform vec2 uPanelOrigin;
uniform float uMarginPx;
uniform float uCornerRadius;
uniform float uHeight;
uniform float uGlassOpacity;
uniform float uCurvature;
uniform float uRefractAmount;
uniform float uHlHeight;
uniform float uHlAmount;
uniform float uShadowAmount;
uniform float uCausticAmount;
uniform float uProjectionSoftness;
uniform float uOrganicAmount;

uniform float uAmplitude;
uniform float uWaveScale;
uniform float uAberration;
uniform float uThickness;
uniform float uIntensity;
uniform float uStrandLaneCount;
uniform float uStrandSpectrumMix;
uniform float uPhaseSpread;
uniform float uPathRotation;
uniform float uPathRotationVariance;
uniform float uGlowIntensity;

uniform vec3 uPalette0;
uniform vec3 uPalette1;
uniform vec3 uPalette2;
uniform vec3 uPalette3;
uniform vec3 uPalette4;
uniform vec3 uPalette5;
uniform vec3 uPalette6;
uniform vec3 uPalette7;
uniform float uPaletteAlpha0;
uniform float uPaletteAlpha1;
uniform float uPaletteAlpha2;
uniform float uPaletteAlpha3;
uniform float uPaletteAlpha4;
uniform float uPaletteAlpha5;
uniform float uPaletteAlpha6;
uniform float uPaletteAlpha7;

out vec4 fragColor;

const vec4 uMouse = vec4(0.0);
const float uUnresolvedScale = 0.14;
const vec2 uAnchor = vec2(0.5);
const float uFreq = 1.1;
const float uAberrationFreq = 1.0;
const float uWaveSpeed = -1.0;
const float uFalloff = 1.7;
const float uEdgeMask = 0.4;
const float uEdgeMaskInset = 0.0;
const float uBandFill = 30000.0;
const float uBandFillThickness = 0.08;
const float uSoftness = 2.5;
const float uLowAmplitude = 6.0;
const float uLowIntensity = 1.5;
const float uMidAberration = 0.8;
const float uMidAberrationAmplitude = 0.05;
const float uMidBandFill = 0.0;
const float uMidSoftness = 0.4;
const float uHighAberration = 0.5;
const float uHighAberrationAmplitude = 0.06;
const float uWhiteClip = 1.0;

const float uRotation = 0.7;
const float uRingRadius = 0.45;
const float uDotRadius = 0.1;
const float uPairOffset = 0.085;
const float uPairSmoothness = 0.2;
const float uSmoothness = 0.2;
const float uProgress0 = 0.0;
const float uProgress1 = 0.0;
const float uProgress2 = 0.0;
const float uProgress3 = 0.0;
const float uProgress4 = 0.0;
const float uProgress5 = 0.0;
const float uScaleDuration = 2.0;
const float uScaleStagger = 0.167;
const float uScaleMin = 0.001;
const float uScaleMax = 0.65;
const float uFalloffPower = 0.7;
const float uGlowFadeStart = 0.0;
const float uGlowFadeEnd = 0.7;
const float uDotsAberration = -0.05;
const float uCenterCore = 0.5;
const float uDotsScale = 1.0;

const float uAngle = 0.0;
const float uGradRadialMix = 0.08;
const float uKeyAngle = 0.78539816;
const float uFillAngle = 3.92699082;
const float uHlCut = 0.52;
const float uHlNorm = 8.0;
const float uHlCurv = 1.0;
const float uShadowOffsetY = 0.3;
const float uCausticOffsetY = -1.0;

// @include ../core/math.glsl
// @include ../core/palette.glsl
// @include ../core/wave.glsl
// @include ../core/dots.glsl
// @include ../core/glass.glsl

vec4 compositeEffect(vec4 wave, vec4 dots) {
  wave *= saturate(uWaveOpacity);
  if (uAppear <= 0.001) return wave;
  return vec4(
    dots.rgb + wave.rgb * (1.0 - dots.a),
    dots.a + wave.a * (1.0 - dots.a)
  );
}

void main() {
  vec2 pixel = FlutterFragCoord().xy;
  vec2 panelUv = (pixel - uPanelOrigin) / uPanelSize;
  vec2 halfSize = uPanelSize * 0.5 - vec2(uMarginPx);
  vec2 p = (panelUv - vec2(0.5)) * uPanelSize;
  float d = organicShapeDistance(p, halfSize, uCornerRadius);
  float alpha = 1.0 - smoothstep(-1.0, 1.0, d);
  vec3 glassColor = vec3(0.0);
  float outputAlpha = 0.0;
  if (alpha <= 0.001) {
    outputAlpha = 0.0;
  } else {
    vec2 effectGid = pixel;
    vec4 wave = waveEffect(effectGid, uTime, uMouse);
    vec4 dots = vec4(0.0);
    if (uAppear > 0.001) {
      dots = dotsEffect(effectGid, uTime, uMouse);
    }
    vec4 effect = compositeEffect(wave, dots);
    effect *= uThemeWaveGain;

    float lightTheme = smoothstep(0.5, 1.0, uTheme);
    vec2 centered = panelUv * 2.0 - 1.0;
    float radial = clamp(length(centered), 0.0, 1.0);
    float innerRadius = mix(0.2, 0.08, lightTheme);
    float outerRadius = mix(0.92, 0.88, lightTheme);
    float centerMask = 1.0 - smoothstep(innerRadius, outerRadius, radial);
    float edgeMask = smoothstep(
      0.0,
      0.08,
      min(panelUv.x, 1.0 - panelUv.x)
    );
    float containerA = 0.88 * saturate(uResolved) *
      mix(1.0, 0.38, lightTheme) * centerMask * edgeMask;

    vec3 darkInterior = mix(
      vec3(0.07, 0.12, 0.085),
      vec3(0.012, 0.025, 0.018),
      radial
    );
    vec3 lightInterior = mix(
      vec3(0.58, 0.64, 0.59),
      vec3(0.76, 0.80, 0.76),
      radial
    );
    vec3 interior = mix(darkInterior, lightInterior, lightTheme);
    vec2 causticPoint = vec2(centered.x / 0.72, (centered.y - 0.58) / 0.28);
    float caustic = exp(-(
      causticPoint.x * causticPoint.x * 1.8 +
      causticPoint.y * causticPoint.y * 2.6
    ));
    interior += vec3(1.0, 0.82, 0.46) *
      caustic * uCausticAmount * uThemeCausticGlow;
    vec2 centerOffset = (centered - vec2(0.0, 0.12)) / vec2(0.56, 0.30);
    float centerLobe = exp(-dot(centerOffset, centerOffset));
    interior += vec3(1.0, 0.93, 0.76) * centerLobe *
      uThemeCenterGlow * uHlAmount;
    interior *= 1.0 - clamp(uShadowAmount, 0.0, 1.0) *
      mix(0.08, 0.045, lightTheme) *
      smoothstep(0.2, 1.0, radial);

    vec3 scene = effect.rgb +
      interior * (1.0 - containerA) * (1.0 - effect.a);
    vec2 grad = organicShapeGradient(p, halfSize, uCornerRadius);
    vec3 glass = scene + vec3(highlightBand(d, grad) * uHlAmount);
    float rim = exp(-pow(
      (d + uProjectionSoftness * 0.35) /
      max(uProjectionSoftness, 0.001),
      2.0
    ));
    vec2 lightDirection = normalize(vec2(-0.72, -0.69));
    vec2 radialDirection = normalize(centered + vec2(0.00001));
    float facing = smoothstep(
      0.15,
      1.0,
      max(dot(radialDirection, lightDirection), 0.0)
    );
    glass += vec3(1.0, 0.96, 0.88) * rim * facing *
      uHlAmount * uThemeRimGain;
    float peak = max(max(glass.r, glass.g), glass.b);
    float excess = max(peak - uThemeHighlightThreshold, 0.0);
    if (peak > 0.0001 && excess > 0.0) {
      float compressedPeak = uThemeHighlightThreshold +
        excess / (1.0 + excess * uThemeHighlightCompression);
      glass *= compressedPeak / peak;
    }
    glassColor = clamp(glass, 0.0, 1.15);
    float rimAlpha = rim * facing * max(0.0, uThemeRimGain - 0.7) * 0.4;
    outputAlpha = alpha * saturate(
      clamp(uGlassOpacity, 0.0, 1.0) + rimAlpha
    );
  }
  fragColor = vec4(glassColor * outputAlpha, outputAlpha);
}
