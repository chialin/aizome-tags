/**
 * 屬性（Properties）裡的標籤，Obsidian 沒有在 HTML 標上標籤名稱，CSS 沒辦法分辨。
 * 這裡把名稱寫到每顆標籤的 data-aizome-tag，CSS 就能照名稱上色。
 */
export const PILL_SELECTOR = ".metadata-property .multi-select-pill";
export const ATTR = "data-aizome-tag";

interface PillLike {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  querySelector(sel: string): { textContent: string | null } | null;
  textContent: string | null;
}

interface RootLike {
  querySelectorAll(sel: string): ArrayLike<PillLike>;
}

export function tagNameOf(pill: PillLike): string {
  const content = pill.querySelector(".multi-select-pill-content");
  const text = (content ? content.textContent : pill.textContent) ?? "";
  return text.trim().replace(/^#/, "");
}

/** 回傳這次改了幾顆，方便測試。名稱沒變的不重寫，避免一直觸發畫面更新。 */
export function labelPills(root: RootLike): number {
  const pills = root.querySelectorAll(PILL_SELECTOR);
  let changed = 0;
  for (let i = 0; i < pills.length; i++) {
    const pill = pills[i];
    const name = tagNameOf(pill);
    if (pill.getAttribute(ATTR) !== name) {
      pill.setAttribute(ATTR, name);
      changed++;
    }
  }
  return changed;
}

/** 閱讀模式的 #標籤：把名稱寫到 data-aizome-tag，中文標籤也能比對。 */
export function labelReadingTags(root: RootLike): number {
  const tags = root.querySelectorAll("a.tag");
  let changed = 0;
  for (let i = 0; i < tags.length; i++) {
    const a = tags[i];
    const name = (a.textContent ?? "").trim().replace(/^#/, "");
    if (name && a.getAttribute(ATTR) !== name) {
      a.setAttribute(ATTR, name);
      changed++;
    }
  }
  return changed;
}
