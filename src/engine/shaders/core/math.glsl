float saturate(float value) {
  return clamp(value, 0.0, 1.0);
}

float smoothUnit(float value) {
  return value * value * (3.0 - 2.0 * value);
}
