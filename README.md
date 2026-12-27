# Aizome Tags

Obsidian 外掛：照自己定的規則幫標籤上色。內文裡的 `#標籤`、編輯模式、屬性（Properties）裡的標籤都會換色。搭配 [Aizome 藍染](https://github.com/chialin/obsidian-aizome) theme 最好看，單獨用也可以。

## 怎麼用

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

## 小提醒

- 編輯模式裡，「名稱包含」如果填很短的字（例如 `end`、`tag`、`meta`），可能會讓不相干的標籤也被上色，因為 Obsidian 在編輯模式用的內部名稱裡就有這些字。閱讀模式和屬性不受影響。

## 安裝

到 [Releases](https://github.com/chialin/aizome-tags/releases) 下載最新版的 `main.js`、`manifest.json`、`styles.css`，放到 vault 的 `.obsidian/plugins/aizome-tags/`，再到「設定 › 第三方外掛」開啟 Aizome Tags。

自己 build：

```bash
npm install
npm run build
```

## 發佈新版本

1. 改 `manifest.json`、`package.json` 的 `version`，並在 `versions.json` 加一行。
2. 到 GitHub 的 **Actions › Release › Run workflow** 按一下（或推一個同版本號的 tag，不加 v）。
3. 流程會測試、build，建好附 `main.js`、`manifest.json`、`styles.css` 的發佈版本。

## 開發

```bash
npm install
npm run dev    # 改了會自動重新 build
npm test
```

程式在 `src/`：`rules.ts`（規則、比對、產生 CSS）、`colors.ts`（色票、淡底色）、`label.ts`（幫屬性裡的標籤標上名稱）、`settings-tab.ts`（設定頁）、`main.ts`。
