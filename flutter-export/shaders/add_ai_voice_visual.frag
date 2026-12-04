#version 460 core
#include <flutter/runtime_effect.glsl>

precision highp float;

uniform vec2 uSize;
uniform float uTime;
uniform float uMode;
uniform float uTheme;
uniform float uLevel;
uniform float uContourAmount;
uniform float uStrandLaneCount;
uniform float uStrandSpectrumMix;
uniform float uPathRotation;
uniform float uPathRotationVariance;
uniform float uPhaseSpread;
uniform float uAmplitude;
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

float saturate(float value) {
  return clamp(value, 0.0, 1.0);
}

vec3 paletteColor(float index) {
  float slot = mod(floor(index + 0.5), 8.0);
  if (slot < 0.5) return uPalette0;
  if (slot < 1.5) return uPalette1;
  if (slot < 2.5) return uPalette2;
  if (slot < 3.5) return uPalette3;
  if (slot < 4.5) return uPalette4;
  if (slot < 5.5) return uPalette5;
  if (slot < 6.5) return uPalette6;
  return uPalette7;
}

float paletteAlpha(float index) {
  float slot = mod(floor(index + 0.5), 8.0);
  if (slot < 0.5) return uPaletteAlpha0;
  if (slot < 1.5) return uPaletteAlpha1;
  if (slot < 2.5) return uPaletteAlpha2;
  if (slot < 3.5) return uPaletteAlpha3;
  if (slot < 4.5) return uPaletteAlpha4;
  if (slot < 5.5) return uPaletteAlpha5;
  if (slot < 6.5) return uPaletteAlpha6;
  return uPaletteAlpha7;
}

float hash11(float value) {
  return fract(sin(value * 127.1) * 43758.5453);
}

void main() {
  vec2 frag = FlutterFragCoord().xy;
  float side = min(uSize.x, uSize.y);
  vec2 p = (frag - uSize * 0.5) / max(side * 0.5, 1.0);
  float time = uTime;
  float level = saturate(uLevel);
  float spectrumMix = saturate(uStrandSpectrumMix);
  float laneCount = clamp(uStrandLaneCount, 1.0, 7.0);
  float recognizing = step(2.5, uMode) * (1.0 - step(3.5, uMode));
  float failedMode = step(4.5, uMode) * (1.0 - step(5.5, uMode));

  float breath = sin(time * 1.4) * (0.038 + level * 0.012);
  float radius = 0.88 + breath;
  float angle = atan(p.y, p.x);
  float contour = 1.0 + uContourAmount * (
    sin(angle * 3.0 + time * 0.32) * 0.52 +
    sin(angle * 5.0 - time * 0.24 + 1.7) * 0.29 +
    sin(angle * 7.0 + time * 0.16 - 0.8) * 0.14
  );
  float radial = length(p) / max(contour, 0.72);
  float edgeAlpha = 1.0 - smoothstep(radius - 0.012, radius + 0.008, radial);
  if (edgeAlpha <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  float interiorRadius = smoothstep(0.0, radius, radial);
  vec3 interior = uTheme < 0.5
      ? mix(vec3(0.07, 0.12, 0.085), vec3(0.012, 0.025, 0.018), interiorRadius)
      : mix(vec3(0.8, 0.84, 0.79), vec3(0.94, 0.96, 0.92), interiorRadius);

  vec2 colorP = p;
  colorP += vec2(
    sin(p.y * 2.15 + time * 0.11),
    cos(p.x * 2.45 - time * 0.09)
  ) * 0.23;
  float warpA = sin(
    colorP.x * 2.35 +
    sin(colorP.y * 2.7 + time * 0.12) * 1.42 +
    time * 0.055
  );
  float warpB = cos(
    colorP.y * 2.05 -
    sin(colorP.x * 1.85 - time * 0.09) * 1.24 -
    time * 0.04
  );
  float colorCoord = 2.7 + warpA * 2.15 + warpB * 0.86 +
    sin((colorP.x + colorP.y) * 1.3 + time * 0.05) * 0.52;
  float slotA = floor(colorCoord);
  float slotB = slotA + 1.0;
  vec3 color = mix(
    paletteColor(mod(slotA, 6.0)),
    paletteColor(mod(slotB, 6.0)),
    smoothstep(0.18, 0.82, fract(colorCoord))
  );

  vec3 colorAcc = vec3(0.0);
  float light = 0.0;
  for (int i = 0; i < 7; i += 1) {
    float fi = float(i);
    float seed = hash11(fi + 11.0);
    float lineRange = uPathRotation *
        (1.0 + (seed - 0.5) * 1.2 * uPathRotationVariance);
    float lineAngle = sin(
        time * (0.06 + fract(seed * 3.7) * 0.08) + seed * 6.28318) *
        lineRange;
    float cs = cos(lineAngle);
    float sn = sin(lineAngle);
    vec2 q = mat2(cs, -sn, sn, cs) * p;
    float lane = (fract(fi * 0.754877666 + 0.19) * 2.0 - 1.0) *
        uPhaseSpread;
    float envelope = cos(clamp(abs(q.x) * 0.9, 0.0, 1.0) * 1.5707964) *
        cos(clamp(abs(q.x) * 0.9, 0.0, 1.0) * 1.5707964) *
        uAmplitude;
    float wovenWave = lane + envelope * sin(q.x * 3.1 + time * 2.4 + fi * 2.39996);
    float spectrumWave = envelope * sin(q.x * 3.1 + time * 2.4 + fi * 1.0472);
    float wave = mix(wovenWave, spectrumWave, spectrumMix);
    float dist = abs(q.y - wave);
    float core = exp(-pow(dist / 0.018, 2.0));
    float lineActive = step(fi, laneCount - 0.5);
    float weighted = core * lineActive;
    vec3 lineColor = mix(color, paletteColor(fi), spectrumMix);
    float lineAlpha = mix(1.0, paletteAlpha(fi), spectrumMix);
    colorAcc += lineColor * weighted * saturate(lineAlpha);
    light += weighted;
  }

  vec3 strandColor = colorAcc / max(light, 0.0001);
  vec3 outputColor = strandColor;
  float outputIntensity = light;
  if (recognizing > 0.5) {
    float dots = 0.0;
    for (int i = 0; i < 6; i += 1) {
      float a = float(i) * 1.0472 + time * 0.7;
      dots += exp(-pow(length(p - vec2(cos(a), sin(a)) * 0.24) / 0.045, 2.0));
    }
    outputIntensity = mix(light * 0.18, dots, recognizing);
    outputColor = mix(strandColor, vec3(1.0), recognizing);
  }

  color = outputColor * outputIntensity * (0.42 + level * 0.35);
  if (failedMode > 0.5) {
    color = mix(color, vec3(1.0, 0.24, 0.12) * max(max(color.r, color.g), color.b), failedMode);
  }

  vec3 glass = interior + color;
  float rim = smoothstep(radius - 0.075, radius, radial) *
      (1.0 - smoothstep(radius, radius + 0.02, radial));
  glass += rim * (uTheme < 0.5 ? 0.2 : 0.42);
  fragColor = vec4(glass, edgeAlpha);
}
