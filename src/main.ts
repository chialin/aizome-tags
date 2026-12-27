import { Plugin, debounce } from "obsidian";
import { ATTR, labelPills, labelReadingTags } from "./label";
import { tagEditorExtension } from "./editor";
import { AizomeTagsSettings, buildCss, sanitizeSettings } from "./rules";
import { AizomeTagsSettingTab } from "./settings-tab";

const STYLE_ID = "aizome-tags-style";
const BODY_CLASS = "aizome-tags-on";

export default class AizomeTagsPlugin extends Plugin {
  settings!: AizomeTagsSettings;
  private styleEl: HTMLStyleElement | null = null;
  private observer: MutationObserver | null = null;
  private labelQueued = false;
  private saveSoon = debounce(() => this.saveData(this.settings), 400, true);

  async onload() {
    this.settings = sanitizeSettings(await this.loadData());
    this.styleEl = document.createElement("style");
    this.styleEl.id = STYLE_ID;
    document.head.appendChild(this.styleEl);
    document.body.classList.add(BODY_CLASS);
    this.applyCss();

    this.addSettingTab(new AizomeTagsSettingTab(this.app, this));
    this.registerEditorExtension(tagEditorExtension);
    this.registerMarkdownPostProcessor((el) => {
      labelReadingTags(el);
    });

    this.app.workspace.onLayoutReady(() => {
      labelPills(document);
      this.observer = new MutationObserver(() => this.queueLabel());
      this.observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }

  onunload() {
    this.observer?.disconnect();
    this.styleEl?.remove();
    document.body.classList.remove(BODY_CLASS);
    document.querySelectorAll(`[${ATTR}]`).forEach((el) => el.removeAttribute(ATTR));
  }

  /** 畫面一直在變，所以同一個畫格裡只標一次。 */
  private queueLabel() {
    if (this.labelQueued) return;
    this.labelQueued = true;
    requestAnimationFrame(() => {
      this.labelQueued = false;
      labelPills(document);
    });
  }

  applyCss() {
    if (this.styleEl) this.styleEl.textContent = buildCss(this.settings);
  }

  /** 設定一改就換顏色，存檔稍微等一下，打字時不會一直寫檔。 */
  changed() {
    this.applyCss();
    this.saveSoon();
  }
}
