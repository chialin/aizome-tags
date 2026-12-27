import { ATTR } from "./label";
import { darkBackground, darkText, hoverBackground, mix, normalizeHex, softBackground } from "./colors";

export type MatchMode = "prefix" | "contains";

export interface TagRule {
  /** 標籤名稱，逗號分開，不用打 # */
  names: string;
  match: MatchMode;
  color: string;
}

export interface AizomeTagsSettings {
  /** 沒有規則符合時的顏色 */
  defaultColor: string;
  /** 屬性（Properties）裡的標籤也上色 */
  propertyTags: boolean;
  rules: TagRule[];
}

export const MATCH_LABELS: Record<MatchMode, string> = {
  prefix: "開頭是",
  contains: "名稱包含",
};

/** 預設規則：通用的範例，裝好後照自己的標籤改。 */
export const DEFAULT_SETTINGS: AizomeTagsSettings = {
  defaultColor: "#3E5C8A",
  propertyTags: true,
  rules: [
    { names: "project, work", match: "prefix", color: "#3E5C8A" },
    { names: "todo", match: "prefix", color: "#A0522D" },
    { names: "idea", match: "contains", color: "#6A4C9C" },
    { names: "book, reading", match: "prefix", color: "#276E6F" },
  ],
};

export function cloneDefaults(): AizomeTagsSettings {
  return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
}

/** 讀進來的設定可能是舊的或不完整，補齊並修正壞掉的值。 */
export function sanitizeSettings(raw: unknown): AizomeTagsSettings {
  const base = cloneDefaults();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<AizomeTagsSettings>;
  const out: AizomeTagsSettings = {
    defaultColor: normalizeHex(String(r.defaultColor ?? "")) ?? base.defaultColor,
    propertyTags: typeof r.propertyTags === "boolean" ? r.propertyTags : base.propertyTags,
    rules: base.rules,
  };
  if (Array.isArray(r.rules)) {
    out.rules = r.rules
      .filter((x): x is TagRule => !!x && typeof x === "object")
      .map((x) => ({
        names: typeof x.names === "string" ? x.names : "",
        match: x.match === "contains" ? "contains" : "prefix",
        color: normalizeHex(String(x.color ?? "")) ?? base.defaultColor,
      }));
  }
  return out;
}

/** 「book, #reading，  idea」→ ["book", "reading", "idea"]。全形逗號、頓號也算。 */
export function parseNames(names: string): string[] {
  return names
    .split(/[,，、]/)
    .map((n) => n.trim().replace(/^#+/, "").trim())
    .filter((n) => n.length > 0 && !/\s/.test(n));
}

/** 這個標籤會用哪個顏色：由上往下，第一條符合的規則生效；都不符合用預設色。 */
export function colorForTag(tag: string, settings: AizomeTagsSettings): string {
  const t = tag.replace(/^#/, "").toLowerCase();
  for (const rule of settings.rules) {
    const hit = parseNames(rule.names).some((n) => {
      const name = n.toLowerCase();
      return rule.match === "prefix" ? t.startsWith(name) : t.includes(name);
    });
    if (hit) return rule.color;
  }
  return settings.defaultColor;
}

/** CSS 屬性值裡的字串：把 \ 和 " 跳脫。 */
export function cssString(s: string): string {
  return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\n\r\f]/g, " ") + '"';
}

const ON = "body.aizome-tags-on";
const PROPERTY = '.metadata-property[data-property-key="tags" i]';

/**
 * 一個名稱在內文（閱讀模式）、編輯模式、屬性裡的選擇器。
 * 每一種寫法的優先程度都一樣（一個 class、一個屬性條件），規則的順序才算數。
 */
export function selectorsFor(name: string, match: MatchMode, propertyTags: boolean) {
  const q = (s: string) => cssString(s) + " i";
  const op = match === "prefix" ? "^=" : "*=";
  const attr = `[${ATTR}${op}${q(name)}]`;
  const inline = [
    `a.tag[href${op}${q("#" + name)}]`, // 閱讀模式（Obsidian 原本的連結）
    `a.tag${attr}`, // 閱讀模式（外掛標上的名稱）
    `${attr} .cm-hashtag`, // 編輯模式：外掛那層包在標籤外面
    `.cm-hashtag${attr}`, // 編輯模式：兩層合在一起
    `.cm-hashtag:has(> ${attr})`, // 編輯模式：外掛那層在裡面
  ];
  const property = propertyTags ? `${PROPERTY} .multi-select-pill${attr}` : null;
  return { inline, property };
}

function inlineVars(color: string, dark: boolean): string {
  const text = dark ? darkText(color) : color;
  const bg = dark ? darkBackground(color) : softBackground(color);
  const bgHover = dark ? darkBackground(color, 0.32) : hoverBackground(color);
  return `--tag-color: ${text}; --tag-color-hover: ${text}; --tag-background: ${bg}; --tag-background-hover: ${bgHover};`;
}

function pillVars(color: string, dark: boolean): string {
  const text = dark ? darkText(color) : color;
  const bg = dark ? darkBackground(color) : softBackground(color);
  const bgHover = dark ? darkBackground(color, 0.32) : hoverBackground(color);
  return `color: ${text}; --pill-color: ${text}; --pill-color-hover: ${text}; --pill-background: ${bg}; --pill-background-hover: ${bgHover};`;
}

function block(selectors: string[], mode: "light" | "dark", body: string): string {
  if (!selectors.length) return "";
  const prefix = `${ON}.theme-${mode} `;
  return selectors.map((s) => prefix + s).join(",\n") + ` {\n  ${body}\n}\n`;
}

/**
 * 把設定變成一份 CSS。CSS 是後面的贏，所以預設色寫最前面，
 * 規則從最下面一條寫到最上面一條，讓最上面的規則最後寫、優先生效。
 */
export function buildCss(settings: AizomeTagsSettings): string {
  const parts: string[] = ["/* Aizome Tags：由外掛依設定自動產生 */\n"];
  const emit = (inline: string[], property: string[], color: string) => {
    for (const mode of ["light", "dark"] as const) {
      parts.push(block(inline, mode, inlineVars(color, mode === "dark")));
      parts.push(block(property, mode, pillVars(color, mode === "dark")));
    }
  };

  const defProps = settings.propertyTags ? [`${PROPERTY} .multi-select-pill[data-aizome-tag]`] : [];
  emit(["a.tag", ".cm-hashtag"], defProps, settings.defaultColor);

  for (const rule of [...settings.rules].reverse()) {
    const inline: string[] = [];
    const property: string[] = [];
    for (const name of parseNames(rule.names)) {
      const s = selectorsFor(name, rule.match, settings.propertyTags);
      inline.push(...s.inline);
      if (s.property) property.push(s.property);
    }
    if (inline.length) emit(inline, property, rule.color);
  }
  return parts.join("");
}

/** 設定頁預覽用：標籤的文字色和淡底色（亮色模式）。 */
export function previewStyle(tag: string, settings: AizomeTagsSettings) {
  const color = colorForTag(tag, settings);
  return { color, background: softBackground(color), border: mix(color, "#FFFFFF", 0.7) };
}
