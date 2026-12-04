import { useState, type ReactNode } from "react";

import type {
  ParameterResetScope,
  VoiceMode,
  VoiceParamGroup,
  VoiceParams,
  VoiceTheme,
} from "@/app/types";
import type {
  ParameterDefinition,
  ParameterValueData,
} from "@/core/parameters/types";
import type { WorkspaceSectionNode } from "@/core/effect-workflow/workspace-view";
import type {
  PolicyPresetDefinition,
  PresetCommandIntent,
} from "@/plugins/contracts";
import type { ParameterResetTarget } from "@/features/devtools/parameter-reset";
import { ParameterControl, type ParameterEditorRegistry } from "@/features/devtools/components/ParameterControl";
import { WorkspaceSection } from "@/features/devtools/components/WorkspaceSection";

export type WorkspaceLabel = (key: string, fallback: string) => string;

interface BaseSectionProps {
  section: WorkspaceSectionNode;
  level: 1 | 2 | 3 | 4;
  lastSibling: boolean;
}

interface StatePreviewSectionProps extends BaseSectionProps {
  mode: VoiceMode;
  stateTitleKeys: Readonly<Record<string, string>>;
  maxStateButtons: number;
  label: WorkspaceLabel;
  diagnostic?: string;
  children?: ReactNode;
  onModeChange: (mode: VoiceMode) => void;
}

interface StateButtonsProps {
  section: WorkspaceSectionNode;
  mode: VoiceMode;
  stateTitleKeys: Readonly<Record<string, string>>;
  maxStateButtons: number;
  label: WorkspaceLabel;
  onModeChange: (mode: VoiceMode) => void;
}

export function StateButtons({
  section,
  mode,
  stateTitleKeys,
  maxStateButtons,
  label,
  onModeChange,
}: StateButtonsProps) {
  return (
    <div className="states">
      {section.stateIds
        .slice(0, maxStateButtons)
        .map((value) => (
          <button
            key={value}
            className={mode === value ? "is-active" : ""}
            type="button"
            onClick={() => onModeChange(value)}
          >
            {stateTitleKeys[value]
              ? label(stateTitleKeys[value], value)
              : value}
          </button>
        ))}
    </div>
  );
}

export function StatePreviewSection({
  section,
  level,
  lastSibling,
  mode,
  stateTitleKeys,
  maxStateButtons,
  label,
  diagnostic,
  children,
  onModeChange,
}: StatePreviewSectionProps) {
  return (
    <WorkspaceSection
      id={section.id}
      title={label(section.titleKey, "状态预览")}
      level={level}
      lastSibling={lastSibling}
      meta={
        diagnostic
          ? "通用状态回退"
          : `${Math.min(section.stateIds.length, maxStateButtons)} 态切换`
      }
    >
      {diagnostic ? <p role="alert">{diagnostic}</p> : null}
      <StateButtons
        section={section}
        mode={mode}
        stateTitleKeys={stateTitleKeys}
        maxStateButtons={maxStateButtons}
        label={label}
        onModeChange={onModeChange}
      />
      {children}
    </WorkspaceSection>
  );
}

interface ParameterGroupSectionProps extends BaseSectionProps {
  groups: VoiceParamGroup[];
  params: VoiceParams;
  definitions: readonly ParameterDefinition[];
  editors: ParameterEditorRegistry;
  label: WorkspaceLabel;
  onParamChange: (key: string, value: ParameterValueData) => void;
}

export function ParameterGroupSection({
  section,
  level,
  lastSibling,
  groups,
  params,
  definitions,
  editors,
  label,
  onParamChange,
}: ParameterGroupSectionProps) {
  const group = groups.find((candidate) => candidate.id === section.id);
  const sectionDefinitions = section.parameterKeys.flatMap((key) => {
    const definition = definitions.find(
      (candidate) => candidate.key === key,
    );
    return definition ? [definition] : [];
  });
  return (
    <WorkspaceSection
      id={section.id}
      title={group?.title ?? label(section.titleKey, section.titleKey)}
      level={level}
      lastSibling={lastSibling}
      meta={
        sectionDefinitions.length === section.parameterKeys.length
          ? "类型化参数"
          : "未注册参数定义"
      }
    >
      {sectionDefinitions.length !== section.parameterKeys.length ? (
        <p role="alert">
          未注册参数定义：
          {section.parameterKeys
            .filter(
              (key) =>
                !definitions.some(
                  (definition) => definition.key === key,
                ),
            )
            .join(", ")}
        </p>
      ) : null}
      {sectionDefinitions.map((definition) => (
        <ParameterControl
          key={definition.key}
          definition={definition}
          editors={editors}
          label={label(definition.labelKey, definition.labelKey)}
          value={params[definition.key] ?? definition.defaultValue}
          onChange={onParamChange}
        />
      ))}
    </WorkspaceSection>
  );
}

interface ActionsSectionProps extends BaseSectionProps {
  label: WorkspaceLabel;
  resetTargets: readonly ParameterResetTarget[];
  acceptedRevision: number | null;
  acceptAttention: boolean;
  onAcceptPreset: () => Promise<void>;
  onResetParams: (scope: ParameterResetScope) => void;
}

