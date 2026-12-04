#version 460 core
#include <flutter/runtime_effect.glsl>

precision highp float;

uniform vec2 uSize;
uniform float uTime;
uniform float uLevel;
uniform float uTheme;
uniform float uPress;
uniform float uWaveOpacity;
uniform float uWaveLayerOpacity;
uniform float uWavePhase;
uniform float uDotsResolved;
uniform float uEffectScale;
uniform float uSharedResolved;
uniform float uDotsAppear;
uniform float uErrorAmount;
uniform float uOrganicPhase;
uniform float uMargin;
uniform float uBreathAmount;
uniform float uBreathSpeed;
uniform float uPressScale;
uniform float uGlassRefraction;
uniform float uGlassHeight;
uniform float uGlassHighlight;
uniform float uGlassShadow;
uniform float uGlassCaustic;
uniform float uProjectionSoftness;
uniform float uContourAmount;
uniform float uStrandLaneCount;
uniform float uStrandSpectrumMix;
uniform float uWaveScale;
uniform float uAmplitude;
uniform float uWaveThickness;
uniform float uWaveIntensity;
uniform float uWaveAberration;
uniform float uPhaseSpread;
uniform float uPathRotation;
uniform float uPathRotationVariance;
uniform float uDotGlow;
uniform float uAudioGain;
uniform float uErrorShake;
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

