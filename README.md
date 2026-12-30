# Aizome Tags

English | [繁體中文](#繁體中文)

An Obsidian plugin that colors tags by rules you set. Tags in reading view, in the editor and in Properties all change color. It looks best with the [Aizome](https://github.com/chialin/obsidian-aizome) theme, and works on its own too.

![A note with colored tags in Properties and in the text, in light and dark mode](docs/images/tags.png)

## Features

- **Rules instead of one color per tag:** a rule such as "starts with `project`" also colors every tag you add under it later.
- **You set the order:** when several rules fit a tag, the top one wins.
- **The same color everywhere in a note:** reading view, the editor and Properties.
- **Chinese and Japanese tags** match the same way as English ones.
- **Light and dark mode:** pick one color and the plugin works out the background and the dark mode shades.
- **Leaves your notes alone:** it only changes how tags look, and it sends nothing to the internet.

Needs Obsidian 1.5.0 or later. Works on desktop and mobile. The settings page is in Traditional Chinese; the table under [Usage](#usage) explains each label.

## Install

The plugin is not in Obsidian's community plugin list yet, so install it by hand:

1. Download `main.js`, `manifest.json` and `styles.css` from the latest [release](https://github.com/chialin/aizome-tags/releases/latest).
2. Put them in your vault's `.obsidian/plugins/aizome-tags/` folder. Create the folder if it is not there.
3. Restart Obsidian, then turn on Aizome Tags in Settings › Community plugins.

To update, replace the three files with the ones from the new release. Your rules are kept in `data.json` in the same folder, so leave that file there.

## Usage

Open **Settings › Aizome Tags**:

![The settings page with the four example rules and a preview](docs/images/settings.png)

| Label | Meaning |
| --- | --- |
| 預設色 | Default color, for tags that match no rule |
| 屬性裡的標籤也套用顏色 | Color tags in Properties too |
| 標籤名稱 | Tag names |
| 比對方式 | Match mode: 開頭是 (starts with) or 名稱包含 (contains) |
| 顏色 | Color |
| ＋ 新增規則 | Add a rule |
| 還原預設規則 | Restore the example rules. Click twice; your own rules are removed |
| 預覽 | Preview |

- **One rule per row**: enter tag names (no `#`, separate several with commas), pick a match mode, and click the color to choose a swatch.
- **Match modes**
  - Starts with: `project` matches `#project`, `#project/work` and `#projects`, but not `#my-project`.
  - Contains: `idea` matches `#idea`, `#book-idea` and `#ideas`.
- **Rules are checked from top to bottom**, and the first match wins. Use the arrows on the right to reorder them. Tags that match no rule use the default color at the top right.
- **Eight swatches**: Washi blue, Terracotta, Wisteria, Bamboo, Young grass, Amber, Sakura and Ink gray. Click **自訂…** (Custom) to pick any color or type a hex code; the light background is worked out for you.
- **Color tags in Properties too**: when on, the tags in a note's Properties follow the same rules.
- The preview at the bottom updates as you edit. Matching ignores case and works for Chinese and Japanese tags.

The plugin starts with these example rules. Rename, recolor or delete them as you like:

| Tag names | Match mode | Color |
| --- | --- | --- |
| `project, work` | Starts with | Washi blue |
| `todo` | Starts with | Terracotta |
| `idea` | Contains | Wisteria |
| `book, reading` | Starts with | Bamboo |

With these rules, `#book-idea` is wisteria, because the `idea` rule is above the `book` rule.

The plugin only changes colors; the tag shape (corner radius, padding) comes from your theme. In dark mode it uses a lighter text color and a translucent background.

## Related projects

- [Aizome](https://github.com/chialin/obsidian-aizome): the theme these colors are designed for.
- [Aizome Callouts](https://github.com/chialin/aizome-callouts): inserts callouts, journal blocks and text styles from the `/` menu.

## Publishing a new version

1. Update `version` in `manifest.json` and `package.json`, and add a line to `versions.json`.
2. On GitHub, open **Actions › Release › Run workflow** (or push a tag with the same version number, without a `v`).
3. The workflow tests, builds and publishes a release with `main.js`, `manifest.json` and `styles.css`.

## Development

```bash
npm install
npm run build  # check types and build main.js
npm run dev    # rebuild on change
npm test
```

The code is in `src/`: `rules.ts` (rules, matching, CSS output), `colors.ts` (swatches, light backgrounds), `label.ts` (labels tag names in reading view and Properties), `editor.ts` and `tag-pattern.ts` (find tags in the editor), `settings-tab.ts` (settings tab) and `main.ts`.

## Feedback and license

Report bugs and ideas in [Issues](https://github.com/chialin/aizome-tags/issues). Released under the [MIT License](LICENSE).

---

## 繁體中文

[English](#aizome-tags) | 繁體中文

Obsidian 外掛：照自己定的規則幫標籤上色。內文裡的 `#標籤`、編輯模式、屬性（Properties）裡的標籤都會換色。搭配 [Aizome 藍染](https://github.com/chialin/obsidian-aizome) theme 最好看，單獨用也可以。

![筆記的屬性和內文裡上色的標籤，亮色與暗色模式](docs/images/tags.png)

### 特色

- **用規則上色，不用一個一個標籤設定：** 像「開頭是 `project`」這樣的規則，之後新增的同類標籤也會自動套用。
- **順序自己排：** 一個標籤符合好幾條規則時，最上面那條生效。
- **同一篇筆記裡顏色一致：** 閱讀模式、編輯模式、屬性都會上色。
- **中文和日文標籤** 也能比對，跟英文一樣。
- **亮色和暗色模式都有：** 只要挑一個顏色，底色和暗色模式的顏色會自動算好。
- **不動筆記內容：** 只改標籤的外觀，也不會傳送任何資料。

需要 Obsidian 1.5.0 以上，桌面和手機都能用。設定頁是繁體中文。

### 安裝

這個外掛還沒上架 Obsidian 的第三方外掛列表，要手動安裝：

1. 到[最新的 release](https://github.com/chialin/aizome-tags/releases/latest) 下載 `main.js`、`manifest.json` 和 `styles.css`。
2. 放到 vault 的 `.obsidian/plugins/aizome-tags/` 資料夾，沒有這個資料夾就新增一個。
3. 重新啟動 Obsidian，到「設定 › 第三方外掛」開啟 Aizome Tags。

要更新時，用新版的三個檔案蓋掉舊的。自己定的規則存在同一個資料夾的 `data.json`，這個檔案要留著。

### 怎麼用

打開「設定 › Aizome Tags」：

![設定頁，有四條範例規則和預覽](docs/images/settings.png)

- **一列一條規則**：填標籤名稱（不用打 `#`，多個用逗號分開）、選比對方式、點顏色挑色票。
- **比對方式**
  - 開頭是：`project` 會中 `#project`、`#project/work`、`#projects`，不會中 `#my-project`。
  - 名稱包含：`idea` 會中 `#idea`、`#book-idea`、`#ideas`。
- **由上往下比對**，第一條符合的規則生效；用右邊的箭頭調整順序。都不符合就用右上角的預設色。
- **色票 8 色**：和紙藍、赤土、藤紫、青竹、若草、琥珀、櫻、墨灰。按「自訂…」可以挑任何顏色或輸入色碼，淡底色會自動算出來。
- **屬性裡的標籤也套用顏色**：打開後，筆記最上面屬性區的 tags 也會照規則換色。
- 下面的預覽會跟著設定即時改變。比對時不分大小寫，中文和日文標籤也可以用。
- **還原預設規則**：要按兩次，自己加的規則會不見。

第一次打開時會帶下面幾條範例規則，可以直接改名稱、換顏色或刪掉：

| 標籤名稱 | 比對方式 | 顏色 |
| --- | --- | --- |
| `project, work` | 開頭是 | 和紙藍 |
| `todo` | 開頭是 | 赤土 |
| `idea` | 名稱包含 | 藤紫 |
| `book, reading` | 開頭是 | 青竹 |

照這些規則，`#book-idea` 會是藤紫，因為 `idea` 那條排在 `book` 上面。

外掛只換顏色，標籤的形狀（圓角、內距）由 theme 決定。有暗色模式的 theme 時，外掛會自動用調亮的文字色和半透明底色。

### 相關專案

- [Aizome 藍染](https://github.com/chialin/obsidian-aizome)：這些顏色搭配的 theme。
- [Aizome Callouts](https://github.com/chialin/aizome-callouts)：從 `/` 選單插入提示框、日記區塊和文字樣式。

### 發佈新版本

1. 改 `manifest.json`、`package.json` 的 `version`，並在 `versions.json` 加一行。
2. 到 GitHub 的 **Actions › Release › Run workflow** 按一下（或推一個同版本號的 tag，不加 v）。
3. 流程會測試、build，建好附 `main.js`、`manifest.json`、`styles.css` 的發佈版本。

### 開發

```bash
npm install
npm run build  # 檢查型別並建出 main.js
npm run dev    # 改了會自動重新 build
npm test
```

程式在 `src/`：`rules.ts`（規則、比對、產生 CSS）、`colors.ts`（色票、淡底色）、`label.ts`（幫閱讀模式和屬性裡的標籤標上名稱）、`editor.ts`、`tag-pattern.ts`（編輯模式找出標籤）、`settings-tab.ts`（設定頁）、`main.ts`。

### 回報問題與授權

問題和建議請開 [Issue](https://github.com/chialin/aizome-tags/issues)。採用 [MIT 授權](LICENSE)。
