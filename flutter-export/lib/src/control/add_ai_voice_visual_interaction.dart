import '../model/add_ai_voice_visual_models.dart';

class AddAiVoiceVisualInteractionModel {
  AddAiVoiceVisualInteractionModel(AddAiVoiceVisualMode initialMode)
    : _hostMode = initialMode;

  AddAiVoiceVisualMode _hostMode;
  AddAiVoiceVisualMode? _transientMode;
  bool _pressed = false;

  AddAiVoiceVisualMode get hostMode => _hostMode;
  AddAiVoiceVisualMode get currentMode => _transientMode ?? _hostMode;
  bool get pressed => _pressed;
  bool get ownsInteraction => _transientMode != null;

  bool syncHostMode(AddAiVoiceVisualMode mode) {
    if (_hostMode == mode) {
      return false;
    }
    _hostMode = mode;
    if (_transientMode != null) {
      _transientMode = null;
      _pressed = false;
      return true;
    }
    return false;
  }

  bool pointerDown() {
    if (_pressed) {
      return false;
    }
    _pressed = true;
    _transientMode = AddAiVoiceVisualMode.holding;
    return true;
  }

  bool holdThresholdReached() {
    if (!_pressed || currentMode != AddAiVoiceVisualMode.holding) {
      return false;
    }
    _transientMode = AddAiVoiceVisualMode.listening;
    return true;
  }

  bool pointerUp() {
    if (!_pressed) {
      return false;
    }
    _pressed = false;
    if (currentMode == AddAiVoiceVisualMode.listening) {
      _transientMode = AddAiVoiceVisualMode.recognizing;
      return true;
    }
    if (currentMode == AddAiVoiceVisualMode.holding) {
      _transientMode = null;
      return true;
    }
    return true;
  }

  bool recognitionSucceeded() {
    if (currentMode != AddAiVoiceVisualMode.recognizing) {
      return false;
    }
    _transientMode = AddAiVoiceVisualMode.success;
    return true;
  }

  bool recognitionFailed() {
    if (currentMode != AddAiVoiceVisualMode.recognizing) {
      return false;
    }
    _transientMode = AddAiVoiceVisualMode.failed;
    return true;
  }

  bool cancel() {
    _pressed = false;
    if (currentMode == AddAiVoiceVisualMode.cancelled) {
      return false;
    }
    _transientMode = AddAiVoiceVisualMode.cancelled;
    return true;
  }

  bool settle() {
    _pressed = false;
    if (_transientMode == null) {
      return false;
    }
    _transientMode = null;
    return true;
  }
}