export function ActionsSection({
  section,
  level,
  lastSibling,
  label,
  resetTargets,
  acceptedRevision,
  acceptAttention,
  onAcceptPreset,
  onResetParams,
}: ActionsSectionProps) {
  const [acceptStatus, setAcceptStatus] = useState(
    acceptedRevision
      ? `当前预设已接受，修订 r${acceptedRevision}`
      : "尚未接受当前预设",
  );
  return (
    <WorkspaceSection
      id={section.id}
      title={label(section.titleKey, "参数操作")}
      level={level}
      lastSibling={lastSibling}
      meta="基线重置"
      className={acceptAttention ? "is-accept-attention" : ""}
    >
      <div
        className={`accept-preset-card${
          acceptedRevision ? " is-accepted" : " is-pending"
        }`}
      >
        <div className="accept-preset-copy">
          <b>
            {acceptedRevision
              ? `当前预设已接受 · r${acceptedRevision}`
              : "尚未接受当前预设"}
          </b>
          <span>
            {acceptedRevision
              ? "当前参数与配色可以导出。"
              : "导出前必须先确认当前参数和配色，后续导出会使用这份冻结快照。"}
          </span>
        </div>
        <button
          id="accept-current-preset"
          className={`accept-preset-button${
            acceptedRevision ? " is-active" : ""
          }`}
          type="button"
          onClick={() => {
            setAcceptStatus("正在接受当前预设…");
            void onAcceptPreset()
              .then(() => setAcceptStatus("当前预设已接受，可以导出了"))
              .catch((error: unknown) =>
                setAcceptStatus(
                  error instanceof Error ? error.message : "预设接受失败",
                ),
              );
          }}
        >
          {acceptedRevision
            ? `已接受修订 r${acceptedRevision}`
            : "接受当前预设并继续"}
        </button>
      </div>
      <div className="parameter-reset-heading">
        <b>重置参数基线</b>
        <span>仅重置参数，不会替你接受预设</span>
      </div>
      <div className="parameter-reset-actions">
        {resetTargets.map((target) => (
          <button
            key={target.scope}
            type="button"
            title={`恢复${target.label.replace("重置", "")}默认值`}
            onClick={() => onResetParams(target.scope)}
          >
            {target.label}
          </button>
        ))}
      </div>
      <p className="accept-preset-status" aria-live="polite">
        {acceptStatus}
      </p>
    </WorkspaceSection>
  );
}

interface PresetGroupSectionProps extends BaseSectionProps {
  label: WorkspaceLabel;
  presets: readonly PolicyPresetDefinition[];
  params: VoiceParams;
  onApplyPreset: (intent: PresetCommandIntent) => void;
}

function presetActive(
  preset: PolicyPresetDefinition,
  params: VoiceParams,
): boolean {
  return preset.commandIntents.every((intent) => {
    if (!intent.payload || typeof intent.payload !== "object") {
      return false;
    }
    return Object.entries(intent.payload).every(
      ([key, value]) => params[key] === value,
    );
  });
}

export function PresetGroupSection({
  section,
  level,
  lastSibling,
  label,
  presets,
  params,
  onApplyPreset,
}: PresetGroupSectionProps) {
  const sectionPresets = section.presetIds.flatMap((presetId) => {
    const preset = presets.find((candidate) => candidate.id === presetId);
    return preset ? [preset] : [];
  });
  return (
    <WorkspaceSection
      id={section.id}
      title={label(section.titleKey, section.id)}
      level={level}
      lastSibling={lastSibling}
      meta={
        sectionPresets.length > 0
          ? "命令式快捷模板"
          : "未注册快捷模板"
      }
    >
      {sectionPresets.length > 0 ? (
        <div className="preset-options">
          {sectionPresets.map((preset) => (
            <button
              key={preset.id}
              className={presetActive(preset, params) ? "is-active" : ""}
              type="button"
              onClick={() => {
                for (const intent of preset.commandIntents) {
                  onApplyPreset(intent);
                }
              }}
            >
              {label(preset.labelKey, preset.id)}
            </button>
          ))}
        </div>
      ) : (
        <p role="alert">
          未注册快捷模板：{section.presetIds.join(", ")}
        </p>
      )}
    </WorkspaceSection>
  );
}

interface ThemeSectionProps extends BaseSectionProps {
  label: WorkspaceLabel;
  theme: VoiceTheme;
  onThemeChange: (theme: VoiceTheme) => void;
}

export function ThemeSection({
  section,
  level,
  lastSibling,
  label,
  theme,
  onThemeChange,
}: ThemeSectionProps) {
  return (
    <WorkspaceSection
      id={section.id}
      title={label(section.titleKey, "主题模板")}
      level={level}
      lastSibling={lastSibling}
      meta="页面与玻璃球"
    >
      <div className="themes">
        <button
          className={theme === "dark" ? "is-active" : ""}
          type="button"
          onClick={() => onThemeChange("dark")}
        >
          黑色主题
        </button>
        <button
          className={theme === "light" ? "is-active" : ""}
          type="button"
          onClick={() => onThemeChange("light")}
        >
          白色主题
        </button>
      </div>
    </WorkspaceSection>
  );
}
