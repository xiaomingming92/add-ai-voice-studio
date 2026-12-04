import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { observer } from "mobx-react-lite";

import type {
  ExportTarget,
  ColorSourceId,
  Nullable,
  VoiceParamGroup,
  VoicePalette,
} from "@/app/types";
import { DevPanel } from "@/features/devtools/components/DevPanel";
import { PalettePipelineManager } from "@/features/devtools/components/color/PalettePipelineManager";
import { PaletteSchemeLibrary } from "@/features/devtools/components/color/PaletteSchemeLibrary";
import { AppHeader } from "@/features/home/components/AppHeader";
import { HomeSummary } from "@/features/home/components/HomeSummary";
import { BottomNavigation } from "@/features/navigation/components/BottomNavigation";
import { TaskDraftSheet } from "@/features/task-draft/components/TaskDraftSheet";
import { VoiceStage } from "@/features/voice/components/VoiceStage";
import { PalettePipelineStore } from "@/color-pipeline/palette-pipeline-store";
import { PaletteSchemeStore } from "@/color-pipeline/palette-scheme-store";
import { useEffectWorkflowApp } from "@/app/useEffectWorkflowApp";
import { buildWorkspaceViewFromSchema } from "@/core/effect-workflow/workspace-view";
import { InMemoryAcceptedArtifactStore } from "@/core/effect-workflow/artifact";
import { PresetActions } from "@/features/devtools/preset-actions";
import type {
  AcceptedArtifactRevision,
  EffectPresetArtifact,
} from "@/core/effect-workflow/types";
import type { StudioComposition } from "@/plugins/composition";
import type { ThemeStore } from "@/theme/theme-store";
import { availableExportTargets, executeExport } from "@/export/exporter";
import {
  INITIAL_EXPORT_SESSION,
  reduceExportSession,
} from "@/export/export-session";
import { createParameterEditorRegistry } from "@/features/devtools/parameter-editors";
import {
  PREVIEW_DEVICES,
  PreviewDeviceFrame,
  type PreviewDevice,
} from "@/app/preview/PreviewDeviceFrame";
import { buildDeviceAiVisualEntityStyle } from "@/app/preview/ai-visual-entity-dom-layout";

export interface AppShellProps {
  themeStore: ThemeStore;
  composition: StudioComposition;
}

function deviceZoom(device: PreviewDevice) {
  const workspaceWidth =
    window.VOICE_DEV && window.innerWidth >= 900
      ? Math.min(669, window.innerWidth)
      : 0;
  return Math.min(
    1,
    (window.innerWidth - workspaceWidth - 24) / device.frameWidth,
    (window.innerHeight - 24) / device.frameHeight,
  );
}

function parameterGroups(
  composition: StudioComposition,
): VoiceParamGroup[] {
  return composition.bundle.parameterGroups
    .slice()
    .sort((left, right) => left.order - right.order)
    .map((group) => ({
      id: group.id,
      title:
        composition.labels[group.titleKey] ?? group.titleKey,
      items: group.parameterKeys.flatMap((key) => {
        const parameter = composition.bundle.parameters.find(
          (candidate) => candidate.key === key,
        );
        if (
          parameter?.kind !== "number" ||
          typeof parameter.defaultValue !== "number"
        ) {
          return [];
        }
        return [{
          key,
          label:
            composition.labels[parameter.labelKey] ?? parameter.labelKey,
          min: Number(parameter.constraints?.min ?? 0),
          max: Number(parameter.constraints?.max ?? 1),
          step: Number(parameter.constraints?.step ?? 0.01),
          def: parameter.defaultValue,
        }];
      }),
    }));
}

