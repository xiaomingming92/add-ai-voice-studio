#version 460 core
#include <flutter/runtime_effect.glsl>

precision highp float;

uniform sampler2D uBackground;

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

uniform vec2 uTextureSize;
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
uniform float uBackgroundReady;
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
float saturate(float value) {
  return clamp(value, 0.0, 1.0);
}

float smoothUnit(float value) {
  return value * value * (3.0 - 2.0 * value);
}
vec2 coverUv(vec2 canvasUv) {
  vec2 pixel = canvasUv * uCanvasSize;
  float cover = max(
    uCanvasSize.x / uTextureSize.x,
    uCanvasSize.y / uTextureSize.y
  );
  vec2 fitted = uTextureSize * cover;
  vec2 offset = (fitted - uCanvasSize) * 0.5;
  return clamp((pixel + offset) / fitted, vec2(0.0), vec2(1.0));
}

vec3 fallbackBackground(vec2 uv) {
  float vignette = smoothstep(0.95, 0.12, distance(uv, vec2(0.5)));
  vec3 top = vec3(0.015, 0.018, 0.022);
  vec3 bottom = vec3(0.0, 0.0, 0.0);
  vec3 darkTint = mix(bottom, top, 1.0 - uv.y) +
    vec3(0.02, 0.035, 0.055) * vignette;
  vec3 lightTop = vec3(0.995);
  vec3 lightBottom = vec3(0.965);
  vec3 lightTint = mix(lightBottom, lightTop, 1.0 - uv.y);
  return mix(darkTint, lightTint, step(0.5, uTheme));
}

vec4 sampleBackgroundRgba(vec2 canvasUv) {
  vec4 image = texture(uBackground, coverUv(canvasUv));
  return mix(
    vec4(fallbackBackground(canvasUv), 1.0),
    image,
    clamp(uBackgroundReady, 0.0, 1.0)
  );
}

