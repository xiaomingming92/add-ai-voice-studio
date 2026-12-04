#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec4 uMouse;

uniform float uDotsResolved;
uniform float uEffectScale;
uniform vec2 uAnchor;
uniform float uRotation;
uniform float uRingRadius;
uniform float uDotRadius;
uniform float uPairOffset;
uniform float uPairSmoothness;
uniform float uSmoothness;
uniform float uProgress0;
uniform float uProgress1;
uniform float uProgress2;
uniform float uProgress3;
uniform float uProgress4;
uniform float uProgress5;
uniform float uScaleDuration;
uniform float uScaleStagger;
uniform float uScaleMin;
uniform float uScaleMax;
uniform float uGlowIntensity;
uniform float uFalloffPower;
uniform float uGlowFadeStart;
uniform float uGlowFadeEnd;
uniform float uDotsAberration;
uniform float uCenterCore;
uniform float uDotsScale;
uniform float uAppear;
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
void main() {
  vec2 gid = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  outColor = dotsEffect(gid, uTime, uMouse);
}
