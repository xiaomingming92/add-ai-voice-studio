import { useState } from "react";
import { observer } from "mobx-react-lite";

import type { ExportSnapshot } from "./types";
import { exportFlutter, exportWeb } from "../export/exporter";
import { DevPanel } from "../features/devtools/components/DevPanel";
import { AppHeader } from "../features/home/components/AppHeader";
import { HomeSummary } from "../features/home/components/HomeSummary";
import { BottomNavigation } from "../features/navigation/components/BottomNavigation";
import { TaskDraftSheet } from "../features/task-draft/components/TaskDraftSheet";
import { VoiceStage } from "../features/voice/components/VoiceStage";
import type { ThemeStore } from "../theme/theme-store";
import { useVoicePrototype } from "./useVoicePrototype";

interface AppProps {
  themeStore: ThemeStore;
}

export const App = observer(function App({ themeStore }: AppProps) {
  const app = useVoicePrototype(themeStore);
  const [devCollapsed, setDevCollapsed] = useState(false);
  const stateHint = app.errorDetail ?? app.copy.hint;
  const snapshot: ExportSnapshot = {
    params: app.params,
    palette: themeStore.palette,
    theme: themeStore.orbMode,
  };

  return (
    <div
      className={`app-layout${window.VOICE_DEV ? " has-dev-workspace" : ""}${
        devCollapsed ? " is-dev-collapsed" : ""
      }`}
    >
      <main className="device" aria-label="智慧农机任务语音入口原型">
        <VoiceStage
          canvasRef={app.canvasRef}
          mode={app.mode}
          pressing={app.pressing}
          title={app.copy.title}
          hint={stateHint}
          liveStatus={app.copy.live}
          onPointerDown={app.onPointerDown}
        />
        <AppHeader
          theme={themeStore.appMode}
          onToggleTheme={() =>
            themeStore.setLinkedMode(
              themeStore.appMode === "light" ? "dark" : "light",
            )
          }
        />
        <HomeSummary />
        <BottomNavigation />
        <TaskDraftSheet
          open={app.sheetOpen}
          onClose={app.closeTaskSheet}
          onSave={() => {
            app.closeTaskSheet();
            app.showToast("草稿已保存");
          }}
          onConfirm={() => {
            app.closeTaskSheet();
            app.showToast("演示任务已确认；未连接真实设备");
          }}
        />
        <p className="sr-only" aria-live="polite">
          {app.copy.live}
        </p>
        <div
          id="voice-toast"
          className={`voice-toast${app.toast ? " is-visible" : ""}`}
          role="status"
          aria-live="polite"
        >
          {app.toast}
        </div>
        {app.webglError ? (
          <span className="sr-only">{app.webglError}</span>
        ) : null}
      </main>

      {window.VOICE_DEV ? (
        <DevPanel
          groups={window.VOICE_PARAM_GROUPS}
          params={app.params}
          palette={themeStore.palette}
          hasColorOverrides={themeStore.hasCustomColorOverrides}
          theme={themeStore.appMode}
          mode={app.mode}
          collapsed={devCollapsed}
          onParamChange={app.updateParam}
          onResetParams={app.resetParams}
          onModeChange={app.forceMode}
          onThemeChange={(mode) => themeStore.setLinkedMode(mode)}
          onPaletteChange={(paletteId) => themeStore.setPalette(paletteId)}
          onPaletteColor={(index, hex) =>
            themeStore.setOrbColor(index, hex)
          }
          onClearPaletteOverrides={() => themeStore.clearCustomColors()}
          onToggleCollapsed={() => setDevCollapsed((value) => !value)}
          onApplyParamPatch={app.applyParamPatch}
          onExportWeb={() => exportWeb(snapshot)}
          onExportFlutter={() => exportFlutter(snapshot)}
        />
      ) : null}
    </div>
  );
});