vec3 sampleBackground(vec2 canvasUv) {
  return sampleBackgroundRgba(canvasUv).rgb;
}
vec3 contrastColor(float index) {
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

float contrastAlpha(float index) {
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

vec3 paletteSpectrum(float t) {
  float slot = mod(t, 7.0);
  float blend = fract(slot);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(
    contrastColor(floor(slot)),
    contrastColor(floor(slot) + 1.0),
    blend
  );
}

float paletteSpectrumAlpha(float t) {
  float slot = mod(t, 7.0);
  float blend = fract(slot);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(
    contrastAlpha(floor(slot)),
    contrastAlpha(floor(slot) + 1.0),
    blend
  );
}
vec4 waveEffect(vec2 gid, float time, vec4 mouse) {
  float tw = mod(uWavePhase, 62.831848) * uWaveSpeed;
  float lo = saturate(uLow);
  float md = saturate(uMid);
  float hi = saturate(uHigh);
  float res = saturate(uResolved);
  float spectrumMix = saturate(uStrandSpectrumMix);
  float laneCount = clamp(uStrandLaneCount, 1.0, 7.0);

  float c52 = uThickness * 0.01;
  float c55 = (lo * uLowIntensity + uIntensity) * 0.01;
  float c58 = max(0.0, md * uMidSoftness + uSoftness);
  float c61 = (md * uMidBandFill + uBandFill) * 0.0001;
  float c64 = (uLowAmplitude * 0.01) * lo + uAmplitude;
  float c68 = c64 + md * uMidAberrationAmplitude + hi * uHighAberrationAmplitude;
  float c72 = (md * uMidAberration + uAberration) + hi * uHighAberration;
  float c73 = c72 * res;
  float c76 = lo * 14.0;
  float c75 = md * 10.0 + 4.0;
  float n77 = mix(0.1, c52, res);
  float n78 = mix(0.1, c55, res);
  float n80 = (res * 0.01) * c58;
  float n81 = mix(c75, 1.0, res);
  float omr = 1.0 - res;

  vec2 uv = (gid + 0.5) * 2.0 / uResolution - 1.0;
  float aspect = uResolution.x / uResolution.y;
  uv.x *= aspect;
  vec2 q = uv - vec2(aspect, 1.0) * (uAnchor * 2.0 - 1.0);
  float ws = max(uWaveScale * uEffectScale, 0.01);
  vec2 p = q / ws;
  float pathAngle = sin(time * (0.1 + md * 0.045)) * uPathRotation;
  float pathCos = cos(pathAngle);
  float pathSin = sin(pathAngle);
  vec2 wp = mat2(pathCos, -pathSin, pathSin, pathCos) * p;
  float base = mix(0.14, uUnresolvedScale, res);
  float r = length(p);
  float edge = max(r - base, 0.0);
  float aC = max(aspect, 1.0);
  float px = wp.x / aC;
  float cw = min(abs(px * 0.9), 1.0);
  float cw2 = pow(cos(cw * 1.5707964), 2.0);
  float eps = 0.0001;
  float atArg = atan(px * eps) * aC / eps;
  float waveBase = (cw2 * res * c68) * sin(atArg * uFreq + tw);
  float negBase = -c73;
  float atArg2 = atArg * uAberrationFreq + tw;
  float py = wp.y;
  float n80sq = n80 * n80;
  float bft = max(uBandFillThickness, 0.0001);
  float n139 = (c61 * res) * n78;
  vec2 mouseUv = mouse.xy / max(uResolution, vec2(1.0));
  float mouseLift = mouse.z * 0.035 * exp(
    -pow((mouseUv.x * 2.0 - 1.0) * 2.4, 2.0)
  );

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
  float colorCoord = 3.5 + warpA * 2.55 + warpB * 1.05 +
    sin((colorP.x + colorP.y) * 1.3 + time * 0.05) * 0.52;
  float slotA = floor(colorCoord);
  float slotB = slotA + 1.0;
  vec3 hue = mix(
    contrastColor(mod(slotA, 8.0)),
    contrastColor(mod(slotB, 8.0)),
    smoothstep(0.18, 0.82, fract(colorCoord))
  );
  float hueAlpha = mix(
    contrastAlpha(mod(slotA, 8.0)),
    contrastAlpha(mod(slotB, 8.0)),
    smoothstep(0.18, 0.82, fract(colorCoord))
  );

  vec3 colorAcc = vec3(0.0);
  float lightAcc = 0.0;
  for (int i = 0; i < 7; i += 1) {
    float fi = float(i);
    float phaseSlot = mix(fi * 2.39996323, fi * 0.33333334, spectrumMix);
    float laneT = fract(fi * 0.754877666 + 0.19);
    float lane = (laneT * 2.0 - 1.0) * uPhaseSpread;
    float laneAmplitude = 0.76 + fract(fi * 0.41421356 + 0.31) * 0.28;
    float pathSeed = fract(sin((fi + 1.0) * 41.173) * 271.91);
    float lineRange = uPathRotation * (
      1.0 + (pathSeed - 0.5) * 1.2 * uPathRotationVariance
    );
    float lineAngle = sin(
      time * (0.06 + fract(pathSeed * 3.7) * 0.08) +
      pathSeed * 6.28318 +
      md * 0.1
    ) * lineRange;
    float lineCos = cos(lineAngle);
    float lineSin = sin(lineAngle);
    vec2 lineP = mat2(lineCos, -lineSin, lineSin, lineCos) * p;
    float linePx = lineP.x / aC;
    float lineCw = min(abs(linePx * 0.9), 1.0);
    float lineCw2 = pow(cos(lineCw * 1.5707964), 2.0);
    float lineAtArg = atan(linePx * eps) * aC / eps;
    float lineWaveBase = (lineCw2 * res * c68) * sin(lineAtArg * uFreq + tw);
    float lineAtArg2 = lineAtArg * uAberrationFreq + tw;
    float linePy = lineP.y;
    float lineEnv = lineCw2 * c68;
    float ph = lineAtArg2 + phaseSlot;
    float w2 = lineEnv * sin(ph) * laneAmplitude + lane + mouseLift;
    float dist = mix(edge, abs(linePy - w2), res);
    float rad = sqrt(dist * dist + n80sq) + n77;
    float k = dist * 0.02;
    float soft = mix(1.0 / (k * k + 1.0), 1.0, res);
    float glowL = (soft * n78) / rad;
    float band = max(0.0, max(
      linePy - max(lineWaveBase, w2),
      min(lineWaveBase, w2) - linePy
    ));
    float fill = n139 / (band + bft);
    float lineActive = step(fi, laneCount - 0.5);
    float weight = lineActive * n81 * (fill + glowL);
    vec3 lineColor = mix(
      hue,
      paletteSpectrum(fi * 1.45),
      spectrumMix
    );
    float lineAlpha = mix(
      hueAlpha,
      paletteSpectrumAlpha(fi * 1.45),
      spectrumMix
    );
    colorAcc += lineColor * weight * saturate(lineAlpha);
    lightAcc += weight;
  }
  float themeGain = mix(1.1, 1.42, step(0.5, uTheme));
  vec3 col = colorAcc / mix(4.65, 3.2, spectrumMix) * themeGain;

  float tail = omr * (c76 + 4.0);
  float dC = mix(edge, abs(py - waveBase), res);
  float radC = dC + n77;
  float kC = dC * 0.02;
  float softC = mix(1.0 / (kC * kC + 1.0), 1.0, res);
  float cg = (n78 * 0.5 * (softC + tail)) / radC;
  vec3 cgl = pow(vec3(cg) + col, vec3(1.5));

  float ndcY = gid.y * 2.0 / uResolution.y - 1.0;
  float emC = max(clamp(uEdgeMask, 0.0, 1.0), 0.0001);
  float emMask = clamp(
    (abs(ndcY) - 1.0 + clamp(uEdgeMaskInset, 0.0, 1.0)) / (-emC),
    0.0,
    1.0
  );
  emMask = smoothUnit(emMask);
  float fall = exp(-pow(px * uFalloff, 2.0));
  col = cgl * mix(1.0, emMask * fall, res) * res * saturate(uLayerOpacity);

  float m = max(max(col.r, col.g), col.b);
  vec3 huePreserved = col * ((m > 1.0) ? (1.0 / m) : 1.0);
  col = mix(huePreserved, min(col, vec3(1.0)), clamp(uWhiteClip, 0.0, 1.0));
  float errorLevel = max(max(col.r, col.g), col.b);
  vec3 errorColor = vec3(1.0, 0.34, 0.16) * errorLevel;
  col = mix(col, errorColor, clamp(uErrorAmount, 0.0, 1.0));

  float alpha = saturate(max(max(col.r, col.g), col.b) * 1.15);
  return vec4(col * alpha, alpha);
}
float progressAt(int index) {
  if (index == 0) return uProgress0;
  if (index == 1) return uProgress1;
  if (index == 2) return uProgress2;
  if (index == 3) return uProgress3;
  if (index == 4) return uProgress4;
  return uProgress5;
}

vec4 dotsEffect(vec2 gid, float time, vec4 mouse) {
  float mn = min(uResolution.x, uResolution.y);
  float halfMn = mn * 0.5;
  vec2 anchorC = uAnchor - 0.5;
  float aspect2 = uResolution.x / halfMn;
  vec2 anchorShift = vec2(aspect2, 2.0) * anchorC;
  float pr = max(uDotsScale * uEffectScale, 0.001);
  float drive = mod(time, 62.831848) * uRotation;
  float scaleDur = max(uScaleDuration, 0.001);
  float appear = saturate(uAppear) * saturate(uDotsResolved);
  float ringAmp = appear * uRingRadius;
  float pairAmp = appear * uPairOffset;

  vec2 centersA[6];
  vec2 centersB[6];
  vec2 dirs[6];
  float radii[6];

  for (int i = 0; i < 6; i += 1) {
    float fi = float(i);
    float angle = fi * 1.0471976 + drive;
    float ca = cos(angle);
    float sa = sin(angle);
    vec2 perp = vec2(-sa, ca);
    float fr = fract((fi * uScaleStagger + time) / scaleDur);
    float tri = 1.0 - abs(fr * 2.0 - 1.0);
    float x = saturate(tri);
    for (int k = 0; k < 8; k += 1) {
      float omx = 1.0 - x;
      float a3 = omx * 3.0;
      float c126 = (omx * 0.42) * a3;
      float x2 = x * x;
      float deriv = (x2 * 1.26) + (x * 0.96) * omx + c126;
      if (abs(deriv) < 0.000001) break;
      float num = ((x2 * 0.58) * a3 - tri) + (c126 + x2) * x;
      x = saturate(x - num / deriv);
    }
    float ss = x * x * (3.0 - 2.0 * x);
    float amp = mix(uScaleMin, uScaleMax, ss);
    vec2 dir = vec2(ca, sa);
    vec2 base = (ringAmp * dir) * (1.0 - 2.0 * progressAt(i));
    float ph2 = pairAmp * amp;
    centersA[i] = base - ph2 * perp;
    centersB[i] = base + ph2 * perp;
    dirs[i] = dir;
    radii[i] = amp * uDotRadius;
  }

  vec2 uvPix = (gid + 0.5 - 0.5 * uResolution) / halfMn;
  vec2 P = (uvPix - anchorShift) / pr;
  bool psOn = uPairSmoothness > 0.0001;
  bool smOn = uSmoothness > 0.0001;
  float fadeRange = max(uGlowFadeEnd - uGlowFadeStart, 0.0001);
  float aberStep = uDotsAberration * 0.0909090936;
  vec3 colAcc = vec3(0.0);
  vec3 wSum = vec3(0.0);

  for (int i = 0; i < 12; i += 1) {
    float ti = float(i) * 0.363636374;
    vec3 hue = paletteSpectrum(ti);
    float hueAlpha = saturate(paletteSpectrumAlpha(ti));
    vec2 aberOff = vec2(-(aberStep * float(i)));
    float field = 1.0e9;
    for (int j = 0; j < 6; j += 1) {
      vec2 ofs = aberOff * dirs[j];
      float lenA = length(P + ofs - centersA[j]);
      float lenB = length(P + ofs - centersB[j]);
      float dA = lenA - radii[j];
      float dB = lenB - radii[j];
      float dPair = min(dA, dB);
      if (psOn) {
        float h = max(uPairSmoothness - abs(lenA - lenB), 0.0) /
          uPairSmoothness;
        dPair = min(dA, dB) - h * h * (uPairSmoothness * 0.25);
      }
      if (smOn) {
        float h2 = max(uSmoothness - abs(field - dPair), 0.0) / uSmoothness;
        field = min(field, dPair) - h2 * h2 * (uSmoothness * 0.25);
      } else {
        field = min(field, dPair);
      }
    }
    float fm = max(field, 0.0);
    float glow = saturate(uGlowIntensity / pow(fm + 0.0001, uFalloffPower));
    float fadeT = clamp((fm - uGlowFadeStart) / fadeRange, 0.0, 1.0);
    float fade = 1.0 - fadeT * fadeT * (3.0 - 2.0 * fadeT);
    colAcc += hue * (fade * glow * hueAlpha);
    wSum += hue;
  }

  float cfield = 1.0e9;
  for (int j = 0; j < 6; j += 1) {
    float lenA = length(P - centersA[j]);
    float lenB = length(P - centersB[j]);
    float dA = lenA - radii[j];
    float dB = lenB - radii[j];
    float dPair = min(dA, dB);
    if (psOn) {
      float h = max(uPairSmoothness - abs(lenA - lenB), 0.0) /
        uPairSmoothness;
      dPair = min(dA, dB) - h * h * (uPairSmoothness * 0.25);
    }
    if (smOn) {
      float h2 = max(uSmoothness - abs(cfield - dPair), 0.0) / uSmoothness;
      cfield = min(cfield, dPair) - h2 * h2 * (uSmoothness * 0.25);
    } else {
      cfield = min(cfield, dPair);
    }
  }
  vec3 col = colAcc / max(wSum, vec3(0.0001));
  float cfm = max(cfield, 0.0);
  float cglow = saturate(uGlowIntensity / pow(cfm + 0.0001, uFalloffPower));
  float cfadeT = clamp((cfm - uGlowFadeStart) / fadeRange, 0.0, 1.0);
  float cfade = 1.0 - cfadeT * cfadeT * (3.0 - 2.0 * cfadeT);
  vec2 mouseUv = mouse.xy / max(uResolution, vec2(1.0));
  float mouseBoost = 1.0 + mouse.z * 0.35 + mouse.w * 0.2 +
    smoothstep(0.0, 0.16, 1.0 - distance(mouseUv, vec2(0.5))) * 0.05;

  col = (col + (cglow * uCenterCore) * cfade) * appear * mouseBoost;
  float m = max(max(col.r, col.g), col.b);
  col *= (m > 1.0) ? (1.0 / m) : 1.0;
  float alpha = saturate(max(max(col.r, col.g), col.b));
  return vec4(col * alpha, alpha);
}
vec2 rotate2d(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(v.x * c - v.y * s, v.x * s + v.y * c);
}

float supercircleDistance(vec2 p, vec2 b, float n, vec2 param) {
  const float c = 1.528665;
  float an = abs(n);
  float ac = an * c;
  float m10 = mix(ac, an, max(param.x, param.y));
  vec2 v14 = (p - b) + vec2(m10);
  vec2 q = abs(max(vec2(0.0), (p - b) / max(ac, 0.0001) + vec2(1.0)));
  float l = length(q);
  float qmax = max(q.x, q.y);
  float qmin = min(q.x, q.y);
  float ratio = (qmax == 0.0) ? 0.0 : saturate(qmin / qmax);
  float poly = ((((-0.926054 * ratio + 3.15601) * ratio - 3.64122) *
    ratio + 1.26803) * ratio + 0.268531);
  float dCorner = (l + 1.0) -
    1.0 / (1.0 - ratio * ratio * saturate(l) * poly);
  float dFar = length(max(vec2(0.0), q * c - vec2(0.528665))) *
    0.654166 + 0.345834;
  float d57 = mix(dCorner, dFar, param.x);
  float d58 = mix(dCorner, dFar, param.y);
  float s = (q.y > q.x) ? 1.0 : -1.0;
  float t65 = saturate((0.5 - s) + s * ratio);
  float dist = mix(d57, d58, t65) - 1.0;
  float emin = min(max(v14.x, v14.y), 0.0);
  return emin + ac * dist;
}

vec2 cornerParam(vec2 halfSize, float r) {
  if (r < 0.0001) return vec2(0.0);
  return clamp(
    (vec2(1.528665) - halfSize / r) / 0.528665,
    vec2(0.0),
    vec2(1.0)
  );
}

float shapeDistance(vec2 p, vec2 halfSize, float cornerRadius) {
  float r = min(cornerRadius, min(halfSize.x, halfSize.y));
  if (r < 0.5) {
    vec2 dd = abs(p) - halfSize;
    return length(max(dd, vec2(0.0))) + min(max(dd.x, dd.y), 0.0);
  }
  return supercircleDistance(abs(p), halfSize, r, cornerParam(halfSize, r));
}

vec2 shapeGradient(
  vec2 p,
  vec2 halfSize,
  float cornerRadius,
  float radialMix
) {
  float r = min(cornerRadius, min(halfSize.x, halfSize.y));
  vec2 param = cornerParam(halfSize, r);
  float ac = mix(r * 1.528665, r, max(param.x, param.y));
  vec2 pf = abs(p);
  vec2 v = max(vec2(0.0), (pf - halfSize) + vec2(ac));
  vec2 g = (v.x + v.y > 0.00001)
    ? normalize(v)
    : ((pf.x - halfSize.x > pf.y - halfSize.y)
        ? vec2(1.0, 0.0)
        : vec2(0.0, 1.0));
  vec2 cornerGrad = g * sign(p);
  vec2 centerRadial = normalize(
    vec2(p.x, halfSize.x * p.y / max(halfSize.y, 0.001)) +
    vec2(0.00001)
  );
  return normalize(mix(cornerGrad, centerRadial, radialMix));
}

float organicWarp(vec2 p, vec2 halfSize) {
  float radius = max(min(halfSize.x, halfSize.y), 0.001);
  float angle = atan(p.y, p.x);
  float phase = uOrganicPhase;
  float radial = clamp(length(p) / radius, 0.0, 1.2);
  float edgeWeight = 0.58 + 0.42 * smoothstep(0.0, 0.94, radial);
  float waves =
    sin(angle * 3.0 + phase * 1.13) * 0.52 +
    sin(angle * 5.0 - phase * 0.79 + 1.7) * 0.29 +
    sin(angle * 7.0 + phase * 0.47 - 0.8) * 0.14 +
    sin(angle * 11.0 - phase * 0.31 + 2.4) * 0.05;
  return uOrganicAmount * waves * edgeWeight;
}

vec2 organicSpace(vec2 p, vec2 halfSize) {
  float warp = organicWarp(p, halfSize);
  return p / max(1.0 + warp, 0.72);
}

float organicShapeDistance(vec2 p, vec2 halfSize, float cornerRadius) {
  float warp = organicWarp(p, halfSize);
  float scale = max(1.0 + warp, 0.72);
  return shapeDistance(organicSpace(p, halfSize), halfSize, cornerRadius) *
    scale;
}

vec2 organicShapeGradient(vec2 p, vec2 halfSize, float cornerRadius) {
  return shapeGradient(
    organicSpace(p, halfSize),
    halfSize,
    cornerRadius,
    0.08
  );
}

float refractionProfile(float t, float curvature) {
  float flatProfile = 1.0 - 0.2929 * (t < 1.0 ? 1.0 : 0.0);
  float circular = sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.0));
  return mix(flatProfile, circular, curvature);
}

