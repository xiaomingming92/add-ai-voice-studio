import { useCallback, useEffect, useRef, useState } from "react";

import type {
  Nullable,
  ParameterResetScope,
  VoiceMode,
  VoiceModeCopy,
  VoiceOrbAudioMeterApi,
  VoiceOrbRendererApi,
  VoiceOrbStateApi,
  VoiceParams,
  VoiceTheme,
} from "./types";
import { getParameterResetKeys } from "../features/devtools/parameter-reset";
import {
  DomAppThemePort,
  ThemeBridge,
  WebglOrbThemePort,
} from "../theme/theme-bridge";
import type { ThemeStore } from "../theme/theme-store";

const COPY: Record<VoiceMode, VoiceModeCopy> = {
  idle: {
    title: "按住说话",
    hint: "语音仅生成任务草稿，确认后才下发",
    live: "语音入口待机",
  },
  listening: {
    title: "正在聆听",
    hint: "松开后开始理解任务",
    live: "正在聆听，松开结束",
  },
  thinking: {
    title: "正在理解",
    hint: "正在提取田块、路线与监测参数",
    live: "正在理解语音",
  },
  error: {
    title: "没有听清",
    hint: "请重新长按，再说一次巡检任务",
    live: "识别失败，可以重新尝试",
  },
};

