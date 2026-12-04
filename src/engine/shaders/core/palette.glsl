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

