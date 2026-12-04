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
)
```

The exported package keeps the four product states, black/white themes, eight-color
palette contract, dynamic level, and organic near-circle geometry. The Web export
retains the multi-pass WebGL glass renderer; this Flutter package is a single-pass
native adaptation, so the result is close but not pixel-identical.

```bash
cd example
fvm flutter pub get
fvm flutter build web --release
```

The Flutter Web output is `example/build/web/`.