vec2 refractedUv(vec2 baseUv, float d, vec2 grad) {
  float t = clamp(-d / max(uHeight, 0.001), 0.0, 1.0);
  float mag = 1.0 - refractionProfile(t, uCurvature);
  vec2 dir = rotate2d(grad, uAngle);
  return baseUv + (uRefractAmount * mag * dir) / uCanvasSize;
}

float highlightLobe(
  float dist,
  float aa,
  vec2 n,
  float h,
  vec2 dir,
  float cut,
  float curv
) {
  if (dist < -5.0) return 0.0;
  float t = saturate(dist / max(h, 0.001));
  float profile = mix(t < 1.0 ? 1.0 : 0.0, 1.0 - t, curv);
  float band = saturate(dist / aa + 0.5) *
    saturate((h - dist) / aa + 0.5) * profile;
  float angular = saturate((dot(dir, n) - cut) / max(1.0 - cut, 0.001));
  return band * angular;
}

float highlightBand(float d, vec2 grad) {
  float glen = max(length(grad), 0.0001);
  float dist = -d / glen;
  vec2 n = grad / glen;
  float aa = max(0.0001, uProjectionSoftness * 0.32);
  vec2 kdir = vec2(cos(uKeyAngle), sin(uKeyAngle));
  vec2 fdir = vec2(cos(uFillAngle), sin(uFillAngle));
  float key = highlightLobe(
    dist,
    aa,
    n,
    uHlHeight,
    kdir,
    uHlCut,
    uHlCurv
  );
  float fill = highlightLobe(
    dist,
    aa,
    n,
    uHlHeight,
    fdir,
    uHlCut,
    uHlCurv
  );
  float keyN = key / (1.0 + (1.0 - key) * uHlNorm);
  float fillN = fill / (1.0 + (1.0 - fill) * uHlNorm);
  return keyN + fillN;
}

