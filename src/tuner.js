/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: window.VOICE_PARAM_GROUPS, window.VOICE_PARAMS, and ?dev=1.
OUTPUT: Optional compact panel for App parameters and the four voice states.
POS: Review-only control surface; production prototype never depends on it.
*/
(function () {
  const params = window.VOICE_PARAMS;
  const groups = window.VOICE_PARAM_GROUPS;
  if (!window.VOICE_DEV || !params || !groups) {
    return;
  }

  const style = document.createElement("style");
  style.textContent = `
    #voice-dev { position:fixed; top:12px; left:12px; z-index:80; width:min(292px,calc(100vw - 24px));
      max-height:calc(100svh - 24px); overflow:auto; border:1px solid rgba(255,255,255,.14);
      border-radius:18px; background:rgba(12,18,15,.88); color:#f4f7f5;
      box-shadow:0 22px 70px rgba(0,0,0,.38); backdrop-filter:blur(20px);
      font:12px/1.45 system-ui,-apple-system,"PingFang SC",sans-serif; }
    #voice-dev header { position:sticky; top:0; z-index:1; display:flex; align-items:center;
      justify-content:space-between; min-height:48px; padding:0 13px; border-bottom:1px solid rgba(255,255,255,.09);
      background:rgba(12,18,15,.94); font-size:13px; font-weight:750; }
    #voice-dev header button { min-height:32px; padding:0 9px; border:1px solid rgba(255,255,255,.14);
      border-radius:9px; background:rgba(255,255,255,.06); color:inherit; font:inherit; }
    #voice-dev .body { padding:10px 13px 14px; }
    #voice-dev .themes { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px; }
    #voice-dev .themes button { min-height:34px; border:1px solid rgba(255,255,255,.12);
      border-radius:10px; background:rgba(255,255,255,.055); color:#dfe8e2; font:700 12px/1 inherit; }
    #voice-dev .themes button.is-active { border-color:rgba(217,235,168,.52); background:rgba(217,235,168,.16); color:#f3f9e7; }
    #voice-dev .palette-picker { margin:8px 0 10px; }
    #voice-dev .palette-selectors { display:grid; grid-template-columns:72px minmax(0,1fr); gap:7px; }
    #voice-dev .palette-picker label { display:grid; gap:4px; color:#aebbb3; font-size:11px; font-weight:700; }
    #voice-dev .palette-picker select { width:100%; min-width:0; min-height:32px; border:1px solid rgba(255,255,255,.14);
      border-radius:9px; background-color:#18231d; color:#f7faf6; padding:0 8px;
      font:700 12px/1.25 inherit; color-scheme:dark; }
    #voice-dev .palette-picker select option,
    #voice-dev .palette-picker select optgroup {
      background-color:#18231d; color:#f7faf6; font:600 12px/1.35 system-ui,-apple-system,"PingFang SC",sans-serif;
    }
    #voice-dev .palette-picker select:focus-visible {
      outline:2px solid rgba(217,235,168,.72); outline-offset:1px;
    }
    #voice-dev .palette-source { margin:5px 0 0; color:#7f9187; font-size:10px; line-height:1.35; }
    #voice-dev .swatch-head { display:flex; align-items:center; justify-content:space-between;
      margin:9px 0 5px; color:#aebbb3; font-size:11px; font-weight:700; }
    #voice-dev .swatch-head span { color:#7f9187; font-size:10px; font-weight:500; }
    #voice-dev .recommendations { display:grid; grid-template-columns:repeat(8,1fr); gap:4px;
      max-height:118px; overflow-y:auto; padding:1px 2px 1px 1px; scrollbar-width:thin; }
    #voice-dev .recommendations button { aspect-ratio:1; min-width:0; padding:0; border:1px solid rgba(255,255,255,.13);
      border-radius:5px; cursor:pointer; }
    #voice-dev .recommendations button:hover { transform:scale(1.08); border-color:rgba(255,255,255,.55); }
    #voice-dev .editable-slots { display:grid; grid-template-columns:repeat(8,1fr); gap:4px; }
    #voice-dev .color-slot { position:relative; aspect-ratio:1; padding:0; border:2px solid transparent;
      border-radius:7px; cursor:pointer; box-shadow:inset 0 0 0 1px rgba(255,255,255,.18); }
    #voice-dev .color-slot span { position:absolute; right:2px; bottom:1px; color:white;
      font:800 9px/1 system-ui; text-shadow:0 1px 3px #000; }
    #voice-dev .color-slot.is-active { border-color:#e6f1cb; box-shadow:0 0 0 2px rgba(217,235,168,.22); }
    #voice-dev .free-color { position:absolute; width:1px; height:1px; opacity:0; pointer-events:none; }
    #voice-dev .exports { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin:10px 0 2px; }
    #voice-dev .exports button { min-height:38px; border:1px solid rgba(255,255,255,.16);
      border-radius:10px; background:rgba(255,255,255,.075); color:#f4f7f5; font:750 12px/1 inherit; }
    #voice-dev .exports button:hover { background:rgba(255,255,255,.13); }
    #voice-dev .export-status { min-height:17px; margin:6px 0 2px; color:#9fb0a6; font-size:11px; }
    #voice-dev .states { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin-bottom:12px; }
    #voice-dev .states button { min-height:36px; padding:0 4px; border:1px solid rgba(255,255,255,.12);
      border-radius:10px; background:rgba(255,255,255,.055); color:#dfe8e2; font:700 12px/1 inherit; }
    #voice-dev .states button:active { background:rgba(247,255,225,.18); }
    #voice-dev h4 { margin:13px 0 7px; color:#aebbb3; font-size:11px; font-weight:700; letter-spacing:.04em; }
    #voice-dev .row { margin:8px 0; }
    #voice-dev .lab { display:flex; justify-content:space-between; gap:10px; margin-bottom:3px; }
    #voice-dev .lab b { font-weight:550; }
    #voice-dev .lab output { color:#cad5ce; font-variant-numeric:tabular-nums; }
    #voice-dev input[type=range] { width:100%; height:20px; accent-color:#d9e8be; }
    #voice-dev footer { display:flex; gap:7px; margin-top:12px; }
    #voice-dev footer button { flex:1; min-height:36px; border:1px solid rgba(255,255,255,.14);
      border-radius:10px; background:rgba(255,255,255,.06); color:#f4f7f5; font:700 12px/1 inherit; }
  `;
  document.head.appendChild(style);

  const panel = document.createElement("aside");
  panel.id = "voice-dev";
  let html = `<header><span>语音入口 · 状态与参数</span><button type="button" data-close>隐藏</button></header><div class="body">`;
  html += `<div class="themes">
    <button data-theme="dark">黑色主题</button><button data-theme="light">白色主题</button>
  </div>`;
  html += `<div class="palette-picker">
    <div class="palette-selectors">
      <label>年份
        <select data-palette-year aria-label="Pantone 年度">
          ${window.VOICE_PANTONE_YEARS.map((year) => `<option value="${year}">${year}</option>`).join("")}
        </select>
      </label>
      <label>官方配色
        <select data-palette-select aria-label="Pantone 官方配色"></select>
      </label>
    </div>
    <p class="palette-source" data-palette-source></p>
    <div class="swatch-head"><b>官方推荐色</b><span>点击写入当前色槽</span></div>
    <div class="recommendations" data-recommendations aria-label="Pantone 2026 官方推荐色"></div>
    <div class="swatch-head"><b>自由色域</b><span data-slot-caption>槽 1 · 系统取色器</span></div>
    <div class="editable-slots" data-editable-slots aria-label="八个可编辑色槽"></div>
    <input class="free-color" data-free-color type="color" value="#F0EFEB" aria-label="自由选择颜色">
  </div>`;
  html += `<div class="exports">
    <button type="button" data-export="web">导出 Web</button>
    <button type="button" data-export="flutter">导出 Flutter</button>
  </div><p class="export-status" data-export-status>导出会使用当前调参快照</p>`;
  html += `<div class="states">
    <button data-mode="idle">待机</button><button data-mode="listening">聆听</button>
    <button data-mode="thinking">理解</button><button data-mode="error">失败</button>
  </div>`;
  groups.forEach((group) => {
    html += `<h4>${group.title}</h4>`;
    group.items.forEach((item) => {
      html += `<label class="row"><span class="lab"><b>${item.label}</b>
        <output id="out-${item.key}">${params[item.key]}</output></span>
        <input type="range" data-key="${item.key}" min="${item.min}" max="${item.max}"
          step="${item.step}" value="${params[item.key]}"></label>`;
    });
  });
  html += `<footer><button type="button" data-reset>恢复基线</button></footer></div>`;
  panel.innerHTML = html;
  document.body.appendChild(panel);

  panel.querySelector("[data-close]").addEventListener("click", () => {
    panel.remove();
  });
  panel.querySelectorAll("input[type=range]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.dataset.key;
      params[key] = Number(input.value);
      panel.querySelector(`#out-${key}`).textContent = params[key];
      window.dispatchEvent(new CustomEvent("voice-params-change", { detail: { key } }));
    });
  });
  panel.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VOICE_APP?.forceMode(button.dataset.mode);
    });
  });
  panel.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VOICE_APP?.setTheme(button.dataset.theme);
      panel.querySelectorAll("[data-theme]").forEach((item) => {
        item.classList.toggle("is-active", item.dataset.theme === button.dataset.theme);
      });
    });
  });
  const paletteYear = panel.querySelector("[data-palette-year]");
  const paletteSelect = panel.querySelector("[data-palette-select]");
  const paletteSource = panel.querySelector("[data-palette-source]");
  const recommendations = panel.querySelector("[data-recommendations]");
  const editableSlots = panel.querySelector("[data-editable-slots]");
  const freeColor = panel.querySelector("[data-free-color]");
  const slotCaption = panel.querySelector("[data-slot-caption]");
  let activeSlot = 0;

  function rgbCss(rgb) {
    return `rgb(${rgb.map((value) => Math.round(value * 255)).join(" ")})`;
  }

  function renderPalette(palette) {
    if (!palette) {
      return;
    }
    paletteYear.value = String(palette.year);
    const yearPalettes = window.VOICE_COLOR_PALETTES.filter(
      (item) => item.year === palette.year,
    );
    paletteSelect.innerHTML = yearPalettes.map((item) =>
      `<option value="${item.id}">${item.label}</option>`).join("");
    paletteSelect.value = palette.id;
    paletteSource.textContent = palette.source;
    editableSlots.innerHTML = palette.colors.slice(0, 8).map((color, index) =>
      `<button class="color-slot${index === activeSlot ? " is-active" : ""}" type="button"
        data-slot="${index}" style="background:${color.hex}" title="色槽 ${index + 1}：${color.name} ${color.code || color.hex}">
        <span>${index + 1}</span></button>`).join("");
    editableSlots.querySelectorAll("[data-slot]").forEach((button) => {
      button.addEventListener("click", () => {
        activeSlot = Number(button.dataset.slot);
        editableSlots.querySelectorAll("[data-slot]").forEach((item) => {
          item.classList.toggle("is-active", item === button);
        });
        const color = palette.colors[activeSlot];
        slotCaption.textContent = `槽 ${activeSlot + 1} · ${color.name}`;
        freeColor.value = color.hex;
        freeColor.click();
      });
    });
    const activeColor = palette.colors[activeSlot];
    if (activeColor) {
      slotCaption.textContent = `槽 ${activeSlot + 1} · ${activeColor.name}`;
      freeColor.value = activeColor.hex;
    }
  }

  recommendations.innerHTML = window.VOICE_PANTONE_2026_RECOMMENDATIONS.map((color) =>
    `<button type="button" data-recommendation="${color.hex}"
      style="background:${color.hex}"
      title="${color.name}${color.code ? ` · ${color.code}` : ""} · ${color.hex}"></button>`).join("");
  recommendations.querySelectorAll("[data-recommendation]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VOICE_APP?.setPaletteColor(activeSlot, button.dataset.recommendation);
    });
  });

  paletteSelect.addEventListener("change", () => {
    window.VOICE_APP?.setPalette(paletteSelect.value);
  });
  paletteYear.addEventListener("change", () => {
    const year = Number(paletteYear.value);
    const first = window.VOICE_COLOR_PALETTES.find((palette) => palette.year === year);
    if (first) {
      window.VOICE_APP?.setPalette(first.id);
    }
  });
  freeColor.addEventListener("input", () => {
    window.VOICE_APP?.setPaletteColor(activeSlot, freeColor.value);
  });
  window.addEventListener("voice-palette-change", (event) => {
    renderPalette(event.detail.palette);
  });
  window.addEventListener("voice-theme-change", () => {
    renderPalette(window.VOICE_CURRENT_PALETTE);
  });
  renderPalette(window.VOICE_CURRENT_PALETTE);
  const exportStatus = panel.querySelector("[data-export-status]");
  panel.querySelectorAll("[data-export]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = button.dataset.export;
      button.disabled = true;
      exportStatus.textContent = target === "web" ? "正在打包 Web…" : "正在打包 Flutter…";
      try {
        if (target === "web") {
          await window.VOICE_EXPORT.exportWeb();
          exportStatus.textContent = "Web 组件 ZIP 已生成";
        } else {
          await window.VOICE_EXPORT.exportFlutter();
          exportStatus.textContent = "Flutter 包 ZIP 已生成";
        }
      } catch (error) {
        exportStatus.textContent = error.message || "导出失败";
      } finally {
        button.disabled = false;
      }
    });
  });
  window.addEventListener("voice-theme-change", (event) => {
    panel.querySelectorAll("[data-theme]").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.theme === event.detail.theme);
    });
  });
  panel.querySelector("[data-reset]").addEventListener("click", () => {
    groups.forEach((group) => {
      group.items.forEach((item) => {
        params[item.key] = item.def;
        const input = panel.querySelector(`input[data-key="${item.key}"]`);
        input.value = item.def;
        panel.querySelector(`#out-${item.key}`).textContent = item.def;
      });
    });
    window.dispatchEvent(new CustomEvent("voice-params-change", { detail: { key: "reset" } }));
  });
  ["pointerdown", "pointerup", "click"].forEach((eventName) => {
    panel.addEventListener(eventName, (event) => event.stopPropagation());
  });
})();
