import { App, PluginSettingTab, setIcon } from "obsidian";
import type AizomeTagsPlugin from "./main";
import { PALETTE, normalizeHex, softBackground, swatchId } from "./colors";
import { Strings, currentStrings } from "./i18n";
import { DEFAULT_SETTINGS, MATCH_MODES, TagRule, parseNames, previewStyle } from "./rules";

export class AizomeTagsSettingTab extends PluginSettingTab {
  private t: Strings = currentStrings();
  private previewEl: HTMLElement | null = null;
  private openPicker: number | "default" | null = null;

  constructor(app: App, private plugin: AizomeTagsPlugin) {
    super(app, plugin);
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("aizome-tags-settings");
    this.t = currentStrings();
    const t = this.t;
    const s = this.plugin.settings;

    // 標題列：說明＋預設色
    const head = containerEl.createDiv("aizome-tags-head");
    const intro = head.createDiv();
    intro.createDiv({ cls: "aizome-tags-title", text: t.title });
    intro.createDiv({ cls: "aizome-tags-muted", text: t.intro });
    const def = head.createEl("button", { cls: "aizome-tags-default", attr: { "aria-label": t.changeDefaultColor } });
    def.createSpan({ text: t.defaultColor });
    this.dot(def, s.defaultColor);
    def.createSpan({ text: this.colorName(s.defaultColor) });
    def.onclick = () => {
      this.openPicker = this.openPicker === "default" ? null : "default";
      this.display();
    };
    if (this.openPicker === "default") {
      this.picker(containerEl, s.defaultColor, (c) => {
        s.defaultColor = c;
      });
    }

    // 屬性也上色
    const toggleRow = containerEl.createEl("label", { cls: "aizome-tags-toggle-row" });
    toggleRow.createSpan({ text: t.propertyTags });
    const toggle = toggleRow.createDiv({ cls: "checkbox-container" });
    if (s.propertyTags) toggle.addClass("is-enabled");
    toggle.setAttr("role", "switch");
    toggle.setAttr("aria-checked", String(s.propertyTags));
    toggle.setAttr("tabindex", "0");
    const flip = () => {
      s.propertyTags = !s.propertyTags;
      toggle.toggleClass("is-enabled", s.propertyTags);
      toggle.setAttr("aria-checked", String(s.propertyTags));
      this.plugin.changed();
    };
    toggle.onclick = (e) => {
      e.preventDefault();
      flip();
    };
    toggle.onkeydown = (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        flip();
      }
    };

    // 規則表
    const header = containerEl.createDiv("aizome-tags-grid aizome-tags-colhead");
    [t.tagNames, t.matchMode, t.color, ""].forEach((text) => header.createSpan({ text }));

    const list = containerEl.createDiv("aizome-tags-rules");
    s.rules.forEach((rule, i) => this.ruleRow(list, rule, i));

    const actions = containerEl.createDiv("aizome-tags-actions");
    const add = actions.createEl("button", { cls: "aizome-tags-add", text: t.addRule });
    add.onclick = () => {
      const used = new Set(s.rules.map((r) => r.color));
      const color = PALETTE.find((p) => !used.has(p.color))?.color ?? PALETTE[0].color;
      s.rules.push({ names: "", match: "prefix", color });
      this.openPicker = null;
      this.plugin.changed();
      this.display();
      const inputs = containerEl.querySelectorAll<HTMLInputElement>(".aizome-tags-names");
      inputs[inputs.length - 1]?.focus();
    };
    const reset = actions.createEl("button", { cls: "aizome-tags-reset", text: t.resetRules });
    // 按兩次才還原：手機上沒有確認視窗，這樣比較不會誤按
    reset.onclick = () => {
      if (!reset.hasClass("is-armed")) {
        reset.addClass("is-armed");
        reset.setText(t.resetConfirm);
        window.setTimeout(() => {
          reset.removeClass("is-armed");
          reset.setText(t.resetRules);
        }, 4000);
        return;
      }
      const fresh = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
      s.rules = fresh.rules;
      s.defaultColor = fresh.defaultColor;
      this.openPicker = null;
      this.plugin.changed();
      this.display();
    };

    // 預覽
    this.previewEl = containerEl.createDiv("aizome-tags-preview");
    this.renderPreview();