vec3 flowingEdgeReflection(
  vec2 centered,
  float signedDistance,
  float edgeWidth,
  float time
) {
  float angle = atan(centered.y, centered.x);
  float nearRound = 1.0 - smoothstep(0.035, 0.085, uOrganicAmount);
  float stream =
    sin(angle * 2.0 - time * 0.72 + uOrganicPhase * 0.5) +
    sin(angle * 3.0 + time * 0.31 + 1.7) * 0.48 +
    cos(angle * 5.0 - time * 0.21 + 0.6) * 0.22;
  float amount = saturate(0.54 + stream * 0.25);
  float easedWidth = edgeWidth * mix(1.0, 1.32, nearRound);
  float band = exp(-pow(
    signedDistance / max(easedWidth, 1.0),
    2.0
  ));
  float lightTheme = step(0.5, uTheme);
  vec3 cool = mix(
    vec3(0.72, 0.88, 1.0),
    vec3(0.98, 0.84, 0.8),
    lightTheme
  );
  vec3 warm = mix(
    vec3(1.0, 0.84, 0.64),
    vec3(1.0, 0.72, 0.54),
    lightTheme
  );
  vec3 tint = mix(
    cool,
    warm,
    0.5 + 0.5 * sin(angle - time * 0.17)
  );
  float roundBoost = mix(1.0, 1.48, nearRound);
  return tint * band * amount * roundBoost *
    mix(1.0, 0.62, step(0.5, uTheme));
}

