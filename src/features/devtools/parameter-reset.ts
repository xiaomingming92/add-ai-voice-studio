import type {
  ParameterResetScope,
  VoiceParamGroup,
} from "../../app/types";

const GROUP_SCOPE_PREFIX = "group:";

export interface ParameterResetTarget {
  scope: ParameterResetScope;
  label: string;
}

export function buildParameterResetTargets(
  groups: VoiceParamGroup[],
): ParameterResetTarget[] {
  return [
    { scope: "all", label: "重置全部参数" },
    ...groups.map((group) => ({
      scope: `${GROUP_SCOPE_PREFIX}${group.title}` as ParameterResetScope,
      label: `重置${group.title}`,
    })),
  ];
}

export function getParameterResetKeys(
  groups: VoiceParamGroup[],
  scope: ParameterResetScope,
): string[] {
  if (scope === "all") {
    return groups.flatMap((group) => group.items.map((item) => item.key));
  }
  const title = scope.slice(GROUP_SCOPE_PREFIX.length);
  return (
    groups
      .find((group) => group.title === title)
      ?.items.map((item) => item.key) ?? []
  );
}
