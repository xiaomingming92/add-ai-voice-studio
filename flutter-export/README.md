# Add AI Voice Visual

Native Flutter FragmentProgram component exported by
`add-ai-voice-visual-studio`.

This package follows the Flutter `3.50.1` / Dart `3.14.0` baseline and uses
`material_ui` for the example surface.

```dart
AddAiVoiceVisual(
  mode: AddAiVoiceVisualMode.listening,
  theme: AddAiVoiceVisualTheme.dark,
  level: microphoneLevel,
  size: 132,
  interactive: true,
  recognitionResult: AddAiVoiceVisualRecognitionResult.failure,
)
```

The exported package keeps all seven product states, dark/light themes, eight RGB
slots and eight independent alphas, dynamic level, gesture timing, success/failure
branches, and the same damped animation policy used by Studio. Flutter uses one
FragmentProgram pass folded from the same Studio GLSL functions. The optional
entity renders its body, glass, wave and recognizing-dot effects without
sampling or depending on the host page. Pass topology differs, but the effect
functions, state mapping, palette order, contour, strand and recognizing-dot
semantics stay aligned.

`mode` is the host-owned state. Interactive gestures create transient states and
return to the host mode after settling. `onModeChanged` reports every transient
state so host applications can mirror status text or analytics.

```bash
cd example
fvm flutter pub get
fvm flutter test
```