vec3 outsideProjection(vec2 p, vec2 halfSize, float cornerRadius) {
  float r = max(min(halfSize.x, halfSize.y), 1.0);
  float aspect = max(halfSize.x / max(halfSize.y, 1.0), 1.0);
  vec2 shadowP = p - vec2(0.0, uShadowOffsetY * r);
  float shadowD = organicShapeDistance(shadowP, halfSize, cornerRadius);
  float seamSoftness = max(uProjectionSoftness, 1.0);
  float shadowOutside = smoothstep(
    -seamSoftness,
    14.0 + seamSoftness,
    shadowD
  );
  float shadowBlur = exp(
    -max(shadowD, 0.0) * max(shadowD, 0.0) /
    max(r * r * 0.78, 1.0)
  );
  vec2 sn = shadowP / max(halfSize, vec2(1.0));
  float topBias = smoothstep(0.45, -0.85, sn.y);
  float sideBias = smoothstep(0.18, 1.0, abs(sn.x));
  float shadow = shadowOutside * shadowBlur *
    (0.24 + 0.14 * topBias + 0.05 * sideBias);

  float morphStretch = min(sqrt(aspect), 1.85);
  vec2 c = vec2(0.0, halfSize.y + r * (0.34 + uCausticOffsetY));
  vec2 q = vec2(
    (p.x - c.x) / max(r * 0.92 * morphStretch, 1.0),
    (p.y - c.y) / max(r * 0.82, 1.0)
  );
  float caustic = exp(-(q.x * q.x * 1.65 + q.y * q.y * 1.95));
  float core = exp(-(q.x * q.x * 5.0 + q.y * q.y * 5.5));
  vec2 n = p / max(halfSize, vec2(1.0));
  float seam = seamSoftness / r;
  float under = smoothstep(0.02 - seam * 0.7, 0.9 + seam * 0.9, n.y);
  vec3 glow = vec3(1.0, 0.82, 0.46) * caustic +
    vec3(0.78, 0.9, 1.0) * core * 0.34;
  return glow * under * uCausticAmount - vec3(shadow * uShadowAmount);
}

