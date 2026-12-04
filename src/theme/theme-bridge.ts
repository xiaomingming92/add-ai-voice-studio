import { reaction, type IReactionDisposer } from "mobx";

import type {
  AppThemeSnapshot,
  OrbThemeSnapshot,
  VoiceOrbRendererApi,
} from "../app/types";
import type { ThemeStore } from "./theme-store";

export interface AppThemePort {
  apply(snapshot: AppThemeSnapshot): void;
}

export interface OrbThemePort {
  apply(snapshot: OrbThemeSnapshot): void;
}

export class DomAppThemePort implements AppThemePort {
  apply(snapshot: AppThemeSnapshot) {
    document.documentElement.dataset.theme = snapshot.mode;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", snapshot.mode === "light" ? "#edf1e8" : "#0b1410");
    window.dispatchEvent(
      new CustomEvent("voice-theme-change", {
        detail: { theme: snapshot.mode },
      }),
    );
  }
}

export class WebglOrbThemePort implements OrbThemePort {
  private renderer: VoiceOrbRendererApi | null = null;
  private latest: OrbThemeSnapshot | null = null;

  attachRenderer(renderer: VoiceOrbRendererApi) {
    this.renderer = renderer;
    if (this.latest) {
      this.apply(this.latest);
    }
  }

  apply(snapshot: OrbThemeSnapshot) {
    this.latest = snapshot;
    window.VOICE_THEME_VALUE = snapshot.themeValue;
    window.VOICE_CURRENT_PALETTE = snapshot.palette;
    this.renderer?.setBackground(snapshot.backgroundUrl);
    window.dispatchEvent(
      new CustomEvent("voice-orb-theme-change", {
        detail: { theme: snapshot.mode, paletteId: snapshot.paletteId },
      }),
    );
  }
}

export class ThemeBridge {
  private disposers: IReactionDisposer[] = [];
  private started = false;

  constructor(
    private readonly store: ThemeStore,
    private readonly appPort: AppThemePort,
    private readonly orbPort: OrbThemePort,
  ) {}

  start() {
    if (this.started) {
      return;
    }
    this.started = true;
    this.disposers.push(
      reaction(
        () => this.store.appTheme,
        (snapshot) => this.appPort.apply(snapshot),
        { fireImmediately: true },
      ),
      reaction(
        () => this.store.orbTheme,
        (snapshot) => this.orbPort.apply(snapshot),
        { fireImmediately: true },
      ),
    );
  }

  dispose() {
    this.disposers.forEach((dispose) => dispose());
    this.disposers = [];
    this.started = false;
  }
}
