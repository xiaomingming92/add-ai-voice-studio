#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec4 uMouse;

uniform float uResolved;
uniform float uLayerOpacity;
uniform float uUnresolvedScale;
uniform float uEffectScale;
uniform vec2 uAnchor;

uniform float uAmplitude;
uniform float uFreq;
uniform float uAberrationFreq;
uniform float uWavePhase;
uniform float uWaveSpeed;
uniform float uWaveScale;
uniform float uAberration;
uniform float uThickness;
uniform float uIntensity;
uniform float uFalloff;
uniform float uEdgeMask;
uniform float uEdgeMaskInset;
uniform float uBandFill;
uniform float uBandFillThickness;
uniform float uSoftness;
uniform float uLow;
uniform float uMid;
uniform float uHigh;
uniform float uLowAmplitude;
uniform float uLowIntensity;
uniform float uMidAberration;
uniform float uMidAberrationAmplitude;
uniform float uMidBandFill;
uniform float uMidSoftness;
uniform float uHighAberration;
uniform float uHighAberrationAmplitude;
uniform float uWhiteClip;
uniform float uStrandLaneCount;
uniform float uStrandSpectrumMix;
uniform float uPhaseSpread;
uniform float uPathRotation;
uniform float uPathRotationVariance;
uniform float uTheme;
uniform float uErrorAmount;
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

out vec4 outColor;

// @include core/math.glsl
// @include core/palette.glsl
// @include core/wave.glsl

void main() {
  vec2 gid = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  outColor = waveEffect(gid, uTime, uMouse);
}
