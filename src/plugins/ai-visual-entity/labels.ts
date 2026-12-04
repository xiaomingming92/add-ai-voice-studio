import type { EffectStateCopy } from "@/plugins/contracts";

export const AI_VISUAL_ENTITY_LABELS: Readonly<Record<string, string>> = Object.freeze({
  "ai-visual-entity.title": "AI 视觉实体",
  "ai-visual-entity.section.model": "可视化参数模型",
  "ai-visual-entity.section.theme": "主题模板",
  "ai-visual-entity.section.color": "配色模板",
  "ai-visual-entity.section.states": "状态预览",
  "ai-visual-entity.section.appearance-motion": "外观与动态参数",
  "ai-visual-entity.section.outline": "外轮廓",
  "ai-visual-entity.section.outline.templates": "轮廓模板",
  "ai-visual-entity.section.strands": "绞丝",
  "ai-visual-entity.section.strands.templates": "绞丝模板",
  "ai-visual-entity.section.actions": "参数操作",
  "ai-visual-entity.group.layout": "入口布局",
  "ai-visual-entity.group.glass": "玻璃质感",
  "ai-visual-entity.group.strands": "语音绞丝",
  "ai-visual-entity.group.timing": "交互时序",
  "ai-visual-entity.param.visualEntityDiameter": "视觉实体直径",
  "ai-visual-entity.param.visualEntityBottom": "实体中心距底部",
  "ai-visual-entity.param.margin": "视觉实体边距",
  "ai-visual-entity.param.breathAmount": "待机呼吸幅度",
  "ai-visual-entity.param.breathSpeed": "待机呼吸速度",
  "ai-visual-entity.param.pressScale": "按压回弹",
  "ai-visual-entity.param.glassRefraction": "折射强度",
  "ai-visual-entity.param.glassHeight": "折射深度",
  "ai-visual-entity.param.glassOpacity": "玻璃不透明度",
  "ai-visual-entity.param.glassHighlight": "边缘高光",
  "ai-visual-entity.param.glassShadow": "外投影",
  "ai-visual-entity.param.glassCaustic": "底部焦散",
  "ai-visual-entity.param.projectionSoftness": "光影边界",
  "ai-visual-entity.param.contourAmount": "外轮廓起伏",
  "ai-visual-entity.param.contourSpeed": "外轮廓流动",
  "ai-visual-entity.param.contourAudioBoost": "轮廓音量联动",
  "ai-visual-entity.param.strandLaneCount": "绞丝层数",
  "ai-visual-entity.param.strandSpectrumMix": "光谱混色",
  "ai-visual-entity.param.waveScale": "绞丝尺度",
  "ai-visual-entity.param.waveAmplitude": "绞丝振幅",
  "ai-visual-entity.param.waveThickness": "绞丝线宽",
  "ai-visual-entity.param.waveIntensity": "绞丝亮度",
  "ai-visual-entity.param.waveAberration": "相位错位",
  "ai-visual-entity.param.phaseSpread": "分布范围",
  "ai-visual-entity.param.pathRotation": "路径转向范围",
  "ai-visual-entity.param.pathRotationVariance": "路径随机差异",
  "ai-visual-entity.param.dotGlow": "理解点辉光",
  "ai-visual-entity.param.audioGain": "麦克风驱动",
  "ai-visual-entity.param.holdMs": "长按进入聆听",
  "ai-visual-entity.param.thinkingMs": "理解最短时长",
  "ai-visual-entity.param.successMs": "成功停留时长",
  "ai-visual-entity.param.errorMs": "失败停留时长",
  "ai-visual-entity.param.cancelMs": "取消反馈时长",
  "ai-visual-entity.param.errorShake": "失败抖动",
  "ai-visual-entity.state.idle": "待机",
  "ai-visual-entity.state.holding": "按住",
  "ai-visual-entity.state.listening": "聆听",
  "ai-visual-entity.state.recognizing": "识别",
  "ai-visual-entity.state.success": "成功",
  "ai-visual-entity.state.failed": "失败",
  "ai-visual-entity.state.cancelled": "取消",
  "ai-visual-entity.preset.outline.organic": "有机轮廓",
  "ai-visual-entity.preset.outline.round": "圆形轮廓",
  "ai-visual-entity.preset.strands.multi-lane": "多层流动",
  "ai-visual-entity.preset.strands.spectrum": "四点光谱",
});

export const AI_VISUAL_ENTITY_STATE_COPY: Readonly<Record<string, EffectStateCopy>> =
  Object.freeze({
    idle: {
      title: "按住说话",
      hint: "语音仅生成任务草稿，确认后才下发",
      live: "语音入口待机",
    },
    holding: {
      title: "继续按住",
      hint: "达到长按阈值后开始聆听",
      live: "已按下，继续按住",
    },
    listening: {
      title: "正在聆听",
      hint: "松开后开始理解任务",
      live: "正在聆听，松开结束",
    },
    recognizing: {
      title: "正在理解",
      hint: "正在提取田块、路线与监测参数",
      live: "正在理解语音",
    },
    success: {
      title: "识别完成",
      hint: "语音内容已生成任务草稿",
      live: "识别成功",
    },
    failed: {
      title: "没有听清",
      hint: "请重新长按，再说一次巡检任务",
      live: "识别失败，可以重新尝试",
    },
    cancelled: {
      title: "已取消",
      hint: "本次语音输入已取消",
      live: "语音输入已取消",
    },
  });

export const AI_VISUAL_ENTITY_PRESET_DESCRIPTIONS: Readonly<Record<string, string>> =
  Object.freeze({
    "ai-visual-entity.preset.outline.organic": "保留低频连续起伏，外轮廓持续流动",
    "ai-visual-entity.preset.outline.round": "关闭外轮廓起伏，保持标准圆形玻璃",
    "ai-visual-entity.preset.strands.multi-lane":
      "七层绞丝、独立路径转向和差异化色场",
    "ai-visual-entity.preset.strands.spectrum":
      "四层固定相位绞丝，使用光谱三原色直接着色",
  });

export function visualEntityLabel(key: string): string {
  return AI_VISUAL_ENTITY_LABELS[key] ?? key;
}
