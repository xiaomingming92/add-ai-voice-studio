import { reaction, type IReactionDisposer } from "mobx";

import type {
  AppThemeSnapshot,
  OrbThemeSnapshot,
} from "@/app/types";
import type { PreviewSurfacePort } from "@/core/effect-workflow/types";
import { updateCompatibilityTheme } from "@/engine/compat";
import type { ThemeStore } from "@/theme/theme-store";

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
  private latest: OrbThemeSnapshot | null = null;

  constructor(private readonly surface: PreviewSurfacePort) {}

  apply(snapshot: OrbThemeSnapshot) {
    this.latest = snapshot;
    updateCompatibilityTheme({
      theme: snapshot.mode,
      themeValue: snapshot.themeValue,
      palette: snapshot.palette,
      backgroundUrl: snapshot.backgroundUrl,
    });
    this.surface.setBackground(snapshot.backgroundUrl);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("voice-orb-theme-change", {
          detail: { theme: snapshot.mode, paletteId: snapshot.paletteId },
        }),
      );
    }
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
