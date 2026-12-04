import type {
  ParameterResetScope,
  VoiceParamGroup,
} from "@/app/types";

const GROUP_SCOPE_PREFIX = "group:";
const groupScope = (groupId: string): ParameterResetScope =>
  `${GROUP_SCOPE_PREFIX}${groupId}`;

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
      scope: groupScope(group.id),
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
  const groupId = scope.slice(GROUP_SCOPE_PREFIX.length);
  return (
    groups
      .find((group) => group.id === groupId)
      ?.items.map((item) => item.key) ?? []
  );
}
