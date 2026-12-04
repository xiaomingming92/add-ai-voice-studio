import type { EffectStateCopy } from "@/plugins/contracts";

export const ORB_LABELS: Readonly<Record<string, string>> = Object.freeze({
  "orb.title": "AI 语音玻璃球",
  "orb.section.model": "可视化参数模型",
  "orb.section.theme": "主题模板",
  "orb.section.color": "配色模板",
  "orb.section.states": "状态预览",
  "orb.section.appearance-motion": "外观与动态参数",
  "orb.section.outline": "外轮廓",
  "orb.section.outline.templates": "轮廓模板",
  "orb.section.strands": "绞丝",
  "orb.section.strands.templates": "绞丝模板",
  "orb.section.actions": "参数操作",
  "orb.group.layout": "入口布局",
  "orb.group.glass": "玻璃质感",
  "orb.group.strands": "语音绞丝",
  "orb.group.timing": "交互时序",
  "orb.param.orbDiameter": "玻璃球直径",
  "orb.param.orbBottom": "球心距底部",
  "orb.param.margin": "玻璃边距",
  "orb.param.breathAmount": "待机呼吸幅度",
  "orb.param.breathSpeed": "待机呼吸速度",
  "orb.param.pressScale": "按压回弹",
  "orb.param.glassRefraction": "折射强度",
  "orb.param.glassHeight": "折射深度",
  "orb.param.glassHighlight": "边缘高光",
  "orb.param.glassShadow": "外投影",
  "orb.param.glassCaustic": "底部焦散",
  "orb.param.projectionSoftness": "光影边界",
  "orb.param.contourAmount": "外轮廓起伏",
  "orb.param.contourSpeed": "外轮廓流动",
  "orb.param.contourAudioBoost": "轮廓音量联动",
  "orb.param.strandLaneCount": "绞丝层数",
  "orb.param.strandSpectrumMix": "光谱混色",
  "orb.param.waveScale": "绞丝尺度",
  "orb.param.waveAmplitude": "绞丝振幅",
  "orb.param.waveThickness": "绞丝线宽",
  "orb.param.waveIntensity": "绞丝亮度",
  "orb.param.waveAberration": "相位错位",
  "orb.param.phaseSpread": "分布范围",
  "orb.param.pathRotation": "路径转向范围",
  "orb.param.pathRotationVariance": "路径随机差异",
  "orb.param.dotGlow": "理解点辉光",
  "orb.param.audioGain": "麦克风驱动",
  "orb.param.holdMs": "长按进入聆听",
  "orb.param.thinkingMs": "理解最短时长",
  "orb.param.successMs": "成功停留时长",
  "orb.param.errorMs": "失败停留时长",
  "orb.param.cancelMs": "取消反馈时长",
  "orb.param.errorShake": "失败抖动",
  "orb.state.idle": "待机",
  "orb.state.holding": "按住",
  "orb.state.listening": "聆听",
  "orb.state.recognizing": "识别",
  "orb.state.success": "成功",
  "orb.state.failed": "失败",
  "orb.state.cancelled": "取消",
  "orb.preset.outline.organic": "有机轮廓",
  "orb.preset.outline.round": "圆形轮廓",
  "orb.preset.strands.multi-lane": "多层流动",
  "orb.preset.strands.spectrum": "四点光谱",
});

export const ORB_STATE_COPY: Readonly<Record<string, EffectStateCopy>> =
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

export const ORB_PRESET_DESCRIPTIONS: Readonly<Record<string, string>> =
  Object.freeze({
    "orb.preset.outline.organic": "保留低频连续起伏，外轮廓持续流动",
    "orb.preset.outline.round": "关闭外轮廓起伏，保持标准圆形玻璃",
    "orb.preset.strands.multi-lane":
      "七层绞丝、独立路径转向和差异化色场",
    "orb.preset.strands.spectrum":
      "四层固定相位绞丝，使用光谱三原色直接着色",
  });

export function orbLabel(key: string): string {
  return ORB_LABELS[key] ?? key;
}