const float DARK_HIGHLIGHT_THRESHOLD = 1.05;
const float LIGHT_HIGHLIGHT_THRESHOLD = 0.56;
const float DARK_BODY_ALPHA = 1.0;
const float LIGHT_BODY_ALPHA = 0.54;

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
  float level = saturate(uLevel * (0.5 + uAudioGain));
  float pressed = saturate(uPress);
  float waveOpacity = saturate(uWaveOpacity);
  float waveLayerOpacity = saturate(uWaveLayerOpacity);
  float dotsResolved = max(uDotsResolved, 0.0);
  float dotsAppear = saturate(uDotsAppear);
  float errorAmount = saturate(uErrorAmount);
  float spectrumMix = saturate(uStrandSpectrumMix);
  float laneCount = clamp(uStrandLaneCount, 1.0, 7.0);
  float lightTheme = smoothstep(0.5, 1.0, uTheme);

  if (errorAmount > 0.001) {
    p.x += sin(time * 42.0) * uErrorShake * 0.0025 * errorAmount;
  }

  float breath = sin(time * max(uBreathSpeed, 0.01)) *
      (uBreathAmount + level * 0.012);
  float marginScale = clamp(uMargin / max(side, 1.0), 0.0, 0.18);
  float radius = (0.88 + breath) * (1.0 - marginScale * 0.45);
  radius *= max(uEffectScale, 0.35);
  radius *= 1.0 + pressed * uPressScale;
  float angle = atan(p.y, p.x);
  float contourPhase = uOrganicPhase;
  float contour = 1.0 + uContourAmount * (
    sin(angle * 3.0 + contourPhase * 1.13) * 0.52 +
    sin(angle * 5.0 - contourPhase * 0.79 + 1.7) * 0.29 +
    sin(angle * 7.0 + contourPhase * 0.47 - 0.8) * 0.14
  );
  float refraction = clamp(abs(uGlassRefraction) / 90.0, 0.0, 1.0);
  vec2 radialDirection = normalize(p + vec2(0.00001));
  vec2 waveP = p + radialDirection * refraction * 0.024 *
      smoothstep(0.25, 1.0, length(p));
  waveP /= max(uWaveScale, 0.01);
  float radial = length(p) / max(contour, 0.72);
  float rimWidth = clamp(
      uGlassHeight / max(side, 1.0) * 1.6,
      0.012,
      0.2
  );
  float softness = clamp(uProjectionSoftness / max(side, 1.0) * 0.35, 0.004, 0.08);
  float edgeAlpha = 1.0 - smoothstep(
      radius - softness,
      radius + softness,
      radial
  );
  if (edgeAlpha <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  float interiorRadius = smoothstep(0.0, radius, radial);
  vec3 darkInterior = mix(
      vec3(0.07, 0.12, 0.085),
      vec3(0.012, 0.025, 0.018),
      interiorRadius
  );
  vec3 lightInterior = mix(
      vec3(0.58, 0.64, 0.59),
      vec3(0.76, 0.80, 0.76),
      interiorRadius
  );
  vec3 interior = mix(darkInterior, lightInterior, lightTheme);
  vec2 causticPoint = vec2(
      p.x / max(radius * 0.72, 0.01),
      (p.y - radius * 0.58) / max(radius * 0.2, 0.01)
  );
  float caustic = exp(-(
      causticPoint.x * causticPoint.x * 1.8 +
      causticPoint.y * causticPoint.y * 2.6
  ));
  interior += vec3(1.0, 0.82, 0.46) *
      caustic * uGlassCaustic * mix(0.22, 0.10, lightTheme);
  vec2 centerOffset = (p - vec2(0.0, 0.12)) / vec2(0.56, 0.30);
  float centerLobe = exp(-dot(centerOffset, centerOffset));
  interior += vec3(1.0, 0.93, 0.76) * centerLobe *
      mix(0.24, 0.07, lightTheme) * uGlassHighlight;
  interior *= 1.0 - clamp(uGlassShadow, 0.0, 1.0) *
      mix(0.08, 0.045, lightTheme) *
      smoothstep(0.2, 1.0, radial);

  vec2 colorP = waveP;
  colorP += vec2(
    sin(waveP.y * 2.15 + time * 0.11),
    cos(waveP.x * 2.45 - time * 0.09)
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
  float colorCoord = 3.5 + warpA * 2.55 + warpB * 1.05 +
    sin((colorP.x + colorP.y) * 1.3 + time * 0.05) * 0.52;
  float slotA = floor(colorCoord);
  float slotB = slotA + 1.0;
  vec3 color = mix(
    paletteColor(mod(slotA, 8.0)),
    paletteColor(mod(slotB, 8.0)),
    smoothstep(0.18, 0.82, fract(colorCoord))
  );
  float colorAlpha = mix(
    paletteAlpha(mod(slotA, 8.0)),
    paletteAlpha(mod(slotB, 8.0)),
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
        time * (0.06 + fract(seed * 3.7) * 0.08) +
        seed * 6.28318 +
        uWaveAberration * 0.04) *
        lineRange;
    float cs = cos(lineAngle);
    float sn = sin(lineAngle);
    vec2 q = mat2(cs, -sn, sn, cs) * waveP;
    float lane = (fract(fi * 0.754877666 + 0.19) * 2.0 - 1.0) *
        uPhaseSpread;
    float envelope = cos(clamp(abs(q.x) * 0.9, 0.0, 1.0) * 1.5707964) *
        cos(clamp(abs(q.x) * 0.9, 0.0, 1.0) * 1.5707964) *
        uAmplitude;
    float wovenWave = lane +
        envelope * sin(q.x * 3.1 + uWavePhase + fi * 2.39996);
    float spectrumWave = envelope *
        sin(q.x * 3.1 + uWavePhase + fi * 1.0472);
    float wave = mix(wovenWave, spectrumWave, spectrumMix);
    float dist = abs(q.y - wave);
    float lineWidth = max(0.007, uWaveThickness * 0.0042);
    float core = exp(-pow(dist / lineWidth, 2.0));
    float halo = exp(-pow(dist / (lineWidth * 5.2), 2.0)) * 0.18;
    float lineActive = step(fi, laneCount - 0.5);
    float weighted = (core + halo) * lineActive;
    vec3 lineColor = mix(color, paletteColor(fi), spectrumMix);
    float lineAlpha = mix(colorAlpha, paletteAlpha(fi), spectrumMix);
    colorAcc += lineColor * weighted * saturate(lineAlpha) * uWaveIntensity;
    light += weighted;
  }

  vec3 strandColor = colorAcc / max(light, 0.0001);
  vec3 outputColor = strandColor;
  float waveIntensity = light * waveOpacity * waveLayerOpacity;
  float intensityCompression = mix(0.12, 0.48, lightTheme);
  waveIntensity /= 1.0 + waveIntensity * intensityCompression;
  float dotIntensity = 0.0;
  if (dotsAppear > 0.001) {
    float dots = 0.0;
    for (int i = 0; i < 6; i += 1) {
      float a = float(i) * 1.0472 + time * 0.7;
      float dotDistance = length(
          p - vec2(cos(a), sin(a)) *
              (0.24 + level * 0.03 + dotsResolved * 0.03)
      );
      dots += exp(-pow(dotDistance / max(0.02, 0.045 + uDotGlow), 2.0));
    }
    dotIntensity = dots * dotsResolved;
    outputColor = mix(strandColor, vec3(1.0), dotsAppear);
  }

  float outputIntensity = mix(waveIntensity, dotIntensity, dotsAppear);
  color = outputColor * outputIntensity * (0.42 + level * 0.35);
  float highlightThreshold = mix(
      DARK_HIGHLIGHT_THRESHOLD,
      LIGHT_HIGHLIGHT_THRESHOLD,
      lightTheme
  );
  float highlightCompression = mix(0.12, 0.62, lightTheme);
  float colorPeak = max(max(color.r, color.g), color.b);
  float highlightExcess = max(colorPeak - highlightThreshold, 0.0);
  if (colorPeak > 0.0001 && highlightExcess > 0.0) {
    float compressedPeak =
        colorPeak - highlightExcess * highlightCompression;
    color *= compressedPeak / colorPeak;
  }
  float errorLevel = max(max(color.r, color.g), color.b);
  color = mix(
    color,
    vec3(1.0, 0.24, 0.12) * errorLevel,
    errorAmount
  );

  vec3 glass = interior + color;
  float rim = exp(-pow((radius - radial) / max(rimWidth, 0.012), 2.0));
  vec2 lightDirection = normalize(vec2(-0.72, -0.69));
  float facing = smoothstep(
      0.15,
      1.0,
      max(dot(normalize(p + vec2(0.00001)), lightDirection), 0.0)
  );
  float rimGain = uGlassHighlight * mix(1.0, 0.36, lightTheme);
  glass += vec3(1.0, 0.96, 0.88) * rim * facing * rimGain;
  float resolvedVisibility = mix(0.88, 1.0, saturate(uSharedResolved));
  float bodyAlpha = mix(DARK_BODY_ALPHA, LIGHT_BODY_ALPHA, lightTheme);
  float rimAlpha = rim * facing * mix(0.0, 0.34, lightTheme);
  float outputAlpha = saturate(
      edgeAlpha * (bodyAlpha + rimAlpha) * resolvedVisibility
  );
  fragColor = vec4(glass * outputAlpha, outputAlpha);
}
