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