vec4 composeEffect(vec4 effect, float containerA) {
  float invEffectA = 1.0 - effect.a;
  float outA = effect.a + containerA * invEffectA;
  return vec4(effect.rgb, outA);
}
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
  float lightTheme = smoothstep(0.5, 1.0, uTheme);
  vec3 glassColor = vec3(0.0);
  float outputAlpha = 0.0;
  if (alpha <= 0.001) {
    float shadowDistance = max(d, 0.0) /
      max(uProjectionSoftness * 1.8, 1.0);
    float outerShadow = exp(-shadowDistance * shadowDistance) *
      uShadowAmount * mix(0.34, 0.22, lightTheme);
    outputAlpha = saturate(outerShadow * 0.55);
  } else {
    vec2 grad = organicShapeGradient(p, halfSize, uCornerRadius);
    vec2 baseUv = (uPanelOrigin + panelUv * uPanelSize) / uCanvasSize;
    vec2 refracted = clamp(
      refractedUv(baseUv, d, grad),
      vec2(0.0),
      vec2(1.0)
    );
    vec4 backdropSample = sampleBackgroundRgba(refracted);
    vec3 backdrop = backdropSample.rgb;
    vec2 effectGid = refracted * uResolution;
    vec4 wave = waveEffect(effectGid, uTime, uMouse);
    vec4 dots = vec4(0.0);
    if (uAppear > 0.001) {
      dots = dotsEffect(effectGid, uTime, uMouse);
    }
    vec2 centered = panelUv * 2.0 - 1.0;
    float radial = clamp(length(centered), 0.0, 1.0);
    vec4 effect = compositeEffect(wave, dots);
    float edgeFade = 1.0 - smoothstep(0.76, 0.97, radial);
    effect *= edgeFade;
    effect *= uThemeWaveGain;

    float innerRadius = mix(0.2, 0.08, lightTheme);
    float outerRadius = mix(0.92, 0.88, lightTheme);
    float centerMask = 1.0 - smoothstep(innerRadius, outerRadius, radial);
    float edgeMask = smoothstep(
      0.0,
      0.08,
      min(panelUv.x, 1.0 - panelUv.x)
    );
    float containerA = 0.88 * saturate(uResolved) *
      (1.0 - lightTheme) * centerMask * edgeMask;

    vec2 causticPoint = vec2(centered.x / 0.72, (centered.y - 0.58) / 0.28);
    float caustic = exp(-(
      causticPoint.x * causticPoint.x * 1.8 +
      causticPoint.y * causticPoint.y * 2.6
    ));
    vec3 interiorAdd = vec3(1.0, 0.82, 0.46) *
      caustic * uCausticAmount * uThemeCausticGlow;
    vec2 centerOffset = (centered - vec2(0.0, 0.12)) / vec2(0.56, 0.30);
    float centerLobe = exp(-dot(centerOffset, centerOffset));
    interiorAdd += vec3(1.0, 0.93, 0.76) * centerLobe *
      uThemeCenterGlow * uHlAmount;
    backdrop *= 1.0 - clamp(uShadowAmount, 0.0, 1.0) *
      mix(0.08, 0.045, lightTheme) *
      smoothstep(0.2, 1.0, radial);

    vec3 scene = effect.rgb + interiorAdd +
      backdrop * (1.0 - containerA) * (1.0 - effect.a);
    vec3 decoratedGlass = scene +
      vec3(highlightBand(d, grad) * uHlAmount);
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
    decoratedGlass += vec3(1.0, 0.96, 0.88) * rim * facing *
      uHlAmount * uThemeRimGain;
    float peak = max(
      max(decoratedGlass.r, decoratedGlass.g),
      decoratedGlass.b
    );
    float excess = max(peak - uThemeHighlightThreshold, 0.0);
    if (peak > 0.0001 && excess > 0.0) {
      float compressedPeak = uThemeHighlightThreshold +
        excess / (1.0 + excess * uThemeHighlightCompression);
      decoratedGlass *= compressedPeak / peak;
    }
    glassColor = clamp(
      mix(scene, decoratedGlass, clamp(uGlassOpacity, 0.0, 1.0)),
      0.0,
      1.15
    );
    outputAlpha = alpha * mix(1.0, backdropSample.a, lightTheme);
  }
  fragColor = vec4(glassColor * outputAlpha, outputAlpha);
}
