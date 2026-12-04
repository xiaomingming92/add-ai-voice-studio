#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uBackground;
uniform vec2 uTextureSize;
uniform vec2 uCanvasSize;
uniform float uBackgroundReady;
uniform float uTheme;

out vec4 outColor;

// @include core/background.glsl

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  outColor = vec4(sampleBackground(pixel / uCanvasSize), 1.0);
}