export function useVoicePrototype(themeStore: ThemeStore) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Nullable<VoiceOrbRendererApi>>(null);
  const stateRef = useRef<Nullable<VoiceOrbStateApi>>(null);
  const meterRef = useRef<Nullable<VoiceOrbAudioMeterApi>>(null);
  const modeRef = useRef<VoiceMode>("idle");
  const sheetOpenRef = useRef(false);
  const paramsRef = useRef<VoiceParams>(window.VOICE_PARAMS);
  const activePointerRef = useRef<Nullable<number>>(null);
  const holdTimerRef = useRef<number>(0);
  const thinkingTimerRef = useRef<number>(0);
  const errorTimerRef = useRef<number>(0);
  const toastTimerRef = useRef<number>(0);
  const longPressReachedRef = useRef(false);
  const frameRef = useRef<number>(0);

  const [mode, setMode] = useState<VoiceMode>("idle");
  const [params, setParams] = useState<VoiceParams>({ ...window.VOICE_PARAMS });
  const [pressing, setPressing] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [errorDetail, setErrorDetail] = useState<Nullable<string>>(null);
  const [webglError, setWebglError] = useState<Nullable<string>>(null);

  const clearInteractionTimers = useCallback(() => {
    window.clearTimeout(holdTimerRef.current);
    window.clearTimeout(thinkingTimerRef.current);
    window.clearTimeout(errorTimerRef.current);
  }, []);

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 1900);
  }, []);

  const moveTo = useCallback((nextMode: VoiceMode, force = false) => {
    const machine = stateRef.current;
    if (!machine) {
      return false;
    }
    const changed = force ? machine.force(nextMode) : machine.select(nextMode);
    if (changed || force) {
      modeRef.current = nextMode;
      setMode(nextMode);
    }
    return changed;
  }, []);

  const resetToIdle = useCallback(() => {
    clearInteractionTimers();
    meterRef.current?.stop();
    activePointerRef.current = null;
    longPressReachedRef.current = false;
    stateRef.current?.setPressed(false);
    modeRef.current = "idle";
    setMode("idle");
    setPressing(false);
    setErrorDetail(null);
    stateRef.current?.force("idle");
  }, [clearInteractionTimers]);

  const openTaskSheet = useCallback(() => {
    sheetOpenRef.current = true;
    setSheetOpen(true);
  }, []);

  const closeTaskSheet = useCallback(() => {
    sheetOpenRef.current = false;
    setSheetOpen(false);
  }, []);

  const beginListening = useCallback(() => {
    if (modeRef.current !== "idle" || sheetOpenRef.current) {
      return;
    }
    clearInteractionTimers();
    longPressReachedRef.current = true;
    setErrorDetail(null);
    moveTo("listening");
    stateRef.current?.setPressed(true);
    void meterRef.current?.start();
  }, [clearInteractionTimers, moveTo]);

  const finishListening = useCallback(() => {
    if (modeRef.current !== "listening") {
      return;
    }
    clearInteractionTimers();
    meterRef.current?.stop();
    stateRef.current?.setPressed(false);
    moveTo("thinking");
    thinkingTimerRef.current = window.setTimeout(() => {
      if (modeRef.current !== "thinking") {
        return;
      }
      modeRef.current = "idle";
      stateRef.current?.force("idle");
      setMode("idle");
      openTaskSheet();
      showToast("识别结果已装订到任务草稿");
    }, paramsRef.current.thinkingMs ?? 1000);
  }, [clearInteractionTimers, moveTo, openTaskSheet, showToast]);

  const showError = useCallback(
    (message?: string) => {
      clearInteractionTimers();
      meterRef.current?.stop();
      stateRef.current?.setPressed(false);
      setErrorDetail(message ?? null);
      moveTo("error", true);
      errorTimerRef.current = window.setTimeout(() => {
        if (modeRef.current !== "error") {
          return;
        }
        modeRef.current = "idle";
        stateRef.current?.force("idle");
        setMode("idle");
        setErrorDetail(null);
      }, paramsRef.current.errorMs ?? 1800);
    },
    [clearInteractionTimers, moveTo],
  );

  const cancelActiveGesture = useCallback(() => {
    if (modeRef.current === "listening") {
      resetToIdle();
      showToast("语音输入已取消");
    }
    activePointerRef.current = null;
    longPressReachedRef.current = false;
  }, [resetToIdle, showToast]);

  const updateParam = useCallback((key: string, value: number) => {
    window.VOICE_PARAMS[key] = value;
    paramsRef.current = window.VOICE_PARAMS;
    setParams({ ...window.VOICE_PARAMS });
    window.dispatchEvent(
      new CustomEvent("voice-params-change", { detail: { key } }),
    );
  }, []);

  const applyParamPatch = useCallback((patch: Partial<VoiceParams>) => {
    Object.assign(window.VOICE_PARAMS, patch);
    paramsRef.current = window.VOICE_PARAMS;
    setParams({ ...window.VOICE_PARAMS });
    window.dispatchEvent(
      new CustomEvent("voice-params-change", { detail: { key: "preset" } }),
    );
  }, []);

  const resetParams = useCallback((scope: ParameterResetScope = "all") => {
    const resetKeys = new Set(
      getParameterResetKeys(window.VOICE_PARAM_GROUPS, scope),
    );
    for (const group of window.VOICE_PARAM_GROUPS) {
      for (const item of group.items) {
        if (resetKeys.has(item.key)) {
          window.VOICE_PARAMS[item.key] = item.def;
        }
      }
    }
    paramsRef.current = window.VOICE_PARAMS;
    setParams({ ...window.VOICE_PARAMS });
    window.dispatchEvent(
      new CustomEvent("voice-params-change", {
        detail: { key: "reset", scope },
      }),
    );
  }, []);

  const forceMode = useCallback(
    (nextMode: VoiceMode) => {
      clearInteractionTimers();
      meterRef.current?.stop();
      stateRef.current?.setPressed(false);
      setPressing(false);
      setErrorDetail(null);
      if (nextMode === "idle") {
        resetToIdle();
        return;
      }
      moveTo(nextMode, true);
    },
    [clearInteractionTimers, moveTo, resetToIdle],
  );

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (sheetOpenRef.current || activePointerRef.current !== null) {
        return;
      }
      event.preventDefault();
      activePointerRef.current = event.pointerId;
      longPressReachedRef.current = false;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setPressing(true);
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = window.setTimeout(
        beginListening,
        paramsRef.current.holdMs ?? 300,
      );
    },
    [beginListening],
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
      } else if (
        !longPressReachedRef.current &&
        modeRef.current === "idle"
      ) {
        showToast("请长按语音入口后再说话");
      }
      activePointerRef.current = null;
      longPressReachedRef.current = false;
    },
    [finishListening, showToast],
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
    canvas.dataset.rendererState = "initializing";
    const renderer = new window.VoiceOrbRenderer(canvas);
    const machine = new window.VoiceOrbState();
    const meter = new window.VoiceOrbAudioMeter();
    const orbThemePort = new WebglOrbThemePort();
    const themeBridge = new ThemeBridge(
      themeStore,
      new DomAppThemePort(),
      orbThemePort,
    );
    themeBridge.start();
    rendererRef.current = renderer;
    stateRef.current = machine;
    meterRef.current = meter;
    let cancelled = false;
    let lastFrame = performance.now();
    const startedAt = performance.now();

    const frame = () => {
      if (cancelled) {
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const audio = meter.sample();
      const channels = machine.step(dt, audio);
      channels.audio = audio;
      renderer.setFrame(channels, (now - startedAt) / 1000);
      renderer.render();
      frameRef.current = requestAnimationFrame(frame);
    };

    void renderer
      .init()
      .then(() => {
        if (cancelled) {
          return;
        }
        orbThemePort.attachRenderer(renderer);
        canvas.dataset.rendererState = "ready";
        frame();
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
      delete canvas.dataset.rendererState;
      themeBridge.dispose();
      cancelAnimationFrame(frameRef.current);
      meter.stop();
    };
  }, [showError, themeStore]);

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
        meterRef.current?.stop();
      }
    };
    const onPageHide = () => meterRef.current?.stop();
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
  }, [cancelActiveGesture, clearInteractionTimers, closeTaskSheet]);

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

  const copy = COPY[mode];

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
    applyParamPatch,
    resetParams,
  };
}
