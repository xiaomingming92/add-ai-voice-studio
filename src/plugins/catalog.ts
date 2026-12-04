import type {
  PluginBundle,
  PluginFactoryPort,
} from "@/plugins/contracts";
import { AI_VISUAL_ENTITY_PLUGIN_BUNDLE } from "@/plugins/ai-visual-entity/manifest";
import { AI_VISUAL_ENTITY_PLUGIN_ASSEMBLER } from "@/plugins/ai-visual-entity/assembly";
import { AI_VISUAL_ENTITY_LABELS } from "@/plugins/ai-visual-entity/labels";
import { FIXTURE_PLUGIN_BUNDLE, FIXTURE_PLUGIN_FACTORY } from "@/plugins/fixtures/multi-effect/manifest";
import {
  GRADIENT_PARAMETER_CODEC,
  MATRIX_PARAMETER_CODEC,
} from "@/plugins/fixtures/multi-effect/parameters";

export interface StudioPluginCatalogEntry {
  bundle: PluginBundle;
  factory: PluginFactoryPort;
  labels: Readonly<Record<string, string>>;
}

export const STUDIO_PLUGIN_CATALOG: readonly StudioPluginCatalogEntry[] =
  Object.freeze([
    {
      bundle: AI_VISUAL_ENTITY_PLUGIN_BUNDLE,
      factory: AI_VISUAL_ENTITY_PLUGIN_ASSEMBLER,
      labels: AI_VISUAL_ENTITY_LABELS,
    },
    {
      bundle: FIXTURE_PLUGIN_BUNDLE,
      factory: FIXTURE_PLUGIN_FACTORY,
      labels: Object.freeze({
        "fixture.title": "多效果扩展夹具",
        "fixture.section.model": "可视化效果模型",
        "fixture.section.timeline": "效果时间线",
        "fixture.group.matrix": "矩阵与渐变",
        "fixture.param.matrixDensity": "矩阵密度",
        "fixture.param.gradientStops": "渐变节点",
        "fixture.action.advance": "推进效果",
        "fixture.state.idle": "待机",
        "fixture.state.arming": "预备",
        "fixture.state.scanning": "扫描",
        "fixture.state.resolving": "解析",
        "fixture.state.speaking": "表达",
        "fixture.state.settling": "收敛",
        "fixture.state.error": "错误",
      }),
    },
  ]);

export const STUDIO_PARAMETER_CODECS = Object.freeze([
  MATRIX_PARAMETER_CODEC,
  GRADIENT_PARAMETER_CODEC,
]);
