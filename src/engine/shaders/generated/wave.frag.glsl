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
float saturate(float value) {
  return clamp(value, 0.0, 1.0);
}

float smoothUnit(float value) {
  return value * value * (3.0 - 2.0 * value);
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
void main() {
  vec2 gid = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  outColor = waveEffect(gid, uTime, uMouse);
}
