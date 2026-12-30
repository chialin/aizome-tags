import { getLanguage, moment } from "obsidian";
import type { SwatchId } from "./colors";
import type { MatchMode } from "./rules";

export interface Strings {
  title: string;
  intro: string;
  defaultColor: string;
  changeDefaultColor: string;
  propertyTags: string;
  tagNames: string;
  matchMode: string;
  color: string;
  addRule: string;
  resetRules: string;
  resetConfirm: string;
  foot: string;
  namesPlaceholder: string;
  ruleNames: (n: number) => string;
  changeColor: string;
  moveUp: string;
  moveDown: string;
  deleteRule: string;
  custom: string;
  pickCustomColor: string;
  hexCode: string;
  preview: string;
  /** Text before each of the (up to four) tags in the preview sentence. */
  sample: [string, string, string, string];
  match: Record<MatchMode, string>;
  swatches: Record<SwatchId, string>;
}

export const EN: Strings = {
  title: "Tag colors",
  intro: "Rules are checked from top to bottom and the first match wins. Tags that match no rule use the default color.",
  defaultColor: "Default color",
  changeDefaultColor: "Change default color",
  propertyTags: "Color tags in Properties too",
  tagNames: "Tag names (no #, separate with commas)",
  matchMode: "Match mode",
  color: "Color",
  addRule: "+ Add rule",
  resetRules: "Restore example rules",
  resetConfirm: "Click again: your own rules will be removed",
  foot: "Pick one of the 8 swatches, or enter a hex code under “Custom…”. The light background is worked out for you.",
  namesPlaceholder: "Example: project, work",
  ruleNames: (n) => `Tag names for rule ${n}`,
  changeColor: "Change color",
  moveUp: "Move up",
  moveDown: "Move down",
  deleteRule: "Delete this rule",
  custom: "Custom…",
  pickCustomColor: "Pick a custom color",
  hexCode: "Hex code",
  preview: "Preview",
  sample: ["Worked on", "with", "and", "plus"],
  match: { prefix: "Starts with", contains: "Contains" },
  swatches: {
    washi: "Washi blue",
    terracotta: "Terracotta",
    wisteria: "Wisteria",
    bamboo: "Bamboo",
    grass: "Young grass",
    amber: "Amber",
    sakura: "Sakura",
    ink: "Ink gray",
  },
};

export const ZH_TW: Strings = {
  title: "標籤顏色",
  intro: "由上往下比對，第一條符合的規則生效；都不符合用預設色。",
  defaultColor: "預設色",
  changeDefaultColor: "換預設色",
  propertyTags: "屬性裡的標籤也套用顏色",
  tagNames: "標籤名稱（不用打 #，逗號分開）",
  matchMode: "比對方式",
  color: "顏色",
  addRule: "＋ 新增規則",
  resetRules: "還原預設規則",
  resetConfirm: "再按一次：自己加的規則會不見",
  foot: "色票 8 色：和紙藍、赤土、藤紫、青竹、若草、琥珀、櫻、墨灰，也可以按「自訂…」輸入色碼，淡底色會自動算出來。",
  namesPlaceholder: "例如：project, work",
  ruleNames: (n) => `第 ${n} 條規則的標籤名稱`,
  changeColor: "換顏色",
  moveUp: "往上移",
  moveDown: "往下移",
  deleteRule: "刪除這條規則",
  custom: "自訂…",
  pickCustomColor: "挑自訂顏色",
  hexCode: "色碼",
  preview: "預覽",
  sample: ["今天整理了", "，記下", "，順便寫", "，還有"],
  match: { prefix: "開頭是", contains: "名稱包含" },
  swatches: {
    washi: "和紙藍",
    terracotta: "赤土",
    wisteria: "藤紫",
    bamboo: "青竹",
    grass: "若草",
    amber: "琥珀",
    sakura: "櫻",
    ink: "墨灰",
  },
};

/** Any Chinese locale (zh, zh-TW, zh-cn) gets Traditional Chinese, everything else English. */
export function stringsFor(lang: string): Strings {
  return /^zh(-|$)/i.test(lang) ? ZH_TW : EN;
}

/** getLanguage() needs Obsidian 1.8.7; older versions set the same language on moment. */
export function currentStrings(): Strings {
  return stringsFor(typeof getLanguage === "function" ? getLanguage() : moment.locale());
}