const AppShellObserver = observer(function AppShell({
  themeStore,
  composition,
}: AppShellProps) {
  const { bundle, activeAdapter, labels, visualPolicy } = composition;
  const [selectedDeviceName, setSelectedDeviceName] =
    useState<PreviewDevice["device"]>("iPhone 17");
  const app = useEffectWorkflowApp(
    themeStore,
    bundle,
    activeAdapter,
    selectedDeviceName,
  );
  const deviceAiVisualEntity = useMemo(() => buildDeviceAiVisualEntityStyle(app.params), [app.params]);
  const { closeTaskSheet, showToast } = app;
  const [palettePipeline] = useState(
    () => new PalettePipelineStore(themeStore),
  );
  const [paletteSchemeStore] = useState(
    () => new PaletteSchemeStore(themeStore),
  );
  const [devCollapsed, setDevCollapsed] = useState(false);
  const [acceptedArtifact, setAcceptedArtifact] =
    useState<Nullable<AcceptedArtifactRevision<VoicePalette>>>(null);
  const [exportSession, setExportSession] = useState(INITIAL_EXPORT_SESSION);
  const [artifactStore] = useState(
    () => new InMemoryAcceptedArtifactStore<VoicePalette>(),
  );
  const [presetActions] = useState(
    () => new PresetActions<VoicePalette>(artifactStore),
  );
  const [parameterEditors] = useState(
    createParameterEditorRegistry,
  );
  const selectedDevice =
    PREVIEW_DEVICES.find(
      (device) => device.device === selectedDeviceName,
    ) ?? PREVIEW_DEVICES[0];
  const [frameZoom, setFrameZoom] = useState(() =>
    deviceZoom(selectedDevice),
  );
  useEffect(
    () => () => paletteSchemeStore.dispose(),
    [paletteSchemeStore],
  );
  useEffect(() => {
    const updateZoom = () => setFrameZoom(deviceZoom(selectedDevice));
    updateZoom();
    window.addEventListener("resize", updateZoom);
    const resizeFrame = requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
    return () => {
      cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", updateZoom);
    };
  }, [selectedDevice]);

  const stateHint = app.errorDetail ?? app.copy.hint;
  const groups = useMemo(
    () => parameterGroups(composition),
    [composition],
  );
  const stateTitleKeys = useMemo(
    () =>
      Object.fromEntries(
        bundle.workflow.states.map((state) => [
          state.id,
          state.titleKey,
        ]),
      ),
    [bundle.workflow.states],
  );
  const parameterValues = useMemo(
    () =>
      Object.fromEntries(
        bundle.parameters.map((parameter) => [
          parameter.key,
          {
            kind: parameter.kind,
            value: app.params[parameter.key] ?? parameter.defaultValue,
          },
        ]),
      ),
    [app.params, bundle.parameters],
  );
  const buildPresetArtifact = useCallback(
    (): EffectPresetArtifact<VoicePalette> => ({
      pluginId: bundle.manifest.id,
      pluginVersion: bundle.manifest.version,
      workflowRevision: 0,
      parameterValues,
      theme: themeStore.visualEntityMode,
      palette: themeStore.palette,
      background: themeStore.visualEntityTheme.backgroundUrl,
      schemaVersion: bundle.manifest.schemaVersion,
      projectionFingerprint: JSON.stringify(parameterValues),
    }),
    [bundle, parameterValues, themeStore],
  );
  const acceptCurrentPreset = useCallback(async () => {
    const result = await presetActions.publish({
      expectedRevision: 0,
      artifact: buildPresetArtifact(),
    });
    if (!result.ok) {
      throw new Error(`预设接受失败：${result.code}`);
    }
    setAcceptedArtifact(result.revision);
    setExportSession(INITIAL_EXPORT_SESSION);
  }, [buildPresetArtifact, presetActions]);
  const exportNamedScheme = useCallback(
    async (
      target: ExportTarget,
      name: string,
      description: string,
    ) => {
      try {
        await paletteSchemeStore.saveCurrent(name, description);
        const artifact = buildPresetArtifact();
        const accepted = await presetActions.publish({
          expectedRevision: 0,
          artifact,
        });
        if (!accepted.ok) {
          throw new Error(`预设接受失败：${accepted.code}`);
        }
        setAcceptedArtifact(accepted.revision);
        setExportSession(() =>
          reduceExportSession(
            reduceExportSession(INITIAL_EXPORT_SESSION, {
              type: "start",
              request: {
                artifactId: accepted.revision.id,
                artifactRevision: accepted.revision.revision,
                target,
              },
            }),
            { type: "build" },
          ),
        );
        const result = await executeExport(
          accepted.revision,
          target,
          bundle.exports,
        );
        if (!result.ok) {
          throw new Error(result.failure.message);
        }
        setExportSession((current) =>
          reduceExportSession(current, {
            type: "ready",
            receipt: result.receipt,
          }),
        );
      } catch (reason) {
        const message =
          reason instanceof Error ? reason.message : "方案保存或导出失败";
        setExportSession((current) =>
          reduceExportSession(current, {
            type: "fail",
            failure: {
              code: "EXPORT_BUILD_FAILED",
              message,
            },
          }),
        );
        throw reason;
      }
    },
    [
      buildPresetArtifact,
      bundle.exports,
      paletteSchemeStore,
      presetActions,
    ],
  );
  const allowedExportTargets = useMemo(
    () => availableExportTargets(bundle.exports),
    [bundle.exports],
  );
  const toggleAppTheme = useCallback(() => {
    themeStore.setLinkedMode(
      themeStore.appMode === "light" ? "dark" : "light",
    );
  }, [themeStore]);
  const saveDraft = useCallback(() => {
    closeTaskSheet();
    showToast("草稿已保存");
  }, [closeTaskSheet, showToast]);
  const confirmDraft = useCallback(() => {
    closeTaskSheet();
    showToast("演示任务已确认；未连接真实设备");
  }, [closeTaskSheet, showToast]);
  const changeTheme = useCallback(
    (mode: typeof themeStore.appMode) => themeStore.setLinkedMode(mode),
    [themeStore],
  );
  const changePaletteSource = useCallback(
    (sourceId: ColorSourceId) =>
      palettePipeline.selectSource(sourceId),
    [palettePipeline],
  );
  const changePaletteColor = useCallback(
    (index: number, hex: string) => themeStore.setAiVisualEntityColor(index, hex),
    [themeStore],
  );
  const clearPaletteOverrides = useCallback(
    () => themeStore.clearCustomColors(),
    [themeStore],
  );
  const toggleDevCollapsed = useCallback(
    () => setDevCollapsed((value) => !value),
    [],
  );
  const workspaceView = useMemo(
    () =>
      buildWorkspaceViewFromSchema({
        workspaceId: "voice-visual-workspace",
        workflowInstanceId: "local-preview",
        pluginId: bundle.manifest.id,
        pluginVersion: bundle.manifest.version,
        viewSchemaVersion: bundle.manifest.schemaVersion,
        workflowRevision: 0,
        sections: bundle.workspaceSections,
        actions: bundle.workspaceActions,
        activeParameterValues: parameterValues,
        staleArtifactIds: [],
      }),
    [bundle, parameterValues],
  );

  return (
    <div
      className={`app-layout${window.VOICE_DEV ? " has-dev-workspace" : ""}${
        devCollapsed ? " is-dev-collapsed" : ""
      }`}
    >
      <div
        className="device-stage"
        data-preview-device={selectedDevice.device}
      >
        <label className="preview-device-switcher">
          <span>预览设备</span>
          <select
            aria-label="预览设备型号"
            value={selectedDevice.device}
            onChange={(event) => {
              const next = PREVIEW_DEVICES.find(
                (device) => device.device === event.target.value,
              );
              if (next) {
                setSelectedDeviceName(next.device);
              }
            }}
          >
            {PREVIEW_DEVICES.map((device) => (
              <option key={device.device} value={device.device}>
                {device.label}
              </option>
            ))}
          </select>
        </label>
        <div
          className="device-frame-slot"
          style={{
            width: selectedDevice.frameWidth * frameZoom,
            height: selectedDevice.frameHeight * frameZoom,
          }}
        >
          <PreviewDeviceFrame
            device={selectedDevice.device}
            zoom={frameZoom}
          >
            <main
              className="device"
              aria-label="语音交互可视化原型"
              style={deviceAiVisualEntity}
            >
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
                onToggleTheme={toggleAppTheme}
              />
              <HomeSummary />
              <BottomNavigation />
              <TaskDraftSheet
                open={app.sheetOpen}
                onClose={closeTaskSheet}
                onSave={saveDraft}
                onConfirm={confirmDraft}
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
          </PreviewDeviceFrame>
        </div>
      </div>

      {window.VOICE_DEV ? (
        <>
          <DevPanel
            workspaceView={workspaceView}
            groups={groups}
            params={app.params}
            parameterDefinitions={bundle.parameters}
            parameterEditors={parameterEditors}
            labels={labels}
            presets={bundle.presets}
            stateTitleKeys={stateTitleKeys}
            sectionRenderers={activeAdapter.workspaceSectionRenderers}
            palette={themeStore.palette}
            palettes={palettePipeline.availablePalettes}
            paletteSourceId={palettePipeline.selectedSourceId}
            paletteSources={palettePipeline.sources}
            palettePipeline={palettePipeline}
            paletteSchemeStore={paletteSchemeStore}
            hasColorOverrides={themeStore.hasCustomColorOverrides}
            theme={themeStore.appMode}
            mode={app.mode}
            collapsed={devCollapsed}
            maxStateButtons={visualPolicy.maxStateButtons}
            onParamChange={app.updateParam}
            onResetParams={app.resetParams}
            onModeChange={app.forceMode}
            onThemeChange={changeTheme}
            onPaletteSourceChange={changePaletteSource}
            onPaletteColor={changePaletteColor}
            onClearPaletteOverrides={clearPaletteOverrides}
            onToggleCollapsed={toggleDevCollapsed}
            onApplyPreset={app.applyPresetCommand}
            onAcceptPreset={acceptCurrentPreset}
            acceptedRevision={acceptedArtifact?.revision ?? null}
            exportSession={exportSession}
            allowedExportTargets={allowedExportTargets}
            onExportScheme={exportNamedScheme}
          />
          <PaletteSchemeLibrary store={paletteSchemeStore} />
          <PalettePipelineManager store={palettePipeline} />
        </>
      ) : null}
    </div>
  );
});

export const AppShell = memo(AppShellObserver);
