/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Browser URL query string and app defaults.
OUTPUT: The App-owned parameter palette plus grouped labels for the optional tuning panel.
POS: Product configuration only; renderer and controller read these values, not Siri defaults.
*/
(function () {
  const GROUPS = [
    {
      title: "入口布局",
      items: [
        { key: "orbDiameter", label: "玻璃球直径", min: 64, max: 132, step: 1, def: 92 },
        { key: "orbBottom", label: "距底部距离", min: 88, max: 190, step: 1, def: 122 },
        { key: "margin", label: "玻璃边距", min: 0, max: 30, step: 1, def: 16 },
        { key: "breathAmount", label: "待机呼吸幅度", min: 0, max: 0.1, step: 0.001, def: 0.038 },
        { key: "breathSpeed", label: "待机呼吸速度", min: 0.2, max: 4, step: 0.01, def: 1.4 },
        { key: "pressScale", label: "按压回弹", min: 0, max: 0.06, step: 0.001, def: 0.018 },
      ],
    },
    {
      title: "玻璃质感",
      items: [
        { key: "glassRefraction", label: "折射强度", min: -90, max: -10, step: 1, def: -44 },
        { key: "glassHeight", label: "折射深度", min: 4, max: 36, step: 1, def: 16 },
        { key: "glassHighlight", label: "边缘高光", min: 0, max: 1.6, step: 0.01, def: 0.78 },
        { key: "glassShadow", label: "外投影", min: 0, max: 1, step: 0.01, def: 0.34 },
        { key: "glassCaustic", label: "底部焦散", min: 0, max: 1.6, step: 0.01, def: 1.2 },
        { key: "projectionSoftness", label: "光影边界", min: 1, max: 12, step: 0.1, def: 4.2 },
        { key: "contourAmount", label: "外轮廓起伏", min: 0, max: 0.12, step: 0.001, def: 0.046 },
        { key: "contourSpeed", label: "外轮廓流动", min: 0, max: 1.5, step: 0.01, def: 0.32 },
        { key: "contourAudioBoost", label: "轮廓音量联动", min: 0, max: 8, step: 0.1, def: 4 },
      ],
    },
    {
      title: "语音绞丝",
      items: [
        { key: "waveScale", label: "绞丝尺度", min: 0.4, max: 1.4, step: 0.01, def: 0.9 },
        { key: "waveAmplitude", label: "绞丝振幅", min: 0.05, max: 0.5, step: 0.01, def: 0.22 },
        { key: "waveThickness", label: "绞丝线宽", min: 1, max: 10, step: 0.1, def: 3 },
        { key: "waveIntensity", label: "绞丝亮度", min: 0.5, max: 12, step: 0.1, def: 2 },
        { key: "waveAberration", label: "相位错位", min: 0, max: 4, step: 0.01, def: 2.6 },
        { key: "phaseSpread", label: "分布范围", min: 0.1, max: 1.2, step: 0.01, def: 0.72 },
        { key: "pathRotation", label: "路径转向范围", min: 0, max: 1.4, step: 0.01, def: 0.72 },
        { key: "pathRotationVariance", label: "路径随机差异", min: 0, max: 1, step: 0.01, def: 0.55 },
        { key: "dotGlow", label: "理解点辉光", min: 0.01, max: 0.15, step: 0.005, def: 0.055 },
        { key: "audioGain", label: "麦克风驱动", min: 0.1, max: 1, step: 0.01, def: 0.48 },
      ],
    },
    {
      title: "交互时序",
      items: [
        { key: "holdMs", label: "长按进入聆听", min: 180, max: 700, step: 10, def: 300 },
        { key: "thinkingMs", label: "理解最短时长", min: 500, max: 2500, step: 50, def: 1000 },
        { key: "errorMs", label: "失败停留时长", min: 800, max: 4000, step: 100, def: 1800 },
        { key: "errorShake", label: "失败抖动", min: 0, max: 8, step: 0.1, def: 3 },
      ],
    },
  ];

  const params = {};
  GROUPS.forEach((group) => {
    group.items.forEach((item) => {
      params[item.key] = item.def;
    });
  });

  const simpleColors = (label, hexes) => hexes.map((hex, index) => ({
    name: `${label} ${String(index + 1).padStart(2, "0")}`,
    hex,
  }));

  const PALETTE_DEFS = [
    {
      id: "powdered-pastels",
      label: "Powdered Pastels · 粉雾柔彩",
      colors: [
        { name: "Lemon Icing", hex: "#F5EBC8" },
        { name: "Nimbus Cloud", hex: "#D5D5D7" },
        { name: "Raindrops on Roses", hex: "#EBD8DC" },
        { name: "Cloud Dancer", hex: "#F0EFEB" },
        { name: "Ice Melt", hex: "#D4E4F1" },
        { name: "Peach Dust", hex: "#F0D9CC" },
        { name: "Almost Aqua", hex: "#C9D3C0" },
        { name: "Orchid Tint", hex: "#DBD3DC" },
      ],
    },
    {
      id: "take-a-break",
      label: "Take a Break · 休息一下",
      colors: [
        { name: "Iced Coffee", code: "15-1040 TCX", hex: "#B28F6B" },
        { name: "Mango Mojito", code: "15-0960 TCX", hex: "#D79D31" },
        { name: "Cocoa Crème", code: "18-1020 TCX", hex: "#876D58" },
        { name: "Pink Lemonade", code: "16-1735 TCX", hex: "#EE6E8B" },
        { name: "Tea", code: "16-0210 TCX", hex: "#9A9B86" },
        { name: "Papaya", code: "15-1245 TCX", hex: "#FFA266" },
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
        { name: "Caramel", code: "16-1439 TCX", hex: "#C37C54" },
      ],
    },
    {
      id: "atmospheric",
      label: "Atmospheric · 大气层",
      colors: [
        { name: "Nantucket Breeze", code: "14-4005 TCX", hex: "#B7D0EA" },
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
        { name: "Alaskan Blue", code: "15-4225 TCX", hex: "#6EA9D2" },
        { name: "Cosmic Sky", code: "15-3909 TCX", hex: "#AAABC4" },
        { name: "Aqua Gray", code: "16-5803 TCX", hex: "#A6B2A9" },
        { name: "Regatta", code: "16-4030 TCX", hex: "#497AB7" },
        { name: "Rinsing Rivulet", code: "14-4516 TCX", hex: "#5DC6C3" },
        { name: "Dusky Citron", code: "15-9034 TCX", hex: "#E4CC82" },
      ],
    },
    {
      id: "comfort-zone",
      label: "Comfort Zone · 舒适区",
      colors: [
        { name: "Shifting Sand", code: "14-1210 TCX", hex: "#D8C0AD" },
        { name: "Coral Haze", code: "16-1329 TCX", hex: "#E38E84" },
        { name: "Mountain Trail", code: "17-0807 TCX", hex: "#8A756A" },
        { name: "Amberlight", code: "14-1217 TCX", hex: "#E3BEA2" },
        { name: "Ashes of Roses", code: "15-0703 TCX", hex: "#B5ACAB" },
        { name: "Woodrose", code: "16-1806 TCX", hex: "#AE8C8E" },
        { name: "Rose Brown", code: "18-1512 TCX", hex: "#80565B" },
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
      ],
    },
    {
      id: "tropic-tonalities",
      label: "Tropic Tonalities · 热带色调",
      colors: [
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
        { name: "Iris Orchid", code: "17-3323 TCX", hex: "#A867A4" },
        { name: "Capri", code: "15-4722 TCX", hex: "#45BBCA" },
        { name: "Kiwi Colada", code: "14-0443 TCX", hex: "#BDCA24" },
        { name: "Sunny Lime", code: "12-0741 TCX", hex: "#E0EE88" },
        { name: "Bright Marigold", code: "15-1164 TCX", hex: "#FF8E00" },
        { name: "Paradise Pink", code: "17-1755 TCX", hex: "#E4465E" },
        { name: "Blazing Yellow", code: "12-0643 TCX", hex: "#FEE815" },
      ],
    },
    {
      id: "light-and-shadow",
      label: "Light & Shadow · 光与影",
      colors: [
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
        { name: "Veiled Vista", code: "13-6008 TCX", hex: "#C7E4CA" },
        { name: "Baltic Sea", code: "14-4522 TCX", hex: "#79B6D8" },
        { name: "Golden Mist", code: "13-0624 TCX", hex: "#D6CD95" },
        { name: "Quiet Violet", code: "16-3810 TCX", hex: "#A793AC" },
        { name: "Cloud Cover", code: "16-1523 TCX", hex: "#9A9393" },
        { name: "Hematite", code: "17-5800 TCX", hex: "#756F6A" },
        { name: "Blue Fusion", code: "18-4218 TCX", hex: "#4A6275" },
      ],
    },
    {
      id: "glamour-gleam",
      label: "Glamour & Gleam · 华丽微光",
      colors: [
        { name: "Stretch Limo", code: "19-4008 TCX", hex: "#2B2C30" },
        { name: "Cloud Dancer", code: "11-4201 TCX", hex: "#F0EFEB" },
        { name: "Scarlet Smile", code: "18-1550 TCX", hex: "#9F2336" },
        { name: "Bordeaux", code: "17-1510 TCX", hex: "#97637C" },
        { name: "Dragonfly", code: "19-4826 TCX", hex: "#2A5D69" },
        { name: "Graphite", code: "20-0188 TPM", hex: "#55543B" },
        { name: "Satin Slipper", code: "20-0020 TPM", hex: "#948A76" },
        { name: "Micron", code: "20-0007 TPM", hex: "#646667" },
      ],
    },
    {
      id: "2025-relaxed-elegance",
      year: 2025,
      label: "Relaxed Elegance · 从容优雅",
      source: "PANTONE 17-1230 Mocha Mousse · COLOR OF THE YEAR 2025",
      colors: simpleColors("Relaxed Elegance", [
        "#A47764", "#56453F", "#C39E88", "#F0F0E3", "#E4C7B8", "#BBAA92", "#A28777", "#8B645A",
      ]),
    },
    {
      id: "2025-floral-pathways",
      year: 2025,
      label: "Floral Pathways · 花卉路径",
      source: "PANTONE 17-1230 Mocha Mousse · COLOR OF THE YEAR 2025",
      colors: simpleColors("Floral Pathways", [
        "#A793B9", "#A47764", "#D19C97", "#8E9C70", "#A89A8F", "#9A8B4E", "#7391C9", "#899F6A",
      ]),
    },
    {
      id: "2025-uniquely-balanced",
      year: 2025,
      label: "Uniquely Balanced · 独特平衡",
      source: "PANTONE 17-1230 Mocha Mousse · COLOR OF THE YEAR 2025",
      colors: simpleColors("Uniquely Balanced", [
        "#FD9787", "#9D4B8D", "#CA80B4", "#33BECF", "#0078A6", "#D8AE48", "#A47764", "#D16F53",
      ]),
    },
    {
      id: "2025-deliciousness",
      year: 2025,
      label: "Deliciousness · 甜点灵感",
      source: "PANTONE 17-1230 Mocha Mousse · COLOR OF THE YEAR 2025",
      colors: simpleColors("Deliciousness", [
        "#F1A7CD", "#C64865", "#7E212A", "#EC6936", "#EF6F8C", "#A47764", "#C37C54", "#FFB082",
      ]),
    },
    {
      id: "2025-subtle-contrasts",
      year: 2025,
      label: "Subtle Contrasts · 细腻对比",
      source: "PANTONE 17-1230 Mocha Mousse · COLOR OF THE YEAR 2025",
      colors: simpleColors("Subtle Contrasts", [
        "#A47764", "#426572", "#918C7E", "#695555", "#889BA4", "#AE9481", "#8B6F49", "#CAB29D",
      ]),
    },
    {
      id: "2024-libations",
      year: 2024,
      label: "Libations · 饮品灵感",
      source: "PANTONE 13-1023 Peach Fuzz · COLOR OF THE YEAR 2024",
      colors: simpleColors("Libations", [
        "#CA848A", "#FEBE98", "#96504C", "#A78D7A", "#A68D7D", "#D9C8BE", "#85677A", "#C5A252",
      ]),
    },
    {
      id: "2024-flavor-full",
      year: 2024,
      label: "Flavor-Full · 风味满载",
      source: "PANTONE 13-1023 Peach Fuzz · COLOR OF THE YEAR 2024",
      colors: simpleColors("Flavor-Full", [
        "#CDB227", "#C64865", "#8398CA", "#2C333E", "#BABD73", "#97754C", "#CA9457", "#FEBE98",
      ]),
    },
    {
      id: "2024-hybrid-hues",
      year: 2024,
      label: "Hybrid Hues · 混合色相",
      source: "PANTONE 13-1023 Peach Fuzz · COLOR OF THE YEAR 2024",
      colors: simpleColors("Hybrid Hues", [
        "#B280AA", "#836156", "#692D5D", "#E5BF46", "#FEBE98", "#76232A", "#769466", "#5E9CA5",
      ]),
    },
    {
      id: "2024-peach-plethora",
      year: 2024,
      label: "Peach Plethora · 桃色丰盈",
      source: "PANTONE 13-1023 Peach Fuzz · COLOR OF THE YEAR 2024",
      colors: simpleColors("Peach Plethora", [
        "#F2E9DC", "#FEBE98", "#DCBC9E", "#F0CFBA", "#FB9A84", "#F97373", "#DE8386", "#FFB1A5",
      ]),
    },
    {
      id: "2024-pairings",
      year: 2024,
      label: "Pairings · 对撞搭配",
      source: "PANTONE 13-1023 Peach Fuzz · COLOR OF THE YEAR 2024",
      colors: simpleColors("Pairings", [
        "#CD3375", "#E981A6", "#FEBE98", "#FFA84F", "#60C8B3", "#279D9F", "#1A5090", "#6EA1D4",
      ]),
    },
    {
      id: "2023-viva-magenta",
      year: 2023,
      label: "Viva Magenta · 非凡洋红",
      source: "PANTONE 18-1750 Viva Magenta · COLOR OF THE YEAR 2023",
      colors: [
        { name: "Pale Dogwood", code: "13-1404", hex: "#EDCDC2" },
        { name: "Gray Sand", code: "13-1010", hex: "#E5CCAF" },
        { name: "Gray Lilac", code: "13-3804", hex: "#D4CACD" },
        { name: "Viva Magenta", code: "18-1750", hex: "#BB2649" },
        { name: "Pale Khaki", code: "15-1216", hex: "#BFAF92" },
        { name: "Fields of Rye", code: "15-1115", hex: "#B7A990" },
        { name: "Agate Gray", code: "15-6307", hex: "#B3B1A1" },
        { name: "Plein Air", code: "13-4111", hex: "#BFCAD6" },
      ],
    },
    {
      id: "2022-balancing-act",
      year: 2022,
      label: "Balancing Act · 平衡法则",
      source: "PANTONE 17-3938 Very Peri · COLOR OF THE YEAR 2022",
      colors: [
        { name: "Burnished Lilac", code: "15-1905", hex: "#C6ABB0" },
        { name: "Lotus", code: "14-1905", hex: "#E2C0BF" },
        { name: "Muted Clay", code: "16-1330", hex: "#D3927E" },
        { name: "Dried Moss", code: "14-0626", hex: "#CDB97E" },
        { name: "Very Peri", code: "17-3938", hex: "#6768AB" },
        { name: "Granite Green", code: "16-5907", hex: "#859F94" },
        { name: "Hawthorn Rose", code: "18-1718", hex: "#8A4B5E" },
        { name: "Elderberry", code: "17-1605", hex: "#9F838F" },
      ],
    },
    {
      id: "2022-wellspring",
      year: 2022,
      label: "Wellspring · 自然源泉",
      source: "PANTONE 17-3938 Very Peri · COLOR OF THE YEAR 2022",
      colors: [
        { name: "Greenbriar", code: "16-6127", hex: "#47996B" },
        { name: "Foliage", code: "16-0237", hex: "#769F51" },
        { name: "Treetop", code: "18-0135", hex: "#446A2F" },
        { name: "Celery", code: "14-0647", hex: "#CFBE54" },
        { name: "Chai Tea", code: "17-0949", hex: "#B3832F" },
        { name: "Dewberry", code: "16-3533", hex: "#8B5795" },
        { name: "Very Peri", code: "17-3938", hex: "#6768AB" },
        { name: "Eggshell Blue", code: "14-4609", hex: "#A1C9C9" },
      ],
    },
    {
      id: "2022-star-of-show",
      year: 2022,
      label: "The Star of the Show · 主角时刻",
      source: "PANTONE 17-3938 Very Peri · COLOR OF THE YEAR 2022",
      colors: [
        { name: "Anthracite", code: "19-4007", hex: "#29282D" },
        { name: "Volcanic Glass", code: "18-3908", hex: "#625C60" },
        { name: "Deep Taupe", code: "18-1312", hex: "#7C6460" },
        { name: "Plaza Taupe", code: "16-1105", hex: "#AEA292" },
        { name: "White Sand", code: "13-0002", hex: "#DBD3D0" },
        { name: "Petrified Oak", code: "17-1115", hex: "#8F7961" },
        { name: "Cloud Dancer", code: "11-4201", hex: "#F0ECE9" },
        { name: "Very Peri", code: "17-3938", hex: "#6768AB" },
      ],
    },
    {
      id: "2022-amusements",
      year: 2022,
      label: "Amusements · 玩乐主义",
      source: "PANTONE 17-3938 Very Peri · COLOR OF THE YEAR 2022",
      colors: [
        { name: "Tawny Orange", code: "17-1341", hex: "#D67D6F" },
        { name: "Very Peri", code: "17-3938", hex: "#6768AB" },
        { name: "Iced Coffee", code: "15-1040", hex: "#B38F6B" },
        { name: "Pink Flambé", code: "18-2133", hex: "#D75079" },
        { name: "Fuchsia Pink", code: "15-2718", hex: "#E188B8" },
        { name: "Paradise Pink", code: "17-1755", hex: "#EA435D" },
        { name: "Cornsilk", code: "13-0932", hex: "#EDC371" },
        { name: "Tourmaline", code: "16-4411", hex: "#85A0AB" },
      ],
    },
  ];
  const toRgb = (hex) => [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
  const palettes = PALETTE_DEFS.map((palette) => {
    const colors = palette.colors.map((color) => ({
      ...color,
      rgb: toRgb(color.hex),
    }));
    return {
      id: palette.id,
      year: palette.year || 2026,
      label: palette.label,
      source: palette.source || "PANTONE 11-4201 Cloud Dancer · COLOR OF THE YEAR 2026",
      colors,
      dark: colors.map((color) => color.rgb),
      light: colors.map((color) => color.rgb),
    };
  });
  const uniqueRecommendations = [];
  const recommendationKeys = new Set();
  palettes.forEach((palette) => {
    palette.colors.forEach((color) => {
      if (!recommendationKeys.has(color.hex)) {
        recommendationKeys.add(color.hex);
        uniqueRecommendations.push(color);
      }
    });
  });

  const query = new URLSearchParams(window.location.search);
  let savedTheme = "";
  let savedPalette = "";
  try {
    savedTheme = window.localStorage.getItem("voice-orb-theme") || "";
    savedPalette = window.localStorage.getItem("voice-orb-palette") || "";
  } catch (error) {
    savedTheme = "";
    savedPalette = "";
  }
  const requestedTheme = query.get("theme") || savedTheme;
  const requestedPalette = query.get("palette") || savedPalette;
  const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
  window.VOICE_PARAM_GROUPS = GROUPS;
  window.VOICE_PARAMS = params;
  window.VOICE_COLOR_PALETTES = palettes;
  window.VOICE_PANTONE_RECOMMENDATIONS = uniqueRecommendations;
  window.VOICE_PANTONE_YEARS = [...new Set(palettes.map((palette) => palette.year))]
    .sort((a, b) => b - a);
  window.VOICE_PANTONE_2026_RECOMMENDATIONS = uniqueRecommendations;
  window.VOICE_CURRENT_PALETTE = palettes.find((palette) => palette.id === requestedPalette) || palettes[0];
  window.VOICE_DEV = query.get("dev") === "1";
  window.VOICE_AUDIO_MODE = query.get("audio") === "mic" ? "mic" : "demo";
  window.VOICE_DEFAULT_BG = window.VOICE_DEFAULT_BG || "./assets/field-canvas.svg";
  window.VOICE_LIGHT_BG = window.VOICE_LIGHT_BG || "./assets/field-canvas-light.svg";
  window.VOICE_INITIAL_THEME = ["dark", "light"].includes(requestedTheme)
    ? requestedTheme
    : (prefersLight ? "light" : "dark");
  window.VOICE_THEME_VALUE = window.VOICE_INITIAL_THEME === "light" ? 1 : 0;
})();
