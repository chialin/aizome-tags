import { Prec, RangeSetBuilder } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { ATTR } from "./label";
import { findTags } from "./tag-pattern";

/**
 * 編輯模式：Obsidian 給中文標籤的 HTML 沒有可靠的名稱可以比對，
 * 所以外掛自己在畫面上看得到的 #標籤 外面包一層，標上 data-aizome-tag。
 */
function build(view: EditorView): DecorationSet {
  const b = new RangeSetBuilder<Decoration>();
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      for (const t of findTags(line.text)) {
        b.add(line.from + t.from, line.from + t.to, Decoration.mark({ attributes: { [ATTR]: t.name } }));
      }
      if (line.to >= to) break;
      pos = line.to + 1;
    }
  }
  return b.finish();
}

const plugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = build(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged) this.decorations = build(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);

// 優先程度最高，讓這層包在 Obsidian 的標籤外面
export const tagEditorExtension = Prec.highest(plugin);
