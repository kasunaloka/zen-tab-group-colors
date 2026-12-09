// ==UserScript==
// @name           Zen Tab Group Colors
// @description    Pick a custom color and icon for each Zen sidebar folder.
// @include        main
// ==/UserScript==

(() => {
  "use strict";

  const PREF = "extensions.zentabgroupcolors.map";
  const MENU_ID = "ztgc-change-color";
  const PANEL_ID = "ztgc-picker-panel";
  const POPUP_ID = "zenFolderActions";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const HTML_NS = "http://www.w3.org/1999/xhtml";

  const PRESETS = [
    "#00149E", "#0A8738", "#940000", "#F4B400", "#E2E4E8", "#374151",
    "#1D4ED8", "#0F766E", "#5B21B6", "#9D174D", "#C2410C", "#4338CA",
    "#0284C7", "#16A34A", "#DC2626", "#9333EA", "#EA580C", "#4ECDC4"
  ];

  // Crisp Lucide-style 24x24 stroke icons (built with createElementNS for CSP safety).
  const ICONS = [
    { id: "folder", label: "Folder", shapes: [
      ["path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]
    ] },
    { id: "home", label: "Home", shapes: [
      ["path", { d: "M3 10.5 12 3l9 7.5" }],
      ["path", { d: "M5 9.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" }]
    ] },
    { id: "briefcase", label: "Work", shapes: [
      ["rect", { x: "3", y: "7", width: "18", height: "13", rx: "2" }],
      ["path", { d: "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
    ] },
    { id: "code", label: "Code", shapes: [
      ["path", { d: "m8 8-4 4 4 4" }],
      ["path", { d: "m16 8 4 4-4 4" }],
      ["path", { d: "m14 5-4 14" }]
    ] },
    { id: "chat", label: "Messages", shapes: [
      ["path", { d: "M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0z" }]
    ] },
    { id: "star", label: "Star", shapes: [
      ["path", { d: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" }]
    ] },
    { id: "heart", label: "Heart", shapes: [
      ["path", { d: "M12 20s-7-4.5-9-8.5C1.5 8.5 3.5 5 7 5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.5 0 5.5 3.5 4 6.5-2 4-9 8.5-9 8.5z" }]
    ] },
    { id: "gamepad", label: "Gaming", shapes: [
      ["rect", { x: "2", y: "6", width: "20", height: "12", rx: "4" }],
      ["path", { d: "M6 12h4M8 10v4" }],
      ["circle", { cx: "15.5", cy: "11", r: "0.9", fill: "currentColor" }],
      ["circle", { cx: "17.5", cy: "13", r: "0.9", fill: "currentColor" }]
    ] },
    { id: "music", label: "Music", shapes: [
      ["path", { d: "M9 18V6l11-2v12" }],
      ["circle", { cx: "6.5", cy: "18", r: "2.5" }],
      ["circle", { cx: "17.5", cy: "16", r: "2.5" }]
    ] },
    { id: "video", label: "Video", shapes: [
      ["rect", { x: "3", y: "6", width: "13", height: "12", rx: "2" }],
      ["path", { d: "m16 10 5-3v10l-5-3z" }]
    ] },
    { id: "book", label: "Study", shapes: [
      ["path", { d: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" }],
      ["path", { d: "M4 5.5V22" }]
    ] },
    { id: "cart", label: "Shopping", shapes: [
      ["path", { d: "M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H6" }],
      ["circle", { cx: "9.5", cy: "19.5", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "17.5", cy: "19.5", r: "1.2", fill: "currentColor" }]
    ] },
    { id: "globe", label: "Web", shapes: [
      ["circle", { cx: "12", cy: "12", r: "9" }],
      ["path", { d: "M3 12h18" }],
      ["path", { d: "M12 3a13 13 0 0 1 0 18 13 13 0 0 1 0-18z" }]
    ] },
    { id: "bolt", label: "Quick", shapes: [
      ["path", { d: "M13 2 4 14h7l-1 8 9-12h-7z" }]
    ] },
    { id: "flame", label: "Hot", shapes: [
      ["path", { d: "M12 3c2 3 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.3-4.6 3-6.2 0 2 1 3.2 2 3.2-.5-2.5 0-5 1-7z" }]
    ] },
    { id: "shield", label: "Private", shapes: [
      ["path", { d: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" }]
    ] },
    { id: "rocket", label: "Projects", shapes: [
      ["path", { d: "M14 4c3 0 6 1 6 6-3 3-6 5-9 6l-3-3c1-3 3-6 6-9z" }],
      ["path", { d: "M9 15 5 19" }],
      ["circle", { cx: "14.5", cy: "9.5", r: "1", fill: "currentColor" }]
    ] },
    { id: "sparkles", label: "AI", shapes: [
      ["path", { d: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" }],
      ["path", { d: "M19 3v3M17.5 4.5h3" }]
    ] },
    { id: "pin", label: "Pinned", shapes: [
      ["path", { d: "M12 17v5" }],
      ["path", { d: "M8 4h8l-1.5 5 2.5 3H7l2.5-3z" }]
    ] },
    { id: "coffee", label: "Chill", shapes: [
      ["path", { d: "M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" }],
      ["path", { d: "M16 9h2a2.5 2.5 0 0 1 0 5h-2" }],
      ["path", { d: "M7 4v2M11 4v2" }]
    ] },
    { id: "terminal", label: "Terminal", shapes: [
      ["rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }],
      ["path", { d: "m7 10 3 2.5L7 15" }],
      ["path", { d: "M12 15h5" }]
    ] },
    { id: "bookmark", label: "Bookmarks", shapes: [
      ["path", { d: "M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4z" }]
    ] },
    { id: "mail", label: "Mail", shapes: [
      ["rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }],
      ["path", { d: "m3 7 9 6 9-6" }]
    ] },
    { id: "cloud", label: "Cloud", shapes: [
      ["path", { d: "M17.5 19H7a4.5 4.5 0 0 1-.5-8.97A5.5 5.5 0 0 1 17 9a4 4 0 0 1 .5 10z" }]
    ] },
    { id: "database", label: "Database", shapes: [
      ["ellipse", { cx: "12", cy: "6", rx: "8", ry: "3" }],
      ["path", { d: "M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6" }],
      ["path", { d: "M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" }]
    ] },
    { id: "cpu", label: "Tech", shapes: [
      ["rect", { x: "6", y: "6", width: "12", height: "12", rx: "2" }],
      ["rect", { x: "9", y: "9", width: "6", height: "6" }],
      ["path", { d: "M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" }]
    ] },
    { id: "palette", label: "Design", shapes: [
      ["path", { d: "M12 3a9 9 0 1 0 0 18 1.8 1.8 0 0 0 1.8-1.8c0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2a1.8 1.8 0 0 1 1.8-1.8H17a4 4 0 0 0 4-4 9 9 0 0 0-9-8z" }],
      ["circle", { cx: "7.5", cy: "11", r: "1", fill: "currentColor" }],
      ["circle", { cx: "10.5", cy: "7.5", r: "1", fill: "currentColor" }],
      ["circle", { cx: "15", cy: "8.5", r: "1", fill: "currentColor" }]
    ] },
    { id: "camera", label: "Photos", shapes: [
      ["path", { d: "M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" }],
      ["circle", { cx: "12", cy: "14", r: "3.5" }]
    ] },
    { id: "headphones", label: "Audio", shapes: [
      ["path", { d: "M4 14v-2a8 8 0 1 1 16 0v2" }],
      ["rect", { x: "3", y: "14", width: "4", height: "6", rx: "1.5" }],
      ["rect", { x: "17", y: "14", width: "4", height: "6", rx: "1.5" }]
    ] },
    { id: "tv", label: "Streaming", shapes: [
      ["rect", { x: "2", y: "6", width: "20", height: "13", rx: "2" }],
      ["path", { d: "m16 2-4 4-4-4" }]
    ] },
    { id: "dollar", label: "Finance", shapes: [
      ["path", { d: "M12 2v20" }],
      ["path", { d: "M16.5 6.5A4 4 0 0 0 12 4.5c-2.5 0-4 1.3-4 3.2 0 4.2 8.5 2.5 8.5 7 0 2-1.8 3.8-4.5 3.8a4.3 4.3 0 0 1-4.5-2.3" }]
    ] },
    { id: "map", label: "Travel", shapes: [
      ["path", { d: "M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" }],
      ["circle", { cx: "12", cy: "11", r: "2" }]
    ] },
    { id: "users", label: "Social", shapes: [
      ["circle", { cx: "9", cy: "8", r: "3.5" }],
      ["path", { d: "M3 19a6 6 0 0 1 12 0" }],
      ["circle", { cx: "17", cy: "9", r: "2.5" }],
      ["path", { d: "M17 14a4.5 4.5 0 0 1 4 4.5" }]
    ] },
    { id: "wrench", label: "Tools", shapes: [
      ["path", { d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" }]
    ] },
    { id: "tree", label: "Tree", shapes: [
      ["path", { d: "M12 3 6.5 11h3.5L5.5 17h13L14 11h3.5z" }],
      ["path", { d: "M12 17v4" }]
    ] },
    { id: "leaf", label: "Nature", shapes: [
      ["path", { d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" }],
      ["path", { d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" }]
    ] },
    { id: "sun", label: "Sun", shapes: [
      ["circle", { cx: "12", cy: "12", r: "4" }],
      ["path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" }]
    ] },
    { id: "moon", label: "Moon", shapes: [
      ["path", { d: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" }]
    ] },
    { id: "mountain", label: "Mountain", shapes: [
      ["path", { d: "m8 3 4 8 5-5 5 14H2z" }]
    ] },
    { id: "droplet", label: "Water", shapes: [
      ["path", { d: "M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" }]
    ] },
    { id: "flower", label: "Flower", shapes: [
      ["circle", { cx: "12", cy: "12", r: "2.5" }],
      ["path", { d: "M12 3a2.5 2.5 0 0 1 2.5 2.5c0 1.4-2.5 4-2.5 4s-2.5-2.6-2.5-4A2.5 2.5 0 0 1 12 3z" }],
      ["path", { d: "M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.4 2.5-4 2.5-4s2.5 2.6 2.5 4A2.5 2.5 0 0 1 12 21z" }],
      ["path", { d: "M3 12a2.5 2.5 0 0 1 2.5-2.5c1.4 0 4 2.5 4 2.5s-2.6 2.5-4 2.5A2.5 2.5 0 0 1 3 12z" }],
      ["path", { d: "M21 12a2.5 2.5 0 0 1-2.5 2.5c-1.4 0-4-2.5-4-2.5s2.6-2.5 4-2.5A2.5 2.5 0 0 1 21 12z" }]
    ] }
  ];

  const ICON_MAP = new Map(ICONS.map((icon) => [icon.id, icon]));

  const readMap = () => {
    try { return JSON.parse(Services.prefs.getStringPref(PREF, "{}")); }
    catch (_) { return {}; }
  };
  const writeMap = (map) => Services.prefs.setStringPref(PREF, JSON.stringify(map));

  const folderId = (folder) => {
    if (!folder.id) folder.id = `ztgc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return folder.id;
  };

  const validColor = (value) => /^#[0-9a-f]{6}$/i.test(value || "");

  function normalizeEntry(raw) {
    if (typeof raw === "string") {
      return { color: validColor(raw) ? raw.toUpperCase() : null, icon: null };
    }
    if (raw && typeof raw === "object") {
      const color = validColor(raw.color) ? raw.color.toUpperCase() : null;
      const icon = typeof raw.icon === "string" && raw.icon.trim() ? raw.icon.trim() : null;
      return { color, icon };
    }
    return { color: null, icon: null };
  }

  function getContrastColor(hex) {
    if (!validColor(hex)) return "#171717";
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    return luminance >= 145 ? "#171717" : "#F8F9FA";
  }

  function createSvgIcon(iconId) {
    const def = ICON_MAP.get(iconId);
    if (!def) return null;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    for (const [tag, attrs] of def.shapes) {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.append(el);
    }
    return svg;
  }

  function renderIconInto(container, iconValue) {
    container.replaceChildren();
    if (!iconValue) return false;
    if (ICON_MAP.has(iconValue)) {
      const svg = createSvgIcon(iconValue);
      if (svg) {
        container.append(svg);
        return true;
      }
      return false;
    }
    container.textContent = iconValue;
    return true;
  }

  function applyIcon(folder, iconValue) {
    const labelContainer = folder.querySelector(":scope > .tab-group-label-container");
    if (!labelContainer) return;
    let iconNode = labelContainer.querySelector(":scope > .ztgc-folder-icon");

    if (!iconValue) {
      if (iconNode) iconNode.remove();
      folder.removeAttribute("ztgc-has-icon");
      return;
    }

    folder.setAttribute("ztgc-has-icon", "true");
    if (iconNode && iconNode.dataset.ztgcIcon === iconValue) return;

    if (!iconNode) {
      iconNode = make("span", { class: "ztgc-folder-icon" });
      const labelEl = labelContainer.querySelector(":scope > .tab-group-label");
      if (labelEl) labelContainer.insertBefore(iconNode, labelEl);
      else labelContainer.prepend(iconNode);
    }
    iconNode.dataset.ztgcIcon = iconValue;
    renderIconInto(iconNode, iconValue);
  }

  function apply(folder, entry) {
    if (!folder) return;
    const { color, icon } = normalizeEntry(entry);

    if (!color) {
      folder.style.removeProperty("--zen-primary-color");
      folder.style.removeProperty("--ztgc-folder-color");
      folder.style.removeProperty("--ztgc-folder-fg");
      folder.removeAttribute("ztgc-colored");
    } else {
      folder.style.setProperty("--zen-primary-color", color);
      folder.style.setProperty("--ztgc-folder-color", color);
      folder.style.setProperty("--ztgc-folder-fg", getContrastColor(color));
      folder.setAttribute("ztgc-colored", "true");
    }

    applyIcon(folder, icon);
  }

  function applySaved(root = document) {
    const map = readMap();
    root.querySelectorAll("zen-folder").forEach((folder) => {
      if (folder.id && map[folder.id]) apply(folder, map[folder.id]);
    });
  }

  function getFolderLabel(folder) {
    const labelEl = folder?.querySelector?.(":scope > .tab-group-label-container > .tab-group-label");
    return (labelEl?.textContent || folder?.label || "Tab Group").trim() || "Tab Group";
  }

  let panel, activeFolder, colorInput, hexInput, preview, emojiInput;
  let livePill, livePillIcon, livePillText;
  let selectedIcon = null;
  let contextFolder = null;
  let contextTrigger = null;

  function make(tag, attrs = {}) {
    const node = document.createElementNS(HTML_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "text") node.textContent = value;
      else node.setAttribute(key, value);
    }
    return node;
  }

  function updateLivePreview() {
    if (!livePill) return;
    const color = validColor(colorInput.value) ? colorInput.value.toUpperCase() : PRESETS[0];
    livePill.style.background = color;
    livePill.style.color = getContrastColor(color);
    livePillText.textContent = getFolderLabel(activeFolder);

    if (selectedIcon) {
      renderIconInto(livePillIcon, selectedIcon);
      livePillIcon.style.display = "inline-flex";
    } else {
      livePillIcon.replaceChildren();
      livePillIcon.style.display = "none";
    }
  }

  function setSelectedColor(color) {
    if (!validColor(color)) return;
    const upper = color.toUpperCase();
    colorInput.value = upper;
    hexInput.value = upper;
    preview.style.background = upper;
    panel.querySelectorAll(".ztgc-swatch").forEach((swatch) => {
      swatch.classList.toggle("selected", swatch.dataset.color.toLowerCase() === upper.toLowerCase());
    });
    updateLivePreview();
  }

  function setSelectedIcon(iconValue, syncEmojiInput = true) {
    selectedIcon = iconValue ? iconValue.trim() : null;
    const isPreset = !selectedIcon || ICON_MAP.has(selectedIcon);
    panel.querySelectorAll(".ztgc-icon-btn").forEach((btn) => {
      const btnIcon = btn.dataset.icon || null;
      btn.classList.toggle("selected", btnIcon === selectedIcon);
    });
    if (syncEmojiInput && emojiInput) {
      emojiInput.value = isPreset ? "" : selectedIcon;
    }
    updateLivePreview();
  }

  function commitSelection() {
    if (!activeFolder) return;
    const color = colorInput.value.toUpperCase();
    const map = readMap();
    const entry = { color, icon: selectedIcon };
    map[folderId(activeFolder)] = entry;
    writeMap(map);
    apply(activeFolder, entry);
    panel.hidePopup();
  }

  function buildPicker() {
    panel = document.createXULElement("panel");
    panel.id = PANEL_ID;
    panel.setAttribute("type", "arrow");
    panel.setAttribute("noautofocus", "true");
    panel.setAttribute("flip", "both");

    const wrap = make("div", { class: "ztgc-wrap" });

    // Header + Live Preview Pill
    const header = make("div", { class: "ztgc-header" });
    const heading = make("div", { class: "ztgc-heading", text: "Customize Group" });
    livePill = make("div", { class: "ztgc-live-pill" });
    livePillIcon = make("span", { class: "ztgc-live-pill-icon" });
    livePillText = make("span", { class: "ztgc-live-pill-text", text: "Tab Group" });
    livePill.append(livePillIcon, livePillText);
    header.append(heading, livePill);

    // Colors Section
    const colorLabel = make("div", { class: "ztgc-section-label", text: "Color" });
    const palette = make("div", { class: "ztgc-palette" });
    PRESETS.forEach((color) => {
      const swatch = make("button", { class: "ztgc-swatch", type: "button", title: color });
      swatch.dataset.color = color;
      swatch.style.background = color;
      swatch.addEventListener("click", () => setSelectedColor(color));
      palette.append(swatch);
    });

    const customRow = make("div", { class: "ztgc-custom-row" });
    colorInput = make("input", { type: "color", class: "ztgc-color-input", value: PRESETS[0], "aria-label": "Choose custom color" });
    hexInput = make("input", { type: "text", class: "ztgc-hex-input", value: PRESETS[0], maxlength: "7", spellcheck: "false" });
    preview = make("span", { class: "ztgc-preview" });
    preview.style.background = PRESETS[0];

    colorInput.addEventListener("input", () => setSelectedColor(colorInput.value));
    hexInput.addEventListener("change", () => {
      const value = hexInput.value.trim();
      if (validColor(value)) setSelectedColor(value);
      else hexInput.value = colorInput.value.toUpperCase();
    });
    hexInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const value = hexInput.value.trim();
        if (validColor(value)) setSelectedColor(value);
        commitSelection();
      } else if (e.key === "Escape") {
        panel.hidePopup();
      }
    });
    customRow.append(preview, colorInput, hexInput);

    // Icons Section
    const divider = make("div", { class: "ztgc-divider" });
    const iconLabel = make("div", { class: "ztgc-section-label", text: "Icon" });
    const iconGrid = make("div", { class: "ztgc-icons" });

    const noneBtn = make("button", { class: "ztgc-icon-btn", type: "button", title: "No icon" });
    noneBtn.dataset.icon = "";
    noneBtn.append(make("span", { class: "ztgc-icon-none", text: "None" }));
    noneBtn.addEventListener("click", () => setSelectedIcon(null));
    iconGrid.append(noneBtn);

    ICONS.forEach((icon) => {
      const btn = make("button", { class: "ztgc-icon-btn", type: "button", title: icon.label });
      btn.dataset.icon = icon.id;
      const svg = createSvgIcon(icon.id);
      if (svg) btn.append(svg);
      btn.addEventListener("click", () => setSelectedIcon(icon.id));
      iconGrid.append(btn);
    });

    const emojiRow = make("div", { class: "ztgc-custom-row" });
    emojiInput = make("input", {
      type: "text",
      class: "ztgc-emoji-input",
      placeholder: "Or paste custom emoji (e.g. 🦇)",
      maxlength: "4",
      spellcheck: "false"
    });
    emojiInput.addEventListener("input", () => {
      const val = emojiInput.value.trim();
      setSelectedIcon(val || null, false);
    });
    emojiInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commitSelection();
      else if (e.key === "Escape") panel.hidePopup();
    });
    emojiRow.append(emojiInput);

    // Actions
    const actions = make("div", { class: "ztgc-actions" });
    const applyBtn = make("button", { class: "ztgc-button primary", type: "button", text: "Apply" });
    const resetBtn = make("button", { class: "ztgc-button", type: "button", text: "Reset" });
    const cancelBtn = make("button", { class: "ztgc-button", type: "button", text: "Cancel" });

    applyBtn.addEventListener("click", commitSelection);
    resetBtn.addEventListener("click", () => {
      if (!activeFolder) return;
      const map = readMap();
      delete map[folderId(activeFolder)];
      writeMap(map);
      apply(activeFolder, null);
      panel.hidePopup();
    });
    cancelBtn.addEventListener("click", () => panel.hidePopup());
    actions.append(applyBtn, resetBtn, cancelBtn);

    wrap.append(header, colorLabel, palette, customRow, divider, iconLabel, iconGrid, emojiRow, actions);
    panel.append(wrap);
    (document.getElementById("mainPopupSet") || document.documentElement).append(panel);
  }

  function openPicker(folder, anchor = folder) {
    if (!folder) return;
    if (!panel) buildPicker();
    activeFolder = folder;
    const saved = normalizeEntry(readMap()[folderId(folder)]);
    setSelectedColor(saved.color || PRESETS[0]);
    setSelectedIcon(saved.icon || null);
    panel.openPopup(anchor || folder, "bottomcenter topleft", 0, 6, false, false);
  }

  // Add a customize action to Zen's folder context menu.
  document.addEventListener("popupshowing", (event) => {
    const popup = event.target;
    if (!popup || popup.id !== POPUP_ID) return;
    const trigger = popup.triggerNode;
    const folder = trigger?.closest?.("zen-folder");
    if (!folder) return;

    contextFolder = folder;
    contextTrigger = trigger;

    let item = document.getElementById(MENU_ID);
    if (!item) {
      item = document.createXULElement("menuitem");
      item.id = MENU_ID;
      item.setAttribute("label", "Customize Group Color & Icon…");
      item.addEventListener("command", () => openPicker(contextFolder, contextTrigger));
      popup.append(document.createXULElement("menuseparator"), item);
    }
  }, true);

  // When Zen inserts a new folder into the sidebar, open the picker once.
  const recentlyPrompted = new WeakSet();
  function watchNewFolders() {
    const root = document.getElementById("tabbrowser-tabs") || document.documentElement;
    const observer = new MutationObserver((records) => {
      let needsApply = false;
      for (const record of records) {
        for (const node of record.addedNodes || []) {
          if (!(node instanceof Element)) continue;
          const folders = [];
          if (node.matches?.("zen-folder")) folders.push(node);
          node.querySelectorAll?.("zen-folder").forEach((folder) => folders.push(folder));
          for (const folder of folders) {
            needsApply = true;
            if (recentlyPrompted.has(folder) || folder.hasAttribute("ztgc-skip-prompt") || readMap()[folder.id]) continue;
            recentlyPrompted.add(folder);
            folderId(folder);
            window.setTimeout(() => {
              if (folder.isConnected && !folder.hasAttribute("ztgc-skip-prompt") && !readMap()[folder.id]) {
                openPicker(folder, folder);
              }
            }, 450);
          }
        }
      }
      if (needsApply) applySaved();
    });
    observer.observe(root, { childList: true, subtree: true });
  }

  function init() {
    applySaved();
    watchNewFolders();
    window.addEventListener("SSWindowStateReady", () => applySaved());

    // Live-sync when another mod (e.g. Zen AI Commander) updates folder colors/icons.
    const prefObserver = {
      observe() {
        applySaved();
      }
    };
    Services.prefs.addObserver(PREF, prefObserver);
    window.addEventListener("unload", () => {
      try { Services.prefs.removeObserver(PREF, prefObserver); } catch {}
    }, { once: true });
  }

  if (document.readyState === "complete") init();
  else window.addEventListener("load", init, { once: true });
})();
