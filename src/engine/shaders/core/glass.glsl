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