    containerEl.createDiv({
      cls: "aizome-tags-muted aizome-tags-foot",
      text: t.foot,
    });
  }

  private ruleRow(list: HTMLElement, rule: TagRule, i: number) {
    const t = this.t;
    const s = this.plugin.settings;
    const wrap = list.createDiv("aizome-tags-rule");
    const row = wrap.createDiv("aizome-tags-grid");

    const names = row.createEl("input", {
      cls: "aizome-tags-names",
      attr: { type: "text", placeholder: t.namesPlaceholder, "aria-label": t.ruleNames(i + 1) },
    });
    names.value = rule.names;
    names.oninput = () => {
      rule.names = names.value;
      this.plugin.changed();
      this.renderPreview();
    };

    const select = row.createEl("select", { cls: "dropdown", attr: { "aria-label": t.matchMode } });
    MATCH_MODES.forEach((m) => {
      const opt = select.createEl("option", { text: t.match[m], value: m });
      if (m === rule.match) opt.selected = true;
    });
    select.onchange = () => {
      rule.match = select.value === "contains" ? "contains" : "prefix";
      this.plugin.changed();
      this.renderPreview();
    };

    const colorBtn = row.createEl("button", { cls: "aizome-tags-color", attr: { "aria-label": t.changeColor } });
    this.dot(colorBtn, rule.color);
    this.chip(colorBtn, this.colorName(rule.color), rule.color);
    colorBtn.onclick = () => {
      this.openPicker = this.openPicker === i ? null : i;
      this.display();
    };

    const tools = row.createDiv("aizome-tags-tools");
    this.iconButton(tools, "arrow-up", t.moveUp, i === 0, () => this.move(i, -1));
    this.iconButton(tools, "arrow-down", t.moveDown, i === s.rules.length - 1, () => this.move(i, 1));
    this.iconButton(tools, "trash-2", t.deleteRule, false, () => {
      s.rules.splice(i, 1);
      this.openPicker = null;
      this.plugin.changed();
      this.display();
    });

    if (this.openPicker === i) {
      this.picker(wrap, rule.color, (c) => {
        rule.color = c;
      });
    }
  }

  private move(i: number, delta: number) {
    const rules = this.plugin.settings.rules;
    const j = i + delta;
    if (j < 0 || j >= rules.length) return;
    [rules[i], rules[j]] = [rules[j], rules[i]];
    if (this.openPicker === i) this.openPicker = j;
    else if (this.openPicker === j) this.openPicker = i;
    this.plugin.changed();
    this.display();
  }

  /** 色票列：8 色＋自訂色碼。 */
  private picker(parent: HTMLElement, current: string, set: (c: string) => void) {
    const t = this.t;
    const box = parent.createDiv("aizome-tags-picker");
    const apply = (c: string) => {
      set(c);
      this.plugin.changed();
      this.display();
    };
    for (const sw of PALETTE) {
      const name = t.swatches[sw.id];
      const b = box.createEl("button", { cls: "aizome-tags-swatch", attr: { "aria-label": name, title: name } });
      b.style.background = sw.color;
      if (sw.color === normalizeHex(current)) b.addClass("is-selected");
      b.onclick = () => apply(sw.color);
    }
    const custom = box.createDiv("aizome-tags-custom");
    custom.createSpan({ text: t.custom });
    const native = custom.createEl("input", { attr: { type: "color", "aria-label": t.pickCustomColor } });
    native.value = (normalizeHex(current) ?? "#3E5C8A").toLowerCase();
    const hex = custom.createEl("input", {
      cls: "aizome-tags-hex",
      attr: { type: "text", placeholder: "#3E5C8A", "aria-label": t.hexCode },
    });
    hex.value = normalizeHex(current) ?? "";
    native.onchange = () => apply(normalizeHex(native.value) ?? current);
    hex.onkeydown = (e) => {
      if (e.key === "Enter") {
        const c = normalizeHex(hex.value);
        if (c) apply(c);
        else hex.addClass("is-invalid");
      }
    };
    hex.onblur = () => {
      const c = normalizeHex(hex.value);
      if (c && c !== normalizeHex(current)) apply(c);
    };
  }

  private renderPreview() {
    const el = this.previewEl;
    if (!el) return;
    el.empty();
    const s = this.plugin.settings;
    el.createDiv({ cls: "aizome-tags-label", text: this.t.preview });

    const samples = s.rules.map((r) => parseNames(r.names)[0]).filter((n): n is string => !!n);
    const unmatched = ["misc", "note", "inbox"].find((n) => samples.every((x) => x !== n)) ?? "misc";

    const prop = el.createDiv("aizome-tags-prop");
    prop.createSpan({ cls: "aizome-tags-prop-key", text: "tags" });
    const pills = prop.createDiv("aizome-tags-pills");
    samples.slice(0, 4).forEach((n) => this.previewTag(pills, n, false, s.propertyTags));

    const line = el.createDiv("aizome-tags-sentence");
    const shown = [...samples.slice(0, 3), unmatched];
    shown.forEach((n, i) => {
      line.appendText(this.t.sample[i]);
      this.previewTag(line, n, true, true);
    });
  }

  private previewTag(parent: HTMLElement, name: string, hash: boolean, colored: boolean) {
    const st = previewStyle(name, this.plugin.settings);
    const tag = parent.createSpan({ cls: "aizome-tags-chip", text: (hash ? "#" : "") + name });
    if (colored) {
      tag.style.color = st.color;
      tag.style.background = st.background;
    }
  }

  private colorName(color: string): string {
    const id = swatchId(color);
    return id ? this.t.swatches[id] : color;
  }

  private dot(parent: HTMLElement, color: string) {
    const d = parent.createSpan("aizome-tags-dot");
    d.style.background = color;
    d.setAttr("aria-hidden", "true");
  }

  private chip(parent: HTMLElement, text: string, color: string) {
    const c = parent.createSpan({ cls: "aizome-tags-chip", text });
    c.style.color = color;
    c.style.background = softBackground(color);
  }

  private iconButton(parent: HTMLElement, icon: string, label: string, disabled: boolean, onClick: () => void) {
    const b = parent.createEl("button", { cls: "clickable-icon aizome-tags-icon", attr: { "aria-label": label } });
    setIcon(b, icon);
    if (disabled) b.setAttr("disabled", "true");
    b.onclick = onClick;
  }
}
