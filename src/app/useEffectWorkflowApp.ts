import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  Nullable,
  ParameterResetScope,
  VoiceMode,
  VoiceModeCopy,
  VoiceParams,
  VoiceTheme,
} from "@/app/types";
import {
  applyPresetCommand,
  type ApplyPresetResult,
} from "@/features/voice/orb-param-presets";
import { updateCompatibilityParameters } from "@/engine/compat";
import type {
  ActiveEffectPluginAdapter,
  PluginBundle,
  PresetCommandIntent,
} from "@/plugins/contracts";
import type {
  EffectRuntimeSnapshot,
  RuntimeCommand,
} from "@/core/effect-workflow/types";
import type { ParameterValue } from "@/core/parameters/types";
import type { ThemeStore } from "@/theme/theme-store";
import {
  DomAppThemePort,
  ThemeBridge,
  WebglOrbThemePort,
} from "@/theme/theme-bridge";

function initialParameters(bundle: PluginBundle): VoiceParams {
  return Object.fromEntries(
    bundle.parameters.map((parameter) => [
      parameter.key,
      parameter.defaultValue,
    ]),
  );
}

function parameterValues(
  bundle: PluginBundle,
  params: VoiceParams,
): Readonly<Record<string, ParameterValue>> {
  return Object.freeze(
    Object.fromEntries(
      bundle.parameters.map((parameter) => [
          parameter.key,
          {
            kind: parameter.kind,
            value:
              params[parameter.key] ?? parameter.defaultValue,
          },
        ]),
    ),
  );
}

function numberParameter(
  params: VoiceParams,
  key: string,
  fallback: number,
): number {
  const value = params[key];
  return typeof value === "number" ? value : fallback;
}

function numericParameters(
  bundle: PluginBundle,
  params: VoiceParams,
): Readonly<Record<string, number>> {
  return Object.fromEntries(
    bundle.parameters.flatMap((parameter) => {
      const value = params[parameter.key];
      return typeof value === "number" ? [[parameter.key, value]] : [];
    }),
  );
}

