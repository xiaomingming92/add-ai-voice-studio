#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uEffectTexture;
uniform vec2 uCanvasSize;
uniform vec2 uEffectOrigin;
uniform vec2 uEffectSize;
uniform float uContainer;        // dark-container strength (0 = off)
uniform float uContainerBlack;   // gy where the solid-black zone ends (= Dynamic-Island height)
uniform float uContainerFade;    // gaussian fade span below the black zone
uniform float uContainerGauss;   // gaussian falloff steepness

out vec4 outColor;

void main() {
	vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
	vec2 effectUv = (pixel - uEffectOrigin) / uEffectSize;
	vec2 inRect = step(vec2(0.0), effectUv) * step(effectUv, vec2(1.0));
	if (inRect.x * inRect.y < 0.5) discard;

	// premultiplied effect (wave/dots = vec4(col, max(col)))
	vec4 effect = texture(uEffectTexture, vec2(effectUv.x, 1.0 - effectUv.y));

	// Center-symmetric internal tint. The original top-to-bottom mask belonged to a Dynamic
	// Island composition; for a standalone orb it creates an obvious upper/lower gray split.
	vec2 centered = effectUv * 2.0 - 1.0;
	float radial = clamp(length(centered), 0.0, 1.0);
	float innerRadius = clamp(uContainerBlack, 0.0, 0.8);
	float outerRadius = max(uContainerFade, innerRadius + 0.001);
	float centerMask = 1.0 - smoothstep(innerRadius, outerRadius, radial);
	float edgeMask = smoothstep(0.0, 0.08, min(effectUv.x, 1.0 - effectUv.x));
	float containerA = clamp(uContainer, 0.0, 1.0) * centerMask * edgeMask;

	// effect OVER container, both premultiplied (container.rgb = 0)
	float invEffectA = 1.0 - effect.a;
	vec3 outRGB = effect.rgb;
	float outA = effect.a + containerA * invEffectA;
	outColor = vec4(outRGB, outA);
}
