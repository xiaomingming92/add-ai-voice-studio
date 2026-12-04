#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uSceneTexture;
uniform sampler2D uBackground;

uniform vec2 uTextureSize;
uniform vec2 uPanelSize;
uniform vec2 uCanvasSize;
uniform vec2 uPanelOrigin;
uniform float uMarginPx;
uniform float uCornerRadius;

uniform float uHeight;
uniform float uCurvature;
uniform float uRefractAmount;
uniform float uAngle;
uniform float uGradRadialMix;

uniform float uKeyAngle;
uniform float uFillAngle;
uniform float uHlHeight;
uniform float uHlCut;
uniform float uHlNorm;
uniform float uHlAmount;
uniform float uGlassOpacity;
uniform float uHlCurv;

uniform float uShadowAmount;
uniform float uCausticAmount;
uniform float uShadowOffsetY;
uniform float uCausticOffsetY;
uniform float uProjectionSoftness;
uniform float uBackgroundReady;
uniform float uTime;
uniform float uTheme;
uniform float uOrganicAmount;
uniform float uOrganicPhase;
uniform float uTransparentOutside;
out vec4 outColor;

// @include core/math.glsl
// @include core/background.glsl
// @include core/glass.glsl

vec3 sampleScene(vec2 canvasUv) {
  return texture(uSceneTexture, vec2(canvasUv.x, 1.0 - canvasUv.y)).rgb;
}

vec4 glassFragment(vec2 pixel) {
  vec2 panelUv = (pixel - uPanelOrigin) / uPanelSize;
  vec2 inQuad = step(vec2(0.0), panelUv) * step(panelUv, vec2(1.0));
  if (inQuad.x * inQuad.y < 0.5) return vec4(0.0);

  vec2 halfSize = uPanelSize * 0.5 - vec2(uMarginPx);
  vec2 p = (panelUv - vec2(0.5)) * uPanelSize;
  float d = organicShapeDistance(p, halfSize, uCornerRadius);
  float alpha = 1.0 - smoothstep(-1.0, 1.0, d);
  if (alpha <= 0.001) return vec4(0.0);

  vec2 grad = organicShapeGradient(p, halfSize, uCornerRadius);
  vec2 baseUv = (uPanelOrigin + panelUv * uPanelSize) / uCanvasSize;
  vec2 rUv = clamp(refractedUv(baseUv, d, grad), vec2(0.0), vec2(1.0));

  vec3 scene = sampleScene(rUv);
  vec3 decorated = scene + vec3(highlightBand(d, grad) * uHlAmount);
  vec3 col = mix(scene, decorated, clamp(uGlassOpacity, 0.0, 1.0));
  return vec4(col, alpha);
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 canvasUv = pixel / uCanvasSize;
  vec3 background = sampleBackground(canvasUv);
  vec2 panelUv = (pixel - uPanelOrigin) / uPanelSize;
  vec2 halfSize = uPanelSize * 0.5 - vec2(uMarginPx);
  vec2 p = (panelUv - vec2(0.5)) * uPanelSize;
  background = clamp(
    background + outsideProjection(p, halfSize, uCornerRadius),
    0.0,
    1.25
  );
  vec4 glass = glassFragment(pixel);
  vec3 finalColor = mix(
    background,
    clamp(glass.rgb, 0.0, 1.25),
    saturate(glass.a)
  );
  float alpha = mix(
    1.0,
    saturate(glass.a),
    clamp(uTransparentOutside, 0.0, 1.0)
  );
  outColor = vec4(finalColor, alpha);
}
