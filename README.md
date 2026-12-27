# Aizome Tags

English | [繁體中文](#繁體中文)

An Obsidian plugin that colors tags by rules you set. Tags in reading view, in the editor and in Properties all change color. It looks best with the [Aizome](https://github.com/chialin/obsidian-aizome) theme, and works on its own too.

## Usage

Open **Settings › Aizome Tags**:

- **One rule per row**: enter tag names (no `#`, separate several with commas), pick a match mode, and click the color to choose a swatch.
- **Match modes**
  - Starts with: `project` matches `#project` and `#project/work`, but not `#my-project`.
  - Contains: `idea` matches `#idea`, `#book-idea` and `#ideas`.
- **Rules are checked from top to bottom**, and the first match wins. Use the arrows on the right to reorder them. Tags that match no rule use the default color at the top right.
- **Eight swatches**: Washi blue, Terracotta, Wisteria, Bamboo, Young grass, Amber, Sakura and Ink gray. Click **自訂…** (Custom) to pick any color or type a hex code; the light background is worked out for you.
- **Color tags in Properties too**: when on, the tags in a note's Properties follow the same rules.
- The preview at the bottom updates as you edit. Matching ignores case and works for Chinese and Japanese tags.

The plugin starts with a few example rules that you can rename, recolor or delete.

The plugin only changes colors; the tag shape (corner radius, padding) comes from your theme. In dark mode it uses a lighter text color and a translucent background.

## Install

Download `main.js`, `manifest.json` and `styles.css` from the latest [release](https://github.com/chialin/aizome-tags/releases), put them in your vault's `.obsidian/plugins/aizome-tags/`, and turn on Aizome Tags in Settings › Community plugins.

To build it yourself:

```bash
npm install
npm run build
```

## Publishing a new version

1. Update `version` in `manifest.json` and `package.json`, and add a line to `versions.json`.
2. On GitHub, open **Actions › Release › Run workflow** (or push a tag with the same version number, without a `v`).
3. The workflow tests, builds and publishes a release with `main.js`, `manifest.json` and `styles.css`.

## Development

```bash
npm install
npm run dev    # rebuild on change
npm test
```

The code is in `src/`: `rules.ts` (rules, matching, CSS output), `colors.ts` (swatches, light backgrounds), `label.ts` (labels tag names in reading view and Properties), `editor.ts` and `tag-pattern.ts` (find tags in the editor), `settings-tab.ts` (settings tab) and `main.ts`.

---

## 繁體中文

[English](#aizome-tags) | 繁體中文

Obsidian 外掛：照自己定的規則幫標籤上色。內文裡的 `#標籤`、編輯模式、屬性（Properties）裡的標籤都會換色。搭配 [Aizome 藍染](https://github.com/chialin/obsidian-aizome) theme 最好看，單獨用也可以。

### 怎麼用

打開「設定 › Aizome Tags」：

- **一列一條規則**：填標籤名稱（不用打 `#`，多個用逗號分開）、選比對方式、點顏色挑色票。
- **比對方式**
  - 開頭是：`project` 會中 `#project`、`#project/work`，不會中 `#my-project`。
  - 名稱包含：`idea` 會中 `#idea`、`#book-idea`、`#ideas`。
- **由上往下比對**，第一條符合的規則生效；用右邊的箭頭調整順序。都不符合就用右上角的預設色。
- **色票 8 色**：和紙藍、赤土、藤紫、青竹、若草、琥珀、櫻、墨灰。按「自訂…」可以挑任何顏色或輸入色碼，淡底色會自動算出來。
- **屬性裡的標籤也套用顏色**：打開後，筆記最上面屬性區的 tags 也會照規則換色。
- 下面的預覽會跟著設定即時改變。大小寫不分。

第一次打開時會帶幾條範例規則，可以直接改名稱、換顏色或刪掉。

外掛只換顏色，標籤的形狀（圓角、內距）由 theme 決定。有暗色模式的 theme 時，外掛會自動用調亮的文字色和半透明底色。

### 安裝

到 [Releases](https://github.com/chialin/aizome-tags/releases) 下載最新版的 `main.js`、`manifest.json`、`styles.css`，放到 vault 的 `.obsidian/plugins/aizome-tags/`，再到「設定 › 第三方外掛」開啟 Aizome Tags。

自己 build：

```bash
npm install
npm run build
```

### 發佈新版本

1. 改 `manifest.json`、`package.json` 的 `version`，並在 `versions.json` 加一行。
2. 到 GitHub 的 **Actions › Release › Run workflow** 按一下（或推一個同版本號的 tag，不加 v）。
3. 流程會測試、build，建好附 `main.js`、`manifest.json`、`styles.css` 的發佈版本。

### 開發

```bash
npm install
npm run dev    # 改了會自動重新 build
npm test
```

程式在 `src/`：`rules.ts`（規則、比對、產生 CSS）、`colors.ts`（色票、淡底色）、`label.ts`（幫閱讀模式和屬性裡的標籤標上名稱）、`editor.ts`、`tag-pattern.ts`（編輯模式找出標籤）、`settings-tab.ts`（設定頁）、`main.ts`。