export function useEffectWorkflowApp(
  themeStore: ThemeStore,
  bundle: PluginBundle,
  adapter: ActiveEffectPluginAdapter,
  previewSurfaceKey: string,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetOpenRef = useRef(false);
  const activePointerRef = useRef<Nullable<number>>(null);
  const holdTimerRef = useRef<number>(0);
  const recognizingTimerRef = useRef<number>(0);
  const successTimerRef = useRef<number>(0);
  const errorTimerRef = useRef<number>(0);
  const cancelTimerRef = useRef<number>(0);
  const toastTimerRef = useRef<number>(0);

  const [mode, setMode] = useState<VoiceMode>(
    adapter.runtime.current().stateId,
  );
  const [params, setParams] = useState<VoiceParams>(() =>
    initialParameters(bundle),
  );
  const modeRef = useRef(mode);
  const paramsRef = useRef(params);
  const [pressing, setPressing] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [errorDetail, setErrorDetail] = useState<Nullable<string>>(null);
  const [webglError, setWebglError] = useState<Nullable<string>>(null);

  const timing = useMemo(
    () => adapter.interactions.timings(),
    [adapter],
  );

  const clearInteractionTimers = useCallback(() => {
    window.clearTimeout(holdTimerRef.current);
    window.clearTimeout(recognizingTimerRef.current);
    window.clearTimeout(successTimerRef.current);
    window.clearTimeout(errorTimerRef.current);
    window.clearTimeout(cancelTimerRef.current);
  }, []);

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 1900);
  }, []);

  const renderSnapshot = useCallback(
    (snapshot: EffectRuntimeSnapshot) => {
      try {
        adapter.renderer.render(adapter.runtime.project(snapshot));
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "UNKNOWN_RENDER_FRAME";
        setWebglError(message);
      }
    },
    [adapter],
  );

  const applyRuntimeCommand = useCallback(
    (command: RuntimeCommand): EffectRuntimeSnapshot => {
      const next = adapter.runtime.dispatch(command, {
        parameters: parameterValues(bundle, paramsRef.current),
        audio: adapter.renderer.sampleAudio(),
        elapsedMs: performance.now(),
      });
      const nextMode = next.stateId;
      modeRef.current = nextMode;
      setMode(nextMode);
      renderSnapshot(next);
      return next;
    },
    [adapter, bundle, renderSnapshot],
  );

  const resetToIdle = useCallback(() => {
    clearInteractionTimers();
    adapter.renderer.stopAudio();
    activePointerRef.current = null;
    adapter.renderer.setPressed(false);
    setPressing(false);
    setErrorDetail(null);
    applyRuntimeCommand({ type: "reset" });
  }, [adapter.renderer, applyRuntimeCommand, clearInteractionTimers]);

  const showError = useCallback(
    (message?: string) => {
      clearInteractionTimers();
      adapter.renderer.stopAudio();
      adapter.renderer.setPressed(false);
      setErrorDetail(message ?? null);
      applyRuntimeCommand({
        type: "force-state",
        stateId: "failed",
      });
      errorTimerRef.current = window.setTimeout(() => {
        if (modeRef.current !== "failed") {
          return;
        }
        applyRuntimeCommand({ type: "reset" });
        setErrorDetail(null);
      }, numberParameter(paramsRef.current, timing.failureMsParameterKey, 1800));
    },
    [
      adapter,
      applyRuntimeCommand,
      clearInteractionTimers,
      timing.failureMsParameterKey,
    ],
  );

  const cancelActiveGesture = useCallback(() => {
    if (
      modeRef.current === "holding" ||
      modeRef.current === "listening" ||
      modeRef.current === "recognizing"
    ) {
      adapter.renderer.stopAudio();
      adapter.renderer.setPressed(false);
      applyRuntimeCommand(adapter.interactions.commandFor("cancel"));
      showToast("语音输入已取消");
      cancelTimerRef.current = window.setTimeout(() => {
        if (modeRef.current !== "cancelled") {
          return;
        }
        applyRuntimeCommand({ type: "reset" });
        setPressing(false);
      }, numberParameter(paramsRef.current, timing.cancelledMsParameterKey, 600));
    }
    activePointerRef.current = null;
  }, [
    adapter,
    applyRuntimeCommand,
    showToast,
    timing.cancelledMsParameterKey,
  ]);

  const beginListening = useCallback(() => {
    if (modeRef.current !== "holding" || sheetOpenRef.current) {
      return;
    }
    applyRuntimeCommand(
      adapter.interactions.commandFor("hold-threshold"),
    );
    adapter.renderer.setPressed(true);
    void adapter.renderer
      .startAudio()
      .catch(() => showError("麦克风不可用，无法开始聆听"));
  }, [adapter, applyRuntimeCommand, showError]);

  const openTaskSheet = useCallback(() => {
    sheetOpenRef.current = true;
    setSheetOpen(true);
  }, []);

  const closeTaskSheet = useCallback(() => {
    sheetOpenRef.current = false;
    setSheetOpen(false);
  }, []);

  const finishListening = useCallback(() => {
    if (modeRef.current !== "listening") {
      return;
    }
    clearInteractionTimers();
    adapter.renderer.stopAudio();
    adapter.renderer.setPressed(false);
    applyRuntimeCommand(adapter.interactions.commandFor("release"));
    recognizingTimerRef.current = window.setTimeout(() => {
      if (modeRef.current !== "recognizing") {
        return;
      }
      applyRuntimeCommand(adapter.interactions.commandFor("success"));
      successTimerRef.current = window.setTimeout(() => {
        if (modeRef.current !== "success") {
          return;
        }
        applyRuntimeCommand({ type: "reset" });
        openTaskSheet();
        showToast("识别结果已装订到任务草稿");
      }, numberParameter(paramsRef.current, timing.successMsParameterKey, 900));
    }, numberParameter(paramsRef.current, timing.recognizingMsParameterKey, 1000));
  }, [
    adapter,
    applyRuntimeCommand,
    clearInteractionTimers,
    openTaskSheet,
    showToast,
    timing.recognizingMsParameterKey,
    timing.successMsParameterKey,
  ]);

  const updateParams = useCallback((next: VoiceParams) => {
    paramsRef.current = next;
    setParams(next);
    updateCompatibilityParameters(numericParameters(bundle, next));
    renderSnapshot(adapter.runtime.current());
    window.dispatchEvent(
      new CustomEvent("voice-params-change", { detail: { key: "batch" } }),
    );
  }, [adapter, bundle, renderSnapshot]);

  const updateParam = useCallback(
    (key: string, value: VoiceParams[string]) => {
      if (!bundle.parameters.some((parameter) => parameter.key === key)) {
        return;
      }
      updateParams({ ...paramsRef.current, [key]: value });
    },
    [bundle.parameters, updateParams],
  );

  const applyPresetCommandCallback = useCallback(
    (intent: PresetCommandIntent): ApplyPresetResult => {
      const knownKeys = new Set(
        bundle.parameters.map((parameter) => parameter.key),
      );
      const result = applyPresetCommand(
        paramsRef.current,
        intent,
        knownKeys,
      );
      if (!result.ok) {
        return result;
      }
      updateParams(result.values);
      window.dispatchEvent(
        new CustomEvent("voice-params-change", {
          detail: { key: "preset" },
        }),
      );
      return result;
    },
    [bundle.parameters, updateParams],
  );

  const resetParams = useCallback(
    (scope: ParameterResetScope = "all") => {
      const targetGroupId =
        scope === "all" ? null : scope.slice("group:".length);
      const resetKeys = new Set(
        bundle.parameters
          .filter(
            (parameter) =>
              targetGroupId === null ||
              parameter.groupId === targetGroupId,
          )
          .map((parameter) => parameter.key),
      );
      const defaults = initialParameters(bundle);
      const next = { ...paramsRef.current };
      for (const key of resetKeys) {
        next[key] = defaults[key] ?? next[key];
      }
      updateParams(next);
      window.dispatchEvent(
        new CustomEvent("voice-params-change", {
          detail: { key: "reset", scope },
        }),
      );
    },
    [bundle, updateParams],
  );

  const forceMode = useCallback(
    (nextMode: VoiceMode) => {
      clearInteractionTimers();
      adapter.renderer.stopAudio();
      adapter.renderer.setPressed(false);
      setPressing(false);
      setErrorDetail(null);
      if (nextMode === "idle") {
        resetToIdle();
        return;
      }
      applyRuntimeCommand({ type: "force-state", stateId: nextMode });
    },
    [adapter.renderer, applyRuntimeCommand, clearInteractionTimers, resetToIdle],
  );

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (sheetOpenRef.current || activePointerRef.current !== null) {
        return;
      }
      event.preventDefault();
      activePointerRef.current = event.pointerId;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setPressing(true);
      applyRuntimeCommand(
        adapter.interactions.commandFor("pointer-down"),
      );
      holdTimerRef.current = window.setTimeout(
        beginListening,
        numberParameter(paramsRef.current, timing.holdMsParameterKey, 300),
      );
    },
    [
      adapter,
      applyRuntimeCommand,
      beginListening,
      timing.holdMsParameterKey,
    ],
  );

  const onPointerUp = useCallback(
    (event: PointerEvent) => {
      if (activePointerRef.current !== event.pointerId) {
        return;
      }
      event.preventDefault();
      window.clearTimeout(holdTimerRef.current);
      setPressing(false);
      if (modeRef.current === "listening") {
        finishListening();
      } else if (modeRef.current === "holding") {
        applyRuntimeCommand(adapter.interactions.commandFor("release"));
        showToast("请长按语音入口后再说话");
      }
      activePointerRef.current = null;
    },
    [adapter, applyRuntimeCommand, finishListening, showToast],
  );

  const onPointerCancel = useCallback(
    (event: PointerEvent) => {
      if (activePointerRef.current !== event.pointerId) {
        return;
      }
      setPressing(false);
      cancelActiveGesture();
    },
    [cancelActiveGesture],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const orbThemePort = new WebglOrbThemePort(adapter.renderer);
    const themeBridge = new ThemeBridge(
      themeStore,
      new DomAppThemePort(),
      orbThemePort,
    );
    themeBridge.start();
    let cancelled = false;
    void adapter.renderer
      .attach(canvas)
      .then(() => {
        if (!cancelled) {
          renderSnapshot(adapter.runtime.current());
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        const message =
          error instanceof Error ? error.message : "当前浏览器无法启用 WebGL2";
        canvas.dataset.rendererState = "error";
        setWebglError(message);
        showError("当前浏览器无法启用 WebGL2");
      });
    return () => {
      cancelled = true;
      themeBridge.dispose();
      adapter.renderer.detach();
    };
  }, [
    adapter,
    previewSurfaceKey,
    renderSnapshot,
    showError,
    themeStore,
  ]);

  useEffect(() => {
    document.body.dataset.voiceMode = mode;
    window.dispatchEvent(
      new CustomEvent("voice-mode-change", { detail: { mode } }),
    );
  }, [mode]);

  useEffect(() => {
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
    };
  }, [onPointerCancel, onPointerUp]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && sheetOpenRef.current) {
        closeTaskSheet();
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelActiveGesture();
        adapter.renderer.stopAudio();
      }
    };
    const onPageHide = () => adapter.renderer.stopAudio();
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      clearInteractionTimers();
      window.clearTimeout(toastTimerRef.current);
    };
  }, [
    adapter.renderer,
    cancelActiveGesture,
    clearInteractionTimers,
    closeTaskSheet,
  ]);

  useEffect(() => {
    const api = {
      forceMode,
      showError,
      openTaskSheet,
      closeTaskSheet,
      setTheme: (theme: VoiceTheme) => themeStore.setLinkedMode(theme),
      setPalette: (paletteId: string) => themeStore.setPalette(paletteId),
      setPaletteColor: (index: number, hex: string) =>
        themeStore.setOrbColor(index, hex),
      getTheme: () => themeStore.appMode,
      getPalette: () => themeStore.palette,
    };
    window.VOICE_APP = api;
    return () => {
      if (window.VOICE_APP === api) {
        delete window.VOICE_APP;
      }
    };
  }, [
    closeTaskSheet,
    forceMode,
    openTaskSheet,
    showError,
    themeStore,
  ]);

  const copy: VoiceModeCopy = adapter.interactions.copyFor(mode);

  return {
    canvasRef,
    mode,
    params,
    pressing,
    sheetOpen,
    toast,
    copy,
    errorDetail,
    webglError,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    forceMode,
    showError,
    resetToIdle,
    openTaskSheet,
    closeTaskSheet,
    showToast,
    updateParam,
    applyPresetCommand: applyPresetCommandCallback,
    resetParams,
  };
}
